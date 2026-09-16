/*
  Overview — data module.

  This page doesn't hold its own numbers. It curates a condensed view
  (status + current value + trend arrow only, no descriptions or full
  charts) pulled from the four detail pages' own data modules, so the
  headline figures on Overview can never drift out of sync with the
  detail pages — there is exactly one place each number is typed in.

  Load order in index.html matters: debt.data.js, followup.data.js,
  reviews.data.js and staff.data.js must run before this file.
*/
(function () {
  window.DASHBOARD_DATA = window.DASHBOARD_DATA || {};
  var D = window.DASHBOARD_DATA;

  function arrowFromNumbers(current, previous) {
    if (typeof current !== 'number' || typeof previous !== 'number') return null;
    if (current > previous) return 'up';
    if (current < previous) return 'down';
    return 'flat';
  }

  function condensed(tracker) {
    return {
      id: tracker.id,
      label: tracker.label,
      status: tracker.status,
      current: tracker.current,
      previous: tracker.previous,
      arrow: arrowFromNumbers(tracker.current, tracker.previous),
      target: tracker.target,
    };
  }

  function buildSections() {
    var sections = [];

    if (D.debt && D.debt.available) {
      sections.push({
        id: 'debt-payment',
        title: 'Debt & Payment Processing',
        pageId: 'debt',
        cards: D.debt.groups.reduce(function (acc, g) {
          return acc.concat(g.trackers.map(condensed));
        }, []),
      });
    }

    if (D.followup) {
      var followupCards = D.followup.queueTrackers.map(condensed);

      // Per-clinic folders: one condensed card per folder type, status =
      // worst of its clinics (atrisk > average > good) since Overview
      // shows one tile per major tracker, not per clinic.
      D.followup.perClinicFolders.forEach(function (folder) {
        var worst = 'good';
        folder.clinics.forEach(function (c) {
          if (c.status === 'atrisk') worst = 'atrisk';
          else if (c.status === 'average' && worst !== 'atrisk') worst = 'average';
        });
        followupCards.push({
          id: folder.id,
          label: folder.label,
          status: worst,
          current: folder.current,
          previous: folder.previous,
          arrow: arrowFromNumbers(folder.current, folder.previous),
          target: folder.target + '.',
        });
      });

      if (D.followup.patientClaiming) {
        var pc = D.followup.patientClaiming;
        followupCards.push({
          id: 'patient-claiming',
          label: pc.label,
          status: 'atrisk',
          current: pc.current,
          previous: null,
          arrow: 'up',
          target: '$' + pc.currentAmount.toLocaleString('en-AU', { minimumFractionDigits: 2 }) + ' in unreceived rebates',
          plainCaption: true,
        });
      }

      D.followup.hotdocNuas.forEach(function (t) {
        if (t.olderReportOnly) return;
        followupCards.push(condensed(t));
      });

      sections.push({ id: 'followup', title: 'Follow-Up & Action Queues', pageId: 'followup', cards: followupCards });

      sections.push({
        id: 'at-a-glance',
        title: 'At a Glance',
        pageId: 'followup',
        cards: D.followup.atAGlance
          .filter(function (i) { return !i.olderReportOnly; })
          .map(function (i) {
            return { id: i.id, label: i.label, status: i.status, current: i.value, previous: null, arrow: null, target: null };
          }),
      });
    }

    if (D.reviews) {
      sections.push({
        id: 'reviews',
        title: 'Reviews & Trends',
        pageId: 'reviews',
        cards: D.reviews.clinics.map(function (c) {
          return {
            id: c.name,
            label: c.name.replace('YourGP@', ''),
            status: c.trend === 'increased' ? 'good' : c.trend === 'decreased' ? 'atrisk' : 'average',
            current: c.rating + '★ (' + c.reviewCount + ')',
            previous: null,
            arrow: c.trend === 'increased' ? 'up' : c.trend === 'decreased' ? 'down' : 'flat',
            target: 'Last 20 avg ' + c.rolling20Avg,
            plainCaption: true,
          };
        }),
      });
    }

    if (D.staff) {
      sections.push({
        id: 'staff',
        title: 'Staff & Doctors',
        pageId: 'staff',
        cards: [
          { id: 'staff-total', label: 'Total staff', status: null, current: D.staff.totals.total, previous: null, arrow: null, target: null },
          { id: 'staff-onboarding', label: 'Onboarding', status: 'good', current: D.staff.totals.onboarding, previous: null, arrow: null, target: null },
          { id: 'staff-induction', label: 'In induction', status: 'average', current: D.staff.totals.induction, previous: null, arrow: null, target: null },
          { id: 'staff-offboarding', label: 'Offboarding', status: 'average', current: D.staff.totals.offboarding, previous: null, arrow: null, target: null },
        ],
      });
    }

    return sections;
  }

  D.overview = {
    reportMeta: {
      number: 55,
      label: 'Report #55',
      snapshot: '9:30am, Wednesday 16th September 2026',
      period: '7th August 2026 – 11th September 2026',
    },
    get sections() {
      return buildSections();
    },
  };
})();
