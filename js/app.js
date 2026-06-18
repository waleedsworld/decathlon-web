/*
 * JTI Decathlon — front-end enhancements
 * Vanilla JS, no dependencies. Adds a live countdown, smart schedule search,
 * scroll-aware nav and a mobile menu that closes itself after you tap a link.
 */
(function () {
    "use strict";

    /* ---------------- Countdown to kick-off ---------------- */
    function initCountdown() {
        var root = document.getElementById("countdown");
        if (!root) return;
        var target = new Date(root.getAttribute("data-target")).getTime();
        var title = document.getElementById("countdown-title");
        var fields = {
            days: root.querySelector('[data-cd="days"]'),
            hours: root.querySelector('[data-cd="hours"]'),
            minutes: root.querySelector('[data-cd="minutes"]'),
            seconds: root.querySelector('[data-cd="seconds"]')
        };

        function pad(n) { return (n < 10 ? "0" : "") + n; }

        function render() {
            var diff = target - Date.now();
            if (diff <= 0) {
                // Event date has passed — show a graceful message instead of zeros.
                root.classList.add("concluded");
                root.innerHTML = '<div class="col-12"><p class="countdown-message mb-0">' +
                    'The Games have wrapped &mdash; thank you for an unforgettable Decathlon! ' +
                    'See you next season. <i class="bi bi-trophy-fill text-primary"></i></p></div>';
                if (title) title.textContent = "That's a Wrap!";
                return true; // stop the timer
            }
            var d = Math.floor(diff / 86400000);
            var h = Math.floor((diff % 86400000) / 3600000);
            var m = Math.floor((diff % 3600000) / 60000);
            var s = Math.floor((diff % 60000) / 1000);
            if (fields.days) fields.days.textContent = pad(d);
            if (fields.hours) fields.hours.textContent = pad(h);
            if (fields.minutes) fields.minutes.textContent = pad(m);
            if (fields.seconds) fields.seconds.textContent = pad(s);
            return false;
        }

        if (render()) return;
        var id = setInterval(function () { if (render()) clearInterval(id); }, 1000);
    }

    /* ---------------- Schedule search + personal watchlist ----------------
     * The schedule can be filtered two ways at once:
     *   1. free-text search (matches sport, round or venue), and
     *   2. a "My Watchlist" toggle that shows only the sports a visitor has
     *      starred. Starred sports are remembered in localStorage, so the list
     *      survives reloads and return visits — no account or backend needed.
     * Both the star buttons and the watchlist toggle are injected here so the
     * markup in index.html stays clean and copy-pasteable for next year.
     */
    var FAV_KEY = "jti-decathlon-watchlist";

    function loadFavourites() {
        try { return JSON.parse(localStorage.getItem(FAV_KEY)) || {}; }
        catch (e) { return {}; } // private mode / disabled storage — degrade gracefully
    }
    function saveFavourites(map) {
        try { localStorage.setItem(FAV_KEY, JSON.stringify(map)); } catch (e) { /* ignore */ }
    }

    function initSchedule() {
        var input = document.getElementById("scheduleSearch");
        var noResults = document.getElementById("noResults");
        var cards = Array.prototype.slice.call(document.querySelectorAll(".schedule-card"));
        if (!cards.length) return;

        var favourites = loadFavourites();
        var favOnly = false;

        // Remember each card's original title (for clean highlighting) and derive
        // a stable key from it. Sports that run over two days share a key, so
        // starring one session flags every session of that sport.
        cards.forEach(function (c) {
            var title = c.querySelector("h5");
            if (title) {
                c.dataset.title = title.textContent;
                c.dataset.sport = title.textContent.trim().toLowerCase();
            }
        });

        function isFav(card) { return !!favourites[card.dataset.sport]; }

        function countFavCards() {
            return cards.filter(isFav).length;
        }

        /* ---- star toggle on every card ---- */
        function syncStar(card, btn) {
            var on = isFav(card);
            btn.classList.toggle("is-on", on);
            btn.setAttribute("aria-pressed", on ? "true" : "false");
            btn.querySelector("i").className = "bi " + (on ? "bi-star-fill" : "bi-star");
        }

        cards.forEach(function (card) {
            var box = card.querySelector(".bg-dark");
            if (!box || box.querySelector(".fav-toggle")) return;
            box.classList.add("has-fav");
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "fav-toggle";
            btn.setAttribute("aria-label", "Add " + card.dataset.title + " to your watchlist");
            btn.innerHTML = '<i class="bi bi-star"></i>';
            box.appendChild(btn);
            syncStar(card, btn);
            btn.addEventListener("click", function (e) {
                e.stopPropagation();
                if (favourites[card.dataset.sport]) { delete favourites[card.dataset.sport]; }
                else { favourites[card.dataset.sport] = true; }
                saveFavourites(favourites);
                // Keep every session of this sport in sync, then re-sync the badge.
                cards.forEach(function (c) {
                    if (c.dataset.sport === card.dataset.sport) {
                        syncStar(c, c.querySelector(".fav-toggle"));
                    }
                });
                updateFavBar();
                runFilter();
            });
        });

        /* ---- "My Watchlist" toggle chip, injected next to the search box ---- */
        var favBtn = null, favCountEl = null;
        var search = document.querySelector(".schedule-search");
        if (search && search.parentNode) {
            var bar = document.createElement("div");
            bar.className = "fav-filter mt-3";
            favBtn = document.createElement("button");
            favBtn.type = "button";
            favBtn.className = "btn-fav-filter";
            favBtn.setAttribute("aria-pressed", "false");
            favBtn.innerHTML = '<i class="bi bi-star-fill"></i> <span>My Watchlist</span>' +
                ' <span class="fav-count">0</span>';
            favCountEl = favBtn.querySelector(".fav-count");
            bar.appendChild(favBtn);
            search.parentNode.appendChild(bar);
            favBtn.addEventListener("click", function () {
                favOnly = !favOnly;
                favBtn.classList.toggle("is-active", favOnly);
                favBtn.setAttribute("aria-pressed", favOnly ? "true" : "false");
                runFilter();
            });
        }

        function updateFavBar() {
            var n = countFavCards();
            if (favCountEl) favCountEl.textContent = n;
            if (favBtn) favBtn.classList.toggle("has-picks", n > 0);
            // If the watchlist empties out while it's the active filter, drop back
            // to showing everything so the section never looks broken.
            if (favOnly && n === 0) {
                favOnly = false;
                if (favBtn) {
                    favBtn.classList.remove("is-active");
                    favBtn.setAttribute("aria-pressed", "false");
                }
            }
        }

        /* ---- combined filter: text query AND watchlist ---- */
        function runFilter() {
            var q = input ? input.value.trim().toLowerCase() : "";
            var anyVisible = false;

            cards.forEach(function (card) {
                var matchQ = q === "" || card.textContent.toLowerCase().indexOf(q) !== -1;
                var matchFav = !favOnly || isFav(card);
                var show = matchQ && matchFav;
                card.classList.toggle("is-hidden", !show);
                if (show) anyVisible = true;

                // Highlight the matched term in the card title.
                var title = card.querySelector("h5");
                if (title && card.dataset.title) {
                    if (q && title.textContent.toLowerCase().indexOf(q) !== -1) {
                        var re = new RegExp("(" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
                        title.innerHTML = card.dataset.title.replace(re, '<mark class="hl">$1</mark>');
                    } else if (title.innerHTML !== card.dataset.title) {
                        title.textContent = card.dataset.title;
                    }
                }
            });

            // When filtering, reveal all day-tabs at once so results aren't hidden behind a tab.
            if (q || favOnly) {
                document.querySelectorAll("#schedule .tab-pane").forEach(function (p) {
                    p.classList.add("show", "active");
                });
            }

            if (noResults) noResults.classList.toggle("d-none", anyVisible || (q === "" && !favOnly));
        }

        if (input) input.addEventListener("input", runFilter);
        updateFavBar();
    }

    /* ---------------- Mobile nav: close after tapping a link ---------------- */
    function initMobileNav() {
        var collapse = document.getElementById("navbarCollapse");
        if (!collapse) return;
        collapse.querySelectorAll(".nav-link, .btn-primary").forEach(function (link) {
            link.addEventListener("click", function () {
                if (window.innerWidth < 992 && collapse.classList.contains("show")) {
                    var btn = document.querySelector('.navbar-toggler');
                    if (btn) btn.click();
                }
            });
        });
    }

    /* ---------------- Add opening ceremony to calendar (.ics) ----------------
     * Builds a standards-compliant iCalendar file on the fly from the same
     * data-target the countdown already uses, and offers it as a download.
     * Works with Apple Calendar, Google Calendar, Outlook, etc. Once the event
     * has started the button removes itself — there's nothing left to add.
     */
    function initAddToCalendar() {
        var root = document.getElementById("countdown");
        if (!root) return;
        var start = new Date(root.getAttribute("data-target"));
        if (isNaN(start.getTime()) || start.getTime() <= Date.now()) return;
        var end = new Date(start.getTime() + 2 * 60 * 60 * 1000); // 2-hour ceremony slot

        function pad(n) { return (n < 10 ? "0" : "") + n; }
        function toICS(d) {
            return d.getUTCFullYear() + pad(d.getUTCMonth() + 1) + pad(d.getUTCDate()) +
                "T" + pad(d.getUTCHours()) + pad(d.getUTCMinutes()) + pad(d.getUTCSeconds()) + "Z";
        }

        var ics = [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//JTI Decathlon//Event Website//EN",
            "CALSCALE:GREGORIAN",
            "BEGIN:VEVENT",
            "UID:opening-" + start.getTime() + "@jti-decathlon",
            "DTSTAMP:" + toICS(new Date()),
            "DTSTART:" + toICS(start),
            "DTEND:" + toICS(end),
            "SUMMARY:JTI Decathlon — Opening Ceremony",
            "LOCATION:LGS Johar Town International, Lahore",
            "DESCRIPTION:Kick-off of the JTI Decathlon inter-house sports festival.",
            "END:VEVENT",
            "END:VCALENDAR"
        ].join("\r\n");

        var wrap = document.createElement("div");
        wrap.className = "text-center mt-4";
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-outline-light rounded-pill px-4 add-to-cal";
        btn.innerHTML = '<i class="bi bi-calendar-plus me-2"></i>Add to Calendar';
        wrap.appendChild(btn);
        root.parentNode.appendChild(wrap);

        btn.addEventListener("click", function () {
            var blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
            var url = URL.createObjectURL(blob);
            var a = document.createElement("a");
            a.href = url;
            a.download = "jti-decathlon-opening.ics";
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        });
    }

    /* ---------------- Scroll-aware active nav link ---------------- */
    function initScrollSpy() {
        var links = Array.prototype.slice.call(
            document.querySelectorAll('#navbarCollapse .nav-link[href^="#"]')
        );
        if (!links.length) return;
        var sections = links
            .map(function (l) { return document.querySelector(l.getAttribute("href")); })
            .filter(Boolean);

        function onScroll() {
            var pos = window.scrollY + 140;
            var current = sections[0];
            sections.forEach(function (sec) { if (sec.offsetTop <= pos) current = sec; });
            links.forEach(function (l) {
                l.classList.toggle("active", l.getAttribute("href") === "#" + current.id);
            });
        }
        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();
    }

    document.addEventListener("DOMContentLoaded", function () {
        initCountdown();
        initSchedule();
        initAddToCalendar();
        initMobileNav();
        initScrollSpy();
    });
})();
