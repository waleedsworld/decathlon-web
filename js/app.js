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

    /* ---------------- Schedule search / filter ---------------- */
    function initScheduleSearch() {
        var input = document.getElementById("scheduleSearch");
        if (!input) return;
        var noResults = document.getElementById("noResults");
        var cards = Array.prototype.slice.call(document.querySelectorAll(".schedule-card"));

        // Remember each card's original text so we can strip highlights cleanly.
        cards.forEach(function (c) {
            var title = c.querySelector("h5");
            if (title) c.dataset.title = title.textContent;
        });

        input.addEventListener("input", function () {
            var q = input.value.trim().toLowerCase();
            var anyVisible = false;

            cards.forEach(function (card) {
                var text = card.textContent.toLowerCase();
                var match = q === "" || text.indexOf(q) !== -1;
                card.classList.toggle("is-hidden", !match);
                if (match) anyVisible = true;

                // Highlight the matched term in the card title.
                var title = card.querySelector("h5");
                if (title && card.dataset.title) {
                    if (q && title.textContent.toLowerCase().indexOf(q) !== -1) {
                        var re = new RegExp("(" + q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
                        title.innerHTML = card.dataset.title.replace(re, '<mark class="hl">$1</mark>');
                    } else {
                        title.textContent = card.dataset.title;
                    }
                }
            });

            // When searching, reveal all day-tabs at once so results aren't hidden behind a tab.
            var panes = document.querySelectorAll("#schedule .tab-pane");
            panes.forEach(function (p) {
                if (q) { p.classList.add("show", "active"); }
            });

            if (noResults) noResults.classList.toggle("d-none", anyVisible || q === "");
        });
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
        initScheduleSearch();
        initMobileNav();
        initScrollSpy();
    });
})();
