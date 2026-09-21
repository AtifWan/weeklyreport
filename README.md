# Practice Performance Dashboard

An internal operations dashboard for YourGP (Crace, Denman, Lyneham) that
replaces the weekly "Practice Performance Dashboard" PDF that gets emailed
around. Built on the YourGP design system so it looks and behaves like the
rest of YourGP's internal tools.

**Phase 1 (this build):** static/mock data display only, hand-extracted from
two real editions of the report — Report #55 (16th September 2026) and
Report #36 (6th May 2026) — with a report picker to switch between them.
No backend, no build step — open `index.html` through a local static
server and it works.

**Phase 2 (future):** point the data modules in `js/data/` at a live source
(an API, a scheduled export) instead of the hand-typed values below, and
extend `reports.registry.js` as more weekly reports come in. The renderers
in `js/app.js` never change — they only read the shapes documented in
those data files, keyed by report number.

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

1. **Overview** — a top row featuring the 5 most critical at-risk metrics
   as large cards, any further at-risk items condensed into a one-row-
   per-metric list, a Good/Average/At-risk health strip (doubling as a
   click-to-filter control), then every tracker across all four other
   pages condensed to a single line each (grouped by section, worst
   status first, "good" ones collapsed into a compact pill row) — see
   "Information architecture" below for why. It holds no numbers of its
   own — it's assembled at load time from the other four data modules for
   whichever report is selected, so it can never drift out of sync with
   them. Every row/pill/card is clickable and jumps straight to (and
   briefly highlights) that tracker on its detail page.
2. **Debt & Payment Processing** — 3rd Party Debt, Payment Processing &
   Remittance, Doctor Disbursement, Payment Discrepancies. Every tracker
   here is a status row (traffic light, current vs. target, 5-week
   history as a sparkline) rather than a full card — none of this page's
   metrics are a raw number, so none of them earn the "big number" stat
   tile treatment (see "Information architecture" below). Each of the 4
   groups is collapsible, open by default only while it has something
   short of good in it. Guarded by an `available` flag since this whole
   section doesn't exist before Report #37.
3. **Follow-Up & Action Queues** — Medicare Rejections, Held Billings,
   Reception to Advise, Uncompleted Appointments, eReferrals Out,
   Unallocated Reports (each with an 18/19-report trend line); Faxes Out
   Folder and Direct-to-Patient File Folder per clinic; Patient Claiming
   (per clinic + a 4-report trend); the "At a Glance" tile, which also
   carries the Document Audit volume trend; HotDoc NUAs. Every tracker
   here is a real count, so each renders as a stat tile (big number +
   sparkline) rather than a status row — except Medicare Rejections and
   HotDoc's "To Call", kept as full traffic-light + trend-chart cards as
   this page's two headline metrics. Has its own search box and status
   filter (Good/Average/At risk) across every tracker, clinic tile and
   at-a-glance row on the page.
4. **Reviews & Trends** — Google reviews per clinic (rating, review count,
   rolling-20 average, trend arrow) and the week's individual review
   snippets (with the practice's own replies where the source showed
   one).
5. **Staff & Doctors** — the SLIDE onboarding/induction/offboarding
   dashboard as a 3-column kanban board, with per-person progress and a
   name/role/department/coach search box.

## The report picker

The calendar button in the top-right (📅 "Report #55 · 16 Sep 2026") opens
a popover with:
- **Quick-select** buttons for every report that actually has data loaded
  (currently #36 and #55).
- **A real month calendar** built from `js/data/reports.registry.js` —
  every Wednesday from Report #1 (26th Aug 2025) to Report #55 has its
  real date plotted, coloured teal and clickable if data is loaded, or
  greyed out and disabled (with a "not loaded in Phase 1" tooltip) if not.

Switching reports re-renders every page against the newly selected
report's data the next time it's visited — including Overview, which
recomputes its whole curated view.

## Data modules — the Phase 2 seam

Every number lives in `js/data/*.js`: one file per page, each keyed by
report number (`window.DASHBOARD_DATA.followup[55]`,
`...followup[36]`, etc.), plus `reports.registry.js` (the full list of
report dates and which ones are loaded) and `overview.data.js` (which
derives its cards from the other four for whichever report is active).
Each is a plain script assigning into a shared `window.DASHBOARD_DATA`
object — classic scripts rather than ES modules so the app also runs by
double clicking `index.html` in a browser that allows local script tags,
no bundler required. One field crosses this boundary the same way
Overview does: `documentAudit` still lives in `reviews.data.js` (it's
sourced from the same weekly PDF page as the Google reviews) but renders
on the Follow-Up & Action Queues page, inside "At a Glance" — `renderFollowup()`
reads `D.reviews[reportId].documentAudit` directly rather than the data
being duplicated into `followup.data.js`.

**The schema is built around real reports changing shape week to week.**
Comparing Report #55 against Report #36 showed several fields that only
exist in one edition:

- The entire **Debt Management / Payment Processing & Remittance / Doctor
  Disbursement / Payment Discrepancies** section, and the **Patient
  Claiming** tracker, don't exist before Report #37 — Report #36 has
  neither. `debt.data.js` has an `available` flag the page checks before
  rendering anything, and `followup.data.js` simply omits
  `patientClaiming` for #36; when either is missing, the page shows an
  explanatory empty state instead of a blank or broken layout.
- Report #36's "At a Glance" tile includes **Healthlink Forms in Parked**
  (12 that week); Report #55 has dropped it. Report #36's **HotDoc NUAs**
  tracks a third **To Action** tracker (with its own traffic light) that
  Report #55 no longer shows as a dedicated card (though the number still
  appears in HotDoc's own raw widget). Both are modelled as an
  `olderReportOnly` item on the report that dropped them, so future data
  can supply or omit them without a code change — the UI renders a
  plainly-labelled "older reports only" placeholder for each rather than
  pretending they don't exist.
- Trend history length varies: most trend charts print the last 19
  reports, a few tiles' status strips are shorter (4 or 5 weeks), and it's
  normal for arrays to be different lengths report to report — nothing
  assumes a fixed size. A `trend: null` (as opposed to the field simply
  not existing) marks a tracker whose source chart uses a colour-cycling
  legend that couldn't be read back to a reliable left-to-right order —
  see Report #36's Unallocated Reports and Faxes Out Folder — and the UI
  shows a plain note rather than guessing at numbers.

When wiring up Phase 2, the shape to match is whatever's already in
`js/data/`: a `null`/omitted field or a missing group is meant to be
handled gracefully, not treated as a data error. New reports just need a
new key added to each data module plus an entry (or a flipped `hasData`)
in `reports.registry.js`.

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

## Information architecture: stat tiles, status rows, and density by status

Overview, Debt & Payment and Follow-Up originally rendered every metric —
25-40 per page — as the same large card (traffic light, big number,
description, history strip), regardless of whether that metric was a real
quantity or a threshold reading, and regardless of whether it needed any
attention at all. This restructure splits that one card into pieces sized
to what the metric actually is and how urgent it currently is, using only
the existing tokens and status vocabulary (`--tl-good`/`-avg`/`-bad`,
`.tl-dot`, `.tl-label`, `tlightHtml()`) — no new colors, fonts, or brand
elements anywhere.

- **Stat tile vs. status row.** Every metric's `current` field in the data
  already told us which it is: a real magnitude (a count, a dollar
  figure, a percentage that's an actual measurement) gets a **stat tile**
  — the big bold number kept, plus a small sparkline. A threshold/state
  reading (Debt & Payment stores these as bucketed text like `"Reduced"`,
  `">14 Days"`, `"More than 5"` — never a raw number) gets a **status
  row** instead: traffic light/dot + label + a small status badge, about
  a third of a stat tile's height, no giant number because there isn't
  one to show. Applying this consistently turned up a clean split: every
  one of Debt & Payment's 13 trackers is a status row (the page has no
  stat tiles at all), and every one of Follow-Up's queue/HotDoc trackers
  and Patient Claiming's two totals is a stat tile.
- **One shared sparkline everywhere a trend is shown** (`sparklineSVG()`
  in `js/app.js`, building on `sparkSVG()` — a small inline-SVG line +
  dot, written earlier in the file but never actually called until this
  pass) — replacing the old 5/4-dot history strips on Overview, Debt &
  Payment and the per-clinic folder tiles, colour-matched to the metric's
  own status. A qualitative history (good/average/atrisk dots, as Debt &
  Payment's `history5` and the clinic folders' `history4` are) maps onto
  an ordinal scale (`sparklineFromHistory()`: atrisk=0, average=1, good=2)
  so it draws through the exact same component as a numeric trend, rather
  than keeping a second dot-strip widget just for qualitative data.
- **Full trend/line charts are reserved for 2-3 headline metrics per
  page** rather than appearing on every tracker card. Follow-Up keeps
  Medicare Rejections and HotDoc's "To Call" as full cards; Debt & Payment
  has no numeric trend data for *any* tracker (only the qualitative
  5-week history), so it has no headline-chart candidate under the
  current data and is status rows throughout.
- **Density follows status, not a fixed grid.** Within any group, at-risk
  and average metrics sort first as full stat tiles/status rows;
  everything "good" collapses into a compact pill list underneath
  (`metricPillHtml()`) — so a clean subsection barely takes any room next
  to one that still needs attention, instead of every metric getting the
  same size regardless of how much it matters right now. `sortByStatus()`
  applies this worst-first order everywhere a list or grid used to render
  in raw data order.
- **Debt & Payment / Follow-Up subsections collapse by default only when
  clean.** Each group defaults open if it has anything short of good in
  it, closed only once every tracker inside is good
  (`groupNeedsAttention()`). Worth knowing: under both currently-loaded
  reports, every single group on both pages has at least one non-good
  tracker, so this doesn't visually collapse anything *yet* — it starts
  paying off the first time a subsection is genuinely clean.
- **Overview de-duplicates itself.** Every section below the top row used
  to repeat that page's cards in full, identical to the detail page.
  Now each metric is one line (`denseRowHtml()` for anything short of
  good, `metricPillHtml()` for good, both clickable through to the real
  card on the detail page) instead of a second full-size copy — applied
  to all four sections (Debt & Payment, Follow-Up, Reviews, Staff) for
  consistency, not just Debt & Payment as literally named in the original
  ask, since all four were equally duplicated.
- **Overview's top row features the 5 most critical at-risk metrics**
  (`featureCardHtml()`) as larger cards; there's no numeric severity score
  in the data to rank "most critical" by, so the rule is simply the first
  5 at-risk metrics encountered in page order (Debt & Payment → Follow-Up
  → Reviews → Staff). Anything beyond those 5 still needing attention
  drops to the same condensed one-row-per-metric list as the rest of the
  page rather than a second row of big cards.
- **Nothing dropped from the data was thrown away outright** — a compact
  row/tile/pill doesn't have room for a full description or "Target: …"
  line, so that text moved to the same hover tooltip mechanism the charts
  already use (`tipAttr()`), reachable on hover instead of gone.

## Chart sizing and currency formatting

Every trend/bar chart always shows every point's date **and** value directly
on the chart — nothing is thinned out or hidden behind hover-only tooltips
(the custom tooltip below is a convenience, not the only way to read a
number). Two sizing modes, picked automatically from the series length:

- **8 points or fewer** — the chart is fully responsive (`width: 100%`,
  scales with its container).
- **More than 8 points** — the chart switches to a fixed native pixel width
  (enough for every point's label to sit horizontally, no rotation) inside
  a `.chartbox-scroll` wrapper that scrolls horizontally only if its
  container is narrower than that fixed width, with a right-edge fade hint
  (same pattern as the vendored table scroll affordance) showing there's
  more to see. Follow-Up Queues and HotDoc NUAs — the sections with these
  longer 18/19-report trend lines — give their tracker cards the full row
  width (`.trackers.trackers-charts`) instead of splitting two-up, so on a
  normal desktop width almost the entire chart fits without scrolling; on
  narrow/mobile viewports it scrolls within the card, never breaking the
  page's own width.
- The y-axis headroom above the tallest bar/point is a flat 15% padding
  (`headroomMax`), not a rounded-up "nice number" scale — neither chart
  draws a visible axis, so rounding up to the next power-of-ten-ish value
  (e.g. a max of 11,416 becoming a 20,000 ceiling) only wasted vertical
  space and made the chart look disconnected from its heading.
- Dollar figures on charts use `moneyCompact` (whole-dollar AUD, e.g.
  `$11,416`) rather than the detail-page `money` helper's cents precision —
  cents aren't legible at chart-label size and aren't worth the extra width.

## Interactivity

- **Custom chart tooltips** — every chart point/bar carries a `data-tip`
  attribute; a single delegated listener shows the design system's own
  dark pill tooltip (`.chart-tip`) following the cursor, instead of the
  plain browser title tooltip.
- **Clickable drill-through** — every card on Overview is a full click
  target (and keyboard-focusable) that jumps to its tracker's detail page
  and briefly highlights it there.
- **Clickable health-strip filter** — Overview's "13 Good / 9 Average / 11
  At risk" pills are toggle buttons: clicking one filters every section's
  cards down to just that status (and hides the Needs Attention hero,
  which is redundant once a status is picked); clicking the same pill
  again, or the "✕ Clear filter" link that appears alongside them, goes
  back to showing everything. The counts themselves are always the
  unfiltered totals.
- **Search & filter** — Debt & Payment Processing and Follow-Up & Action
  Queues both have a search box and a Good/Average/At-risk status filter
  (shared markup/wiring — `filterBarHtml`/`wireFilters` in `js/app.js`)
  across every tracker, and on Follow-Up also every clinic tile and
  at-a-glance row; Staff & Doctors has a name/role/department/coach
  search across all three kanban columns.
- **Collapsible sections** — every group on Debt & Payment Processing and
  Follow-Up & Action Queues can be collapsed to focus on one area at a
  time, and defaults open or closed based on whether it currently has
  anything short of good in it (see "Information architecture" above).

## What's reused vs. added

- `docs/design-system/` is the supplied design system, vendored as-is —
  read `docs/design-system/DESIGN-GUIDELINES.md` before changing anything
  in this app. `index.html` links its stylesheet and assets directly.
- `css/app.css` adds only what this dashboard's content needs beyond that
  library: the traffic-light components, history strips, tracker/kanban/
  review cards, the report picker/calendar popover, and the inline SVG
  chart helpers in `js/app.js` (a small line-chart and bar-chart renderer,
  no external charting library). Existing classes (`.kpi`, `.panel`,
  `.chip`, `.rtable`, `.brow`, `.pill`, `.grid2`, `.filters`, `.chart-tip`,
  the app shell) are reused unmodified everywhere they fit.

## Known, deliberate data quirks

A couple of dates/headcounts look inconsistent across the two reports —
transcribed exactly as printed in the source, not bugs introduced here:
- Report #36 lists **Lisa Martin** in both the Onboarding column and as
  the first Induction card (the Induction column even carries a "5
  people" badge while the stat tile says "4 in induction") — she's
  mid-transition between the two stages in the source screenshot.
- Report #55's offboarding dates for **Maria Ianelli** and **Neena Sood**
  show a "Last Day of Work" earlier than their "SLIDE Offboarding
  Started" date.
