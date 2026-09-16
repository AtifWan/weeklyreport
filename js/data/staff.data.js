/*
  Staff & Doctors (SLIDE onboarding / induction / offboarding) — data module
  (Phase 1: static, hand-extracted from Report #55, 16 Sep 2026).

  Card fields intentionally mirror the SLIDE dashboard screenshot: some
  dates look inconsistent (e.g. an offboarding "Last Day of Work" earlier
  than its "SLIDE Offboarding Started" date) — that's transcribed as-is
  from the source, not a bug in this app.
*/
(function () {
  window.DASHBOARD_DATA = window.DASHBOARD_DATA || {};

  window.DASHBOARD_DATA.staff = {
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
        {
          name: 'Emily Pettett',
          role: 'Medical Receptionist',
          dept: 'RECEPTION',
          coach: 'Megan Wright',
          firstDay: '13 Apr 2026',
          weekLabel: 'Week 23 of 26',
        },
        {
          name: 'Alexandra Cownie',
          role: 'Site Manager',
          dept: 'BUSINESS',
          coach: 'John Deery',
          firstDay: '15 July 2026',
          weekLabel: 'Week 10 of 26',
        },
        {
          name: 'Lucinda Gonzalez',
          role: 'Medical Receptionist',
          dept: 'RECEPTION',
          coach: 'Megan Wright',
          firstDay: '13 Apr 2026',
          weekLabel: 'Week 23 of 26',
        },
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
        {
          name: 'Jasmina Soldolovic',
          role: 'Medical Receptionist',
          dept: 'RECEPTION',
          coach: 'Megan Wright',
          firstDay: '29 June 2026',
          weekLabel: 'Week 12 of 26',
        },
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
  };
})();
