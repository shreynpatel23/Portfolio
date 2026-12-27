# shreynpatel.com

Personal portfolio of **Shrey Patel**, Engineering Manager and Senior Full Stack Engineer.

**Live:** [https://shreynpatel.com](https://shreynpatel.com)

A single, hand-built page: plain HTML, CSS and JavaScript with no build step, served by GitHub Pages. Motion is hand-written; there are no JavaScript libraries.

---

## Contents

- [What is on the page](#what-is-on-the-page)
- [Project structure](#project-structure)
- [Run it locally](#run-it-locally)
- [Deploy](#deploy)
- [How the motion works](#how-the-motion-works)
- [Editing guide](#editing-guide)
- [Design system](#design-system)
- [Accessibility and performance](#accessibility-and-performance)
- [Known gotchas](#known-gotchas)
- [Domain and DNS](#domain-and-dns)

---

## What is on the page

| # | Section | Anchor | What it shows |
|---|---|---|---|
| | Hero | `#top` | Name, tagline with a rotating last word, four key numbers, dot field that follows the pointer |
| | Marquee | | Slow, constant strip of focus areas |
| 01 | Selected work | `#work` | Five project cards, each with a working demo, moved through by scrolling, swiping, arrow keys or name: Surfacemap (with the PromptSight note), Oro AI Interview module, Rategate, Awayme, PharmaTrack |
| 02 | How my team ships | `#approach` | The evals-first agent workflow at Oro Money, and the PromptSight agent-team loop |
| 03 | Experience | `#experience` | Six roles, latest first, moved through by scrolling or by dragging a slider |
| 04 | Open source | | npm library and GitHub |
| 05 | Stack | `#stack` | Grouped, plain-text skills |
| 06 | Contact | `#contact` | Email, LinkedIn, GitHub, resume download |

The demos inside the project cards (heatmap, mock interview, review flow, calendar, inventory) are built in code with sample data. They are not screenshots of client systems.

---

## Project structure

```
.
├── index.html              The whole page: markup and all copy
├── index.js                Motion and small behaviours (one IIFE, no modules)
├── styles/styles.css       All styles: tokens, sections, responsive rules
├── Shrey_Patel_Resume.pdf  Downloaded by the Resume buttons as Shrey-Patel-Resume.pdf
├── images/favicon.svg      The only image the current page uses
├── images/*                Legacy assets from the previous site (see below)
├── CNAME                   Custom domain for GitHub Pages: shreynpatel.com
├── CLAUDE.md               Working rules for Claude Code sessions in this repo
└── README.md
```

**Legacy images.** Everything in `images/` except `favicon.svg` belongs to the previous version of the site and is not referenced anywhere. It is kept for now; remove it in a separate commit when you are sure nothing links to those files.

### External dependencies

Only the fonts: Geist and Geist Mono from Google Fonts. There are no script dependencies.

---

## Run it locally

No install or build is needed. Serve the folder with any static server:

```bash
python3 -m http.server 5173
```

Then open [http://localhost:5173](http://localhost:5173).

Open the page through a server rather than as a `file://` URL, so the fonts and the resume download behave as they do in production.

---

## Deploy

GitHub Pages builds the site from the **`main` branch, root folder** (classic Pages build). Every push to `main` goes live, usually within a minute.

Recommended flow:

1. Work on a branch.
2. Check the page locally at desktop (1440 px) and phone (375 px) widths.
3. Merge into `main` and push.
4. Check that the Pages build passed:
   ```bash
   gh api repos/shreynpatel23/Portfolio/pages/builds/latest --jq '.status'
   ```
5. Hard refresh [https://shreynpatel.com](https://shreynpatel.com) (Cmd+Shift+R).

### Cache busting

Browsers cache `styles.css` and `index.js` aggressively. Both are linked with a version query, for example `styles/styles.css?v=20` and `index.js?v=8`. **Bump the number in `index.html` whenever you change either file**, or returning visitors may see a mix of old and new code.

---

## How the motion works

All motion lives in `index.js`.

1. **Before paint** (inline script in `<head>`): adds `js` to `<html>`, then `rm` if the visitor prefers reduced motion, otherwise `pinned`. If `index.js` has not started within 3 seconds, `pinned` is removed and Projects and Experience become plain lists.
2. **Scroll-driven sections** (`pinScroll`): Projects and Experience are each a tall `.track` holding a sticky `.pin`. Scroll position only decides which item is current. The change itself plays on a spring (`SPEED`) that always finishes, so stopping the scroll never leaves two items half swapped. Tabs, buttons, arrow keys, swipes and the slider move the page scroll to the matching item, so scroll stays the single source of truth.
   - `ratio` sets how much scrolling each item takes.
   - Content taller than the frame (mostly on phones) scrolls inside the frame before the next item appears.
   - Vertical wheel and touch scrolling is never blocked. Only sideways trackpad swipes over the project cards are handled.
3. **Demos:** heatmap readout, interview playback, rating flow, calendar density and stock levels, plus the "Run a task" agent flow.
4. **Small things:** hero dot field (canvas, paused off screen), rotating tagline word, active nav link, marquee, year and IST clock.

---

## Editing guide

All copy lives in `index.html`. Facts on the page come from Shrey's experience notes; do not add numbers, clients or claims that are not confirmed there.

### Add or change a project card

Cards are the `<article class="card">` elements in the `#work` section. Copy one and change the `--hue`, `id`, `data-n`, tag, `NN / NN` counter, title, tagline, body, bullets, demo and buttons (`.btn--visit` inside `.card__links`). Then add a matching tab in `.pick__tabs`, and update the total in the counter and the section intro.

### Add or change a role

Roles are the `<article class="role">` elements in the `#experience` section, newest first. The slider shows them in the same order and builds its stops from each role's date and employer. If the number of roles changes, update the slider's `max` value and the `5 / 6` width of `.scrub__track input`.

### Update the stack

Edit the four `<div class="skills__row">` rows in the `#stack` section. Keep it to skills used in production.

### Replace the resume

1. Copy the new PDF over `Shrey_Patel_Resume.pdf` (keep this file name; the buttons download it as `Shrey-Patel-Resume.pdf`).
2. Clean its metadata so it does not show a tool name such as HeadlessChrome as the author.
3. Read the whole PDF before pushing; it is public, and anything in it (including the phone number) is published.

### Change colours or fonts

See [Design system](#design-system). Colours are CSS custom properties at the top of `styles.css`.

---

## Design system

| Token | Value | Use |
|---|---|---|
| `--bg` | `#0b0b0c` | Page background |
| `--panel` | `#161618` | Cards and panels |
| `--text` | `#f2f1ec` | Main text |
| `--muted` | `#9a9993` | Secondary text |
| `--dim` | `#5f5e59` | Tertiary text |
| `--accent` | `#d4ff3f` | Accent: links, highlights, slider |
| `--line`, `--line-2` | white at 9% and 16% | Hairlines and borders |
| `--radius` | `22px` | Card corners |

- **Type:** Geist for everything, Geist Mono for small labels (section kickers, counters, tags). No serif or italic accents.
- **Accent words** are set apart by colour only.
- **Hover states are subtle:** small colour and border shifts and a 2 px arrow nudge.
- **Breakpoints:** 900 px (cards and roles become one column, flow goes vertical) and 720 px (phone layout, nav links hidden).

---

## Accessibility and performance

- `prefers-reduced-motion: reduce` turns off pinning and animation; projects and roles show as ordinary lists.
- The page reads fully without JavaScript.
- A "Skip to work" link is the first focusable element.
- Every demo works by keyboard. Projects and roles that are not current are `inert`.
- Keyboard focus is shown with an accent outline.
- Mostly `transform`, `opacity` and colour are animated. There is no intro loader and no WebGL.

---

## Known gotchas

- **Programmatic scrolling must pass `behavior: "instant"`** inside `pinScroll`, because the page uses `scroll-behavior: smooth` for nav links.
- **No `overflow: hidden` on ancestors of `.pin`.** It breaks `position: sticky`; use `overflow-x: clip`.
- **Phones resize the viewport as the address bar slides.** On touch devices only a width change re-measures the pinned sections.
- **Testing in a background browser tab.** Browsers throttle `requestAnimationFrame` in hidden tabs, so animations may look frozen. Test in a visible window.

---

## Domain and DNS

The domain is registered with Squarespace Domains. DNS points at GitHub Pages:

| Type | Host | Value |
|---|---|---|
| A | @ | 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153 |
| AAAA | @ | 2606:50c0:8000::153, 2606:50c0:8001::153, 2606:50c0:8002::153, 2606:50c0:8003::153 |
| CNAME | www | shreynpatel23.github.io |

Squarespace's email-security TXT records (SPF, DMARC, DKIM) are kept so nobody can send mail as the domain.

In the repository settings, Pages uses the custom domain `shreynpatel.com` with **Enforce HTTPS** on. The certificate is issued and renewed by GitHub. The `CNAME` file in the repo root must stay; deleting it detaches the domain.

---

© Shrey Patel. All rights reserved.
