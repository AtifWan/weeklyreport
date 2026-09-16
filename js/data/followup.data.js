/*
  Follow-Up & Action Queues — data module (Phase 1: static, hand-extracted
  from Report #55, 16 Sep 2026, with a couple of fields noted as present
  only in older editions — see the `olderReportOnly` flags below).

  Shared tracker shape used across this file (and debt.data.js):
    id            stable slug
    label         tracker name as printed on the report
    status        'good' | 'average' | 'atrisk' | null (null = not scored)
    current       current value/text, as printed ("Current position = ...")
    previous      the "(was X)" comparison value, or null if not shown
    target        target text, as printed
    description   plain-language explanation, as printed (may be omitted)
    history5      5-week traffic-light strip, oldest -> last week (optional)
    trend         { labels:[...], values:[...] } up-to-19-report series (optional)

  The report's own 18/19-report trend charts don't all cover the same
  window every week (older editions show more history for some charts than
  others) — `trend` simply holds whatever the source chart showed for this
  report, so a shorter or longer array is expected and fine.
*/
(function () {
  window.DASHBOARD_DATA = window.DASHBOARD_DATA || {};

  var REPORT_LABELS_19 = [
    'R37 (13 May)', 'R38 (19 May)', 'R39 (26 May)', 'R40 (3 Jun)', 'R41 (10 Jun)',
    'R42 (17 Jun)', 'R43 (23 Jun)', 'R44 (30 Jun)', 'R45 (7 Jul)', 'R46 (14 Jul)',
    'R47 (21 Jul)', 'R48 (28 Jul)', 'R49 (4 Aug)', 'R50 (11 Aug)', 'R51 (18 Aug)',
    'R52 (25 Aug)', 'R53 (1 Sep)', 'R54 (8 Sep)', 'R55 (16 Sep)',
  ];

  function trend19(values) {
    return { labels: REPORT_LABELS_19, values: values };
  }

  window.DASHBOARD_DATA.followup = {
    queueTrackers: [
      {
        id: 'medicare-rejections',
        label: 'Medicare Rejections',
        status: 'average',
        current: 2,
        previous: 13,
        target: '0 claims older than 7 days.',
        description: 'There is 1 claim older than 7 days.',
        history5: ['average', 'average', 'average', 'average', 'average'],
        trend: trend19([24, 26, 2, 2, 3, 2, 0, 4, 0, 2, 3, 11, 17, 6, 8, 6, 8, 13, 2]),
      },
      {
        id: 'uncompleted-appointments',
        label: 'Uncompleted Appointments',
        status: 'good',
        current: 0,
        previous: 2,
        target: '0.',
        description: 'There are 0 uncompleted appointments.',
        history5: ['average', 'good', 'good', 'average', 'average'],
        trend: trend19([22, 3, 0, 2, 3, 4, 0, 1, 1, 0, 0, 0, 1, 4, 0, 0, 1, 2, 0]),
      },
      {
        id: 'held-billings',
        label: 'Held Billings',
        status: 'average',
        current: 6,
        previous: 4,
        target: 'None over 14 days.',
        description: 'There are 3 held billings over 14 days.',
        history5: ['average', 'average', 'good', 'average', 'average'],
        trend: trend19([12, 6, 11, 8, 6, 6, 6, 3, 5, 3, 6, 6, 8, 7, 5, 3, 4, 6, 5]),
      },
      {
        id: 'reception-to-advise',
        label: 'Reception to Advise',
        status: 'good',
        current: 0,
        previous: 2,
        target: 'All entries should have a call daily. No RTAs older than a week.',
        description: 'There are 0 RTAs older than 7 days.',
        history5: ['good', 'average', 'good', 'average', 'good'],
        trend: trend19([2, 1, 3, 2, 5, 2, 2, 1, 0, 0, 1, 0, 1, 2, 7, 6, 4, 2, 0]),
      },
      {
        id: 'unallocated-reports',
        label: 'Unallocated Reports',
        status: 'good',
        current: 0,
        previous: 0,
        target: 'Nothing should be over 1 day old.',
        description: null,
        history5: ['good', 'good', 'good', 'good', 'good'],
        trend: trend19([0, 0, 0, 0, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 1, 0]),
      },
      {
        id: 'ereferrals-out',
        label: 'eReferrals Out',
        status: 'good',
        current: 0,
        previous: 0,
        target: 'All need to be actioned within 7 days.',
        description: null,
        history5: ['good', 'good', 'good', 'good', 'good'],
        trend: trend19([25, 0, 0, 0, 2, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]),
        trendSecondary: {
          name: 'Age of oldest eReferral (days)',
          values: [30, 0, 0, 0, 7, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
        },
      },
    ],

    // Faxes Out Folder and Direct-to-Patient File Folder are tracked per
    // clinic. Each clinic gets its own status + 4-week history strip
    // (these per-clinic tiles print 4 points, not 5 — there's no separate
    // "current" icon alongside the strip the way the section-header tiles
    // above have one).
    perClinicFolders: [
      {
        id: 'faxes-out-folder',
        label: 'Faxes Out Folder',
        current: 0,
        previous: 0,
        target: 0,
        clinics: [
          { clinic: 'Crace', current: 0, previous: 0, status: 'average', history4: ['good', 'average', 'good', 'good'] },
          { clinic: 'Denman', current: 0, previous: 0, status: 'good', history4: ['good', 'good', 'good', 'good'] },
          { clinic: 'Lyneham', current: 0, previous: 0, status: 'average', history4: ['average', 'good', 'good', 'good'] },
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
          { clinic: 'Lyneham', current: 0, previous: 0, status: 'good', history4: ['average', 'good', 'good', 'good'] },
        ],
      },
    ],

    patientClaiming: {
      label: 'Patient Claiming',
      subtitle: 'Patients who have not received their rebates since 25th August 2025',
      current: 121,
      currentAmount: 11415.65,
      olderReportOnly: false,
      // Not present at all in Report #36 (6th May 2026) — this whole
      // tracker is a newer addition, like the debt/payment section.
      note: 'Not present in editions before Report #37 — Report #36 has no Patient Claiming section.',
      clinics: [
        { clinic: 'Crace', patients: 18, amount: 2328.25 },
        { clinic: 'Crace4Kids', patients: 44, amount: 3502.65 },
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
        note: 'Tracked with its own traffic light in Report #36 (current position 5); by Report #55 it still appears in the raw HotDoc widget (3) but no longer has a dedicated tracker card.',
      },
      {
        id: 'hotdoc-to-call',
        label: 'To Call',
        status: 'atrisk',
        current: 88,
        previous: null,
        target: 'Less than 50.',
        trend: trend19([87, 98, 112, 140, 138, 78, 79, 111, 113, 107, 79, 86, 101, 121, 125, 145, 123, 83, 88]),
      },
      {
        id: 'hotdoc-unresolved',
        label: 'Unresolved',
        status: 'good',
        current: 8,
        previous: null,
        target: 'Less than 40.',
        trend: trend19([23, 33, 30, 21, 21, 29, 32, 0, 1, 3, 4, 2, 4, 14, 20, 21, 3, 13, 8]),
      },
    ],
    hotdocCommentary: 'The trend requires some attention.',
  };
})();
