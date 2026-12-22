/*
  Report registry — every weekly "Practice Performance Dashboard" snapshot
  from Report #1 (26th Aug 2025) to Report #62 (3rd Nov 2026), with its
  date and whether Phase 1 has real data loaded for it.

  Every date up to #62 is real (taken from the date labels printed across
  these reports' own trend charts), but only the 25 listed in LOADED have
  `hasData: true` — the editions this build was actually given. Every
  other date has no data behind it yet; the calendar picker shows them,
  greyed out, ready for Phase 2 to fill in as more reports are wired up.
*/
(function () {
  window.DASHBOARD_DATA = window.DASHBOARD_DATA || {};

  var RAW = [
    [1, '2025-08-26'], [2, '2025-09-02'], [3, '2025-09-09'], [4, '2025-09-16'],
    [5, '2025-09-24'], [6, '2025-09-30'], [7, '2025-10-07'], [8, '2025-10-17'],
    [9, '2025-10-24'], [10, '2025-11-04'], [11, '2025-11-11'], [12, '2025-11-18'],
    [13, '2025-11-25'], [14, '2025-12-03'], [15, '2025-12-09'], [16, '2025-12-16'],
    [17, '2025-12-23'], [18, '2025-12-30'], [19, '2026-01-06'], [20, '2026-01-13'],
    [21, '2026-01-20'], [22, '2026-01-27'], [23, '2026-02-03'], [24, '2026-02-10'],
    [25, '2026-02-17'], [26, '2026-02-24'], [27, '2026-03-03'], [28, '2026-03-11'],
    [29, '2026-03-17'], [30, '2026-03-27'], [31, '2026-04-01'], [32, '2026-04-09'],
    [33, '2026-04-14'], [34, '2026-04-21'], [35, '2026-04-29'], [36, '2026-05-06'],
    [37, '2026-05-13'], [38, '2026-05-19'], [39, '2026-05-26'], [40, '2026-06-03'],
    [41, '2026-06-10'], [42, '2026-06-17'], [43, '2026-06-23'], [44, '2026-06-30'],
    [45, '2026-07-07'], [46, '2026-07-14'], [47, '2026-07-21'], [48, '2026-07-28'],
    [49, '2026-08-04'], [50, '2026-08-11'], [51, '2026-08-18'], [52, '2026-08-25'],
    [53, '2026-09-01'], [54, '2026-09-08'], [55, '2026-09-16'], [56, '2026-09-22'],
    [57, '2026-09-29'], [58, '2026-10-07'], [59, '2026-10-14'], [60, '2026-10-20'],
    [61, '2026-10-27'], [62, '2026-11-03'], [63, '2026-11-10'], [64, '2026-11-17'], [65, '2026-11-24'],
    [66, '2026-12-01'],
    [67, '2026-12-08'],
    [68, '2026-12-15'],
    [69, '2026-12-22'],
  ];

  var LOADED = { 36: true, 38: true, 39: true, 41: true, 42: true, 43: true, 44: true, 45: true, 46: true, 47: true, 48: true, 49: true, 50: true, 51: true, 52: true, 53: true, 54: true, 55: true, 56: true, 57: true, 58: true, 59: true, 60: true, 61: true, 62: true, 63: true, 64: true, 65: true, 66: true, 67: true, 68: true, 69: true };
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Kenny feedback, Category 2026-11 (overdue colouring): each report's own
  // cover page prints a "Snapshot @ 10:00am on <date>" line, which is the
  // real "as of" reference for deciding whether a raw-data row is overdue
  // — it's consistently a day later than the date this registry otherwise
  // keys reports by (RAW above; that date comes from each report's PDF
  // filename, not its cover page) for #61/#62, but #59 and #60's own
  // cover pages print the same date as RAW — read directly rather than
  // assumed, since the offset doesn't hold for every report. Only
  // populated for the four reports that actually carry real raw-data
  // tables with dated rows so far; every other report has no overdue
  // colouring to compute regardless.
  var SNAPSHOT_ISO = { 59: '2026-10-14', 60: '2026-10-20', 61: '2026-10-28', 62: '2026-11-04', 63: '2026-11-10', 64: '2026-11-17', 65: '2026-11-24', 66: '2026-12-01', 67: '2026-12-08', 68: '2026-12-15', 69: '2026-12-22' };

  // Kenny feedback, Category 2026-11 (tracking period): each report's own
  // cover page also prints "Reporting on the period <start> – <end>" —
  // the live claiming/billing export behind a raw-data table is taken
  // days after that period closes (see snapshotIso above), so it
  // sometimes already shows the *next* period's earliest rows. Those get
  // split into their own reference table rather than counted; this is
  // what decides the split. Same four reports as SNAPSHOT_ISO, for the
  // same reason — only they have row-level data to split in the first
  // place.
  var PERIOD_END_ISO = { 59: '2026-10-09', 60: '2026-10-16', 61: '2026-10-23', 62: '2026-10-30', 63: '2026-11-06', 64: '2026-11-13', 65: '2026-11-20', 66: '2026-11-27', 67: '2026-12-04', 68: '2026-12-11', 69: '2026-12-18' };
  var PERIOD_LABEL = { 59: '5th–9th Oct 2026', 60: '12th–16th Oct 2026', 61: '19th–23rd Oct 2026', 62: '26th–30th Oct 2026', 63: '2nd–6th Nov 2026', 64: '9th–13th Nov 2026', 65: '16th–20th Nov 2026', 66: '23rd–27th Nov 2026', 67: '30th Nov–4th Dec 2026', 68: '7th–11th Dec 2026', 69: '14th–18th Dec 2026' };

  var reports = RAW.map(function (row) {
    var num = row[0], iso = row[1];
    var parts = iso.split('-').map(Number);
    var d = new Date(parts[0], parts[1] - 1, parts[2]);
    return {
      number: num,
      iso: iso,
      label: 'Report #' + num,
      dateLabel: d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + parts[0],
      hasData: !!LOADED[num],
      snapshotIso: SNAPSHOT_ISO[num] || null,
      periodEndIso: PERIOD_END_ISO[num] || null,
      periodLabel: PERIOD_LABEL[num] || null,
    };
  });

  window.DASHBOARD_DATA.reportsRegistry = {
    reports: reports,
    latest: 69,
    byNumber: reports.reduce(function (acc, r) { acc[r.number] = r; return acc; }, {}),
    byIso: reports.reduce(function (acc, r) { acc[r.iso] = r; return acc; }, {}),
  };
})();
