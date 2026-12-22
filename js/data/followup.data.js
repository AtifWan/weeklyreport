/*
  Follow-Up & Action Queues — data module, keyed by report number.

  Shared tracker shape used across this file (and debt.data.js):
    id            stable slug
    label         tracker name as printed on the report
    status        'good' | 'average' | 'atrisk' | null (null = not scored)
    current       current value/text, as printed ("Current position = ...")
    previous      the "(was X)" comparison value, or null if not shown
    target        target text, as printed
    description   plain-language explanation, as printed (may be omitted)
    history      traffic-light strip, oldest -> last week (optional) — up to
                 8 weeks, reconstructed from this and earlier already-loaded
                 reports' own printed strips (each report only ever prints
                 5); shorter where an 8-week run isn't reconstructable, see
                 the note below
    trend         { labels:[...], values:[...] } up-to-19-report series (optional)

  The report's own trend charts don't all cover the same window every
  week (some tiles show a rolling 19-report window, one — Document Audit,
  in reviews.data.js — shows every report since #1) — a shorter or longer
  array is expected and fine; `trend` is simply whatever the source chart
  showed for this report.

  `history` used to be a straight 5-element transcription of each
  report's own printed strip (hence the old field name `history5`,
  renamed once this stopped always being true). It's now extended
  backward using the overlap between adjacent already-loaded reports'
  own 5-week strips — report N's own printed 5 weeks are never touched;
  only weeks before that get filled in, from the closest already-loaded
  report that covers them. Reports #37 and #40 aren't loaded, but that
  gap doesn't actually cost any report a full 8 weeks here — Report #43
  (which would naturally reach back through the missing #40) still
  finds everything it needs in #39 instead. The only two trackers short
  of 8 weeks are the two earliest loaded reports themselves, which
  simply have nothing earlier to reach back into: Report #36 (no
  earlier report loaded at all — stays at 5) and Report #38 (can only
  reach back to Report #36 — 7 weeks). Faxes Out Folder's own top-level
  `history` (on its `perClinicFolders` entry, not a `queueTrackers` one)
  falls a little further behind the same way: Report #36 never printed
  one for this tracker at all, so Report #38 has nothing to reach back
  into (stays at 5) and Report #39 can only reach back to Report #38
  (6 weeks).

  Report #56's own Patient Claiming table gave a way to catch a
  transcription error in Report #55's: Crace4Kids' unreceived-rebate
  amount was entered as $3,502.65, which doesn't sum to that report's own
  $11,415.65 total across all four clinics ($3,502.60 does) — fixed here.

  Report #54's own re-plot of its "Unallocated Reports" trend chart caught
  a similar transcription bug in both Report #55's and Report #56's copies
  of that same tracker: the value 1 (really Report #48's, the tail end of
  a brief spike) had been entered two report-slots too late, landing on
  Report #53/#54 instead — both entries below carry the corrected series.
*/
(function () {
  window.DASHBOARD_DATA = window.DASHBOARD_DATA || {};

  var LABELS_18_36 = [
    'R18 (30 Dec)', 'R19 (6 Jan)', 'R20 (13 Jan)', 'R21 (20 Jan)', 'R22 (27 Jan)',
    'R23 (3 Feb)', 'R24 (10 Feb)', 'R25 (17 Feb)', 'R26 (24 Feb)', 'R27 (3 Mar)',
    'R28 (11 Mar)', 'R29 (17 Mar)', 'R30 (27 Mar)', 'R31 (1 Apr)', 'R32 (9 Apr)',
    'R33 (14 Apr)', 'R34 (21 Apr)', 'R35 (29 Apr)', 'R36 (6 May)',
  ];
  var LABELS_37_55 = [
    'R37 (13 May)', 'R38 (19 May)', 'R39 (26 May)', 'R40 (3 Jun)', 'R41 (10 Jun)',
    'R42 (17 Jun)', 'R43 (23 Jun)', 'R44 (30 Jun)', 'R45 (7 Jul)', 'R46 (14 Jul)',
    'R47 (21 Jul)', 'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)',
    'R52 (25 Aug)', 'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)',
  ];
  var LABELS_38_56 = [
    'R38 (19 May)', 'R39 (26 May)', 'R40 (3 Jun)', 'R41 (10 Jun)', 'R42 (17 Jun)',
    'R43 (23 Jun)', 'R44 (30 Jun)', 'R45 (7 Jul)', 'R46 (14 Jul)', 'R47 (21 Jul)',
    'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)', 'R52 (25 Aug)',
    'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)', 'R56 (22 Sep)',
  ];

  function trend(labels, values) {
    return { labels: labels, values: values };
  }

  // Generates a "R<n> (<day> <month>)" label window straight from the
  // report registry's own dates, so a new report's 19-point trend charts
  // don't need a hand-typed LABELS_X_Y literal every time — used for
  // Report #54 downward; earlier reports keep their original hand-typed
  // arrays as-is.
  function weekLabels(fromNum, toNum) {
    var out = [];
    for (var n = fromNum; n <= toNum; n++) {
      var reg = window.DASHBOARD_DATA.reportsRegistry.byNumber[n];
      var parts = reg.dateLabel.split(' ');
      out.push('R' + n + ' (' + parts[0] + ' ' + parts[1] + ')');
    }
    return out;
  }

  window.DASHBOARD_DATA.followup = {
    36: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'atrisk',
          current: 13,
          previous: 13,
          target: '0 claims older than 7 days.',
          description: 'Current position: Off Track. There are 10 claim older than 7 days.',
          history: ['atrisk', 'average', 'average', 'average', 'atrisk'],
          trend: trend(LABELS_18_36, [19, 18, 19, 28, 4, 3, 5, 22, 2, 0, 4, 2, 9, 6, 4, 2, 11, 13, 13]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 10],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 3,
          previous: 6,
          target: '0.',
          description: 'Current position: Off Track.',
          history: ['average', 'good', 'good', 'average', 'average'],
          trend: trend(LABELS_18_36, [1, 7, 0, 3, 28, 6, 0, 2, 3, 7, 3, 6, 6, 2, 0, 0, 3, 6, 3]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 14,
          previous: 11,
          target: 'None over 14 days',
          description: 'Current position: Off Track. There are 7 aged Held Billings over 14 days old.',
          history: ['average', 'average', 'average', 'average', 'average'],
          trend: trend(LABELS_18_36, [11, 9, 13, 16, 20, 14, 12, 18, 22, 9, 12, 9, 21, 9, 9, 14, 15, 11, 14]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 7],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 4,
          previous: 3,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'Current position: On Track. There are 0 RTAs older than 7 days old.',
          history: ['average', 'average', 'good', 'good', 'average'],
          trend: trend(LABELS_18_36, [7, 7, 6, 9, 19, 3, 3, 12, 8, 7, 5, 17, 6, 8, 5, 0, 2, 2, 4]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 67,
          previous: 80,
          target: 'Nothing should be over 1 day old.',
          description: 'Current position: On track. There are 4 reports that are over 1 day old.',
          history: ['good', 'good', 'good', 'good', 'good'],
          // The source chart for this one uses a per-point colour-cycling
          // legend that doesn't line up cleanly with a left-to-right
          // reading order — rather than guess at 19 numbers, this is
          // left out for Report #36 instead of risking made-up data.
          trend: null,
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'atrisk',
          current: 26,
          previous: 18,
          target: 'All need to be actioned within 7 days.',
          description: 'Current position: Off Track. Age of Oldest eReferral = 23 days.',
          history: ['average', 'atrisk', 'good', 'average', 'atrisk'],
          trend: trend(LABELS_18_36, [6, 3, 3, 13, 14, 0, 0, 4, 1, 0, 0, 0, 3, 7, 14, 0, 7, 18, 26]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [27, 7, 14, 21, 28, 0, 0, 6, 13, 0, 0, 0, 10, 15, 23, 0, 8, 16, 23],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 15,
          previous: 7,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 15, previous: 4, status: 'atrisk', history4: ['atrisk', 'atrisk', 'atrisk', 'average'] },
            { clinic: 'Denman', current: 0, previous: 3, status: 'good', history4: ['average', 'good', 'average', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 1,
          previous: 0,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 1, previous: 0, status: 'average', history4: ['average', 'good', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
      ],

      // Patient Claiming doesn't exist yet in Report #36 — the whole
      // tracker is a newer addition, like the Debt & Payment section.
      patientClaiming: null,

      atAGlance: [
        { id: 'healthlink-forms-parked', label: 'Healthlink Forms in Parked', value: 12, status: 'atrisk' },
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 3, status: 'atrisk' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 5, status: 'atrisk' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 0, status: 'good' },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: 'good',
          current: 5,
          previous: null,
          target: 'Less than 5.',
          trend: trend(LABELS_18_36, [2, 5, 5, 12, 14, 12, 9, 1, 8, 2, 2, 10, 2, 20, 1, 4, 1, 0, 5]),
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'atrisk',
          current: 76,
          previous: null,
          target: 'Less than 50.',
          trend: trend(LABELS_18_36, [100, 88, 96, 84, 100, 111, 107, 127, 129, 148, 176, 120, 149, 165, 178, 131, 58, 70, 76]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 19,
          previous: null,
          target: 'Less than 40.',
          trend: trend(LABELS_18_36, [15, 9, 17, 12, 16, 24, 20, 21, 29, 21, 18, 11, 18, 23, 24, 11, 8, 14, 19]),
        },
      ],
      hotdocCommentary: null,
    },

    38: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'atrisk',
          current: 26,
          previous: 24,
          target: '0 claims older than 7 days.',
          description: 'There are 20 claim older than 7 days.',
          history: ['atrisk', 'average', 'average', 'average', 'atrisk', 'atrisk', 'atrisk'],
          trend: trend(weekLabels(20, 38), [19, 28, 4, 3, 5, 22, 2, 0, 4, 2, 9, 6, 4, 2, 11, 13, 13, 24, 26]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 10, null, 20],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 3,
          previous: 22,
          target: '0.',
          description: null,
          history: ['average', 'good', 'good', 'average', 'average', 'average', 'atrisk'],
          trend: trend(weekLabels(20, 38), [0, 3, 28, 6, 0, 2, 3, 7, 3, 6, 6, 2, 0, 0, 3, 6, 3, 22, 3]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 6,
          previous: 12,
          target: 'None over 14 days.',
          description: 'There are 4 Held Billings older than 14 days.',
          history: ['average', 'average', 'average', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(20, 38), [13, 16, 20, 14, 12, 18, 22, 9, 12, 9, 21, 9, 9, 14, 15, 11, 14, 12, 6]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 7, null, 4],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 1,
          previous: 2,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 0 RTAs older than 7 days old.',
          history: ['average', 'average', 'good', 'good', 'average', 'good', 'average'],
          trend: trend(weekLabels(20, 38), [6, 9, 19, 3, 3, 12, 8, 7, 5, 17, 6, 8, 5, 0, 2, 2, 4, 2, 1]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: 'There are 0 reports that are over 1 day old.',
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good'],
          // Report #20 = 7 and Report #21 = 14 here (both otherwise
          // unlabelled slivers on this chart, same "colour-cycling-legend
          // vs. crushed axis" limitation described on Report #39's own
          // copy of this tracker) are read from precise pixel-height
          // measurement of each bar, cross-checked against each other:
          // Report #22 (labelled 32) and Report #23 (labelled 81) give a
          // consistent calibration on this chart too, and the resulting
          // Report #21 ≈ 14 matches the independent estimate made from
          // Report #39's own chart — two different reports' charts
          // agreeing is the closest this tracker gets to a confirmed
          // reading for that point.
          trend: trend(weekLabels(20, 38), [7, 14, 32, 81, 1, 1, 65, 0, 56, 23, 1, 44, 66, 20, 70, 80, 67, 0, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 25,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['average', 'atrisk', 'good', 'average', 'atrisk', 'atrisk', 'atrisk'],
          trend: trend(weekLabels(20, 38), [3, 13, 14, 0, 0, 4, 1, 0, 0, 0, 3, 7, 14, 0, 7, 18, 26, 25, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [14, 21, 28, 0, 0, 6, 13, 0, 0, 0, 10, 15, 23, 0, 8, 16, 23, 30, 0],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 1,
          previous: 5,
          target: 0,
          status: 'average',
          history: ['atrisk', 'average', 'average', 'average', 'average'],
          clinics: [
            { clinic: 'Crace', current: 1, previous: 2, status: 'average', history4: ['atrisk', 'average', 'average', 'average'] },
            { clinic: 'Denman', current: 0, previous: 1, status: 'good', history4: ['average', 'average', 'good', 'average'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 4,
          previous: 3,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 3, previous: 2, status: 'average', history4: ['good', 'good', 'average', 'average'] },
            { clinic: 'Denman', current: 1, previous: 1, status: 'average', history4: ['good', 'good', 'good', 'average'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
      ],

      // No Patient Claiming section in this edition either — same as
      // Reports #39/#41/#42/#43/#44/#45/#46/#47/#48/#49/#50/#51.
      patientClaiming: null,

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 0, status: 'good' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 2, status: 'atrisk' },
        { id: 'healthlink-forms-parked', label: 'Healthlink Forms in Parked', value: 12, status: 'atrisk' },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: 'good',
          current: 0,
          previous: null,
          target: 'Less than 5.',
          trend: trend(weekLabels(20, 38), [5, 12, 14, 12, 9, 1, 8, 2, 2, 10, 2, 20, 1, 4, 1, 0, 5, 7, 0]),
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'atrisk',
          current: 98,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(20, 38), [96, 84, 100, 111, 107, 127, 129, 148, 176, 120, 149, 165, 178, 131, 58, 70, 76, 87, 98]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 33,
          previous: null,
          target: 'Less than 40.',
          // This chart's own printed window runs Report #20 through
          // Report #37 only — 18 points, one short of every other trend
          // in this report, and it doesn't include Report #38's own
          // current value (33) at all. Its 15 most recent values also
          // read identically to Report #39's own chart for Reports
          // #21-#35 (both read [24, 20, 21, 29, 21, 18, 11, 18, 23, 24,
          // 11, 8, 14, 19, 23]) — this chart looks like a stale/carried-
          // over copy from an earlier edition rather than this week's
          // own plot. Transcribed as printed rather than reconciled;
          // `current` above (33) is still this report's own stated
          // value.
          trend: trend(weekLabels(20, 37), [17, 12, 16, 24, 20, 21, 29, 21, 18, 11, 18, 23, 24, 11, 8, 14, 19, 23]),
        },
      ],
      hotdocCommentary: 'Trend shows consistency! However still needs attention.',
    },

    39: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'good',
          current: 2,
          previous: 26,
          target: '0 claims older than 7 days.',
          description: 'There are 0 claim older than 7 days.',
          history: ['atrisk', 'average', 'average', 'average', 'atrisk', 'atrisk', 'atrisk', 'atrisk'],
          trend: trend(weekLabels(21, 39), [28, 4, 3, 5, 22, 2, 0, 4, 2, 9, 6, 4, 2, 11, 13, 13, 24, 26, 2]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 10, null, 20, 0],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'good',
          current: 0,
          previous: 3,
          target: '0.',
          description: null,
          history: ['average', 'good', 'good', 'average', 'average', 'average', 'atrisk', 'average'],
          trend: trend(weekLabels(21, 39), [3, 28, 6, 0, 2, 3, 7, 3, 6, 6, 2, 0, 0, 3, 6, 3, 22, 3, 0]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 11,
          previous: 6,
          target: 'None over 14 days.',
          description: 'There are 5 Held Billings older than 14 days.',
          history: ['average', 'average', 'average', 'average', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(21, 39), [16, 20, 14, 12, 18, 22, 9, 12, 9, 21, 9, 9, 14, 15, 11, 14, 12, 6, 11]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 7, null, 4, 5],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'average',
          current: 3,
          previous: 1,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There is 1 RTA older than 7 days old.',
          history: ['average', 'average', 'good', 'good', 'average', 'good', 'average', 'good'],
          trend: trend(weekLabels(21, 39), [9, 19, 3, 3, 12, 8, 7, 5, 17, 6, 8, 5, 0, 2, 2, 4, 2, 1, 3]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: 'There are 0 reports that are over 1 day old.',
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          // Report #21's own value (the oldest point in this window) isn't
          // legible from this chart — its bars share an axis with the
          // "Age of oldest report" series, which reaches into the
          // hundreds here and crushes every "count" bar to a sliver with
          // no printed label. Estimated at 14 from the bar's rendered
          // pixel height (calibrated against the two adjacent labelled
          // bars, Report #22 = 32 and Report #23 = 81), then independently
          // cross-checked against Report #38's own copy of this same
          // chart — same limitation, but there Report #21 sits one bar
          // further from the crushed axis, with its own labelled
          // neighbours (Report #22 = 32, Report #23 = 81 again) giving a
          // second, consistent pixel-height estimate of ~14-15. Every
          // other value in this array is read directly off the chart or
          // confirmed via shift-check against Report #41's own
          // already-committed trend.
          trend: trend(weekLabels(21, 39), [14, 32, 81, 1, 1, 65, 0, 56, 23, 1, 44, 66, 20, 70, 80, 67, 0, 0, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['average', 'atrisk', 'good', 'average', 'atrisk', 'atrisk', 'atrisk', 'good'],
          trend: trend(weekLabels(21, 39), [13, 14, 0, 0, 4, 1, 0, 0, 0, 3, 7, 14, 0, 7, 18, 26, 25, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [21, 28, 0, 0, 6, 13, 0, 0, 0, 10, 15, 23, 0, 8, 16, 23, 30, 0, 0],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 3,
          previous: 1,
          target: 0,
          status: 'average',
          history: ['atrisk', 'atrisk', 'average', 'average', 'average', 'average'],
          clinics: [
            { clinic: 'Crace', current: 2, previous: 1, status: 'average', history4: ['average', 'average', 'average', 'average'] },
            { clinic: 'Denman', current: 1, previous: 0, status: 'average', history4: ['average', 'good', 'average', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 9,
          previous: 4,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 8, previous: 3, status: 'average', history4: ['good', 'average', 'average', 'average'] },
            { clinic: 'Denman', current: 0, previous: 1, status: 'good', history4: ['good', 'good', 'average', 'average'] },
            { clinic: 'Lyneham', current: 1, previous: 0, status: 'average', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
      ],

      // No Patient Claiming section in this edition either — same as
      // Reports #41/#42/#43/#44/#45/#46/#47/#48/#49/#50/#51.
      patientClaiming: null,

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 0, status: 'good' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 2, status: 'atrisk' },
        { id: 'healthlink-forms-parked', label: 'Healthlink Forms in Parked', value: 14, status: 'atrisk' },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: 'good',
          current: 0,
          previous: null,
          target: 'Less than 5.',
          trend: trend(weekLabels(21, 39), [12, 14, 12, 9, 1, 8, 2, 2, 10, 2, 20, 1, 4, 1, 0, 5, 7, 0, 0]),
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'atrisk',
          current: 112,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(21, 39), [84, 100, 111, 107, 127, 129, 148, 176, 120, 149, 165, 178, 131, 58, 70, 76, 87, 98, 112]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 30,
          previous: null,
          target: 'Less than 40.',
          trend: trend(weekLabels(21, 39), [12, 16, 24, 20, 21, 29, 21, 18, 11, 18, 23, 24, 11, 8, 14, 19, 23, 33, 30]),
        },
      ],
      hotdocCommentary: 'Trend shows consistency! However still needs attention.',
    },

    41: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'average',
          current: 3,
          previous: 2,
          target: '0 claims older than 7 days.',
          description: 'There is 1 claim older than 7 days.',
          history: ['average', 'average', 'atrisk', 'atrisk', 'atrisk', 'atrisk', 'good', 'average'],
          // Doesn't shift cleanly into Report #42's own history
          // (['atrisk', 'good', 'good', 'average', 'average']) — the
          // second element disagrees (atrisk here vs good there), even
          // after re-cropping both reports' icon rows at high resolution
          // to rule out a misread. A genuine source-level discrepancy,
          // left as each report's own printed data — same treatment as
          // the Critical Payment Errors R46/R47 case in debt.data.js.
          trend: trend(weekLabels(23, 41), [3, 5, 22, 2, 0, 4, 2, 9, 6, 4, 2, 11, 13, 13, 24, 26, 2, 2, 3]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, null, null, null, null, null, null, null, null, null, null, null, null, 10, null, 20, 0, null, 1],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 3,
          previous: 2,
          target: '0.',
          description: null,
          history: ['good', 'average', 'average', 'average', 'atrisk', 'average', 'good', 'average'],
          trend: trend(weekLabels(23, 41), [6, 0, 2, 3, 7, 3, 6, 6, 2, 0, 0, 3, 6, 3, 22, 3, 0, 2, 3]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 6,
          previous: 8,
          target: 'None over 14 days.',
          description: 'There are 2 Held Billings older than 14 days.',
          history: ['average', 'average', 'average', 'average', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(23, 41), [14, 12, 18, 22, 9, 12, 9, 21, 9, 9, 14, 15, 11, 14, 12, 6, 11, 8, 6]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, null, null, null, null, null, null, null, null, null, null, null, null, 7, null, 4, 5, null, 2],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'average',
          current: 5,
          previous: 2,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There is 5 RTAs older than 7 days old.',
          history: ['good', 'good', 'average', 'good', 'average', 'good', 'average', 'average'],
          trend: trend(weekLabels(23, 41), [3, 3, 12, 8, 7, 5, 17, 6, 8, 5, 0, 2, 2, 4, 2, 1, 3, 2, 5]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'average',
          current: 2,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: 'There are 2 reports that are over 1 day old.',
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(23, 41), [81, 1, 1, 65, 0, 56, 23, 1, 44, 66, 20, 70, 80, 67, 0, 0, 0, 0, 2]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 2,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['good', 'average', 'atrisk', 'atrisk', 'atrisk', 'good', 'good', 'good'],
          trend: trend(weekLabels(23, 41), [0, 0, 4, 1, 0, 0, 0, 3, 7, 14, 0, 7, 18, 26, 25, 0, 0, 0, 2]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [0, 0, 6, 13, 0, 0, 0, 10, 15, 23, 0, 8, 16, 23, 30, 0, 0, 0, 7],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 8,
          previous: 2,
          target: 0,
          status: 'average',
          history: ['atrisk', 'atrisk', 'average', 'average', 'average', 'average', 'average', 'average'],
          clinics: [
            { clinic: 'Crace', current: 7, previous: 2, status: 'average', history4: ['average', 'average', 'average', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['average', 'good', 'average', 'good'] },
            { clinic: 'Lyneham', current: 1, previous: 0, status: 'average', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 0,
          previous: 5,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 0, previous: 7, status: 'good', history4: ['average', 'average', 'average', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['average', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 1, status: 'good', history4: ['good', 'good', 'average', 'good'] },
          ],
        },
      ],

      // No Patient Claiming section in this edition either — same as
      // Reports #42/#43/#44/#45/#46/#47/#48/#49/#50/#51.
      patientClaiming: null,

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 0, status: 'good' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 2, status: 'atrisk' },
        { id: 'healthlink-forms-parked', label: 'Healthlink Forms in Parked', value: 14, status: 'atrisk' },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: 'good',
          current: 5,
          previous: null,
          target: 'Less than 5.',
          trend: trend(weekLabels(23, 41), [12, 9, 1, 8, 2, 2, 10, 2, 20, 1, 4, 1, 0, 5, 7, 0, 0, 25, 5]),
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'atrisk',
          current: 138,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(23, 41), [111, 107, 127, 129, 148, 176, 120, 149, 165, 178, 131, 58, 70, 76, 87, 98, 112, 140, 138]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 21,
          previous: null,
          target: 'Less than 40.',
          trend: trend(weekLabels(23, 41), [24, 20, 21, 29, 21, 18, 11, 18, 23, 24, 11, 8, 14, 19, 23, 33, 30, 21, 21]),
        },
      ],
      hotdocCommentary: 'The trend requires some attention.',
    },

    42: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'average',
          current: 2,
          previous: 3,
          target: '0 claims older than 7 days.',
          description: 'There are 2 claim older than 7 days.',
          history: ['average', 'atrisk', 'atrisk', 'atrisk', 'good', 'good', 'average', 'average'],
          trend: trend(weekLabels(24, 42), [5, 22, 2, 0, 4, 2, 9, 6, 4, 2, 11, 13, 13, 24, 26, 2, 2, 3, 2]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, null, null, null, null, null, null, null, null, null, null, null, 10, null, 20, 0, null, 1, 2],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 4,
          previous: 3,
          target: '0.',
          description: null,
          history: ['average', 'average', 'average', 'atrisk', 'average', 'good', 'average', 'average'],
          trend: trend(weekLabels(24, 42), [0, 2, 3, 7, 3, 6, 6, 2, 0, 0, 3, 6, 3, 22, 3, 0, 2, 3, 4]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 6,
          previous: 6,
          target: 'None over 14 days.',
          description: 'There is 1 Held Billings older than 14 days.',
          history: ['average', 'average', 'average', 'average', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(24, 42), [12, 18, 22, 9, 12, 9, 21, 9, 9, 14, 15, 11, 14, 12, 6, 11, 8, 6, 6]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, null, null, null, null, null, null, null, null, null, null, null, 7, null, 4, 5, null, 2, 1],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 2,
          previous: 5,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 0 RTAs older than 7 days old.',
          history: ['good', 'average', 'good', 'average', 'good', 'average', 'average', 'average'],
          trend: trend(weekLabels(24, 42), [3, 12, 8, 7, 5, 17, 6, 8, 5, 0, 2, 2, 4, 2, 1, 3, 2, 5, 2]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'average',
          current: 1,
          previous: 2,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'average'],
          trend: trend(weekLabels(24, 42), [1, 1, 65, 0, 56, 23, 1, 44, 66, 20, 70, 80, 67, 0, 0, 0, 0, 2, 1]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 3,
          previous: 2,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['average', 'atrisk', 'atrisk', 'atrisk', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(24, 42), [0, 4, 1, 0, 0, 0, 3, 7, 14, 0, 7, 18, 26, 25, 0, 0, 0, 2, 3]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [0, 6, 13, 0, 0, 0, 10, 15, 23, 0, 8, 16, 23, 30, 0, 0, 0, 7, 6],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 3,
          previous: 8,
          target: 0,
          status: 'average',
          history: ['atrisk', 'average', 'average', 'average', 'average', 'average', 'average', 'average'],
          clinics: [
            { clinic: 'Crace', current: 0, previous: 7, status: 'good', history4: ['average', 'average', 'average', 'average'] },
            { clinic: 'Denman', current: 3, previous: 0, status: 'average', history4: ['good', 'average', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 1, status: 'good', history4: ['good', 'good', 'good', 'average'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 5,
          previous: 0,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 2, previous: 0, status: 'average', history4: ['average', 'average', 'average', 'good'] },
            { clinic: 'Denman', current: 3, previous: 0, status: 'average', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'average', 'good', 'good'] },
          ],
        },
      ],

      // No Patient Claiming section in this edition either — same as
      // Reports #43/#44/#45/#46/#47/#48/#49/#50/#51.
      patientClaiming: null,

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 0, status: 'good' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 4, status: 'atrisk' },
        { id: 'healthlink-forms-parked', label: 'Healthlink Forms in Parked', value: 5, status: 'atrisk' },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: 'average',
          current: 9,
          previous: null,
          target: 'Less than 5.',
          trend: trend(weekLabels(24, 42), [9, 1, 8, 2, 2, 10, 2, 20, 1, 4, 1, 0, 5, 7, 0, 0, 25, 5, 9]),
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'average',
          current: 78,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(24, 42), [107, 127, 129, 148, 176, 120, 149, 165, 178, 131, 58, 70, 76, 87, 98, 112, 140, 138, 78]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 29,
          previous: null,
          target: 'Less than 40.',
          trend: trend(weekLabels(24, 42), [20, 21, 29, 21, 18, 11, 18, 23, 24, 11, 8, 14, 19, 23, 33, 30, 21, 21, 29]),
        },
      ],
      hotdocCommentary: 'The trend requires some attention.',
    },

    43: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'good',
          current: 0,
          previous: 2,
          target: '0 claims older than 7 days.',
          description: 'There are 0 claims older than 7 days.',
          history: ['atrisk', 'atrisk', 'atrisk', 'good', 'good', 'average', 'average', 'average'],
          trend: trend(weekLabels(25, 43), [22, 2, 0, 4, 2, 9, 6, 4, 2, 11, 13, 13, 24, 26, 2, 2, 3, 2, 0]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, null, null, null, null, null, null, null, null, null, null, 10, null, 20, 0, null, 1, 2, 0],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'good',
          current: 0,
          previous: 4,
          target: '0.',
          description: null,
          history: ['average', 'average', 'atrisk', 'average', 'good', 'average', 'average', 'average'],
          trend: trend(weekLabels(25, 43), [2, 3, 7, 3, 6, 6, 2, 0, 0, 3, 6, 3, 22, 3, 0, 2, 3, 4, 0]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'good',
          current: 6,
          previous: 6,
          target: 'None over 14 days.',
          description: 'There are 0 Held Billings older than 14 days.',
          history: ['average', 'average', 'average', 'average', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(25, 43), [18, 22, 9, 12, 9, 21, 9, 9, 14, 15, 11, 14, 12, 6, 11, 8, 6, 6, 6]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, null, null, null, null, null, null, null, null, null, null, 7, null, 4, 5, null, 2, 1, 0],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'average',
          current: 2,
          previous: 2,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There is 1 RTA older than 7 days old.',
          history: ['average', 'good', 'average', 'good', 'average', 'average', 'average', 'good'],
          trend: trend(weekLabels(25, 43), [12, 8, 7, 5, 17, 6, 8, 5, 0, 2, 2, 4, 2, 1, 3, 2, 5, 2, 2]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 1,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'average', 'average'],
          trend: trend(weekLabels(25, 43), [1, 65, 0, 56, 23, 1, 44, 66, 20, 70, 80, 67, 0, 0, 0, 0, 2, 1, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 3,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['atrisk', 'atrisk', 'atrisk', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(25, 43), [4, 1, 0, 0, 0, 3, 7, 14, 0, 7, 18, 26, 25, 0, 0, 0, 2, 3, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [6, 13, 0, 0, 0, 10, 15, 23, 0, 8, 16, 23, 30, 0, 0, 0, 7, 6, 0],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 0,
          previous: 3,
          target: 0,
          status: 'good',
          history: ['average', 'average', 'average', 'average', 'average', 'average', 'average', 'average'],
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['average', 'average', 'average', 'good'] },
            { clinic: 'Denman', current: 0, previous: 3, status: 'good', history4: ['average', 'good', 'good', 'average'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'average', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 5,
          previous: 5,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 5, previous: 2, status: 'average', history4: ['average', 'average', 'good', 'average'] },
            { clinic: 'Denman', current: 0, previous: 3, status: 'good', history4: ['good', 'good', 'good', 'average'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['average', 'good', 'good', 'good'] },
          ],
        },
      ],

      // No Patient Claiming section in this edition either — same as
      // Reports #44/#45/#46/#47/#48/#49/#50/#51.
      patientClaiming: null,

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 1, status: 'atrisk' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 3, status: 'atrisk' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 4, status: 'atrisk' },
        { id: 'healthlink-forms-parked', label: 'Healthlink Forms in Parked', value: 5, status: 'atrisk' },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: 'average',
          current: 6,
          previous: null,
          target: 'Less than 5.',
          trend: trend(weekLabels(25, 43), [1, 8, 2, 2, 10, 2, 20, 1, 4, 1, 0, 5, 7, 0, 0, 25, 5, 9, 6]),
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'average',
          current: 79,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(25, 43), [127, 129, 148, 176, 120, 149, 165, 178, 131, 58, 70, 76, 87, 98, 112, 140, 138, 78, 79]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 32,
          previous: null,
          target: 'Less than 40.',
          trend: trend(weekLabels(25, 43), [21, 29, 21, 18, 11, 18, 23, 24, 11, 8, 14, 19, 23, 33, 30, 21, 21, 29, 32]),
        },
      ],
      hotdocCommentary: 'The trend requires some attention.',
    },

    44: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'average',
          current: 4,
          previous: 0,
          target: '0 claims older than 7 days.',
          description: 'There is 1 claim older than 7 days.',
          history: ['atrisk', 'atrisk', 'good', 'good', 'average', 'average', 'average', 'good'],
          trend: trend(weekLabels(26, 44), [2, 0, 4, 2, 9, 6, 4, 2, 11, 13, 13, 24, 26, 2, 2, 3, 2, 0, 4]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, null, null, null, null, null, null, null, null, null, 10, null, 20, 0, null, 1, 2, 0, 1],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 1,
          previous: 0,
          target: '0.',
          description: null,
          history: ['average', 'atrisk', 'average', 'good', 'average', 'average', 'average', 'good'],
          trend: trend(weekLabels(26, 44), [3, 7, 3, 6, 6, 2, 0, 0, 3, 6, 3, 22, 3, 0, 2, 3, 4, 0, 1]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'good',
          current: 3,
          previous: 6,
          target: 'None over 14 days.',
          description: 'There are 0 Held Billings older than 14 days.',
          history: ['average', 'average', 'average', 'average', 'average', 'average', 'average', 'good'],
          trend: trend(weekLabels(26, 44), [22, 9, 12, 9, 21, 9, 9, 14, 15, 11, 14, 12, 6, 11, 8, 6, 6, 6, 3]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, null, null, null, null, null, null, null, null, null, 7, null, 4, 5, null, 2, 1, 0, 0],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 1,
          previous: 2,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 0 RTAs older than 7 days old.',
          history: ['good', 'average', 'good', 'average', 'average', 'average', 'good', 'average'],
          trend: trend(weekLabels(26, 44), [8, 7, 5, 17, 6, 8, 5, 0, 2, 2, 4, 2, 1, 3, 2, 5, 2, 2, 1]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'average', 'average', 'good'],
          trend: trend(weekLabels(26, 44), [65, 0, 56, 23, 1, 44, 66, 20, 70, 80, 67, 0, 0, 0, 0, 2, 1, 0, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['atrisk', 'atrisk', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(26, 44), [1, 0, 0, 0, 3, 7, 14, 0, 7, 18, 26, 25, 0, 0, 0, 2, 3, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [13, 0, 0, 0, 10, 15, 23, 0, 8, 16, 23, 30, 0, 0, 0, 7, 6, 0, 0],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 0,
          previous: 0,
          target: 0,
          status: 'good',
          history: ['average', 'average', 'average', 'average', 'average', 'average', 'average', 'good'],
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['average', 'average', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'average', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'average', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 2,
          previous: 5,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 2, previous: 5, status: 'average', history4: ['average', 'good', 'average', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'average', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
      ],

      // No Patient Claiming section in this edition either — same as
      // Reports #45/#46/#47/#48/#49/#50/#51.
      patientClaiming: null,

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 0, status: 'good' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 9, status: 'atrisk' },
        { id: 'healthlink-forms-parked', label: 'Healthlink Forms in Parked', value: 5, status: 'atrisk' },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: 'average',
          current: 6,
          previous: null,
          target: 'Less than 5.',
          trend: trend(weekLabels(26, 44), [8, 2, 2, 10, 2, 20, 1, 4, 1, 0, 5, 7, 0, 0, 25, 5, 9, 6, 6]),
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'atrisk',
          current: 111,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(26, 44), [129, 148, 176, 120, 149, 165, 178, 131, 58, 70, 76, 87, 98, 112, 140, 138, 78, 79, 111]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 0,
          previous: null,
          target: 'Less than 40.',
          trend: trend(weekLabels(26, 44), [29, 21, 18, 11, 18, 23, 24, 11, 8, 14, 19, 23, 33, 30, 21, 21, 29, 32, 0]),
        },
      ],
      hotdocCommentary: 'The trend requires some attention.',
    },

    45: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'good',
          current: 0,
          previous: 4,
          target: '0 claims older than 7 days.',
          description: 'There are 0 claims older than 7 days.',
          history: ['atrisk', 'good', 'good', 'average', 'average', 'average', 'good', 'average'],
          trend: trend(weekLabels(27, 45), [0, 4, 2, 9, 6, 4, 2, 11, 13, 13, 24, 26, 2, 2, 3, 2, 0, 4, 0]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, null, null, null, null, null, null, null, null, 10, null, 20, 0, null, 1, 2, 0, 1, 0],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 1,
          previous: 1,
          target: '0.',
          description: null,
          history: ['atrisk', 'average', 'good', 'average', 'average', 'average', 'good', 'average'],
          trend: trend(weekLabels(27, 45), [7, 3, 6, 6, 2, 0, 0, 3, 6, 3, 22, 3, 0, 2, 3, 4, 0, 1, 1]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'good',
          current: 5,
          previous: 3,
          target: 'None over 14 days.',
          description: 'There are 0 aged Held Billing over 14 days old.',
          history: ['average', 'average', 'average', 'average', 'average', 'average', 'good', 'good'],
          trend: trend(weekLabels(27, 45), [9, 12, 9, 21, 9, 9, 14, 15, 11, 14, 12, 6, 11, 8, 6, 6, 6, 3, 5]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, null, null, null, null, null, null, null, null, 7, null, 4, 5, null, 2, 1, 0, 0, 0],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 0,
          previous: 1,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 0 RTAs older than 7 days old.',
          history: ['average', 'good', 'average', 'average', 'average', 'good', 'average', 'good'],
          trend: trend(weekLabels(27, 45), [7, 5, 17, 6, 8, 5, 0, 2, 2, 4, 2, 1, 3, 2, 5, 2, 2, 1, 0]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'average', 'average', 'good', 'good'],
          trend: trend(weekLabels(27, 45), [0, 56, 23, 1, 44, 66, 20, 70, 80, 67, 0, 0, 0, 0, 2, 1, 0, 0, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['atrisk', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(27, 45), [0, 0, 0, 3, 7, 14, 0, 7, 18, 26, 25, 0, 0, 0, 2, 3, 0, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [0, 0, 0, 10, 15, 23, 0, 8, 16, 23, 30, 0, 0, 0, 7, 6, 0, 0, 0],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 0,
          previous: 0,
          target: 0,
          status: 'good',
          history: ['average', 'average', 'average', 'average', 'average', 'average', 'good', 'good'],
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['average', 'good', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'average', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['average', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 0,
          previous: 2,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 0, previous: 2, status: 'good', history4: ['good', 'average', 'average', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'average', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
      ],

      // Unlike every other loaded report, this edition still shows a
      // live "Healthlink Forms in Parked" value (5) on its own "At a
      // Glance" tile — it's Report #46 where this tile is first shown
      // dropped, not this one.
      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 0, status: 'good' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 0, status: 'good' },
        { id: 'healthlink-forms-parked', label: 'Healthlink Forms in Parked', value: 5, status: 'atrisk' },
      ],

      // No Patient Claiming section in this edition either — same as
      // Reports #46/#47/#48/#49/#50/#51.
      patientClaiming: null,

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: 'good',
          current: 1,
          previous: null,
          target: 'Less than 5.',
          trend: trend(weekLabels(27, 45), [2, 2, 10, 2, 20, 1, 4, 1, 0, 5, 7, 0, 0, 25, 5, 9, 6, 6, 1]),
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'atrisk',
          current: 113,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(27, 45), [148, 176, 120, 149, 165, 178, 131, 58, 70, 76, 87, 98, 112, 140, 138, 78, 79, 111, 113]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 1,
          previous: null,
          target: 'Less than 40.',
          trend: trend(weekLabels(27, 45), [21, 18, 11, 18, 23, 24, 11, 8, 14, 19, 23, 33, 30, 21, 21, 29, 32, 0, 1]),
        },
      ],
      hotdocCommentary: 'The trend requires some attention.',
    },

    46: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'good',
          current: 2,
          previous: 0,
          target: '0 claims older than 7 days.',
          description: null,
          history: ['good', 'good', 'average', 'average', 'average', 'good', 'average', 'good'],
          trend: trend(weekLabels(28, 46), [4, 2, 9, 6, 4, 2, 11, 13, 13, 24, 26, 2, 2, 3, 2, 0, 4, 0, 2]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, null, null, null, null, null, null, null, 10, null, 20, 0, null, 1, 2, 0, 1, 0, null],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'good',
          current: 0,
          previous: 1,
          target: '0.',
          description: null,
          history: ['average', 'good', 'average', 'average', 'average', 'good', 'average', 'average'],
          trend: trend(weekLabels(28, 46), [3, 6, 6, 2, 0, 0, 3, 6, 3, 22, 3, 0, 2, 3, 4, 0, 1, 1, 0]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'good',
          current: 3,
          previous: 5,
          target: 'None over 14 days.',
          description: null,
          history: ['average', 'average', 'average', 'average', 'average', 'good', 'good', 'good'],
          trend: trend(weekLabels(28, 46), [12, 9, 21, 9, 9, 14, 15, 11, 14, 12, 6, 11, 8, 6, 6, 6, 3, 5, 3]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, null, null, null, null, null, null, null, 7, null, 4, 5, null, 2, 1, 0, 0, 0, null],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: null,
          history: ['good', 'average', 'average', 'average', 'good', 'average', 'good', 'good'],
          trend: trend(weekLabels(28, 46), [5, 17, 6, 8, 5, 0, 2, 2, 4, 2, 1, 3, 2, 5, 2, 2, 1, 0, 0]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['good', 'good', 'good', 'average', 'average', 'good', 'good', 'good'],
          // The source chart also plots a second "Age of oldest report"
          // series alongside this one on the same colour-cycling-legend
          // layout as Report #36's own Unallocated Reports chart — not
          // carried into this trend (no other loaded report tracks that
          // second series for this tracker either).
          trend: trend(weekLabels(28, 46), [56, 23, 1, 44, 66, 20, 70, 80, 67, 0, 0, 0, 0, 2, 1, 0, 0, 0, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(28, 46), [0, 0, 3, 7, 14, 0, 7, 18, 26, 25, 0, 0, 0, 2, 3, 0, 0, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [0, 0, 10, 15, 23, 0, 8, 16, 23, 30, 0, 0, 0, 7, 6, 0, 0, 0, 0],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 0,
          previous: 0,
          target: 0,
          status: 'good',
          history: ['average', 'average', 'average', 'average', 'average', 'good', 'good', 'good'],
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['average', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 0,
          previous: 0,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 0, previous: 2, status: 'good', history4: ['average', 'average', 'average', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['average', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
      ],

      // No Patient Claiming section in this edition either — same as
      // Reports #47/#48/#49/#50/#51.
      patientClaiming: null,

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 0, status: 'good' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 0, status: 'good' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #46 and every report since.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: 'atrisk',
          current: 28,
          previous: null,
          target: 'Less than 5.',
          trend: trend(weekLabels(28, 46), [2, 10, 2, 20, 1, 4, 1, 0, 5, 7, 0, 0, 25, 5, 9, 6, 6, 1, 28]),
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'atrisk',
          current: 107,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(28, 46), [176, 120, 149, 165, 178, 131, 58, 70, 76, 87, 98, 112, 140, 138, 78, 79, 111, 113, 107]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 3,
          previous: null,
          target: 'Less than 40.',
          // This report's own "Unresolved" trend chart is one week
          // stale in the source itself — it plots Report #27 through
          // #45 rather than #28 through #46 (there's even a duplicate,
          // identically-stale copy of the same chart on its own page,
          // mislabelled with the "Keeping an eye…" header used
          // elsewhere in this deck for the Document Audit and Staff
          // screenshots). Transcribed as printed rather than appending a
          // guessed value for Report #46 itself.
          trend: trend(weekLabels(27, 45), [21, 18, 11, 18, 23, 24, 11, 8, 14, 19, 23, 33, 30, 21, 21, 29, 32, 0, 1]),
        },
      ],
      hotdocCommentary: 'The trend requires some attention.',
    },

    47: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'average',
          current: 3,
          previous: 2,
          target: '0 claims older than 7 days.',
          description: 'There are 2 claims older than 7 days.',
          history: ['good', 'average', 'average', 'average', 'good', 'average', 'good', 'good'],
          trend: trend(weekLabels(29, 47), [2, 9, 6, 4, 2, 11, 13, 13, 24, 26, 2, 2, 3, 2, 0, 4, 0, 2, 3]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, null, null, null, null, null, null, 10, null, 20, 0, null, 1, 2, 0, 1, 0, null, 2],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'good',
          current: 0,
          previous: 0,
          target: '0.',
          description: null,
          history: ['good', 'average', 'average', 'average', 'good', 'average', 'average', 'good'],
          trend: trend(weekLabels(29, 47), [6, 6, 2, 0, 0, 3, 6, 3, 22, 3, 0, 2, 3, 4, 0, 1, 1, 0, 0]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 6,
          previous: 3,
          target: 'None over 14 days.',
          description: 'There are 2 held billings older than 14 days.',
          history: ['average', 'average', 'average', 'average', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(29, 47), [9, 21, 9, 9, 14, 15, 11, 14, 12, 6, 11, 8, 6, 6, 6, 3, 5, 3, 6]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, null, null, null, null, null, null, 7, null, 4, 5, null, 2, 1, 0, 0, 0, null, 2],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 1,
          previous: 0,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: null,
          history: ['average', 'average', 'average', 'good', 'average', 'good', 'good', 'good'],
          trend: trend(weekLabels(29, 47), [17, 6, 8, 5, 0, 2, 2, 4, 2, 1, 3, 2, 5, 2, 2, 1, 0, 0, 1]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['good', 'good', 'average', 'average', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(29, 47), [23, 1, 44, 66, 20, 70, 80, 67, 0, 0, 0, 0, 2, 1, 0, 0, 0, 0, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(29, 47), [0, 3, 7, 14, 0, 7, 18, 26, 25, 0, 0, 0, 2, 3, 0, 0, 0, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [0, 10, 15, 23, 0, 8, 16, 23, 30, 0, 0, 0, 7, 6, 0, 0, 0, 0, 0],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 2,
          previous: 0,
          target: 0,
          status: 'average',
          history: ['average', 'average', 'average', 'average', 'good', 'good', 'good', 'good'],
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 2, previous: 0, status: 'average', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 0,
          previous: 0,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 0, previous: 2, status: 'good', history4: ['average', 'average', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
      ],

      // No Patient Claiming section in this edition either — same as
      // Reports #48/#49/#50/#51.
      patientClaiming: null,

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 0, status: 'good' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 6, status: 'atrisk' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #47 and every report since.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: 'good',
          current: 4,
          previous: null,
          target: 'Less than 5.',
          trend: trend(weekLabels(29, 47), [10, 2, 20, 1, 4, 1, 0, 5, 7, 0, 0, 25, 5, 9, 6, 6, 1, 28, 4]),
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'average',
          current: 79,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(29, 47), [120, 149, 165, 178, 131, 58, 70, 76, 87, 98, 112, 140, 138, 78, 79, 111, 113, 107, 79]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 4,
          previous: null,
          target: 'Less than 40.',
          trend: trend(weekLabels(29, 47), [11, 18, 23, 24, 11, 8, 14, 19, 23, 33, 30, 21, 21, 29, 32, 0, 1, 3, 4]),
        },
      ],
      hotdocCommentary: 'The trend requires some attention.',
    },

    48: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'average',
          current: 11,
          previous: 3,
          target: '0 claims older than 7 days.',
          description: 'There are 2 claims older than 7 days.',
          history: ['average', 'average', 'average', 'good', 'average', 'good', 'good', 'average'],
          trend: trend(weekLabels(30, 48), [9, 6, 4, 2, 11, 13, 13, 24, 26, 2, 2, 3, 2, 0, 4, 0, 2, 3, 11]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, null, null, null, null, null, 10, null, 20, 0, null, 1, 2, 0, 1, 0, null, 2, 2],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'good',
          current: 0,
          previous: 0,
          target: '0.',
          description: null,
          history: ['average', 'average', 'average', 'good', 'average', 'average', 'good', 'good'],
          trend: trend(weekLabels(30, 48), [6, 2, 0, 0, 3, 6, 3, 22, 3, 0, 2, 3, 4, 0, 1, 1, 0, 0, 0]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 6,
          previous: 6,
          target: 'None over 14 days.',
          description: 'There is 1 held billing older than 14 days.',
          history: ['average', 'average', 'average', 'good', 'good', 'good', 'good', 'average'],
          trend: trend(weekLabels(30, 48), [21, 9, 9, 14, 15, 11, 14, 12, 6, 11, 8, 6, 6, 6, 3, 5, 3, 6, 6]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, null, null, null, null, null, 7, null, 4, 5, null, 2, 1, 0, 0, 0, null, 2, 1],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 0,
          previous: 1,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: null,
          history: ['average', 'average', 'good', 'average', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(30, 48), [6, 8, 5, 0, 2, 2, 4, 2, 1, 3, 2, 5, 2, 2, 1, 0, 0, 1, 0]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 1,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['good', 'average', 'average', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(30, 48), [1, 44, 66, 20, 70, 80, 67, 0, 0, 0, 0, 2, 1, 0, 0, 0, 0, 0, 1]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(30, 48), [3, 7, 14, 0, 7, 18, 26, 25, 0, 0, 0, 2, 3, 0, 0, 0, 0, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [10, 15, 23, 0, 8, 16, 23, 30, 0, 0, 0, 7, 6, 0, 0, 0, 0, 0, 0],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 0,
          previous: 2,
          target: 0,
          status: 'good',
          history: ['average', 'average', 'average', 'good', 'good', 'good', 'good', 'average'],
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 2, status: 'good', history4: ['good', 'good', 'good', 'average'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 2,
          previous: 0,
          target: 0,
          // Report #49's own card also reads "2 (was 0)" — the same
          // wording repeated a week later rather than picking up this
          // report's own current of 2 as its "was" figure. Left as printed
          // on both reports rather than reconciled.
          clinics: [
            { clinic: 'Crace', current: 2, previous: 0, status: 'average', history4: ['average', 'good', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
      ],

      // No Patient Claiming section in this edition either — same as
      // Reports #49/#50/#51.
      patientClaiming: null,

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 1, status: 'atrisk' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 2, status: 'atrisk' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #48 and every report since.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: 'average',
          current: 12,
          previous: null,
          target: 'Less than 5.',
          trend: trend(weekLabels(30, 48), [2, 20, 1, 4, 1, 0, 5, 7, 0, 0, 25, 5, 9, 6, 6, 1, 28, 4, 12]),
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'average',
          current: 86,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(30, 48), [149, 165, 178, 131, 58, 70, 76, 87, 98, 112, 140, 138, 78, 79, 111, 113, 107, 79, 86]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 2,
          previous: null,
          target: 'Less than 40.',
          trend: trend(weekLabels(30, 48), [18, 23, 24, 11, 8, 14, 19, 23, 33, 30, 21, 21, 29, 32, 0, 1, 3, 4, 2]),
        },
      ],
      hotdocCommentary: 'The trend requires some attention.',
    },

    49: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'atrisk',
          current: 17,
          previous: 11,
          target: '0 claims older than 7 days.',
          description: 'There are 11 claims older than 7 days.',
          history: ['average', 'average', 'good', 'average', 'good', 'good', 'average', 'average'],
          trend: trend(weekLabels(31, 49), [6, 4, 2, 11, 13, 13, 24, 26, 2, 2, 3, 2, 0, 4, 0, 2, 3, 11, 17]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, null, null, null, null, 10, null, 20, 0, null, 1, 2, 0, 1, 0, null, 2, 2, 11],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 1,
          previous: 0,
          target: '0.',
          description: 'There is 1 appointment.',
          history: ['average', 'average', 'good', 'average', 'average', 'good', 'good', 'good'],
          trend: trend(weekLabels(31, 49), [2, 0, 0, 3, 6, 3, 22, 3, 0, 2, 3, 4, 0, 1, 1, 0, 0, 0, 1]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'good',
          current: 8,
          previous: 6,
          target: 'None over 14 days.',
          description: null,
          history: ['average', 'average', 'good', 'good', 'good', 'good', 'average', 'average'],
          trend: trend(weekLabels(31, 49), [9, 9, 14, 15, 11, 14, 12, 6, 11, 8, 6, 6, 6, 3, 5, 3, 6, 6, 8]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, null, null, null, null, 7, null, 4, 5, null, 2, 1, 0, 0, 0, null, 2, 1, null],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'average',
          current: 1,
          previous: 0,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There is 1 RTA older than 7 days.',
          history: ['average', 'good', 'average', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(31, 49), [8, 5, 0, 2, 2, 4, 2, 1, 3, 2, 5, 2, 2, 1, 0, 0, 1, 0, 1]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 1,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['average', 'average', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(31, 49), [44, 66, 20, 70, 80, 67, 0, 0, 0, 0, 2, 1, 0, 0, 0, 0, 0, 1, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(31, 49), [7, 14, 0, 7, 18, 26, 25, 0, 0, 0, 2, 3, 0, 0, 0, 0, 0, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [15, 23, 0, 8, 16, 23, 30, 0, 0, 0, 7, 6, 0, 0, 0, 0, 0, 0, 0],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 1,
          previous: 0,
          target: 0,
          status: 'average',
          history: ['average', 'average', 'good', 'good', 'good', 'good', 'average', 'good'],
          clinics: [
            { clinic: 'Crace', current: 1, previous: 0, status: 'average', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'average', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 2,
          previous: 0,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 2, previous: 0, status: 'average', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
      ],

      // No Patient Claiming section in this edition either — same as
      // Reports #50/#51.
      patientClaiming: null,

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 1, status: 'atrisk' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 2, status: 'atrisk' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #49 and every report since.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: 'good',
          current: 0,
          previous: null,
          target: 'Less than 5.',
          trend: trend(weekLabels(31, 49), [20, 1, 4, 1, 0, 5, 7, 0, 0, 25, 5, 9, 6, 6, 1, 28, 4, 12, 0]),
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'atrisk',
          current: 101,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(31, 49), [165, 178, 131, 58, 70, 76, 87, 98, 112, 140, 138, 78, 79, 111, 113, 107, 79, 86, 101]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 4,
          previous: null,
          target: 'Less than 40.',
          trend: trend(weekLabels(31, 49), [23, 24, 11, 8, 14, 19, 23, 33, 30, 21, 21, 29, 32, 0, 1, 3, 4, 2, 4]),
        },
      ],
      hotdocCommentary: 'The trend requires some attention.',
    },

    50: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'average',
          current: 6,
          previous: 17,
          target: '0 claims older than 7 days.',
          description: 'There are 5 claims older than 7 days.',
          history: ['average', 'good', 'average', 'good', 'good', 'average', 'average', 'atrisk'],
          trend: trend(weekLabels(32, 50), [4, 2, 11, 13, 13, 24, 26, 2, 2, 3, 2, 0, 4, 0, 2, 3, 11, 17, 6]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, null, null, null, 10, null, 20, 0, null, 1, 2, 0, 1, 0, null, 2, 2, 11, 5],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 4,
          previous: 1,
          target: '0.',
          description: 'There are 4 uncompleted appointments.',
          history: ['average', 'good', 'average', 'average', 'good', 'good', 'good', 'average'],
          trend: trend(weekLabels(32, 50), [0, 0, 3, 6, 3, 22, 3, 0, 2, 3, 4, 0, 1, 1, 0, 0, 0, 1, 4]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 7,
          previous: 8,
          target: 'None over 14 days.',
          description: 'There is 1 held billing over 14 days.',
          history: ['average', 'good', 'good', 'good', 'good', 'average', 'average', 'good'],
          trend: trend(weekLabels(32, 50), [9, 14, 15, 11, 14, 12, 6, 11, 8, 6, 6, 6, 3, 5, 3, 6, 6, 8, 7]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, null, null, null, 7, null, 4, 5, null, 2, 1, 0, 0, 0, null, 2, 1, null, 1],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 2,
          previous: 1,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: null,
          history: ['good', 'average', 'good', 'good', 'good', 'good', 'good', 'average'],
          trend: trend(weekLabels(32, 50), [5, 0, 2, 2, 4, 2, 1, 3, 2, 5, 2, 2, 1, 0, 0, 1, 0, 1, 2]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['average', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(32, 50), [66, 20, 70, 80, 67, 0, 0, 0, 0, 2, 1, 0, 0, 0, 0, 0, 1, 0, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(32, 50), [14, 0, 7, 18, 26, 25, 0, 0, 0, 2, 3, 0, 0, 0, 0, 0, 0, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [23, 0, 8, 16, 23, 30, 0, 0, 0, 7, 6, 0, 0, 0, 0, 0, 0, 0, 0],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 0,
          previous: 1,
          target: 0,
          status: 'good',
          history: ['average', 'good', 'good', 'good', 'good', 'average', 'good', 'average'],
          clinics: [
            { clinic: 'Crace', current: 0, previous: 1, status: 'good', history4: ['good', 'good', 'good', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'average', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 3,
          previous: 2,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 3, previous: 2, status: 'average', history4: ['good', 'good', 'good', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
      ],

      // No Patient Claiming section in this edition either — same as
      // Report #51 (see that report's note).
      patientClaiming: null,

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 1, status: 'atrisk' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 1, status: 'atrisk' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 3, status: 'atrisk' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #50 and every report since.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: 'good',
          current: 3,
          previous: null,
          target: 'Less than 5.',
          trend: trend(weekLabels(32, 50), [1, 4, 1, 0, 5, 7, 0, 0, 25, 5, 9, 6, 6, 1, 28, 4, 12, 0, 3]),
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'atrisk',
          current: 121,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(32, 50), [178, 131, 58, 70, 76, 87, 98, 112, 140, 138, 78, 79, 111, 113, 107, 79, 86, 101, 121]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 14,
          previous: null,
          target: 'Less than 40.',
          trend: trend(weekLabels(32, 50), [24, 11, 8, 14, 19, 23, 33, 30, 21, 21, 29, 32, 0, 1, 3, 4, 2, 4, 14]),
        },
      ],
      hotdocCommentary: 'The trend requires some attention.',
    },

    51: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'average',
          current: 8,
          previous: 6,
          target: '0 claims older than 7 days.',
          description: 'There are 5 claims older than 7 days.',
          history: ['good', 'average', 'good', 'good', 'average', 'average', 'atrisk', 'average'],
          trend: trend(weekLabels(33, 51), [2, 11, 13, 13, 24, 26, 2, 2, 3, 2, 0, 4, 0, 2, 3, 11, 17, 6, 8]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, null, null, 10, null, 20, 0, null, 1, 2, 0, 1, 0, null, 2, 2, 11, 5, 5],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'good',
          current: 0,
          previous: 4,
          target: '0.',
          description: 'There are 0 uncompleted appointments.',
          history: ['good', 'average', 'average', 'good', 'good', 'good', 'average', 'average'],
          trend: trend(weekLabels(33, 51), [0, 3, 6, 3, 22, 3, 0, 2, 3, 4, 0, 1, 1, 0, 0, 0, 1, 4, 0]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 5,
          previous: 7,
          target: 'None over 14 days.',
          description: 'There is 1 held billing over 14 days.',
          history: ['good', 'good', 'good', 'good', 'average', 'average', 'good', 'average'],
          trend: trend(weekLabels(33, 51), [14, 15, 11, 14, 12, 6, 11, 8, 6, 6, 6, 3, 5, 3, 6, 6, 8, 7, 5]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, null, null, 7, null, 4, 5, null, 2, 1, 0, 0, 0, null, 2, 1, null, 1, 1],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'average',
          current: 7,
          previous: 2,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 2 RTAs older than 7 days.',
          history: ['average', 'good', 'good', 'good', 'good', 'good', 'average', 'good'],
          trend: trend(weekLabels(33, 51), [0, 2, 2, 4, 2, 1, 3, 2, 5, 2, 2, 1, 0, 0, 1, 0, 1, 2, 7]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(33, 51), [20, 70, 80, 67, 0, 0, 0, 0, 2, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(33, 51), [0, 7, 18, 26, 25, 0, 0, 0, 2, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [0, 8, 16, 23, 30, 0, 0, 0, 7, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 2,
          previous: 0,
          target: 0,
          status: 'average',
          history: ['good', 'good', 'good', 'good', 'average', 'good', 'average', 'good'],
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'average', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 2, previous: 0, status: 'average', history4: ['average', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 4,
          previous: 3,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 4, previous: 3, status: 'average', history4: ['good', 'good', 'average', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
      ],

      // No Patient Claiming section anywhere in this edition — not even
      // the table (unlike Report #53, which drops only the trend charts).
      // The existing "not present before Report #37" note on other
      // reports' entries turns out to be incomplete: this report is
      // #51, well after #37, and still has none. Left unresolved pending
      // more reports in the #38-#50 range to see the real pattern.
      patientClaiming: null,

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 0, status: 'good' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 3, status: 'atrisk' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #51 and every report since.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: 'good',
          current: 4,
          previous: null,
          target: 'Less than 5.',
          trend: trend(weekLabels(33, 51), [4, 1, 0, 5, 7, 0, 0, 25, 5, 9, 6, 6, 1, 28, 4, 12, 0, 3, 4]),
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'atrisk',
          current: 125,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(33, 51), [131, 58, 70, 76, 87, 98, 112, 140, 138, 78, 79, 111, 113, 107, 79, 86, 101, 121, 125]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 20,
          previous: null,
          target: 'Less than 40.',
          trend: trend(weekLabels(33, 51), [11, 8, 14, 19, 23, 33, 30, 21, 21, 29, 32, 0, 1, 3, 4, 2, 4, 14, 20]),
        },
      ],
      hotdocCommentary: 'The trend requires some attention.',
    },

    52: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'average',
          current: 6,
          previous: 6,
          target: '0 claims older than 7 days.',
          description: 'There are 3 claims older than 7 days.',
          history: ['average', 'good', 'good', 'average', 'average', 'atrisk', 'average', 'average'],
          trend: trend(weekLabels(34, 52), [11, 13, 13, 24, 26, 2, 2, 3, 2, 0, 4, 0, 2, 3, 11, 17, 6, 8, 6]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, null, 10, null, 20, 0, null, 1, 2, 0, 1, 0, null, 2, 2, 11, 5, 5, 3],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'good',
          current: 0,
          previous: 0,
          target: '0.',
          description: 'There are 0 uncompleted appointments.',
          history: ['average', 'average', 'good', 'good', 'good', 'average', 'average', 'good'],
          trend: trend(weekLabels(34, 52), [3, 6, 3, 22, 3, 0, 2, 3, 4, 0, 1, 1, 0, 0, 0, 1, 4, 0, 0]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'good',
          current: 3,
          previous: 5,
          target: 'None over 14 days.',
          description: 'There are 0 held billings over 14 days.',
          history: ['good', 'good', 'good', 'average', 'average', 'good', 'average', 'average'],
          trend: trend(weekLabels(34, 52), [15, 11, 14, 12, 6, 11, 8, 6, 6, 6, 3, 5, 3, 6, 6, 8, 7, 5, 3]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, null, 7, null, 4, 5, null, 2, 1, 0, 0, 0, null, 2, 1, null, 1, 1, 0],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 6,
          previous: 7,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 0 RTAs older than 7 days.',
          history: ['good', 'good', 'good', 'good', 'good', 'average', 'good', 'average'],
          trend: trend(weekLabels(34, 52), [2, 2, 4, 2, 1, 3, 2, 5, 2, 2, 1, 0, 0, 1, 0, 1, 2, 7, 6]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(34, 52), [70, 80, 67, 0, 0, 0, 0, 2, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(34, 52), [7, 18, 26, 25, 0, 0, 0, 2, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [8, 16, 23, 30, 0, 0, 0, 7, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 1,
          previous: 2,
          target: 0,
          status: 'average',
          history: ['good', 'good', 'good', 'average', 'good', 'average', 'good', 'average'],
          clinics: [
            { clinic: 'Crace', current: 1, previous: 0, status: 'average', history4: ['good', 'average', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 2, status: 'good', history4: ['good', 'good', 'good', 'average'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 4,
          previous: 4,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 4, previous: 4, status: 'average', history4: ['good', 'average', 'average', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
      ],

      patientClaiming: {
        label: 'Patient Claiming',
        subtitle: 'Patients who have not received their rebates since 25th August 2025',
        current: 114,
        currentAmount: 10666.60,
        note: null,
        clinics: [
          { clinic: 'Crace', patients: 16, amount: 2196.10 },
          { clinic: 'Crace4Kids', patients: 40, amount: 3046.30 },
          { clinic: 'Denman', patients: 47, amount: 4203.20 },
          { clinic: 'Lyneham', patients: 11, amount: 1221.00 },
        ],
      },

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 1, status: 'atrisk' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 3, status: 'atrisk' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #52 and every report since.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: 'atrisk',
          current: 11,
          previous: null,
          target: 'Less than 5.',
          trend: trend(weekLabels(34, 52), [1, 0, 5, 7, 0, 0, 25, 5, 9, 6, 6, 1, 28, 4, 12, 0, 3, 4, 11]),
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'atrisk',
          current: 145,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(34, 52), [58, 70, 76, 87, 98, 112, 140, 138, 78, 79, 111, 113, 107, 79, 86, 101, 121, 125, 145]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 21,
          previous: null,
          target: 'Less than 40.',
          trend: trend(weekLabels(34, 52), [8, 14, 19, 23, 33, 30, 21, 21, 29, 32, 0, 1, 3, 4, 2, 4, 14, 20, 21]),
        },
      ],
      hotdocCommentary: 'The trend requires some attention.',
    },

    53: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'average',
          current: 8,
          previous: 6,
          target: '0 claims older than 7 days.',
          description: 'There is 1 claim older than 7 days.',
          history: ['good', 'good', 'average', 'average', 'atrisk', 'average', 'average', 'average'],
          trend: trend(weekLabels(35, 53), [13, 13, 24, 26, 2, 2, 3, 2, 0, 4, 0, 2, 3, 11, 17, 6, 8, 6, 8]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, 10, null, 20, 0, null, 1, 2, 0, 1, 0, null, 2, 2, 11, 5, 5, 3, 1],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 1,
          previous: 0,
          target: '0.',
          description: 'There is 1 uncompleted appointment.',
          history: ['average', 'good', 'good', 'good', 'average', 'average', 'good', 'good'],
          trend: trend(weekLabels(35, 53), [6, 3, 22, 3, 0, 2, 3, 4, 0, 1, 1, 0, 0, 0, 1, 4, 0, 0, 1]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 4,
          previous: 3,
          target: 'None over 14 days.',
          description: 'There is 1 held billing over 14 days.',
          history: ['good', 'good', 'average', 'average', 'good', 'average', 'average', 'good'],
          trend: trend(weekLabels(35, 53), [11, 14, 12, 6, 11, 8, 6, 6, 6, 3, 5, 3, 6, 6, 8, 7, 5, 3, 4]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, 7, null, 4, 5, null, 2, 1, 0, 0, 0, null, 2, 1, null, 1, 1, 0, 1],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'average',
          current: 4,
          previous: 6,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 2 RTAs older than 7 days.',
          history: ['good', 'good', 'good', 'good', 'average', 'good', 'average', 'good'],
          trend: trend(weekLabels(35, 53), [2, 4, 2, 1, 3, 2, 5, 2, 2, 1, 0, 0, 1, 0, 1, 2, 7, 6, 4]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(35, 53), [80, 67, 0, 0, 0, 0, 2, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(35, 53), [18, 26, 25, 0, 0, 0, 2, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [16, 23, 30, 0, 0, 0, 7, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 0,
          previous: 1,
          target: 0,
          status: 'good',
          history: ['good', 'good', 'average', 'good', 'average', 'good', 'average', 'average'],
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['average', 'good', 'good', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['average', 'good', 'good', 'average'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 0,
          previous: 4,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 0, previous: 4, status: 'good', history4: ['average', 'average', 'average', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
      ],

      patientClaiming: {
        label: 'Patient Claiming',
        subtitle: 'Patients who have not received their rebates since 25th August 2025',
        current: 114,
        currentAmount: 10788.10,
        // This report's own headline total ($10,788.10) doesn't sum from
        // its own table below ($10,666.60) — printed as-is on both sides
        // rather than picking one to "correct" the other. It's also
        // missing the "last 4 reports" trend charts every other loaded
        // report's Patient Claiming section has — `trend4` is left out
        // entirely rather than guessed at (renderFollowup() treats it as
        // optional, see js/app.js).
        note: null,
        clinics: [
          { clinic: 'Crace', patients: 16, amount: 2196.10 },
          { clinic: 'Crace4Kids', patients: 40, amount: 3046.30 },
          { clinic: 'Denman', patients: 46, amount: 4203.20 },
          { clinic: 'Lyneham', patients: 12, amount: 1221.00 },
        ],
      },

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 11, status: 'atrisk' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 4, status: 'atrisk' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #53 and every report since.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: 'atrisk',
          current: 24,
          previous: null,
          target: 'Less than 5.',
          trend: trend(weekLabels(35, 53), [0, 5, 7, 0, 0, 25, 5, 9, 6, 6, 1, 28, 4, 12, 0, 3, 4, 11, 24]),
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'atrisk',
          current: 123,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(35, 53), [70, 76, 87, 98, 112, 140, 138, 78, 79, 111, 113, 107, 79, 86, 101, 121, 125, 145, 123]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 3,
          previous: null,
          target: 'Less than 40.',
          trend: trend(weekLabels(35, 53), [14, 19, 23, 33, 30, 21, 21, 29, 32, 0, 1, 3, 4, 2, 4, 14, 20, 21, 3]),
        },
      ],
      hotdocCommentary: 'The trend requires some attention.',
    },

    54: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'average',
          current: 13,
          previous: 8,
          target: '0 claims older than 7 days.',
          description: 'There are 7 claim older than 7 days.',
          history: ['good', 'average', 'average', 'atrisk', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(36, 54), [13, 24, 26, 2, 2, 3, 2, 0, 4, 0, 2, 3, 11, 17, 6, 8, 6, 8, 13]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [10, null, 20, 0, null, 1, 2, 0, 1, 0, null, 2, 2, 11, 5, 5, 3, 1, 7],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 2,
          previous: 1,
          target: '0.',
          description: 'There are 2 uncompleted appointments.',
          history: ['good', 'good', 'good', 'average', 'average', 'good', 'good', 'average'],
          trend: trend(weekLabels(36, 54), [3, 22, 3, 0, 2, 3, 4, 0, 1, 1, 0, 0, 0, 1, 4, 0, 0, 1, 2]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 6,
          previous: 4,
          target: 'None over 14 days.',
          description: 'There is 1 held billing over 14 days.',
          history: ['good', 'average', 'average', 'good', 'average', 'average', 'good', 'average'],
          trend: trend(weekLabels(36, 54), [14, 12, 6, 11, 8, 6, 6, 6, 3, 5, 3, 6, 6, 8, 7, 5, 3, 4, 6]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [7, null, 4, 5, null, 2, 1, 0, 0, 0, null, 2, 1, null, 1, 1, 0, 1, 1],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 2,
          previous: 4,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 0 RTAs older than 7 days.',
          history: ['good', 'good', 'good', 'average', 'good', 'average', 'good', 'average'],
          trend: trend(weekLabels(36, 54), [4, 2, 1, 3, 2, 5, 2, 2, 1, 0, 0, 1, 0, 1, 2, 7, 6, 4, 2]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          // The source chart re-plots this same window every week with a
          // per-report colour-cycling legend rather than a left-to-right
          // gradient — still readable by matching each bar's colour back
          // to its legend swatch, just slower than the other trend charts.
          trend: trend(weekLabels(36, 54), [67, 0, 0, 0, 0, 2, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(36, 54), [26, 25, 0, 0, 0, 2, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [23, 30, 0, 0, 0, 7, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 0,
          previous: 0,
          target: 0,
          status: 'good',
          history: ['good', 'average', 'good', 'average', 'good', 'average', 'average', 'good'],
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'average', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'average', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 0,
          previous: 0,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['average', 'average', 'average', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
      ],

      patientClaiming: {
        label: 'Patient Claiming',
        subtitle: 'Patients who have not received their rebates since 25th August 2025',
        current: 118,
        currentAmount: 11122.90,
        note: null,
        clinics: [
          { clinic: 'Crace', patients: 17, amount: 2283.20 },
          { clinic: 'Crace4Kids', patients: 42, amount: 3254.90 },
          { clinic: 'Denman', patients: 47, amount: 4203.20 },
          { clinic: 'Lyneham', patients: 12, amount: 1381.60 },
        ],
        trend4: {
          labels: ['R52 (25 Aug)', 'R53 (1 Sep)', 'R54 (8 Sep)'],
          patients: [114, 114, 118],
          amounts: [10666.60, 10740.10, 11122.90],
        },
      },

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 0, status: 'good' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 5, status: 'atrisk' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #54 and every report since.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: null,
          current: null,
          target: 'Less than 5.',
          olderReportOnly: true,
          note: 'Tracked with its own traffic light and trend chart through Report #53 (current position 24); by Report #54 it still appears in the raw HotDoc widget (18) but no longer has a dedicated tracker card.',
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'atrisk',
          current: 83,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(36, 54), [76, 87, 98, 112, 140, 138, 78, 79, 111, 113, 107, 79, 86, 101, 121, 125, 145, 123, 83]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 13,
          previous: null,
          target: 'Less than 40.',
          trend: trend(weekLabels(36, 54), [19, 23, 33, 30, 21, 21, 29, 32, 0, 1, 3, 4, 2, 4, 14, 20, 21, 3, 13]),
        },
      ],
      hotdocCommentary: 'The trend requires some attention.',
    },

    55: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'average',
          current: 2,
          previous: 13,
          target: '0 claims older than 7 days.',
          description: 'There is 1 claim older than 7 days.',
          history: ['average', 'average', 'atrisk', 'average', 'average', 'average', 'average', 'average'],
          trend: trend(LABELS_37_55, [24, 26, 2, 2, 3, 2, 0, 4, 0, 2, 3, 11, 17, 6, 8, 6, 8, 13, 2]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, 20, 0, null, 1, 2, 0, 1, 0, null, 2, 2, 11, 5, 5, 3, 1, 7, 1],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'good',
          current: 0,
          previous: 2,
          target: '0.',
          description: 'There are 0 uncompleted appointments.',
          history: ['good', 'good', 'average', 'average', 'good', 'good', 'average', 'average'],
          trend: trend(LABELS_37_55, [22, 3, 0, 2, 3, 4, 0, 1, 1, 0, 0, 0, 1, 4, 0, 0, 1, 2, 0]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 6,
          previous: 4,
          target: 'None over 14 days.',
          description: 'There are 3 held billings over 14 days.',
          history: ['average', 'average', 'good', 'average', 'average', 'good', 'average', 'average'],
          trend: trend(LABELS_37_55, [12, 6, 11, 8, 6, 6, 6, 3, 5, 3, 6, 6, 8, 7, 5, 3, 4, 6, 5]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, 4, 5, null, 2, 1, 0, 0, 0, null, 2, 1, null, 1, 1, 0, 1, 1, 3],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 0,
          previous: 2,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 0 RTAs older than 7 days.',
          history: ['good', 'good', 'average', 'good', 'average', 'good', 'average', 'good'],
          trend: trend(LABELS_37_55, [2, 1, 3, 2, 5, 2, 2, 1, 0, 0, 1, 0, 1, 2, 7, 6, 4, 2, 0]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          // Corrected against Report #54's own re-plot of this window: the
          // value 1 (really Report #48's) had been entered two slots too
          // late, at Report #53/#54 instead of #48 — see the file header.
          trend: trend(LABELS_37_55, [0, 0, 0, 0, 2, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(LABELS_37_55, [25, 0, 0, 0, 2, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [30, 0, 0, 0, 7, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 0,
          previous: 0,
          target: 0,
          // The folder's own overall traffic light and weekly history, as
          // printed on its own summary card — a genuinely separate figure
          // from the per-clinic breakdown below, not derivable from it
          // (different week count, and not just "worst of the 3 clinics").
          status: 'good',
          history: ['average', 'good', 'average', 'good', 'average', 'average', 'good', 'good'],
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['good', 'average', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['average', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 1,
          previous: 0,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 1, previous: 0, status: 'average', history4: ['average', 'average', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
      ],

      patientClaiming: {
        label: 'Patient Claiming',
        subtitle: 'Patients who have not received their rebates since 25th August 2025',
        current: 121,
        currentAmount: 11415.65,
        note: null,
        clinics: [
          { clinic: 'Crace', patients: 18, amount: 2328.25 },
          { clinic: 'Crace4Kids', patients: 44, amount: 3502.60 },
          { clinic: 'Denman', patients: 47, amount: 4203.20 },
          { clinic: 'Lyneham', patients: 12, amount: 1381.60 },
        ],
        trend4: {
          labels: ['R52 (25 Aug)', 'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)'],
          patients: [114, 114, 118, 121],
          amounts: [10666.60, 10740.10, 11122.90, 11415.65],
        },
      },

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 0, status: 'good' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 1, status: 'atrisk' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 8, status: 'atrisk' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #55.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: null,
          current: null,
          target: 'Less than 5.',
          olderReportOnly: true,
          note: 'Tracked with its own traffic light and trend chart through Report #53 (current position 24); by Report #55 it still appears in the raw HotDoc widget (3) but no longer has a dedicated tracker card.',
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'atrisk',
          current: 88,
          previous: null,
          target: 'Less than 50.',
          trend: trend(LABELS_37_55, [87, 98, 112, 140, 138, 78, 79, 111, 113, 107, 79, 86, 101, 121, 125, 145, 123, 83, 88]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 8,
          previous: null,
          target: 'Less than 40.',
          trend: trend(LABELS_37_55, [23, 33, 30, 21, 21, 29, 32, 0, 1, 3, 4, 2, 4, 14, 20, 21, 3, 13, 8]),
        },
      ],
      hotdocCommentary: 'The trend requires some attention.',
    },

    56: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'good',
          current: 2,
          previous: 2,
          target: '0 claims older than 7 days.',
          // The headline slide on this report reads "= 0 (was 2)" — that's
          // the narrower "claims older than 7 days" figure this tracker
          // targets, not the raw total the trend chart plots (flat at 2
          // both this week and last). Same split as every earlier report:
          // current/previous mirror the chart, the narrower number is only
          // ever carried in this description text.
          description: 'There are 0 claims older than 7 days.',
          history: ['average', 'atrisk', 'average', 'average', 'average', 'average', 'average', 'average'],
          trend: trend(LABELS_38_56, [26, 2, 2, 3, 2, 0, 4, 0, 2, 3, 11, 17, 6, 8, 6, 8, 13, 2, 2]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [20, 0, null, 1, 2, 0, 1, 0, null, 2, 2, 11, 5, 5, 3, 1, 7, 1, 0],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'good',
          current: 0,
          previous: 0,
          target: '0.',
          description: 'There are 0 uncompleted appointments.',
          history: ['good', 'average', 'average', 'good', 'good', 'average', 'average', 'good'],
          trend: trend(LABELS_38_56, [3, 0, 2, 3, 4, 0, 1, 1, 0, 0, 0, 1, 4, 0, 0, 1, 2, 0, 0]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'good',
          current: 4,
          previous: 5,
          target: 'None over 14 days.',
          description: 'There are 0 held billings over 14 days.',
          history: ['average', 'good', 'average', 'average', 'good', 'average', 'average', 'average'],
          trend: trend(LABELS_38_56, [6, 11, 8, 6, 6, 6, 3, 5, 3, 6, 6, 8, 7, 5, 3, 4, 6, 5, 4]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [4, 5, null, 2, 1, 0, 0, 0, null, 2, 1, null, 1, 1, 0, 1, 1, 3, 0],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 3,
          previous: 0,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 0 RTAs older than 7 days.',
          history: ['good', 'average', 'good', 'average', 'good', 'average', 'good', 'good'],
          trend: trend(LABELS_38_56, [1, 3, 2, 5, 2, 2, 1, 0, 0, 1, 0, 1, 2, 7, 6, 4, 2, 0, 3]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          // Corrected the same way as Report #55's own entry above (see
          // that tracker's comment) — the 1 belongs at Report #48, not
          // #53/#54.
          trend: trend(LABELS_38_56, [0, 0, 0, 2, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(LABELS_38_56, [0, 0, 0, 2, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [0, 0, 0, 7, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 0,
          previous: 0,
          target: 0,
          status: 'good',
          history: ['good', 'average', 'good', 'average', 'average', 'good', 'good', 'good'],
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['average', 'good', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 0,
          previous: 0,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 0, previous: 1, status: 'good', history4: ['average', 'good', 'good', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
      ],

      patientClaiming: {
        label: 'Patient Claiming',
        subtitle: 'Patients who have not received their rebates since 25th August 2025',
        current: 121,
        currentAmount: 11415.65,
        note: null,
        clinics: [
          { clinic: 'Crace', patients: 18, amount: 2328.25 },
          { clinic: 'Crace4Kids', patients: 44, amount: 3502.60 },
          { clinic: 'Denman', patients: 47, amount: 4203.20 },
          { clinic: 'Lyneham', patients: 12, amount: 1381.60 },
        ],
        trend4: {
          labels: ['R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)', 'R56 (22 Sep)'],
          patients: [114, 118, 121, 121],
          amounts: [10740.10, 11122.90, 11415.65, 11415.65],
        },
      },

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 2, status: 'atrisk' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 6, status: 'atrisk' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #55 and still absent in Report #56.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: null,
          current: null,
          target: 'Less than 5.',
          olderReportOnly: true,
          note: 'Tracked with its own traffic light and trend chart through Report #53 (current position 24); by Report #55 it still appears in the raw HotDoc widget (3), by Report #56 (2), and by Report #57 (4) too — still no dedicated tracker card.',
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'good',
          current: 30,
          previous: null,
          target: 'Less than 50.',
          trend: trend(LABELS_38_56, [98, 112, 140, 138, 78, 79, 111, 113, 107, 79, 86, 101, 121, 125, 145, 123, 83, 88, 30]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 8,
          previous: null,
          target: 'Less than 40.',
          trend: trend(LABELS_38_56, [33, 30, 21, 21, 29, 32, 0, 1, 3, 4, 2, 4, 14, 20, 21, 3, 13, 8, 8]),
        },
      ],
      hotdocCommentary: 'The trend has improved! Congratulations!',
    },

    57: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'average',
          current: 7,
          previous: 2,
          target: '0 claims older than 7 days.',
          description: 'There is 1 claim older than 7 days.',
          history: ['atrisk', 'average', 'average', 'average', 'average', 'average', 'average', 'good'],
          trend: trend(weekLabels(39, 57), [2, 2, 3, 2, 0, 4, 0, 2, 3, 11, 17, 6, 8, 6, 8, 13, 2, 2, 7]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [0, null, 1, 2, 0, 1, 0, null, 2, 2, 11, 5, 5, 3, 1, 7, 1, 0, 1],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'good',
          current: 0,
          previous: 0,
          target: '0.',
          description: 'There are 0 uncompleted appointments.',
          history: ['average', 'average', 'good', 'good', 'average', 'average', 'good', 'good'],
          trend: trend(weekLabels(39, 57), [0, 2, 3, 4, 0, 1, 1, 0, 0, 0, 1, 4, 0, 0, 1, 2, 0, 0, 0]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'good',
          current: 4,
          previous: 4,
          target: 'None over 14 days.',
          description: 'There are 0 held billings over 14 days.',
          history: ['good', 'average', 'average', 'good', 'average', 'average', 'average', 'good'],
          trend: trend(weekLabels(39, 57), [11, 8, 6, 6, 6, 3, 5, 3, 6, 6, 8, 7, 5, 3, 4, 6, 5, 4, 4]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [5, null, 2, 1, 0, 0, 0, null, 2, 1, null, 1, 1, 0, 1, 1, 3, 0, 0],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 1,
          previous: 3,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 0 RTAs older than 7 days.',
          history: ['average', 'good', 'average', 'good', 'average', 'good', 'good', 'good'],
          trend: trend(weekLabels(39, 57), [3, 2, 5, 2, 2, 1, 0, 0, 1, 0, 1, 2, 7, 6, 4, 2, 0, 3, 1]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(39, 57), [0, 0, 2, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(39, 57), [0, 0, 2, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [0, 0, 7, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 0,
          previous: 0,
          target: 0,
          status: 'good',
          history: ['average', 'good', 'average', 'average', 'good', 'good', 'good', 'good'],
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 0,
          previous: 0,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'average', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
      ],

      patientClaiming: {
        label: 'Patient Claiming',
        subtitle: 'Patients who have not received their rebates since 25th August 2025',
        current: 97,
        currentAmount: 9737.25,
        note: null,
        clinics: [
          { clinic: 'Crace', patients: 14, amount: 1897.60 },
          { clinic: 'Crace4Kids', patients: 38, amount: 3155.40 },
          { clinic: 'Denman', patients: 33, amount: 3302.65 },
          { clinic: 'Lyneham', patients: 12, amount: 1381.60 },
        ],
        trend4: {
          labels: ['R54 (8 Sep)', 'R55 (16 Sep)', 'R56 (22 Sep)', 'R57 (29 Sep)'],
          patients: [118, 121, 121, 97],
          amounts: [11122.90, 11415.65, 11415.65, 9737.25],
        },
      },

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 2, status: 'atrisk' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 4, status: 'atrisk' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #55 and still absent in Report #56 and Report #57.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: null,
          current: null,
          target: 'Less than 5.',
          olderReportOnly: true,
          note: 'Tracked with its own traffic light and trend chart through Report #53 (current position 24); by Report #55 it still appears in the raw HotDoc widget (3), by Report #56 (2), and by Report #57 (4) too — still no dedicated tracker card.',
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'good',
          current: 47,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(39, 57), [112, 140, 138, 78, 79, 111, 113, 107, 79, 86, 101, 121, 125, 145, 123, 83, 88, 30, 47]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 20,
          previous: null,
          target: 'Less than 40.',
          trend: trend(weekLabels(39, 57), [30, 21, 21, 29, 32, 0, 1, 3, 4, 2, 4, 14, 20, 21, 3, 13, 8, 8, 20]),
        },
      ],
      hotdocCommentary: 'The trend has improved! Congratulations!',
    },

    58: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'atrisk',
          current: 18,
          previous: 7,
          target: '0 claims older than 7 days.',
          description: 'There are 14 claims older than 7 days.',
          history: ['average', 'average', 'average', 'average', 'average', 'average', 'good', 'atrisk'],
          trend: trend(weekLabels(40, 58), [2, 3, 2, 0, 4, 0, 2, 3, 11, 17, 6, 8, 6, 8, 13, 2, 2, 7, 18]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, 1, 2, 0, 1, 0, null, 2, 2, 11, 5, 5, 3, 1, 7, 1, 0, 1, 14],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'good',
          current: 0,
          previous: 0,
          target: '0.',
          description: 'There are 0 uncompleted appointments.',
          history: ['average', 'good', 'good', 'average', 'average', 'good', 'good', 'good'],
          trend: trend(weekLabels(40, 58), [2, 3, 4, 0, 1, 1, 0, 0, 0, 1, 4, 0, 0, 1, 2, 0, 0, 0, 0]),
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'good',
          current: 9,
          previous: 4,
          target: 'None over 14 days.',
          description: 'There are 0 held billings over 14 days.',
          history: ['average', 'average', 'good', 'average', 'average', 'average', 'good', 'good'],
          trend: trend(weekLabels(40, 58), [8, 6, 6, 6, 3, 5, 3, 6, 6, 8, 7, 5, 3, 4, 6, 5, 4, 4, 9]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, 2, 1, 0, 0, 0, null, 2, 1, null, 1, 1, 0, 1, 1, 3, 0, 0, 0],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'average',
          current: 3,
          previous: 1,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There is 1 RTA older than 7 days.',
          history: ['good', 'average', 'good', 'average', 'good', 'good', 'good', 'average'],
          trend: trend(weekLabels(40, 58), [2, 5, 2, 2, 1, 0, 0, 1, 0, 1, 2, 7, 6, 4, 2, 0, 3, 1, 3]),
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(40, 58), [0, 2, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(40, 58), [0, 2, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [0, 7, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 6,
          previous: 0,
          target: 0,
          status: 'average',
          history: ['good', 'average', 'average', 'good', 'good', 'good', 'good', 'average'],
          clinics: [
            { clinic: 'Crace', current: 6, previous: 0, status: 'average', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 3,
          previous: 0,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 2, previous: 0, status: 'average', history4: ['good', 'average', 'good', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 1, previous: 0, status: 'average', history4: ['good', 'good', 'good', 'average'] },
          ],
        },
      ],

      patientClaiming: {
        label: 'Patient Claiming',
        subtitle: 'Patients who have not received their rebates since 25th August 2025',
        current: 99,
        currentAmount: 9984.95,
        note: null,
        clinics: [
          { clinic: 'Crace', patients: 15, amount: 2058.20 },
          { clinic: 'Crace4Kids', patients: 38, amount: 3155.40 },
          { clinic: 'Denman', patients: 34, amount: 3389.75 },
          { clinic: 'Lyneham', patients: 12, amount: 1381.60 },
        ],
        trend4: {
          labels: ['R55 (16 Sep)', 'R56 (22 Sep)', 'R57 (29 Sep)', 'R58 (7 Oct)'],
          patients: [121, 121, 97, 99],
          amounts: [11415.65, 11415.65, 9737.25, 9984.95],
        },
      },

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 1, status: 'atrisk' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 4, status: 'atrisk' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #55 and still absent in Reports #56, #57 and #58.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: null,
          current: null,
          target: 'Less than 5.',
          olderReportOnly: true,
          note: 'Tracked with its own traffic light and trend chart through Report #53 (current position 24); by Report #55 it still appears in the raw HotDoc widget (3), by Report #56 (2), Report #57 (4) and Report #58 too — still no dedicated tracker card.',
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'average',
          current: 54,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(40, 58), [140, 138, 78, 79, 111, 113, 107, 79, 86, 101, 121, 125, 145, 123, 83, 88, 30, 47, 54]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 27,
          previous: null,
          target: 'Less than 40.',
          trend: trend(weekLabels(40, 58), [21, 21, 29, 32, 0, 1, 3, 4, 2, 4, 14, 20, 21, 3, 13, 8, 8, 20, 27]),
        },
      ],
      hotdocCommentary: 'The trend has needs attention!',
    },

    59: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'atrisk',
          current: 20,
          previous: 18,
          target: '0 claims older than 7 days.',
          description: 'There are 15 claims older than 7 days.',
          history: ['average', 'average', 'average', 'average', 'average', 'good', 'atrisk', 'atrisk'],
          trend: trend(weekLabels(41, 59), [3, 2, 0, 4, 0, 2, 3, 11, 17, 6, 8, 6, 8, 13, 2, 2, 7, 18, 20]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [1, 2, 0, 1, 0, null, 2, 2, 11, 5, 5, 3, 1, 7, 1, 0, 1, 14, 15],
            mode: 'overdueCount',
          },
          // Real claim-level data from Best Practice's own online-claiming
          // screen, transcribed from this report's own "Screenshot from
          // BP" slide (Kenny feedback, Category 2026-11 — retrofitting
          // #59/#60 the same way as #61/#62). All 20 boxed rows are within
          // this report's own tracking period (ends 9th Oct) — none to
          // split into the out-of-period table. Overdue count checks out:
          // 15 of 20 rows are more than 7 days old from this report's real
          // snapshot (14th Oct), matching "15 claims older than 7 days."
          // exactly. No Garema entry in this week's export at all.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's claims (Best Practice online claiming)",
            columns: [
              { label: 'Date' }, { label: 'Claim ID' }, { label: 'Correlation ID' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Type' },
              { label: 'Vouchers', num: true }, { label: 'Services', num: true }, { label: 'Amount claimed', num: true },
              { label: 'Paid (this claim)', num: true }, { label: 'Paid (total)', num: true }, { label: 'Adjustment', num: true }, { label: 'Refund', num: true },
              { label: 'Amount owing', num: true }, { label: 'Status' },
            ],
            rows: [
              ['21/09/2026', 'L6880@', 'BPS0573634c820c8292c4b17', 'Dr Janine Kelly', 'Crace', 'Medicare', 2, 4, '$219.00', '$109.50', '$109.50', '$0.00', '$0.00', '$109.50', 'Received'],
              ['22/09/2026', 'W5040@', 'BPS057366bb881eb8f0a4490', 'Dr William Fong', 'Crace', 'Medicare', 8, 16, '$424.05', '$314.55', '$314.55', '$0.00', '$0.00', '$109.50', 'Received'],
              ['22/09/2026', 'W5352@', 'BPS0573611a046406b3247d8', 'Dr Sheahan Ranasinghe', 'Crace4Kids', 'Medicare', 5, 10, '$434.35', '$266.25', '$266.25', '$0.00', '$0.00', '$168.10', 'Received'],
              ['23/09/2026', 'H5965@', 'BPS05736e306c1eef9da42ea', 'Dr William Fong', 'Crace', 'Medicare', 15, 30, '$740.25', '$572.15', '$572.15', '$0.00', '$0.00', '$168.10', 'Received'],
              ['24/09/2026', 'P4773@', 'BPS05736f4664d5495764a1f', 'Dr Reiham Ibrahim', 'Crace4Kids', 'Medicare', 2, 4, '$134.90', '$67.45', '$67.45', '$0.00', '$0.00', '$67.45', 'Received'],
              ['28/09/2026', 'N8253@', 'BPS05736d8ee74f230a44251', 'Dr Raymond Liu', 'Lyneham', 'Medicare', 2, 4, '$144.65', '$0.00', '$0.00', '$0.00', '$0.00', '$144.65', 'Received'],
              ['28/09/2026', 'P0359@', 'BPS057364ec6125c849e4bfe', 'Dr Lisa Bron', 'Crace4Kids', 'Medicare', 1, 2, '$168.10', '$0.00', '$0.00', '$0.00', '$0.00', '$168.10', 'Received'],
              ['28/09/2026', 'P0581@', 'BPS05736ecd2b1d6c9f74e99', 'Dr William Fong', 'Crace', 'Medicare', 10, 20, '$398.70', '$370.65', '$370.65', '$0.00', '$0.00', '$28.05', 'Received'],
              ['29/09/2026', 'Y5758@', 'BPS057364ec7f814c33548d2', 'Dr Janine Kelly', 'Crace', 'Medicare', 2, 4, '$219.00', '$109.50', '$109.50', '$0.00', '$0.00', '$109.50', 'Received'],
              ['29/09/2026', 'Z4618@', 'BPS0573641f7460e2754460', 'Dr Raymond Liu', 'Crace4Kids', 'Medicare', 7, 16, '$967.80', '$799.70', '$799.70', '$0.00', '$0.00', '$168.10', 'Received'],
              ['30/09/2026', 'K8148@', 'BPS057367e5a512af40f4533', 'Dr Roslyn Mackenzie', 'Crace4Kids', 'Medicare', 2, 4, '$176.95', '$67.45', '$67.45', '$0.00', '$0.00', '$109.50', 'Received'],
              ['01/10/2026', 'U0029@', 'BPS05736870885f179cc4b6e', 'Dr Sandeep Pratap', 'Crace', 'Medicare', 3, 6, '$205.00', '$95.50', '$95.50', '$0.00', '$0.00', '$109.50', 'Received'],
              ['01/10/2026', 'V1121@', 'BPS05736623876abec764eb1', 'Dr Tom Wigglesworth', 'Crace4Kids', 'Medicare', 2, 6, '$665.45', '$497.35', '$497.35', '$0.00', '$0.00', '$168.10', 'Received'],
              ['02/10/2026', 'E1235@', 'BPS0573cf9ac3f1d4144d7b', 'Dr Roslyn Mackenzie', 'Crace4Kids', 'Medicare', 1, 2, '$109.50', '$0.00', '$0.00', '$0.00', '$0.00', '$109.50', 'Received'],
              ['06/10/2026', 'Y5678@', 'BPS057364baee63a9ac54fb8', 'Dr Tom Wigglesworth', 'Crace4Kids', 'Medicare', 5, 10, '$739.85', '$571.75', '$571.75', '$0.00', '$0.00', '$168.10', 'Received'],
              ['07/10/2026', 'K7644@', 'BPS057364f1b9d5ebd3144d6', 'Dr William Fong', 'Crace', 'DVA', 1, 2, '$78.20', '$0.00', '$0.00', '$0.00', '$0.00', '$78.20', 'Received'],
              ['08/10/2026', 'S3991@', 'BPS057360c05773b7d2e4a28', 'Dr Raymond Liu', 'Lyneham', 'Medicare', 6, 12, '$347.75', '$179.65', '$179.65', '$0.00', '$0.00', '$168.10', 'Received'],
              ['08/10/2026', 'U6467@', 'BPS05736bebc364c024a4c4f', 'Dr Tom Wigglesworth', 'Crace4Kids', 'Medicare', 4, 10, '$699.70', '$632.25', '$632.25', '$0.00', '$0.00', '$67.45', 'Received'],
              ['09/10/2026', 'O7183@', 'BPS05736e569333e6a124e36', 'Dr Elliott Missen', 'Denman', 'DVA', 1, 3, '$717.85', '$193.50', '$193.50', '$0.00', '$0.00', '$524.35', 'Received'],
              ['09/10/2026', 'C4290@', 'BPS057361e4358e4d2974939', 'Dr Janine Kelly', 'Crace', 'Medicare', 3, 8, '$674.30', '$506.20', '$506.20', '$0.00', '$0.00', '$168.10', 'Received'],
            ],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'good',
          current: 0,
          previous: 0,
          target: '0.',
          description: 'There are 0 uncompleted appointments.',
          history: ['good', 'good', 'average', 'average', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(41, 59), [3, 4, 0, 1, 1, 0, 0, 0, 1, 4, 0, 0, 1, 2, 0, 0, 0, 0, 0]),
          // This report's own "Screenshot from BP" slide shows a genuinely
          // empty Uncompleted Appointments list, matching current:0 — not
          // a tracker we lack data for, the real screen just has nothing
          // on it this week.
          rawDataTable: {
            overdueRule: { always: true },
            caption: "This week's uncompleted appointments (Best Practice)",
            columns: [
              { label: 'Patient' }, { label: 'Doctor' }, { label: 'Location' }, { label: 'Appointment date' },
              { label: 'Appointment time' }, { label: 'Type' }, { label: 'Status' }, { label: 'Notes' },
            ],
            rows: [],
          },
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 11,
          previous: 9,
          target: 'None over 14 days.',
          description: 'There are 3 held billings over 14 days.',
          history: ['average', 'good', 'average', 'average', 'average', 'good', 'good', 'average'],
          trend: trend(weekLabels(41, 59), [6, 6, 6, 3, 5, 3, 6, 6, 8, 7, 5, 3, 4, 6, 5, 4, 4, 9, 11]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [2, 1, 0, 0, 0, null, 2, 1, null, 1, 1, 0, 1, 1, 3, 0, 0, 0, 3],
            mode: 'overdueCount',
          },
          // Real per-patient data from Best Practice's own "Held accounts"
          // screen — unlike #61/#62, this week's slide has only the one
          // table, no second Garema-only table at all, so no Location
          // column is transcribed here (nothing to tell apart this week,
          // not the same as the "YourGP" case where a column exists but
          // can't distinguish practices). Overdue count checks out: 3 of
          // 11 rows are more than 14 days old from the real snapshot
          // (14th Oct), matching "3 held billings over 14 days." exactly.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 14 },
            caption: "This week's held accounts (Best Practice)",
            columns: [
              { label: 'Date' }, { label: 'Invoice No' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Total', num: true },
            ],
            rows: [
              ['25/09/2026', '1614075', '', 'Dr Reiham Ibrahim', '$312.90'],
              ['29/09/2026', '1615366', '', 'Dr Julie Beuth', '$1.00'],
              ['29/09/2026', '1615395', '', 'Dr Raymond Liu', '$117.00'],
              ['30/09/2026', '1615661', '', 'Dr William Fong', '$213.00'],
              ['01/10/2026', '1616228', '', 'Dr Raymond Liu', '$1.00'],
              ['07/10/2026', '1617595', '', 'Dr Tom Wigglesworth', '$707.75'],
              ['08/10/2026', '1618186', '', 'Dr Reiham Ibrahim', '$540.00'],
              ['08/10/2026', '1618362', '', 'Dr Chi So', '$1.00'],
              ['08/10/2026', '1618549', '', 'Dr Samuel Primrose', '$1.00'],
              ['08/10/2026', '1618660', '', 'Dr Tom Wigglesworth', '$253.20'],
              ['08/10/2026', '1618663', '', 'Dr Samuel Primrose', '$1.00'],
            ],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'average',
          current: 4,
          previous: 3,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 3 RTAs older than 7 days.',
          history: ['average', 'good', 'average', 'good', 'good', 'good', 'average', 'average'],
          trend: trend(weekLabels(41, 59), [5, 2, 2, 1, 0, 0, 1, 0, 1, 2, 7, 6, 4, 2, 0, 3, 1, 3, 4]),
          // Real per-patient data from Best Practice's own "Follow up
          // inbox" screen — this week's export has a native Location
          // column (Case 1), and its own "Date checked" column reproduces
          // the real printed "3 RTAs older than 7 days" exactly, using
          // this report's real snapshot (14th Oct) and the inclusive
          // "7 days or more" rule. [patient]'s row (13/10) is on
          // the same screenshot but not boxed — left out, same convention
          // as every other tracker's not-boxed rows.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date checked', thresholdDays: 7, inclusive: true },
            caption: "This week's Reception to Advise (Best Practice)",
            columns: [
              { label: 'Attempts', num: true }, { label: 'Date checked' }, { label: 'Patient' }, { label: 'Phone' }, { label: 'Report name' },
              { label: 'Date performed' }, { label: 'Comment' }, { label: 'Complete' }, { label: 'Checked by' }, { label: 'Location' }, { label: 'Addressed to' },
            ],
            rows: [
              [1, '23/09/2026', '', '', '', '23/09/2026', '', 'Yes', 'Dr S. Ranasinghe', 'Crace4Kids', 'Dr S. Ranasin…'],
              [4, '02/10/2026', '', '', '', '01/10/2026', '', 'Yes', 'Dr L. Bron', 'Crace4Kids', 'Dr L. Bron'],
              [1, '06/10/2026', '', '', '', '06/10/2026', '', 'Yes', 'Dr T. Wigglesworth', 'Crace4Kids', 'Dr T. Wigglesw…'],
              [1, '12/10/2026', '', '', '', '09/10/2026', '', 'No', 'Dr R. Mackenzie', 'Crace4Kids', 'Dr R. Macken…'],
            ],
          },
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(41, 59), [2, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(41, 59), [2, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [7, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            mode: 'maxAge',
          },
          // This report's own "Screenshot from BP" slide shows only the
          // general eReferral Followup queue, no second Garema-style table
          // and nothing boxed — genuinely zero counted this week, matching
          // current:0.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's eReferrals over 7 days",
            columns: [
              { label: 'Date' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Messaging Provider' },
              { label: 'Status' }, { label: 'Details' },
            ],
            rows: [],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 0,
          previous: 6,
          target: 0,
          status: 'good',
          history: ['average', 'average', 'good', 'good', 'good', 'good', 'average', 'good'],
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 1,
          previous: 3,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 0, previous: 2, status: 'good', history4: ['average', 'good', 'average', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 1, previous: 1, status: 'average', history4: ['good', 'good', 'average', 'average'] },
          ],
        },
      ],

      patientClaiming: {
        label: 'Patient Claiming',
        subtitle: 'Patients who have not received their rebates since 25th August 2025',
        current: 102,
        currentAmount: 10246.25,
        note: 'The per-clinic breakdown printed this week (15 + 38 + 34 + 12 = 99) does not sum to the headline total of 102 — a discrepancy in the source report itself, transcribed as printed.',
        clinics: [
          { clinic: 'Crace', patients: 15, amount: 2058.20 },
          { clinic: 'Crace4Kids', patients: 38, amount: 3155.40 },
          { clinic: 'Denman', patients: 34, amount: 3389.75 },
          { clinic: 'Lyneham', patients: 12, amount: 1381.60 },
        ],
        trend4: {
          labels: ['R56 (22 Sep)', 'R57 (29 Sep)', 'R58 (7 Oct)', 'R59 (14 Oct)'],
          patients: [121, 97, 99, 102],
          amounts: [11415.65, 9737.25, 9984.95, 10246.25],
        },
      },

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 0, status: 'good' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 1, status: 'atrisk' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 4, status: 'atrisk' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #55 and still absent in Reports #56 through #59.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: null,
          current: null,
          target: 'Less than 5.',
          olderReportOnly: true,
          note: 'Tracked with its own traffic light and trend chart through Report #53 (current position 24); by Report #55 it still appears in the raw HotDoc widget (3), by Report #56 (2), Report #57 (4), Report #58 and Report #59 (1) too — still no dedicated tracker card.',
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'good',
          current: 43,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(41, 59), [138, 78, 79, 111, 113, 107, 79, 86, 101, 121, 125, 145, 123, 83, 88, 30, 47, 54, 43]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 14,
          previous: null,
          target: 'Less than 40.',
          trend: trend(weekLabels(41, 59), [21, 29, 32, 0, 1, 3, 4, 2, 4, 14, 20, 21, 3, 13, 8, 8, 20, 27, 14]),
        },
      ],
      hotdocCommentary: 'The trend has improved! Good job!',
    },

    60: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'atrisk',
          current: 25,
          previous: 20,
          target: '0 claims older than 7 days.',
          description: 'There are 16 claims older than 7 days.',
          history: ['average', 'average', 'average', 'average', 'good', 'atrisk', 'atrisk', 'atrisk'],
          trend: trend(weekLabels(42, 60), [2, 0, 4, 0, 2, 3, 11, 17, 6, 8, 6, 8, 13, 2, 2, 7, 18, 20, 25]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [2, 0, 1, 0, null, 2, 2, 11, 5, 5, 3, 1, 7, 1, 0, 1, 14, 15, 16],
            mode: 'overdueCount',
          },
          // Real per-claim data from Best Practice's own "Online claiming"
          // screen — native Location column again this week (Case 1). 16
          // of 25 rows are more than 7 days old from the real snapshot
          // (20th Oct), matching "16 claims older than 7 days." exactly.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's Medicare claims (Best Practice)",
            columns: [
              { label: 'Date' }, { label: 'Claim ID' }, { label: 'Correlation ID' }, { label: 'Provider' }, { label: 'Location' },
              { label: 'Type' }, { label: 'Vouchers', num: true }, { label: 'Services', num: true }, { label: 'Amount claimed', num: true },
              { label: 'Paid (this claim)', num: true }, { label: 'Paid (total)', num: true }, { label: 'Adjustment', num: true },
              { label: 'Refund', num: true }, { label: 'Amount owing', num: true }, { label: 'Status' },
            ],
            rows: [
              ['21/09/2026', 'L6880@', 'BPS0573634c820c8292c4b17', 'Dr Janine Kelly', 'Crace', 'Medicare', 2, 4, '$219.00', '$109.50', '$109.50', '$0.00', '$0.00', '$109.50', 'Received'],
              ['22/09/2026', 'W5040@', 'BPS057366bb881eb8f0a4490', 'Dr William Fong', 'Crace', 'Medicare', 8, 16, '$424.05', '$314.55', '$314.55', '$0.00', '$0.00', '$109.50', 'Received'],
              ['23/09/2026', 'H5965@', 'BPS05736e306c1eef9da42ea', 'Dr William Fong', 'Crace', 'Medicare', 15, 30, '$740.25', '$572.15', '$572.15', '$0.00', '$0.00', '$168.10', 'Received'],
              ['28/09/2026', 'P0359@', 'BPS057364ec6125c849e4bfe', 'Dr Lisa Bron', 'Crace4Kids', 'Medicare', 1, 2, '$168.10', '$0.00', '$0.00', '$0.00', '$0.00', '$168.10', 'Received'],
              ['29/09/2026', 'Y5758@', 'BPS057364ec7f814c33548d2', 'Dr Janine Kelly', 'Crace', 'Medicare', 2, 4, '$219.00', '$109.50', '$109.50', '$0.00', '$0.00', '$109.50', 'Received'],
              ['29/09/2026', 'Z4618@', 'BPS05736641f7460e2754460', 'Dr Raymond Liu', 'Crace4Kids', 'Medicare', 7, 16, '$967.80', '$799.70', '$799.70', '$0.00', '$0.00', '$168.10', 'Received'],
              ['30/09/2026', 'K8148@', 'BPS057367e5a512af40f4533', 'Dr Roslyn Mackenzie', 'Crace4Kids', 'Medicare', 2, 4, '$176.95', '$67.45', '$67.45', '$0.00', '$0.00', '$109.50', 'Received'],
              ['01/10/2026', 'U0029@', 'BPS05736870885f179cc4b6e', 'Dr Sandeep Pratap', 'Crace', 'Medicare', 3, 6, '$205.00', '$95.50', '$95.50', '$0.00', '$0.00', '$109.50', 'Received'],
              ['01/10/2026', 'V1121@', 'BPS057366239876abec764eb1', 'Dr Tom Wigglesworth', 'Crace4Kids', 'Medicare', 2, 6, '$665.45', '$497.35', '$497.35', '$0.00', '$0.00', '$168.10', 'Received'],
              ['02/10/2026', 'E1235@', 'BPS05736cf9ac3f1d4144d7b', 'Dr Roslyn Mackenzie', 'Crace4Kids', 'Medicare', 1, 2, '$109.50', '$0.00', '$0.00', '$0.00', '$0.00', '$109.50', 'Received'],
              ['06/10/2026', 'Y5678@', 'BPS057364baee63a9ac54fb8', 'Dr Tom Wigglesworth', 'Crace4Kids', 'Medicare', 5, 10, '$739.85', '$571.75', '$571.75', '$0.00', '$0.00', '$168.10', 'Received'],
              ['07/10/2026', 'K7644@', 'BPS057364f1b9d5ebd3144d6', 'Dr William Fong', 'Crace', 'DVA', 1, 2, '$78.20', '$0.00', '$0.00', '$0.00', '$0.00', '$78.20', 'Received'],
              ['08/10/2026', 'S3991@', 'BPS057360c05773b7d2e4a28', 'Dr Raymond Liu', 'Lyneham', 'Medicare', 6, 12, '$347.75', '$179.65', '$179.65', '$0.00', '$0.00', '$168.10', 'Received'],
              ['08/10/2026', 'U6467@', 'BPS05736bebc364c024a4c4f', 'Dr Tom Wigglesworth', 'Crace4Kids', 'Medicare', 4, 10, '$699.70', '$632.25', '$632.25', '$0.00', '$0.00', '$67.45', 'Received'],
              ['09/10/2026', 'C4290@', 'BPS057361e4358e4d2974939', 'Dr Janine Kelly', 'Crace', 'Medicare', 3, 8, '$674.30', '$506.20', '$506.20', '$0.00', '$0.00', '$168.10', 'Received'],
              ['12/10/2026', 'T0928@', 'BPS057365fe5087d9f024948', 'Dr Mano Selvanathan', 'Lyneham', 'Medicare', 2, 6, '$665.45', '$497.35', '$497.35', '$0.00', '$0.00', '$168.10', 'Received'],
              ['13/10/2026', 'C1941@', 'BPS05736f9a662535b41426f', 'Dr Mara Matic', 'Crace4Kids', 'Medicare', 1, 2, '$168.10', '$0.00', '$0.00', '$0.00', '$0.00', '$168.10', 'Received'],
              ['14/10/2026', 'O6884@', 'BPS05736164329f229704e52', 'Dr Mel Deery', 'Denman', 'Medicare', 3, 6, '$162.95', '$95.50', '$95.50', '$0.00', '$0.00', '$67.45', 'Received'],
              ['15/10/2026', 'B0298@', 'BPS057366f144745f9f14e6f', 'Dr Tom Mills', 'Crace', 'Medicare', 1, 2, '$192.85', '$0.00', '$0.00', '$0.00', '$0.00', '$192.85', 'Received'],
              ['15/10/2026', 'C3131@', 'BPS05736b0b791cdb27542a8', 'Dr Roslyn Mackenzie', 'Crace4Kids', 'Medicare', 1, 2, '$109.50', '$0.00', '$0.00', '$0.00', '$0.00', '$109.50', 'Received'],
              ['16/10/2026', 'K4722@', 'BPS05736c6db2635bff6486b', 'Dr Roslyn Mackenzie', 'Crace4Kids', 'Medicare', 1, 2, '$168.10', '$0.00', '$0.00', '$0.00', '$0.00', '$168.10', 'Received'],
              ['16/10/2026', 'K9493@', 'BPS05736516bb604c0f24b21', 'Dr Raymond Liu', 'Lyneham', 'Medicare', 1, 1, '$22.40', '$0.00', '$0.00', '$0.00', '$0.00', '$22.40', 'Received'],
              ['16/10/2026', 'L4367@', 'BPS05736a42c8f642f9c4999', 'Dr John Pyae', 'Crace4Kids', 'Medicare', 5, 14, '$946.10', '$778.00', '$778.00', '$0.00', '$0.00', '$168.10', 'Received'],
              ['16/10/2026', 'M2640@', 'BPS057362e11ac74a6b542f5', 'Dr William Fong', 'Crace', 'Medicare', 8, 16, '$643.80', '$615.75', '$615.75', '$0.00', '$0.00', '$28.05', 'Received'],
              ['16/10/2026', 'M2183@', 'BPS057362fa78d8fc0f5462e', 'Dr Tom Wigglesworth', 'Crace4Kids', 'Medicare', 4, 10, '$760.95', '$424.75', '$424.75', '$0.00', '$0.00', '$336.20', 'Received'],
            ],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'good',
          current: 0,
          previous: 0,
          target: '0.',
          description: 'There are 0 uncompleted appointments.',
          history: ['good', 'average', 'average', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(42, 60), [4, 0, 1, 1, 0, 0, 0, 1, 4, 0, 0, 1, 2, 0, 0, 0, 0, 0, 0]),
          // This report's own screenshot actually lists 6 appointments
          // (Brearley, Tunks, Goddard, Jeffress, Liebowitz, Munro, all
          // dated 17th–19th Oct — after this report's period end) but
          // none is boxed in red, same convention as every other
          // not-boxed row elsewhere in this engagement — matching
          // current:0 exactly, so nothing is transcribed as counted.
          rawDataTable: {
            overdueRule: { always: true },
            caption: "This week's uncompleted appointments (Best Practice)",
            columns: [
              { label: 'Patient' }, { label: 'Doctor' }, { label: 'Location' }, { label: 'Appointment date' },
              { label: 'Appointment time' }, { label: 'Type' }, { label: 'Status' }, { label: 'Notes' },
            ],
            rows: [],
          },
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 12,
          previous: 11,
          target: 'None over 14 days.',
          description: 'There are 3 held billings over 14 days.',
          history: ['good', 'average', 'average', 'average', 'good', 'good', 'average', 'average'],
          trend: trend(weekLabels(42, 60), [6, 6, 3, 5, 3, 6, 6, 8, 7, 5, 3, 4, 6, 5, 4, 4, 9, 11, 12]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [1, 0, 0, 0, null, 2, 1, null, 1, 1, 0, 1, 1, 3, 0, 0, 0, 3, 3],
            mode: 'overdueCount',
          },
          // Same single-table shape as #59 — no Location column this
          // week either. 3 of 12 rows are more than 14 days old from the
          // real snapshot (20th Oct), matching "3 held billings over 14
          // days." exactly. Four further rows (19th–20th Oct) are on the
          // same screenshot but not boxed — left out per usual convention.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 14 },
            caption: "This week's held accounts (Best Practice)",
            columns: [
              { label: 'Date' }, { label: 'Invoice No' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Total', num: true },
            ],
            rows: [
              ['29/09/2026', '1615366', '', 'Dr Julie Beuth', '$1.00'],
              ['29/09/2026', '1615395', '', 'Dr Raymond Liu', '$117.00'],
              ['01/10/2026', '1616228', '', 'Dr Raymond Liu', '$1.00'],
              ['08/10/2026', '1618663', '', 'Dr Samuel Primrose', '$1.00'],
              ['12/10/2026', '1619861', '', 'Dr William Fong', '$230.00'],
              ['13/10/2026', '1620207', '', 'Dr Reiham Ibrahim', '$540.00'],
              ['14/10/2026', '1620699', '', 'Dr Reiham Ibrahim', '$540.00'],
              ['15/10/2026', '1620929', '', 'Dr Reiham Ibrahim', '$1.00'],
              ['15/10/2026', '1621172', '', 'Dr Reiham Ibrahim', '$1.00'],
              ['15/10/2026', '1621357', '', 'Dr Roslyn Mackenzie', '$1.00'],
              ['15/10/2026', '1621522', '', 'Dr Tom Wigglesworth', '$447.20'],
              ['16/10/2026', '1621533', '', 'Dr Reiham Ibrahim', '$810.00'],
            ],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'average',
          current: 5,
          previous: 4,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 3 RTAs older than 7 days.',
          history: ['good', 'average', 'good', 'good', 'good', 'average', 'average', 'average'],
          trend: trend(weekLabels(42, 60), [2, 2, 1, 0, 0, 1, 0, 1, 2, 7, 6, 4, 2, 0, 3, 1, 3, 4, 5]),
          // Native Location column again this week (Case 1); the "Date
          // checked" column with the inclusive 7-day rule against this
          // report's real snapshot (20th Oct) reproduces "3 RTAs older
          // than 7 days" exactly. Ten further rows are on the same
          // screenshot but not boxed — left out per the usual convention.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date checked', thresholdDays: 7, inclusive: true },
            caption: "This week's Reception to Advise (Best Practice)",
            columns: [
              { label: 'Attempts', num: true }, { label: 'Date checked' }, { label: 'Patient' }, { label: 'Phone' }, { label: 'Report name' },
              { label: 'Date performed' }, { label: 'Comment' }, { label: 'Complete' }, { label: 'Checked by' }, { label: 'Location' }, { label: 'Addressed to' },
            ],
            rows: [
              [1, '23/09/2026', '', '', '', '23/09/2026', '', 'Yes', 'Dr S. Ranasinghe', 'Crace4Kids', 'Dr S. Ranasin…'],
              [1, '06/10/2026', '', '', '', '06/10/2026', '', 'Yes', 'Dr T. Wigglesworth', 'Crace4Kids', 'Dr T. Wigglesw…'],
              [4, '12/10/2026', '', '', '', '09/10/2026', '', 'No', 'Dr R. Mackenzie', 'Crace4Kids', 'Dr R. Macken…'],
              [2, '14/10/2026', '', '', '', '14/10/2026', '', 'Yes', 'Dr S. Jhorar', 'Denman', 'Dr S. Jhorar'],
              [2, '16/10/2026', '', '', '', '16/10/2026', '', 'Yes', 'Dr J. Pyae', 'Crace4Kids', 'Dr J. Pyae'],
            ],
          },
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(42, 60), [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: null,
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(42, 60), [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
            mode: 'maxAge',
          },
          // Same as #59 — the general eReferral Followup queue, no second
          // Garema-style table and nothing boxed — genuinely zero counted
          // this week, matching current:0.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's eReferrals over 7 days",
            columns: [
              { label: 'Date' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Messaging Provider' },
              { label: 'Status' }, { label: 'Details' },
            ],
            rows: [],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 1,
          previous: 0,
          target: 0,
          status: 'average',
          history: ['average', 'good', 'good', 'good', 'good', 'average', 'good', 'average'],
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'average', 'good'] },
            { clinic: 'Denman', current: 1, previous: 0, status: 'average', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 0,
          previous: 1,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['good', 'average', 'average', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 1, status: 'good', history4: ['good', 'average', 'average', 'average'] },
          ],
        },
      ],

      patientClaiming: {
        label: 'Patient Claiming',
        subtitle: 'Patients who have not received their rebates since 25th August 2025',
        current: 105,
        currentAmount: 10659.45,
        note: 'The per-clinic breakdown printed this week (15 + 38 + 34 + 12 = 99) does not sum to the headline total of 105 — the same discrepancy seen in the source report since at least Report #59, transcribed as printed.',
        clinics: [
          { clinic: 'Crace', patients: 15, amount: 2058.20 },
          { clinic: 'Crace4Kids', patients: 38, amount: 3155.40 },
          { clinic: 'Denman', patients: 34, amount: 3389.75 },
          { clinic: 'Lyneham', patients: 12, amount: 1381.60 },
        ],
        trend4: {
          labels: ['R57 (29 Sep)', 'R58 (7 Oct)', 'R59 (14 Oct)', 'R60 (20 Oct)'],
          patients: [97, 99, 102, 105],
          amounts: [9737.25, 9984.95, 10246.25, 10659.45],
        },
      },

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 1, status: 'atrisk' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 2, status: 'atrisk' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 4, status: 'atrisk' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #55 and still absent in Reports #56 through #60.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: null,
          current: null,
          target: 'Less than 5.',
          olderReportOnly: true,
          note: 'Tracked with its own traffic light and trend chart through Report #53 (current position 24); by Report #55 it still appears in the raw HotDoc widget (3), by Report #56 (2), Report #57 (4), Report #58, Report #59 (1) and Report #60 (7) too — still no dedicated tracker card.',
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'average',
          current: 69,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(42, 60), [78, 79, 111, 113, 107, 79, 86, 101, 121, 125, 145, 123, 83, 88, 30, 47, 54, 43, 69]),
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'good',
          current: 17,
          previous: null,
          target: 'Less than 40.',
          trend: trend(weekLabels(42, 60), [29, 32, 0, 1, 3, 4, 2, 4, 14, 20, 21, 3, 13, 8, 8, 20, 27, 14, 17]),
        },
      ],
      hotdocCommentary: 'The trend needs attention!',
    },

    61: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'good',
          current: 2,
          previous: 25,
          target: '0 claims older than 7 days.',
          description: 'There are 0 claims older than 7 days.',
          history: ['average', 'average', 'average', 'good', 'atrisk', 'atrisk', 'atrisk', 'good'],
          trend: trend(weekLabels(43, 61), [0, 4, 0, 2, 3, 11, 17, 6, 8, 6, 8, 13, 2, 2, 7, 18, 20, 25, 2]),
          // Kenny feedback, Category 2026-11 (live filtered chart): mode
          // tells the location filter's chart-redraw how to recompute
          // this line's last point from the visible rows — a plain count
          // of overdue ones, for this tracker.
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [0, 1, 0, null, 2, 2, 11, 5, 5, 3, 1, 7, 1, 0, 1, 14, 15, 16, 0],
            mode: 'overdueCount',
          },
          // Kenny feedback, Category 5: real claim-level data from Best
          // Practice's own online-claiming screen, in its own column
          // order — not a screenshot embedded in the report. Transcribed
          // from this report's own "Screenshot from BP" slide.
          rawDataTable: {
            // Kenny feedback, Category 2026-11 (overdue colouring): "0
            // claims older than 7 days" (this report's own printed
            // figure) only holds true measuring age from this report's
            // own real cover-page snapshot (28th Oct) with a strict "more
            // than 7" — the Garema row below is exactly 7 days old at
            // that date, and doesn't count as overdue.
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            // Kenny feedback, Category 2026-11 (tracking period): this
            // report's own tracking period is 19th-23rd Oct 2026 (its
            // cover page's "Reporting on the period..." line) — the 9
            // rows dated 27/10 are all after that period ends, meaning
            // they're the live claiming screen bleeding into the *next*
            // period (the screenshot was taken on the 28th, several days
            // after this period closed). Kept here rather than dropped —
            // detailedDataHtml() in app.js splits any row dated after
            // reports.registry.js's own periodEndIso into a separate
            // "outside tracking period" reference table automatically, so
            // `current`/the overdue tally/the chart still only ever count
            // the 2 that are genuinely this report's own (the 23/10 row
            // plus the still-persisting Garema one).
            caption: "This week's claims (Best Practice online claiming)",
            columns: [
              { label: 'Date' }, { label: 'Claim ID' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Type' },
              { label: 'Vouchers', num: true }, { label: 'Services', num: true }, { label: 'Amount claimed', num: true },
              { label: 'Paid (this claim)', num: true }, { label: 'Paid (total)', num: true }, { label: 'Refund', num: true },
              { label: 'Amount owing', num: true }, { label: 'Status' },
            ],
            rows: [
              ['23/10/2026', 'K7817@', 'Dr Julie Beuth', 'Crace', 'DVA', 1, 1, '$524.35', '$0.00', '$0.00', '$0.00', '$524.35', 'Received'],
              ['27/10/2026', 'P6696@', 'Dr William Fong', 'Crace', 'DVA', 1, 2, '$78.20', '$0.00', '$0.00', '$0.00', '$78.20', 'Received'],
              ['27/10/2026', 'P7249@', 'Dr Samuel Primrose', 'Crace4Kids', 'DVA', 2, 4, '$387.00', '$0.00', '$0.00', '$0.00', '$387.00', 'Unpaid'],
              ['27/10/2026', 'U8305@', 'Dr Lisa Bron', 'Crace4Kids', 'Medicare', 2, 4, '$497.35', '$0.00', '$0.00', '$0.00', '$497.35', 'Unpaid'],
              ['27/10/2026', 'U8368@', 'Dr William Fong', 'Crace', 'Medicare', 6, 12, '$587.70', '$559.65', '$559.65', '$0.00', '$28.05', 'Received'],
              ['27/10/2026', 'U9239@', 'Dr Reiham Ibrahim', 'Crace4Kids', 'Medicare', 6, 12, '$404.70', '$134.90', '$134.90', '$0.00', '$269.80', 'Received'],
              ['27/10/2026', 'V0852@', 'Dr Raymond Liu', 'Crace4Kids', 'Medicare', 5, 10, '$440.55', '$272.45', '$272.45', '$0.00', '$168.10', 'Received'],
              ['27/10/2026', 'V0390@', 'Dr Roslyn Mackenzie', 'Crace4Kids', 'Medicare', 5, 10, '$626.25', '$297.75', '$297.75', '$0.00', '$328.50', 'Received'],
              ['27/10/2026', 'V1695@', 'Dr Kristy Muir', 'Crace4Kids', 'Medicare', 1, 2, '$109.50', '$0.00', '$0.00', '$0.00', '$109.50', 'Unpaid'],
              ['27/10/2026', 'V1909@', 'Dr Samuel Primrose', 'Crace4Kids', 'Medicare', 2, 4, '$196.15', '$28.05', '$28.05', '$0.00', '$168.10', 'Received'],
              ['27/10/2026', 'V2046@', 'Dr John Pyae', 'Crace4Kids', 'Medicare', 1, 2, '$168.10', '$0.00', '$0.00', '$0.00', '$168.10', 'Received'],
              ['21/10/2026', 'W2617@', 'Dr Felicity Donaghy', 'Garema Place Surgery', 'Medicare', 7, 14, '$580.95', '$486.35', '$486.35', '$0.00', '$94.60', 'Received'],
            ],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 2,
          previous: 0,
          target: '0.',
          description: 'There are 2 uncompleted appointments.',
          history: ['average', 'good', 'good', 'good', 'good', 'good', 'good', 'average'],
          trend: trend(weekLabels(43, 61), [0, 1, 1, 0, 0, 0, 1, 4, 0, 0, 1, 2, 0, 0, 0, 0, 0, 0, 2]),
          // Real per-patient data from Best Practice's own "Uncompleted
          // appointments" screen, transcribed from this report's own
          // "Screenshot from BP" slide. Originally transcribed with 7
          // rows, but current:2 only ever counted the 2 Garema entries —
          // same red/blue-boxed convention confirmed on Report #62's own
          // identical screenshot (Kenny feedback, Category 2026-11), so
          // the other 5 (all dated within this report's own week, not
          // boxed) are dropped here to match `current` exactly, same as
          // every other tracker's rawDataTable.
          rawDataTable: {
            overdueRule: { always: true },
            caption: "This week's uncompleted appointments (Best Practice)",
            columns: [
              { label: 'Patient' }, { label: 'Doctor' }, { label: 'Location' }, { label: 'Appointment date' },
              { label: 'Appointment time' }, { label: 'Type' }, { label: 'Status' }, { label: 'Notes' },
            ],
            rows: [
              ['', 'Dr Libby Goodchild', 'Garema Place Surgery', '20/08/2026', '12:30 PM', 'Long appt.', 'At billing', ''],
              ['', 'Dr Felicity Donaghy', 'Garema Place Surgery', '19/08/2026', '12:00 PM', 'Standard appt.', 'At billing', ''],
            ],
          },
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 10,
          previous: 12,
          target: 'None over 14 days.',
          description: 'There is 1 held billings over 14 days.',
          history: ['average', 'average', 'good', 'good', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(43, 61), [6, 3, 5, 3, 6, 6, 8, 7, 5, 3, 4, 6, 5, 4, 4, 9, 11, 12, 10]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [0, 0, 0, null, 2, 1, null, 1, 1, 0, 1, 1, 3, 0, 0, 0, 3, 3, 1],
            mode: 'overdueCount',
          },
          // Real per-patient data from Best Practice's own "Held
          // accounts" screen, transcribed from this report's own
          // "Screenshot from BP" slide — added once the user explicitly
          // confirmed including real patient names here (held back
          // initially; see Category 5's commit history). Location column
          // added later (Kenny feedback, Category 2026-11): the slide
          // actually carries two separate tables rather than a per-row
          // location field — the "Held accounts" (Best Practice) list
          // above, whose 9 rows can't be told apart beyond "YourGP", and
          // a second, differently-formatted single-row table ([patient])
          // that Kenny confirmed is always Garema's.
          rawDataTable: {
            // Kenny feedback, Category 2026-11 (overdue colouring):
            // matches "1 held billings over 14 days" using this report's
            // own cover-page snapshot (28th Oct) and a strict "more than
            // 14" — only the Garema row (16 days old) clears it.
            overdueRule: { dateColumn: 'Date', thresholdDays: 14 },
            caption: "This week's held accounts (Best Practice)",
            columns: [
              { label: 'Date' }, { label: 'Invoice No' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Total', num: true },
            ],
            rows: [
              ['19/10/2026', '1622280', '', 'Dr Reiham Ibrahim', 'YourGP', '$590.00'],
              ['20/10/2026', '1623053', '', 'Dr Ian Chan', 'YourGP', '$0.00'],
              ['20/10/2026', '1623440', '', 'Dr Tom Wigglesworth', 'YourGP', '$253.20'],
              ['21/10/2026', '1623663', '', 'Dr John Pyae', 'YourGP', '$1.00'],
              ['21/10/2026', '1623846', '', 'Dr Reiham Ibrahim', 'YourGP', '$425.00'],
              ['22/10/2026', '1624082', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['23/10/2026', '1624768', '', 'Dr James Manley', 'YourGP', '$113.00'],
              ['23/10/2026', '1625169', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['23/10/2026', '1625202', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['12/10/2026', '470326', '', 'Dr Felicity Donaghy', 'Garema', '$67.45'],
            ],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 1,
          previous: 5,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 0 RTAs older than 7 days.',
          history: ['average', 'good', 'good', 'good', 'average', 'average', 'average', 'good'],
          trend: trend(weekLabels(43, 61), [2, 1, 0, 0, 1, 0, 1, 2, 7, 6, 4, 2, 0, 3, 1, 3, 4, 5, 1]),
          // Real per-patient data from Best Practice's own "Follow up
          // inbox" screen, transcribed from this report's own "Screenshot
          // from BP" slide — this screen already carries its own native
          // Location column (it even has a "Filter by location" dropdown
          // built into the software itself), so every row names its
          // practice directly rather than needing a second table.
          rawDataTable: {
            // Kenny feedback, Category 2026-11 (overdue colouring): this
            // export has no "Date checked" column at all (added only from
            // Report #62 onward), so the rule below simply can't find a
            // column to check and no colouring is drawn here — left as
            // 'Date checked' rather than falling back to 'Date performed',
            // since the two produce different verdicts (confirmed on
            // Report #62's own figures) and only one is the real rule.
            overdueRule: { dateColumn: 'Date checked', thresholdDays: 7, inclusive: true },
            caption: "This week's Reception to Advise (Best Practice)",
            columns: [
              { label: 'Patient' }, { label: 'Phone' }, { label: 'Report name' }, { label: 'Date performed' },
              { label: 'Comment' }, { label: 'Checked by' }, { label: 'Location' },
            ],
            rows: [
              ['', '', '', '19/10/2026', '', 'Dr J. Deery', 'Crace'],
            ],
          },
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'average',
          current: 4,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: 'There are 4 held unallocated reports over 1 day. (Garema)',
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'average'],
          trend: trend(weekLabels(43, 61), [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'average',
          current: 6,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: 'There are 6 e-Referrals over 7 day. (Garema)',
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'good', 'average'],
          trend: trend(weekLabels(43, 61), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6]),
          // mode:'maxAge' (Kenny feedback, Category 2026-11) — this line
          // isn't a count, it's the oldest single item's age, so a
          // location filter's redraw recomputes it as the max age among
          // whichever rows are currently visible.
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 169],
            mode: 'maxAge',
          },
          // Real per-entry data from this report's own "Screenshot from
          // BP" slide, same two-table shape as Held Billings: a general
          // "eReferral Followup" queue (no location field, and none of
          // its entries are currently flagged as over 7 days) and a
          // separate, differently-formatted table that Kenny confirmed is
          // always Garema's — all 6 of this week's counted eReferrals
          // come from that second table, so there are no YourGP rows to
          // list this week. "Invalid namespace ac…" is cut off at the
          // source screenshot's own edge, not trimmed here. No column
          // headers are printed on this second table in the source — Date/
          // Patient/Provider/Messaging Provider/Status/Details match the
          // first table's own naming for the same fields.
          rawDataTable: {
            // Kenny feedback, Category 2026-11 (overdue colouring): all 6
            // rows are from May 2026, hugely clear of 7 days from this
            // report's own cover-page snapshot (28th Oct) either way.
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's eReferrals over 7 days (Garema)",
            columns: [
              { label: 'Date' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Messaging Provider' },
              { label: 'Status' }, { label: 'Details' }, { label: 'Location' },
            ],
            rows: [
              ['2026-05-12', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace ac…', 'Garema'],
              ['2026-05-18', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace ac…', 'Garema'],
              ['2026-05-25', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace ac…', 'Garema'],
              ['2026-05-26', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace ac…', 'Garema'],
              ['2026-05-26', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace ac…', 'Garema'],
              ['2026-05-27', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace ac…', 'Garema'],
            ],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 6,
          previous: 1,
          target: 0,
          status: 'average',
          history: ['good', 'good', 'good', 'good', 'average', 'good', 'average', 'average'],
          clinics: [
            { clinic: 'Crace', current: 5, previous: 0, status: 'average', history4: ['good', 'average', 'good', 'average'] },
            { clinic: 'Denman', current: 1, previous: 1, status: 'average', history4: ['good', 'good', 'good', 'average'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 0,
          previous: 0,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['average', 'average', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['average', 'average', 'average', 'good'] },
          ],
        },
      ],

      patientClaiming: {
        label: 'Patient Claiming',
        subtitle: 'Patients who have not received their rebates since 25th August 2025',
        current: 104,
        currentAmount: 10385.90,
        note: null,
        clinics: [
          { clinic: 'Crace', patients: 15, amount: 2058.20 },
          { clinic: 'Crace4Kids', patients: 43, amount: 3671.90 },
          { clinic: 'Denman', patients: 35, amount: 3434.80 },
          { clinic: 'Lyneham', patients: 11, amount: 1221.00 },
        ],
        trend4: {
          labels: ['R58 (7 Oct)', 'R59 (14 Oct)', 'R60 (20 Oct)', 'R61 (27 Oct)'],
          patients: [99, 102, 105, 104],
          amounts: [9984.95, 10246.25, 10659.45, 10385.90],
        },
      },

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 1, status: 'atrisk' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 8, status: 'atrisk' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #55 and still absent in Reports #56 through #61.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: null,
          current: null,
          target: 'Less than 5.',
          olderReportOnly: true,
          note: 'Tracked with its own traffic light and trend chart through Report #53 (current position 24); by Report #55 it still appears in the raw HotDoc widget (3), by Report #56 (2), Report #57 (4), Report #58, Report #59 (1), Report #60 (7) and Report #61 (12) too — still no dedicated tracker card.',
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'average',
          current: 64,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(43, 61), [79, 111, 113, 107, 79, 86, 101, 121, 125, 145, 123, 83, 88, 30, 47, 54, 43, 69, 64]),
          // Kenny's own measure, new this report: calls attempted (the
          // phone-icon count) per patient on the real HotDoc "To Call"
          // list, summed across the three lists he provided — 63 of the
          // 64 patients the badge shows were findable across them (a
          // minor headline-vs-list mismatch, transcribed as found rather
          // than forced to 64). No earlier week has this figure since
          // it's a brand-new measure — starts here, and will build up a
          // real trend week over week from this point.
          trendSecondary: {
            name: 'Calls attempted',
            values: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 40],
          },
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          // Kenny's own feedback: tightened from "Less than 40" to "Less
          // than 10" as of this report — a deliberate target change, not
          // a correction of what the source actually printed, so only
          // this (the latest) report reflects it; earlier reports keep
          // the "Less than 40" target they were actually measured against
          // at the time.
          status: 'average',
          current: 20,
          previous: null,
          target: 'Less than 10.',
          trend: trend(weekLabels(43, 61), [32, 0, 1, 3, 4, 2, 4, 14, 20, 21, 3, 13, 8, 8, 20, 27, 14, 17, 20]),
        },
      ],
      hotdocCommentary: 'The trend needs attention!',
    },

    62: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'average',
          current: 4,
          previous: 2,
          target: '0 claims older than 7 days.',
          description: 'There are 3 claims older than 7 days.',
          history: ['average', 'average', 'good', 'atrisk', 'atrisk', 'atrisk', 'good', 'average'],
          trend: trend(weekLabels(44, 62), [4, 0, 2, 3, 11, 17, 6, 8, 6, 8, 13, 2, 2, 7, 18, 20, 25, 2, 4]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [1, 0, null, 2, 2, 11, 5, 5, 3, 1, 7, 1, 0, 1, 14, 15, 16, 0, 3],
            mode: 'overdueCount',
          },
          // Real claim-level data from Best Practice's own online-claiming
          // screen, transcribed from this report's own "Screenshot from
          // BP" slide — this week's export added two columns (Correlation
          // ID, Adjustment) that weren't in Report #61's own version, kept
          // here rather than dropped to match the old shape.
          rawDataTable: {
            // Kenny feedback, Category 2026-11 (overdue colouring):
            // matches "3 claims older than 7 days" using this report's
            // own cover-page snapshot (4th Nov) and a strict "more than
            // 7" — the two 27/10 rows (8 days) and the Garema row (14
            // days) clear it; everything else is well under.
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            // Kenny feedback, Category 2026-11 (tracking period): this
            // report's own tracking period is 26th-30th Oct 2026 — the 6
            // rows dated 02/11-03/11 are from after that period ends (the
            // live claiming screen bleeding into the *next* period, since
            // the screenshot was taken on the 4th). Kept here rather than
            // dropped — see Report #61's own comment above for how
            // detailedDataHtml() splits these out automatically.
            caption: "This week's claims (Best Practice online claiming)",
            columns: [
              { label: 'Date' }, { label: 'Claim ID' }, { label: 'Correlation ID' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Type' },
              { label: 'Vouchers', num: true }, { label: 'Services', num: true }, { label: 'Amount claimed', num: true },
              { label: 'Paid (this claim)', num: true }, { label: 'Paid (total)', num: true }, { label: 'Adjustment', num: true }, { label: 'Refund', num: true },
              { label: 'Amount owing', num: true }, { label: 'Status' },
            ],
            rows: [
              ['27/10/2026', 'V0852@', 'BPS05736d29126e321874de3', 'Dr Raymond Liu', 'Crace4Kids', 'Medicare', 5, 10, '$440.55', '$272.45', '$272.45', '$0.00', '$0.00', '$168.10', 'Received'],
              ['27/10/2026', 'V1695@', 'BPS0573626ab75dac4c94fbc', 'Dr Kristy Muir', 'Crace4Kids', 'Medicare', 1, 2, '$109.50', '$0.00', '$0.00', '$0.00', '$0.00', '$109.50', 'Received'],
              ['30/10/2026', 'B1419@', 'BPS05736d3484a27364143af', 'Dr Samuel Primrose', 'Crace4Kids', 'Medicare', 4, 10, '$785.70', '$456.45', '$456.45', '$0.00', '$0.00', '$329.25', 'Received'],
              ['02/11/2026', 'Y2702@', 'BPS05736802b82e6d6244e76', 'Dr Kristy Muir', 'Crace4Kids', 'DVA', 2, 4, '$271.70', '$193.50', '$193.50', '$0.00', '$0.00', '$78.20', 'Received'],
              ['02/11/2026', 'R6074@', 'BPS0573637809b1b4e064397', 'Dr Lisa Bron', 'Crace4Kids', 'Medicare', 2, 4, '$196.15', '$0.00', '$0.00', '$0.00', '$0.00', '$196.15', 'Unpaid'],
              ['02/11/2026', 'S0492@', 'BPS0573630eb2e921972483f', 'Dr Janine Kelly', 'Crace', 'Medicare', 7, 16, '$945.95', '$917.90', '$917.90', '$0.00', '$0.00', '$28.05', 'Received'],
              ['03/11/2026', 'A9070@', 'BPS05736da636a6748274e2e', 'Dr William Fong', 'Crace', 'DVA', 1, 1, '$26.35', '$0.00', '$0.00', '$0.00', '$0.00', '$26.35', 'Received'],
              ['03/11/2026', 'A9097@', 'BPS057368504386bfea74969', 'Dr Janine Kelly', 'Crace', 'DVA', 2, 6, '$510.95', '$445.15', '$445.15', '$0.00', '$0.00', '$65.80', 'Received'],
              ['03/11/2026', 'A9806@', 'BPS057366533fc50213c4d1c', 'Dr Tom Wigglesworth', 'Crace4Kids', 'Medicare', 4, 10, '$950.00', '$0.00', '$0.00', '$0.00', '$0.00', '$950.00', 'Unpaid'],
              ['2026-10-21', 'W2617@', 'BPS2281599e43963e3cd4f09', 'Dr Felicity Donaghy', 'Garema Place Surgery', 'Medicare', 7, 14, '$580.95', '$486.35', '$486.35', '$0.00', '$0.00', '$94.60', 'Received'],
            ],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 2,
          previous: 2,
          target: '0.',
          description: 'There are 2 uncompleted appointments.',
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'average', 'average'],
          trend: trend(weekLabels(44, 62), [1, 1, 0, 0, 0, 1, 4, 0, 0, 1, 2, 0, 0, 0, 0, 0, 0, 2, 2]),
          // Real per-patient data from Best Practice's own "Uncompleted
          // appointments" screen, transcribed from this report's own
          // "Screenshot from BP" slide. [patient A] and [patient B]
          // are the same two Garema entries already carried in Report
          // #61's own table (same dates, since August) — they're still
          // outstanding, so they're repeated here rather than dropped.
          // [patient]'s row is on the same screenshot but highlighted
          // blue, not boxed red — not one of the counted 2, so left out to
          // match current:2 exactly (Kenny feedback, Category 2026-11,
          // confirmed against the screenshot's own colour-coding). [patient]'s
          // appointment time is corrected to 2:30 PM, matching
          // this report's own screenshot — Report #61's "12:30 PM" was
          // carried over without re-checking this report's own copy.
          rawDataTable: {
            overdueRule: { always: true },
            caption: "This week's uncompleted appointments (Best Practice)",
            columns: [
              { label: 'Patient' }, { label: 'Doctor' }, { label: 'Location' }, { label: 'Appointment date' },
              { label: 'Appointment time' }, { label: 'Type' }, { label: 'Status' }, { label: 'Notes' },
            ],
            rows: [
              ['', 'Dr Libby Goodchild', 'Garema Place Surgery', '2026-08-20', '2:30 PM', 'Long appt.', 'At billing', ''],
              ['', 'Dr Felicity Donaghy', 'Garema Place Surgery', '2026-08-19', '12:00 PM', 'Standard appt.', 'At billing', ''],
            ],
          },
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 3,
          previous: 10,
          target: 'None over 14 days.',
          description: 'There is 1 held billings over 14 days.',
          history: ['average', 'good', 'good', 'average', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(44, 62), [3, 5, 3, 6, 6, 8, 7, 5, 3, 4, 6, 5, 4, 4, 9, 11, 12, 10, 3]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [0, 0, null, 2, 1, null, 1, 1, 0, 1, 1, 3, 0, 0, 0, 3, 3, 1, 1],
            mode: 'overdueCount',
          },
          // Real per-patient data from Best Practice's own "Held accounts"
          // screen, transcribed from this report's own "Screenshot from
          // BP" slide — same two-table shape as Report #61: the main
          // "Held accounts" list (8 rows, YourGP, practices indistinguishable)
          // and a second, differently-formatted single-row table ([patient],
          // the same persisting Garema entry as last report) that
          // Kenny confirmed is always Garema's.
          rawDataTable: {
            // Kenny feedback, Category 2026-11 (overdue colouring):
            // matches "1 held billings over 14 days" using this report's
            // own cover-page snapshot (4th Nov) and a strict "more than
            // 14" — only the Garema row (23 days old) clears it.
            overdueRule: { dateColumn: 'Date', thresholdDays: 14 },
            // Kenny feedback, Category 2026-11 (tracking period): this
            // report's own tracking period is 26th-30th Oct 2026 — the 6
            // rows dated 02/11-04/11 are from after that period ends (the
            // live held-accounts screen bleeding into the *next* period,
            // same issue as Medicare Rejections above). Kept here rather
            // than dropped — see Report #61 Medicare Rejections' own
            // comment for how detailedDataHtml() splits these out
            // automatically.
            caption: "This week's held accounts (Best Practice)",
            columns: [
              { label: 'Date' }, { label: 'Invoice No' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Total', num: true },
            ],
            rows: [
              ['26/10/2026', '1625676', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
              ['30/10/2026', '1627928', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['02/11/2026', '1628337', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['02/11/2026', '1628605', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['03/11/2026', '1629200', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['03/11/2026', '1629266', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['03/11/2026', '1629319', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['04/11/2026', '1629536', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['2026-10-12', '470326', '', 'Dr Felicity Donaghy', 'Garema', '$67.45'],
            ],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'average',
          current: 5,
          previous: 1,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 2 RTAs older than 7 days.',
          history: ['good', 'good', 'good', 'average', 'average', 'average', 'good', 'average'],
          // This report's own "Trend: RTA" chart slide was an unchanged
          // copy of Report #61's rather than genuinely extended — but
          // every week in the rolling window is already a real, already-
          // transcribed printed figure (each prior report's own current
          // value), plus this week's own current:5, so the window is
          // simply rolled forward one report (dropping Report #43,
          // appending Report #62) exactly as weekLabels() does for every
          // other tracker — no new figure is being guessed at here.
          trend: trend(weekLabels(44, 62), [1, 0, 0, 1, 0, 1, 2, 7, 6, 4, 2, 0, 3, 1, 3, 4, 5, 1, 5]),
          // Real per-patient data from Best Practice's own "Follow up
          // inbox" screen, transcribed from this report's own "Screenshot
          // from BP" slide — this export additionally shows an Attempts
          // column (not present in Report #61's version). The screen shows
          // 7 rows total, but only the first 5 are boxed in red (matching
          // this week's current:5); the remaining 2 (Sun, Veitch) are
          // marked in blue, not counted this week — left out here to keep
          // this table matching `current`, same as every other tracker's
          // rawDataTable. Location is this screen's own native column,
          // same as Report #61. Comment text cut off at the source
          // screenshot's own right edge is transcribed with an ellipsis,
          // not trimmed here.
          rawDataTable: {
            // Kenny feedback, Category 2026-11 (overdue colouring):
            // matches "2 RTAs older than 7 days" using this report's own
            // cover-page snapshot (4th Nov), Date checked, and "7 days or
            // more" (not strict) — Laird (14 days) and Conyngham (exactly
            // 7) both clear it; this screen rounds its own boundary
            // differently from the claiming/billing screens above.
            overdueRule: { dateColumn: 'Date checked', thresholdDays: 7, inclusive: true },
            caption: "This week's Reception to Advise (Best Practice)",
            columns: [
              { label: 'Attempts', num: true }, { label: 'Date checked' }, { label: 'Patient' }, { label: 'Phone' }, { label: 'Report name' },
              { label: 'Date performed' }, { label: 'Comment' }, { label: 'Complete' }, { label: 'Checked by' }, { label: 'Location' }, { label: 'Addressed to' },
            ],
            rows: [
              [4, '21/10/2026', '', '', '', '19/10/2026', '', 'Yes', 'Dr J. Deery', 'Crace', 'Dr J. Deery'],
              [3, '28/10/2026', '', '', '', '28/10/2026', '', 'No', 'Dr L. Bron', 'Crace4Kids', 'Dr L. Bron'],
              [2, '30/10/2026', '', '', '', '29/10/2026', '', 'Yes', 'Dr J. Lin', 'Crace4Kids', 'Dr J. Lin'],
              [2, '30/10/2026', '', '', '', '28/10/2026', '', 'No', 'Dr M. Selvanathan', 'Lyneham', 'Dr M. Selvana…'],
              [2, '30/10/2026', '', '', '', '30/10/2026', '', 'Yes', 'Dr L. Bron', 'Crace4Kids', 'Dr L. Bron'],
            ],
          },
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'average',
          current: 5,
          previous: 4,
          target: 'Nothing should be over 1 day old.',
          // Unlike previous reports' simple "(Garema)" tag, this week's
          // description partially breaks the 5 down itself — printed
          // verbatim even though 1+1 doesn't sum to 5.
          description: 'There are 5 held unallocated reports over 1 day. (1 from YourGP & 1 Garema)',
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'average', 'average'],
          trend: trend(weekLabels(44, 62), [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 5]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'average',
          current: 6,
          previous: 6,
          target: 'All need to be actioned within 7 days.',
          description: 'There are 6 e-Referrals over 7 day. (Garema)',
          history: ['good', 'good', 'good', 'good', 'good', 'good', 'average', 'average'],
          trend: trend(weekLabels(44, 62), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 6]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 169, 177],
            mode: 'maxAge',
          },
          // Same 6 Garema entries as Report #61's own table, now 8 days
          // older still (hence the oldest-eReferral age moving 169 → 177)
          // — these are the same real, persisting referrals, not new
          // ones, so the rows are unchanged from last report.
          rawDataTable: {
            // Kenny feedback, Category 2026-11 (overdue colouring): all 6
            // rows are from May 2026, hugely clear of 7 days from this
            // report's own cover-page snapshot (4th Nov) either way.
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's eReferrals over 7 days (Garema)",
            columns: [
              { label: 'Date' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Messaging Provider' },
              { label: 'Status' }, { label: 'Details' }, { label: 'Location' },
            ],
            rows: [
              ['2026-05-12', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace ac…', 'Garema'],
              ['2026-05-18', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace ac…', 'Garema'],
              ['2026-05-25', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace ac…', 'Garema'],
              ['2026-05-26', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace ac…', 'Garema'],
              ['2026-05-26', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace ac…', 'Garema'],
              ['2026-05-27', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace ac…', 'Garema'],
            ],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 0,
          previous: 6,
          target: 0,
          status: 'good',
          history: ['good', 'good', 'good', 'average', 'good', 'average', 'average', 'good'],
          clinics: [
            { clinic: 'Crace', current: 0, previous: 5, status: 'good', history4: ['average', 'good', 'good', 'average'] },
            { clinic: 'Denman', current: 0, previous: 1, status: 'good', history4: ['good', 'good', 'average', 'average'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 0,
          previous: 0,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['average', 'good', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['average', 'average', 'good', 'good'] },
          ],
        },
      ],

      patientClaiming: {
        label: 'Patient Claiming',
        subtitle: 'Patients who have not received their rebates since 25th August 2025',
        current: 107,
        currentAmount: 10605.15,
        note: null,
        clinics: [
          { clinic: 'Crace', patients: 16, amount: 2145.30 },
          { clinic: 'Crace4Kids', patients: 44, amount: 3759.00 },
          { clinic: 'Denman', patients: 36, amount: 3479.85 },
          { clinic: 'Lyneham', patients: 11, amount: 1221.00 },
        ],
        trend4: {
          labels: ['R59 (14 Oct)', 'R60 (20 Oct)', 'R61 (27 Oct)', 'R62 (3 Nov)'],
          patients: [102, 105, 104, 107],
          amounts: [10246.25, 10659.45, 10385.90, 10605.15],
        },
      },

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 0, status: 'good' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 9, status: 'atrisk' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #55 and still absent in Reports #56 through #62.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: null,
          current: null,
          target: 'Less than 5.',
          olderReportOnly: true,
          note: 'Tracked with its own traffic light and trend chart through Report #53 (current position 24); by Report #55 it still appears in the raw HotDoc widget (3), by Report #56 (2), Report #57 (4), Report #58, Report #59 (1), Report #60 (7), Report #61 (12) and Report #62 (17) too — still no dedicated tracker card.',
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'average',
          current: 69,
          previous: null,
          target: 'Less than 50.',
          trend: trend(weekLabels(44, 62), [111, 113, 107, 79, 86, 101, 121, 125, 145, 123, 83, 88, 30, 47, 54, 43, 69, 64, 69]),
          // Calls attempted (the phone-icon count — confirmed again this
          // report, since the icon layout changed from last time's
          // export: now 4 icon types per patient instead of 3, with the
          // phone handset in the 2nd position, not the 3rd), summed
          // across the three lists Kenny provided (HotDoc_1/2/3.pdf) — 68
          // of the 69 patients the badge shows were findable across them,
          // same minor headline-vs-list mismatch as last time.
          trendSecondary: {
            name: 'Calls attempted',
            values: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 40, 35],
          },
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'average',
          current: 12,
          previous: null,
          target: 'Less than 10.',
          trend: trend(weekLabels(44, 62), [0, 1, 3, 4, 2, 4, 14, 20, 21, 3, 13, 8, 8, 20, 27, 14, 17, 20, 12]),
        },
      ],
      hotdocCommentary: 'The trend needs attention!',
    },

    // Report #63 — built from standalone screenshots of each BP/source
    // screen rather than the full PPT/PDF deck, as a trial run. Tracking
    // period 2nd-6th Nov 2026 (Mon-Fri), snapshot Tue 10th Nov 2026 —
    // both independently confirmed from the Medicare Rejections and
    // Patient Claiming screenshots' own date ranges.
    63: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'average',
          current: 8,
          previous: 4,
          target: '0 claims older than 7 days.',
          description: 'There are 2 claims older than 7 days.',
          history: ['good', 'average', 'atrisk', 'atrisk', 'atrisk', 'good', 'average', 'average'],
          trend: trend(weekLabels(45, 63), [0, 2, 3, 11, 17, 6, 8, 6, 8, 13, 2, 2, 7, 18, 20, 25, 2, 4, 8]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [0, null, 2, 2, 11, 5, 5, 3, 1, 7, 1, 0, 1, 14, 15, 16, 0, 3, 2],
            mode: 'overdueCount',
          },
          // Built from standalone screenshots of Best Practice's own
          // online-claiming screen (no cover page), not the full PDF
          // deck — full financial columns confirmed in a follow-up
          // screenshot. Adjustment and Refund are $0.00 on every row
          // (verified: Amount claimed − Paid (total) = Amount owing
          // exactly throughout).
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's claims (Best Practice online claiming)",
            columns: [
              { label: 'Date' }, { label: 'Claim ID' }, { label: 'Correlation ID' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Type' },
              { label: 'Vouchers', num: true }, { label: 'Services', num: true }, { label: 'Amount claimed', num: true },
              { label: 'Paid (this claim)', num: true }, { label: 'Paid (total)', num: true }, { label: 'Adjustment', num: true }, { label: 'Refund', num: true },
              { label: 'Amount owing', num: true }, { label: 'Status' },
            ],
            rows: [
              ['21/10/2026', 'W2617@', 'BPS2281599e43963e3cd4f09', 'Dr Felicity Donaghy', 'Garema Place Surgery', 'Medicare', 7, 14, '$580.95', '$486.35', '$486.35', '$0.00', '$0.00', '$94.60', 'Received'],
              ['27/10/2026', 'V1695@', 'BPS0573626ab75dac4c94fbc', 'Dr Kristy Muir', 'Crace4Kids', 'Medicare', 1, 2, '$109.50', '$0.00', '$0.00', '$0.00', '$0.00', '$109.50', 'Received'],
              ['03/11/2026', 'A9070@', 'BPS05736da636a6748274e2e', 'Dr William Fong', 'Crace', 'DVA', 1, 1, '$26.35', '$0.00', '$0.00', '$0.00', '$0.00', '$26.35', 'Received'],
              ['03/11/2026', 'A9097@', 'BPS057368504386bfea74969', 'Dr Janine Kelly', 'Crace', 'DVA', 2, 6, '$510.95', '$445.15', '$445.15', '$0.00', '$0.00', '$65.80', 'Received'],
              ['04/11/2026', 'C4151@', 'BPS05736fcfec7f2b44d439e', 'Dr Kristy Muir', 'Crace4Kids', 'DVA', 1, 2, '$78.20', '$0.00', '$0.00', '$0.00', '$0.00', '$78.20', 'Received'],
              ['05/11/2026', 'F1290@', 'BPS057369fab36b510ae4842', 'Dr Janine Kelly', 'Crace', 'DVA', 1, 3, '$318.60', '$252.80', '$252.80', '$0.00', '$0.00', '$65.80', 'Received'],
              ['05/11/2026', 'T3973@', 'BPS0573602f364ad0c774ea5', 'Dr Lisa Bron', 'Crace4Kids', 'Medicare', 1, 2, '$168.10', '$0.00', '$0.00', '$0.00', '$0.00', '$168.10', 'Received'],
              ['05/11/2026', 'V6007@', 'BPS057369a115cab358c64766', 'Dr Raymond Liu', 'Lyneham', 'Medicare', 8, 18, '$1,162.35', '$1,011.60', '$1,011.60', '$0.00', '$0.00', '$150.75', 'Received'],
              ['09/11/2026', 'J4337@', 'BPS05736c300fc64e8f24a4d', 'Dr Sheahan Ranasinghe', 'Crace4Kids', 'DVA', 4, 5, '$1,682.05', '$0.00', '$0.00', '$0.00', '$0.00', '$1,682.05', 'Unpaid'],
              ['09/11/2026', 'J4549@', 'BPS05736ffe4d75fef994751', 'Dr Kristy Muir', 'Crace4Kids', 'DVA', 2, 3, '$695.95', '$0.00', '$0.00', '$0.00', '$0.00', '$695.95', 'Unpaid'],
              ['09/11/2026', 'J5566@', 'BPS05736fcdaa16dcad741b5', 'Dr James Manley', 'Denman', 'DVA', 2, 2, '$1,048.70', '$0.00', '$0.00', '$0.00', '$0.00', '$1,048.70', 'Unpaid'],
              ['09/11/2026', 'J5831@', 'BPS057362b0eefdc934b46bb', 'Dr Tom Mills', 'Crace', 'DVA', 8, 12, '$2,521.95', '$0.00', '$0.00', '$0.00', '$0.00', '$2,521.95', 'Unpaid'],
              ['09/11/2026', 'U7078@', 'BPS057365ee21186c1f74197', 'Dr Raymond Liu', 'Crace4Kids', 'Medicare', 8, 16, '$706.00', '$0.00', '$0.00', '$0.00', '$0.00', '$706.00', 'Unpaid'],
              ['09/11/2026', 'U7130@', 'BPS05736f7681294da864068', 'Dr Sarah Lee', 'Crace', 'Medicare', 2, 2, '$350.45', '$0.00', '$0.00', '$0.00', '$0.00', '$350.45', 'Received'],
              ['10/11/2026', 'D5889@', 'BPS05736883170d80d4047c1', 'Dr James Manley', 'Denman', 'Medicare', 2, 4, '$134.90', '$0.00', '$0.00', '$0.00', '$0.00', '$134.90', 'Unpaid'],
            ],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 2,
          previous: 2,
          target: '0.',
          description: 'There are 2 uncompleted appointments.',
          history: ['good', 'good', 'good', 'good', 'good', 'average', 'average', 'average'],
          trend: trend(weekLabels(45, 63), [1, 0, 0, 0, 1, 4, 0, 0, 1, 2, 0, 0, 0, 0, 0, 0, 2, 2, 2]),
          // Same two persisting Garema entries as every report since #61
          // — main YourGP "Uncompleted appointments" screen was fully
          // empty this week.
          rawDataTable: {
            overdueRule: { always: true },
            caption: "This week's uncompleted appointments (Best Practice)",
            columns: [
              { label: 'Patient' }, { label: 'Doctor' }, { label: 'Location' }, { label: 'Appointment date' },
              { label: 'Appointment time' }, { label: 'Type' }, { label: 'Status' }, { label: 'Notes' },
            ],
            rows: [
              ['', 'Dr Libby Goodchild', 'Garema Place Surgery', '2026-08-20', '2:30 PM', 'Long appt.', 'At billing', ''],
              ['', 'Dr Felicity Donaghy', 'Garema Place Surgery', '2026-08-19', '12:00 PM', 'Standard appt.', 'At billing', ''],
            ],
          },
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 7,
          previous: 3,
          target: 'None over 14 days.',
          description: 'There are 2 held billings over 14 days.',
          history: ['good', 'good', 'average', 'average', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(45, 63), [5, 3, 6, 6, 8, 7, 5, 3, 4, 6, 5, 4, 4, 9, 11, 12, 10, 3, 7]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [0, null, 2, 1, null, 1, 1, 0, 1, 1, 3, 0, 0, 0, 3, 3, 1, 1, 2],
            mode: 'overdueCount',
          },
          // Built from standalone screenshots of Best Practice's own
          // "Held accounts" screen — full Provider/Invoice No/Total
          // confirmed in a follow-up screenshot covering all 13 rows.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 14 },
            caption: "This week's held accounts (Best Practice)",
            columns: [
              { label: 'Date' }, { label: 'Invoice No' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Total', num: true },
            ],
            rows: [
              ['26/10/2026', '1625676', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
              ['30/10/2026', '1627928', '', 'Dr Reiham Ibrahim', 'YourGP', '$450.00'],
              ['02/11/2026', '1628337', '', 'Dr Reiham Ibrahim', 'YourGP', '$450.00'],
              ['04/11/2026', '1629536', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['05/11/2026', '1630382', '', 'Dr Mohammed Asif', 'YourGP', '$1.00'],
              ['05/11/2026', '1630629', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
              ['09/11/2026', '1631571', '', 'Dr Reiham Ibrahim', 'YourGP', '$0.00'],
              ['09/11/2026', '1631615', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['09/11/2026', '1631617', '', 'Dr Ian Chan', 'YourGP', '$808.00'],
              ['10/11/2026', '1631929', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['10/11/2026', '1632254', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['10/11/2026', '1632295', '', 'Dr Mara Matic', 'YourGP', '$1.00'],
              ['2026-10-12', '470326', '', 'Dr Felicity Donaghy', 'Garema', '$67.45'],
            ],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'average',
          current: 2,
          previous: 5,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There is 1 RTA older than 7 days.',
          history: ['good', 'good', 'average', 'average', 'average', 'good', 'average', 'average'],
          trend: trend(weekLabels(45, 63), [0, 0, 1, 0, 1, 2, 7, 6, 4, 2, 0, 3, 1, 3, 4, 5, 1, 5, 2]),
          // Built from a standalone screenshot of Best Practice's own
          // "Follow up inbox" screen — full column set confirmed in a
          // follow-up screenshot covering all 11 rows.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date checked', thresholdDays: 7, inclusive: true },
            caption: "This week's Reception to Advise (Best Practice)",
            columns: [
              { label: 'Attempts', num: true }, { label: 'Date checked' }, { label: 'Patient' }, { label: 'Phone' }, { label: 'Report name' },
              { label: 'Date performed' }, { label: 'Comment' }, { label: 'Complete' }, { label: 'Checked by' }, { label: 'Location' }, { label: 'Addressed to' },
            ],
            rows: [
              [6, '21/10/2026', '', '', '', '19/10/2026', '', 'Yes', 'Dr J. Deery', 'Crace', 'Dr J. Deery'],
              [3, '04/11/2026', '', '', '', '22/10/2026', '', 'Yes', 'Dr J. Lin', 'Crace4Kids', 'Dr J. Lin'],
              [2, '07/11/2026', '', '', '', '07/11/2026', '', 'Yes', 'Dr L. Bron', 'Crace4Kids', 'Dr L. Bron'],
              [1, '09/11/2026', '', '', '', '05/11/2026', '', 'Yes', 'Dr T. Wigglesworth', 'Crace4Kids', 'Dr T. Wigglesw…'],
              [0, '09/11/2026', '', '', '', '06/11/2026', '', 'Yes', 'Dr T. Wigglesworth', 'Crace4Kids', 'Dr T. Wigglesw…'],
              [0, '10/11/2026', '', '', '', '05/11/2026', '', 'No', 'Dr R. Mackenzie', 'Crace4Kids', 'Dr R. Macken…'],
              [0, '10/11/2026', '', '', '', '10/11/2026', '', 'Yes', 'Dr T. Wigglesworth', 'Crace4Kids', 'Dr T. Wigglesw…'],
              [0, '10/11/2026', '', '', '', '30/10/2026', '', 'Yes', 'Dr J. Beuth', 'Crace', 'Dr J. Beuth'],
              [0, '10/11/2026', '', '', '', '10/11/2026', '', 'Yes', 'Dr T. Wigglesworth', 'Crace4Kids', 'Dr T. Wigglesw…'],
              [0, '10/11/2026', '', '', '', '10/11/2026', '', 'Yes', 'Dr J. Beuth', 'Crace', 'Dr J. Beuth'],
              [0, '10/11/2026', '', '', '', '09/11/2026', '', 'Yes', 'Dr J. Beuth', 'Crace', 'Dr J. Beuth'],
            ],
          },
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'average',
          current: 1,
          previous: 5,
          target: 'Nothing should be over 1 day old.',
          description: 'There is 1 held unallocated report over 1 day. (1 from Garema)',
          history: ['good', 'good', 'good', 'good', 'good', 'average', 'average', 'average'],
          trend: trend(weekLabels(45, 63), [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 5, 1]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'average',
          current: 6,
          previous: 6,
          target: 'All need to be actioned within 7 days.',
          description: 'There are 6 e-Referrals over 7 day. (Garema)',
          history: ['good', 'good', 'good', 'good', 'good', 'average', 'average', 'average'],
          trend: trend(weekLabels(45, 63), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 6, 6]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 169, 177, 182],
            mode: 'maxAge',
          },
          // Same 6 Garema entries as Report #62's own table, now 5 days
          // older still. The status text printed on this report's own
          // screen was fuller than before ("removed / Invalid namespace
          // address of receiving facility" in full) — only that status
          // counts toward this tracker; everything else on the same
          // screen (blank status, "Waiting for Acknowledgement…") is
          // already actioned, just not yet accepted, and doesn't count —
          // confirmed this report none of YourGP's own rows carry that
          // status, so YourGP contributes 0.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's eReferrals over 7 days (Garema)",
            columns: [
              { label: 'Date' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Messaging Provider' },
              { label: 'Status' }, { label: 'Details' }, { label: 'Location' },
            ],
            rows: [
              ['2026-05-12', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace address of receiving facility', 'Garema'],
              ['2026-05-18', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace address of receiving facility', 'Garema'],
              ['2026-05-25', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace address of receiving facility', 'Garema'],
              ['2026-05-26', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace address of receiving facility', 'Garema'],
              ['2026-05-26', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace address of receiving facility', 'Garema'],
              ['2026-05-27', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace address of receiving facility', 'Garema'],
            ],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 1,
          previous: 0,
          target: 0,
          status: 'average',
          history: ['good', 'good', 'average', 'good', 'average', 'average', 'good', 'average'],
          clinics: [
            { clinic: 'Crace', current: 1, previous: 0, status: 'average', history4: ['good', 'good', 'average', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'average', 'average', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 0,
          previous: 0,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['average', 'good', 'good', 'good'] },
          ],
        },
      ],

      patientClaiming: {
        label: 'Patient Claiming',
        subtitle: 'Patients who have not received their rebates since 25th August 2025',
        current: 109,
        currentAmount: 10999.65,
        note: null,
        clinics: [
          { clinic: 'Crace', patients: 17, amount: 2379.20 },
          { clinic: 'Crace4Kids', patients: 44, amount: 3759.00 },
          { clinic: 'Denman', patients: 36, amount: 3479.85 },
          { clinic: 'Lyneham', patients: 12, amount: 1381.60 },
        ],
        trend4: {
          labels: ['R60 (20 Oct)', 'R61 (27 Oct)', 'R62 (3 Nov)', 'R63 (10 Nov)'],
          patients: [105, 104, 107, 109],
          amounts: [10659.45, 10385.90, 10605.15, 10999.65],
        },
      },

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise', value: 2, status: 'average' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments (Nil)', value: 0, status: 'good' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 5, status: 'average' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #55 and still absent in Reports #56 through #63.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: null,
          current: null,
          target: 'Less than 5.',
          olderReportOnly: true,
          note: 'Tracked with its own traffic light and trend chart through Report #53 (current position 24); by Report #55 it still appears in the raw HotDoc widget (3), by Report #56 (2), Report #57 (4), Report #58, Report #59 (1), Report #60 (7), Report #61 (12) and Report #62 (17) too — still no dedicated tracker card. Not provided for Report #63 either.',
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'average',
          current: 68,
          previous: 69,
          target: 'Less than 50.',
          trend: trend(weekLabels(45, 63), [113, 107, 79, 86, 101, 121, 125, 145, 123, 83, 88, 30, 47, 54, 43, 69, 64, 69, 68]),
          // Confirmed directly as 68/8 against HotDoc's own "Results
          // Activity" screen (To Call/Unresolved tabs). The three exported
          // PDFs' own row counts only sum to 67, one short of the 68
          // badge — same minor headline-vs-list mismatch Report #62 had
          // (69 badge, 68 found).
          trendSecondary: {
            // "Calls attempted" — each row's Attempts group has 4 icons in
            // this export (envelope, @, phone handset, document); the
            // phone handset is the 3rd of the 4 (re-rendered the PDFs at
            // 400dpi to confirm the icon order unambiguously, since a
            // flattened text read can't distinguish them). Summed the 3rd
            // number across all 67 found rows: 12 (To_Call_4) + 23
            // (To_Call_5) + 23 (To_Call_6) = 58.
            name: 'Calls attempted',
            values: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 40, 35, 58],
          },
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'average',
          current: 8,
          previous: 12,
          target: 'Less than 10.',
          trend: trend(weekLabels(45, 63), [1, 3, 4, 2, 4, 14, 20, 21, 3, 13, 8, 8, 20, 27, 14, 17, 20, 12, 8]),
        },
      ],
      hotdocCommentary: 'The trend needs attention!',
    },

    // Report #64 — built from standalone screenshots, same as #63.
    // Tracking period 9th-13th Nov 2026 (Mon-Fri), snapshot Tue 17th Nov
    // 2026 (today) — confirmed independently from Medicare Rejections,
    // Patient Claiming's own date filter, and the HotDoc/Held Billings
    // screens' own "Currently logged in" timestamp footer.
    64: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'good',
          current: 5,
          previous: 8,
          target: '0 claims older than 7 days.',
          description: 'There are 0 claims older than 7 days.',
          history: ['average', 'atrisk', 'atrisk', 'atrisk', 'good', 'average', 'average', 'good'],
          trend: trend(weekLabels(46, 64), [2, 3, 11, 17, 6, 8, 6, 8, 13, 2, 2, 7, 18, 20, 25, 2, 4, 8, 5]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [null, 2, 2, 11, 5, 5, 3, 1, 7, 1, 0, 1, 14, 15, 16, 0, 3, 2, 0],
            mode: 'overdueCount',
          },
          // Built from standalone screenshots of Best Practice's own
          // online-claiming screen. The old persisting Garema claim
          // (W2617@) has disappeared from this report's own Garema
          // screen entirely — read as finally resolved, not carried
          // forward. Correlation ID wasn't legible enough to transcribe
          // confidently this time, so left out rather than guessed at.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's claims (Best Practice online claiming)",
            columns: [
              { label: 'Date' }, { label: 'Claim ID' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Type' },
              { label: 'Vouchers', num: true }, { label: 'Services', num: true }, { label: 'Amount claimed', num: true },
              { label: 'Paid (this claim)', num: true }, { label: 'Paid (total)', num: true }, { label: 'Adjustment', num: true }, { label: 'Refund', num: true },
              { label: 'Amount owing', num: true }, { label: 'Status' },
            ],
            rows: [
              ['10/11/2026', 'F1271@', 'Dr Tom Wigglesworth', 'Crace4Kids', 'Medicare', 3, 8, '$774.95', '$438.75', '$438.75', '$0.00', '$0.00', '$336.20', 'Received'],
              ['10/11/2026', 'P6067@', 'Dr Sarah Lee', 'Crace', 'DVA', 1, 1, '$77.95', '$0.00', '$0.00', '$0.00', '$0.00', '$77.95', 'Unpaid'],
              ['10/11/2026', 'E6840@', 'Dr Samuel Primrose', 'Crace4Kids', 'DVA', 1, 2, '$78.20', '$0.00', '$0.00', '$0.00', '$0.00', '$78.20', 'Received'],
              ['10/11/2026', 'D3974@', 'Dr James Manley', 'Denman', 'Medicare', 8, 18, '$674.30', '$506.20', '$506.20', '$0.00', '$0.00', '$168.10', 'Unpaid'],
              ['11/11/2026', 'E6741@', 'Dr Tom Wigglesworth', 'Crace4Kids', 'Medicare', 8, 18, '$732.90', '$0.00', '$0.00', '$0.00', '$0.00', '$732.90', 'Unpaid'],
              ['16/11/2026', 'D2251@', 'Dr Felicity Donaghy', 'Garema Place Surgery', 'Medicare', 2, 4, '$232.90', '$0.00', '$0.00', '$0.00', '$0.00', '$232.90', 'Unpaid'],
            ],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 4,
          previous: 2,
          target: '0.',
          description: 'There are 4 uncompleted appointments.',
          history: ['good', 'good', 'good', 'good', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(46, 64), [0, 0, 0, 1, 4, 0, 0, 1, 2, 0, 0, 0, 0, 0, 0, 2, 2, 2, 4]),
          // Two new YourGP entries this report — the first time YourGP's
          // own "Uncompleted appointments" screen hasn't been empty in
          // several reports — alongside the same two persisting Garema
          // entries as always.
          rawDataTable: {
            overdueRule: { always: true },
            caption: "This week's uncompleted appointments (Best Practice)",
            columns: [
              { label: 'Patient' }, { label: 'Doctor' }, { label: 'Location' }, { label: 'Appointment date' },
              { label: 'Appointment time' }, { label: 'Type' }, { label: 'Status' }, { label: 'Notes' },
            ],
            rows: [
              ['', 'Dr W. Fong', 'Crace', '2026-10-07', '2:30 PM', 'Express Grey', 'At billing', ''],
              ['', 'Dr R. Ibrahim', 'Crace4Kids', '2026-10-12', '12:40 PM', 'Procedure dr+theatre', 'At billing', ''],
              ['', 'Dr F. Donaghy', 'Garema Place Surgery', '2026-08-19', '12:00 PM', 'Standard appt.', 'At billing', ''],
              ['', 'Dr L. Goodchild', 'Garema Place Surgery', '2026-08-20', '12:30 PM', 'Long appt.', 'At billing', ''],
            ],
          },
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'good',
          current: 7,
          previous: 7,
          target: 'None over 14 days.',
          description: 'There are 0 held billings over 14 days.',
          history: ['good', 'average', 'average', 'average', 'average', 'average', 'average', 'good'],
          trend: trend(weekLabels(46, 64), [3, 6, 6, 8, 7, 5, 3, 4, 6, 5, 4, 4, 9, 11, 12, 10, 3, 7, 7]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, 2, 1, null, 1, 1, 0, 1, 1, 3, 0, 0, 0, 3, 3, 1, 1, 2, 0],
            mode: 'overdueCount',
          },
          // Garema's own "Held accounts" screen is completely empty this
          // report — the long-persisting [patient] entry is gone too,
          // same pattern as Medicare Rejections' old Garema claim.
          // Provider confirmed for every row this time (unlike earlier
          // reports' gaps).
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 14 },
            caption: "This week's held accounts (Best Practice)",
            columns: [
              { label: 'Date' }, { label: 'Invoice No' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Total', num: true },
            ],
            rows: [
              ['05/11/2026', '1630629', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
              ['05/11/2026', '1631571', '', 'Dr Reiham Ibrahim', 'YourGP', '$0.00'],
              ['09/11/2026', '1632347', '', 'Dr Hayden Henry', 'YourGP', '$123.00'],
              ['10/11/2026', '1632444', '', 'YourGP', 'YourGP', '$6.50'],
              ['10/11/2026', '1632661', '', 'Dr John Pyae', 'YourGP', '$1.00'],
              ['12/11/2026', '1633312', '', 'Dr Raymond Liu', 'YourGP', '$1.00'],
              ['12/11/2026', '1634931', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['17/11/2026', '1635108', '', 'Dr William Fong', 'YourGP', '$224.00'],
              ['17/11/2026', '1635205', '', 'Dr Mohammed Asif', 'YourGP', '$1.00'],
              ['17/11/2026', '1635290', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['17/11/2026', '1635373', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
            ],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 0,
          previous: 2,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 0 RTAs older than 7 days.',
          history: ['good', 'average', 'average', 'average', 'good', 'average', 'average', 'good'],
          trend: trend(weekLabels(46, 64), [0, 1, 0, 1, 2, 7, 6, 4, 2, 0, 3, 1, 3, 4, 5, 1, 5, 2, 0]),
          // Every row's Date checked is 16/11 or 17/11, both after this
          // period ends (13th Nov) — confirmed with Kenny that this
          // genuinely means 0 counted this week, all 7 going to the
          // reference table. Location column wasn't present on this
          // export, unlike Report #63's, so left out rather than guessed.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date checked', thresholdDays: 7, inclusive: true },
            caption: "This week's Reception to Advise (Best Practice)",
            columns: [
              { label: 'Date checked' }, { label: 'Patient' }, { label: 'Report name' }, { label: 'Complete' },
            ],
            rows: [
              ['16/11/2026', '', '', 'No'],
              ['16/11/2026', '', '', 'No'],
              ['16/11/2026', '', '', 'No'],
              ['17/11/2026', '', '', 'Yes'],
              ['17/11/2026', '', '', 'Yes'],
              ['17/11/2026', '', '', 'Yes'],
              ['17/11/2026', '', '', 'Yes'],
            ],
          },
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 1,
          target: 'Nothing should be over 1 day old.',
          description: 'There are 0 held unallocated reports over 1 day.',
          history: ['good', 'good', 'good', 'good', 'average', 'average', 'average', 'good'],
          trend: trend(weekLabels(46, 64), [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 5, 1, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'average',
          current: 6,
          previous: 6,
          target: 'All need to be actioned within 7 days.',
          description: 'There are 6 e-Referrals over 7 day. (Garema)',
          history: ['good', 'good', 'good', 'good', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(46, 64), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 6, 6, 6]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 169, 177, 182, 189],
            mode: 'maxAge',
          },
          // Same 6 Garema entries as Report #63, now 7 days older still.
          // Two new YourGP rows also carry the "removed/Invalid namespace"
          // status this time ([patient A], [patient B]), but both are
          // dated 17/11 — after this period ends — so they're next-period
          // bleed-through, not counted, same treatment as Reception to
          // Advise's own bleed-through rows this report.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's eReferrals over 7 days (Garema)",
            columns: [
              { label: 'Date' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Messaging Provider' },
              { label: 'Status' }, { label: 'Details' }, { label: 'Location' },
            ],
            rows: [
              ['2026-05-12', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace address of receiving facility', 'Garema'],
              ['2026-05-18', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace address of receiving facility', 'Garema'],
              ['2026-05-25', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace address of receiving facility', 'Garema'],
              ['2026-05-26', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace address of receiving facility', 'Garema'],
              ['2026-05-26', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace address of receiving facility', 'Garema'],
              ['2026-05-27', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace address of receiving facility', 'Garema'],
              ['17/11/2026', '', 'Dr Vanessa Thom', 'HealthLink', 'removed', 'Invalid namespace address of receiving facility', 'YourGP'],
              ['17/11/2026', '', 'Dr Penny Gosling', 'HealthLink', 'removed', 'Invalid namespace address of receiving facility', 'YourGP'],
            ],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 0,
          previous: 1,
          target: 0,
          status: 'good',
          history: ['good', 'average', 'good', 'average', 'average', 'good', 'average', 'good'],
          clinics: [
            { clinic: 'Crace', current: 0, previous: 1, status: 'good', history4: ['good', 'average', 'average', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['average', 'average', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 1,
          previous: 0,
          target: 0,
          clinics: [
            { clinic: 'Crace', current: 1, previous: 0, status: 'average', history4: ['good', 'good', 'good', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
      ],

      patientClaiming: {
        label: 'Patient Claiming',
        subtitle: 'Patients who have not received their rebates since 25th August 2025',
        current: 110,
        currentAmount: 11126.75,
        note: null,
        clinics: [
          { clinic: 'Crace', patients: 19, amount: 2626.90 },
          { clinic: 'Crace4Kids', patients: 44, amount: 3799.00 },
          { clinic: 'Denman', patients: 36, amount: 3479.85 },
          { clinic: 'Lyneham', patients: 11, amount: 1221.00 },
        ],
        trend4: {
          labels: ['R61 (27 Oct)', 'R62 (3 Nov)', 'R63 (10 Nov)', 'R64 (17 Nov)'],
          patients: [104, 107, 109, 110],
          amounts: [10385.90, 10605.15, 10999.65, 11126.75],
        },
      },

      atAGlance: [
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 0, status: 'good' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments', value: 1, status: 'average' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 5, status: 'average' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #55 and still absent in Reports #56 through #64.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: null,
          current: null,
          target: 'Less than 5.',
          olderReportOnly: true,
          note: 'Tracked with its own traffic light and trend chart through Report #53 (current position 24); by Report #55 it still appears in the raw HotDoc widget (3), by Report #56 (2), Report #57 (4), Report #58, Report #59 (1), Report #60 (7), Report #61 (12) and Report #62 (17) too — still no dedicated tracker card. Not provided for Reports #63 or #64 either.',
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          // Below the "Less than 50" target this report (unlike Reports
          // #59-63, all of which sat above it) — scored Green here.
          status: 'good',
          current: 27,
          previous: 68,
          target: 'Less than 50.',
          trend: trend(weekLabels(46, 64), [107, 79, 86, 101, 121, 125, 145, 123, 83, 88, 30, 47, 54, 43, 69, 64, 69, 68, 27]),
          // Re-rendered both exported PDFs at 400dpi to confirm the
          // Attempts icon order (envelope, @, phone, document — phone
          // 3rd of 4, same as Report #63's export) and summed the phone
          // count across all 27 rows found, which this time matches the
          // "To Call 27" badge exactly (no mismatch, unlike the last two
          // reports).
          trendSecondary: {
            name: 'Calls attempted',
            values: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, null, 40, 35, 58, 20],
          },
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'average',
          current: 18,
          previous: 8,
          target: 'Less than 10.',
          trend: trend(weekLabels(46, 64), [3, 4, 2, 4, 14, 20, 21, 3, 13, 8, 8, 20, 27, 14, 17, 20, 12, 8, 18]),
        },
      ],
      hotdocCommentary: 'The trend needs attention!',
    },

    // Report #65 — built from standalone screenshots. Tracking period
    // 16th-20th Nov 2026 (Mon-Fri), snapshot Tuesday 24th Nov 2026
    // (today) — confirmed from Garema's own eReferral screen explicitly
    // querying "16/11/2026 to 20/11/2026", Patient Claiming's own date
    // filter, and several screens' own "Currently logged in" footer.
    65: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'average',
          current: 1,
          previous: 5,
          target: '0 claims older than 7 days.',
          description: 'There is 1 claim older than 7 days.',
          history: ['atrisk', 'atrisk', 'atrisk', 'good', 'average', 'average', 'good', 'average'],
          trend: trend(weekLabels(47, 65), [3, 11, 17, 6, 8, 6, 8, 13, 2, 2, 7, 18, 20, 25, 2, 4, 8, 5, 1]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [2, 2, 11, 5, 5, 3, 1, 7, 1, 0, 1, 14, 15, 16, 0, 3, 2, 0, 1],
            mode: 'overdueCount',
          },
          // F1423@ is a genuinely new claim ID, not a previously-tracked
          // persisting one, but it's dated 10/11 — two periods back — and
          // confirmed by Kenny to count regardless. At 14 days old as of
          // this snapshot it clears the >7 day strict threshold. Garema's
          // own screen explicitly queried this period (16/11-20/11) and
          // returned no rows.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's claims (Best Practice online claiming)",
            columns: [
              { label: 'Date' }, { label: 'Claim ID' }, { label: 'Correlation ID' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Type' },
              { label: 'Vouchers', num: true }, { label: 'Services', num: true }, { label: 'Amount claimed', num: true },
              { label: 'Paid (this claim)', num: true }, { label: 'Paid (total)', num: true }, { label: 'Adjustment', num: true }, { label: 'Refund', num: true },
              { label: 'Amount owing', num: true }, { label: 'Status' },
            ],
            rows: [
              ['10/11/2026', 'F1423@', 'BPS05736d068ebed2d244138', 'Dr Sarah Lee', 'Crace', 'Medicare', 1, 1, '$77.95', '$0.00', '$0.00', '$0.00', '$0.00', '$77.95', 'Received'],
              ['23/11/2026', 'G0680@', 'BPS057367e10d6364649485f', 'Dr Penny Gosling', 'Crace4Kids', 'DVA', 2, 4, '$348.55', '$0.00', '$0.00', '$0.00', '$0.00', '$348.55', 'Unpaid'],
              ['23/11/2026', 'G1221@', 'BPS057361edbb110fd654b0e', 'Dr Kristy Muir', 'Crace4Kids', 'DVA', 2, 4, '$271.70', '$0.00', '$0.00', '$0.00', '$0.00', '$271.70', 'Unpaid'],
              ['23/11/2026', 'G2051@', 'BPS0573692c3a6094aee45da', 'Dr Raymond Liu', 'Crace4Kids', 'DVA', 2, 2, '$1,048.70', '$0.00', '$0.00', '$0.00', '$0.00', '$1,048.70', 'Unpaid'],
              ['23/11/2026', 'G2076@', 'BPS0573619ddb5e4b0ef4614', 'Dr John Pyae', 'Crace4Kids', 'DVA', 4, 5, '$1,651.25', '$1,154.20', '$1,154.20', '$0.00', '$0.00', '$497.05', 'Received'],
              ['23/11/2026', 'G2860@', 'BPS057361df5dbdb6b2041ee', 'Dr Tom Wigglesworth', 'Crace4Kids', 'DVA', 2, 2, '$1,048.70', '$538.00', '$538.00', '$0.00', '$0.00', '$510.70', 'Received'],
              ['23/11/2026', 'M5297@', 'BPS05736ae0439a41bb14d24', 'Dr Elliott Missen', 'Denman', 'Medicare', 7, 14, '$740.20', '$0.00', '$0.00', '$0.00', '$0.00', '$740.20', 'Unpaid'],
              ['23/11/2026', 'M9185@', 'BPS0573629ae024af41c4f25', 'Dr Raymond Liu', 'Crace4Kids', 'Medicare', 5, 10, '$404.40', '$0.00', '$0.00', '$0.00', '$0.00', '$404.40', 'Unpaid'],
              ['23/11/2026', 'N4274@', 'BPS057367719f41287b14709', 'Dr Tom Wigglesworth', 'Crace4Kids', 'Medicare', 2, 4, '$235.55', '$0.00', '$0.00', '$0.00', '$0.00', '$235.55', 'Unpaid'],
              ['23/11/2026', 'N8462@', 'BPS057364a8e93c4893b4de2', 'Dr Lisa Bron', 'Crace4Kids', 'Medicare', 3, 6, '$263.60', '$0.00', '$0.00', '$0.00', '$0.00', '$263.60', 'Unpaid'],
            ],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 2,
          previous: 4,
          target: '0.',
          description: 'There are 2 uncompleted appointments.',
          history: ['good', 'good', 'good', 'average', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(47, 65), [0, 0, 1, 4, 0, 0, 1, 2, 0, 0, 0, 0, 0, 0, 2, 2, 2, 4, 2]),
          // YourGP's screen is empty again — the 2 new entries from last
          // report ([patient A], [patient B]) are gone, leaving
          // just the same 2 persisting Garema entries as always.
          rawDataTable: {
            overdueRule: { always: true },
            caption: "This week's uncompleted appointments (Best Practice)",
            columns: [
              { label: 'Patient' }, { label: 'Doctor' }, { label: 'Location' }, { label: 'Appointment date' },
              { label: 'Appointment time' }, { label: 'Type' }, { label: 'Status' }, { label: 'Notes' },
            ],
            rows: [
              ['', 'Dr F. Donaghy', 'Garema Place Surgery', '2026-08-19', '12:00 PM', 'Standard appt.', 'At billing', ''],
              ['', 'Dr L. Goodchild', 'Garema Place Surgery', '2026-08-20', '12:30 PM', 'Long appt.', 'At billing', ''],
            ],
          },
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 16,
          previous: 7,
          target: 'None over 14 days.',
          description: 'There is 1 held billings over 14 days.',
          history: ['average', 'average', 'average', 'average', 'average', 'average', 'good', 'average'],
          trend: trend(weekLabels(47, 65), [6, 6, 8, 7, 5, 3, 4, 6, 5, 4, 4, 9, 11, 12, 10, 3, 7, 7, 16]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [2, 1, null, 1, 1, 0, 1, 1, 3, 0, 0, 0, 3, 3, 1, 1, 2, 0, 1],
            mode: 'overdueCount',
          },
          // Garema's screen is completely empty again. Most of Report
          // #64's YourGP rows are gone (resolved) — only [patient]
          // persists (now 19 days old, overdue) — and two
          // rows that were next-period bleed-through last report
          // ([patient A], [patient B]) are now legitimately
          // in-period here. [patient]'s old claim (invoice
          // 1629536) is gone; this is a brand-new claim of hers (1635689).
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 14 },
            caption: "This week's held accounts (Best Practice)",
            columns: [
              { label: 'Date' }, { label: 'Invoice No' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Total', num: true },
            ],
            rows: [
              ['05/11/2026', '1630629', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
              ['17/11/2026', '1635108', '', 'Dr William Fong', 'YourGP', '$224.00'],
              ['17/11/2026', '1635205', '', 'Dr Mohammed Asif', 'YourGP', '$1.00'],
              ['17/11/2026', '1635689', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['18/11/2026', '1635735', '', 'Dr William Fong', 'YourGP', '$168.10'],
              ['18/11/2026', '1635935', '', 'Dr John Deery', 'YourGP', '$123.00'],
              ['18/11/2026', '1635968', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$0.00'],
              ['18/11/2026', '1636042', '', 'Dr Roslyn Mackenzie', 'YourGP', '$1.00'],
              ['19/11/2026', '1636560', '', 'Dr Samuel Primrose', 'YourGP', '$224.00'],
              ['19/11/2026', '1636595', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
              ['19/11/2026', '1636596', '', 'Dr John Deery', 'YourGP', '$123.00'],
              ['20/11/2026', '1637190', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['20/11/2026', '1637226', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['20/11/2026', '1637233', '', 'Dr Reiham Ibrahim', 'YourGP', '$560.00'],
              ['20/11/2026', '1637239', '', 'Dr Reiham Ibrahim', 'YourGP', '$224.45'],
              ['20/11/2026', '1637398', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['23/11/2026', '1637629', '', 'Dr Chi So', 'YourGP', '$1.00'],
              ['23/11/2026', '1637706', '', 'Dr William Fong', 'YourGP', '$45.05'],
              ['23/11/2026', '1637738', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
              ['24/11/2026', '1638134', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['24/11/2026', '1638420', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['24/11/2026', '1638444', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
            ],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 2,
          previous: 0,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 0 RTAs older than 7 days.',
          history: ['average', 'average', 'average', 'good', 'average', 'average', 'good', 'good'],
          trend: trend(weekLabels(47, 65), [1, 0, 1, 2, 7, 6, 4, 2, 0, 3, 1, 3, 4, 5, 1, 5, 2, 0, 2]),
          rawDataTable: {
            overdueRule: { dateColumn: 'Date checked', thresholdDays: 7, inclusive: true },
            caption: "This week's Reception to Advise (Best Practice)",
            columns: [
              { label: 'Attempts', num: true }, { label: 'Date checked' }, { label: 'Patient' }, { label: 'Location' },
            ],
            rows: [
              [1, '20/11/2026', '', 'Lyneham'],
              [1, '20/11/2026', '', 'Lyneham'],
              [1, '21/11/2026', '', 'Crace'],
              [2, '21/11/2026', '', 'Crace'],
              [1, '23/11/2026', '', 'Denman'],
              [0, '24/11/2026', '', 'Crace4Kids'],
            ],
          },
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'average',
          current: 1,
          previous: 1,
          target: 'Nothing should be over 1 day old.',
          description: 'There is 1 held unallocated report over 1 day. ([patient], YourGP)',
          history: ['good', 'good', 'good', 'average', 'average', 'average', 'good', 'average'],
          // `current` on this tracker has always meant the over-1-day
          // count specifically (confirmed again this report), not the
          // size of the whole unallocated queue. This week's one entry
          // is a genuinely old outlier (12th May 2026, ~196 days) sitting
          // in an otherwise 0-1-day-old queue — patient-matched already,
          // just never assigned to a user. Garema's own screen explicitly
          // queried this period (16/11-20/11) and returned no rows.
          trend: trend(weekLabels(47, 65), [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 5, 1, 0, 1]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'average',
          current: 1,
          previous: 6,
          target: 'All need to be actioned within 7 days.',
          description: 'There is 1 e-Referral over 7 day. (Garema)',
          history: ['good', 'good', 'good', 'average', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(47, 65), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 6, 6, 6, 1]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 169, 177, 182, 189, 196],
            mode: 'maxAge',
          },
          // 5 of the 6 persisting Garema entries have resolved — only
          // [patient] remains (confirmed with Kenny: "only one, the
          // rest have been actioned"). YourGP's own 3 rows this report
          // all carry a blank status (no "removed/Invalid namespace"),
          // so none qualify.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's eReferrals over 7 days (Garema)",
            columns: [
              { label: 'Date' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Messaging Provider' },
              { label: 'Status' }, { label: 'Details' }, { label: 'Location' },
            ],
            rows: [
              ['2026-05-12', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace address of receiving facility', 'Garema'],
            ],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 2,
          previous: 0,
          target: 0,
          status: 'average',
          history: ['average', 'good', 'average', 'average', 'good', 'average', 'good', 'average'],
          // New source this report — a file-explorer screenshot of the
          // actual pending-fax folders per clinic. Only files dated
          // inside this period (16th-20th Nov) count; Lyneham's own 2
          // files and 4 of Crace's 6 are dated 23rd-24th Nov (next
          // period), excluded. Denman had no files shown at this folder
          // level — confirmed with Kenny to treat as 0 rather than check
          // its own nested "Denman" subfolder.
          clinics: [
            { clinic: 'Crace', current: 2, previous: 1, status: 'average', history4: ['good', 'average', 'average', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['average', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 3,
          previous: 1,
          target: 0,
          // Same file-explorer approach — but here a file sitting from
          // before the period (Crace's 12th Nov one) still counts as a
          // persisting unresolved item, confirmed with Kenny, unlike
          // Faxes Out Folder where only in-period dates were at issue.
          clinics: [
            { clinic: 'Crace', current: 2, previous: 1, status: 'average', history4: ['good', 'good', 'average', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 1, previous: 0, status: 'average', history4: ['good', 'good', 'good', 'average'] },
          ],
        },
      ],

      patientClaiming: {
        label: 'Patient Claiming',
        subtitle: 'Patients who have not received their rebates since 25th August 2025',
        current: 110,
        currentAmount: 11100.20,
        note: null,
        clinics: [
          { clinic: 'Crace', patients: 19, amount: 2640.35 },
          { clinic: 'Crace4Kids', patients: 44, amount: 3759.00 },
          { clinic: 'Denman', patients: 36, amount: 3479.85 },
          { clinic: 'Lyneham', patients: 11, amount: 1221.00 },
        ],
        trend4: {
          labels: ['R62 (3 Nov)', 'R63 (10 Nov)', 'R64 (17 Nov)', 'R65 (24 Nov)'],
          patients: [107, 109, 110, 110],
          amounts: [10605.15, 10999.65, 11126.75, 11100.20],
        },
      },

      atAGlance: [
        // Filter methodology confirmed this report, to reuse going
        // forward: Doctor to Advise = action "Doctor to advise", status
        // "Nil status". Urgent (Unbooked) Appointments = action "Urgent
        // appointment", status "Nil status". Receptionist to Advise
        // (Contacted) = action "Reception to advise", status "Contacted".
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 0, status: 'good' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments', value: 5, status: 'average' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 1, status: 'average' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #55 and still absent in Reports #56 through #65.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: null,
          current: null,
          target: 'Less than 5.',
          olderReportOnly: true,
          note: 'Tracked with its own traffic light and trend chart through Report #53 (current position 24); by Report #55 it still appears in the raw HotDoc widget (3), by Report #56 (2), Report #57 (4), Report #58, Report #59 (1), Report #60 (7), Report #61 (12) and Report #62 (17) too — still no dedicated tracker card. Not provided for Reports #63, #64 or #65 either.',
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'good',
          current: 48,
          previous: 27,
          target: 'Less than 50.',
          trend: trend(weekLabels(47, 65), [79, 86, 101, 121, 125, 145, 123, 83, 88, 30, 47, 54, 43, 69, 64, 69, 68, 27, 48]),
          // Current figure updated from the 46 shown on a cropped badge
          // screenshot to 48, matching the two exported PDFs' own row
          // count exactly (confirmed with Kenny). Re-rendered both at
          // 400dpi to confirm the same icon order as prior reports
          // (envelope, @, phone, document — phone 3rd of 4) and summed
          // the phone count across all 48 rows.
          trendSecondary: {
            name: 'Calls attempted',
            values: [null, null, null, null, null, null, null, null, null, null, null, null, null, null, 40, 35, 58, 20, 38],
          },
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'average',
          current: 23,
          previous: 18,
          target: 'Less than 10.',
          trend: trend(weekLabels(47, 65), [4, 2, 4, 14, 20, 21, 3, 13, 8, 8, 20, 27, 14, 17, 20, 12, 8, 18, 23]),
        },
      ],
      hotdocCommentary: 'The trend needs attention!',
    },

    // Report #66 — tracking period 23rd-27th Nov 2026 (Mon-Fri), snapshot
    // Tuesday 1st Dec 2026, confirmed from Best Practice's own clock
    // (GPcloud session) and the SLIDE screenshot's taskbar. YourGP rows
    // read directly from Best Practice via GPcloud; Garema rows from the
    // Garema ygpapp reports (refreshed 1 Dec 2026). Every figure
    // confirmed with Joshua, who took over this process from Atif.
    66: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'average',
          current: 7,
          previous: 1,
          target: '0 claims older than 7 days.',
          description: 'There is 1 claim older than 7 days.',
          history: ['atrisk', 'atrisk', 'good', 'average', 'average', 'good', 'average', 'average'],
          trend: trend(weekLabels(48, 66), [11, 17, 6, 8, 6, 8, 13, 2, 2, 7, 18, 20, 25, 2, 4, 8, 5, 1, 7]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [2, 11, 5, 5, 3, 1, 7, 1, 0, 1, 14, 15, 16, 0, 3, 2, 0, 1, 1],
            mode: 'overdueCount',
          },
          // F1423@ (10/11) persists from Report #65 and is the only claim
          // over 7 days. The six 24th/26th Nov claims are in-period but
          // under the threshold. All of Report #65's 23rd Nov claims have
          // cleared. Everything dated 30th Nov / 1st Dec is next-period
          // and splits into the reference table automatically. Garema's
          // own online-claims report (1-30 Nov) returned no rows.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's claims (Best Practice online claiming)",
            columns: [
              { label: 'Date' }, { label: 'Claim ID' }, { label: 'Correlation ID' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Type' },
              { label: 'Vouchers', num: true }, { label: 'Services', num: true }, { label: 'Amount claimed', num: true },
              { label: 'Paid (this claim)', num: true }, { label: 'Paid (total)', num: true }, { label: 'Adjustment', num: true }, { label: 'Refund', num: true },
              { label: 'Amount owing', num: true }, { label: 'Status' },
            ],
            rows: [
              ['10/11/2026', 'F1423@', 'BPS05736d068ebed2d244138', 'Dr Sarah Lee', 'Crace', 'Medicare', 1, 1, '$77.95', '$0.00', '$0.00', '$0.00', '$0.00', '$77.95', 'Received'],
              ['24/11/2026', 'B5039@', 'BPS05736fd06b4757e9a454a', 'Dr Belinda Glasson', 'Lyneham', 'Medicare', 1, 3, '$135.95', '$0.00', '$0.00', '$0.00', '$0.00', '$135.95', 'Received'],
              ['24/11/2026', 'B5053@', 'BPS0573620b079387f2a4f92', 'Dr Roslyn Mackenzie', 'Crace4Kids', 'Medicare', 1, 3, '$271.20', '$0.00', '$0.00', '$0.00', '$0.00', '$271.20', 'Received'],
              ['24/11/2026', 'B4826@', 'BPS05736cc07bf43e8754414', 'Dr Sheahan Ranasinghe', 'Crace4Kids', 'Medicare', 1, 3, '$135.95', '$0.00', '$0.00', '$0.00', '$0.00', '$135.95', 'Received'],
              ['26/11/2026', 'M1927@', 'BPS057368ced4e7ef23e45b0', 'Dr Penny Gosling', 'Crace4Kids', 'DVA', 1, 2, '$126.55', '$0.00', '$0.00', '$0.00', '$0.00', '$126.55', 'Received'],
              ['26/11/2026', 'M9743@', 'BPS05736f0fcf92240944534', 'Dr Samuel Primrose', 'Crace4Kids', 'DVA', 3, 6, '$181.75', '$156.40', '$156.40', '$0.00', '$0.00', '$25.35', 'Received'],
              ['26/11/2026', 'W4805@', 'BPS05736aabdd7d8eafe43dc', 'Dr William Fong', 'Crace', 'Medicare', 8, 16, '$482.65', '$286.50', '$286.50', '$0.00', '$0.00', '$196.15', 'Received'],
              ['30/11/2026', 'T6373@', 'BPS05736a181627a2bbf42cd', 'Dr Mara Matic', 'Crace4Kids', 'Medicare', 4, 8, '$233.05', '$0.00', '$0.00', '$0.00', '$0.00', '$233.05', 'Unpaid'],
              ['01/12/2026', 'T7369@', 'BPS05736dad85567e8da44c5', 'Dr Tom Mills', 'Crace', 'DVA', 3, 6, '$365.50', '$0.00', '$0.00', '$0.00', '$0.00', '$365.50', 'Unpaid'],
              ['01/12/2026', 'T7714@', 'BPS05736d299b1aea3d443fc', 'Dr Mano Selvanathan', 'Lyneham', 'DVA', 1, 2, '$193.50', '$0.00', '$0.00', '$0.00', '$0.00', '$193.50', 'Unpaid'],
              ['01/12/2026', 'T8799@', 'BPS057366c3ee5de66744e7d', 'Dr Sheahan Ranasinghe', 'Crace4Kids', 'DVA', 1, 2, '$78.20', '$0.00', '$0.00', '$0.00', '$0.00', '$78.20', 'Unpaid'],
              ['01/12/2026', 'E7517@', 'BPS05736aea00a12b74344bc', "Dr Kathleen O'Brien", 'Denman', 'Medicare', 1, 2, '$67.45', '$0.00', '$0.00', '$0.00', '$0.00', '$67.45', 'Unpaid'],
              ['01/12/2026', 'E9163@', 'BPS057368a5a826bbae248be', 'Dr Penny Gosling', 'Crace4Kids', 'Medicare', 2, 4, '$277.60', '$0.00', '$0.00', '$0.00', '$0.00', '$277.60', 'Unpaid'],
              ['01/12/2026', 'G6675@', 'BPS05736dee1b218ca1f48dd', 'Dr Janine Kelly', 'Crace', 'Medicare', 1, 2, '$67.45', '$0.00', '$0.00', '$0.00', '$0.00', '$67.45', 'Unpaid'],
              ['01/12/2026', 'G6328@', 'BPS057365217b6d447e349d1', 'Dr Freya Ashman', 'Lyneham', 'Medicare', 2, 4, '$134.90', '$0.00', '$0.00', '$0.00', '$0.00', '$134.90', 'Unpaid'],
              ['01/12/2026', 'G6701@', 'BPS05736bee9c34104d94820', 'Dr Frederick Chung', 'Lyneham', 'Medicare', 2, 4, '$134.90', '$0.00', '$0.00', '$0.00', '$0.00', '$134.90', 'Unpaid'],
              ['01/12/2026', 'G7294@', 'BPS05736ec94e257fa2a4a9a', 'Dr Ian Chan', 'Crace', 'Medicare', 1, 2, '$67.45', '$0.00', '$0.00', '$0.00', '$0.00', '$67.45', 'Unpaid'],
              ['01/12/2026', 'H3840@', 'BPS05736a3a8c918e3474768', 'Dr Adam Wiley', 'Denman', 'Medicare', 2, 4, '$137.55', '$0.00', '$0.00', '$0.00', '$0.00', '$137.55', 'Unpaid'],
              ['01/12/2026', 'H3895@', 'BPS057369af978d35dbf4a9c', 'Dr Vanessa Thorn', 'Crace4Kids', 'Medicare', 2, 4, '$56.10', '$0.00', '$0.00', '$0.00', '$0.00', '$56.10', 'Unpaid'],
              ['01/12/2026', 'H4290@', 'BPS057360e52dd0df98243b7', 'Dr Mara Matic', 'Crace4Kids', 'Medicare', 6, 12, '$496.35', '$0.00', '$0.00', '$0.00', '$0.00', '$496.35', 'Unpaid'],
              ['01/12/2026', 'H4205@', 'BPS05736675f9544197244eb', 'Dr Lisa Bron', 'Crace4Kids', 'Medicare', 4, 10, '$800.35', '$0.00', '$0.00', '$0.00', '$0.00', '$800.35', 'Unpaid'],
              ['01/12/2026', 'H5628@', 'BPS05736243a80d89ddb4372', 'Dr Belinda Glasson', 'Lyneham', 'Medicare', 3, 6, '$709.35', '$0.00', '$0.00', '$0.00', '$0.00', '$709.35', 'Unpaid'],
              ['01/12/2026', 'H7747@', 'BPS05736c83d4b8c8f474b73', 'Dr Kristy Muir', 'Crace4Kids', 'Medicare', 1, 2, '$28.05', '$0.00', '$0.00', '$0.00', '$0.00', '$28.05', 'Unpaid'],
              ['01/12/2026', 'H7552@', 'BPS05736b299d46f936b4e92', 'Dr Frederick Chung', 'Lyneham', 'Medicare', 1, 2, '$67.45', '$0.00', '$0.00', '$0.00', '$0.00', '$67.45', 'Unpaid'],
              ['01/12/2026', 'H7758@', 'BPS0573638c64502571b4f1e', 'Dr Mano Selvanathan', 'Lyneham', 'Medicare', 5, 10, '$258.45', '$0.00', '$0.00', '$0.00', '$0.00', '$258.45', 'Unpaid'],
              ['01/12/2026', 'H9592@', 'BPS05736985816010905407a', 'Dr Elliott Missen', 'Denman', 'Medicare', 4, 8, '$311.85', '$0.00', '$0.00', '$0.00', '$0.00', '$311.85', 'Unpaid'],
              ['01/12/2026', 'I0161@', 'BPS05736899ccd6242a04407', 'Dr Mel Deery', 'Denman', 'Medicare', 3, 6, '$263.60', '$0.00', '$0.00', '$0.00', '$0.00', '$263.60', 'Unpaid'],
              ['01/12/2026', 'I2041@', 'BPS05736641263b77007c437b', 'Dr Sandeep Pratap', 'Crace', 'Medicare', 3, 6, '$84.15', '$0.00', '$0.00', '$0.00', '$0.00', '$84.15', 'Unpaid'],
              ['01/12/2026', 'I2003@', 'BPS05736dc8527abe53a4f57', 'Dr Sheahan Ranasinghe', 'Crace4Kids', 'Medicare', 3, 6, '$244.40', '$0.00', '$0.00', '$0.00', '$0.00', '$244.40', 'Unpaid'],
            ],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 5,
          previous: 2,
          target: '0.',
          description: 'There are 5 uncompleted appointments.',
          history: ['good', 'good', 'average', 'average', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(48, 66), [0, 1, 4, 0, 0, 1, 2, 0, 0, 0, 0, 0, 0, 2, 2, 2, 4, 2, 5]),
          // Best Practice's own screen defaults to a 1st Nov start date,
          // which hid two older YourGP entries ([patient] 17/09,
          // [patient] 12/10 — the latter is why Report #65 thought
          // she had resolved). Re-run from 1st Jan; Joshua confirmed all
          // five count. Plus the same 2 persisting Garema entries.
          rawDataTable: {
            overdueRule: { always: true },
            caption: "This week's uncompleted appointments (Best Practice)",
            columns: [
              { label: 'Patient' }, { label: 'Doctor' }, { label: 'Location' }, { label: 'Appointment date' },
              { label: 'Appointment time' }, { label: 'Type' }, { label: 'Status' }, { label: 'Notes' },
            ],
            rows: [
              ['', 'Dr F. Donaghy', 'Garema Place Surgery', '2026-08-19', '12:00 PM', 'Standard appt.', 'At billing', ''],
              ['', 'Dr L. Goodchild', 'Garema Place Surgery', '2026-08-20', '12:30 PM', 'Long appt.', 'At billing', ''],
              ['', 'Dr R. Liu', 'Lyneham', '2026-09-17', '10:20 AM', 'Express Grey', 'At billing', ''],
              ['', 'Dr R. Ibrahim', 'Crace4Kids', '2026-10-12', '12:40 PM', 'Procedure dr+theatre', 'At billing', ''],
              ['', 'Dr K. McMahon', 'Crace', '2026-11-26', '8:00 AM', 'Tele VIDEO ADHD', 'With doctor', ''],
            ],
          },
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 19,
          previous: 16,
          target: 'None over 14 days.',
          description: 'There is 1 held billings over 14 days.',
          history: ['average', 'average', 'average', 'average', 'average', 'good', 'average', 'average'],
          trend: trend(weekLabels(48, 66), [6, 8, 7, 5, 3, 4, 6, 5, 4, 4, 9, 11, 12, 10, 3, 7, 7, 16, 19]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [1, null, 1, 1, 0, 1, 1, 3, 0, 0, 0, 3, 3, 1, 1, 2, 0, 1, 1],
            mode: 'overdueCount',
          },
          // Garema's held-account report is empty. [patient]
          // (05/11) persists and is the only one over 14 days. Beverley
          // Ekert's invoice 1637398 now shows 23/11 (Report #65 had it
          // as 20/11) — transcribed as Best Practice shows it today.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 14 },
            caption: "This week's held accounts (Best Practice)",
            columns: [
              { label: 'Date' }, { label: 'Invoice No' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Total', num: true },
            ],
            rows: [
              ['05/11/2026', '1630629', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
              ['17/11/2026', '1635108', '', 'Dr William Fong', 'YourGP', '$224.00'],
              ['18/11/2026', '1635935', '', 'Dr John Deery', 'YourGP', '$123.00'],
              ['18/11/2026', '1635968', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$0.00'],
              ['18/11/2026', '1636042', '', 'Dr Roslyn Mackenzie', 'YourGP', '$1.00'],
              ['19/11/2026', '1636595', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
              ['19/11/2026', '1636596', '', 'Dr John Deery', 'YourGP', '$123.00'],
              ['23/11/2026', '1637398', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['23/11/2026', '1637706', '', 'Dr William Fong', 'YourGP', '$45.05'],
              ['23/11/2026', '1637738', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
              ['24/11/2026', '1638535', '', 'Dr Elizabeth Muller', 'YourGP', '$1.00'],
              ['25/11/2026', '1638818', '', 'Dr John Pyae', 'YourGP', '$1.00'],
              ['25/11/2026', '1638965', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
              ['25/11/2026', '1639092', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['25/11/2026', '1639256', '', 'Dr John Pyae', 'YourGP', '$1.00'],
              ['25/11/2026', '1639259', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['26/11/2026', '1639341', '', 'Dr Chi So', 'YourGP', '$1.00'],
              ['26/11/2026', '1639399', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['26/11/2026', '1639760', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['30/11/2026', '1640963', '', 'Dr Chi So', 'YourGP', '$46.05'],
              ['30/11/2026', '1640964', '', 'Dr Kit Wong', 'YourGP', '$1.00'],
              ['01/12/2026', '1641478', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['01/12/2026', '1641645', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['01/12/2026', '1641722', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['01/12/2026', '1641832', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['01/12/2026', '1641957', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
            ],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 2,
          previous: 2,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 0 RTAs older than 7 days.',
          history: ['average', 'average', 'good', 'average', 'average', 'good', 'good', 'good'],
          trend: trend(weekLabels(48, 66), [0, 1, 2, 7, 6, 4, 2, 0, 3, 1, 3, 4, 5, 1, 5, 2, 0, 2, 2]),
          // Follow up inbox, action "Reception to advise", status "Nil
          // status" (confirmed with Joshua).
          rawDataTable: {
            overdueRule: { dateColumn: 'Date checked', thresholdDays: 7, inclusive: true },
            caption: "This week's Reception to Advise (Best Practice)",
            columns: [
              { label: 'Attempts', num: true }, { label: 'Date checked' }, { label: 'Patient' }, { label: 'Location' },
            ],
            rows: [
              [2, '25/11/2026', '', 'Lyneham'],
              [1, '27/11/2026', '', 'Crace4Kids'],
              [1, '30/11/2026', '', 'Crace4Kids'],
              [1, '30/11/2026', '', 'Lyneham'],
              [2, '30/11/2026', '', 'Crace4Kids'],
              [1, '30/11/2026', '', 'Crace'],
              [0, '01/12/2026', '', 'Crace'],
              [0, '01/12/2026', '', 'Denman'],
              [0, '01/12/2026', '', 'Crace'],
            ],
          },
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'average',
          current: 1,
          previous: 1,
          target: 'Nothing should be over 1 day old.',
          description: 'There is 1 held unallocated report over 1 day. ([patient], YourGP)',
          history: ['good', 'good', 'average', 'average', 'average', 'good', 'average', 'average'],
          // Over-1-day count only, as always. Report #65's 12th May
          // outlier has gone; this week's one is a letter dated 3rd Sep
          // (~89 days) addressed to Dr Guy Little, patient-matched but
          // never assigned to a user. The other 21 unallocated items all
          // arrived on 1st Dec. Garema's own report returned no rows.
          trend: trend(weekLabels(48, 66), [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 5, 1, 0, 1, 1]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'average',
          current: 1,
          previous: 1,
          target: 'All need to be actioned within 7 days.',
          description: 'There is 1 e-Referral over 7 day. (Garema)',
          history: ['good', 'good', 'average', 'average', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(48, 66), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 6, 6, 6, 1, 1]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 169, 177, 182, 189, 196, 203],
            mode: 'maxAge',
          },
          // [patient] (Garema, 12th May) is still the only qualifying
          // "removed / Invalid namespace" entry — re-checked by running
          // Garema's report back to 1st Jan. YourGP's only removed entry
          // ([patient]) is dated 1st Dec, after the period and 0 days old,
          // so it doesn't count; its other rows carry a blank status.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's eReferrals over 7 days (Garema)",
            columns: [
              { label: 'Date' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Messaging Provider' },
              { label: 'Status' }, { label: 'Details' }, { label: 'Location' },
            ],
            rows: [
              ['2026-05-12', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace address of receiving facility', 'Garema'],
            ],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 1,
          previous: 2,
          target: 0,
          status: 'average',
          history: ['good', 'average', 'average', 'good', 'average', 'good', 'average', 'average'],
          // File-explorer screenshots of each clinic's "1 Faxes to be sent
          // Out" folder. Only files dated 23rd-27th Nov count (subfolders
          // ignored): Lyneham's [patient] results (23/11). Crace's two
          // files are dated 30th Nov / 1st Dec (next period); Denman has
          // no files at this level (its nested "Denman" subfolder ignored,
          // as agreed in Report #65).
          clinics: [
            { clinic: 'Crace', current: 0, previous: 2, status: 'good', history4: ['average', 'average', 'average', 'good'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 1, previous: 0, status: 'average', history4: ['good', 'good', 'good', 'average'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 4,
          previous: 3,
          target: 0,
          // Unresolved files count, including persisting pre-period ones
          // (Lyneham's 19th Nov file); files dated after 27th Nov don't.
          // Crace: two from 24th Nov (its 12th Nov file has cleared).
          // Lyneham: 19th and 25th Nov. Denman: empty.
          clinics: [
            { clinic: 'Crace', current: 2, previous: 2, status: 'average', history4: ['good', 'average', 'average', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 2, previous: 1, status: 'average', history4: ['good', 'good', 'average', 'average'] },
          ],
        },
      ],

      patientClaiming: {
        label: 'Patient Claiming',
        subtitle: 'Patients who have not received their rebates since 25th August 2025',
        current: 113,
        currentAmount: 11487.40,
        note: null,
        clinics: [
          { clinic: 'Crace', patients: 21, amount: 2933.10 },
          { clinic: 'Crace4Kids', patients: 44, amount: 3766.35 },
          { clinic: 'Denman', patients: 37, amount: 3566.95 },
          { clinic: 'Lyneham', patients: 11, amount: 1221.00 },
        ],
        trend4: {
          labels: ['R63 (10 Nov)', 'R64 (17 Nov)', 'R65 (24 Nov)', 'R66 (1 Dec)'],
          patients: [109, 110, 110, 113],
          amounts: [10999.65, 11126.75, 11100.20, 11487.40],
        },
      },

      atAGlance: [
        // Same filters as Report #65 (Follow up inbox): Doctor to Advise =
        // "Doctor to advise" + "Nil status"; Urgent (Unbooked) = "Urgent
        // appointment" + "Nil status"; Receptionist to Advise (Contacted)
        // = "Reception to advise" + "Contacted". Counted by rows, not
        // unique patients (confirmed with Joshua) — Urgent's 8 rows are
        // 5 patients.
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 1, status: 'average' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments', value: 8, status: 'average' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 8, status: 'average' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #55 and still absent in Reports #56 through #66.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: null,
          current: null,
          target: 'Less than 5.',
          olderReportOnly: true,
          note: 'Tracked with its own traffic light and trend chart through Report #53 (current position 24); by Report #55 it still appears in the raw HotDoc widget (3), by Report #56 (2), Report #57 (4), Report #58, Report #59 (1), Report #60 (7), Report #61 (12) and Report #62 (17) too — still no dedicated tracker card. Not provided for Reports #63 through #66 either.',
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'good',
          current: 25,
          previous: 48,
          target: 'Less than 50.',
          trend: trend(weekLabels(48, 66), [86, 101, 121, 125, 145, 123, 83, 88, 30, 47, 54, 43, 69, 64, 69, 68, 27, 48, 25]),
          // One exported "To Call" PDF (2 pages, 25 rows) — matches the
          // "To Call 25" badge exactly. Phone attempts (3rd of 4 icons)
          // summed across all 25 rows; the PDF's text layer agreed with
          // the rendered pages.
          trendSecondary: {
            name: 'Calls attempted',
            values: [null, null, null, null, null, null, null, null, null, null, null, null, null, 40, 35, 58, 20, 38, 22],
          },
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'average',
          current: 21,
          previous: 23,
          target: 'Less than 10.',
          trend: trend(weekLabels(48, 66), [2, 4, 14, 20, 21, 3, 13, 8, 8, 20, 27, 14, 17, 20, 12, 8, 18, 23, 21]),
        },
      ],
      // Dropped this report at Joshua's request.
      hotdocCommentary: null,
    },

    // Report #67 — tracking period 30th Nov-4th Dec 2026 (Mon-Fri), snapshot
    // Tuesday 8th Dec 2026, confirmed from Best Practice's own clock.
    // YourGP rows read directly from Best Practice inside Joshua's RDCMan
    // session on ygp-ts04 (GPcloud's launch hung); Garema rows from the
    // Garema ygpapp reports (refreshed 8 Dec 2026). Every figure
    // confirmed with Joshua.
    67: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'average',
          current: 2,
          previous: 7,
          target: '0 claims older than 7 days.',
          description: 'There is 1 claim older than 7 days.',
          history: ['atrisk', 'good', 'average', 'average', 'good', 'average', 'average', 'average'],
          trend: trend(weekLabels(49, 67), [17, 6, 8, 6, 8, 13, 2, 2, 7, 18, 20, 25, 2, 4, 8, 5, 1, 7, 2]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [11, 5, 5, 3, 1, 7, 1, 0, 1, 14, 15, 16, 0, 3, 2, 0, 1, 1, 1],
            mode: 'overdueCount',
          },
          // Best Practice's unreconciled list is down to 6 batches. W4805@
          // (26/11) is the only claim over 7 days; J5039@ (1/12) is in-period
          // but under the threshold. Report #66's F1423@ (10/11) has gone (the
          // same doctor and amount reappears as M8273@ on 8/12, after the
          // period). Rows dated 5th-8th Dec split into the reference table
          // automatically. Garema's online-claims report returned no rows.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's claims (Best Practice online claiming)",
            columns: [
              { label: 'Date' }, { label: 'Claim ID' }, { label: 'Correlation ID' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Type' },
              { label: 'Vouchers', num: true }, { label: 'Services', num: true }, { label: 'Amount claimed', num: true },
              { label: 'Paid (this claim)', num: true }, { label: 'Paid (total)', num: true }, { label: 'Adjustment', num: true }, { label: 'Refund', num: true },
              { label: 'Amount owing', num: true }, { label: 'Status' },
            ],
            rows: [
              ['26/11/2026', 'W4805@', 'BPS05736aabdd7d8eafe43dc', 'Dr William Fong', 'Crace', 'Medicare', 8, 16, '$482.65', '$286.50', '$286.50', '$0.00', '$0.00', '$196.15', 'Received'],
              ['01/12/2026', 'J5039@', 'BPS057364c0596e727c94920', 'Dr William Fong', 'Crace', 'Medicare', 9, 18, '$471.30', '$303.20', '$303.20', '$0.00', '$0.00', '$168.10', 'Received'],
              ['05/12/2026', 'W3028@', 'BPS057367efa84bb93c749d3', 'Dr Sheahan Ranasinghe', 'Crace4Kids', 'Medicare', 5, 10, '$337.25', '$264.70', '$264.70', '$0.00', '$0.00', '$72.55', 'Received'],
              ['07/12/2026', 'C9246@', 'BPS0573650d82f3710cb44cd', 'Dr Sheahan Ranasinghe', 'Crace4Kids', 'DVA', 1, 1, '$224.45', '$0.00', '$0.00', '$0.00', '$0.00', '$224.45', 'Unpaid'],
              ['08/12/2026', 'M8273@', 'BPS057362f472ceeb4f54827', 'Dr Sarah Lee', 'Crace', 'Medicare', 1, 1, '$77.95', '$0.00', '$0.00', '$0.00', '$0.00', '$77.95', 'Unpaid'],
              ['08/12/2026', 'O0975@', 'BPS0573663e76cae2d494f50', 'Dr Kristy Muir', 'Crace4Kids', 'Medicare', 2, 6, '$525.40', '$0.00', '$0.00', '$0.00', '$0.00', '$525.40', 'Unpaid'],
            ],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 1,
          previous: 5,
          target: '0.',
          description: 'There is 1 uncompleted appointment.',
          history: ['good', 'average', 'average', 'average', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(49, 67), [1, 4, 0, 0, 1, 2, 0, 0, 0, 0, 0, 0, 2, 2, 2, 4, 2, 5, 1]),
          // Best Practice re-run from 1st Jan: only [patient] (19/11) remains.
          // Report #66's three [patient] rows have cleared, and Garema's
          // uncompleted report (8 Jun-7 Dec) is now empty: its two persisting
          // August entries have gone.
          rawDataTable: {
            overdueRule: { always: true },
            caption: "This week's uncompleted appointments (Best Practice)",
            columns: [
              { label: 'Patient' }, { label: 'Doctor' }, { label: 'Location' }, { label: 'Appointment date' },
              { label: 'Appointment time' }, { label: 'Type' }, { label: 'Status' }, { label: 'Notes' },
            ],
            rows: [
              ['', 'Dr S. Ranasinghe', 'Crace4Kids', '2026-11-19', '4:00 PM', 'Procedure dr+theatre', 'At billing', ''],
            ],
          },
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 14,
          previous: 19,
          target: 'None over 14 days.',
          description: 'There is 1 held billing over 14 days.',
          history: ['average', 'average', 'average', 'average', 'good', 'average', 'average', 'average'],
          trend: trend(weekLabels(49, 67), [8, 7, 5, 3, 4, 6, 5, 4, 4, 9, 11, 12, 10, 3, 7, 7, 16, 19, 14]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [null, 1, 1, 0, 1, 1, 3, 0, 0, 0, 3, 3, 1, 1, 2, 0, 1, 1, 1],
            mode: 'overdueCount',
          },
          // Garema's held-account report is empty. Sau Yi Ho (23/11) is the
          // only one over 14 days; all of Report #66's 5th-19th Nov rows have
          // cleared. Rows dated 7th/8th Dec are next-period.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 14 },
            caption: "This week's held accounts (Best Practice)",
            columns: [
              { label: 'Date' }, { label: 'Invoice No' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Total', num: true },
            ],
            rows: [
              ['23/11/2026', '1637706', '', 'Dr William Fong', 'YourGP', '$45.05'],
              ['26/11/2026', '1639341', '', 'Dr Chi So', 'YourGP', '$1.00'],
              ['26/11/2026', '1639399', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['01/12/2026', '1641478', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['01/12/2026', '1641957', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
              ['03/12/2026', '1642844', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
              ['03/12/2026', '1642845', '', 'Dr John Pyae', 'YourGP', '$1.00'],
              ['03/12/2026', '1642847', '', 'Dr Mohammed Asif', 'YourGP', '$1.00'],
              ['03/12/2026', '1642860', '', 'Dr Mohammed Asif', 'YourGP', '$1.00'],
              ['03/12/2026', '1642899', '', 'Dr Mohammed Asif', 'YourGP', '$1.00'],
              ['03/12/2026', '1642961', '', 'Dr Mohammed Asif', 'YourGP', '$1.00'],
              ['04/12/2026', '1643521', '', 'Dr Mohammed Asif', 'YourGP', '$1.00'],
              ['04/12/2026', '1643801', '', 'Dr Mohammed Asif', 'YourGP', '$1.00'],
              ['04/12/2026', '1643802', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['07/12/2026', '1644131', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['07/12/2026', '1644278', '', 'Dr John Deery', 'YourGP', '$123.00'],
              ['08/12/2026', '1644775', '', 'Dr Tom Wigglesworth', 'YourGP', '$266.50'],
              ['08/12/2026', '1644960', '', 'Dr Kristin McMahon', 'YourGP', '$123.00'],
              ['08/12/2026', '1645010', '', 'Dr Tom Wigglesworth', 'YourGP', '$224.00'],
              ['08/12/2026', '1645042', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['08/12/2026', '1645050', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
              ['08/12/2026', '1645095', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['08/12/2026', '1645098', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['08/12/2026', '1645118', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['08/12/2026', '1645121', '', 'Dr John Deery', 'YourGP', '$123.00'],
              ['08/12/2026', '1645204', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
            ],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 0,
          previous: 2,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 0 RTAs older than 7 days.',
          history: ['average', 'good', 'average', 'average', 'good', 'good', 'good', 'good'],
          trend: trend(weekLabels(49, 67), [1, 2, 7, 6, 4, 2, 0, 3, 1, 3, 4, 5, 1, 5, 2, 0, 2, 2, 0]),
          // Follow up inbox, action "Reception to advise", status "Nil
          // status". The only pre-period row is a test record ("Patient, Dad",
          // 03/12, Crace), excluded at Joshua's request. [patient] (07/12)
          // is next-period. All nine of Report #66's rows have cleared.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date checked', thresholdDays: 7, inclusive: true },
            caption: "This week's Reception to Advise (Best Practice)",
            columns: [
              { label: 'Attempts', num: true }, { label: 'Date checked' }, { label: 'Patient' }, { label: 'Location' },
            ],
            rows: [
              [1, '07/12/2026', '', 'Crace4Kids'],
            ],
          },
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 1,
          target: 'Nothing should be over 1 day old.',
          description: 'There are no unallocated reports over 1 day.',
          history: ['good', 'average', 'average', 'average', 'good', 'average', 'average', 'good'],
          // Over-1-day count only, as always. [patient]'s 3rd Sep letter
          // has been allocated; the 5 unallocated items all arrived 7th/8th Dec.
          // Garema's own report has 7 items, all dated 7th Dec.
          trend: trend(weekLabels(49, 67), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 5, 1, 0, 1, 1, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'average',
          current: 1,
          previous: 1,
          target: 'All need to be actioned within 7 days.',
          description: 'There is 1 e-Referral over 7 day. (Garema)',
          history: ['good', 'average', 'average', 'average', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(49, 67), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 6, 6, 6, 1, 1, 1]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 169, 177, 182, 189, 196, 203, 210],
            mode: 'maxAge',
          },
          // [patient] (Garema, 12th May) is still the only qualifying
          // "removed / Invalid namespace" entry, re-checked by running
          // Garema's report back to 1st Jan. YourGP's 5 rows since 1st Jan all
          // carry a blank status ([patient]'s removed entry has gone).
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's eReferrals over 7 days (Garema)",
            columns: [
              { label: 'Date' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Messaging Provider' },
              { label: 'Status' }, { label: 'Details' }, { label: 'Location' },
            ],
            rows: [
              ['2026-05-12', '', 'Dr Veronica Kolos', 'Healthlink', 'removed', 'Invalid namespace address of receiving facility', 'Garema'],
            ],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 2,
          previous: 1,
          target: 0,
          status: 'average',
          history: ['average', 'average', 'good', 'average', 'good', 'average', 'average', 'average'],
          // Read through RDCMan (G:\Scanner on ygp-ts04). Only files dated
          // 30th Nov-4th Dec count (subfolders ignored): Crace's two files of
          // 4th Dec. Lyneham's [patient] results (23/11) predate the period;
          // everything else is dated 7th/8th Dec. Denman has none.
          clinics: [
            { clinic: 'Crace', current: 2, previous: 0, status: 'average', history4: ['average', 'average', 'good', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 1, status: 'good', history4: ['good', 'good', 'average', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 6,
          previous: 4,
          target: 0,
          // Unresolved files count, including persisting pre-period ones;
          // files dated after 4th Dec don't. Crace: 24th Nov x2 and 30th Nov.
          // Lyneham: 19th Nov, 25th Nov and 1st Dec. Denman: only 8th Dec files.
          clinics: [
            { clinic: 'Crace', current: 3, previous: 2, status: 'average', history4: ['average', 'average', 'average', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 3, previous: 2, status: 'average', history4: ['good', 'average', 'average', 'average'] },
          ],
        },
      ],

      patientClaiming: {
        label: 'Patient Claiming',
        subtitle: 'Patients who have not received their rebates since 25th August 2025',
        current: 115,
        currentAmount: 11767.20,
        note: null,
        clinics: [
          { clinic: 'Crace', patients: 21, amount: 2846.00 },
          { clinic: 'Crace4Kids', patients: 44, amount: 3812.05 },
          { clinic: 'Denman', patients: 37, amount: 3566.95 },
          { clinic: 'Lyneham', patients: 13, amount: 1542.20 },
        ],
        trend4: {
          labels: ['R64 (17 Nov)', 'R65 (24 Nov)', 'R66 (1 Dec)', 'R67 (8 Dec)'],
          patients: [110, 110, 113, 115],
          amounts: [11126.75, 11100.20, 11487.40, 11767.20],
        },
      },

      atAGlance: [
        // Same filters as before (Follow up inbox, read in Best Practice via
        // RDCMan): Doctor to Advise = "Doctor to advise" + "Nil status";
        // Urgent (Unbooked) = "Urgent appointment" + "Nil status";
        // Receptionist to Advise (Contacted) = "Reception to advise" +
        // "Contacted". Counted by rows, not unique patients.
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 0, status: 'good' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments', value: 10, status: 'average' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 1, status: 'average' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #55 and still absent in Reports #56 through #67.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: null,
          current: null,
          target: 'Less than 5.',
          olderReportOnly: true,
          note: 'Tracked with its own traffic light and trend chart through Report #53 (current position 24); by Report #55 it still appears in the raw HotDoc widget (3), by Report #56 (2), Report #57 (4), Report #58, Report #59 (1), Report #60 (7), Report #61 (12) and Report #62 (17) too — still no dedicated tracker card. Not provided for Reports #63 through #66 either; Report #67 (Results Activity screen) showed To Action 2.',
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'good',
          current: 45,
          previous: 25,
          target: 'Less than 50.',
          trend: trend(weekLabels(49, 67), [101, 121, 125, 145, 123, 83, 88, 30, 47, 54, 43, 69, 64, 69, 68, 27, 48, 25, 45]),
          // Read on screen (no PDF needed): 45 To Call rows across two pages
          // (25 + 20), matching the badge. Phone attempts (3rd of 4 icons)
          // summed across all 45 rows = 39.
          trendSecondary: {
            name: 'Calls attempted',
            values: [null, null, null, null, null, null, null, null, null, null, null, null, 40, 35, 58, 20, 38, 22, 39],
          },
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'average',
          current: 12,
          previous: 21,
          target: 'Less than 10.',
          trend: trend(weekLabels(49, 67), [4, 14, 20, 21, 3, 13, 8, 8, 20, 27, 14, 17, 20, 12, 8, 18, 23, 21, 12]),
        },
      ],
      // No commentary supplied this report.
      hotdocCommentary: null,
    },

    68: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'good',
          current: 2,
          previous: 2,
          target: '0 claims older than 7 days.',
          description: 'There are no claims older than 7 days.',
          history: ['good', 'average', 'average', 'good', 'average', 'average', 'average', 'good'],
          trend: trend(weekLabels(50, 68), [6, 8, 6, 8, 13, 2, 2, 7, 18, 20, 25, 2, 4, 8, 5, 1, 7, 2, 2]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [5, 5, 3, 1, 7, 1, 0, 1, 14, 15, 16, 0, 3, 2, 0, 1, 1, 1, 0],
            mode: 'overdueCount',
          },
          // Best Practice's online claiming list (all batches, reconciled
          // unticked) holds just three rows. L8253@ (DVA) and Y0581@ (Medicare)
          // are dated 11th Dec, inside the period and under the 7-day
          // threshold; Q4348@ (14th Dec) is after the period. Report #67's
          // rows have all cleared. Q4348@'s amount owing reads $0.00 in BP
          // even though nothing was paid this claim (transcribed as shown).
          // Garema's online-claims report returned no rows.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's claims (Best Practice online claiming)",
            columns: [
              { label: 'Date' }, { label: 'Claim ID' }, { label: 'Correlation ID' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Type' },
              { label: 'Vouchers', num: true }, { label: 'Services', num: true }, { label: 'Amount claimed', num: true },
              { label: 'Paid (this claim)', num: true }, { label: 'Paid (total)', num: true }, { label: 'Adjustment', num: true }, { label: 'Refund', num: true },
              { label: 'Amount owing', num: true }, { label: 'Status' },
            ],
            rows: [
              ['11/12/2026', 'L8253@', 'BPS05736b2a6ee7d8761482f', 'Dr Kit Wong', 'Crace', 'DVA', 1, 1, '$409.35', '$398.95', '$398.95', '$0.00', '$0.00', '$10.40', 'Received'],
              ['11/12/2026', 'Y0581@', 'BPS0573681a1aa2dd8954d47', 'Dr Mara Matic', 'Crace4Kids', 'Medicare', 7, 14, '$396.60', '$228.50', '$228.50', '$0.00', '$0.00', '$168.10', 'Received'],
              ['14/12/2026', 'Q4348@', 'BPS0573601edf4051b15481a', 'Dr Janine Kelly', 'Crace', 'Medicare', 2, 4, '$396.70', '$0.00', '$396.70', '$0.00', '$0.00', '$0.00', 'Unpaid'],
            ],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 1,
          previous: 1,
          target: '0.',
          description: 'There is 1 uncompleted appointment.',
          history: ['average', 'average', 'average', 'average', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(50, 68), [4, 0, 0, 1, 2, 0, 0, 0, 0, 0, 0, 2, 2, 2, 4, 2, 5, 1, 1]),
          // Best Practice re-run from 1st Jan: only [patient] (10/12,
          // Crace, At billing) remains. Report #67's [patient] has cleared.
          // Garema's uncompleted report (15 Jun-14 Dec) is empty.
          rawDataTable: {
            overdueRule: { always: true },
            caption: "This week's uncompleted appointments (Best Practice)",
            columns: [
              { label: 'Patient' }, { label: 'Doctor' }, { label: 'Location' }, { label: 'Appointment date' },
              { label: 'Appointment time' }, { label: 'Type' }, { label: 'Status' }, { label: 'Notes' },
            ],
            rows: [
              ['', 'Dr M. Asif', 'Crace', '2026-12-10', '8:50 AM', 'ROS', 'At billing', ''],
            ],
          },
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 11,
          previous: 14,
          target: 'None over 14 days.',
          description: 'There are 2 held billings over 14 days.',
          history: ['average', 'average', 'average', 'good', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(50, 68), [7, 5, 3, 4, 6, 5, 4, 4, 9, 11, 12, 10, 3, 7, 7, 16, 19, 14, 11]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [1, 1, 0, 1, 1, 3, 0, 0, 0, 3, 3, 1, 1, 2, 0, 1, 1, 1, 2],
            mode: 'overdueCount',
          },
          // Garema's held-account report is empty. Sau Yi Ho (23/11) and
          // [patient] (26/11) are the two over 14 days. Eleven rows are
          // dated up to 11th Dec; the thirteen dated 15th Dec are next-period.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 14 },
            caption: "This week's held accounts (Best Practice)",
            columns: [
              { label: 'Date' }, { label: 'Invoice No' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Total', num: true },
            ],
            rows: [
              ['23/11/2026', '1637706', '', 'Dr William Fong', 'YourGP', '$45.05'],
              ['26/11/2026', '1639399', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['03/12/2026', '1642844', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
              ['07/12/2026', '1644131', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['08/12/2026', '1644775', '', 'Dr Tom Wigglesworth', 'YourGP', '$266.50'],
              ['08/12/2026', '1645050', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
              ['08/12/2026', '1645098', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['08/12/2026', '1645118', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['08/12/2026', '1645121', '', 'Dr John Deery', 'YourGP', '$123.00'],
              ['08/12/2026', '1645426', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
              ['10/12/2026', '1646643', '', 'Dr Tom Wigglesworth', 'YourGP', '$447.20'],
              ['15/12/2026', '1648109', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['15/12/2026', '1648173', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['15/12/2026', '1648275', '', 'Dr James Manley', 'YourGP', '$123.00'],
              ['15/12/2026', '1648280', '', 'Dr Mohammed Asif', 'YourGP', '$1.00'],
              ['15/12/2026', '1648301', '', 'Dr James Manley', 'YourGP', '$160.00'],
              ['15/12/2026', '1648315', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['15/12/2026', '1648329', '', 'Dr Mohammed Asif', 'YourGP', '$1.00'],
              ['15/12/2026', '1648405', '', 'Dr Vanessa Thom', 'YourGP', '$495.00'],
              ['15/12/2026', '1648406', '', 'Dr Vanessa Thom', 'YourGP', '$615.00'],
              ['15/12/2026', '1648408', '', 'Dr Vanessa Thom', 'YourGP', '$480.00'],
              ['15/12/2026', '1648409', '', 'Dr Vanessa Thom', 'YourGP', '$640.00'],
              ['15/12/2026', '1648437', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['15/12/2026', '1648451', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
            ],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'average',
          current: 6,
          previous: 0,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There is 1 RTA older than 7 days.',
          history: ['good', 'average', 'average', 'good', 'good', 'good', 'good', 'average'],
          trend: trend(weekLabels(50, 68), [2, 7, 6, 4, 2, 0, 3, 1, 3, 4, 5, 1, 5, 2, 0, 2, 2, 0, 6]),
          // Follow up inbox, action "Reception to advise", status "Nil
          // status". The test record ("Patient, Dad", 03/12, Crace) is
          // excluded at Joshua's request. [patient] (07/12) is the only
          // row over 7 days; six rows are dated 7th-10th Dec (in period) and
          // twelve are dated 12th-15th Dec (next-period).
          rawDataTable: {
            overdueRule: { dateColumn: 'Date checked', thresholdDays: 7, inclusive: true },
            caption: "This week's Reception to Advise (Best Practice)",
            columns: [
              { label: 'Attempts', num: true }, { label: 'Date checked' }, { label: 'Patient' }, { label: 'Location' },
            ],
            rows: [
              [2, '07/12/2026', '', 'Crace4Kids'],
              [1, '09/12/2026', '', 'Crace4Kids'],
              [1, '10/12/2026', '', 'Crace'],
              [1, '10/12/2026', '', 'Crace4Kids'],
              [1, '10/12/2026', '', 'Crace4Kids'],
              [1, '10/12/2026', '', 'Crace'],
              [1, '12/12/2026', '', 'Denman'],
              [1, '12/12/2026', '', 'Crace'],
              [0, '14/12/2026', '', 'Crace4Kids'],
              [1, '14/12/2026', '', 'Lyneham'],
              [1, '14/12/2026', '', 'Crace4Kids'],
              [0, '14/12/2026', '', 'Denman'],
              [1, '15/12/2026', '', 'Crace'],
              [1, '15/12/2026', '', 'Crace'],
              [1, '15/12/2026', '', 'Crace'],
              [1, '15/12/2026', '', 'Crace'],
              [3, '15/12/2026', '', 'Crace'],
              [0, '15/12/2026', '', 'Crace4Kids'],
            ],
          },
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'average',
          current: 4,
          previous: 0,
          target: 'Nothing should be over 1 day old.',
          description: 'There are 4 unallocated reports over 1 day.',
          history: ['average', 'average', 'average', 'good', 'average', 'average', 'good', 'average'],
          // Over-1-day count only, as always. Four old letters for one
          // patient (dated 19 Jun 2023, 24 Jun 2024, 7 Apr 2025 and 19 Jul 2025,
          // allocated to the patient but not to a user) now show as unallocated.
          // The other 20 unallocated items are dated 14th/15th Dec, so don't count.
          trend: trend(weekLabels(50, 68), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 5, 1, 0, 1, 1, 0, 4]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 1,
          target: 'All need to be actioned within 7 days.',
          description: 'There are no e-Referrals over 7 days.',
          history: ['average', 'average', 'average', 'average', 'average', 'average', 'average', 'good'],
          trend: trend(weekLabels(50, 68), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 6, 6, 6, 1, 1, 1, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 169, 177, 182, 189, 196, 203, 210, 0],
            mode: 'maxAge',
          },
          // Garema's report run back to 1st Jan (65 rows) shows every status
          // blank: [patient]'s removed / Invalid namespace entry (12th May)
          // has gone. YourGP's BP eReferral list since 1st Jan has six rows,
          // all with a blank status.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's eReferrals over 7 days (Garema)",
            columns: [
              { label: 'Date' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Messaging Provider' },
              { label: 'Status' }, { label: 'Details' }, { label: 'Location' },
            ],
            rows: [],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 5,
          previous: 2,
          target: 0,
          status: 'average',
          history: ['average', 'good', 'average', 'good', 'average', 'average', 'average', 'average'],
          // Read through RDCMan (G:\Scanner on ygp-ts04). Only files modified
          // 7th-11th Dec count (subfolders ignored): Crace 1 (10/12), Denman 2
          // (both 9/12), Lyneham 2 (8/12, 10/12). Files dated 14th/15th Dec are
          // after the period.
          clinics: [
            { clinic: 'Crace', current: 1, previous: 2, status: 'average', history4: ['average', 'good', 'average', 'average'] },
            { clinic: 'Denman', current: 2, previous: 0, status: 'average', history4: ['good', 'good', 'good', 'average'] },
            { clinic: 'Lyneham', current: 2, previous: 0, status: 'average', history4: ['good', 'average', 'good', 'average'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 7,
          previous: 6,
          target: 0,
          // Unresolved files count, including persisting pre-period ones;
          // files dated after 11th Dec don't. Crace: 24th Nov x2, 30th Nov and
          // 9th Dec (files of 14th/15th Dec excluded). Lyneham: 19th Nov,
          // 25th Nov and 1st Dec. Denman: none in period.
          clinics: [
            { clinic: 'Crace', current: 4, previous: 3, status: 'average', history4: ['average', 'average', 'average', 'average'] },
            { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
            { clinic: 'Lyneham', current: 3, previous: 3, status: 'average', history4: ['average', 'average', 'average', 'average'] },
          ],
        },
      ],

      patientClaiming: {
        label: 'Patient Claiming',
        subtitle: 'Patients who have not received their rebates since 25th August 2025',
        current: 118,
        currentAmount: 11923.55,
        note: null,
        clinics: [
          { clinic: 'Crace', patients: 21, amount: 2814.55 },
          { clinic: 'Crace4Kids', patients: 47, amount: 4073.35 },
          { clinic: 'Denman', patients: 38, amount: 3654.05 },
          { clinic: 'Lyneham', patients: 12, amount: 1381.60 },
        ],
        trend4: {
          labels: ['R65 (24 Nov)', 'R66 (1 Dec)', 'R67 (8 Dec)', 'R68 (15 Dec)'],
          patients: [110, 113, 115, 118],
          amounts: [11100.20, 11487.40, 11767.20, 11923.55],
        },
      },

      atAGlance: [
        // Same filters as before (Follow up inbox, read in Best Practice via
        // RDCMan): Doctor to Advise = "Doctor to advise" + "Nil status";
        // Urgent (Unbooked) = "Urgent appointment" + "Nil status";
        // Receptionist to Advise (Contacted) = "Reception to advise" +
        // "Contacted". Counted by rows, not unique patients.
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 0, status: 'good' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments', value: 9, status: 'average' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 1, status: 'average' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #55 and still absent in Reports #56 through #68.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: null,
          current: null,
          target: 'Less than 5.',
          olderReportOnly: true,
          note: 'Tracked with its own traffic light and trend chart through Report #53 (current position 24); by Report #55 it still appears in the raw HotDoc widget (3), by Report #56 (2), Report #57 (4), Report #58, Report #59 (1), Report #60 (7), Report #61 (12) and Report #62 (17) too — still no dedicated tracker card. Not provided for Reports #63 through #66 either; Report #67 (Results Activity screen) showed To Action 2; Report #68 showed To Action 3.',
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'good',
          current: 47,
          previous: 45,
          target: 'Less than 50.',
          trend: trend(weekLabels(50, 68), [121, 125, 145, 123, 83, 88, 30, 47, 54, 43, 69, 64, 69, 68, 27, 48, 25, 45, 47]),
          // Read on screen (no PDF needed): 47 To Call rows across two pages
          // (25 + 22), matching the badge. Phone attempts (3rd of 4 icons)
          // summed across all 47 rows = 10.
          trendSecondary: {
            name: 'Calls attempted',
            values: [null, null, null, null, null, null, null, null, null, null, null, 40, 35, 58, 20, 38, 22, 39, 10],
          },
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'average',
          current: 10,
          previous: 12,
          target: 'Less than 10.',
          trend: trend(weekLabels(50, 68), [14, 20, 21, 3, 13, 8, 8, 20, 27, 14, 17, 20, 12, 8, 18, 23, 21, 12, 10]),
        },
      ],
      // No commentary supplied this report.
      hotdocCommentary: null,
    },

    // Report #69 — tracking period 14th-18th Dec 2026 (Mon-Fri), snapshot
    // Tuesday 22nd Dec 2026, confirmed from Best Practice's own clock.
    // YourGP rows read directly from Best Practice inside Joshua's RDCMan
    // session on ygp-ts04; Garema rows read from Garema's own Best Practice
    // through a second remote desktop Joshua had open (the Garema ygpapp
    // reports were down). Garema's unallocated-reports window isn't on that
    // login, so Garema's unallocated count is recorded as 0 (same as #68).
    // Every figure confirmed with Joshua.
    69: {
      queueTrackers: [
        {
          id: 'medicare-rejections',
          label: 'Medicare Rejections',
          status: 'good',
          current: 5,
          previous: 2,
          target: '0 claims older than 7 days.',
          description: 'There are no claims older than 7 days.',
          history: ['average', 'average', 'good', 'average', 'average', 'average', 'good', 'good'],
          trend: trend(weekLabels(51, 69), [8, 6, 8, 13, 2, 2, 7, 18, 20, 25, 2, 4, 8, 5, 1, 7, 2, 2, 5]),
          trendSecondary: {
            name: 'Claims older than 7 days',
            values: [5, 3, 1, 7, 1, 0, 1, 14, 15, 16, 0, 3, 2, 0, 1, 1, 1, 0, 0],
            mode: 'overdueCount',
          },
          // YourGP's online claiming list (all batches, reconciled unticked)
          // holds 24 rows: A0845@ (15th Dec, Medicare, unpaid) is the only one
          // inside the period and is exactly 7 days old, so not over 7. The
          // other 23 are dated 21st Dec (after the period). Garema's online
          // claiming has 6 Medicare rows: four inside the period (15th Dec to
          // 18th Dec, none over 7 days) and two dated 21st Dec. Last week's
          // three YourGP rows have all cleared.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's claims (Best Practice online claiming)",
            columns: [
              { label: 'Date' }, { label: 'Claim ID' }, { label: 'Correlation ID' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Type' },
              { label: 'Vouchers', num: true }, { label: 'Services', num: true }, { label: 'Amount claimed', num: true },
              { label: 'Paid (this claim)', num: true }, { label: 'Paid (total)', num: true }, { label: 'Adjustment', num: true }, { label: 'Refund', num: true },
              { label: 'Amount owing', num: true }, { label: 'Status' },
            ],
            rows: [
              ['15/12/2026', 'A0845@', 'BPS0573652de1cd411254ec8', 'Dr Kristin McMahon', 'Crace', 'Medicare', 1, 2, '$28.05', '$0.00', '$0.00', '$0.00', '$0.00', '$28.05', 'Unpaid'],
              ['15/12/2026', 'A4166@', 'BPS2281526739f9ca0c64b32', 'Dr Natasha Greer', 'Garema Place Surgery', 'Medicare', 5, 10, '$447.50', '$380.05', '$380.05', '$0.00', '$0.00', '$67.45', 'Received'],
              ['17/12/2026', 'T4446@', 'BPS228154113d6140a9b4421', 'Dr Rachael Lay', 'Garema Place Surgery', 'Medicare', 1, 2, '$67.45', '$0.00', '$0.00', '$0.00', '$0.00', '$67.45', 'Received'],
              ['17/12/2026', 'X2137@', 'BPS22815dcdd4ba63c6c44ae', 'Dr Felicity Donaghy', 'Garema Place Surgery', 'Medicare', 3, 6, '$245.70', '$204.00', '$204.00', '$0.00', '$0.00', '$41.70', 'Received'],
              ['18/12/2026', 'K6965@', 'BPS228159310daddf4ee40d9', 'Dr Felicity Donaghy', 'Garema Place Surgery', 'Medicare', 4, 8, '$189.60', '$55.50', '$55.50', '$0.00', '$0.00', '$134.10', 'Received'],
              ['21/12/2026', 'Z5994@', 'BPS057365fda713497b14a32', 'Dr Sheahan Ranasinghe', 'Crace4Kids', 'DVA', 1, 1, '$524.35', '$0.00', '$0.00', '$0.00', '$0.00', '$524.35', 'Received'],
              ['21/12/2026', 'Y6911@', 'BPS057366cb5844783d04bc7', 'Dr Tom Mills', 'Crace', 'Medicare', 1, 2, '$67.45', '$0.00', '$0.00', '$0.00', '$0.00', '$67.45', 'Unpaid'],
              ['21/12/2026', 'Y7300@', 'BPS05736da3558e9950144bb', 'Dr Kit Wong', 'Crace', 'Medicare', 1, 1, '$22.40', '$0.00', '$0.00', '$0.00', '$0.00', '$22.40', 'Unpaid'],
              ['21/12/2026', 'Y7166@', 'BPS05736dc04e33e83fc4d6a', 'Dr Reiham Ibrahim', 'Crace4Kids', 'Medicare', 4, 8, '$269.80', '$0.00', '$0.00', '$0.00', '$0.00', '$269.80', 'Unpaid'],
              ['21/12/2026', 'Y7318@', 'BPS05736ce087143d7bd4884', 'Dr Mara Matic', 'Crace4Kids', 'Medicare', 1, 2, '$168.10', '$0.00', '$0.00', '$0.00', '$0.00', '$168.10', 'Unpaid'],
              ['21/12/2026', 'Y7611@', 'BPS057367087447caaa54aa9', 'Dr Sheahan Ranasinghe', 'Crace4Kids', 'Medicare', 3, 6, '$202.35', '$0.00', '$0.00', '$0.00', '$0.00', '$202.35', 'Unpaid'],
              ['21/12/2026', 'Y7678@', 'BPS057361c70c47d86bf4307', 'Dr Roslyn Mackenzie', 'Crace4Kids', 'Medicare', 1, 2, '$28.05', '$0.00', '$0.00', '$0.00', '$0.00', '$28.05', 'Unpaid'],
              ['21/12/2026', 'Y7355@', 'BPS057364252b8b5bd424e58', 'Dr Raymond Liu', 'Crace4Kids', 'Medicare', 1, 2, '$67.45', '$0.00', '$0.00', '$0.00', '$0.00', '$67.45', 'Unpaid'],
              ['21/12/2026', 'Z2073@', 'BPS05736fdd4c608fe5f48f8', 'Dr Freya Ashman', 'Lyneham', 'Medicare', 1, 2, '$67.45', '$0.00', '$0.00', '$0.00', '$0.00', '$67.45', 'Unpaid'],
              ['21/12/2026', 'Z2099@', 'BPS05736454447d245fb482f', 'Dr Riana Janse van Rensburg', 'Lyneham', 'Medicare', 12, 24, '$1323.60', '$0.00', '$0.00', '$0.00', '$0.00', '$1323.60', 'Unpaid'],
              ['21/12/2026', 'Z9043@', 'BPS05736b4de7b6ac1514a52', 'Dr Mano Selvanathan', 'Lyneham', 'Medicare', 5, 10, '$342.55', '$0.00', '$0.00', '$0.00', '$0.00', '$342.55', 'Unpaid'],
              ['21/12/2026', 'Z9446@', 'BPS057360e18c2d127b44929', 'Dr Penny Gosling', 'Crace4Kids', 'Medicare', 4, 8, '$569.90', '$0.00', '$0.00', '$0.00', '$0.00', '$569.90', 'Unpaid'],
              ['21/12/2026', 'Z9312@', 'BPS0573602d888d1cc244731', 'Dr Samuel Primrose', 'Crace4Kids', 'Medicare', 11, 22, '$988.85', '$0.00', '$0.00', '$0.00', '$0.00', '$988.85', 'Unpaid'],
              ['21/12/2026', 'A0217@', 'BPS0573649a96def473c4b1d', 'Dr Elliott Missen', 'Denman', 'Medicare', 8, 16, '$623.70', '$0.00', '$0.00', '$0.00', '$0.00', '$623.70', 'Unpaid'],
              ['21/12/2026', 'A0410@', 'BPS0573699d5987aac644068', 'Dr Roslyn Mackenzie', 'Crace4Kids', 'Medicare', 1, 2, '$67.45', '$0.00', '$0.00', '$0.00', '$0.00', '$67.45', 'Unpaid'],
              ['21/12/2026', 'Z9797@', 'BPS057362e25f5ae988f4279', 'Dr Tracy Fox', 'Denman', 'Medicare', 1, 2, '$67.45', '$0.00', '$0.00', '$0.00', '$0.00', '$67.45', 'Unpaid'],
              ['21/12/2026', 'A0120@', 'BPS057363a0764bc4a9b4ee9', 'Dr Elizabeth Muller', 'Denman', 'Medicare', 4, 8, '$373.10', '$0.00', '$0.00', '$0.00', '$0.00', '$373.10', 'Unpaid'],
              ['21/12/2026', 'A1366@', 'BPS0573678911b03a5f44928', 'Dr John Pyae', 'Crace4Kids', 'Medicare', 3, 6, '$162.95', '$0.00', '$0.00', '$0.00', '$0.00', '$162.95', 'Unpaid'],
              ['21/12/2026', 'A8745@', 'BPS05736ad902608cff148f9', 'Dr Janine Kelly', 'Crace', 'Medicare', 4, 10, '$783.80', '$0.00', '$0.00', '$0.00', '$0.00', '$783.80', 'Unpaid'],
              ['21/12/2026', 'B1259@', 'BPS05736ec95576a4db4491c', 'Dr Irvin Teo', 'Crace', 'Medicare', 5, 10, '$319.70', '$0.00', '$0.00', '$0.00', '$0.00', '$319.70', 'Unpaid'],
              ['21/12/2026', 'B0992@', 'BPS057360e48a5e9613b4f0f', 'Dr Lisa Bron', 'Crace4Kids', 'Medicare', 1, 2, '$67.45', '$0.00', '$0.00', '$0.00', '$0.00', '$67.45', 'Unpaid'],
              ['21/12/2026', 'B3017@', 'BPS057363c8d13b91a1744b0', 'Dr Tom Wigglesworth', 'Crace4Kids', 'Medicare', 2, 4, '$336.20', '$0.00', '$0.00', '$0.00', '$0.00', '$336.20', 'Unpaid'],
              ['21/12/2026', 'B5222@', 'BPS057361b55cd07aae84263', 'Dr William Fong', 'Crace', 'Medicare', 8, 16, '$305.85', '$0.00', '$0.00', '$0.00', '$0.00', '$305.85', 'Unpaid'],
              ['21/12/2026', 'Z2074@', 'BPS228156f7ad1f0d2a34202', 'Dr Felicity Donaghy', 'Garema Place Surgery', 'Medicare', 2, 4, '$94.80', '$0.00', '$0.00', '$0.00', '$0.00', '$94.80', 'Unpaid'],
              ['21/12/2026', 'Z2077@', 'BPS228151453ef9b51df4796', 'Dr Libby Goodchild', 'Garema Place Surgery', 'Medicare', 2, 4, '$218.20', '$0.00', '$0.00', '$0.00', '$0.00', '$218.20', 'Unpaid'],
            ],
          },
        },
        {
          id: 'uncompleted-appointments',
          label: 'Uncompleted Appointments',
          status: 'average',
          current: 4,
          previous: 1,
          target: '0.',
          description: 'There are 4 uncompleted appointments.',
          history: ['average', 'average', 'average', 'average', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(51, 69), [0, 0, 1, 2, 0, 0, 0, 0, 0, 0, 2, 2, 2, 4, 2, 5, 1, 1, 4]),
          // Best Practice re-run from 1st Jan: three YourGP rows (27th Jul
          // Crace4Kids, 19th Nov Crace4Kids, 1st Dec Crace; all "Procedure
          // dr+theatre", At billing) plus one Garema row (18th Dec, "Removal
          // of Stitches", At billing). Last week's Crace row has cleared.
          // Garema's own Best Practice, run from 1st Jan, has just that row.
          rawDataTable: {
            overdueRule: { always: true },
            caption: "This week's uncompleted appointments (Best Practice)",
            columns: [
              { label: 'Patient' }, { label: 'Doctor' }, { label: 'Location' }, { label: 'Appointment date' },
              { label: 'Appointment time' }, { label: 'Type' }, { label: 'Status' }, { label: 'Notes' },
            ],
            rows: [
              ['', 'Dr R. Ibrahim', 'Crace4Kids', '2026-07-27', '1:30 PM', 'Procedure dr+theatre', 'At billing', ''],
              ['', 'Dr S. Ranasinghe', 'Crace4Kids', '2026-11-19', '4:00 PM', 'Procedure dr+theatre', 'At billing', ''],
              ['', 'Dr I. Chan', 'Crace', '2026-12-01', '10:20 AM', 'Procedure dr+theatre', 'At billing', ''],
              ['', 'Dr F. Donaghy', 'Garema Place Surgery', '2026-12-18', '8:15 AM', 'Removal of Stitches', 'At billing', ''],
            ],
          },
        },
        {
          id: 'held-billings',
          label: 'Held Billings',
          status: 'average',
          current: 11,
          previous: 11,
          target: 'None over 14 days.',
          description: 'There is 1 held billing over 14 days.',
          history: ['average', 'average', 'good', 'average', 'average', 'average', 'average', 'average'],
          trend: trend(weekLabels(51, 69), [5, 3, 4, 6, 5, 4, 4, 9, 11, 12, 10, 3, 7, 7, 16, 19, 14, 11, 11]),
          trendSecondary: {
            name: 'Held billings older than 14 days',
            values: [1, 0, 1, 1, 3, 0, 0, 0, 3, 3, 1, 1, 2, 0, 1, 1, 1, 2, 1],
            mode: 'overdueCount',
          },
          // Garema's held-account report is empty. Only the 23rd Nov invoice
          // is over 14 days. Eleven rows are dated up to 18th Dec; the six
          // dated 21st/22nd Dec are after the period. The 8th Dec rows are
          // exactly 14 days old, so not over.
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 14 },
            caption: "This week's held accounts (Best Practice)",
            columns: [
              { label: 'Date' }, { label: 'Invoice No' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Location' }, { label: 'Total', num: true },
            ],
            rows: [
              ['23/11/2026', '1637706', '', 'Dr William Fong', 'YourGP', '$45.05'],
              ['08/12/2026', '1644775', '', 'Dr Tom Wigglesworth', 'YourGP', '$266.50'],
              ['08/12/2026', '1645050', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$1.00'],
              ['08/12/2026', '1645121', '', 'Dr John Deery', 'YourGP', '$123.00'],
              ['15/12/2026', '1648280', '', 'Dr Mohammed Asif', 'YourGP', '$1.00'],
              ['15/12/2026', '1648301', '', 'Dr James Manley', 'YourGP', '$160.00'],
              ['15/12/2026', '1648315', '', 'Dr Ian Chan', 'YourGP', '$1.00'],
              ['15/12/2026', '1648329', '', 'Dr Mohammed Asif', 'YourGP', '$1.00'],
              ['15/12/2026', '1648607', '', 'Dr Sheahan Ranasinghe', 'YourGP', '$123.00'],
              ['17/12/2026', '1649615', '', 'Dr Mohammed Asif', 'YourGP', '$1.00'],
              ['18/12/2026', '1650421', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['21/12/2026', '1650834', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['22/12/2026', '1651172', '', 'Dr John Deery', 'YourGP', '$123.00'],
              ['22/12/2026', '1651174', '', 'Dr John Deery', 'YourGP', '$123.00'],
              ['22/12/2026', '1651233', '', 'Dr Reiham Ibrahim', 'YourGP', '$1.00'],
              ['22/12/2026', '1651418', '', 'Dr Mohammed Asif', 'YourGP', '$1.00'],
              ['22/12/2026', '1651420', '', 'Dr Mohammed Asif', 'YourGP', '$1.00'],
            ],
          },
        },
        {
          id: 'reception-to-advise',
          label: 'Reception to Advise',
          status: 'good',
          current: 5,
          previous: 6,
          target: 'All entries should have a call daily. No RTAs older than a week.',
          description: 'There are 0 RTAs older than 7 days.',
          history: ['average', 'average', 'good', 'good', 'good', 'good', 'average', 'good'],
          trend: trend(weekLabels(51, 69), [7, 6, 4, 2, 0, 3, 1, 3, 4, 5, 1, 5, 2, 0, 2, 2, 0, 6, 5]),
          // Follow up inbox, action "Reception to advise", status "Nil
          // status". The test record (dated 3rd Dec, Crace) is excluded at
          // Joshua's request. Nothing is over 7 days (the oldest real row is
          // 16th Dec, 6 days old); five rows are dated 16th-18th Dec (in
          // period) and three are dated 20th/22nd Dec (next-period).
          rawDataTable: {
            overdueRule: { dateColumn: 'Date checked', thresholdDays: 7, inclusive: true },
            caption: "This week's Reception to Advise (Best Practice)",
            columns: [
              { label: 'Attempts', num: true }, { label: 'Date checked' }, { label: 'Patient' }, { label: 'Location' },
            ],
            rows: [
              [2, '16/12/2026', '', 'Crace4Kids'],
              [3, '17/12/2026', '', 'Crace4Kids'],
              [1, '18/12/2026', '', 'Crace4Kids'],
              [2, '18/12/2026', '', 'Crace4Kids'],
              [2, '18/12/2026', '', 'Lyneham'],
              [1, '20/12/2026', '', 'Crace4Kids'],
              [1, '20/12/2026', '', 'Crace4Kids'],
              [0, '22/12/2026', '', 'Crace'],
            ],
          },
        },
        {
          id: 'unallocated-reports',
          label: 'Unallocated Reports',
          status: 'good',
          current: 0,
          previous: 4,
          target: 'Nothing should be over 1 day old.',
          description: 'There are no unallocated reports over 1 day.',
          history: ['average', 'average', 'good', 'average', 'average', 'good', 'average', 'good'],
          // Over-1-day count only, as always. YourGP's list with "Show
          // unallocated only", to 20th Dec, is empty: last week's four old
          // letters no longer show. Only items dated 21st/22nd Dec remain,
          // so none count. Garema's unallocated-reports window isn't on the
          // remote desktop login used this week, so Garema is recorded as 0
          // (as it was in #68).
          trend: trend(weekLabels(51, 69), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 5, 1, 0, 1, 1, 0, 4, 0]),
        },
        {
          id: 'ereferrals-out',
          label: 'eReferrals Out',
          status: 'good',
          current: 0,
          previous: 0,
          target: 'All need to be actioned within 7 days.',
          description: 'There are no e-Referrals over 7 days.',
          history: ['average', 'average', 'average', 'average', 'average', 'average', 'good', 'good'],
          trend: trend(weekLabels(51, 69), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 6, 6, 6, 6, 1, 1, 1, 0, 0]),
          trendSecondary: {
            name: 'Age of oldest eReferral (days)',
            values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 169, 177, 182, 189, 196, 203, 210, 0, 0],
            mode: 'maxAge',
          },
          // Garema's own Best Practice, eReferrals from 1st Jan with Hide
          // Actioned ticked, lists 29 rows (13th May to 3rd Dec), every one
          // "Waiting for Acknowledgement" - none is "removed / Invalid
          // namespace", so none counts. YourGP's list from 1st Jan has five
          // rows, all with a blank status (two are dated 22nd Dec).
          rawDataTable: {
            overdueRule: { dateColumn: 'Date', thresholdDays: 7 },
            caption: "This week's eReferrals over 7 days (Garema)",
            columns: [
              { label: 'Date' }, { label: 'Patient' }, { label: 'Provider' }, { label: 'Messaging Provider' },
              { label: 'Status' }, { label: 'Details' }, { label: 'Location' },
            ],
            rows: [],
          },
        },
      ],

      perClinicFolders: [
        {
          id: 'faxes-out-folder',
          label: 'Faxes Out Folder',
          current: 0,
          previous: 5,
          target: 0,
          status: 'good',
          history: ['good', 'average', 'good', 'average', 'average', 'average', 'average', 'good'],
          // Read through RDCMan (G:\Scanner on ygp-ts04). Only files modified
          // 14th-18th Dec count (subfolders ignored): all three clinic folders
          // hold subfolders only, no loose files.
          clinics: [
            { clinic: 'Crace', current: 0, previous: 1, status: 'good', history4: ['good', 'average', 'average', 'good'] },
            { clinic: 'Denman', current: 0, previous: 2, status: 'good', history4: ['good', 'good', 'average', 'good'] },
            { clinic: 'Lyneham', current: 0, previous: 2, status: 'good', history4: ['average', 'good', 'average', 'good'] },
          ],
        },
        {
          id: 'direct-to-patient-file-folder',
          label: 'Direct to Patient File Folder',
          current: 10,
          previous: 7,
          target: 0,
          // Unresolved files count, including persisting pre-period ones;
          // files dated after 18th Dec don't. Crace: 24th Nov x2, 30th Nov,
          // 9th Dec, 14th Dec and 16th Dec. Denman: 14th Dec. Lyneham: 19th
          // Nov, 25th Nov and 1st Dec (two files of 22nd Dec excluded).
          clinics: [
            { clinic: 'Crace', current: 6, previous: 4, status: 'average', history4: ['average', 'average', 'average', 'average'] },
            { clinic: 'Denman', current: 1, previous: 0, status: 'average', history4: ['good', 'good', 'good', 'average'] },
            { clinic: 'Lyneham', current: 3, previous: 3, status: 'average', history4: ['average', 'average', 'average', 'average'] },
          ],
        },
      ],

      patientClaiming: {
        label: 'Patient Claiming',
        subtitle: 'Patients who have not received their rebates since 25th August 2025',
        current: 116,
        currentAmount: 11707.30,
        note: null,
        clinics: [
          { clinic: 'Crace', patients: 22, amount: 2859.60 },
          { clinic: 'Crace4Kids', patients: 45, amount: 3899.15 },
          { clinic: 'Denman', patients: 37, amount: 3566.95 },
          { clinic: 'Lyneham', patients: 12, amount: 1381.60 },
        ],
        trend4: {
          labels: ['R66 (1 Dec)', 'R67 (8 Dec)', 'R68 (15 Dec)', 'R69 (22 Dec)'],
          patients: [113, 115, 118, 116],
          amounts: [11487.40, 11767.20, 11923.55, 11707.30],
        },
      },

      atAGlance: [
        // Same filters as before (Follow up inbox, read in Best Practice via
        // RDCMan): Doctor to Advise = "Doctor to advise" + "Nil status";
        // Urgent (Unbooked) = "Urgent appointment" + "Nil status";
        // Receptionist to Advise (Contacted) = "Reception to advise" +
        // "Contacted". Counted by rows, not unique patients.
        { id: 'doctor-to-advise', label: 'Doctor to Advise (Nil)', value: 0, status: 'good' },
        { id: 'urgent-unbooked', label: 'Urgent (Unbooked) Appointments', value: 9, status: 'average' },
        { id: 'receptionist-to-advise', label: 'Receptionist to Advise (Contacted)', value: 2, status: 'average' },
        {
          id: 'healthlink-forms-parked',
          label: 'Healthlink Forms in Parked',
          value: null,
          status: null,
          olderReportOnly: true,
          note: 'Shown in Report #36 (6th May 2026) as 12; dropped from the "At a Glance" tile by Report #55 and still absent in Reports #56 through #69.',
        },
      ],

      hotdocNuas: [
        {
          id: 'hotdoc-to-action',
          label: 'To Action',
          status: null,
          current: null,
          target: 'Less than 5.',
          olderReportOnly: true,
          note: 'Tracked with its own traffic light and trend chart through Report #53 (current position 24); by Report #55 it still appears in the raw HotDoc widget (3), by Report #56 (2), Report #57 (4), Report #58, Report #59 (1), Report #60 (7), Report #61 (12) and Report #62 (17) too — still no dedicated tracker card. Not provided for Reports #63 through #66 either; Report #67 (Results Activity screen) showed To Action 2; Report #68 showed To Action 3; Report #69 showed none (0).',
        },
        {
          id: 'hotdoc-to-call',
          label: 'To Call',
          status: 'good',
          current: 45,
          previous: 47,
          target: 'Less than 50.',
          trend: trend(weekLabels(51, 69), [125, 145, 123, 83, 88, 30, 47, 54, 43, 69, 64, 69, 68, 27, 48, 25, 45, 47, 45]),
          // Read on screen (no PDF needed): 45 To Call rows across two pages
          // (25 + 20), matching the badge. Phone attempts (3rd of 4 icons)
          // summed across all 45 rows = 34 (was 10 last week).
          trendSecondary: {
            name: 'Calls attempted',
            values: [null, null, null, null, null, null, null, null, null, null, 40, 35, 58, 20, 38, 22, 39, 10, 34],
          },
        },
        {
          id: 'hotdoc-unresolved',
          label: 'Unresolved',
          status: 'average',
          current: 10,
          previous: 10,
          target: 'Less than 10.',
          trend: trend(weekLabels(51, 69), [20, 21, 3, 13, 8, 8, 20, 27, 14, 17, 20, 12, 8, 18, 23, 21, 12, 10, 10]),
        },
      ],
      // No commentary supplied this report.
      hotdocCommentary: null,
    },
  };
})();
