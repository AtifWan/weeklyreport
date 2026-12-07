# Dashy Weekly — Onboarding

This project is **Dashy Weekly** (aka "Practice Performance Dashboard"), YourGP's internal, mobile-friendly operations dashboard. It's a static HTML/CSS/vanilla-JS site built from a weekly ~30-page source deck Kenny's team produces, covering four practices: **Crace, Denman, Lyneham**, and **Garema Place Surgery**.

This doc exists so you can pick up the weekly report-generation process in your own Claude Code session without re-deriving the conventions below from scratch. Read it, then tell Claude "I'm taking over the weekly report process, read ONBOARDING.md" and it should be able to continue.

## Current state

- Repo: `AtifWan/weeklyreport` on GitHub.
- Feature branch: `kenny-overdue-colouring` — do all work here.
- Production branch: `claude/gallant-darwin-h33xbk` — backs the live site at `weeklyreport-zeta.vercel.app`. Only merge into it when explicitly told "merge to production" / "merge to main" — never automatically. **Read "Deployment & Infrastructure" below before your first push to this branch** — there's a known Vercel limitation that silently blocks deploys from anyone other than Atif's own session.
- Latest report loaded: **#65** (24th Nov 2026). The next one will be **#66**.
- **Who approves:** Joshua took over this process from Atif in Nov 2026 and now sends the screenshots, confirms each read-back, and gives the "create the report" / "merge to production" go-aheads (previously Kenny).

## The trial run we're in

For the last several reports, instead of being handed the full PPT/PDF deck, the report has been built entirely from **standalone screenshots** of each source screen (Best Practice, HotDoc, Google Reviews, Joshua/Leh Peng's dashboards, file explorers, etc.) plus short text messages giving numbers directly. This is a deliberate choice — it tests whether Claude can independently reconstruct the report tracker-by-tracker, verifying each one conversationally with Joshua before anything is written to the codebase.

**The process for each new report:**
1. Joshua sends screenshots/numbers for one tracker at a time, in no fixed order.
2. Claude transcribes what's visible, works out the tracking period and classifies rows (see rules below), and presents its read-back **before** treating anything as final.
3. Joshua confirms or corrects. Only once confirmed does it count as locked in.
4. This repeats for every section of the report (see the full list below).
5. Only when Joshua explicitly says "create/generate the report" does Claude actually write the data into the `js/data/*.js` files.
6. Only when Joshua explicitly says "merge to production/main" does Claude fast-forward merge the feature branch into the production branch and push.

**Do not skip the back-and-forth confirmation step.** Several rounds of this process caught real transcription errors, wrong assumptions about date ranges, and sorting-order mistakes that would have silently corrupted the data if Claude had just written first drafts straight to the codebase.

## Core conventions (apply every report)

- **Never invent data.** If a number, date, or detail is unreadable, ambiguous, or missing, say so and ask — don't guess at something plausible-looking.
- **Tracking period is always the Monday–Friday work week before the snapshot.** The report is generated on a Tuesday most weeks; if a public holiday falls on the Monday or Friday *of the snapshot week*, it shifts to Wednesday instead. The snapshot date is usually confirmed independently from 2–3 different screenshots in the same report (e.g. a live claiming screen's own date range, Patient Claiming's own date filter, a file explorer's "Date modified" column, or a "Currently logged in" footer timestamp printed on several Best Practice screens) — cross-check rather than assume.
- **Crace + Crace4Kids are the same real practice** (a source-system quirk splits them) — always merge into one "Crace" row for dashboard display, but keep them as separate entries in the underlying `clinics` array (e.g. in `patientClaiming.clinics`), since the merge happens at render time.
- **Garema identification** on a Best Practice screen follows one of two patterns: either it has its own native "Location" column (most trackers), or — where the screen can't distinguish practices at all — it shows up as a second, differently-formatted table/screenshot on its own (Held Billings, Uncompleted Appointments, eReferrals Out have used this pattern).
- **A tracker's raw-data table should match its printed `current` figure exactly** — except rows dated *after* the report's own tracking period end, which go into a separate, muted "outside tracking period" reference table instead of being counted or dropped. This splitting happens automatically in `js/app.js`'s `detailedDataHtml()` based on each row's `overdueRule.dateColumn` vs. the report's own `periodEndIso` — you don't need to manually separate rows into two arrays, just put everything in one `rows` array.
- **Pre-period rows can still count** as "persisting" unresolved items if they're verifiably the same still-open claim/invoice/report carried forward (same Claim ID / Invoice No / Correlation ID as a previously-recorded row), not just because they're old. Conversely, a row that's 2+ periods old but genuinely new to the data (never seen before) can still count if Joshua confirms it represents a real still-outstanding item — don't assume staleness alone disqualifies it.
- **Each tracker has its own overdue threshold and date column** — these are calibrated once per tracker (not guessed per report) and have stayed stable across reports #59–65:
  - Medicare Rejections: `Date` column, **>7 days strict**
  - Held Billings: `Date` column, **>14 days strict**
  - Reception to Advise: `Date checked` column, **≥7 days inclusive**
  - eReferrals Out: `Date` column, **>7 days strict** — but *only* rows whose Status is exactly **"removed" / "Invalid namespace address of receiving facility"** count at all; everything else (blank status, "Waiting for Acknowledgement…") means already-actioned-but-not-yet-accepted, and is excluded regardless of age.
  - Uncompleted Appointments: no date column, always-overdue (zero-tolerance target).
  - Unallocated Reports: `current` has always specifically meant the **count of items over 1 day old**, not the size of the whole unallocated queue.
- **Status scoring**: when a tracker's target is phrased as a day-threshold ("0 claims older than 7 days", "None over 14 days"), status is `'good'` whenever the overdue count is 0 (even if `current` itself is nonzero), and `'average'` whenever there's at least one overdue item. For simple presence/absence trackers (target "0."), any nonzero `current` is `'average'`.
- **Reviews**: every review shown in a screenshot counts as an addition to the rolling-20 window **regardless of whether it's tagged "New" or "Edited"** — but watch for **duplicates**: a review already added in the *previous* report sometimes resurfaces in this week's screenshot (same reviewer, same text, now showing as "a week ago"). Cross-check against last report's own list and drop repeats rather than double-counting. **Always ask for reviews sorted by "Newest"**, not "Most relevant" — the latter doesn't guarantee completeness or chronological order. Each clinic's own `rating`/`reviewCount` (the all-time Google aggregate, separate from the rolling-20 average) should be read directly off that clinic's own screenshot header when available, not computed by addition.
- **Reviews must be grouped by site** in the dashboard's weekly feed, never mixed — this is handled in `js/app.js`'s `renderReviews()` via each `weekReviews` entry's `site` field (`'Crace'`, `'Denman'`, `'Lyneham'`, or `'Garema'`).
- **Patient privacy**: real patient names are fine in raw tables — this has been established and repeatedly confirmed throughout the engagement — but never invent or guess a name/detail that isn't actually shown.

## Full list of sections in a report

Use this as a checklist before considering a report complete:

1. **Debt & Payment Processing** — 13 metrics total across 4 groups (Debt Management ×3, Payment Processing & Remittance ×4, Doctor Disbursement ×3, Payment Discrepancies ×3). Two source screenshots: "Leh Peng – KPI Threshold Reference" (read the highlighted cell per row — the one with *extra* shading beyond the plain column tint is the real status) and "Joshua – Performance Dashboard" (read by its status column only; a per-clinic numeric breakdown table has appeared on this screen in some reports but has consistently been confirmed as not what should drive the status — ask before using it).
2. **Follow-Up & Action Queues** (8 trackers): Medicare Rejections, Uncompleted Appointments, Held Billings, Reception to Advise, Unallocated Reports, eReferrals Out, Faxes Out Folder, Direct to Patient File Folder. The last two have recently switched source from a Best Practice/HotDoc screen to plain file-explorer screenshots of pending-fax / direct-to-patient-file folders per clinic — count only files whose "Date modified" falls in-period (for Faxes Out Folder) or still-unresolved including pre-period persisting ones (for Direct to Patient File Folder) — confirm which rule applies each time, it's tracker-specific.
3. **Patient Claiming** — per-clinic patient count + outstanding rebate amount, no overdue logic, no target. Current source is an "Admin Dashboard → Patient Claims → Rejection History" screen, filtered per location.
4. **At a Glance** — 3 items, each read off a Best Practice "Follow up inbox" screen using a specific filter combination (confirmed in Report #65): Doctor to Advise = action "Doctor to advise" + status "Nil status"; Urgent (Unbooked) Appointments = action "Urgent appointment" + status "Nil status"; Receptionist to Advise (Contacted) = action "Reception to advise" + status "Contacted".
5. **HotDoc NUAs** — To Call, Unresolved (read directly off the HotDoc "Results Activity" tab badges), plus a "Calls attempted" sub-metric computed by re-rendering the exported "To Call" PDFs at high resolution (400dpi) and rotating 90° (pdftoppm renders them sideways relative to how Claude's own built-in PDF viewer shows them), then summing the **3rd of 4 icon columns** (envelope, @, phone, document — phone is 3rd) across every row. Always double-check the row count sums to the "To Call" badge number; small mismatches between a cropped badge screenshot and the actual exported PDFs have happened before and should be resolved by asking which number is authoritative.
6. **Google Reviews** — 4 clinic cards (rolling-20 average + trend arrow + live rating/reviewCount) and the weekly feed (site-grouped).
7. **Document Audit** — a single number, given directly.
8. **SLIDE Dashboard (Staff)** — onboarding/induction/offboarding totals and per-person detail, from a standalone SLIDE Dashboard screenshot.

## Where things live

- `js/data/reports.registry.js` — one entry per report: `RAW` (report number + date), `LOADED` (has real data), `SNAPSHOT_ISO`, `PERIOD_END_ISO`, `PERIOD_LABEL`, and `latest`. **Every new report needs all five updated.**
- `js/data/followup.data.js` — Follow-Up & Action Queues, Patient Claiming, At a Glance, HotDoc NUAs. Largest file; copy the previous report's block as a template and read its own inline comments (`trend()`/`weekLabels()` helpers, the `history` backfill mechanism, etc.) before writing a new one.
- `js/data/debt.data.js` — Debt & Payment Processing.
- `js/data/reviews.data.js` — Google Reviews + Document Audit.
- `js/data/staff.data.js` — SLIDE Dashboard.
- `js/app.js` — rendering logic; shouldn't need to change for a normal weekly report, only for genuine feature/bug work (e.g. the per-site review grouping, the overdue-colouring split).
- `css/app.css` — styling; same caveat.

Every `trend`/`trendSecondary`/`history` array is a **rolling window** — each new report's entry is built by dropping the oldest value and appending the new one, not by hand-picking a length. Double- and triple-check array lengths match `weekLabels(fromNum, toNum)`'s own span (a one-off array length mismatch has happened before and silently shifts every point on a trend chart by one position — verify in a browser, not just by eye).

## Verifying before you push

Before committing a new report, always:
1. `node --check` every changed `.js` file.
2. Serve the site locally (`python3 -m http.server`) and drive it with Playwright (headless Chromium is pre-installed at `/opt/pw-browsers/chromium`) to confirm: no console errors, the new report's figures render on Overview and each detail page, period-splitting and overdue ticks look right, and nothing regressed on an older report (e.g. the reviews grouping falls back gracefully for reports that predate the `site` tag).
3. Only then commit, push to `kenny-overdue-colouring`, and — only if explicitly asked — fast-forward merge into `claude/gallant-darwin-h33xbk` and push that too.

## Git workflow reminder

```
git fetch origin claude/gallant-darwin-h33xbk kenny-overdue-colouring
git checkout -B claude/gallant-darwin-h33xbk origin/claude/gallant-darwin-h33xbk
git merge --ff-only origin/kenny-overdue-colouring
git push origin claude/gallant-darwin-h33xbk
git checkout kenny-overdue-colouring
```

This has been a clean fast-forward every time so far (no divergence to reconcile) — if that ever stops being true, stop and ask rather than force anything.

## Deployment & Infrastructure (GitHub + Vercel)

- **GitHub**: repo is `AtifWan/weeklyreport` (private). Atif is the account owner; Joshua has collaborator (push) access.
- **Vercel**: the project backing `weeklyreport-zeta.vercel.app` is connected to this GitHub repo's **`claude/gallant-darwin-h33xbk`** branch specifically — a push to that branch is what triggers a deploy. Vercel access is entirely separate from GitHub access; being a GitHub collaborator does *not* give someone access to the Vercel dashboard or project.

### Known limitation: Vercel Hobby blocks non-owner deploys

As of Dec 2026, this project's Vercel team is on the free **Hobby** plan, which **does not support collaboration on a private repo**. Vercel checks that a commit's Git author matches the Hobby team's owner (Atif). A commit authored by anyone else — including Joshua's own account, or even a different Claude session using a different git identity — can get **silently blocked**: the deployment just doesn't start, and clicking "Redeploy" on the blocked deployment in the Vercel dashboard often doesn't clear it either.

**How to tell this has happened:** compare the live site's content (e.g. which report number it shows) against the latest commit on `claude/gallant-darwin-h33xbk` in GitHub. If GitHub has a newer commit than what the site is serving, check the Vercel dashboard → **Deployments** for that commit's SHA — it'll show as blocked, ignored, or simply absent from the list.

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

Whoever is reading this in a fresh chat: if the live site looks stale, first check whether the deploy is blocked (see above) before assuming anything is wrong with the report data itself — this has been the actual cause every time so far.
