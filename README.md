# Practice Performance Dashboard

An internal operations dashboard for YourGP (Crace, Denman, Lyneham) that
replaces the weekly "Practice Performance Dashboard" PDF that gets emailed
around. Built on the YourGP design system so it looks and behaves like the
rest of YourGP's internal tools.

**Phase 1 (this build):** static/mock data display only, hand-extracted from
real editions of the report — currently Report #56 (22nd September 2026)
down through #38 (19th May 2026) — skipping only #40 (3rd June 2026),
whose PDF wasn't available — plus #36 (6th May 2026), with more being
added — with a report picker to switch between them. No backend, no
build step — open `index.html` through a local static server and it
works.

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

1. **Overview** — Follow-Up & Action Queues' 6 queue trackers plus Faxes
   Out Folder (the report's "main" traffic-light trackers) as compact
   traffic-light cards first, then Debt & Payment Processing's trackers
   the same way, then a Good/Average/At-risk health strip (doubling as a
   click-to-filter control) and a "Needs attention" panel featuring the
   5 most critical at-risk metrics as large cards plus a condensed list
   for any more, then everything else — Follow-Up's remaining trackers,
   At a Glance, Reviews & Trends, Staff & Doctors — condensed to a single
   line each (worst status first, "good" ones collapsed into a compact
   pill row) — see "Overview's information architecture" below. It holds
   no numbers of its own — it's assembled at load time from the other
   four data
   modules for whichever report is selected, so it can never drift out
   of sync with them. Every row/pill/card is clickable and jumps straight
   to (and briefly highlights) that tracker on its detail page.
2. **Debt & Payment Processing** — 3rd Party Debt, Payment Processing &
   Remittance, Doctor Disbursement, Payment Discrepancies. Full tracker
   cards: traffic light, current vs. target, plain-language description,
   up-to-8-week status history, each section collapsible. Guarded by an
   `available` flag since this whole section doesn't exist before
   Report #37.
3. **Follow-Up & Action Queues** — Medicare Rejections, then Patient
   Claiming (per clinic + a 4-report trend) nested right underneath it —
   per explicit instruction that it flow directly under Medicare
   Rejections, not merely somewhere later on the page — then the
   remaining queue trackers (Held Billings, Reception to Advise,
   Uncompleted Appointments, eReferrals Out, Unallocated Reports, each
   with an 18/19-report trend line); Faxes Out Folder and
   Direct-to-Patient File Folder per clinic; the "At a Glance" tile,
   which also carries the Document Audit volume trend; HotDoc NUAs. Has
   its own search box and status filter (Good/Average/At risk) across
   every tracker, clinic tile and at-a-glance row on the page.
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
Comparing Report #55 against Report #36 (and now Report #56) showed
several fields that only exist in some editions:

- The entire **Debt Management / Payment Processing & Remittance / Doctor
  Disbursement / Payment Discrepancies** section, and the **Patient
  Claiming** tracker, don't exist before Report #37 — Report #36 has
  neither. `debt.data.js` has an `available` flag the page checks before
  rendering anything, and `followup.data.js` simply omits
  `patientClaiming` for #36; when either is missing, the page shows an
  explanatory empty state instead of a blank or broken layout. The two
  groups within that section can vary independently, too — Report #56
  drops Doctor Disbursement and Payment Discrepancies entirely while
  keeping the other two, so `debt.groups` is just whichever groups that
  edition actually printed, with a `note` explaining the gap.
- Report #36's "At a Glance" tile includes **Healthlink Forms in Parked**
  (12 that week); Reports #55 and #56 have dropped it. Report #36's
  **HotDoc NUAs** tracks a third **To Action** tracker (with its own
  traffic light) that Reports #55 and #56 no longer show as a dedicated
  card (though the number still appears in HotDoc's own raw widget each
  week — 3 in #55, 2 in #56). All three are modelled as an
  `olderReportOnly` item on the reports that dropped them, so future data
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

## Overview's information architecture

Overview originally repeated the same large card (traffic light, big
number, trend arrow) for every one of the 25-40 tracked metrics, in a flat
grid — it read as monotonous with nothing to anchor on. This is scoped to
Overview only: Debt & Payment Processing and Follow-Up & Action Queues
kept their original full tracker cards after this was tried there too and
didn't land well. Everything below reuses the existing tokens and status
vocabulary (`--tl-good`/`-avg`/`-bad`, `.tl-dot`) — no new colors, fonts,
or brand elements.

- **Reading order: primary trackers first, analytics after.** Follow-Up &
  Action Queues (the report's "main" traffic-light trackers) leads the
  page, then Debt & Payment Processing (the finance reports) — both
  ahead of the health strip and the "Needs attention" panel, which
  summarise/derive from these (and the rest) rather than being primary
  reading themselves. At a Glance, Reviews & Trends and Staff & Doctors
  follow after the analytics tier, in their original order.
- **Follow-Up & Action Queues and Debt & Payment Processing render as
  actual traffic-light cards on Overview, not condensed rows**
  (`lightCardHtml()`) — matching how the source report itself presents
  its "main" trackers, per an explicit request with reference
  screenshots. Both variants show title + the current traffic light +
  however many weeks of history that tracker has — no current/target
  box, description or chart; each tracker's own detail page already has
  all of that in full. Debt & Payment's cards additionally show the
  status word (`opts.showLabel`), since — unlike Follow-Up's trackers,
  which carry an actual number — Debt & Payment's `current` field is
  itself just a bucketed status description, so the card needs the word
  as its own signal.
- **Only Follow-Up's own "main" trackers get the traffic-light card** —
  the 6 queue trackers plus Faxes Out Folder, again per explicit
  instruction distinguishing the report's headline lights from
  everything else that's still tracked but secondary (To Call,
  Unresolved, To Action, Patient Claiming, Direct to Patient File
  Folder). Those drop to the same dense-row/pill treatment as every
  other non-"main" section on the page, right underneath the light-card
  row, rather than disappearing from Overview entirely — no traffic
  light, per explicit instruction ("put HotDoc NUA without the lights").
- **HotDoc's own items carry a "HotDoc NUA" tag so they still read as
  their own group, without a traffic light.** To Call/Unresolved/To
  Action are HotDoc's raw widget items, not part of the queue trackers
  or the folders — mixed flatly into the same secondary list as Patient
  Claiming and Direct to Patient File Folder, they read as equally
  arbitrary "other stuff", losing the distinction the source report
  itself makes. `denseRowHtml()`/`metricPillHtml()` take a `groupTag`
  field for exactly this: a small muted "HOTDOC NUA" label sitting next
  to the row/pill (`.dr-group`/`.pill-tag`). Kept separate from the
  pre-existing `sectionTitle`/`.dr-section` field, which serves a
  different purpose (tagging a row with which page it came from, in the
  cross-section "Needs attention" overflow list) and is intentionally
  dropped at mobile width for space — the HotDoc tag is the only thing
  telling a reader those rows belong together, so `.dense-row.has-group`
  gives it a dedicated row in the mobile 2-row grid instead of hiding it.
- **A folder's overall status/history is its own figure, not derived from
  its clinics.** An earlier pass computed Faxes Out Folder's traffic
  light as "worst status across its 3 clinics" and derived a history the
  same way, on the assumption the folder had no such figure of its own.
  Checked against the actual source PDF: it does — its own card there
  shows a status and a weekly history distinct from (and not
  reconstructable from) the per-clinic breakdown, which runs a different
  week count and doesn't roll up by "worst clinic" either. `Faxes Out
  Folder` in `followup.data.js` now carries hand-transcribed `status`/
  `history` fields read directly off that card; `overview.data.js` uses
  them when present and only falls back to the worst-of-clinics guess
  (status only, no history) for a folder that doesn't have them yet
  (Direct to Patient File Folder). The per-clinic breakdown itself
  (`clinics[].status`) also had two transcription errors this caught —
  Crace and Lyneham read 'average' where the source shows both green —
  now fixed.
- **The "main" row keeps the source report's own reading order**
  (Medicare Rejections, Uncompleted Appointments, Held Billings,
  Reception to Advise, Unallocated Reports, eReferrals Out, Faxes Out
  Folder) rather than sorting by status — that's simply the order these
  already sit in within `followup.data.js`, so `followupMainHtml()`
  filters down to the "main" ids without re-sorting them.
- **"Needs attention" features the 5 most critical at-risk metrics**
  (`featureCardHtml()`) as larger cards. There's no numeric severity score
  in the data to rank "most critical" by, so the rule is simply the first
  5 at-risk metrics encountered in page order (Debt & Payment → Follow-Up
  → Reviews → Staff). Anything beyond those 5 still needing attention
  drops to a dense one-row-per-metric list (`denseRowHtml()`) instead of a
  second row of big cards.
- **Everything outside the two main sections still de-duplicates itself**
  — At a Glance, Reviews & Trends and Staff & Doctors used to repeat
  their pages' cards in full, identical to the detail page. Each metric
  there is one line instead — a dense row for anything short of good, a
  compact pill (`metricPillHtml()`) for good — both clickable through to
  the real card on the detail page, sorted worst-first (`sortByStatus()`)
  rather than raw data order.
- **One shared sparkline** (`sparklineSVG()`, building on `sparkSVG()` —
  already written in this file but never actually called until this
  pass) replaces the old per-card trend arrow's lack of any shape: a
  numeric trend draws directly; a qualitative weekly history (good/
  average/atrisk dots) maps onto an ordinal scale (`sparklineFromHistory()`:
  atrisk=0, average=1, good=2) so it draws through the same component.
- **Tracker history strips show up to 8 weeks, not 5** — each source
  report only ever prints its own most recent 5 weeks, so the extra
  weeks are reconstructed from the overlap between adjacent
  already-loaded reports' own printed strips (report N's own 5 are
  never touched; only weeks before that get filled in, from the closest
  loaded report that covers them). Two things still leave some trackers
  shorter than 8: the two earliest loaded reports (#36, #38) have too
  little already-loaded history behind them to reach back further (5
  and 7 weeks respectively — Faxes Out Folder specifically falls even
  further behind, since Report #36 never printed one for that tracker
  at all); and Debt & Payment's own trackers are new enough that fewer
  than 8 real weeks exist yet for Reports #44-#50 (a genuine
  growing-window shortfall, not a reconstruction limit — Report #51 is
  the first edition old enough for a real 8 weeks to exist). Every
  tracker's caption reads its own history array's actual length rather
  than assuming 8, so a shorter strip always says so accurately.
- **Text a compact row/pill has no room for** (target, "was X") moved to
  the same hover-tooltip mechanism the charts already use (`tipAttr()`)
  rather than being dropped outright.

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
  time.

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
