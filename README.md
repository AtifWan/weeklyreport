# Practice Performance Dashboard

An internal operations dashboard for YourGP (Crace, Denman, Lyneham) that
replaces the weekly "Practice Performance Dashboard" PDF that gets emailed
around. Built on the YourGP design system so it looks and behaves like the
rest of YourGP's internal tools.

**Phase 1 (this build):** static/mock data display only, hand-extracted from
two real editions of the report (Report #55, 16th September 2026, and
Report #36, 6th May 2026). No backend, no build step — open `index.html`
through a local static server and it works.

**Phase 2 (future):** point the data modules in `js/data/` at a live source
(an API, a scheduled export) instead of the hand-typed values below. The
renderers in `js/app.js` never change — they only read the shapes documented
in those data files.

## Running it locally

Needs a static file server (plain `file://` won't let the data scripts and
fonts resolve reliably in every browser):

```
npx serve .
# or
python3 -m http.server 8080
```

Then open `index.html` (or `http://localhost:8080`).

## Pages

Reachable from the sidebar (or the mobile drawer under the hamburger icon),
routed client-side via the URL hash (`#/overview`, `#/debt`, `#/followup`,
`#/reviews`, `#/staff`):

1. **Overview** — condensed traffic-light + current value + trend arrow for
   every tracker across all four other pages, grouped by section, each
   group linking through to its detail page. It holds no numbers of its
   own; it's assembled at load time from the other four data modules so it
   can never drift out of sync with the detail pages.
2. **Debt & Payment Processing** — 3rd Party Debt, Payment Processing &
   Remittance, Doctor Disbursement, Payment Discrepancies. Full tracker
   cards: traffic light, current vs. target, plain-language description,
   5-week status history.
3. **Follow-Up & Action Queues** — Medicare Rejections, Held Billings,
   Reception to Advise, Uncompleted Appointments, eReferrals Out,
   Unallocated Reports (each with an 18/19-report trend line); Faxes Out
   Folder and Direct-to-Patient File Folder per clinic; Patient Claiming
   (per clinic + a 4-report trend); the "At a Glance" tile; HotDoc NUAs.
4. **Reviews & Trends** — Google reviews per clinic (rating, review count,
   rolling-20 average, trend arrow), the week's individual review snippets,
   and the Document Audit volume trend.
5. **Staff & Doctors** — the SLIDE onboarding/induction/offboarding
   dashboard as a 3-column kanban board, with per-person progress.

## Data modules — the Phase 2 seam

Every number lives in `js/data/*.js`, one file per page (plus
`overview.data.js`, which derives its cards from the other four). Each is a
plain script that assigns into a shared `window.DASHBOARD_DATA` object —
classic scripts rather than ES modules so the app also runs by double
clicking `index.html` in a browser that allows local script tags, no
bundler required.

**The schema is built around real reports changing shape week to week.**
Comparing Report #55 (16th Sep 2026) against Report #36 (6th May 2026)
showed several fields that only exist in one edition:

- The entire **Debt Management / Payment Processing & Remittance / Doctor
  Disbursement / Payment Discrepancies** section, and the **Patient
  Claiming** tracker, don't exist before Report #37 — Report #36 has
  neither. `debt.data.js` has an `available` flag the page checks before
  rendering anything; when false (or the field is simply omitted) the page
  shows an explanatory empty state instead of a blank or broken layout.
- Report #36's "At a Glance" tile includes **Healthlink Forms in Parked**
  (12 that week); Report #55 has dropped it. Report #36's **HotDoc NUAs**
  tracks a third **To Action** tracker (with its own traffic light) that
  Report #55 no longer shows as a dedicated card (though the number still
  appears in HotDoc's own raw widget). Both are modelled as an
  `olderReportOnly` item so future data can supply them or omit them
  without a code change, and the current UI renders a plainly-labelled
  "older reports only" placeholder for each rather than pretending they
  don't exist.
- Trend history length varies: most trend charts print the last 19 reports,
  a few tiles' 4/5-week status strips are shorter, and it's normal for
  arrays to be different lengths report to report — nothing assumes a
  fixed size.

When wiring up Phase 2, the shape to match is whatever's already in
`js/data/`: a `null`/omitted field or a missing group is meant to be handled
gracefully, not treated as a data error.

## The traffic light: a deliberate, scoped exception

The YourGP design system's accessibility rule is "good = blue, bad =
vermillion, never green-vs-red" — the source reports this dashboard renders
use a literal green/amber/red traffic light as their entire visual
vocabulary, and preserving that convention (since it's how staff already
read these at a glance) was an explicit requirement for this app. `css/app.css`
reintroduces green/amber/red as `--tl-good` / `--tl-avg` / `--tl-bad`,
scoped to this dashboard only — the base design system's tokens are
untouched and every other component still follows its blue/vermillion rule.
To keep it colour-blind-safe anyway, colour is never the only signal here
either: every status also carries a shape (✓ / – / ✗) and a text label
("Good" / "Average" / "At risk"), and the three-light traffic signal icon
reads correctly in greyscale by which light is lit, not just its hue.

## What's reused vs. added

- `docs/design-system/` is the supplied design system, vendored as-is —
  read `docs/design-system/DESIGN-GUIDELINES.md` before changing anything
  in this app. `index.html` links its stylesheet and assets directly.
- `css/app.css` adds only what this dashboard's content needs beyond that
  library: the traffic-light components, history strips, tracker/kanban/
  review cards, and the inline SVG chart helpers in `js/app.js` (a small
  line-chart and bar-chart renderer, no external charting library).
  Existing classes (`.kpi`, `.panel`, `.chip`, `.rtable`, `.brow`, `.pill`,
  `.grid2`, the app shell) are reused unmodified everywhere they fit.

## Known, deliberate data quirks

A couple of dates in the Staff & Doctors data look inconsistent (e.g. an
offboarding "Last Day of Work" earlier than its "SLIDE Offboarding
Started" date) — that's transcribed exactly as printed in the source
SLIDE dashboard screenshot, not a bug introduced here.
