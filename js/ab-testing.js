/*
 * Lightweight A/B testing harness — vanilla JS, zero dependencies.
 *
 * What it gives you:
 *   - Sticky variant assignment per experiment (deterministic + persisted).
 *   - A declarative markup API (data-ab-* attributes) so simple copy/href
 *     tests need no JavaScript at all.
 *   - A programmatic API (window.AB) for reading assignments and firing events.
 *   - A single event hook so exposures and conversions can be forwarded to any
 *     analytics backend (dataLayer, a CustomEvent, or your own callback).
 *
 * Nothing here talks to the network. Wiring events to a real analytics
 * endpoint is left to the host page via AB.on(fn) or the abDataLayer queue.
 *
 * ---- Declarative usage -------------------------------------------------
 *   <a href="#"
 *      data-ab-exp="hero_cta_copy"
 *      data-ab-text-control="Register Now"
 *      data-ab-text-bold="Claim Your Spot"
 *      data-ab-goal="register">Register Now</a>
 *
 * The harness picks a variant for "hero_cta_copy", swaps the element text to
 * the matching data-ab-text-<variant> value, records an exposure, and — because
 * data-ab-goal is present — records a conversion when the element is clicked.
 *
 * ---- Programmatic usage ------------------------------------------------
 *   var v = AB.variant('hero_cta_copy');     // -> "control" | "bold"
 *   if (v === 'bold') { ... }
 *   AB.track('newsletter_signup', { plan: 'pro' });
 *   AB.on(function (evt) { myAnalytics(evt.name, evt.data); });
 */
(function (global) {
    "use strict";

    var STORE_PREFIX = "ab:";
    var UID_KEY = STORE_PREFIX + "uid";
    var VARIANT_KEY = STORE_PREFIX + "v:";

    // Optional host configuration:
    //   window.AB_CONFIG = { experiments: { name: { variants: [{id, weight}, ...] } } }
    var CONFIG = global.AB_CONFIG || {};
    var EXPERIMENTS = CONFIG.experiments || {};

    // Public event queue — analytics loaders can drain this array.
    var dataLayer = (global.abDataLayer = global.abDataLayer || []);
    var listeners = [];
    var exposed = {}; // experiment -> true, so exposure fires once per page.

    var DEBUG = /[?&]ab_debug=1\b/.test(global.location ? global.location.search : "");

    /* ------------------------- storage helpers ------------------------- */

    function safeGet(key) {
        try { return global.localStorage.getItem(key); } catch (e) { return null; }
    }
    function safeSet(key, val) {
        try { global.localStorage.setItem(key, val); } catch (e) { /* private mode / quota */ }
    }

    /* ------------------------- identity + hashing ---------------------- */

    // Stable anonymous id so a visitor keeps the same variants across visits.
    function userId() {
        var id = safeGet(UID_KEY);
        if (!id) {
            id = "u_" + Date.now().toString(36) + "_" +
                Math.random().toString(36).slice(2, 10);
            safeSet(UID_KEY, id);
        }
        return id;
    }

    // Deterministic 32-bit string hash (FNV-1a). Same input -> same bucket,
    // so assignment is reproducible even before anything is persisted.
    function hash(str) {
        var h = 0x811c9dc5;
        for (var i = 0; i < str.length; i++) {
            h ^= str.charCodeAt(i);
            h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
        }
        return h >>> 0;
    }

    /* ------------------------- event hook ------------------------------ */

    function emit(name, data) {
        var evt = { name: name, data: data || {}, ts: Date.now() };
        dataLayer.push(evt);
        for (var i = 0; i < listeners.length; i++) {
            try { listeners[i](evt); } catch (e) { /* a bad listener must not break others */ }
        }
        if (global.dispatchEvent && global.CustomEvent) {
            try { global.dispatchEvent(new global.CustomEvent("ab:event", { detail: evt })); }
            catch (e) { /* ignore */ }
        }
        if (DEBUG && global.console) {
            global.console.debug("[AB]", name, evt.data);
        }
        return evt;
    }

    /* ------------------------- assignment ------------------------------ */

    // Resolve the variant list for an experiment. Falls back to a 50/50
    // control/variant split when the experiment isn't declared in AB_CONFIG.
    function variantsFor(name, seenIds) {
        var def = EXPERIMENTS[name];
        var variants = def && def.variants;
        if (variants && variants.length) {
            return variants.map(function (v) {
                return typeof v === "string"
                    ? { id: v, weight: 1 }
                    : { id: v.id, weight: v.weight == null ? 1 : v.weight };
            });
        }
        // Infer from markup if the page declared variant ids via data attributes.
        if (seenIds && seenIds.length) {
            return seenIds.map(function (id) { return { id: id, weight: 1 }; });
        }
        return [{ id: "control", weight: 1 }, { id: "variant", weight: 1 }];
    }

    // Weighted, deterministic pick. Sticky: once chosen, stored and reused.
    function assign(name, seenIds) {
        var stored = safeGet(VARIANT_KEY + name);
        var variants = variantsFor(name, seenIds);
        var ids = variants.map(function (v) { return v.id; });

        // Honour a stored choice only if it's still a valid variant.
        if (stored && ids.indexOf(stored) !== -1) return stored;

        var total = variants.reduce(function (s, v) { return s + (v.weight > 0 ? v.weight : 0); }, 0);
        if (total <= 0) total = variants.length; // guard against all-zero weights

        var bucket = (hash(userId() + ":" + name) % 10000) / 10000; // 0..1
        var acc = 0, chosen = ids[0];
        for (var i = 0; i < variants.length; i++) {
            acc += (variants[i].weight > 0 ? variants[i].weight : 0) / total;
            if (bucket < acc) { chosen = variants[i].id; break; }
        }
        safeSet(VARIANT_KEY + name, chosen);
        return chosen;
    }

    function trackExposure(name, variant) {
        if (exposed[name]) return;
        exposed[name] = true;
        emit("ab.exposure", { experiment: name, variant: variant });
    }

    /* ------------------------- declarative wiring ---------------------- */

    // Gather variant ids a page declared for an experiment via
    // data-ab-text-<id> / data-ab-href-<id> / data-ab-class-<id> attributes.
    function declaredVariantIds(elements) {
        var ids = {};
        elements.forEach(function (el) {
            for (var i = 0; i < el.attributes.length; i++) {
                var m = /^data-ab-(?:text|html|href|class)-(.+)$/.exec(el.attributes[i].name);
                if (m) ids[m[1]] = true;
            }
        });
        return Object.keys(ids);
    }

    function applyElement(el, name, variant) {
        var text = el.getAttribute("data-ab-text-" + variant);
        if (text != null) el.textContent = text;

        var html = el.getAttribute("data-ab-html-" + variant);
        if (html != null) el.innerHTML = html;

        var href = el.getAttribute("data-ab-href-" + variant);
        if (href != null && "href" in el) el.setAttribute("href", href);

        var cls = el.getAttribute("data-ab-class-" + variant);
        if (cls != null) el.className = cls;

        el.setAttribute("data-ab-variant", variant);

        // Conversion tracking: fire once per element per page load.
        if (el.hasAttribute("data-ab-goal")) {
            el.addEventListener("click", function onClick() {
                el.removeEventListener("click", onClick);
                emit("ab.conversion", {
                    experiment: name,
                    variant: variant,
                    goal: el.getAttribute("data-ab-goal")
                });
            });
        }
    }

    function activate(root) {
        root = root || global.document;
        if (!root || !root.querySelectorAll) return;

        // Group opted-in elements by experiment so a shared assignment is used.
        var groups = {};
        var nodes = root.querySelectorAll("[data-ab-exp]");
        Array.prototype.forEach.call(nodes, function (el) {
            var name = el.getAttribute("data-ab-exp");
            (groups[name] = groups[name] || []).push(el);
        });

        Object.keys(groups).forEach(function (name) {
            var els = groups[name];
            var variant = assign(name, declaredVariantIds(els));
            els.forEach(function (el) { applyElement(el, name, variant); });
            trackExposure(name, variant);
        });
    }

    /* ------------------------- public API ------------------------------ */

    var AB = {
        // Read (and lazily create) the sticky variant for an experiment.
        variant: function (name) {
            var v = assign(name);
            trackExposure(name, v);
            return v;
        },
        // Convenience boolean check.
        isVariant: function (name, id) { return AB.variant(name) === id; },
        // Fire a custom event through the hook (e.g. a conversion goal).
        track: function (name, data) { return emit(name, data); },
        // Register an analytics listener. Returns an unsubscribe function.
        on: function (fn) {
            if (typeof fn === "function") listeners.push(fn);
            return function () {
                var i = listeners.indexOf(fn);
                if (i !== -1) listeners.splice(i, 1);
            };
        },
        // Re-scan the DOM (e.g. after injecting markup dynamically).
        activate: activate,
        // Snapshot of every variant currently persisted for this visitor.
        getAssignments: function () {
            var out = {};
            try {
                for (var i = 0; i < global.localStorage.length; i++) {
                    var k = global.localStorage.key(i);
                    if (k && k.indexOf(VARIANT_KEY) === 0) {
                        out[k.slice(VARIANT_KEY.length)] = global.localStorage.getItem(k);
                    }
                }
            } catch (e) { /* ignore */ }
            return out;
        },
        // Clear one or all assignments — handy for QA (?ab_reset=1).
        reset: function (name) {
            try {
                if (name) { global.localStorage.removeItem(VARIANT_KEY + name); return; }
                var keys = [];
                for (var i = 0; i < global.localStorage.length; i++) {
                    var k = global.localStorage.key(i);
                    if (k && k.indexOf(STORE_PREFIX) === 0) keys.push(k);
                }
                keys.forEach(function (k) { global.localStorage.removeItem(k); });
            } catch (e) { /* ignore */ }
        }
    };

    global.AB = AB;

    if (global.document) {
        var boot = function () {
            if (/[?&]ab_reset=1\b/.test(global.location.search)) AB.reset();
            activate();
        };
        if (global.document.readyState === "loading") {
            global.document.addEventListener("DOMContentLoaded", boot);
        } else {
            boot();
        }
    }
})(typeof window !== "undefined" ? window : this);
