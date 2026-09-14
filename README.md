# Weekly report

A weekly practice performance report for YourGP clinics, built on the
**YourGP design system** so it looks and behaves like the rest of the
YourGP internal tools (the Finance Intelligence Hub included).

Open `index.html` in a browser — there is no build step, no framework,
and no backend. It is a static page with one small vanilla-JS file.

## What's here

```
weeklyreport/
├─ index.html            <- the report (app shell + every panel)
├─ css/
│  └─ app.css            <- the one app-specific addition (a "no-show" chip) + tiny layout helpers
├─ js/
│  └─ app.js             <- sample data + all rendering, sorting, filtering, CSV export, mobile drawer
└─ docs/design-system/   <- the full YourGP design system, vendored as-is (untouched)
```

`docs/design-system/` is the exact kit that was supplied for this build
(tokens, the authoritative stylesheet, component examples, icons, fonts,
favicon). `index.html` links `docs/design-system/css/styles.css` directly
rather than copying it, so there is exactly one copy of the design system
in this repo. Re-read `docs/design-system/DESIGN-GUIDELINES.md` before
adding or changing any screen — it is binding for anything built here.

## One dataset drives the whole page

Every number on the page — the six stat cards, the two bar panels, the
attendance split, and the table — is computed in `js/app.js` from a single
`APPOINTMENTS` array. Nothing is hand-typed twice, so the page can't drift
out of sync with itself.

`APPOINTMENTS` is currently sample data (see the amber notice at the top
of the page), standing in for a real weekly export from the practice
management system. **To go live:** replace the `APPOINTMENTS` array (and
the `LAST_WEEK` comparison totals) with real rows — or fetch them — and
every card, chart and table on the page recalculates the same way.

## What's implemented

- **Stat cards** for appointments booked, patients seen, new patients,
  no-shows & late cancellations, billings, and average wait time, each
  with a vs-last-week comparison.
- **Appointments by day** and **by location** bar panels with a "reads as"
  takeaway under each, per the design guidelines.
- **Attendance mix** split bar (completed vs. no-show/cancelled).
- **Filterable, sortable appointments table**: date range, location,
  provider and patient-name filters; click any column header to sort;
  **Download CSV** exports exactly what's currently filtered and sorted.
- **Responsive** at the two design-system breakpoints (880px, 520px),
  including the mobile drawer nav.

## Deliberate design-system decisions worth knowing

- **Only two KPI deltas are colour-coded** (no-shows in vermillion,
  wait time in blue). The design system's `.d-up` / `.d-down` classes are
  hard-wired to "an increase is bad (vermillion), a decrease is good
  (blue)" — correct for a debt hub, but wrong for a metric like
  "appointments booked" where an *increase* is the good outcome. Rather
  than mis-colour a delta, those cards show a plain, uncoloured
  vs-last-week line and rely on the card's own `.good` / `.crit` rail as
  the semantic cue — still colour + shape, never colour alone.
- **One new chip variant**, `.chip.crit` in `css/app.css`. Appointment
  status has three states (Completed / Cancelled / No-show) where invoice
  status only had two (Paid / Unpaid); a no-show is a genuinely worse
  outcome than a cancellation-with-notice, so it gets the `--danger`
  token rather than being lumped in with the neutral `--manual` grey.
  This is the only place a class was added, and it follows the existing
  naming and token conventions rather than inventing a parallel system.
- Everything else — sidebar, topbar, filters, panels, table, pager,
  period chips, buttons — uses the design system's existing classes
  unmodified.

## Local dev

No install needed. Any static file server works, e.g.:

```
npx serve .
# or
python3 -m http.server 8080
```
