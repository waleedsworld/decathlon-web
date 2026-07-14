# 🏆 JTI Decathlon '24 — Event Website

> *Four days. Ten-plus sports. One trophy that everybody wants.*

<p align="center">
  <a href="https://decathlon-web.pages.dev/"><img alt="Live site" src="https://img.shields.io/badge/live-decathlon--web.pages.dev-FB5B21?style=for-the-badge&logo=cloudflarepages&logoColor=white"></a>
  <img alt="Built with HTML5" src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white">
  <img alt="Bootstrap 5" src="https://img.shields.io/badge/Bootstrap%205-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white">
  <img alt="Vanilla JS" src="https://img.shields.io/badge/Vanilla%20JS-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black">
  <img alt="No build step" src="https://img.shields.io/badge/build-none%20required-2ea44f?style=for-the-badge">
  <a href="#-license"><img alt="License CC BY 4.0" src="https://img.shields.io/badge/license-CC%20BY%204.0-blue?style=for-the-badge"></a>
</p>

This is the official web home of **JTI Decathlon**, the annual inter-house sports festival at
**LGS Johar Town International** (Lahore). It's a fast, static, dependency-light site that shows off
the line-up, counts down to kick-off, lets visitors search the schedule, and funnels teams straight
to the registration form. No frameworks, no build step, no drama — just clean HTML, CSS and a
sprinkle of vanilla JavaScript that loads in a blink.

![JTI Decathlon hero](docs/media/hero-desktop.png)

## 🎬 Take a look

A quick tour of the site — hero carousel, live countdown, about section and the full four-day
schedule, all in one scroll:

![JTI Decathlon site demo](assets/demo.gif)

Prefer a still? Here's the landing page in full resolution:

![JTI Decathlon landing page](assets/screenshot.png)

---

## 🎬 Live demo

![JTI Decathlon walkthrough](assets/demo.gif)

*(The committed `assets/demo.gif` is a placeholder — replace it with a short screen recording;
see [`assets/README.md`](assets/README.md).) Prefer the real thing?*
**▶️ [decathlon-web.pages.dev](https://decathlon-web.pages.dev/)** — deployed on Cloudflare Pages.

---

## ✨ What's inside

- **🎠 Cinematic hero carousel** — auto-playing event banners with clear calls to action.
- **⏱️ Live countdown to kick-off** — ticks down to the opening ceremony in real time, and when the
  games are over it swaps itself out for a warm *"that's a wrap!"* message. No stale zeros, ever.
- **🔎 Searchable schedule** — start typing (`futsal`, `cricket`, `swimming`…) and the four-day
  timetable filters instantly, matches get highlighted, and results surface across every day-tab at
  once so nothing hides behind a tab.
- **⭐ Personal watchlist** — tap the star on any sport to save it, then flip the *"My Watchlist"*
  toggle to see just your picks. Choices are remembered in your browser (`localStorage`), so they
  stick around across reloads and return visits — no login, no backend.
- **🗓️ Add to Calendar** — one tap downloads a standard `.ics` invite for the opening ceremony that
  drops straight into Apple Calendar, Google Calendar or Outlook. It disappears once the games begin.
- **📅 Four-day timetable** — every sport, round, venue and final, laid out day by day.
- **📱 Genuinely mobile-first** — sticky nav, a hamburger menu that closes itself after you tap, and
  layouts that behave from a 390px phone up to an ultra-wide monitor.
- **🧭 Scroll-aware navigation** — the active menu item follows you as you scroll.
- **📇 Contacts + one-tap registration** — every organiser's email and phone is a real `mailto:` /
  `tel:` link, and "Register Now" jumps straight to the Google Form.
- **🖼️ Self-hosted assets** — banners and the crest live in the repo, so the site doesn't break if a
  third-party image host goes down.
- **🧪 Built-in A/B testing** — a dependency-free harness (`js/ab-testing.js`) that assigns sticky
  variants, swaps CTA copy right in the markup, and emits exposure/conversion events you can wire to
  any analytics backend. See [Running experiments](#-running-experiments) below.

![Searchable schedule](docs/media/schedule-search.png)

---

## 🚀 Getting it running (beginner-friendly, promise)

You don't need Node, npm, or any build tooling. This is plain static HTML — if you can open a file,
you can run this site. Here are three ways, easiest first.

### Prerequisites

- A web browser (you already have one 😄).
- Optional but recommended: **Python 3** (ships with macOS/Linux; on Windows grab it from
  [python.org](https://www.python.org/downloads/)) — used to run a tiny local server so relative
  paths and the `sports/` sub-site resolve correctly.
- Optional: **Git**, to clone instead of downloading a zip.

### 1. Get the code

```bash
git clone https://github.com/waleedsworld/decathlon-web.git
cd decathlon-web
```

*(No Git? Click the green **Code → Download ZIP** button on GitHub and unzip it.)*

### 2. Serve it locally

Pick your favourite — all three work:

```bash
# Option A — Python (no install needed on Mac/Linux)
python3 -m http.server 5409

# Option B — Node, if you'd rather
npx serve -l 5409

# Option C — VS Code
# Install the "Live Server" extension, right-click index.html → "Open with Live Server"
```

### 3. Open it

Visit **http://localhost:5409/** in your browser. That's it — you're looking at JTI Decathlon. 🎉

> **Why serve instead of double-clicking `index.html`?** Opening the file directly (`file://`) works
> for the landing page, but the linked `sports/` sub-site and some relative assets behave best over
> `http://`. A local server keeps everything happy.

---

## 🕹️ Usage

Once the site is up, here's what each interactive bit does and how to drive it:

| Feature | How to use it | Where it lives |
| --- | --- | --- |
| **Countdown** | Loads automatically; reads `data-target` on `#countdown` | `index.html`, `js/app.js` |
| **Schedule search** | Type a sport into the search box — results filter + highlight live across all day-tabs | `index.html`, `js/app.js` |
| **Day tabs** | Click a day to jump the timetable to it | `index.html` |
| **Register** | "Register Now" opens the team Google Form in a new tab | `index.html` |
| **Mobile menu** | Tap the hamburger; it auto-closes after you pick a link | `js/app.js` |
| **Scroll-spy nav** | Just scroll — the active nav item tracks your position | Bootstrap `data-bs-spy` |

---

## 🗂️ Project structure

```
decathlon-web/
├── index.html          # The main single-page event site
├── css/
│   ├── bootstrap.min.css   # Base grid + components
│   ├── style.css           # Theme (colours, typography)
│   └── app.css             # ✨ Hand-built enhancements (countdown, search, watchlist, mobile polish)
├── js/
│   ├── main.js             # Carousel, back-to-top, counters
│   └── app.js              # ✨ Countdown, search, watchlist, add-to-calendar, scroll-spy, mobile-nav
├── img/                # Banners, crest, favicon (self-hosted)
├── lib/                # Owl Carousel, easing, waypoints, counterup
├── sports/             # Standalone "Sports categories" sub-page
├── about.html · class.html · team.html · …   # Extra content pages
├── assets/             # demo.gif (README animation) + notes
└── docs/media/         # Screenshots used in this README
```

---

## 🏗️ Architecture

There is no server and no bundler — the browser is the entire runtime. The flow is deliberately flat:

```
Browser
  │
  ├─▶ index.html ──▶ css/{bootstrap,style,app}.css   (layout → theme → enhancements)
  │                └▶ js/main.js  (Owl Carousel, counters, back-to-top)
  │                └▶ js/app.js   (countdown • live schedule search • scroll-spy • mobile nav)
  │
  ├─▶ sports/index.html            (standalone "categories" sub-site)
  └─▶ about · team · class · …     (static content pages)
```

**Design principles**

- **Progressive enhancement** — the markup is meaningful on its own; `app.js` layers on the
  countdown, search and nav behaviour without blocking first paint.
- **Local-first assets** — Bootstrap, jQuery and Owl Carousel are bundled under `lib/`/`css/`, and
  banners live in `img/`, so the site keeps working if a CDN or image host goes down.
- **Zero build** — what's in the repo is exactly what ships; deploys are a static file copy to
  Cloudflare Pages.

---

## 🛠️ Tech stack

- **HTML5** + **Bootstrap 5** for structure and the responsive grid.
- **Vanilla JavaScript** (zero build step) for the countdown, live search, scroll-spy and mobile nav.
- **jQuery + Owl Carousel** for the hero and sponsors sliders (bundled locally).
- **Google Fonts** — Oswald (headlines) & Rubik (body).

---

## 🧪 Running experiments

The site ships with a tiny, dependency-free A/B harness in `js/ab-testing.js`. It assigns each
visitor a **sticky** variant (persisted in `localStorage`, split deterministically so buckets stay
balanced), applies the winning copy straight in the DOM, and fires events you can forward anywhere.

**Declarative — no JavaScript needed.** Opt an element into an experiment with data attributes:

```html
<a href="/register"
   data-ab-exp="hero_cta_copy"
   data-ab-text-control="Join Us"
   data-ab-text-bold="Claim Your Spot"
   data-ab-goal="register">Join Us</a>
```

The harness reads the visitor's variant for `hero_cta_copy`, swaps the text to the matching
`data-ab-text-<variant>` value, records an **exposure**, and (because `data-ab-goal` is set) records a
**conversion** when the element is clicked. Besides `text`, you can vary `html`, `href` and `class`
(`data-ab-html-*`, `data-ab-href-*`, `data-ab-class-*`).

**Define splits** (optional — otherwise a 50/50 `control`/`variant` split is inferred) via a global
before the script loads:

```html
<script>
  window.AB_CONFIG = { experiments: {
    hero_cta_copy: { variants: [{ id: "control", weight: 1 }, { id: "bold", weight: 1 }] }
  } };
</script>
<script src="js/ab-testing.js"></script>
```

**Read variants / fire goals / collect data in code:**

```js
if (AB.variant("hero_cta_copy") === "bold") { /* ... */ }
AB.track("newsletter_signup", { plan: "pro" });   // custom goal
AB.on(function (evt) { myAnalytics(evt.name, evt.data); }); // every exposure/conversion
```

Every event is also pushed onto `window.abDataLayer` and dispatched as an `ab:event` CustomEvent, so
wiring it to GA, Plausible or your own endpoint is a one-liner. Handy QA switches: append
`?ab_debug=1` to log events to the console, or `?ab_reset=1` to clear this browser's assignments.

The homepage runs two live examples: `hero_cta_copy` on the banner buttons and `register_cta_copy` on
the closing registration button.

---

## 🎨 Customising it for next year

- **Change the countdown date:** edit the `data-target` attribute on `#countdown` in `index.html`
  (ISO-8601, e.g. `2025-02-15T09:00:00+05:00`). Everything else — including the *"that's a wrap"*
  fallback — is automatic.
- **Update the schedule:** each sport is a `.schedule-card` block under its day-tab. Copy one, tweak
  the title/venue, done. Search and highlighting pick it up for free.
- **Swap banners:** drop new images into `img/` and update the `src` in the carousel.
- **Registration link:** search for the Google Form URL in `index.html` and replace it.

---

## 📸 Screenshots

| Desktop | Mobile |
| --- | --- |
| ![Full desktop](docs/media/full-desktop.png) | ![Full mobile](docs/media/full-mobile.png) |
| ![Countdown](docs/media/countdown.png) | ![Schedule](docs/media/schedule.png) |

---

## 📜 License

The base HTML template is provided by **HTML Codex** under a
**Creative Commons Attribution 4.0 International (CC BY 4.0)** license — see [`LICENSE.txt`](LICENSE.txt).
Custom code, copy and the event branding in this repository were built for LGS Johar Town International.
Photography and event branding © their respective owners.

---

## 🙌 Credits

Designed and built by **Waleed Ajmal** for LGS Johar Town International.

Now go pick a sport and register — the arena's waiting. 🏅
