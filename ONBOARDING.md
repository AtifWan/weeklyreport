# Dashy Weekly — Onboarding

This project is **Dashy Weekly** (aka "Practice Performance Dashboard"), YourGP's internal, mobile-friendly operations dashboard. It's a static HTML/CSS/vanilla-JS site that used to be built from a weekly ~30-page source deck Kenny's team produced, covering four practices: **Crace, Denman, Lyneham**, and **Garema Place Surgery**.

This doc exists so you can pick up the weekly report-generation process in your own Claude Code session without re-deriving the conventions below from scratch. Read it, then open a Claude Code session **in `C:\Dev\weeklyreport`** and type `/dashy-weekly-report` (or say "Starting Report #NN"). That project skill (`.claude/skills/dashy-weekly-report/`) runs the whole procedure and uses this file as its rulebook.

## Current state

- Repo: `AtifWan/weeklyreport` on GitHub.
- Feature branch: `kenny-overdue-colouring` — do all work here.
- Production branch: `claude/gallant-darwin-h33xbk` — backs the live site at `weeklyreport-zeta.vercel.app`. Only merge into it when explicitly told "merge to production" / "merge to main" — never automatically. **Read "Deployment & Infrastructure" near the end before your first push to this branch** — there's a known Vercel limitation that's silently blocked deploys from anyone other than Atif's own session so far.
- Latest report loaded: **#67** (8th Dec 2026, period 30th Nov – 4th Dec). The next one will be **#68** (snapshot Tue 15th Dec, period 7th–11th Dec — confirm from the screens).
- **Who approves:** Joshua took over this process from Atif in Nov 2026. Joshua supplies the screenshots, confirms each read-back, and gives the "create the report" / "merge to production" go-aheads (previously Kenny). Joshua has GitHub push access and his own Vercel account (see "Deployment & Infrastructure").

## How a report is built

Since Report #66 the report is built from a mix of **screenshots Joshua sends** and **screens Claude reads itself through Claude in Chrome**, verified tracker-by-tracker with Joshua before anything is written to the codebase.

**The process for each new report:**
1. Joshua starts one session and says which report it is. Keep the whole report in that one session — the confirmations live in the chat history.
2. Sections arrive in no fixed order: Joshua drags screenshots into the chat (labelled, e.g. "pic 1 is Joshua, pic 2 is Leh Peng"), sends files (the HotDoc PDF), types plain numbers, or tells Claude to open a site in Claude in Chrome (see the table below).
3. Claude transcribes what's visible, works out the tracking period and classifies rows (see rules below), and presents its read-back **before** treating anything as final — a table per tracker, with the change from last report and anything uncertain called out as a question.
4. Joshua confirms or corrects ("Confirm", "Confirm both", "Confirm all"). Only once confirmed does it count as locked in.
5. Claude keeps a running progress note of every confirmed figure and row **outside the repo** (in the session's notes folder), so nothing depends on screenshots staying in the chat.
6. Only when Joshua explicitly says "create/generate the report" does Claude write the data into the `js/data/*.js` files, verify, and commit to `kenny-overdue-colouring`.
7. Only when Joshua explicitly says "merge to production/main" does Claude push, fast-forward merge into the production branch, push that, and check the live site updated.

**Do not skip the back-and-forth confirmation step.** Several rounds of this process caught real transcription errors, wrong assumptions about date ranges, hidden rows behind default date filters, and sorting-order mistakes that would have silently corrupted the data if Claude had just written first drafts straight to the codebase.

### Who supplies what

| Section | Supplied by | Source |
|---|---|---|
| Debt & Payment Processing | Joshua — 2 screenshots | "Leh Peng – KPI Threshold Reference" sheet and "Joshua – Performance Dashboard" sheet (Joshua builds his own tab with the `finance-traffic-light` project skill, kept out of git) |
| Follow-Up queues — YourGP (Crace, Crace4Kids, Denman, Lyneham) | Claude, via Claude in Chrome | Best Practice in the GPcloud remote desktop |
| Follow-Up queues — Garema | Claude, via Claude in Chrome | Garema ygpapp reports |
| Faxes Out / Direct to Patient File folders | Claude, through RDCMan (Joshua runs the sign-in script) | `G:\Scanner` on the YGP Belconnen remote desktop (ygp-ts04): `This PC > General (G:) > Scanner`. Needs NordLayer on Australia. Joshua runs `rdcman_login.py` (it enters the MFA code — Claude never does); Claude then captures the six folders with `read_scanner_folders.py` and signs out afterwards. Joshua's screenshots only as a fallback |
| Reception to Advise + At a Glance | Claude, via Claude in Chrome (or in the RDCMan session if GPcloud hangs) | Best Practice Follow up inbox (GPcloud) |
| Patient Claiming | Claude, via Claude in Chrome | Admin Dashboard (Planning app) → Patient Claims → Rejection History |
| HotDoc NUAs | Claude, via Claude in Chrome (Joshua signs in) | HotDoc Results Activity badges and the To Call list on screen; Joshua exports the "To Call" PDF only if the call attempts can't be read on screen |
| Google Reviews | Claude, via Claude in Chrome | Google Maps reviews panel per clinic, sorted **Newest** (Joshua's screenshots as a fallback) |
| Document Audit | Claude, via Claude in Chrome | Care GP Samantha → Document audit |
| SLIDE Dashboard | Claude (no sign-in needed) | `https://ygpslide-dashboard.netlify.app/` |

### Using Claude in Chrome

Claude works in its **own tab group** in Joshua's Chrome — it can't see or drive tabs Joshua already has open, so Joshua gives it the URL and Claude opens it.

- **Sign-ins are always Joshua's.** When a site stops at a sign-in page (GPcloud, the ygpapp/Cognito login, Samantha), Claude stops and asks Joshua to sign in in that tab — Claude never types passwords or clicks "Continue with Microsoft".
- **Read only.** Claude only opens screens, changes filters/date pickers and presses "Refresh now"/"Run". It never presses action buttons (Mark as contacted, Allocate, Delete account, Mark as actioned, Cancel appointment, etc.) and never types figures into other systems (e.g. the "Draft Dash Master" sheet).
- **Garema reports** — `https://garema-place-surgery.test.multi.ygpapp.com/apps/reports/`. Each report shows a cached snapshot (it had been 5+ weeks stale); press **Refresh now** on every report and wait until "Updated" shows today before reading. Reports: E-referrals, Incoming reports unallocated, Uncompleted appointments, Online claims, Held account. For E-referrals, also re-run with **Other dates From 1 Jan** to see persisting "removed" entries older than the default 1-month window. Note: every look at these reports is logged under the viewer's name.
- **Best Practice via GPcloud** — `https://cloud.gpcs.net.au/userportal/` (Parallels remote desktop, Joshua signs in). It's **slow and canvas-only**: work from screenshots, wait 10–20s after every click, zoom into regions to read rows, and prefer keyboard for dropdowns (some dropdown items sit directly over action buttons). Close each window (top-right ✕) before opening the next. Screens:
  - **Medicare Rejections** — Management → Online claiming (filters All, unreconciled). Scroll to the very top — the list loads scrolled to the bottom.
  - **Held Billings** — Management → Held accounts (no Location column; rows recorded as `'YourGP'`).
  - **Uncompleted Appointments** — Management → Uncompleted appointments. The **Start date defaults to the 1st of the current month and hides older entries** — move it back to 1 Jan.
  - **eReferrals Out** — View → eReferrals ("eReferral Followup", Hide Actioned ticked). Start date defaults to one week back — move it back to 1 Jan.
  - **Unallocated Reports** — View → Incoming reports, tick **Show unallocated only**.
  - **Reception to Advise / At a Glance** — Clinical → Follow up inbox (Reports checked from defaults to a year back — leave it), switching **Filter by action** and **Filter by status** (see section 4 below).
  - BP's own clock (bottom-right) is a reliable snapshot-date check.
- **Patient Claiming** — `https://staging.planning.ygpapp.com/patient-claims` (or ygpapp.com → Planning → Staging → Patient Claims). Open the **Rejection History** tab, set **From 25/08/2025**, leave To as today, read the "Visible" count and red "Rebate outstanding $" badge for All, then filter **Location** to Crace, Crace4Kids, Denman and Lyneham in turn. The four must sum to the All figures.
- **Document Audit** — `https://agent.caregp.com.au` (Care GP Samantha; Joshua signs in; Chloe/Kenny manage access). The **Document audit** button in the header opens `…/samantha/document-audit` in a new tab. Default range is the last 7 days. Use the **Imported** total (TOTAL row, IMPORTED column) — the dashboard chart is captioned "Imported document volume". Not the overall total, which also counts deleted documents.

## Core conventions (apply every report)

- **Never invent data.** If a number, date, or detail is unreadable, ambiguous, or missing, say so and ask — don't guess at something plausible-looking. If something is only partly visible, record only what's visible (e.g. truncated review text ends in "…").
- **Tracking period is always the Monday–Friday work week before the snapshot.** The report is generated on a Tuesday most weeks; if a public holiday falls on the Monday or Friday *of the snapshot week*, it shifts to Wednesday instead. Confirm the snapshot date from 2–3 independent places (BP's own clock, a screenshot's taskbar date, a date filter, a file explorer's "Date modified" column) — cross-check rather than assume.
- **Live queue screens should be captured on snapshot day.** Finished-week figures don't change, but queue counts (claims, held billings, inbox, HotDoc, folders) show the state at the moment they're read, and overdue ages are counted from the snapshot date.
- **Crace + Crace4Kids are the same real practice** (a source-system quirk splits them) — always merge into one "Crace" row for dashboard display, but keep them as separate entries in the underlying `clinics` array (e.g. in `patientClaiming.clinics`), since the merge happens at render time.
- **Garema** comes from its own ygpapp reports (see above), recorded alongside the YourGP rows with a `Garema Place Surgery` / `'Garema'` location.
- **A tracker's raw-data table should match its printed `current` figure exactly** — except rows dated *after* the report's own tracking period end, which go into a separate, muted "outside tracking period" reference table instead of being counted or dropped. This splitting happens automatically in `js/app.js`'s `detailedDataHtml()` based on each row's `overdueRule.dateColumn` vs. the report's own `periodEndIso` — you don't need to manually separate rows into two arrays, just put everything in one `rows` array.
- **Pre-period rows can still count** as "persisting" unresolved items if they're verifiably the same still-open claim/invoice/report carried forward (same Claim ID / Invoice No / Correlation ID as a previously-recorded row), not just because they're old. Conversely, a row that's 2+ periods old but genuinely new to the data (never seen before) can still count if Joshua confirms it represents a real still-outstanding item — don't assume staleness alone disqualifies it.
- **Each tracker has its own overdue threshold and date column** — these are calibrated once per tracker (not guessed per report) and have stayed stable across reports #59–66:
  - Medicare Rejections: `Date` column, **>7 days strict**
  - Held Billings: `Date` column, **>14 days strict**
  - Reception to Advise: `Date checked` column, **≥7 days inclusive**
  - eReferrals Out: `Date` column, **>7 days strict** — but *only* rows whose Status is exactly **"removed" / "Invalid namespace address of receiving facility"** count at all; everything else (blank status, "Waiting for Acknowledgement…") means already-actioned-but-not-yet-accepted, and is excluded regardless of age.
  - Uncompleted Appointments: no date column, always-overdue (zero-tolerance target). Every entry counts, however old (confirmed in #66).
  - Unallocated Reports: `current` has always specifically meant the **count of items over 1 day old**, not the size of the whole unallocated queue.
- **Status scoring**: when a tracker's target is phrased as a day-threshold ("0 claims older than 7 days", "None over 14 days"), status is `'good'` whenever the overdue count is 0 (even if `current` itself is nonzero), and `'average'` whenever there's at least one overdue item. For simple presence/absence trackers (target "0."), any nonzero `current` is `'average'`.
- **Reviews**: every review shown counts as an addition to the rolling-20 window **regardless of whether it's tagged "New" or "Edited"** — but drop **duplicates** of reviews already added in the previous one or two reports (same reviewer, same text, now "a week ago"). Reviews that were never recorded because an earlier report used the wrong sort are included (confirmed in #66). **Timeframe:** take every review newer than the newest one recorded for that clinic last report, and keep going until two consecutive reviews already recorded in the last one or two reports appear — go by that overlap, not Google's coarse "a week ago" dates. **Screenshots must be sorted by "Newest"**. Record only what's visible — a review whose star rating is cut off is left out rather than guessed. Each clinic's `rating`/`reviewCount` is read directly off that clinic's own header.
- **Rolling-20 with no new reviews**: if a clinic has no new reviews, keep last report's rolling-20 and trend "unchanged" even if today's Newest order would average differently (Joshua, #67: Lyneham kept at 4.85 rather than 4.80).
- **Test records**: leave out obvious test records in Best Practice queues (e.g. "Patient, Dad" with phone 02 1234 5678 and "KEEP THIS HERE" as the provider in the Follow up inbox, #67) — ask Joshua the first time and say so in the block's comment.
- **Reviews must be grouped by site** in the dashboard's weekly feed, never mixed — this is handled in `js/app.js`'s `renderReviews()` via each `weekReviews` entry's `site` field (`'Crace'`, `'Denman'`, `'Lyneham'`, or `'Garema'`).
- **Patient privacy**: real patient names are fine in raw tables — this has been established and repeatedly confirmed throughout the engagement — but never invent or guess a name/detail that isn't actually shown. Keep patient details out of commit messages and notes outside the data files.

## Full list of sections in a report

Use this as a checklist before considering a report complete:

1. **Debt & Payment Processing** — 13 metrics total across 4 groups (Debt Management ×3, Payment Processing & Remittance ×4, Doctor Disbursement ×3, Payment Discrepancies ×3). Two screenshots from Joshua: "Leh Peng – KPI Threshold Reference" (read the highlighted cell per row — the one with *extra* shading; in the Payment Processing block only the Green column is shaded, which has been read as Good) and "Joshua – Performance Dashboard" (read the highlighted Green/Amber/Red cell per row; its per-clinic numbers don't drive the status). Each tracker's 8-week `history` drops its oldest and appends this week's status; update the group `note` to describe what changed.
2. **Follow-Up & Action Queues** (8 trackers): Medicare Rejections, Uncompleted Appointments, Held Billings, Reception to Advise, Unallocated Reports, eReferrals Out (YourGP from BP via GPcloud, Garema from its ygpapp reports — see "Using Claude in Chrome"), plus Faxes Out Folder and Direct to Patient File Folder (captures of `G:\Scanner > 1 Faxes to be sent Out - <clinic>` and `1 Direct to Patient File - <clinic>` for Crace, Denman, Lyneham, with "Date modified" visible). Count **files only, never subfolders** (DONE, Completed, AHK Files…). Faxes Out: only files modified **inside the period** count. Direct to Patient File: unresolved files count **including persisting pre-period ones**, but files dated after the period don't. Denman's Faxes Out has a nested "Denman" subfolder — agreed in #65 to ignore it and treat top-level-empty as 0.
3. **Patient Claiming** — per-clinic patient count + outstanding rebate amount, no overdue logic, no target. Rejection History tab from 25/08/2025 (see above); `trend4` keeps the last 4 reports.
4. **At a Glance** — 3 items from the BP Follow up inbox, **counted by rows** (not unique patients — confirmed in #66): Doctor to Advise = action "Doctor to advise" + status "Nil status"; Urgent (Unbooked) Appointments = action "Urgent appointment" + status "Nil status"; Receptionist to Advise (Contacted) = action "Reception to advise" + status "Contacted". The **Reception to Advise tracker** itself uses action "Reception to advise" + status **"Nil status"**.
5. **HotDoc NUAs** — To Call and Unresolved from the HotDoc "Results Activity" tab badges, which also appear at the top of the exported "To Call" PDF. "Calls attempted" = the sum of the **3rd of 4 icon columns** (chat bubble, @, phone, document — phone is 3rd) across every row. Claude's own PDF reader renders the export upright and its text layer gives the same digits; if a PDF ever comes out unreadable, re-render it at 400dpi with PyMuPDF. Always check the row count equals the "To Call" badge. `hotdocCommentary` isn't shown by `app.js`; set it to `null` unless Joshua gives wording.
6. **Google Reviews** — 4 clinic cards (rolling-20 average + trend arrow + live rating/reviewCount) and the weekly feed (site-grouped). Rolling-20 = average stars of each clinic's 20 most recent reviews; trend arrow compares with last report's rolling-20.
7. **Document Audit** — the Samantha **Imported** total for the default 7-day range (see above). Recent weekly values have run ~480–920.
8. **SLIDE Dashboard (Staff)** — onboarding/induction/offboarding totals and per-person detail. Usually unchanged week to week apart from induction "Week N of 26" labels moving on one. The live page computes those week labels from today's date, so read it on snapshot day.

## Where things live

- `js/data/reports.registry.js` — one entry per report: `RAW` (report number + date), `LOADED` (has real data), `SNAPSHOT_ISO`, `PERIOD_END_ISO`, `PERIOD_LABEL`, and `latest`. **Every new report needs all six updated.**
- `js/data/followup.data.js` — Follow-Up & Action Queues, Patient Claiming, At a Glance, HotDoc NUAs. Largest file; copy the previous report's block as a template and read its own inline comments (`trend()`/`weekLabels()` helpers, the `history` backfill mechanism, etc.) before writing a new one.
- `js/data/debt.data.js` — Debt & Payment Processing.
- `js/data/reviews.data.js` — Google Reviews + Document Audit.
- `js/data/staff.data.js` — SLIDE Dashboard.
- `js/app.js` — rendering logic; shouldn't need to change for a normal weekly report, only for genuine feature/bug work (e.g. the per-site review grouping, the overdue-colouring split).
- `css/app.css` — styling; same caveat.

Every `trend`/`trendSecondary`/`history`/`history4` array is a **rolling window** — each new report's entry is built by dropping the oldest value and appending the new one, not by hand-picking a length. Check array lengths against `weekLabels(fromNum, toNum)`'s span **with a script**, not by eye: a one-off length mismatch silently shifts every point on a trend chart by one position, and it slipped through in both #64 and #65's eReferrals Out arrays (fixed in 5970d57 and ed59fb0).

## Verifying before you push (Joshua's Windows PC)

The PC has Python (`py` — `python3` is only a Microsoft Store stub), Node.js LTS, PyMuPDF and Python Playwright. Smart App Control blocks venv `.exe` launchers, so always use `py -m …`.

Before committing a new report, always:
1. `node --check` every changed `.js` file.
2. Load the data files in Node and check, for the new report vs. the previous one: every trend/secondary array length equals its labels; each `history`/`trend` is last week's shifted by one plus this week's value; each folder clinic's `previous` equals last week's `current`; per-clinic figures sum to their totals.
3. Serve the site (`py -m http.server 8080 --directory C:\Dev\weeklyreport`) and drive it with Playwright using **Microsoft Edge** (`p.chromium.launch(channel="msedge")` — the bundled Chromium is out of date on this PC). Confirm: no console errors (failed requests to the Supabase reactions backend are unrelated), the new report's figures render on Overview and each detail page (open the `<details>` raw-data sections), period-splitting and overdue ticks look right, and older reports (e.g. #65, #56, #36) still load via the report picker.
4. Only then commit to `kenny-overdue-colouring`.

To let Joshua look at it himself: run the same `py -m http.server` command in a terminal and open `http://localhost:8080`.

## Deploying

Only on "merge to production":

```
git push origin kenny-overdue-colouring
git fetch origin claude/gallant-darwin-h33xbk kenny-overdue-colouring
git checkout -B claude/gallant-darwin-h33xbk origin/claude/gallant-darwin-h33xbk
git merge --ff-only origin/kenny-overdue-colouring
git push origin claude/gallant-darwin-h33xbk
git checkout kenny-overdue-colouring
```

If the merge isn't a clean fast-forward, stop and ask rather than force anything.

Then **check the live site actually updated** — fetch `https://weeklyreport-zeta.vercel.app/js/data/reports.registry.js` and look for the new `latest:` value (Vercel normally redeploys within a minute or two). If production ever gains a commit the feature branch doesn't have, fast-forward `kenny-overdue-colouring` to it straight away so next week's merge stays a fast-forward.

## Deployment & Infrastructure (GitHub + Vercel)

- **GitHub**: repo is `AtifWan/weeklyreport` (private). Atif is the account owner; Joshua has collaborator (push) access.
- **Vercel**: the project backing `weeklyreport-zeta.vercel.app` is connected to this GitHub repo's **`claude/gallant-darwin-h33xbk`** branch specifically — a push to that branch is what triggers a deploy. Vercel access is entirely separate from GitHub access; Joshua has his own Vercel account, but being a GitHub collaborator or having *a* Vercel account does *not* by itself give someone deploy access to *this* Vercel project.

### Known limitation: Vercel Hobby blocks non-owner deploys

As of Dec 2026, this project's Vercel team is on the free **Hobby** plan, which **does not support collaboration on a private repo**. Vercel checks that a commit's Git author matches the Hobby team's owner (Atif). A commit authored by anyone else — including Joshua's own account, or even a different Claude session using a different git identity — can get **silently blocked**: the deployment just doesn't start, and clicking "Redeploy" on the blocked deployment in the Vercel dashboard often doesn't clear it either. (On 8 Dec 2026, though, Report #67 — authored by Joshua — deployed straight away, so this may now be fixed on Atif's side; keep checking the live site after every merge.) This held true for Report #66 even after Joshua created his own Vercel account — that alone didn't unblock anything, it's not a substitute for being added to *this* project.

**How to tell this has happened:** fetch `https://weeklyreport-zeta.vercel.app/js/data/reports.registry.js` and check its `latest:` value against the latest commit on `claude/gallant-darwin-h33xbk` in GitHub. If GitHub has a newer commit than what the site is serving (and it's been a few minutes), check the Vercel dashboard → **Deployments** for that commit's SHA — it'll show as blocked, ignored, or simply absent from the list.

**The workaround that's worked every time so far:** an *empty* commit, authored by Atif's own Claude session (which Vercel already trusts, since its git identity matches the Hobby owner), pushed to the production branch. This re-triggers a deploy that picks up whatever's already sitting on that branch — including work someone else pushed earlier that got blocked:

```
git fetch origin
git checkout claude/gallant-darwin-h33xbk
git pull
git commit --allow-empty -m "Trigger Vercel deploy for Report #<n>"
git push
```

This only works run from **Atif's own session** — the same empty-commit trick run from Joshua's account hits the identical block, since the gate is about *who authored the commit*, not whether it's empty. Running `vercel --prod` from the Vercel CLI has the same owner-matching requirement, so it doesn't bypass this either.

**Never rename or re-author a commit to make it look like it came from someone else purely to dodge this block** — that misattributes real work and hides who actually made a change. An empty *trigger* commit is fine because it's honestly empty and honestly authored by whoever ran it; it just exists to nudge Vercel, not to disguise anything.

### Permanent fixes (none chosen yet as of Report #66 — expect to need the workaround above until one is)

1. **Upgrade the Vercel project to Pro** (~US$20/seat/month; Vercel offers a 14-day Pro trial with full collaboration features to test this first). Once on Pro, go to the team/project's **Settings → Members** and invite Joshua by email (`joshua.saw@ygp.au`) — his own commits would then deploy directly, no more trigger commits needed.
2. **Migrate hosting to Cloudflare Pages** (free tier, no seat cap, and critically — no commit-author-matching restriction at all). This is the cheapest real fix. Since this is a plain static HTML/CSS/JS site with nothing Vercel-specific in it, migration should be close to a drop-in move, but it's still a real piece of work: new project setup on Cloudflare, and the live URL changes from `weeklyreport-zeta.vercel.app` to a Cloudflare one unless a custom domain is set up to point at the new host instead.
3. **Migrate to GitHub Pages.** Cheaper than Vercel Pro (GitHub Pro is roughly US$4/month), but GitHub Pages on a *private* repo requires at least a paid GitHub plan (the Free tier only gives Pages on public repos). Once Pro is enabled on the GitHub account/org, Pages deploys are gated by ordinary repo write access — which Joshua already has — not by any owner-matching rule, so it would just work without a trigger-commit workaround.

Whoever is reading this in a fresh chat: if the live site looks stale, first check whether the deploy is blocked (see above) before assuming anything is wrong with the report data itself — this has been the actual cause every time so far. This has been a clean fast-forward every merge so far (no divergence to reconcile) — if that ever stops being true, stop and ask rather than force anything.
