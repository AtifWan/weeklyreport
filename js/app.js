/*
  Practice Performance Dashboard — router + renderers.
  Reads from window.DASHBOARD_DATA (populated by js/data/*.js, loaded
  before this file) and renders each of the five pages on demand. Swapping
  Phase 1's static data modules for a live fetch in Phase 2 changes nothing
  here — the renderers only ever read the shared tracker/data shapes.
*/
(function () {
  'use strict';

  var D = window.DASHBOARD_DATA;
  var PAGES = ['overview', 'debt', 'followup', 'reviews', 'staff'];

  /* ---------- tiny helpers ---------- */

  function esc(s) {
    if (s == null) return '';
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function money(n) {
    if (typeof n !== 'number') return '—';
    return '$' + n.toLocaleString('en-AU', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function statusWord(status) {
    return { good: 'Good', average: 'Average', atrisk: 'At risk' }[status] || 'Not scored';
  }

  function histGlyph(status) {
    return { good: '✓', average: '–', atrisk: '✕' }[status] || '?';
  }

  function el(html) {
    var t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }

  /* ---------- shared bits: traffic light, history strip, arrow ---------- */

  function tlightHtml(status) {
    var cls = status || 'none';
    return (
      '<div class="tlight ' + cls + '" role="img" aria-label="Status: ' + statusWord(status) + '">' +
      '<i></i><i></i><i></i></div>'
    );
  }

  function histStripHtml(history, label) {
    if (!history || !history.length) return '';
    var dots = history
      .map(function (s) {
        return '<span class="hd ' + s + '" title="' + statusWord(s) + '">' + histGlyph(s) + '</span>';
      })
      .join('');
    return '<div class="tlhist">' + dots + '</div><div class="tlhist-lbl">' + esc(label || (history.length + '-week history, oldest → last week')) + '</div>';
  }

  function arrowHtml(arrow) {
    if (!arrow) return '';
    var glyph = { up: '▲', down: '▼', flat: '–' }[arrow];
    return '<span class="tcard-arrow ' + arrow + '">' + glyph + '</span>';
  }

  /* ---------- chart helpers (inline SVG, no library) ---------- */

  function niceMax(max) {
    if (max <= 0) return 10;
    var mag = Math.pow(10, Math.floor(Math.log10(max)));
    var norm = max / mag;
    var step = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10;
    return step * mag;
  }

  function trendChartSVG(series, opts) {
    opts = opts || {};
    var values = series.values;
    var labels = series.labels;
    var secondary = opts.secondary;
    // Trend charts always sit inside a narrow tracker-card (~360-420px
    // rendered), so the viewBox is tuned for that width rather than a
    // generic 900 — a wider viewBox scaled down that far makes the value
    // and axis labels shrink to unreadable.
    var W = 440, H = 150, padL = 22, padR = 10, padT = 14, padB = 26;
    var innerW = W - padL - padR, innerH = H - padT - padB;
    var allVals = values.concat(secondary ? secondary.values : []);
    var max = niceMax(Math.max.apply(null, allVals.concat([1])));
    var n = values.length;
    var stepX = n > 1 ? innerW / (n - 1) : 0;
    var tickEvery = Math.max(1, Math.ceil(n / 7));

    function xy(i, v) {
      var x = padL + stepX * i;
      var y = padT + innerH - (v / max) * innerH;
      return [x, y];
    }

    function pathFor(vals) {
      return vals
        .map(function (v, i) {
          var p = xy(i, v);
          return (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ',' + p[1].toFixed(1);
        })
        .join(' ');
    }

    var dots = values
      .map(function (v, i) {
        var p = xy(i, v);
        var lbl = esc(labels[i] || '');
        var showVal = n <= 8 || i % tickEvery === 0 || i === n - 1;
        return (
          '<circle class="tc-dot" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="2.4"><title>' + lbl + ': ' + v + '</title></circle>' +
          (showVal ? '<text class="tc-val" x="' + p[0].toFixed(1) + '" y="' + (p[1] - 5).toFixed(1) + '" text-anchor="middle">' + v + '</text>' : '')
        );
      })
      .join('');

    var ticks = labels
      .map(function (lbl, i) {
        if (i % tickEvery !== 0 && i !== n - 1) return '';
        var p = xy(i, 0);
        var short = (String(lbl).match(/^R\d+/) || [String(lbl)])[0];
        return '<text class="tc-x" x="' + p[0].toFixed(1) + '" y="' + (H - 4) + '" text-anchor="middle">' + esc(short) + '</text>';
      })
      .join('');

    var secondaryPath = secondary
      ? '<path class="tc-line2" d="' + pathFor(secondary.values) + '"/>'
      : '';

    var legend = secondary
      ? '<div class="trend-legend"><span><i></i>Count</span><span><i class="b"></i>' + esc(secondary.name) + '</span></div>'
      : '';

    return (
      '<div class="chartbox"><svg class="trendchart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMinYMin meet">' +
      '<line class="tc-axis" x1="' + padL + '" y1="' + (padT + innerH) + '" x2="' + (W - padR) + '" y2="' + (padT + innerH) + '"/>' +
      '<path class="tc-line" d="' + pathFor(values) + '"/>' +
      secondaryPath + dots + ticks +
      '</svg></div>' + legend
    );
  }

  function barChartSVG(series, opts) {
    opts = opts || {};
    var values = series.values, labels = series.labels;
    var n = values.length;
    // Default viewBox assumes a wide, full-panel chart (e.g. Document
    // Audit, 19 bars). A narrower call site (e.g. the 4-bar Patient
    // Claiming charts, each in a half-width grid2 column) passes a
    // smaller `width` so its labels don't scale down into illegibility,
    // and skips the rotation it doesn't need with only a few short labels.
    var W = opts.width || 900, H = 190, padL = 34, padR = 10, padT = 16, padB = opts.rotateLabels === false ? 26 : 40;
    var innerW = W - padL - padR, innerH = H - padT - padB;
    var max = niceMax(Math.max.apply(null, values));
    var gap = 4;
    var barW = innerW / n - gap;
    var rotate = opts.rotateLabels !== false && n > 6;

    var bars = values
      .map(function (v, i) {
        var x = padL + i * (barW + gap);
        var h = (v / max) * innerH;
        var y = padT + innerH - h;
        var short = (String(labels[i]).match(/^R\d+/) || [String(labels[i])])[0];
        var xLabel = rotate
          ? '<text class="bc-x" x="' + (x + barW / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="end" transform="rotate(-55 ' + (x + barW / 2).toFixed(1) + ' ' + (H - 8) + ')">' + esc(short) + '</text>'
          : '<text class="bc-x" x="' + (x + barW / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(short) + '</text>';
        return (
          '<rect class="bc-bar" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + h.toFixed(1) + '"><title>' + esc(labels[i]) + ': ' + v + '</title></rect>' +
          '<text class="bc-val" x="' + (x + barW / 2).toFixed(1) + '" y="' + (y - 4).toFixed(1) + '" text-anchor="middle">' + v + '</text>' +
          xLabel
        );
      })
      .join('');

    return (
      '<div class="chartbox"><svg class="barchart" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMinYMin meet">' +
      '<line class="bc-axis" x1="' + padL + '" y1="' + (padT + innerH) + '" x2="' + (W - padR) + '" y2="' + (padT + innerH) + '"/>' +
      bars + '</svg></div>'
    );
  }

  function stars(rating) {
    var full = Math.round(rating);
    return '<span class="rc-stars" aria-label="' + rating + ' out of 5 stars">' + '★'.repeat(full) + '☆'.repeat(5 - full) + '</span>';
  }

  /* ---------- Overview ---------- */

  function renderOverview() {
    var root = document.getElementById('view-overview');
    var o = D.overview;
    var meta =
      '<div class="report-meta"><span><b>' + esc(o.reportMeta.label) + '</b></span>' +
      '<span>Snapshot: ' + esc(o.reportMeta.snapshot) + '</span>' +
      '<span>Reporting period: ' + esc(o.reportMeta.period) + '</span></div>';

    var sections = o.sections
      .map(function (sec) {
        var cards = sec.cards
          .map(function (c) {
            return (
              '<div class="tcard">' +
              '<div class="tcard-top"><span class="tcard-label">' + esc(c.label) + '</span>' +
              (c.status ? '<span class="tl-dot ' + c.status + '" title="' + statusWord(c.status) + '"></span>' : '') +
              '</div>' +
              '<div class="tcard-val"><span class="v">' + esc(c.current == null ? '—' : c.current) + '</span>' + arrowHtml(c.arrow) + '</div>' +
              (c.previous != null ? '<div class="tcard-target">was ' + esc(c.previous) + '</div>' : '') +
              (c.target ? '<div class="tcard-target">' + (c.plainCaption ? '' : 'Target: ') + esc(c.target) + '</div>' : '') +
              '</div>'
            );
          })
          .join('');
        return (
          '<div class="section-head"><h2>' + esc(sec.title) + '</h2>' +
          '<button class="section-link" data-goto="' + sec.pageId + '">View detail →</button></div>' +
          '<div class="tcards">' + cards + '</div>'
        );
      })
      .join('');

    root.innerHTML = meta + sections;
    root.querySelectorAll('[data-goto]').forEach(function (btn) {
      btn.addEventListener('click', function () { location.hash = '#/' + btn.dataset.goto; });
    });
  }

  /* ---------- Debt & Payment Processing ---------- */

  function trackerCardHtml(t) {
    return (
      '<div class="tracker-card">' +
      '<div class="tracker-top">' + tlightHtml(t.status) +
      '<div class="tracker-head"><h4>' + esc(t.label) + '</h4>' +
      '<span class="tl-label ' + (t.status || 'none') + '">' + statusWord(t.status) + '</span></div></div>' +
      '<div class="tracker-current ' + (t.status || 'none') + '"><b>Current: ' + esc(t.current) + '</b>Target: ' + esc(t.target) + '</div>' +
      (t.description ? '<p class="tracker-desc">' + esc(t.description) + '</p>' : '') +
      (t.trend ? trendChartSVG(t.trend, { secondary: t.trendSecondary }) : '') +
      '<div class="tracker-foot">' +
      (t.previous != null ? '<span class="tracker-vs">Was ' + esc(t.previous) + '</span>' : '<span></span>') +
      histStripHtml(t.history5) +
      '</div></div>'
    );
  }

  function renderDebt() {
    var root = document.getElementById('view-debt');
    var debt = D.debt;
    if (!debt || !debt.available) {
      root.innerHTML =
        '<div class="empty-state"><b>No Debt & Payment Processing data in this report.</b><br>' +
        'This section is a newer addition to the Practice Performance Dashboard — older editions (e.g. Report #36, 6th May 2026) do not include it. ' +
        'Nothing to omit here except the whole page; it will appear automatically once a report that includes it is loaded.</div>';
      return;
    }
    var html = '<div class="report-meta"><b>' + esc(debt.asOf) + '</b><span>' + esc(debt.note) + '</span></div>';
    html += debt.groups
      .map(function (g) {
        return (
          '<div class="section-head"><h2>' + esc(g.title) + '</h2></div>' +
          '<div class="trackers">' + g.trackers.map(trackerCardHtml).join('') + '</div>'
        );
      })
      .join('');
    root.innerHTML = html;
  }

  /* ---------- Follow-Up & Action Queues ---------- */

  function clinicFolderHtml(folder) {
    var tiles = folder.clinics
      .map(function (c) {
        return (
          '<div class="clinic-tile"><div class="ct-name">' + esc(c.clinic) + '</div>' +
          '<div class="ct-val">' + esc(c.current) + '</div>' +
          '<div class="tl-label ' + (c.status || 'none') + '">' + statusWord(c.status) + '</div>' +
          histStripHtml(c.history4, '4-week history') +
          '</div>'
        );
      })
      .join('');
    return (
      '<div class="section-head"><h2>' + esc(folder.label) + '</h2>' +
      '<span class="sh-note">Total = ' + esc(folder.current) + ' (was ' + esc(folder.previous) + ') · Target = ' + esc(folder.target) + '</span></div>' +
      '<div class="clinic-group">' + tiles + '</div>'
    );
  }

  function renderFollowup() {
    var root = document.getElementById('view-followup');
    var f = D.followup;
    var html = '';

    html += '<div class="section-head"><h2>Follow-Up Queues</h2></div>';
    html += '<div class="trackers">' + f.queueTrackers.map(trackerCardHtml).join('') + '</div>';

    html += f.perClinicFolders.map(clinicFolderHtml).join('');

    var pc = f.patientClaiming;
    html +=
      '<div class="section-head"><h2>' + esc(pc.label) + '</h2>' +
      '<span class="sh-note">' + esc(pc.subtitle) + '</span></div>' +
      '<div class="panel">' +
      '<div class="tcards" style="margin-bottom:16px">' +
      '<div class="tcard"><div class="tcard-label">Total patients</div><div class="tcard-val"><span class="v">' + pc.current + '</span></div></div>' +
      '<div class="tcard"><div class="tcard-label">Unreceived rebates</div><div class="tcard-val"><span class="v">' + money(pc.currentAmount) + '</span></div></div>' +
      '</div>' +
      '<div class="rtable-wrap" style="max-height:none"><table class="rtable"><thead><tr><th>Practice</th><th class="r">Patients</th><th class="r">Amount</th></tr></thead><tbody>' +
      pc.clinics.map(function (c) {
        return '<tr><td class="strong">' + esc(c.clinic) + '</td><td class="r num">' + c.patients + '</td><td class="r num">' + money(c.amount) + '</td></tr>';
      }).join('') +
      '</tbody></table></div>' +
      '<div class="grid2">' +
      '<div><h3 style="font-size:13.5px;margin:14px 0 4px">Total patients (last 4 reports)</h3>' + barChartSVG({ labels: pc.trend4.labels, values: pc.trend4.patients }, { width: 420, rotateLabels: false }) + '</div>' +
      '<div><h3 style="font-size:13.5px;margin:14px 0 4px">Total rebate amount (last 4 reports)</h3>' + barChartSVG({ labels: pc.trend4.labels, values: pc.trend4.amounts.map(function (v) { return Math.round(v); }) }, { width: 420, rotateLabels: false }) + '</div>' +
      '</div>' +
      (pc.note ? '<p class="foot-note">' + esc(pc.note) + '</p>' : '') +
      '</div>';

    html += '<div class="section-head"><h2>At a Glance</h2></div><div class="panel">';
    html += f.atAGlance
      .map(function (i) {
        if (i.olderReportOnly) {
          return (
            '<div class="brow"><div class="bl">' + esc(i.label) + ' <span class="legacy-pill">older reports only</span></div>' +
            '<div></div><div class="bv" style="color:var(--ink-faint)">' + esc(i.note) + '</div></div>'
          );
        }
        return (
          '<div class="brow"><div class="bl"><span class="tl-dot ' + (i.status || 'none') + '" style="margin-right:8px"></span>' + esc(i.label) + '</div>' +
          '<div></div><div class="bv">' + i.value + '</div></div>'
        );
      })
      .join('');
    html += '</div>';

    html += '<div class="section-head"><h2>HotDoc NUAs</h2>' + (f.hotdocCommentary ? '<span class="sh-note">' + esc(f.hotdocCommentary) + '</span>' : '') + '</div>';
    html += '<div class="trackers">';
    html += f.hotdocNuas
      .map(function (t) {
        if (t.olderReportOnly) {
          return (
            '<div class="tracker-card legacy-card"><h4 style="margin:0 0 6px;color:var(--ink)">' + esc(t.label) + ' <span class="legacy-pill">older reports only</span></h4>' +
            '<p style="margin:0">' + esc(t.note) + '</p></div>'
          );
        }
        return trackerCardHtml(t);
      })
      .join('');
    html += '</div>';

    root.innerHTML = html;
  }

  /* ---------- Reviews & Trends ---------- */

  function renderReviews() {
    var root = document.getElementById('view-reviews');
    var r = D.reviews;

    var clinics = r.clinics
      .map(function (c) {
        return (
          '<div class="clinic-review-card"><h3>' + esc(c.name) + '</h3><div class="cr-addr">' + esc(c.address) + '</div>' +
          '<div class="cr-rating"><span class="num">' + c.rating + '</span>' + stars(c.rating) + '<span class="cr-count">' + c.reviewCount.toLocaleString() + ' reviews</span></div>' +
          '<div class="cr-rolling"><div class="cr-rolling-badge">Average from our last 20 reviews <b>' + c.rolling20Avg + '</b></div>' +
          '<span class="cr-trend-arrow ' + c.trend + '">' + { increased: '▲', decreased: '▼', unchanged: '↔' }[c.trend] + '</span></div>' +
          '</div>'
        );
      })
      .join('');

    var feed = r.weekReviews
      .map(function (rv) {
        return (
          '<div class="review-card"><div class="rc-top"><div class="review-avatar">' + esc(rv.author[0]) + '</div>' +
          '<div><div class="rc-name">' + esc(rv.author) + (rv.isNew ? ' <span class="rc-new">New</span>' : '') + '</div>' +
          '<div class="rc-meta">' + esc(rv.reviewerMeta) + '</div></div></div>' +
          stars(rv.rating) + ' <span class="rc-when">' + esc(rv.when) + '</span>' +
          (rv.text ? '<p class="rc-text">' + esc(rv.text) + '</p>' : '') +
          '</div>'
        );
      })
      .join('');

    root.innerHTML =
      '<div class="section-head"><h2>Google Reviews</h2></div>' +
      '<div class="review-clinics">' + clinics + '</div>' +
      '<div class="section-head"><h2>Reviews Over the Week</h2></div>' +
      '<div class="review-feed">' + feed + '</div>' +
      '<div class="section-head"><h2>Document Audit</h2><span class="sh-note">Imported document volume, per report</span></div>' +
      '<div class="panel">' + barChartSVG(r.documentAudit) +
      (r.documentAudit.note ? '<p class="foot-note">' + esc(r.documentAudit.note) + '</p>' : '') +
      '</div>';
  }

  /* ---------- Staff & Doctors ---------- */

  function personCardHtml(p, kind) {
    var badges = p.remote ? '<span class="person-badge">Remote</span>' : '';
    var lines = '';
    if (kind === 'onboarding') {
      lines =
        '<div class="person-meta">Coach: ' + esc(p.coach) + '<br>SLIDE Started: ' + esc(p.slideStarted) + '<br>First Day of Work: ' + esc(p.firstDay) + '</div>' +
        '<div class="person-progress"><div class="pp-row"><span>Tasks completed</span><span class="pp-pct">' + p.tasksDone + ' / ' + p.tasksTotal + ' · ' + p.pctDone + '%</span></div>' +
        '<div class="pp-track"><div class="pp-fill" style="width:' + p.pctDone + '%"></div></div></div>' +
        (p.flag ? '<div class="person-flag">⚠ ' + esc(p.flag) + '</div>' : '');
    } else if (kind === 'induction') {
      lines =
        '<div class="person-meta">Coach: ' + esc(p.coach) + '<br>First Day of Work: ' + esc(p.firstDay) + '</div>' +
        '<span class="person-week">' + esc(p.weekLabel) + '</span>' +
        (p.notes ? '<div class="person-notes">' + esc(p.notes) + '</div>' : '');
    } else {
      lines =
        '<div class="person-meta">Coach: ' + esc(p.coach) + '<br>SLIDE Offboarding Started: ' + esc(p.offboardStarted) + '<br>Last Day of Work: ' + esc(p.lastDay) + '</div>' +
        '<div class="person-progress"><div class="pp-row"><span>Tasks completed</span><span class="pp-pct">' + p.tasksDone + ' / ' + p.tasksTotal + ' · ' + p.pctDone + '%</span></div>' +
        '<div class="pp-track"><div class="pp-fill" style="width:' + p.pctDone + '%"></div></div></div>';
    }
    return (
      '<div class="person-card"><h5>' + esc(p.name) + ' ' + badges + '</h5>' +
      '<div class="person-role">' + esc(p.role) + '</div><span class="person-dept">' + esc(p.dept) + '</span>' +
      lines + '</div>'
    );
  }

  function kanbanColHtml(kind, title, people) {
    var body = people.length
      ? people.map(function (p) { return personCardHtml(p, kind); }).join('')
      : '<div class="kanban-empty">No one in this column.</div>';
    return (
      '<div class="kanban-col"><div class="kanban-col-head ' + kind + '"><span>' + esc(title) + '</span>' +
      '<span class="kanban-count">' + people.length + '</span></div>' +
      '<div class="kanban-body">' + body + '</div></div>'
    );
  }

  function renderStaff() {
    var root = document.getElementById('view-staff');
    var s = D.staff;
    root.innerHTML =
      '<div class="report-meta"><b>' + esc(s.asOf) + '</b><span>SLIDE Staff Onboarding, Induction &amp; Offboarding Tracker</span></div>' +
      '<div class="staff-stats">' +
      '<div class="kpi"><div class="k-l">Total staff</div><div class="k-v num">' + s.totals.total + '</div></div>' +
      '<div class="kpi good"><div class="k-l">Onboarding</div><div class="k-v num">' + s.totals.onboarding + '</div></div>' +
      '<div class="kpi"><div class="k-l">In induction</div><div class="k-v num">' + s.totals.induction + '</div></div>' +
      '<div class="kpi"><div class="k-l">Offboarding</div><div class="k-v num">' + s.totals.offboarding + '</div></div>' +
      '</div>' +
      '<div class="kanban">' +
      kanbanColHtml('onboarding', 'Onboarding', s.columns.onboarding) +
      kanbanColHtml('induction', 'Induction', s.columns.induction) +
      kanbanColHtml('offboarding', 'Offboarding', s.columns.offboarding) +
      '</div>';
  }

  /* ---------- router ---------- */

  var RENDERERS = {
    overview: renderOverview,
    debt: renderDebt,
    followup: renderFollowup,
    reviews: renderReviews,
    staff: renderStaff,
  };
  var PAGE_TITLES = {
    overview: ['Overview', 'At-a-glance summary across every tracked section'],
    debt: ['Debt & Payment Processing', '3rd party debt, remittance, doctor disbursement and payment discrepancies'],
    followup: ['Follow-Up & Action Queues', 'Reception, billing and clinical follow-up queues, per clinic where relevant'],
    reviews: ['Reviews & Trends', 'Google reviews per clinic and the document audit trend'],
    staff: ['Staff & Doctors', 'SLIDE onboarding, induction and offboarding tracker'],
  };
  var rendered = {};

  function navigate(pageId) {
    if (PAGES.indexOf(pageId) === -1) pageId = 'overview';

    document.querySelectorAll('.view').forEach(function (v) { v.classList.remove('active'); });
    document.getElementById('view-' + pageId).classList.add('active');

    document.querySelectorAll('.nav-item').forEach(function (b) {
      var on = b.dataset.page === pageId;
      b.classList.toggle('on', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });

    var titles = PAGE_TITLES[pageId];
    document.getElementById('page-title').textContent = titles[0];
    document.getElementById('page-subtitle').textContent = titles[1];

    if (!rendered[pageId]) {
      RENDERERS[pageId]();
      rendered[pageId] = true;
    }

    closeDrawer();
    window.scrollTo(0, 0);
  }

  function currentPageFromHash() {
    var m = location.hash.match(/^#\/(\w+)/);
    return m ? m[1] : 'overview';
  }

  /* ---------- mobile drawer ---------- */

  function closeDrawer() {
    document.querySelector('.sidebar').classList.remove('open');
    document.querySelector('.nav-backdrop').classList.remove('show');
  }

  function wireDrawer() {
    var sidebar = document.querySelector('.sidebar');
    var backdrop = document.querySelector('.nav-backdrop');
    document.querySelectorAll('.menu-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        sidebar.classList.add('open');
        backdrop.classList.add('show');
      });
    });
    backdrop.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });
  }

  /* ---------- boot ---------- */

  function init() {
    document.querySelectorAll('.nav-item[data-page]').forEach(function (btn) {
      btn.addEventListener('click', function () { location.hash = '#/' + btn.dataset.page; });
    });
    window.addEventListener('hashchange', function () { navigate(currentPageFromHash()); });
    wireDrawer();
    navigate(currentPageFromHash());
  }

  document.addEventListener('DOMContentLoaded', init);
})();
