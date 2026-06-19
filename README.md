# 🏆 JTI Decathlon '24 — Event Website

> *Four days. Ten-plus sports. One trophy that everybody wants.*

This is the official web home of **JTI Decathlon**, the annual inter-house sports festival at
**LGS Johar Town International** (Lahore). It's a fast, static, dependency-light site that shows off
the line-up, counts down to kick-off, lets visitors search the schedule, and funnels teams straight
to the registration form. No frameworks, no build step, no drama — just clean HTML, CSS and a
sprinkle of vanilla JavaScript that loads in a blink.

![JTI Decathlon hero](docs/media/hero-desktop.png)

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
└── docs/media/         # Screenshots used in this README
```

---

## 🛠️ Tech stack

- **HTML5** + **Bootstrap 5** for structure and the responsive grid.
- **Vanilla JavaScript** (zero build step) for the countdown, live search, scroll-spy and mobile nav.
- **jQuery + Owl Carousel** for the hero and sponsors sliders (bundled locally).
- **Google Fonts** — Oswald (headlines) & Rubik (body).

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

## 🌐 Live site

**▶️ [decathlon-web.pages.dev](https://decathlon-web.pages.dev/)** — deployed on Cloudflare Pages.

---

## 📜 Credits

Designed and built by **Waleed Ajmal** for LGS Johar Town International.
Photography and event branding © their respective owners.

Now go pick a sport and register — the arena's waiting. 🏅
