---
name: dashy-weekly-report
description: Builds the weekly Dashy Weekly (Practice Performance Dashboard) report end to end for Joshua — works out the dates, tells Joshua exactly which screenshots to send, reads Best Practice (GPcloud), the Garema ygpapp reports, Patient Claims, Samantha, Google Reviews, the SLIDE dashboard and HotDoc itself through Claude in Chrome, reads every tracker back for confirmation, then writes the js/data files, verifies, commits and (only when told) merges to production. Use whenever Joshua says "starting Report #NN", "do the weekly report", "Dashy report", sends tracker/review/SLIDE/HotDoc screenshots for the dashboard, says "create the report" or "merge to production", or asks what's still needed for this week's report.
---

# Dashy Weekly report

You run the whole weekly report. Joshua supplies a handful of screenshots and his sign-ins; you collect everything else yourself through Claude in Chrome, read each tracker back, and only write data once he says so.

**Read `ONBOARDING.md` (repo root) first, every time.** It holds the counting rules (tracking period, overdue thresholds, status scoring, reviews, folders, persisting rows) and the per-site click paths. This skill is the procedure; ONBOARDING is the rulebook. If the two ever disagree, ONBOARDING wins and you should fix this skill.

## Hard gates (never skip)

1. **Nothing is final until Joshua confirms it.** Read back every section and wait for "Confirm" (or a correction). Ask, never guess, when something is unreadable, cut off or ambiguous.
2. **Data is written only after Joshua says "create the report"** (or "generate the report").
3. **Production is touched only after Joshua says "merge to production"** (or "merge to main"). A plain "push" means the feature branch only.
4. **Sign-ins are Joshua's.** At any sign-in page (GPcloud, ygpapp/Cognito, Samantha, Microsoft), stop and ask him to sign in in that tab. Never type passwords or codes, never click "Continue with Microsoft".
5. **Read-only in every source system.** Change filters/date pickers and press Refresh now / Run / tabs only. Never press action buttons (Mark as contacted, Mark result as given, Make appointment, Allocate, Auto-allocate, Mark as actioned, No longer required, Cancel appointment, Mark as DNA/completed, Create/Edit/Delete account, Upload). Never type figures into other systems (e.g. the "Draft Dash Master" sheet).
6. **Keep the whole report in one session.** If Joshua starts sending screenshots in another session, point it out.

## Step 0 — Set up

- Work out the report number (last `latest:` in `js/data/reports.registry.js` + 1), the snapshot date (usually the Tuesday; Wednesday if the Monday or Friday of the snapshot week is a public holiday) and the tracking period (the Mon–Fri before the snapshot). Confirm the snapshot date later from BP's own clock and a screenshot's taskbar.
- `git status` / `git fetch` — the working tree must be clean and `kenny-overdue-colouring` must contain `origin/claude/gallant-darwin-h33xbk` (if production has a commit the feature branch lacks, fast-forward the feature branch first).
- Start a progress note **outside the repo**: `C:\Dev\dashy-notes\report-<NN>-progress.md`. Put the **start time** at the top, and at the end the time the live site showed the report — "weekly report live on time" is Joshua's Q4 KPI (milestone M7 / Measure 13) and there's no time-per-report baseline yet. Append every confirmed figure and every raw row (dates, IDs, names, amounts) as it is confirmed, marked PENDING → CONFIRMED. Screenshots can scroll out of context; the note is what you write the report from.
- Live queue screens should be read on snapshot day — if it's earlier, warn Joshua that queue counts and overdue ages will reflect today, not the snapshot.

## Step 1 — Ask Joshua for the screenshots only he can supply

Send him this list (adjust dates) and then carry on with Step 2 while he collects them:

> For Report #NN I'll pull Best Practice, Garema, Patient Claiming, Document Audit, Google Reviews, SLIDE and HotDoc myself through Chrome. From you I need:
> 1. **Debt & Payment** — the "Leh Peng – KPI Threshold Reference" sheet and your "Joshua – Performance Dashboard" tab (whole sheet, highlighted cells visible).
> 2. **Remote desktop** — run `py C:\Dev\weeklyreport\.claude\skills\dashy-weekly-report\scripts\rdcman_login.py` and tell me when it says "Done" (it signs RDCMan in, MFA code included); I read the Scanner folders from there.
>
> Label each one (e.g. "pic 1 is Joshua, pic 2 is Leh Peng"). Then sign in to GPcloud, ygpapp.com, Samantha and HotDoc when I open them. I'll only ask for the HotDoc "To Call" PDF if I can't read the call attempts on screen.

(Folders come through RDCMan — see 2h. Only fall back to asking Joshua for the 6 File Explorer screenshots if the RDCMan read fails.)

His own finance tab is built separately with the `finance-traffic-light` skill — don't mix that work into this one.

## Step 2 — Collect the rest yourself (Claude in Chrome)

Load the Chrome tools in one ToolSearch call (tabs_context_mcp, tabs_create_mcp, navigate, computer, read_page, get_page_text, find, form_input, browser_batch, tabs_close_mcp). You work in your own tab group — open URLs yourself; you cannot see Joshua's existing tabs. If the extension reports "not connected", ask Joshua to open Chrome and sign the Claude extension in again; meanwhile public pages that need no sign-in (SLIDE, Google Maps) also work in the built-in browser (`mcp__Claude_Browser__*`). Close your tabs when done (leave GPcloud open if Joshua is still using it).

### 2a. Garema (ygpapp reports) — `https://garema-place-surgery.test.multi.ygpapp.com/apps/reports/`
For each report (E-referrals, Incoming reports unallocated, Uncompleted appointments, Online claims, Held account): open it, press **Refresh now** (or Run for "No snapshot yet"), wait until the "Updated" line shows today (can take ~1 min — poll every 10–20s), then `get_page_text`. For E-referrals also set **From = 1 Jan** under Other dates and Run, to catch persisting "removed / Invalid namespace" entries. The stale cached snapshot is never the answer.

### 2b. YourGP Best Practice — `https://cloud.gpcs.net.au/userportal/` (Joshua signs in)
Parallels canvas: everything is screenshots + coordinate clicks. Wait 10–20s after each click; zoom regions to read rows; close each window with the top-right ✕ before the next; prefer keyboard in date pickers (click the day part, Right arrow, type). Some dropdown items sit over action buttons — check the dropdown is open before clicking an item.

**If GPcloud's Best Practice hangs on "Launching…"** (happened on #67 while Joshua's RDCMan session on ygp-ts04 was signed in), read Best Practice **inside the RDCMan session** instead — it's already open there, logged in as Joshua (Lyneham). Never reload the GPcloud tab to "fix" a hang: the reload signs GPcloud out. Same rules (read-only, one window at a time), driven with `rdp_bg.py` in 1920x1200 remote pixels, a capture before every click. Positions that worked on 8 Dec 2026:
- Menus: Clinical (87,49), Management (190,49), View (363,49). Management → Held accounts (237,314), Uncompleted appointments (292,611), Online claiming (243,644). View → eReferrals (425,215), Incoming reports (455,325). Clinical → Follow up inbox (163,149). Each window opens maximised; close it with ✕ at (1883,17) and check the next capture shows the Bp Premier home screen (closing that one would close BP).
- Date boxes: click the day or month digits, `type_text('1')`, `press('right')` to move on, then click empty list space to apply.
- Follow up inbox: open Filter by action (800,147) and capture to check the list is open before clicking an item (Reception to advise ≈ (750,193), Doctor to advise ≈ (738,233), Urgent appointment ≈ (750,291)); Filter by status (1115,147) → Contacted ≈ (1088,213). After choosing, park the pointer on empty list space — it otherwise rests over "Make appointment". Location is off-screen right: click the scrollbar's right arrow (1877,1041) ~25 times, and the left arrow (15,1041) to come back.
- Online claiming: if every row fits there's no scrollbar; Amount owing and Status need a scroll right.
- **Medicare Rejections** — Management → Online claiming. List opens scrolled to the bottom: click the scroll-up arrow until the thumb is at the top, read every row (top and bottom halves).
- **Held Billings** — Management → Held accounts. Avoid Edit/Delete account.
- **Uncompleted Appointments** — Management → Uncompleted appointments. Start date defaults to a month back (8/11 on 8 Dec): set it to 1/01 so older entries show. Every row counts.
- **eReferrals Out** — View → eReferrals. Keep "Hide Actioned/Acknowledged" ticked; move Start date back to January.
- **Unallocated Reports** — View → Incoming reports → tick **Show unallocated only**. Count only items more than 1 day old (dated before the day before the snapshot).
- **Follow up inbox** — Clinical → Follow up inbox. Read four combinations (Filter by action / Filter by status): "Reception to advise"/"Nil status" (Reception to Advise tracker rows: read Attempts, Date checked and Location only — never copy the Patient name, Phone, Report name or Comment into your notes or the data files), "Doctor to advise"/"Nil status", "Urgent appointment"/"Nil status", "Reception to advise"/"Contacted". At a Glance counts **rows**. Leave out obvious test records (see ONBOARDING) and ask Joshua.
- BP's clock (bottom-right) confirms the snapshot date.

### 2c. Patient Claiming — `https://staging.planning.ygpapp.com/patient-claims`
Joshua signs in (Cognito may ask him to set up or enter an authenticator code — his step). Open **Patient Claims** from the side menu → Rejection History tab → set **From** to 25/08/2025 (form_input on the date field, value `2025-08-25`) → read "Visible: N" and the red "Rebate outstanding: $X" badge for All, then Location = Crace, Crace4Kids, Denman, Lyneham. Check the four sum to All. The Location box is a MUI select: form_input fails on it, and opening it from JavaScript only works once. Each time, click the combobox ref to open it, then click the option (by ref, or `[...document.querySelectorAll('[role=option]')].find(o=>o.innerText.trim()==='Denman').click()`) and read the badges.

### 2d. Document Audit — `https://agent.caregp.com.au`
After Joshua signs in, use `find` for the **Document audit** button; it opens `…/samantha/document-audit` in a new tab (check tabs_context). Default 7-day range. Report the **Imported** figure from the TOTAL row (not Total Documents).

### 2e. SLIDE Dashboard — `https://ygpslide-dashboard.netlify.app/`
No sign-in. Works in Claude in Chrome or the built-in browser. Wait for "Loading staff data…" to clear, then `get_page_text` for the tiles and cards. The "Tasks completed" numbers are input boxes and don't appear in the page text: read them with JavaScript (`[...document.querySelectorAll('input')].map(i=>i.value)` — they come in card order: onboarding cards, then offboarding). **The "Week N of 26" labels are computed live from today's date**, so read it on snapshot day (or adjust the week numbers back to the snapshot date and say so). Never click the Admin button or edit anything.

### 2f. Google Reviews (Google Maps, one clinic at a time)
Search Google Maps for each clinic — YourGP@Crace (5 Baratta St, Crace), YourGP@Denman (1B Felstead Vis, Denman Prospect), YourGP@Lyneham (62 Brigalow St, Lyneham), Garema Place Surgery (1 Garema Pl, Canberra) — open **Reviews**, choose **Sort → Newest**, and read the header (rating and review count) first.
- **Timeframe:** every review newer than the newest one already recorded for that clinic in the previous report's `weekReviews` (in `js/data/reviews.data.js`). Keep scrolling past that point until you hit **two consecutive reviews already recorded in the last one or two reports** — that proves the overlap and catches reviews an earlier report missed. Google's dates are coarse ("a week ago", "2 weeks ago"), so go by the overlap, not the date text.
- For each review record author, reviewer meta (e.g. "Local Guide · 17 reviews"), stars, "when" text, New/Edited tag, full text (click **More**) and any owner reply.
- Rolling-20 = average stars of the 20 most recent reviews; keep scrolling until you have 20 for each clinic.
- Save a zoomed screenshot (`save_to_disk`) of each clinic's header and of any review you're unsure about, so Joshua can check the read-back.
- If Google Maps is too slow or blocks the session, fall back to asking Joshua for screenshots sorted by Newest.

### 2g. HotDoc — try on screen first
Ask Joshua to sign in to HotDoc in your Chrome tab, open **Results Activity**, and read the **To Call** and **Unresolved** badges. Open the To Call tab: if every row's Attempts block (chat, @, **phone**, document) is visible, count rows (must equal the To Call badge) and sum the **3rd number** (phone) yourself, scrolling through every page. Only if the attempts can't be read on screen, ask Joshua to export the "To Call" PDF and read it with the Read tool (render at 400dpi with PyMuPDF if it's unreadable). Read only — never mark results or send messages.

### 2h. Folders — through RDCMan (sign-in and folder read working since 7 Dec 2026)
The folders are `…\Scanner\1 Faxes to be sent Out - <clinic>` and `…\Scanner\1 Direct to Patient File - <clinic>` (Crace, Denman, Lyneham; skip the plain `1 Faxes to be sent Out` with no clinic name). On Atif's remote desktop (ygp-rds4) they're at `This PC > General (G:) > Scanner`. Joshua's own RDCMan connects to **ygp-ts04**, and the path there is the same (confirmed 7 Dec 2026).

**How:** drive Joshua's RDCMan with this skill's own background helper `scripts/rdp_bg.py` (copied in 7 Dec so this project depends on no other repo). Run it from the `scripts` folder, e.g. `py -c "import rdp_bg; rdp_bg.save(r'<notes folder>\step1.png')"`. Functions: `capture()`/`save()` to see, `click(x, y)`, `double_click()`, `right_click()`, `type_text()`, `press('enter')`, all in 1920x1200 remote pixels; no Ctrl/Alt/Shift/Win combos in the background. RDCMan must stay a normal (not minimised) window on the main display; it can sit behind other windows. **Signing in (built 7 Dec 2026 from the disbursement project's BP login; tested up to the MFA box on 7 Dec):** **Joshua starts it himself** from a terminal: `py C:\Dev\weeklyreport\.claude\skills\dashy-weekly-report\scripts\rdcman_login.py`. It (1) checks the NordLayer VPN and, if down, runs the disbursement project's `nord_layer_connect.py` to connect Australia (if NordLayer's tray icon can't be found it waits 3 min for Joshua to connect by hand — tell him at once); (2) opens `RDCMan.exe` **with** `ygp.rdg` (both stay in `C:\Dev\YGP-Claude\Scripts\tools\RDCMan`; ygp.rdg holds the saved encrypted password — never open, print or copy it; the taskbar pin opens RDCMan with no server tree), selects "YGP Belconnen", Session → Connect, hides the tree, client size 1920×1200; (3) clicks "Connect anyway" on the Remote Desktop certificate warning **only when it names ygp-ts04** (Joshua's OK, 7 Dec); (4) types the MFA code into the "Enter code" box on the remote lock screen from `GPCLOUD_BP_TOTP_SECRET` in the disbursement `.env`, loaded inside the script only at that moment (TOTP waits for a fresh code if <5 s left; clears old digits first; max 3 tries); (5) waits for the desktop (taskbar search box), closes the HotDoc login panel, and stops. Stuck 75 s with nothing → reconnect, then restart RDCMan (3 retries). **Claude never runs the full sign-in and never types sign-in codes** — Claude only runs `rdcman_login.py --stop-at-mfa` to test (stops at the code box, no secret loaded) and takes over once Joshua says he's signed in (check with `rdp_bg.save()`). **Stop and tell Joshua, never work around:** a "Remote Desktop Gateway Credentials" window (re-save the password in RDCMan), a certificate warning not naming ygp-ts04, an "add an authenticator / choose a method" screen (never enrol anything), the code rejected 3 times, or no progress after 3 reconnects (check NordLayer is on Australia). Without the VPN, RDCMan sits on "Connecting" ~1 min then shows "Disconnected" with no prompt. `rdcman_connect.py` is the connect-only part (imported by the login script). **Reading the folders (worked 7 Dec 2026 on ygp-ts04):** they're at **`This PC > General (G:) > Scanner`**, same as Atif's server. Once Joshua says he's signed in, run `py scripts\read_scanner_folders.py C:\Dev\dashy-notes\report-<NN>` (from the skill folder). It closes nothing and changes nothing: opens File Explorer from the remote taskbar → This PC → maximise → General (G:) → Scanner, then each of the six folders, saving one capture per folder plus `scanner_list.png`. Traps found: in File Explorer, double-click and Enter don't open a drive or folder through the background input — use **right-click → Open** (first menu item, ~(+72, +25) from the click); typing a path into the address bar drops characters, so navigate by clicks; hovering leaves a tooltip over the rows, so park the pointer on empty space before each capture; close the HotDoc Sidebar first (its X at (1876, 22)) if it's open. Check each capture's title bar names the right folder, then count from the captures (files only, Date modified) per section 2 of ONBOARDING. Read the folders on snapshot day only. **When finished, sign out of the remote desktop** (Start (36,1170) → user icon (38,815) → Sign out (98,741)) unless Joshua says to leave RDCMan on. Afterwards `rdp_bg` raising "RDCMan has no remote desktop showing" means the sign-out worked.

## Step 3 — Read back, section by section

For every section show a compact table: this week vs last report, the counted rows vs rows outside the period, overdue items, proposed status, and a short numbered list of anything you need Joshua to decide. Typical decisions to surface rather than assume:
- a status that changed since last week (Debt rows especially);
- rows hidden by a default date filter, or rows that look like persisting items;
- Google reviews missed by an earlier report, duplicates of the last 1–2 reports, cut-off ratings (leave out what you can't see);
- the Garema rolling-20 when screenshots have gaps (only use what is visible plus last report's own ordering);
- anything where rows vs unique patients, or total vs imported, would give different numbers.

Use the wrap_up question box for the single most important decision; ask the rest in the message. When every section is CONFIRMED, list the headline figures and ask whether to "create the report".

## Step 4 — "Create the report"

Copy the previous report's block in each file as the template and change only what this week changed. Each block starts with a short comment saying where the data came from and any judgement calls Joshua confirmed (no patient details in comments beyond what the tables already hold).

- `js/data/reports.registry.js`: add `[NN, 'YYYY-MM-DD']` to `RAW`; add NN to `LOADED`, `SNAPSHOT_ISO`, `PERIOD_END_ISO` (the Friday), `PERIOD_LABEL` (`'30th Nov–4th Dec 2026'` style); set `latest`.
- `js/data/debt.data.js`: new key; statuses/current text per the read-back; each `history` = last week's minus its first entry plus this week's status; update `note` and `asOf`.
- `js/data/followup.data.js`: new key. For each queue tracker: `current`, `previous` (= last report's current), `status`, `description`, `history` (roll), `trend: trend(weekLabels(NN-18, NN), …)` (roll), `trendSecondary` (roll), and `rawDataTable.rows` with **every** row including after-period ones (the app splits them). Garema rows go in the same tables. **No patient details, ever:** the weekly report site is public, so in every `rawDataTable` row write an empty string `''` in every column labelled `Patient`, `Phone`, `Report name`, `Comment` or `Notes` (the `Notes` column of Uncompleted Appointments holds free-text clinical notes; the app only needs the dates, Location, Attempts, Complete, Checked by and the other non-patient columns — keep the column list itself unchanged so each row's cell count still matches). Never write patient names, phone numbers, test or report names, or result/comment/notes text into `followup.data.js`, `debt.data.js` or any other file in this repo. That includes `//` and `/* */` comments: never put a person's name in a comment — write "[patient]" or "a patient row" instead — and keep names out of `description`/`current` text, progress notes and commit messages too (doctors' and staff names are fine). If a source screen shows these fields, read what you need for counts and dates, then leave them out of everything you write. `perClinicFolders` (roll `history`, `history4`; clinic `previous` = last week's clinic `current`), `patientClaiming` (roll `trend4`), `atAGlance` (update the "Reports #56 through #NN" note), `hotdocNuas` (roll trends; append calls attempted), `hotdocCommentary: null` unless Joshua gives wording.
- `js/data/reviews.data.js`: clinic cards (rating, reviewCount, rolling20Avg, trend vs last report), `weekReviews` with `site` on every entry (Crace first, then Denman, Lyneham, Garema), `documentAudit` labels/values rolled.
- `js/data/staff.data.js`: copy last week's block, update totals/cards/week labels from the SLIDE page (adjusted to the snapshot date).

## Step 5 — Verify, then commit

1. `node --check` every changed file (Node is at `C:\Program Files\nodejs` — prepend it to PATH in Git Bash if `node` isn't found). Then confirm no patient details slipped in: every cell under a `Patient`, `Phone`, `Report name`, `Comment` or `Notes` column in `followup.data.js` must be `''`, `grep -nE "\((M|H)\)|'[A-Z][a-z]+, [A-Z][a-z]+'" js/data/followup.data.js` must find nothing, and read the `//` comments you added this week to check none names a person (a patient name there is public too). Fix before committing.
2. `node .claude/skills/dashy-weekly-report/scripts/check_report.js js/data NN` — must end with `ALL CHECKS PASSED` (array lengths, rolling windows, histories, folder sums, Patient Claiming sum, Document Audit roll). Fix any mismatch before going on — including in the previous report's arrays if the script flags them. (Run against #65 it reports two old Atif-era quirks — Unallocated `previous` and Crace's Faxes Out history vs #64 — leave those alone; only the new report has to pass.)
3. Start `py -m http.server 8766 --bind 127.0.0.1` in the background, then `py .claude/skills/dashy-weekly-report/scripts/browser_check.py NN <scratchpad dir>` (Edge via Playwright). It checks the header shows Report #NN, opens every raw-data section, saves page screenshots and lists console errors (failed Supabase reaction fetches are unrelated). Look at the Practice Health screenshot: overdue ticks, the "Outside this report's tracking period" tables, and that older reports still load. Stop the server afterwards with TaskStop on its background task — never kill every python.exe (auto mode blocks it, and it would kill other work).
4. Commit only the five data files (plus any fix) to `kenny-overdue-colouring`, message `Add Report #NN (<date>) — …` ending with the Co-Authored-By line. Mark the progress note WRITTEN with the commit hash. Offer Joshua the local preview: `py -m http.server 8080 --directory C:\Dev\weeklyreport` → http://localhost:8080.

## Step 6 — "Merge to production"

Follow ONBOARDING.md's Deploying section exactly (push feature → fetch → `checkout -B` production → `merge --ff-only` → push → checkout feature). Stop and ask if it isn't a fast-forward. Then poll `https://weeklyreport-zeta.vercel.app/js/data/reports.registry.js?n=<random>` for `latest: NN` (every ~20s for ~3 min).

Report #67 (8 Dec 2026, authored by Joshua) was live on the first check, so the old block may be fixed — keep checking anyway. If it doesn't update: Vercel isn't deploying commits authored by Joshua (seen on #66 and on 4cbeb53). Tell him the live site is still on the old report, that the data is safely on GitHub, and that Atif (or whoever owns the Vercel project) must trigger/approve the deploy or move the project into an account Joshua controls. Never rewrite commit authorship to get around it. If someone pushes a trigger commit to production, fast-forward `kenny-overdue-colouring` to it straight away so next week stays a fast-forward.

## Known traps (each one happened)

- Trend arrays one value short of their labels — #64 and #65 both shipped with it. The check script catches it.
- BP Uncompleted appointments and eReferrals default date filters hid real persisting rows.
- Garema ygpapp snapshots weeks stale until refreshed.
- Online claiming opens scrolled to the bottom; rows above were missed at first.
- Google reviews in "Most relevant" order missed whole weeks of reviews.
- Samantha's big "Total Documents" figure isn't the dashboard metric — use Imported.
- A held-billing invoice's date changed between reports — transcribe what BP shows today and mention it.
- The SLIDE dashboard's "Week N of 26" labels move with today's date — read it on snapshot day.
- RDCMan without NordLayer on Australia sits on "Connecting" then "Disconnected" with no prompt; opened from its taskbar pin (without ygp.rdg) it has no server tree.
- The posted Enter after the MFA code didn't reach the lock screen (code left in the box until it expired) — the script now also clicks Continue. Joshua runs that script; Claude never enters MFA codes, even when asked.
- `read_scanner_folders.py` misnavigated on #67: File Explorer opened at Quick access instead of This PC, the script's clicks landed on `Downloads\Payments Export.xlsx` and opened it in Excel (closed with ✕, no save prompt, nothing changed). Until the script checks where Explorer is, take a capture after it opens Explorer; if it isn't on This PC, read by hand: This PC → right-click General (G:) → Open → right-click Scanner → Open, then right-click each folder → Open (~(+74,+24)) and Back (28,97), parking the pointer at (1600,700) before each capture.
- GPcloud's Best Practice hung on "Launching…" while RDCMan held a session on ygp-ts04, and reloading the tab signed GPcloud out — use Best Practice in RDCMan (2b).
- The PC clock and ygp-ts04's clock disagreed on #67 (PC said 09:55–11:14, the server showed 13:47–14:06 for the BP reads). Take the report's start and live times from one clock and say which.
- Re-running the sign-in while RDCMan already sits on the lock screen costs ~75 s (disconnect, stuck-detector, reconnect) — start it with RDCMan closed.
- **#68 (15 Dec 2026), Claude in Chrome was not connected all session.** The built-in browser (`mcp__Claude_Browser__*`) did every web read, with Joshua signing in on each tab: Garema ygpapp needs its own sign-in (ygpapp.com's doesn't carry over), Google Maps needs his Google sign-in (signed out it shows only 5 reviews), HotDoc (`https://www.hotdoc.com.au/dashboard#/recalls/results/activity`, To Call is `?tab=to_call`, practice selector YourGP@Denman) and Care GP. Tasky and SLIDE (no sign-in) just load. Garema E-referrals "Other dates": set From 2026-01-01, press Run, then wait ~1 min for the 65-row table to appear under the form.
- **Never press ✕ on BP's own start screen.** On #68 the "Latest News" screen was BP's main window, and ✕ at (1883,17) closed Best Practice (Joshua reopened it). Capture first and only close when the title bar names a sub-window (Online claiming, Held accounts and so on); the BP home screen's title is "Bp Premier".
- **RDCMan crops BP's left columns** (the Date column vanished). Set RDCMan full screen, then click BP's Restore button (1813,17) so BP re-lays out.
- **Scrolling BP grids sideways:** the horizontal arrow moves only ~3 px per click in the Follow up inbox (~30 px in Online claiming), so click the scrollbar trough (~(1500,1041)) to page a screen at a time. Twenty-five rapid arrow clicks in Online claiming once ended with that window closed. The "7 messages" popup (never click Read) hides Location for the lower rows: scroll one more notch so the column clears it.
- **Follow up inbox filters take ~15 s to apply.** After choosing an action or status, wait and re-capture before counting (the old list stays on screen meanwhile). A click on the Date column header doesn't sort. Four combos on #68: Reception/Nil 19 rows (1 test record), Doctor/Nil 0, Urgent/Nil 9, Reception/Contacted 1.
- **Google reviews:** extract by script from the Newest-sorted panel (`button[aria-label="Sort reviews"]`, `[role=menuitemradio]` "Newest", `div.jftiEf[data-review-id]`, `.d4r55` author, `.RfnDt` meta, `.MyEned` text, `.CDe7pd` owner reply; click `button.w8nwRe` for More). Owner replies are posted during the day, so re-read the text and replies at write time, not from the morning notes.
- **Read-back and file must agree.** On #68 the read-back said Lyneham's rolling-20 was "4.8" while the rule (no new reviews: keep last report's figure) put 4.85 in the file. Say 4.85 in the read-back.
- **Clocks:** Git Bash `date` gives the PC clock (13:26 when #68 went live), ygpapp pages and the BP server show other times (~11:40 AM and ~4 PM that day). Record the live time from one clock and say which.
- **Debt & Payment uses Joshua's tab as built by the traffic-light skill**, and his own Tasky tasks don't count under a practice (see that skill). If he changes a figure after the read-back, recompute, rebuild the tab and update the progress note before writing `debt.data.js`.
