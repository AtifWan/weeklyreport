/*
  Overview — data module.

  This page doesn't hold its own numbers. It curates a condensed view
  (status + current value + trend arrow only, no descriptions or full
  charts) pulled from the four detail pages' own data modules for
  whichever report is currently selected, so the headline figures on
  Overview can never drift out of sync with the detail pages — there is
  exactly one place each number is typed in, and switching the report
  picker just re-runs this same curation against a different report id.

  Load order in index.html matters: reports.registry.js, debt.data.js,
  followup.data.js, reviews.data.js and staff.data.js must run before this
  file.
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

  function worstStatus(statuses) {
    var worst = 'good';
    statuses.forEach(function (s) {
      if (s === 'atrisk') worst = 'atrisk';
      else if (s === 'average' && worst !== 'atrisk') worst = 'average';
    });
    return worst;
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
      // Carried through so Overview's cards can draw the same sparkline
      // as the detail page: a numeric trend where one exists, otherwise
      // the qualitative weekly history (mapped onto an ordinal scale by
      // the sparkline helper itself).
      trend: tracker.trend ? tracker.trend.values : null,
      sparklineHistory: tracker.trend ? null : (tracker.history || null),
      // The raw weekly good/average/atrisk history, unconditionally (not
      // just when there's no numeric trend) — Follow-Up & Action Queues'
      // traffic-light card on Overview shows this strip directly rather
      // than a sparkline derived from it.
      history: tracker.history || null,
    };
  }

  function buildSections(reportId) {
    var sections = [];
    var debt = D.debt && D.debt[reportId];
    var followup = D.followup && D.followup[reportId];
    var reviews = D.reviews && D.reviews[reportId];
    var staff = D.staff && D.staff[reportId];

    if (debt && debt.available) {
      sections.push({
        id: 'debt-payment',
        title: 'Debt & Payment Processing',
        pageId: 'debt',
        cards: debt.groups.reduce(function (acc, g) {
          return acc.concat(g.trackers.map(condensed));
        }, []),
      });
    }

    if (followup) {
      var followupCards = followup.queueTrackers.map(condensed);

      // Per-clinic folders: one condensed card per folder type, status =
      // worst of its clinics (atrisk > average > good) since Overview
      // shows one tile per major tracker, not per clinic.
      followup.perClinicFolders.forEach(function (folder) {
        // A folder's overall traffic light and weekly history are its own
        // figures in the source report, not something derivable from its
        // per-clinic breakdown (different week count, and not simply
        // "worst of the 3 clinics" — confirmed against the source PDF for
        // Faxes Out Folder, whose real status/history didn't match that
        // computation). Use the hand-transcribed fields when the folder
        // has them; only fall back to worst-of-clinics for status (and no
        // history strip at all) when it doesn't.
        var statuses = folder.clinics.map(function (c) { return c.status; });
        followupCards.push({
          id: folder.id,
          label: folder.label,
          status: folder.status || worstStatus(statuses),
          current: folder.current,
          previous: folder.previous,
          arrow: arrowFromNumbers(folder.current, folder.previous),
          target: folder.target + '.',
          history: folder.history || null,
        });
      });

      if (followup.patientClaiming) {
        var pc = followup.patientClaiming;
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

      followup.hotdocNuas.forEach(function (t) {
        if (t.olderReportOnly) return;
        followupCards.push(condensed(t));
      });

      // At a Glance's items merge straight into the same card list (Kenny
      // feedback, Category 3: "everything in one place" on Overview)
      // rather than sitting in a separate section — they already carry a
      // real status, same as every other Practice Health tracker.
      followup.atAGlance
        .filter(function (i) { return !i.olderReportOnly; })
        .forEach(function (i) {
          followupCards.push({ id: i.id, label: i.label, status: i.status, current: i.value, previous: null, arrow: null, target: null });
        });

      sections.push({ id: 'followup', title: 'Practice Health', pageId: 'followup', cards: followupCards });
    }

    if (reviews) {
      sections.push({
        id: 'reviews',
        title: 'Reviews & Trends',
        pageId: 'reviews',
        cards: reviews.clinics.map(function (c) {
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

    if (staff) {
      sections.push({
        id: 'staff',
        title: 'SLIDE Dashboard',
        pageId: 'staff',
        cards: [
          { id: 'staff-total', label: 'Total staff', status: null, current: staff.totals.total, previous: null, arrow: null, target: null },
          { id: 'staff-onboarding', label: 'Onboarding', status: 'good', current: staff.totals.onboarding, previous: null, arrow: null, target: null },
          { id: 'staff-induction', label: 'In induction', status: 'average', current: staff.totals.induction, previous: null, arrow: null, target: null },
          { id: 'staff-offboarding', label: 'Offboarding', status: 'average', current: staff.totals.offboarding, previous: null, arrow: null, target: null },
        ],
      });
    }

    return sections;
  }

  function reportMeta(reportId) {
    var reg = D.reportsRegistry.byNumber[reportId];
    var followup = D.followup && D.followup[reportId];
    return {
      number: reportId,
      label: reg.label,
      dateLabel: reg.dateLabel,
      hotdocCommentary: followup ? followup.hotdocCommentary : null,
    };
  }

  D.overview = {
    buildSections: buildSections,
    reportMeta: reportMeta,
  };
})();
