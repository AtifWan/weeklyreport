/*
  Staff & Doctors (SLIDE onboarding / induction / offboarding) — data
  module, keyed by report number.

  Card fields intentionally mirror the SLIDE dashboard screenshots as
  printed, including a couple of quirks:
  - Report #36 lists Lisa Martin in BOTH the Onboarding column and as the
    first card in Induction (the induction column even carries a "5
    people" badge while the stat tile says "4 IN INDUCTION") — she's
    mid-transition between the two stages in the source screenshot. Kept
    exactly as shown rather than "corrected".
  - Report #55's offboarding dates for Maria Ianelli and Neena Sood show a
    "Last Day of Work" earlier than their "SLIDE Offboarding Started"
    date — also transcribed as printed, not a bug introduced here. Both
    still show the same dates, unchanged, in Report #56.
  - Report #53 has no Onboarding column at all (`columns.onboarding: []`)
    and 9 people in Induction, one of them a GP (Dr Sandeep Pratap) not
    seen in any other loaded report. By Report #54, four of those nine —
    Dr Sandeep Pratap, Dr. Kathleen Tong, Dr. William Fong, Dr. Hayden
    Henry — have graduated out of Induction entirely (not moved to
    Offboarding, just gone from the tracker), while Mohammad Asif appears
    for the first time, in Onboarding. Total staff tracked drops from 12
    to 9 across that same change (-4 graduates, +1 new onboarding).
  - Report #52 (one report before #53) shows the transition already
    starting: Dr Sandeep Pratap and Dr. Kathleen Tong both appear in
    Onboarding (93% and 76% tasks done) AND in Induction — the same
    mid-transition double-listing as Report #36's Lisa Martin. The
    Induction stat tile (7) excludes them; the column's own "9 people"
    badge counts all nine cards.
  - Report #48 already shows the same pattern one level down: three of
    its five Onboarding cards — Alexandra Cownie, Dr. William Fong,
    Dr. Hayden Henry — are also in Induction, while Dr Sandeep Pratap and
    Dr. Kathleen Tong (both with a First Day still a week away) are
    Onboarding-only. The Induction stat tile (4) counts only the four
    Induction-only people; the column's own "7 people" badge counts all
    seven cards.
  - Report #47 (the earliest of this run) has the same three dual-listed
    Onboarding/Induction people, plus a sixth Induction card — Aman
    Singh, a remote Product Manager on "Week 20 of 26" — who isn't in
    Onboarding at all (he's the same person seen much earlier, on "Week 9
    of 26", in Report #36) and who is gone from the tracker entirely by
    Report #48, the same "graduates and just disappears" pattern
    documented above for Report #53→#54. Report #47's Induction column
    badge reads "8 people"; its stat tile (5) counts the five
    Induction-only people (Emily Pettett, Lucinda Gonzalez, Joshua Saw,
    Aman Singh, Jasmina Soldolovic). Total staff is 12 here, one more
    than every other report in this run, purely because Aman Singh is
    still present.
  - Report #46 (one report before #47, the earliest in this run) has a
    different Onboarding/Induction combination again: Dr Sandeep Pratap
    isn't there at all yet (his own SLIDE Started date, 15 July 2026, is
    the day after this 14th July snapshot), while Jasmina Sodolovic
    (spelled without the "l" in this edition's own printed card, unlike
    every other report's "Soldolovic") is dual-listed at 96% onboarding
    tasks done — she graduates out of Onboarding by Report #47, the
    mirror image of Dr Sandeep Pratap and Dr. Kathleen Tong joining it a
    week later. The three dual-listed people here are Jasmina Sodolovic,
    Dr. William Fong and Dr. Hayden Henry; Alexandra Cownie and
    Dr. Kathleen Tong are Onboarding-only. Induction column badge: "7
    people"; stat tile (4) counts the four Induction-only people (Emily
    Pettett, Lucinda Gonzalez, Joshua Saw, Aman Singh).
  - Report #45 (the earliest in this run) is a smaller week: 8 total
    staff, no Offboarding at all — Simon Sinclair and Rachel Liang
    (Report #46's two offboarding cards) haven't started offboarding
    yet. Onboarding has 4 people, not 5: Alexandra Cownie isn't there
    yet (she doesn't show up until Report #46), so Dr. Kathleen Tong,
    Jasmina Sodolovic, Dr. William Fong and Dr. Hayden Henry are the
    whole column. This edition's own cards also give Dr. William Fong
    and Dr. Hayden Henry a smaller task denominator — 25/40 and 28/40
    — than every other loaded report's 43 for the same two people; the
    task checklist grew by 3 items sometime before Report #46, not a
    transcription difference. Induction has 7 cards (badge "7 people")
    — Jasmina Sodolovic, Dr. William Fong and Dr. Hayden Henry
    dual-listed with Onboarding, plus Emily Pettett, Lucinda Gonzalez,
    Joshua Saw and Aman Singh Induction-only, matching the stat tile's
    "4 IN INDUCTION".
  - Report #44 (one report before #45, the earliest in this run) has
    the exact same 8 total / 4 onboarding / 4 induction (stat tile) /
    0 offboarding shape as Report #45, down to identical onboarding
    task counts and percentages for all four people (0/21, 9/26,
    25/40, 28/40) — a quiet week where nobody's checklist moved.
    Induction's own week-of-26 labels are each one lower than Report
    #45's, confirming this isn't a duplicated screenshot, just no
    onboarding progress that particular week.
  - Report #43 (one report before #44, the earliest in this run) still
    has 8 total / 4 onboarding / 4 induction (stat) / 0 offboarding,
    but a different roster shape: only Dr. Hayden Henry is dual-listed
    (Jasmina Sodolovic, Dr. William Fong and Aman Singh haven't joined
    Induction yet, or in Aman Singh's case have dropped out of it
    entirely that week before reappearing in Report #44). Dr. Hayden
    Henry's own Onboarding card is also visually different from the
    other three that week — a "Week 6 of 26" pill and a coloured
    "Coach" bullet where the other cards show a plain "First Day: …"
    pill, the same styling Induction cards use — kept as printed
    (`firstDay` still carries the real date) rather than reproducing
    the glitch.
  - Report #42 (the earliest in this run) has the same Dr. Hayden Henry
    card quirk one week earlier ("Week 5 of 26"), and only 3 Onboarding
    cards — Dr Kathleen Tong hasn't appeared yet (she first shows up in
    Report #43). It's also the first loaded report with an Offboarding
    card since Report #36: Lisa Martin, the same Site Manager (coach
    John Deery) who was dual-listed in Onboarding and Induction back in
    Report #36, has since moved on to Offboarding here (88% tasks done,
    Last Day of Work 5 June 2026) — a nice confirmation that these
    per-report snapshots really do track the same people's journeys
    over time.
  - Report #41 (one report before #42, the earliest in this run) is
    smaller still: 7 total staff, only 2 Onboarding cards — Dr. William
    Fong and Dr. Hayden Henry — with Jasmina Sodolovic not yet on the
    roster at all (she first appears in Report #42). Dr. Hayden Henry's
    card carries the same "Week 4 of 26" pill/coloured-bullet quirk one
    week earlier still. Induction's stat tile reads 4, but the column's
    own badge says "5 people" — Emily Pettett, Dr. Hayden Henry (dual-
    listed with Onboarding), Lucinda Gonzalez, Joshua Saw and Aman Singh.
    Lisa Martin's Offboarding card is already here a week earlier too, at
    22/26 tasks (85%) against Report #42's 23/26 (88%) — the same person,
    one week further along.
  - Report #39 (two reports before #41, the earliest in this run) is a
    bigger week: 8 total staff, 3 Onboarding, 4 Induction (stat tile) / 7
    people (Induction badge), 1 Offboarding. All three Onboarding cards —
    Dr. William Fong, Dr. Hayden Henry and Lisa Martin — carry a "Week X
    of 26" pill instead of "First Day: …" (a wider version of the single-
    card quirk seen in Reports #41-#43), and all three are also dual-
    listed in Induction. Lisa Martin — the same Site Manager (coach John
    Deery) seen dual-listed in Report #36 and later Offboarding from
    Report #42 onward — is at 90% onboarding tasks done (27/30, a smaller
    denominator than her eventual 26-task Offboarding checklist) here,
    with notes about a Xero account and Outlook access check. Her jump
    from 90% Onboarding here to Offboarding by Report #42 is printed as
    shown, not reconciled or smoothed over. Offboarding is a different
    person altogether:
    Dii Muniandi (remote Practice Support Officer, coach Jess Hinchy),
    5/26 tasks (19%), Last Day of Work 21 May 2026.
  - Report #38 (one report before #39, the earliest in this run) has 8
    total staff, 2 Onboarding (Dr. Hayden Henry at 12/40 = 30%, "Week 1
    of 26"; Lisa Martin at 27/30 = 90%, "Week 4 of 26" — Dr. William Fong
    isn't on the roster at all this week, reappearing in Report #39), and
    both are also dual-listed in Induction, whose own badge reads "6
    people" against the stat tile's "4 IN INDUCTION". Offboarding has two
    people: Dii Muniandi, one week behind her Report #39 card at 1/26
    tasks (4%); and Helen Stephenson (Registered Nurse, coach Micah Haly,
    22/26 = 85%), whose own printed "Last Day of Work" (21 Apr 2026) is
    earlier than her own "SLIDE Offboarding Started" (22 Apr 2026) — the
    same date-ordering quirk documented for Report #55's Maria Ianelli
    and Neena Sood, transcribed as printed here too.
*/
(function () {
  window.DASHBOARD_DATA = window.DASHBOARD_DATA || {};

  window.DASHBOARD_DATA.staff = {
    36: {
      asOf: 'Report #36 (6th May 2026)',
      totals: { total: 7, onboarding: 1, induction: 4, offboarding: 2 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Lisa Martin',
            role: 'Site Manager',
            dept: 'BUSINESS',
            coach: 'John Deery',
            slideStarted: '21 Apr 2026',
            firstDay: '28 Apr 2026',
            tasksDone: 27,
            tasksTotal: 30,
            pctDone: 90,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
        ],
        induction: [
          {
            name: 'Lisa Martin',
            role: 'Site Manager',
            dept: 'BUSINESS',
            coach: 'John Deery',
            firstDay: '28 Apr 2026',
            weekLabel: 'Week 2 of 26',
            notes: '1. Check if Xero account is created\n2. Check if Doctor leave group access on Outlook has been created',
          },
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 4 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 4 of 26' },
          {
            name: 'Joshua Saw',
            role: 'Junior Finance Executive',
            dept: 'FINANCE',
            coach: 'Aiden Chang',
            firstDay: '1 Apr 2026',
            weekLabel: 'Week 6 of 26',
            remote: true,
            notes: 'Survey scores for Induction Check-Ins:\nWeek 1: 4.7 / 5\nWeek 2: 5 / 5',
          },
          {
            name: 'Aman Singh',
            role: 'Product Manager',
            dept: 'PROJECTS & INNOVATION',
            coach: 'Kenneth Lobo',
            firstDay: '10 Mar 2026',
            weekLabel: 'Week 9 of 26',
            remote: true,
          },
        ],
        offboarding: [
          {
            name: 'Helen Stephenson',
            role: 'Registered Nurse',
            dept: 'NURSING',
            coach: 'Micah Haly',
            offboardStarted: '22 Apr 2026',
            lastDay: '21 Apr 2026',
            tasksDone: 21,
            tasksTotal: 26,
            pctDone: 81,
          },
          {
            name: 'Dii Muniandi',
            role: 'Practice Support Officer',
            dept: 'PST',
            coach: 'Jess Hinchy',
            offboardStarted: '21 Apr 2026',
            lastDay: '21 May 2026',
            tasksDone: 1,
            tasksTotal: 26,
            pctDone: 4,
            remote: true,
          },
        ],
      },
    },

    38: {
      asOf: 'Report #38 (19th May 2026)',
      totals: { total: 8, onboarding: 2, induction: 4, offboarding: 2 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '7 May 2026', firstDay: '14 May 2026', tasksDone: 12, tasksTotal: 40, pctDone: 30, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Lisa Martin', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', slideStarted: '21 Apr 2026', firstDay: '28 Apr 2026', tasksDone: 27, tasksTotal: 30, pctDone: 90, flag: 'Induction started — onboarding tasks still incomplete.', notes: '1. Check if Xero account is created\n2. Check if Doctor leave group access on Outlook has been created' },
        ],
        // Both Onboarding people are also dual-listed here — the
        // Induction column's own badge reads "6 people" against the stat
        // tile's "4 IN INDUCTION" (Induction-only count).
        induction: [
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '14 May 2026', weekLabel: 'Week 1 of 26' },
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 6 of 26' },
          { name: 'Lisa Martin', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '28 Apr 2026', weekLabel: 'Week 4 of 26', notes: '1. Check if Xero account is created\n2. Check if Doctor leave group access on Outlook has been created' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 6 of 26' },
          { name: 'Joshua Saw', role: 'Junior Finance Executive', dept: 'FINANCE', coach: 'Aiden Chang', firstDay: '1 Apr 2026', weekLabel: 'Week 7 of 26', remote: true, notes: 'Survey scores for Induction Check-Ins:\nWeek 1: 4.7 / 5\nWeek 2: 5 / 5' },
          { name: 'Aman Singh', role: 'Product Manager', dept: 'PROJECTS & INNOVATION', coach: 'Kenneth Lobo', firstDay: '10 Mar 2026', weekLabel: 'Week 11 of 26', remote: true, notes: 'Survey scores for Induction Check-Ins:\nWeek 1: 5 / 5\nWeek 2: 5 / 5' },
        ],
        // Helen Stephenson's own card prints a Last Day of Work earlier
        // than her own SLIDE Offboarding Started date — the same
        // ordering quirk seen on Report #55's Maria Ianelli and Neena
        // Sood, kept as printed rather than corrected.
        offboarding: [
          { name: 'Helen Stephenson', role: 'Registered Nurse', dept: 'NURSING', coach: 'Micah Haly', offboardStarted: '22 Apr 2026', lastDay: '21 Apr 2026', tasksDone: 22, tasksTotal: 26, pctDone: 85 },
          { name: 'Dii Muniandi', role: 'Practice Support Officer', dept: 'PST', coach: 'Jess Hinchy', offboardStarted: '21 Apr 2026', lastDay: '21 May 2026', tasksDone: 1, tasksTotal: 26, pctDone: 4, remote: true },
        ],
      },
    },

    39: {
      asOf: 'Report #39 (26th May 2026)',
      totals: { total: 8, onboarding: 3, induction: 4, offboarding: 1 },
      linkToLiveDashboard: '#',
      columns: {
        // All three Onboarding cards this week carry a "Week X of 26"
        // pill (Induction styling) instead of "First Day: …" — the same
        // rendering quirk seen on Dr. Hayden Henry alone in Reports
        // #41-#43, here affecting the whole column.
        onboarding: [
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '13 May 2026', firstDay: '20 May 2026', tasksDone: 0, tasksTotal: 40, pctDone: 0, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '7 May 2026', firstDay: '14 May 2026', tasksDone: 18, tasksTotal: 40, pctDone: 45, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Lisa Martin', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', slideStarted: '21 Apr 2026', firstDay: '28 Apr 2026', tasksDone: 27, tasksTotal: 30, pctDone: 90, flag: 'Induction started — onboarding tasks still incomplete.', notes: '1. Check if Xero account is created\n2. Check if Doctor leave group access on Outlook has been created' },
        ],
        // All three Onboarding people are also dual-listed here — the
        // Induction column's own badge reads "7 people" against the stat
        // tile's "4 IN INDUCTION" (Induction-only count).
        induction: [
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '20 May 2026', weekLabel: 'Week 1 of 26' },
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 7 of 26' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '14 May 2026', weekLabel: 'Week 2 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 7 of 26' },
          { name: 'Lisa Martin', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '28 Apr 2026', weekLabel: 'Week 5 of 26', notes: '1. Check if Xero account is created\n2. Check if Doctor leave group access on Outlook has been created' },
          { name: 'Joshua Saw', role: 'Junior Finance Executive', dept: 'FINANCE', coach: 'Aiden Chang', firstDay: '1 Apr 2026', weekLabel: 'Week 8 of 26', remote: true, notes: 'Survey scores for Induction Check-Ins:\nWeek 1: 4.7 / 5\nWeek 2: 5 / 5' },
          { name: 'Aman Singh', role: 'Product Manager', dept: 'PROJECTS & INNOVATION', coach: 'Kenneth Lobo', firstDay: '10 Mar 2026', weekLabel: 'Week 12 of 26', remote: true, notes: 'Survey scores for Induction Check-Ins:\nWeek 1: 5 / 5\nWeek 2: 5 / 5' },
        ],
        offboarding: [
          { name: 'Dii Muniandi', role: 'Practice Support Officer', dept: 'PST', coach: 'Jess Hinchy', offboardStarted: '21 Apr 2026', lastDay: '21 May 2026', tasksDone: 5, tasksTotal: 26, pctDone: 19, remote: true },
        ],
      },
    },

    41: {
      asOf: 'Report #41 (10th June 2026)',
      totals: { total: 7, onboarding: 2, induction: 4, offboarding: 1 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '26 May 2026', firstDay: '24 June 2026', tasksDone: 1, tasksTotal: 40, pctDone: 3, flag: 'Induction started — onboarding tasks still incomplete.' },
          // This card's own bottom pill reads "Week 4 of 26" (Induction
          // styling) rather than "First Day: …", with a coloured "Coach"
          // bullet — the same rendering quirk seen in Reports #42/#43,
          // one week earlier still.
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '7 May 2026', firstDay: '14 May 2026', tasksDone: 19, tasksTotal: 40, pctDone: 48, flag: 'Induction started — onboarding tasks still incomplete.' },
        ],
        // Only Dr. Hayden Henry is dual-listed with Induction this week —
        // the Induction column's own badge reads "5 people" while the
        // stat tile above reads "4 IN INDUCTION" (Induction-only count).
        induction: [
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 9 of 26' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '14 May 2026', weekLabel: 'Week 4 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 9 of 26' },
          { name: 'Joshua Saw', role: 'Junior Finance Executive', dept: 'FINANCE', coach: 'Aiden Chang', firstDay: '1 Apr 2026', weekLabel: 'Week 11 of 26', remote: true, notes: 'Survey scores for Induction Check-Ins: Week 4: 5 / 5!! :)' },
          { name: 'Aman Singh', role: 'Product Manager', dept: 'PROJECTS & INNOVATION', coach: 'Kenneth Lobo', firstDay: '10 Mar 2026', weekLabel: 'Week 14 of 26', remote: true, notes: 'Three month check in : 4.75 out of 5' },
        ],
        // Lisa Martin — see the file header for her earlier appearance
        // dual-listed in Report #36's Onboarding and Induction columns.
        offboarding: [
          { name: 'Lisa Martin', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', offboardStarted: '2 June 2026', lastDay: '5 June 2026', tasksDone: 22, tasksTotal: 26, pctDone: 85 },
        ],
      },
    },

    42: {
      asOf: 'Report #42 (17th June 2026)',
      totals: { total: 8, onboarding: 3, induction: 4, offboarding: 1 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          { name: 'Jasmina Sodolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', slideStarted: '12 June 2026', firstDay: '29 June 2026', tasksDone: 0, tasksTotal: 26, pctDone: 0, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '26 May 2026', firstDay: '24 June 2026', tasksDone: 17, tasksTotal: 40, pctDone: 43, flag: 'Induction started — onboarding tasks still incomplete.' },
          // This card's own bottom pill reads "Week 5 of 26" (Induction
          // styling) rather than "First Day: …", with a coloured "Coach"
          // bullet — the same rendering quirk seen in Report #43.
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '7 May 2026', firstDay: '14 May 2026', tasksDone: 19, tasksTotal: 40, pctDone: 48, flag: 'Induction started — onboarding tasks still incomplete.' },
        ],
        // Only Dr. Hayden Henry is dual-listed with Induction this week.
        induction: [
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 10 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 10 of 26' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '14 May 2026', weekLabel: 'Week 5 of 26' },
          { name: 'Joshua Saw', role: 'Junior Finance Executive', dept: 'FINANCE', coach: 'Aiden Chang', firstDay: '1 Apr 2026', weekLabel: 'Week 12 of 26', remote: true, notes: 'Survey scores for Induction Check-Ins: Week 4: 5 / 5!! :)' },
          { name: 'Aman Singh', role: 'Product Manager', dept: 'PROJECTS & INNOVATION', coach: 'Kenneth Lobo', firstDay: '10 Mar 2026', weekLabel: 'Week 15 of 26', remote: true, notes: 'Three month check in : 4.75 out of 5' },
        ],
        // Lisa Martin — see the file header for her earlier appearance
        // dual-listed in Report #36's Onboarding and Induction columns.
        offboarding: [
          { name: 'Lisa Martin', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', offboardStarted: '2 June 2026', lastDay: '5 June 2026', tasksDone: 23, tasksTotal: 26, pctDone: 88 },
        ],
      },
    },

    43: {
      asOf: 'Report #43 (23rd June 2026)',
      totals: { total: 8, onboarding: 4, induction: 4, offboarding: 0 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          { name: 'Dr. Kathleen Tong', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery', slideStarted: '23 June 2026', firstDay: '3 Aug 2026', tasksDone: 0, tasksTotal: 21, pctDone: 0, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Jasmina Sodolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', slideStarted: '12 June 2026', firstDay: '29 June 2026', tasksDone: 2, tasksTotal: 26, pctDone: 8, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '26 May 2026', firstDay: '24 June 2026', tasksDone: 22, tasksTotal: 40, pctDone: 55, flag: 'Induction started — onboarding tasks still incomplete.' },
          // This card's own bottom pill reads "Week 6 of 26" (Induction
          // styling) rather than "First Day: …" like the other three
          // cards, with a coloured "Coach" bullet to match — a rendering
          // quirk in the source screenshot, not a transcription choice.
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '7 May 2026', firstDay: '14 May 2026', tasksDone: 25, tasksTotal: 40, pctDone: 63, flag: 'Induction started — onboarding tasks still incomplete.' },
        ],
        // Only Dr. Hayden Henry is dual-listed with Induction this week.
        induction: [
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 11 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 11 of 26' },
          { name: 'Joshua Saw', role: 'Junior Finance Executive', dept: 'FINANCE', coach: 'Aiden Chang', firstDay: '1 Apr 2026', weekLabel: 'Week 12 of 26', remote: true, notes: 'Survey scores for Induction Check-Ins: 3 month check in : 4.5 / 5!! :)' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '14 May 2026', weekLabel: 'Week 6 of 26' },
          { name: 'Aman Singh', role: 'Product Manager', dept: 'PROJECTS & INNOVATION', coach: 'Kenneth Lobo', firstDay: '10 Mar 2026', weekLabel: 'Week 16 of 26', remote: true },
        ],
        offboarding: [],
      },
    },

    44: {
      asOf: 'Report #44 (30th June 2026)',
      totals: { total: 8, onboarding: 4, induction: 4, offboarding: 0 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          { name: 'Dr. Kathleen Tong', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery', slideStarted: '23 June 2026', firstDay: '3 Aug 2026', tasksDone: 0, tasksTotal: 21, pctDone: 0, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Jasmina Sodolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', slideStarted: '12 June 2026', firstDay: '29 June 2026', tasksDone: 9, tasksTotal: 26, pctDone: 35, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '26 May 2026', firstDay: '24 June 2026', tasksDone: 25, tasksTotal: 40, pctDone: 63, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '7 May 2026', firstDay: '14 May 2026', tasksDone: 28, tasksTotal: 40, pctDone: 70, flag: 'Induction started — onboarding tasks still incomplete.' },
        ],
        // Jasmina Sodolovic, Dr. William Fong and Dr. Hayden Henry appear
        // here AND in Induction below. This column's own "7 people"
        // badge counts all seven cards; the stat tile above counts only
        // the four Induction-only people.
        induction: [
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 12 of 26' },
          { name: 'Jasmina Sodolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '29 June 2026', weekLabel: 'Week 1 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 12 of 26' },
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '24 June 2026', weekLabel: 'Week 1 of 26' },
          { name: 'Joshua Saw', role: 'Junior Finance Executive', dept: 'FINANCE', coach: 'Aiden Chang', firstDay: '1 Apr 2026', weekLabel: 'Week 13 of 26', remote: true, notes: 'Survey scores for Induction Check-Ins: 3 month check in : 4.5 / 5!! :)' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '14 May 2026', weekLabel: 'Week 7 of 26' },
          { name: 'Aman Singh', role: 'Product Manager', dept: 'PROJECTS & INNOVATION', coach: 'Kenneth Lobo', firstDay: '10 Mar 2026', weekLabel: 'Week 17 of 26', remote: true, notes: 'Three month check in : 4.75 out of 5' },
        ],
        offboarding: [],
      },
    },

    45: {
      asOf: 'Report #45 (7th July 2026)',
      totals: { total: 8, onboarding: 4, induction: 4, offboarding: 0 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          { name: 'Dr. Kathleen Tong', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery', slideStarted: '23 June 2026', firstDay: '3 Aug 2026', tasksDone: 0, tasksTotal: 21, pctDone: 0, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Jasmina Sodolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', slideStarted: '12 June 2026', firstDay: '29 June 2026', tasksDone: 9, tasksTotal: 26, pctDone: 35, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '26 May 2026', firstDay: '24 June 2026', tasksDone: 25, tasksTotal: 40, pctDone: 63, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '7 May 2026', firstDay: '14 May 2026', tasksDone: 28, tasksTotal: 40, pctDone: 70, flag: 'Induction started — onboarding tasks still incomplete.' },
        ],
        // Jasmina Sodolovic, Dr. William Fong and Dr. Hayden Henry appear
        // here AND in Induction below. This column's own "7 people"
        // badge counts all seven cards; the stat tile above counts only
        // the four Induction-only people.
        induction: [
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 13 of 26' },
          { name: 'Jasmina Sodolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '29 June 2026', weekLabel: 'Week 2 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 13 of 26' },
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '24 June 2026', weekLabel: 'Week 2 of 26' },
          { name: 'Joshua Saw', role: 'Junior Finance Executive', dept: 'FINANCE', coach: 'Aiden Chang', firstDay: '1 Apr 2026', weekLabel: 'Week 14 of 26', remote: true, notes: 'Survey scores for Induction Check-Ins: 3 month check in : 4.5 / 5!! :)' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '14 May 2026', weekLabel: 'Week 8 of 26' },
          { name: 'Aman Singh', role: 'Product Manager', dept: 'PROJECTS & INNOVATION', coach: 'Kenneth Lobo', firstDay: '10 Mar 2026', weekLabel: 'Week 18 of 26', remote: true, notes: 'Three month check in : 4.75 out of 5' },
        ],
        offboarding: [],
      },
    },

    46: {
      asOf: 'Report #46 (14th July 2026)',
      totals: { total: 11, onboarding: 5, induction: 4, offboarding: 2 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', slideStarted: '8 July 2026', firstDay: '15 July 2026', tasksDone: 12, tasksTotal: 33, pctDone: 36, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Dr. Kathleen Tong', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery', slideStarted: '23 June 2026', firstDay: '3 Aug 2026', tasksDone: 0, tasksTotal: 21, pctDone: 0, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Jasmina Sodolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', slideStarted: '12 June 2026', firstDay: '29 June 2026', tasksDone: 25, tasksTotal: 26, pctDone: 96, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '26 May 2026', firstDay: '24 June 2026', tasksDone: 31, tasksTotal: 43, pctDone: 72, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '7 May 2026', firstDay: '14 May 2026', tasksDone: 28, tasksTotal: 43, pctDone: 65, flag: 'Induction started — onboarding tasks still incomplete.' },
        ],
        // Jasmina Sodolovic, Dr. William Fong and Dr. Hayden Henry appear
        // here AND in Induction below — see the file header for how this
        // report's own dual-listed combination differs from Report #47's.
        // This column's own "7 people" badge counts all seven cards; the
        // stat tile above counts only the four Induction-only people.
        induction: [
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 14 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 14 of 26' },
          { name: 'Jasmina Sodolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '29 June 2026', weekLabel: 'Week 3 of 26', notes: 'Coach-Created: Xero account access has been created for the employee.' },
          { name: 'Joshua Saw', role: 'Junior Finance Executive', dept: 'FINANCE', coach: 'Aiden Chang', firstDay: '1 Apr 2026', weekLabel: 'Week 15 of 26', remote: true, notes: 'Survey scores for Induction Check-Ins: 3 month check in : 4.5 / 5!! :)' },
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '24 June 2026', weekLabel: 'Week 3 of 26' },
          { name: 'Aman Singh', role: 'Product Manager', dept: 'PROJECTS & INNOVATION', coach: 'Kenneth Lobo', firstDay: '10 Mar 2026', weekLabel: 'Week 19 of 26', remote: true, notes: 'Three month check in : 4.75 out of 5' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '14 May 2026', weekLabel: 'Week 9 of 26' },
        ],
        offboarding: [
          { name: 'Simon Sinclair', role: 'GP', dept: 'GP', coach: 'Mel Deery', offboardStarted: '9 July 2026', lastDay: '13 July 2026', tasksDone: 0, tasksTotal: 4, pctDone: 0 },
          { name: 'Rachel Liang', role: 'GP', dept: 'GP', coach: 'Mel Deery', offboardStarted: '8 July 2026', lastDay: '13 June 2026', tasksDone: 0, tasksTotal: 4, pctDone: 0 },
        ],
      },
    },

    47: {
      asOf: 'Report #47 (21st July 2026)',
      totals: { total: 12, onboarding: 5, induction: 5, offboarding: 2 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          { name: 'Dr Sandeep Pratap', role: 'Registrar', dept: 'GP', coach: 'Mel Deery', slideStarted: '15 July 2026', firstDay: '3 Aug 2026', tasksDone: 0, tasksTotal: 43, pctDone: 0, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', slideStarted: '8 July 2026', firstDay: '15 July 2026', tasksDone: 15, tasksTotal: 33, pctDone: 45, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Dr. Kathleen Tong', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery', slideStarted: '23 June 2026', firstDay: '3 Aug 2026', tasksDone: 0, tasksTotal: 21, pctDone: 0, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '26 May 2026', firstDay: '24 June 2026', tasksDone: 31, tasksTotal: 43, pctDone: 72, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '7 May 2026', firstDay: '14 May 2026', tasksDone: 28, tasksTotal: 43, pctDone: 65, flag: 'Induction started — onboarding tasks still incomplete.' },
        ],
        // Alexandra Cownie, Dr. William Fong and Dr. Hayden Henry appear
        // here AND in Onboarding above. Aman Singh is Induction-only (not
        // in Onboarding) — see the file header for his backstory. This
        // column's own "8 people" badge counts all eight cards; the stat
        // tile above counts only the five Induction-only people.
        induction: [
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 15 of 26' },
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 1 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 15 of 26' },
          { name: 'Joshua Saw', role: 'Junior Finance Executive', dept: 'FINANCE', coach: 'Aiden Chang', firstDay: '1 Apr 2026', weekLabel: 'Week 16 of 26', remote: true, notes: 'Survey scores for Induction Check-Ins: 3 month check in : 4.5 / 5!! :)' },
          { name: 'Aman Singh', role: 'Product Manager', dept: 'PROJECTS & INNOVATION', coach: 'Kenneth Lobo', firstDay: '10 Mar 2026', weekLabel: 'Week 20 of 26', remote: true, notes: 'Three month check in : 4.75 out of 5' },
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '24 June 2026', weekLabel: 'Week 4 of 26' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '14 May 2026', weekLabel: 'Week 10 of 26' },
          { name: 'Jasmina Soldolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '29 June 2026', weekLabel: 'Week 4 of 26' },
        ],
        offboarding: [
          { name: 'Simon Sinclair', role: 'GP', dept: 'GP', coach: 'Mel Deery', offboardStarted: '9 July 2026', lastDay: '13 July 2026', tasksDone: 0, tasksTotal: 4, pctDone: 0 },
          { name: 'Rachel Liang', role: 'GP', dept: 'GP', coach: 'Mel Deery', offboardStarted: '8 July 2026', lastDay: '13 June 2026', tasksDone: 0, tasksTotal: 4, pctDone: 0 },
        ],
      },
    },

    48: {
      asOf: 'Report #48 (28th July 2026)',
      totals: { total: 11, onboarding: 5, induction: 4, offboarding: 2 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          { name: 'Dr Sandeep Pratap', role: 'Registrar', dept: 'GP', coach: 'Mel Deery', slideStarted: '15 July 2026', firstDay: '3 Aug 2026', tasksDone: 10, tasksTotal: 43, pctDone: 23, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', slideStarted: '8 July 2026', firstDay: '15 July 2026', tasksDone: 16, tasksTotal: 33, pctDone: 48, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Dr. Kathleen Tong', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery', slideStarted: '23 June 2026', firstDay: '3 Aug 2026', tasksDone: 4, tasksTotal: 21, pctDone: 19, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '26 May 2026', firstDay: '24 June 2026', tasksDone: 31, tasksTotal: 43, pctDone: 72, flag: 'Induction started — onboarding tasks still incomplete.' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', slideStarted: '7 May 2026', firstDay: '14 May 2026', tasksDone: 28, tasksTotal: 43, pctDone: 65, flag: 'Induction started — onboarding tasks still incomplete.' },
        ],
        // Alexandra Cownie, Dr. William Fong and Dr. Hayden Henry appear
        // here AND in Onboarding above — same mid-transition double
        // listing as Reports #36/#52. Dr Sandeep Pratap and Dr. Kathleen
        // Tong don't join Induction until Report #49 (their First Day of
        // Work is still a week away here). This column's own "7 people"
        // badge counts all seven cards; the stat tile above counts only
        // the four Induction-only people.
        induction: [
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 16 of 26' },
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 2 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 16 of 26' },
          { name: 'Joshua Saw', role: 'Junior Finance Executive', dept: 'FINANCE', coach: 'Aiden Chang', firstDay: '1 Apr 2026', weekLabel: 'Week 17 of 26', remote: true, notes: 'Survey scores for Induction Check-Ins: 3 month check in : 4.5 / 5!! :)' },
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '24 June 2026', weekLabel: 'Week 5 of 26' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '14 May 2026', weekLabel: 'Week 11 of 26' },
          { name: 'Jasmina Soldolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '29 June 2026', weekLabel: 'Week 5 of 26' },
        ],
        offboarding: [
          { name: 'Simon Sinclair', role: 'GP', dept: 'GP', coach: 'Mel Deery', offboardStarted: '9 July 2026', lastDay: '13 July 2026', tasksDone: 0, tasksTotal: 4, pctDone: 0 },
          { name: 'Rachel Liang', role: 'GP', dept: 'GP', coach: 'Mel Deery', offboardStarted: '8 July 2026', lastDay: '13 June 2026', tasksDone: 2, tasksTotal: 4, pctDone: 50 },
        ],
      },
    },

    49: {
      asOf: 'Report #49 (4th August 2026)',
      totals: { total: 11, onboarding: 5, induction: 4, offboarding: 2 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Dr Sandeep Pratap',
            role: 'Registrar',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '15 July 2026',
            firstDay: '3 Aug 2026',
            tasksDone: 10,
            tasksTotal: 43,
            pctDone: 23,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Alexandra Cownie',
            role: 'Site Manager',
            dept: 'BUSINESS',
            coach: 'John Deery',
            slideStarted: '8 July 2026',
            firstDay: '15 July 2026',
            tasksDone: 16,
            tasksTotal: 33,
            pctDone: 48,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Dr. Kathleen Tong',
            role: 'JMO Doctor',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '23 June 2026',
            firstDay: '3 Aug 2026',
            tasksDone: 4,
            tasksTotal: 21,
            pctDone: 19,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Dr. William Fong',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '26 May 2026',
            firstDay: '24 June 2026',
            tasksDone: 31,
            tasksTotal: 43,
            pctDone: 72,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Dr. Hayden Henry',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '7 May 2026',
            firstDay: '14 May 2026',
            tasksDone: 28,
            tasksTotal: 43,
            pctDone: 65,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
        ],
        // Same mid-transition double-listing as Reports #50-#52. This
        // column's own badge reads "7 people" despite showing all 9
        // cards below — the only report where that badge doesn't match
        // its own card count, kept as printed rather than "corrected".
        induction: [
          { name: 'Dr Sandeep Pratap', role: 'Registrar', dept: 'GP', coach: 'Mel Deery', firstDay: '3 Aug 2026', weekLabel: 'Week 1 of 26' },
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 17 of 26' },
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 3 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 17 of 26' },
          { name: 'Dr. Kathleen Tong', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery', firstDay: '3 Aug 2026', weekLabel: 'Week 1 of 26' },
          {
            name: 'Joshua Saw',
            role: 'Junior Finance Executive',
            dept: 'FINANCE',
            coach: 'Aiden Chang',
            firstDay: '1 Apr 2026',
            weekLabel: 'Week 18 of 26',
            remote: true,
            notes: 'Survey scores for Induction Check-Ins: 3 month check in : 4.5 / 5!! :)',
          },
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '24 June 2026', weekLabel: 'Week 6 of 26' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '14 May 2026', weekLabel: 'Week 12 of 26' },
          { name: 'Jasmina Soldolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '29 June 2026', weekLabel: 'Week 6 of 26' },
        ],
        offboarding: [
          {
            name: 'Simon Sinclair',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '9 July 2026',
            lastDay: '13 July 2026',
            tasksDone: 0,
            tasksTotal: 4,
            pctDone: 0,
          },
          {
            name: 'Rachel Liang',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '8 July 2026',
            lastDay: '13 June 2026',
            tasksDone: 2,
            tasksTotal: 4,
            pctDone: 50,
          },
        ],
      },
    },

    50: {
      asOf: 'Report #50 (11th August 2026)',
      totals: { total: 11, onboarding: 5, induction: 4, offboarding: 2 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Dr Sandeep Pratap',
            role: 'Registrar',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '15 July 2026',
            firstDay: '3 Aug 2026',
            tasksDone: 10,
            tasksTotal: 43,
            pctDone: 23,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Alexandra Cownie',
            role: 'Site Manager',
            dept: 'BUSINESS',
            coach: 'John Deery',
            slideStarted: '8 July 2026',
            firstDay: '15 July 2026',
            tasksDone: 18,
            tasksTotal: 33,
            pctDone: 55,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Dr. Kathleen Tong',
            role: 'JMO Doctor',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '23 June 2026',
            firstDay: '3 Aug 2026',
            tasksDone: 4,
            tasksTotal: 21,
            pctDone: 19,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Dr. William Fong',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '26 May 2026',
            firstDay: '24 June 2026',
            tasksDone: 33,
            tasksTotal: 43,
            pctDone: 77,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Dr. Hayden Henry',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '7 May 2026',
            firstDay: '14 May 2026',
            tasksDone: 33,
            tasksTotal: 43,
            pctDone: 77,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
        ],
        // Same mid-transition double-listing as Reports #51-#52: all five
        // onboarding names above also appear in Induction below. This
        // column's own badge says "9 people"; the "4 IN INDUCTION" stat
        // tile only counts the other four.
        induction: [
          { name: 'Dr Sandeep Pratap', role: 'Registrar', dept: 'GP', coach: 'Mel Deery', firstDay: '3 Aug 2026', weekLabel: 'Week 2 of 26' },
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 18 of 26' },
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 4 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 18 of 26' },
          { name: 'Dr. Kathleen Tong', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery', firstDay: '3 Aug 2026', weekLabel: 'Week 2 of 26' },
          {
            name: 'Joshua Saw',
            role: 'Junior Finance Executive',
            dept: 'FINANCE',
            coach: 'Aiden Chang',
            firstDay: '1 Apr 2026',
            weekLabel: 'Week 19 of 26',
            remote: true,
            notes: 'Survey scores for Induction Check-Ins: 3 month check in : 4.5 / 5!! :)',
          },
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '24 June 2026', weekLabel: 'Week 7 of 26' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '14 May 2026', weekLabel: 'Week 13 of 26' },
          { name: 'Jasmina Soldolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '29 June 2026', weekLabel: 'Week 7 of 26' },
        ],
        offboarding: [
          {
            name: 'Simon Sinclair',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '9 July 2026',
            lastDay: '13 July 2026',
            tasksDone: 0,
            tasksTotal: 4,
            pctDone: 0,
          },
          {
            name: 'Rachel Liang',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '8 July 2026',
            lastDay: '13 June 2026',
            tasksDone: 2,
            tasksTotal: 4,
            pctDone: 50,
          },
        ],
      },
    },

    51: {
      asOf: 'Report #51 (18th August 2026)',
      totals: { total: 11, onboarding: 5, induction: 4, offboarding: 2 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Dr Sandeep Pratap',
            role: 'Registrar',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '15 July 2026',
            firstDay: '3 Aug 2026',
            tasksDone: 10,
            tasksTotal: 43,
            pctDone: 23,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Alexandra Cownie',
            role: 'Site Manager',
            dept: 'BUSINESS',
            coach: 'John Deery',
            slideStarted: '8 July 2026',
            firstDay: '15 July 2026',
            tasksDone: 31,
            tasksTotal: 33,
            pctDone: 94,
            flag: 'Induction started — onboarding tasks still incomplete.',
            notes: 'Pending SkyCommand access and mobile app for SkyCommand.',
          },
          {
            name: 'Dr. Kathleen Tong',
            role: 'JMO Doctor',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '23 June 2026',
            firstDay: '3 Aug 2026',
            tasksDone: 16,
            tasksTotal: 21,
            pctDone: 76,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Dr. William Fong',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '26 May 2026',
            firstDay: '24 June 2026',
            tasksDone: 33,
            tasksTotal: 43,
            pctDone: 77,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Dr. Hayden Henry',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '7 May 2026',
            firstDay: '14 May 2026',
            tasksDone: 33,
            tasksTotal: 43,
            pctDone: 77,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
        ],
        // Dr Sandeep Pratap, Alexandra Cownie, Dr. Kathleen Tong,
        // Dr. William Fong and Dr. Hayden Henry appear in BOTH this
        // column and Onboarding above — same mid-transition quirk as
        // Report #36's Lisa Martin. This column's own badge says "9
        // people" (all cards); the "4 IN INDUCTION" stat tile above only
        // counts the other four.
        induction: [
          { name: 'Dr Sandeep Pratap', role: 'Registrar', dept: 'GP', coach: 'Mel Deery', firstDay: '3 Aug 2026', weekLabel: 'Week 3 of 26' },
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 19 of 26' },
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 5 of 26', notes: 'Pending SkyCommand access and mobile app for SkyCommand.' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 19 of 26' },
          { name: 'Dr. Kathleen Tong', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery', firstDay: '3 Aug 2026', weekLabel: 'Week 3 of 26' },
          {
            name: 'Joshua Saw',
            role: 'Junior Finance Executive',
            dept: 'FINANCE',
            coach: 'Aiden Chang',
            firstDay: '1 Apr 2026',
            weekLabel: 'Week 20 of 26',
            remote: true,
            notes: 'Survey scores for Induction Check-Ins: 3 month check in : 4.5 / 5!! :)',
          },
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '24 June 2026', weekLabel: 'Week 8 of 26' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '14 May 2026', weekLabel: 'Week 14 of 26' },
          { name: 'Jasmina Soldolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '29 June 2026', weekLabel: 'Week 8 of 26' },
        ],
        offboarding: [
          {
            name: 'Simon Sinclair',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '9 July 2026',
            lastDay: '13 July 2026',
            tasksDone: 0,
            tasksTotal: 4,
            pctDone: 0,
          },
          {
            name: 'Rachel Liang',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '8 July 2026',
            lastDay: '13 June 2026',
            tasksDone: 2,
            tasksTotal: 4,
            pctDone: 50,
          },
        ],
      },
    },

    52: {
      asOf: 'Report #52 (25th August 2026)',
      totals: { total: 11, onboarding: 2, induction: 7, offboarding: 2 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Dr Sandeep Pratap',
            role: 'Registrar',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '16 July 2026',
            firstDay: '3 Aug 2026',
            tasksDone: 40,
            tasksTotal: 43,
            pctDone: 93,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Dr. Kathleen Tong',
            role: 'JMO Doctor',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '23 June 2026',
            firstDay: '3 Aug 2026',
            tasksDone: 16,
            tasksTotal: 21,
            pctDone: 76,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
        ],
        // Dr Sandeep Pratap and Dr. Kathleen Tong appear in BOTH this
        // column and Onboarding above — same mid-transition quirk as
        // Report #36's Lisa Martin, kept as printed. The "9 people" badge
        // on this column counts them; the "7 IN INDUCTION" stat tile
        // above doesn't (7 = the other 7 cards only).
        induction: [
          { name: 'Dr Sandeep Pratap', role: 'Registrar', dept: 'GP', coach: 'Mel Deery', firstDay: '3 Aug 2026', weekLabel: 'Week 4 of 26' },
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 20 of 26' },
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 6 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 20 of 26' },
          { name: 'Dr. Kathleen Tong', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery', firstDay: '3 Aug 2026', weekLabel: 'Week 4 of 26' },
          {
            name: 'Joshua Saw',
            role: 'Junior Finance Executive',
            dept: 'FINANCE',
            coach: 'Aiden Chang',
            firstDay: '1 Apr 2026',
            weekLabel: 'Week 21 of 26',
            remote: true,
            notes: 'Survey scores for Induction Check-Ins: 3 month check in : 4.5 / 5!! :)',
          },
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '24 June 2026', weekLabel: 'Week 9 of 26' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '14 May 2026', weekLabel: 'Week 15 of 26' },
          { name: 'Jasmina Soldolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '29 June 2026', weekLabel: 'Week 9 of 26' },
        ],
        offboarding: [
          {
            name: 'Ella Blackamore',
            role: 'Medical Receptionist',
            dept: 'RECEPTION',
            coach: 'Alexandra Cownie',
            offboardStarted: '25 Aug 2026',
            lastDay: '11 Sept 2026',
            tasksDone: 0,
            tasksTotal: 26,
            pctDone: 0,
          },
          {
            name: 'Neena Sood',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '19 Aug 2026',
            lastDay: '10 Aug 2026',
            tasksDone: 0,
            tasksTotal: 4,
            pctDone: 0,
          },
        ],
      },
    },

    53: {
      asOf: 'Report #53 (1st September 2026)',
      totals: { total: 12, onboarding: 0, induction: 9, offboarding: 3 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [],
        induction: [
          { name: 'Dr Sandeep Pratap', role: 'Registrar', dept: 'GP', coach: 'Mel Deery', firstDay: '3 Aug 2026', weekLabel: 'Week 5 of 26' },
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 21 of 26' },
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 7 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 21 of 26' },
          { name: 'Dr. Kathleen Tong', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery', firstDay: '3 Aug 2026', weekLabel: 'Week 5 of 26' },
          {
            name: 'Joshua Saw',
            role: 'Junior Finance Executive',
            dept: 'FINANCE',
            coach: 'Aiden Chang',
            firstDay: '1 Apr 2026',
            weekLabel: 'Week 22 of 26',
            remote: true,
            notes: 'Survey scores for Induction Check-Ins: 3 month check in : 4.5 / 5!! :)',
          },
          { name: 'Dr. William Fong', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '24 June 2026', weekLabel: 'Week 10 of 26' },
          { name: 'Dr. Hayden Henry', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '14 May 2026', weekLabel: 'Week 16 of 26' },
          { name: 'Jasmina Soldolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '29 June 2026', weekLabel: 'Week 10 of 26' },
        ],
        offboarding: [
          {
            name: 'Maria Ianelli',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '19 Aug 2026',
            lastDay: '21 Aug 2026',
            tasksDone: 0,
            tasksTotal: 4,
            pctDone: 0,
          },
          {
            name: 'Ella Blackamore',
            role: 'Medical Receptionist',
            dept: 'RECEPTION',
            coach: 'Alexandra Cownie',
            offboardStarted: '25 Aug 2026',
            lastDay: '11 Sept 2026',
            tasksDone: 0,
            tasksTotal: 26,
            pctDone: 0,
          },
          {
            name: 'Neena Sood',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '19 Aug 2026',
            lastDay: '10 Aug 2026',
            tasksDone: 2,
            tasksTotal: 4,
            pctDone: 50,
          },
        ],
      },
    },

    54: {
      asOf: 'Report #54 (8th September 2026)',
      totals: { total: 9, onboarding: 1, induction: 5, offboarding: 3 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Mohammad Asif (Asif)',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '2 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 0,
            tasksTotal: 43,
            pctDone: 0,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
        ],
        induction: [
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 22 of 26' },
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 8 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 22 of 26' },
          {
            name: 'Joshua Saw',
            role: 'Junior Finance Executive',
            dept: 'FINANCE',
            coach: 'Aiden Chang',
            firstDay: '1 Apr 2026',
            weekLabel: 'Week 23 of 26',
            remote: true,
            notes: 'Survey scores for Induction Check-Ins: 3 month check in : 4.5 / 5!! :)',
          },
          { name: 'Jasmina Soldolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '29 June 2026', weekLabel: 'Week 11 of 26' },
        ],
        offboarding: [
          {
            name: 'Maria Ianelli',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '19 Aug 2026',
            lastDay: '21 Aug 2026',
            tasksDone: 1,
            tasksTotal: 4,
            pctDone: 25,
          },
          {
            name: 'Ella Blackamore',
            role: 'Medical Receptionist',
            dept: 'RECEPTION',
            coach: 'Alexandra Cownie',
            offboardStarted: '21 Aug 2026',
            lastDay: '11 Sept 2026',
            tasksDone: 0,
            tasksTotal: 26,
            pctDone: 0,
          },
          {
            name: 'Neena Sood',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '19 Aug 2026',
            lastDay: '10 Aug 2026',
            tasksDone: 2,
            tasksTotal: 4,
            pctDone: 50,
          },
        ],
      },
    },

    55: {
      asOf: 'Report #55 (16th September 2026)',
      totals: { total: 9, onboarding: 1, induction: 5, offboarding: 3 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Mohammad Asif (Asif)',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '2 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 1,
            tasksTotal: 43,
            pctDone: 2,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
        ],
        induction: [
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 23 of 26' },
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 10 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 23 of 26' },
          {
            name: 'Joshua Saw',
            role: 'Junior Finance Executive',
            dept: 'FINANCE',
            coach: 'Aiden Chang',
            firstDay: '1 Apr 2026',
            weekLabel: 'Week 25 of 26',
            remote: true,
            notes: 'Survey scores for Induction Check-Ins: 3 month check in : 4.5 / 5!! :)',
          },
          { name: 'Jasmina Soldolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '29 June 2026', weekLabel: 'Week 12 of 26' },
        ],
        offboarding: [
          {
            name: 'Maria Ianelli',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '19 Aug 2026',
            lastDay: '21 Aug 2026',
            tasksDone: 1,
            tasksTotal: 4,
            pctDone: 25,
          },
          {
            name: 'Ella Blackamore',
            role: 'Medical Receptionist',
            dept: 'RECEPTION',
            coach: 'Alexandra Cownie',
            offboardStarted: '25 Aug 2026',
            lastDay: '11 Sept 2026',
            tasksDone: 22,
            tasksTotal: 26,
            pctDone: 85,
          },
          {
            name: 'Neena Sood',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '19 Aug 2026',
            lastDay: '10 Aug 2026',
            tasksDone: 2,
            tasksTotal: 4,
            pctDone: 50,
          },
        ],
      },
    },

    56: {
      asOf: 'Report #56 (22nd September 2026)',
      totals: { total: 9, onboarding: 1, induction: 5, offboarding: 3 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Mohammad Asif (Asif)',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '2 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 1,
            tasksTotal: 43,
            pctDone: 2,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
        ],
        induction: [
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 24 of 26' },
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 10 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 24 of 26' },
          {
            name: 'Joshua Saw',
            role: 'Junior Finance Executive',
            dept: 'FINANCE',
            coach: 'Aiden Chang',
            firstDay: '1 Apr 2026',
            weekLabel: 'Week 25 of 26',
            remote: true,
            notes: 'Survey scores for Induction Check-Ins: 3 month check in : 4.5 / 5!! :)',
          },
          { name: 'Jasmina Soldolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '29 June 2026', weekLabel: 'Week 13 of 26' },
        ],
        offboarding: [
          {
            name: 'Maria Ianelli',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '19 Aug 2026',
            lastDay: '21 Aug 2026',
            tasksDone: 1,
            tasksTotal: 4,
            pctDone: 25,
          },
          {
            name: 'Ella Blackamore',
            role: 'Medical Receptionist',
            dept: 'RECEPTION',
            coach: 'Alexandra Cownie',
            offboardStarted: '25 Aug 2026',
            lastDay: '11 Sept 2026',
            tasksDone: 25,
            tasksTotal: 26,
            pctDone: 96,
          },
          {
            name: 'Neena Sood',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '19 Aug 2026',
            lastDay: '10 Aug 2026',
            tasksDone: 2,
            tasksTotal: 4,
            pctDone: 50,
          },
        ],
      },
    },

    57: {
      asOf: 'Report #57 (29th September 2026)',
      totals: { total: 10, onboarding: 3, induction: 5, offboarding: 2 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Dr Irvin Teo',
            role: 'GP',
            dept: 'GP',
            coach: 'Megan Wright',
            slideStarted: '29 Sept 2026',
            firstDay: '16 Nov 2026',
            tasksDone: 0,
            tasksTotal: 43,
            pctDone: 0,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Dr Isabelle McGoverne',
            role: 'JVO Doctor',
            dept: 'GP',
            coach: 'Megan Wright',
            slideStarted: '15 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 0,
            tasksTotal: 21,
            pctDone: 0,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Dr Mohammad Asif (Asif)',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '2 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 1,
            tasksTotal: 43,
            pctDone: 2,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
        ],
        induction: [
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 25 of 26' },
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 11 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 25 of 26' },
          {
            name: 'Joshua Saw',
            role: 'Junior Finance Executive',
            dept: 'FINANCE',
            coach: 'Aiden Chang',
            firstDay: '1 Apr 2026',
            weekLabel: 'Week 26 of 26',
            remote: true,
            notes: '6 months coming up!',
          },
          { name: 'Jasmina Sokolovic', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '28 June 2026', weekLabel: 'Week 14 of 26' },
        ],
        offboarding: [
          {
            name: 'Maria Ianelli',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '19 Aug 2026',
            lastDay: '21 Aug 2026',
            tasksDone: 1,
            tasksTotal: 4,
            pctDone: 25,
          },
          {
            name: 'Neena Sood',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '19 Aug 2026',
            lastDay: '10 Aug 2026',
            tasksDone: 2,
            tasksTotal: 4,
            pctDone: 50,
          },
        ],
      },
      // Ella Blackamore (Medical Receptionist, 96% done as of Report #56)
      // no longer appears — her last day (11 Sept 2026) has passed, and
      // offboarding's total dropped from 3 to 2 to match.
    },

    58: {
      asOf: 'Report #58 (7th October 2026)',
      totals: { total: 7, onboarding: 3, induction: 3, offboarding: 1 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Dr Irvin Teo',
            role: 'GP',
            dept: 'GP',
            coach: 'Megan Wright / Jess Hinchy',
            slideStarted: '29 Sept 2026',
            firstDay: '16 Nov 2026',
            tasksDone: 0,
            tasksTotal: 43,
            pctDone: 0,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Dr Isabelle McGoverne',
            role: 'JMO Doctor',
            dept: 'GP',
            coach: 'Megan Wright',
            slideStarted: '15 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 0,
            tasksTotal: 21,
            pctDone: 0,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Dr Mohammad Asif (Asif)',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '2 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 1,
            tasksTotal: 43,
            pctDone: 2,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
        ],
        induction: [
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 26 of 26' },
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 13 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 26 of 26' },
        ],
        offboarding: [
          {
            name: 'Neena Sood',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '19 Aug 2026',
            lastDay: '10 Aug 2026',
            tasksDone: 3,
            tasksTotal: 4,
            pctDone: 75,
          },
        ],
      },
      // Maria Ianelli (GP, 25% done as of Report #57) no longer appears —
      // offboarding's total dropped from 2 to 1 to match. Joshua Saw and
      // Jasmina Sokolovic (both in induction as of Report #57) have also
      // graduated out — induction's total dropped from 5 to 3.
    },

    59: {
      asOf: 'Report #59 (14th October 2026)',
      totals: { total: 7, onboarding: 3, induction: 3, offboarding: 1 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Dr Irvin Teo',
            role: 'GP',
            dept: 'GP',
            coach: 'Megan Wright / Jess Hinchy',
            slideStarted: '29 Sept 2026',
            firstDay: '16 Nov 2026',
            tasksDone: 0,
            tasksTotal: 43,
            pctDone: 0,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Dr Isabelle McGoverne',
            role: 'JMO Doctor',
            dept: 'GP',
            coach: 'Megan Wright',
            slideStarted: '15 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 9,
            tasksTotal: 21,
            pctDone: 43,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Dr Mohammad Asif (Asif)',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '2 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 10,
            tasksTotal: 43,
            pctDone: 23,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
        ],
        induction: [
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 26 of 26' },
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 14 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 26 of 26' },
        ],
        offboarding: [
          {
            name: 'Neena Sood',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            offboardStarted: '19 Aug 2026',
            lastDay: '10 Aug 2026',
            tasksDone: 3,
            tasksTotal: 4,
            pctDone: 75,
          },
        ],
      },
    },

    60: {
      asOf: 'Report #60 (20th October 2026)',
      totals: { total: 7, onboarding: 4, induction: 3, offboarding: 0 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Dr. Kristin McMahon',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '15 Oct 2026',
            firstDay: '28 Oct 2026',
            tasksDone: 0,
            tasksTotal: 43,
            pctDone: 0,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Dr Irvin Teo',
            role: 'GP',
            dept: 'GP',
            coach: 'Megan Wright / Jess Hinchy',
            slideStarted: '29 Sept 2026',
            firstDay: '16 Nov 2026',
            tasksDone: 1,
            tasksTotal: 43,
            pctDone: 2,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Dr Isabelle McGoverne',
            role: 'JMO Doctor',
            dept: 'GP',
            coach: 'Megan Wright',
            slideStarted: '15 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 13,
            tasksTotal: 21,
            pctDone: 62,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
          {
            name: 'Dr Mohammad Asif (Asif)',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '2 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 16,
            tasksTotal: 43,
            pctDone: 37,
            flag: 'Induction started — onboarding tasks still incomplete.',
          },
        ],
        induction: [
          { name: 'Emily Pettett', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 26 of 26' },
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 14 of 26' },
          { name: 'Lucinda Gonzalez', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Megan Wright', firstDay: '13 Apr 2026', weekLabel: 'Week 26 of 26' },
        ],
        offboarding: [],
      },
      // Neena Sood (GP, 75% done as of Report #59) no longer appears —
      // offboarding's total dropped from 1 to 0 to match.
    },

    61: {
      asOf: 'Report #61 (27th October 2026)',
      // Printed as-is: the top tile reads "1 IN INDUCTION" while the
      // Induction column itself lists 3 people below — the same kind of
      // source inconsistency already seen elsewhere in this report
      // (e.g. Patient Claiming's per-clinic sum vs. headline total),
      // transcribed rather than silently reconciled.
      totals: { total: 6, onboarding: 5, induction: 1, offboarding: 0 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Indiana Whitford',
            role: 'Medical Receptionist',
            dept: 'RECEPTION',
            coach: 'Alexandra Cownie',
            slideStarted: '21 Oct 2026',
            firstDay: '26 Oct 2026',
            tasksDone: 4,
            tasksTotal: 28,
            pctDone: 15,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr. Kristin McMahon',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '15 Oct 2026',
            firstDay: '28 Oct 2026',
            tasksDone: 6,
            tasksTotal: 43,
            pctDone: 14,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Irvin Teo',
            role: 'GP',
            dept: 'GP',
            coach: null,
            slideStarted: '29 Sept 2026',
            firstDay: '16 Nov 2026',
            tasksDone: 1,
            tasksTotal: 43,
            pctDone: 2,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Isabelle McGoverne',
            role: 'JMO Doctor',
            dept: 'GP',
            coach: 'Megan Wright',
            slideStarted: '15 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 13,
            tasksTotal: 21,
            pctDone: 62,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Mohammad Asif (Asif)',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery',
            slideStarted: '2 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 16,
            tasksTotal: 43,
            pctDone: 37,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
        ],
        induction: [
          // Alexandra Cownie's own First Day of Work prints as 15 July
          // 2025 here — a year earlier than Report #60's own entry for
          // her (15 July 2026). Transcribed as printed in each report
          // rather than picking one to "correct" the other.
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2025', weekLabel: 'Week 16 of 26' },
          // Also listed in the Onboarding column above — both are shown
          // in the source for this report, printed as-is.
          { name: 'Indiana Whitford', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Alexandra Cownie', firstDay: '26 Oct 2026', weekLabel: 'Week 1 of 26' },
          { name: 'Dr. Kristin McMahon', role: 'GP', dept: 'GP', coach: 'Mel Deery', firstDay: '28 Oct 2026', weekLabel: 'Week 1 of 26' },
        ],
        offboarding: [],
      },
    },

    62: {
      asOf: 'Report #62 (3rd November 2026)',
      totals: { total: 7, onboarding: 5, induction: 5, offboarding: 1 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Indiana Whitford',
            role: 'Medical Receptionist',
            dept: 'RECEPTION',
            coach: 'Alexandra Cownie',
            slideStarted: '21 Oct 2026',
            firstDay: '26 Oct 2026',
            tasksDone: 14,
            tasksTotal: 26,
            pctDone: 54,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr. Kristin McMahon',
            role: 'GP',
            dept: 'GP',
            // Printed as a combined string this report (three coaches),
            // unlike Report #61's single-name "Mel Deery" — transcribed
            // as shown rather than picking one name.
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '15 Oct 2026',
            firstDay: '28 Oct 2026',
            tasksDone: 17,
            tasksTotal: 45,
            pctDone: 38,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Irvin Teo',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '28 Sept 2026',
            firstDay: '16 Nov 2026',
            tasksDone: 2,
            tasksTotal: 45,
            pctDone: 4,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Isabelle McGoverne',
            role: 'JMO Doctor',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '15 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 13,
            tasksTotal: 21,
            pctDone: 62,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Mohammad Asif (Asif)',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '2 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 16,
            tasksTotal: 45,
            pctDone: 36,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
        ],
        induction: [
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 17 of 26' },
          // Also listed in the Onboarding column above — both are shown
          // in the source for this report, printed as-is (same source
          // inconsistency already seen in Report #61).
          { name: 'Indiana Whitford', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Alexandra Cownie', firstDay: '26 Oct 2026', weekLabel: 'Week 2 of 26' },
          { name: 'Dr. Kristin McMahon', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '28 Oct 2026', weekLabel: 'Week 2 of 26' },
          { name: 'Dr Isabelle McGoverne', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '2 Nov 2026', weekLabel: 'Week 1 of 26' },
          { name: 'Dr Mohammad Asif (Asif)', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '2 Nov 2026', weekLabel: 'Week 1 of 26' },
        ],
        offboarding: [
          {
            name: 'Atif Wan',
            role: 'EA cum Project Support Officer',
            dept: 'PROJECTS & INNOVATION',
            coach: 'Kenneth Lobo',
            offboardStarted: '4 Nov 2026',
            lastDay: '13 Nov 2026',
            tasksDone: 0,
            tasksTotal: 26,
            pctDone: 0,
            remote: true,
          },
        ],
      },
    },

    // Report #63 — built from a standalone screenshot of the SLIDE
    // Dashboard itself, rather than the full PDF deck.
    63: {
      asOf: 'Report #63 (10th November 2026)',
      totals: { total: 8, onboarding: 6, induction: 5, offboarding: 1 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Diana Saed',
            role: 'Medical Receptionist',
            dept: 'RECEPTION',
            coach: 'Alexandra Cownie',
            slideStarted: '4 Nov 2026',
            firstDay: '16 Nov 2026',
            tasksDone: 8,
            tasksTotal: 26,
            pctDone: 31,
            flag: null,
          },
          {
            name: 'Indiana Whitford',
            role: 'Medical Receptionist',
            dept: 'RECEPTION',
            coach: 'Alexandra Cownie',
            slideStarted: '21 Oct 2026',
            firstDay: '26 Oct 2026',
            tasksDone: 16,
            tasksTotal: 26,
            pctDone: 62,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr. Kristin McMahon',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '15 Oct 2026',
            firstDay: '28 Oct 2026',
            tasksDone: 17,
            tasksTotal: 45,
            pctDone: 38,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Irvin Teo',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '29 Sept 2026',
            firstDay: '16 Nov 2026',
            tasksDone: 2,
            tasksTotal: 45,
            pctDone: 4,
            flag: null,
          },
          {
            name: 'Dr Isabelle McGoverne',
            role: 'JMO Doctor',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '15 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 13,
            tasksTotal: 21,
            pctDone: 62,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Mohammad Asif (Asif)',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '2 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 16,
            tasksTotal: 45,
            pctDone: 36,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
        ],
        induction: [
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 17 of 26' },
          { name: 'Indiana Whitford', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Alexandra Cownie', firstDay: '26 Oct 2026', weekLabel: 'Week 3 of 26' },
          { name: 'Dr. Kristin McMahon', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '28 Oct 2026', weekLabel: 'Week 2 of 26' },
          { name: 'Dr Isabelle McGoverne', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '2 Nov 2026', weekLabel: 'Week 2 of 26' },
          { name: 'Dr Mohammad Asif (Asif)', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '2 Nov 2026', weekLabel: 'Week 2 of 26' },
        ],
        offboarding: [
          {
            name: 'Atif Wan',
            role: 'EA cum Project Support Officer',
            dept: 'PROJECTS & INNOVATION',
            coach: 'Kenneth Lobo',
            offboardStarted: '4 Nov 2026',
            lastDay: '13 Nov 2026',
            tasksDone: 3,
            tasksTotal: 26,
            pctDone: 12,
            remote: true,
          },
        ],
      },
    },

    // Report #64 — built from a standalone SLIDE Dashboard screenshot.
    64: {
      asOf: 'Report #64 (17th November 2026)',
      totals: { total: 8, onboarding: 6, induction: 7, offboarding: 1 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Diana Saed',
            role: 'Medical Receptionist',
            dept: 'RECEPTION',
            coach: 'Alexandra Cownie',
            slideStarted: '4 Nov 2026',
            firstDay: '16 Nov 2026',
            tasksDone: 22,
            tasksTotal: 26,
            pctDone: 85,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Indiana Whitford',
            role: 'Medical Receptionist',
            dept: 'RECEPTION',
            coach: 'Alexandra Cownie',
            slideStarted: '21 Oct 2026',
            firstDay: '26 Oct 2026',
            tasksDone: 22,
            tasksTotal: 26,
            pctDone: 85,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr. Kristin McMahon',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '15 Oct 2026',
            firstDay: '28 Oct 2026',
            tasksDone: 17,
            tasksTotal: 45,
            pctDone: 38,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Irvin Teo',
            role: 'GP',
            dept: 'GP',
            // Newly flagged this report — he's started induction too,
            // unlike Report #63 where he had no overlap yet.
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '29 Sept 2026',
            firstDay: '16 Nov 2026',
            tasksDone: 3,
            tasksTotal: 45,
            pctDone: 7,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Isabelle McGoverne',
            role: 'JMO Doctor',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '15 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 13,
            tasksTotal: 21,
            pctDone: 62,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Mohammad Asif (Asif)',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '2 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 17,
            tasksTotal: 45,
            pctDone: 38,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
        ],
        induction: [
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 18 of 26' },
          { name: 'Diana Saed', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Alexandra Cownie', firstDay: '16 Nov 2026', weekLabel: 'Week 1 of 26' },
          { name: 'Indiana Whitford', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Alexandra Cownie', firstDay: '26 Oct 2026', weekLabel: 'Week 4 of 26' },
          { name: 'Dr. Kristin McMahon', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '28 Oct 2026', weekLabel: 'Week 3 of 26' },
          { name: 'Dr Irvin Teo', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '16 Nov 2026', weekLabel: 'Week 1 of 26' },
          { name: 'Dr Isabelle McGoverne', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '2 Nov 2026', weekLabel: 'Week 3 of 26' },
          { name: 'Dr Mohammad Asif (Asif)', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '2 Nov 2026', weekLabel: 'Week 3 of 26' },
        ],
        offboarding: [
          {
            name: 'Atif Wan',
            role: 'EA cum Project Support Officer',
            dept: 'PROJECTS & INNOVATION',
            coach: 'Kenneth Lobo',
            offboardStarted: '4 Nov 2026',
            lastDay: '13 Nov 2026',
            tasksDone: 7,
            tasksTotal: 26,
            pctDone: 27,
            remote: true,
          },
        ],
      },
    },

    // Report #65 — built from a standalone SLIDE Dashboard screenshot.
    // Confirmed with Kenny: every onboarding/offboarding task count is
    // identical to Report #64 (a quiet week for checklist progress), but
    // the Induction list's week counters all incremented normally.
    65: {
      asOf: 'Report #65 (24th November 2026)',
      totals: { total: 8, onboarding: 6, induction: 7, offboarding: 1 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Diana Saed',
            role: 'Medical Receptionist',
            dept: 'RECEPTION',
            coach: 'Alexandra Cownie',
            slideStarted: '4 Nov 2026',
            firstDay: '16 Nov 2026',
            tasksDone: 22,
            tasksTotal: 26,
            pctDone: 85,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Indiana Whitford',
            role: 'Medical Receptionist',
            dept: 'RECEPTION',
            coach: 'Alexandra Cownie',
            slideStarted: '21 Oct 2026',
            firstDay: '26 Oct 2026',
            tasksDone: 22,
            tasksTotal: 26,
            pctDone: 85,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr. Kristin McMahon',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '15 Oct 2026',
            firstDay: '28 Oct 2026',
            tasksDone: 17,
            tasksTotal: 45,
            pctDone: 38,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Irvin Teo',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '29 Sept 2026',
            firstDay: '16 Nov 2026',
            tasksDone: 3,
            tasksTotal: 45,
            pctDone: 7,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Isabelle McGoverne',
            role: 'JMO Doctor',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '15 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 13,
            tasksTotal: 21,
            pctDone: 62,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Mohammad Asif (Asif)',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '2 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 17,
            tasksTotal: 45,
            pctDone: 38,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
        ],
        induction: [
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 19 of 26' },
          { name: 'Diana Saed', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Alexandra Cownie', firstDay: '16 Nov 2026', weekLabel: 'Week 2 of 26' },
          { name: 'Indiana Whitford', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Alexandra Cownie', firstDay: '26 Oct 2026', weekLabel: 'Week 5 of 26' },
          { name: 'Dr. Kristin McMahon', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '28 Oct 2026', weekLabel: 'Week 4 of 26' },
          { name: 'Dr Irvin Teo', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '16 Nov 2026', weekLabel: 'Week 2 of 26' },
          { name: 'Dr Isabelle McGoverne', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '2 Nov 2026', weekLabel: 'Week 4 of 26' },
          { name: 'Dr Mohammad Asif (Asif)', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '2 Nov 2026', weekLabel: 'Week 4 of 26' },
        ],
        offboarding: [
          {
            name: 'Atif Wan',
            role: 'EA cum Project Support Officer',
            dept: 'PROJECTS & INNOVATION',
            coach: 'Kenneth Lobo',
            offboardStarted: '4 Nov 2026',
            lastDay: '13 Nov 2026',
            tasksDone: 7,
            tasksTotal: 26,
            pctDone: 27,
            remote: true,
          },
        ],
      },
    },

    // Report #66 — SLIDE Dashboard screenshot (1 Dec 2026): identical to
    // Report #65 apart from every induction card moving on one week.
    66: {
      asOf: 'Report #66 (1st December 2026)',
      totals: { total: 8, onboarding: 6, induction: 7, offboarding: 1 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Diana Saed',
            role: 'Medical Receptionist',
            dept: 'RECEPTION',
            coach: 'Alexandra Cownie',
            slideStarted: '4 Nov 2026',
            firstDay: '16 Nov 2026',
            tasksDone: 22,
            tasksTotal: 26,
            pctDone: 85,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Indiana Whitford',
            role: 'Medical Receptionist',
            dept: 'RECEPTION',
            coach: 'Alexandra Cownie',
            slideStarted: '21 Oct 2026',
            firstDay: '26 Oct 2026',
            tasksDone: 22,
            tasksTotal: 26,
            pctDone: 85,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr. Kristin McMahon',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '15 Oct 2026',
            firstDay: '28 Oct 2026',
            tasksDone: 17,
            tasksTotal: 45,
            pctDone: 38,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Irvin Teo',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '29 Sept 2026',
            firstDay: '16 Nov 2026',
            tasksDone: 3,
            tasksTotal: 45,
            pctDone: 7,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Isabelle McGoverne',
            role: 'JMO Doctor',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '15 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 13,
            tasksTotal: 21,
            pctDone: 62,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Mohammad Asif (Asif)',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '2 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 17,
            tasksTotal: 45,
            pctDone: 38,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
        ],
        induction: [
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 20 of 26' },
          { name: 'Diana Saed', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Alexandra Cownie', firstDay: '16 Nov 2026', weekLabel: 'Week 3 of 26' },
          { name: 'Indiana Whitford', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Alexandra Cownie', firstDay: '26 Oct 2026', weekLabel: 'Week 6 of 26' },
          { name: 'Dr. Kristin McMahon', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '28 Oct 2026', weekLabel: 'Week 5 of 26' },
          { name: 'Dr Irvin Teo', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '16 Nov 2026', weekLabel: 'Week 3 of 26' },
          { name: 'Dr Isabelle McGoverne', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '2 Nov 2026', weekLabel: 'Week 5 of 26' },
          { name: 'Dr Mohammad Asif (Asif)', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '2 Nov 2026', weekLabel: 'Week 5 of 26' },
        ],
        offboarding: [
          {
            name: 'Atif Wan',
            role: 'EA cum Project Support Officer',
            dept: 'PROJECTS & INNOVATION',
            coach: 'Kenneth Lobo',
            offboardStarted: '4 Nov 2026',
            lastDay: '13 Nov 2026',
            tasksDone: 7,
            tasksTotal: 26,
            pctDone: 27,
            remote: true,
          },
        ],
      },
    },

    // Report #67 — SLIDE Dashboard read live on snapshot day (8 Dec 2026).
    // Diana Saed, Indiana Whitford and Dr Isabelle McGoverne have finished
    // onboarding; Dr Teo and Dr Asif have progressed. Every induction card
    // moved on one week. Confirmed with Joshua.
    67: {
      asOf: 'Report #67 (8th December 2026)',
      totals: { total: 8, onboarding: 3, induction: 7, offboarding: 1 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Dr. Kristin McMahon',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '15 Oct 2026',
            firstDay: '28 Oct 2026',
            tasksDone: 17,
            tasksTotal: 45,
            pctDone: 38,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Irvin Teo',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '29 Sept 2026',
            firstDay: '16 Nov 2026',
            tasksDone: 23,
            tasksTotal: 45,
            pctDone: 51,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Mohammad Asif (Asif)',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '2 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 26,
            tasksTotal: 45,
            pctDone: 58,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
        ],
        induction: [
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 21 of 26' },
          { name: 'Diana Saed', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Alexandra Cownie', firstDay: '16 Nov 2026', weekLabel: 'Week 4 of 26' },
          { name: 'Indiana Whitford', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Alexandra Cownie', firstDay: '26 Oct 2026', weekLabel: 'Week 7 of 26' },
          { name: 'Dr. Kristin McMahon', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '28 Oct 2026', weekLabel: 'Week 6 of 26' },
          { name: 'Dr Irvin Teo', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '16 Nov 2026', weekLabel: 'Week 4 of 26' },
          { name: 'Dr Isabelle McGoverne', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '2 Nov 2026', weekLabel: 'Week 6 of 26' },
          { name: 'Dr Mohammad Asif (Asif)', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '2 Nov 2026', weekLabel: 'Week 6 of 26' },
        ],
        offboarding: [
          {
            name: 'Atif Wan',
            role: 'EA cum Project Support Officer',
            dept: 'PROJECTS & INNOVATION',
            coach: 'Kenneth Lobo',
            offboardStarted: '4 Nov 2026',
            lastDay: '13 Nov 2026',
            tasksDone: 7,
            tasksTotal: 26,
            pctDone: 27,
            remote: true,
          },
        ],
      },
    },

    68: {
      asOf: 'Report #68 (15th December 2026)',
      totals: { total: 10, onboarding: 4, induction: 8, offboarding: 2 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Blake Deery',
            role: 'Medical Receptionist',
            dept: 'RECEPTION',
            coach: 'Alexandra Cownie',
            slideStarted: '7 Dec 2026',
            firstDay: '7 Dec 2026',
            tasksDone: 3,
            tasksTotal: 26,
            pctDone: 12,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr. Kristin McMahon',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '15 Oct 2026',
            firstDay: '28 Oct 2026',
            tasksDone: 17,
            tasksTotal: 45,
            pctDone: 38,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Irvin Teo',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '29 Sept 2026',
            firstDay: '16 Nov 2026',
            tasksDone: 23,
            tasksTotal: 45,
            pctDone: 51,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Mohammad Asif (Asif)',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '2 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 26,
            tasksTotal: 45,
            pctDone: 58,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
        ],
        induction: [
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 22 of 26' },
          { name: 'Blake Deery', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Alexandra Cownie', firstDay: '7 Dec 2026', weekLabel: 'Week 2 of 26' },
          { name: 'Diana Saed', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Alexandra Cownie', firstDay: '16 Nov 2026', weekLabel: 'Week 5 of 26' },
          { name: 'Indiana Whitford', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Alexandra Cownie', firstDay: '26 Oct 2026', weekLabel: 'Week 8 of 26' },
          { name: 'Dr. Kristin McMahon', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '28 Oct 2026', weekLabel: 'Week 7 of 26' },
          { name: 'Dr Irvin Teo', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '16 Nov 2026', weekLabel: 'Week 5 of 26' },
          { name: 'Dr Isabelle McGoverne', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '2 Nov 2026', weekLabel: 'Week 7 of 26' },
          { name: 'Dr Mohammad Asif (Asif)', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '2 Nov 2026', weekLabel: 'Week 7 of 26' },
        ],
        offboarding: [
          {
            name: 'Abbey Freestone',
            role: 'Registered Nurse',
            dept: 'NURSING',
            coach: 'Micah Haly',
            offboardStarted: '10 Dec 2026',
            lastDay: '24 Dec 2026',
            tasksDone: 1,
            tasksTotal: 26,
            pctDone: 4,
            remote: false,
          },
          {
            name: 'Atif Wan',
            role: 'EA cum Project Support Officer',
            dept: 'PROJECTS & INNOVATION',
            coach: 'Kenneth Lobo',
            offboardStarted: '4 Nov 2026',
            lastDay: '13 Nov 2026',
            tasksDone: 11,
            tasksTotal: 26,
            pctDone: 42,
            remote: true,
          },
        ],
      },
    },

    // Report #69 — read from the SLIDE dashboard on snapshot day, Tue 22nd Dec
    // 2026 (week labels are computed live, so they match the snapshot date).
    // Teo's onboarding tasks moved from 23 to 29 of 45; everything else is
    // unchanged from #68. Abbey Freestone's last day is 24th Dec.
    69: {
      asOf: 'Report #69 (22nd December 2026)',
      totals: { total: 10, onboarding: 4, induction: 8, offboarding: 2 },
      linkToLiveDashboard: '#',
      columns: {
        onboarding: [
          {
            name: 'Blake Deery',
            role: 'Medical Receptionist',
            dept: 'RECEPTION',
            coach: 'Alexandra Cownie',
            slideStarted: '7 Dec 2026',
            firstDay: '7 Dec 2026',
            tasksDone: 3,
            tasksTotal: 26,
            pctDone: 12,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr. Kristin McMahon',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '15 Oct 2026',
            firstDay: '28 Oct 2026',
            tasksDone: 17,
            tasksTotal: 45,
            pctDone: 38,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Irvin Teo',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '29 Sept 2026',
            firstDay: '16 Nov 2026',
            tasksDone: 29,
            tasksTotal: 45,
            pctDone: 64,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
          {
            name: 'Dr Mohammad Asif (Asif)',
            role: 'GP',
            dept: 'GP',
            coach: 'Mel Deery + Megan Wright + Jess Hinchy',
            slideStarted: '2 Sept 2026',
            firstDay: '2 Nov 2026',
            tasksDone: 26,
            tasksTotal: 45,
            pctDone: 58,
            flag: 'Induction started — onboarding tasks still incomplete. Coach action required.',
          },
        ],
        induction: [
          { name: 'Alexandra Cownie', role: 'Site Manager', dept: 'BUSINESS', coach: 'John Deery', firstDay: '15 July 2026', weekLabel: 'Week 23 of 26' },
          { name: 'Blake Deery', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Alexandra Cownie', firstDay: '7 Dec 2026', weekLabel: 'Week 3 of 26' },
          { name: 'Diana Saed', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Alexandra Cownie', firstDay: '16 Nov 2026', weekLabel: 'Week 6 of 26' },
          { name: 'Indiana Whitford', role: 'Medical Receptionist', dept: 'RECEPTION', coach: 'Alexandra Cownie', firstDay: '26 Oct 2026', weekLabel: 'Week 9 of 26' },
          { name: 'Dr. Kristin McMahon', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '28 Oct 2026', weekLabel: 'Week 8 of 26' },
          { name: 'Dr Irvin Teo', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '16 Nov 2026', weekLabel: 'Week 6 of 26' },
          { name: 'Dr Isabelle McGoverne', role: 'JMO Doctor', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '2 Nov 2026', weekLabel: 'Week 8 of 26' },
          { name: 'Dr Mohammad Asif (Asif)', role: 'GP', dept: 'GP', coach: 'Mel Deery + Megan Wright + Jess Hinchy', firstDay: '2 Nov 2026', weekLabel: 'Week 8 of 26' },
        ],
        offboarding: [
          {
            name: 'Abbey Freestone',
            role: 'Registered Nurse',
            dept: 'NURSING',
            coach: 'Micah Haly',
            offboardStarted: '10 Dec 2026',
            lastDay: '24 Dec 2026',
            tasksDone: 1,
            tasksTotal: 26,
            pctDone: 4,
            remote: false,
          },
          {
            name: 'Atif Wan',
            role: 'EA cum Project Support Officer',
            dept: 'PROJECTS & INNOVATION',
            coach: 'Kenneth Lobo',
            offboardStarted: '4 Nov 2026',
            lastDay: '13 Nov 2026',
            tasksDone: 11,
            tasksTotal: 26,
            pctDone: 42,
            remote: true,
          },
        ],
      },
    },
  };
})();
