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
  };
})();
