/*
  Practice Performance Dashboard — router + renderers.
  Reads from window.DASHBOARD_DATA (populated by js/data/*.js, loaded
  before this file) and renders each of the five pages for whichever
  report is currently selected. Swapping Phase 1's static data modules for
  a live data source in Phase 2 changes nothing here — the renderers only
  ever read the shapes documented in those data files, keyed by report
  number.
*/
(function () {
  'use strict';

  var D = window.DASHBOARD_DATA;
  var REG = D.reportsRegistry;
  var PAGES = ['overview', 'debt', 'followup', 'reviews', 'staff'];

  var state = {
    page: 'overview',
    reportId: REG.latest,
    calendarMonthIso: null, // set on first picker open
    overviewFilter: 'all', // 'all' | 'good' | 'average' | 'atrisk' — set by clicking a health-strip pill
  };

  var rendered = {}; // page -> reportId last rendered for, so a report switch forces a re-render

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

  // Whole-dollar AUD, for on-chart labels where the cents aren't worth the
  // extra width (e.g. "$10,667" rather than "$10,666.60").
  function moneyCompact(n) {
    if (typeof n !== 'number') return '—';
    return '$' + Math.round(n).toLocaleString('en-AU');
  }

  function statusWord(status) {
    return { good: 'Good', average: 'Average', atrisk: 'At risk' }[status] || 'Not scored';
  }

  function histGlyph(status) {
    return { good: '✓', average: '–', atrisk: '✕' }[status] || '?';
  }

  function shortDate(label) {
    var m = String(label).match(/\(([^)]+)\)/);
    return m ? m[1] : String(label);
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
        return '<span class="hd ' + s + '" data-tip="' + statusWord(s) + '">' + histGlyph(s) + '</span>';
      })
      .join('');
    return '<div class="tlhist">' + dots + '</div><div class="tlhist-lbl">' + esc(label || (history.length + '-week history, oldest → last week')) + '</div>';
  }

  function miniHistDots(history) {
    if (!history || !history.length) return '';
    return '<div class="mini-hist">' + history.map(function (s) { return '<i class="' + s + '"></i>'; }).join('') + '</div>';
  }

  function arrowHtml(arrow) {
    if (!arrow) return '';
    var glyph = { up: '▲', down: '▼', flat: '–' }[arrow];
    return '<span class="tcard-arrow ' + arrow + '">' + glyph + '</span>';
  }

  /* ---------- chart helpers (inline SVG, no library, custom tooltips via data-tip) ---------- */

  // Neither chart draws a y-axis scale (no gridlines or axis numbers) — the
  // max is only ever used to decide how tall a bar/line gets, so it just
  // needs headroom above the tallest value for the value label to sit in,
  // not a "nice round" gridline number. The old 1-2-5-10 stepped scale
  // rounded a max like 11,416 up to a clean 20,000, leaving bars sitting
  // in the bottom half of the chart with a big dead gap above them.
  function headroomMax(max) {
    if (max <= 0) return 10;
    return max * 1.15;
  }

  function trendChartSVG(series, opts) {
    opts = opts || {};
    var values = series.values;
    var labels = series.labels;
    var secondary = opts.secondary;
    var n = values.length;
    // Every point gets its own date and value shown permanently (not just
    // on hover) — past about 8 points that needs more width than a
    // tracker card has, so from there the chart switches to a fixed pixel
    // width (each point gets a guaranteed ~60px lane) and scrolls
    // horizontally inside its card instead of squeezing everything down
    // to illegible size.
    var wide = n > 8;
    var padL = 34, padR = 20, padT = 28, padB = 40;
    var W = wide ? padL + padR + (n - 1) * 60 : 560;
    var H = 230;
    var innerW = W - padL - padR, innerH = H - padT - padB;
    var allVals = values.concat(secondary ? secondary.values : []);
    var max = headroomMax(Math.max.apply(null, allVals.concat([1])));
    var stepX = n > 1 ? innerW / (n - 1) : 0;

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
        return (
          '<circle class="tc-dot" data-tip="' + lbl + ': ' + v + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="6"/>' +
          '<text class="tc-val" x="' + p[0].toFixed(1) + '" y="' + (p[1] - 10).toFixed(1) + '" text-anchor="middle">' + v + '</text>'
        );
      })
      .join('');

    var axisY = padT + innerH;
    var ticks = labels
      .map(function (lbl, i) {
        var p = xy(i, 0);
        return (
          '<line class="tc-tick" x1="' + p[0].toFixed(1) + '" y1="' + axisY.toFixed(1) + '" x2="' + p[0].toFixed(1) + '" y2="' + (axisY + 5).toFixed(1) + '"/>' +
          '<text class="tc-x" x="' + p[0].toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle">' + esc(shortDate(lbl)) + '</text>'
        );
      })
      .join('');

    var secondaryPath = secondary
      ? '<path class="tc-line2" d="' + pathFor(secondary.values) + '"/>'
      : '';

    var legend = secondary
      ? '<div class="trend-legend"><span><i></i>Count</span><span><i class="b"></i>' + esc(secondary.name) + '</span></div>'
      : '';

    var svgStyle = wide ? ' style="width:' + W + 'px;max-width:none"' : '';

    return (
      '<div class="chartbox' + (wide ? ' chartbox-scroll' : '') + '"><svg class="trendchart"' + svgStyle + ' viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' +
      '<line class="tc-axis" x1="' + padL + '" y1="' + axisY + '" x2="' + (W - padR) + '" y2="' + axisY + '"/>' +
      '<path class="tc-line" d="' + pathFor(values) + '"/>' +
      secondaryPath + dots + ticks +
      '</svg></div>' + legend
    );
  }

  function barChartSVG(series, opts) {
    opts = opts || {};
    var values = series.values, labels = series.labels;
    var n = values.length;
    var formatValue = opts.formatValue || function (v) { return String(v); };
    // Same "show everything, scroll if it needs more room" approach as
    // trendChartSVG: every bar gets a fixed ~78px lane (wide enough for a
    // full "13 May" label without rotating it) once there are enough bars
    // that squeezing them into a fixed width would hide most of the dates.
    var wide = n > 8;
    var padL = 40, padR = 20, padT = 26, padB = 44;
    var H = 230;
    var innerH = H - padT - padB;
    var max = headroomMax(Math.max.apply(null, values));
    var gap = 14;
    var barW, W, innerW;
    if (wide) {
      barW = 64;
      W = padL + padR + n * (barW + gap) - gap;
    } else {
      W = opts.width || 1000;
      innerW = W - padL - padR;
      barW = innerW / n - gap;
    }
    var axisY = padT + innerH;
    var labelY = H - 12;

    var bars = values
      .map(function (v, i) {
        var x = padL + i * (barW + gap);
        var h = (v / max) * innerH;
        var y = padT + innerH - h;
        var cx = x + barW / 2;
        var short = shortDate(labels[i]);
        var display = formatValue(v);
        return (
          '<rect class="bc-bar" data-tip="' + esc(labels[i]) + ': ' + esc(display) + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + h.toFixed(1) + '"/>' +
          '<text class="bc-val" x="' + cx.toFixed(1) + '" y="' + (y - 8).toFixed(1) + '" text-anchor="middle">' + esc(display) + '</text>' +
          '<text class="bc-x" x="' + cx.toFixed(1) + '" y="' + labelY.toFixed(1) + '" text-anchor="middle">' + esc(short) + '</text>'
        );
      })
      .join('');

    var svgStyle = wide ? ' style="width:' + W + 'px;max-width:none"' : '';

    return (
      '<div class="chartbox' + (wide ? ' chartbox-scroll' : '') + '"><svg class="barchart"' + svgStyle + ' viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMinYMin meet">' +
      '<line class="bc-axis" x1="' + padL + '" y1="' + axisY + '" x2="' + (W - padR) + '" y2="' + axisY + '"/>' +
      bars + '</svg></div>'
    );
  }

  function sparkSVG(values) {
    if (!values || values.length < 2) return '';
    var vals = values.slice(-8);
    var W = 90, H = 26, pad = 3;
    var max = Math.max.apply(null, vals), min = Math.min.apply(null, vals);
    var range = max - min || 1;
    var n = vals.length;
    var stepX = (W - pad * 2) / (n - 1);
    var pts = vals.map(function (v, i) {
      var x = pad + stepX * i;
      var y = H - pad - ((v - min) / range) * (H - pad * 2);
      return x.toFixed(1) + ',' + y.toFixed(1);
    });
    var path = pts.map(function (p, i) { return (i === 0 ? 'M' : 'L') + p; }).join(' ');
    var last = pts[pts.length - 1].split(',');
    return (
      '<svg class="sparkmini" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' +
      '<path d="' + path + '"/>' +
      '<circle cx="' + last[0] + '" cy="' + last[1] + '" r="2.4"/>' +
      '</svg>'
    );
  }

  /* =====================================================================
     Overview-only information-architecture components — a top row
     featuring the most critical at-risk metrics, and a dense one-row/pill
     per-metric listing everywhere else, replacing the page's old
     repeated grid of full-size cards. Debt & Payment and Follow-Up keep
     their original full tracker cards; only Overview uses these.
     ===================================================================== */

  var STATUS_ORDINAL = { atrisk: 0, average: 1, good: 2 };

  // Colours the shared sparkline to match a metric's own status, instead
  // of always the neutral teal accent — reuses sparkSVG() above (already
  // written in this file but never actually called before now).
  function sparklineSVG(values, status) {
    var svg = sparkSVG(values);
    if (!svg || !status) return svg;
    return svg.replace('class="sparkmini"', 'class="sparkmini ' + status + '"');
  }

  function sparklineFromHistory(history, status) {
    if (!history || history.length < 2) return '';
    return sparklineSVG(history.map(function (s) { return STATUS_ORDINAL[s]; }), status);
  }

  // Worst-first ordering for Overview's per-section listings.
  function sortByStatus(items, statusFn) {
    return items
      .map(function (item, i) { return { item: item, i: i }; }) // stable sort
      .sort(function (a, b) {
        var ra = STATUS_ORDINAL[statusFn ? statusFn(a.item) : a.item.status];
        var rb = STATUS_ORDINAL[statusFn ? statusFn(b.item) : b.item.status];
        if (ra == null) ra = 3;
        if (rb == null) rb = 3;
        return ra - rb || a.i - b.i;
      })
      .map(function (x) { return x.item; });
  }

  // Combines whichever of target/previous a card carries into one
  // hover-tooltip string, so info a compact row/pill has no room for
  // stays reachable instead of just disappearing.
  function tipAttr(m) {
    var parts = [];
    if (m.target) parts.push('Target: ' + m.target);
    if (m.previous != null) parts.push('Was ' + m.previous);
    return parts.length ? ' data-tip="' + esc(parts.join(' · ')) + '"' : '';
  }

  // ---------- compact "good" pill — for metrics that don't need attention ----------
  function metricPillHtml(m) {
    var clickable = m.goto ? ' dense-row-clickable' : '';
    var attrs = m.goto
      ? ' data-goto="' + m.goto.pageId + '" data-anchor="tr-' + m.id + '" tabindex="0" role="button"'
      : (m.id ? ' id="tr-' + m.id + '"' : '');
    return '<span class="metric-pill' + clickable + '"' + attrs + tipAttr(m) + '>' +
      '<span class="tl-dot ' + (m.status || 'none') + '"></span>' + esc(m.label) +
      (m.current != null ? '<b>' + esc(m.current) + '</b>' : '') +
      (m.groupTag ? '<span class="pill-tag">' + esc(m.groupTag) + '</span>' : '') + '</span>';
  }

  // ---------- dense list row: one line per metric ----------
  function denseRowHtml(m) {
    return (
      '<div class="dense-row' + (m.groupTag ? ' has-group' : '') + '" data-goto="' + m.pageId + '" data-anchor="tr-' + m.id + '" tabindex="0" role="button"' + tipAttr(m) + '>' +
      '<span class="tl-dot ' + (m.status || 'none') + '"></span>' +
      '<span class="dr-label">' + esc(m.label) + '</span>' +
      (m.sectionTitle ? '<span class="dr-section">' + esc(m.sectionTitle) + '</span>' : '') +
      (m.groupTag ? '<span class="dr-group">' + esc(m.groupTag) + '</span>' : '') +
      '<span class="dr-val">' + esc(m.current == null ? '—' : m.current) + '</span>' + arrowHtml(m.arrow) +
      '<svg class="dr-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 6 15 12 9 18"/></svg>' +
      '</div>'
    );
  }

  // ---------- Overview: featured at-risk card (top 5, larger than a normal row) ----------
  function featureCardHtml(m) {
    // Capped at 5 weeks the same way lightCardHtml is, just above —
    // Overview stays a compact at-a-glance page; the fuller up-to-8-week
    // history is on each tracker's own detail page.
    var spark = m.trend ? sparklineSVG(m.trend, m.status) : sparklineFromHistory(m.sparklineHistory ? m.sparklineHistory.slice(-5) : null, m.status);
    return (
      '<div class="feature-card" data-goto="' + m.pageId + '" data-anchor="tr-' + m.id + '" tabindex="0" role="button"' + tipAttr(m) + '>' +
      '<div class="stat-top"><span class="stat-label">' + esc(m.label) + '</span><span class="tl-dot atrisk"></span></div>' +
      '<div class="stat-body"><span class="stat-val">' + esc(m.current == null ? '—' : m.current) + arrowHtml(m.arrow) + '</span>' + (spark || '') + '</div>' +
      (m.target ? '<div class="stat-target">Target: ' + esc(m.target) + '</div>' : '') +
      '</div>'
    );
  }

  // ---------- Overview: traffic-light card (Follow-Up + Debt & Payment) ----------
  // Title, the current traffic light, and up to 5 weeks of history — no
  // current/target box, description or chart; each tracker's own detail
  // page already has all of that in full, including the fuller up-to-8-
  // week strip. Overview stays capped at 5 to keep this at-a-glance page
  // compact. Debt & Payment additionally shows the status word
  // (opts.showLabel) since it has no other on-card colour-independent
  // status signal, the way Follow-Up's number-carrying label already
  // implies status elsewhere.
  function lightCardHtml(m, opts) {
    opts = opts || {};
    return (
      '<div class="light-card" data-goto="' + m.pageId + '" data-anchor="tr-' + m.id + '" tabindex="0" role="button">' +
      '<h4>' + esc(m.label) + '</h4>' +
      (opts.showLabel ? '<span class="tl-label ' + (m.status || 'none') + '">' + statusWord(m.status) + '</span>' : '') +
      tlightHtml(m.status) +
      (m.history ? histStripHtml(m.history.slice(-5)) : '') +
      '</div>'
    );
  }

  function stars(rating) {
    var full = Math.round(rating);
    return '<span class="rc-stars" aria-label="' + rating + ' out of 5 stars">' + '★'.repeat(full) + '☆'.repeat(5 - full) + '</span>';
  }

  function trendWord(trend) {
    return { increased: 'Increased', decreased: 'Decreased', unchanged: 'Unchanged' }[trend] || trend;
  }

  /* ---------- custom chart tooltip (replaces the plain browser tooltip) ---------- */

  function initTooltip() {
    var tip = document.getElementById('chart-tip');
    document.addEventListener('mousemove', function (e) {
      var el = e.target.closest && e.target.closest('[data-tip]');
      if (!el) {
        tip.classList.remove('show');
        return;
      }
      tip.textContent = el.getAttribute('data-tip');
      var x = e.clientX + 16, y = e.clientY + 16;
      if (x + 220 > window.innerWidth) x = e.clientX - 16 - 220;
      tip.style.left = x + 'px';
      tip.style.top = y + 'px';
      tip.classList.add('show');
    });
    document.addEventListener('mouseleave', function () { tip.classList.remove('show'); }, true);
  }

  /* ---------- collapsible section header ---------- */

  var collapseSeq = 0;

  function sectionHead(title, opts) {
    opts = opts || {};
    collapseSeq += 1;
    var bodyId = 'sec-body-' + collapseSeq;
    var right = opts.right || '';
    return {
      bodyId: bodyId,
      openTag:
        '<div class="section-head">' +
        '<button class="section-toggle" data-collapse-target="' + bodyId + '" aria-expanded="true">' +
        '<svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>' +
        '<h2>' + esc(title) + '</h2></button>' +
        right +
        '</div>' +
        '<div class="collapsible-body" id="' + bodyId + '">',
      closeTag: '</div>',
    };
  }

  function wireCollapsibles(root) {
    root.querySelectorAll('.section-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var body = document.getElementById(btn.dataset.collapseTarget);
        var open = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', open ? 'false' : 'true');
        btn.classList.toggle('collapsed', open);
        if (body) body.hidden = open;
      });
    });
  }

  /* ---------- drill-through highlight ---------- */

  function flashHighlight(el) {
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('flash-highlight');
    setTimeout(function () { el.classList.remove('flash-highlight'); }, 1700);
  }

  /* ---------- Overview ---------- */

  // Follow-Up & Action Queues' "main" traffic-light trackers are the 6
  // queue trackers plus Faxes Out Folder — the ones the source report
  // itself presents as the headline traffic lights. Everything else in
  // that section (To Call, Unresolved, Patient Claiming, Direct to
  // Patient File Folder) is real, tracked data too, but Overview only
  // shows these main lights — the rest lives on the section's own detail
  // page. Shared with exportReport()'s cover page so its stat counts and
  // Key Highlights can never drift from what Overview itself displays.
  var FOLLOWUP_MAIN_IDS = {
    'medicare-rejections': true, 'uncompleted-appointments': true, 'held-billings': true,
    'reception-to-advise': true, 'unallocated-reports': true, 'ereferrals-out': true,
    'faxes-out-folder': true,
  };

  // The exact set of cards Overview displays: every Debt & Payment
  // tracker, plus only Follow-Up's "main" ones — never the full
  // buildSections() output, which also carries At a Glance, Reviews and
  // Staff sections that Overview stopped rendering.
  function overviewDisplayedCards(reportId) {
    return D.overview.buildSections(reportId).reduce(function (acc, s) {
      var cards = s.id === 'followup' ? s.cards.filter(function (c) { return FOLLOWUP_MAIN_IDS[c.id]; }) : (s.id === 'debt-payment' ? s.cards : []);
      return acc.concat(cards.map(function (c) { return Object.assign({}, c, { sectionTitle: s.title, pageId: s.pageId }); }));
    }, []);
  }

  function renderOverview() {
    var root = document.getElementById('view-overview');
    var meta = D.overview.reportMeta(state.reportId);
    var sections = D.overview.buildSections(state.reportId);

    var allCards = overviewDisplayedCards(state.reportId);
    var atRisk = allCards.filter(function (c) { return c.status === 'atrisk'; });
    var counts = { good: 0, average: 0, atrisk: 0 };
    allCards.forEach(function (c) { if (c.status) counts[c.status]++; });

    var filter = state.overviewFilter || 'all';

    var html = '<div class="report-meta"><b>' + esc(meta.label) + '</b><span>' + esc(meta.dateLabel) + '</span>' +
      (meta.hotdocCommentary ? '<span>' + esc(meta.hotdocCommentary) + '</span>' : '') + '</div>';

    function followupMainHtml(x) {
      var withPage = x.cards.map(function (c) { return Object.assign({}, c, { pageId: x.sec.pageId }); });
      // The "main" row keeps the fixed reading order the source report
      // itself uses (Medicare Rejections, Uncompleted Appointments, Held
      // Billings, Reception to Advise, Unallocated Reports, eReferrals
      // Out, Faxes Out Folder) rather than sorting by status — that's
      // just the natural order these already appear in the data.
      var main = withPage.filter(function (c) { return FOLLOWUP_MAIN_IDS[c.id]; });
      return (
        '<div class="section-head"><h2>' + sectionIcon(x.sec.pageId) + esc(x.sec.title) + '</h2>' +
        '<button class="section-link" data-goto="' + x.sec.pageId + '">View detail →</button></div>' +
        '<div class="light-cards">' + main.map(function (c) { return lightCardHtml(c); }).join('') + '</div>'
      );
    }

    // Debt & Payment Processing's finance reports: title, traffic light,
    // status word and weekly history only — the current/target box and
    // description are dropped from Overview specifically (they're still
    // on the tracker's own detail page for anyone who needs them).
    function debtMainHtml(x) {
      var withPage = x.cards.map(function (c) { return Object.assign({}, c, { pageId: x.sec.pageId }); });
      var sorted = sortByStatus(withPage);
      return (
        '<div class="section-head"><h2>' + sectionIcon(x.sec.pageId) + esc(x.sec.title) + '</h2>' +
        '<button class="section-link" data-goto="' + x.sec.pageId + '">View detail →</button></div>' +
        '<div class="light-cards">' + sorted.map(function (c) { return lightCardHtml(c, { showLabel: true }); }).join('') + '</div>'
      );
    }

    var visibleSections = sections
      .map(function (sec) {
        var cards = filter === 'all' ? sec.cards : sec.cards.filter(function (c) { return c.status === filter; });
        return { sec: sec, cards: cards };
      })
      .filter(function (x) { return x.cards.length > 0; });

    // Follow-Up & Action Queues (the report's "main" traffic-light
    // trackers) and Debt & Payment Processing (the finance reports) lead
    // the page, in that order — ahead of the health strip and the
    // "Needs attention" analytics panel, which summarise/derive from
    // these two (and the rest) rather than being primary reading.
    var MAIN_RENDERERS = { followup: followupMainHtml, 'debt-payment': debtMainHtml };
    var MAIN_ORDER = ['followup', 'debt-payment'];
    var mainSections = MAIN_ORDER
      .map(function (id) { return visibleSections.filter(function (x) { return x.sec.id === id; })[0]; })
      .filter(Boolean);

    html += mainSections.map(function (x) { return MAIN_RENDERERS[x.sec.id](x); }).join('');

    html += '<div class="health-strip">' +
      healthChipHtml('good', counts.good, 'Good', filter) +
      healthChipHtml('average', counts.average, 'Average', filter) +
      healthChipHtml('atrisk', counts.atrisk, 'At risk', filter) +
      (filter !== 'all' ? '<button type="button" class="health-chip-clear" id="ov-filter-clear">✕ Clear filter</button>' : '') +
      '</div>';

    if (filter !== 'all' && visibleSections.length === 0) {
      html += '<p class="result-meta filters-empty">No trackers match this status.</p>';
    }

    // The 5 most critical at-risk metrics get a larger, more prominent
    // feature card — there's no numeric severity score in the data to
    // rank by, so "most critical" is simply the first 5 encountered
    // (Debt & Payment, then Follow-Up, then Reviews, then Staff).
    // Anything beyond those 5 still needs attention, just not the same
    // amount of page real estate, so it drops to a dense one-row-per-
    // metric list instead of another big card.
    var FEATURED_N = 5;
    if (filter === 'all') {
      if (atRisk.length) {
        var featured = atRisk.slice(0, FEATURED_N);
        var overflow = atRisk.slice(FEATURED_N);
        html += '<div class="hero-attention">' +
          '<h2>⚠ Needs attention (' + atRisk.length + ')</h2>' +
          '<div class="feature-row">' + featured.map(featureCardHtml).join('') + '</div>' +
          (overflow.length ? '<div class="dense-list stack-gap">' + overflow.map(denseRowHtml).join('') + '</div>' : '') +
          '</div>';
      } else {
        html += '<div class="hero-clear">✓ Nothing is flagged at risk this week — nice work.</div>';
      }
    }

    root.innerHTML = html;
    root.querySelectorAll('[data-goto]').forEach(function (btn) {
      btn.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); btn.click(); }
      });
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        navigate(btn.dataset.goto, btn.dataset.anchor);
      });
    });
    root.querySelectorAll('.health-chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.dataset.filter;
        state.overviewFilter = (state.overviewFilter === f) ? 'all' : f;
        renderOverview();
      });
    });
    var clearBtn = root.querySelector('#ov-filter-clear');
    if (clearBtn) clearBtn.addEventListener('click', function () { state.overviewFilter = 'all'; renderOverview(); });
  }

  function healthChipHtml(status, count, label, filter) {
    var active = filter === status;
    return '<button type="button" class="health-chip ' + status + (active ? ' active' : '') + '" data-filter="' + status + '" aria-pressed="' + active + '" data-tip="Show only ' + label + ' trackers">' +
      '<span class="tl-dot ' + status + '"></span>' + count + ' ' + label + '</button>';
  }

  function sectionIcon(pageId) {
    var icons = {
      debt: '<svg class="sh-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2.5H6.5A1.5 1.5 0 0 0 5 4v16a1.5 1.5 0 0 0 1.5 1.5h11A1.5 1.5 0 0 0 19 20V7.5z"/><path d="M14 2.5V8h5"/><path d="M8.5 13h7M8.5 16.5h7"/></svg>',
      followup: '<svg class="sh-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 16.5 9 10.5 13 14.5 21 6.5"/><polyline points="15 6.5 21 6.5 21 12.5"/></svg>',
      reviews: '<svg class="sh-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.3l2.4 5 5.5.6-4 3.8 1 5.4-4.9-2.7-4.9 2.7 1-5.4-4-3.8 5.5-.6z"/></svg>',
      staff: '<svg class="sh-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3.5 20c0-3.5 2.5-5.5 5.5-5.5s5.5 2 5.5 5.5"/><circle cx="17" cy="9" r="2.3"/><path d="M14.8 14.2c2.7.3 4.7 2.1 4.7 5.3"/></svg>',
    };
    return icons[pageId] || '';
  }

  /* ---------- Debt & Payment Processing ---------- */

  function trackerCardHtml(t) {
    return (
      '<div class="tracker-card" id="tr-' + t.id + '">' +
      '<div class="tr-print-head"><span class="tr-print-dot ' + (t.status || 'none') + '"></span>' +
      '<h2>' + esc(t.label) + ' = ' + esc(t.current == null ? '—' : t.current) + '</h2>' +
      (t.previous != null ? '<span class="tr-print-was">(was ' + esc(t.previous) + ')</span>' : '') +
      '</div>' +
      '<div class="tracker-top">' + tlightHtml(t.status) +
      '<div class="tracker-head"><h4>' + esc(t.label) + '</h4>' +
      '<span class="tl-label ' + (t.status || 'none') + '">' + statusWord(t.status) + '</span></div></div>' +
      '<div class="tracker-current ' + (t.status || 'none') + '"><b>Current: ' + esc(t.current) + '</b>Target: ' + esc(t.target) + '</div>' +
      (t.description ? '<p class="tracker-desc">' + esc(t.description) + '</p>' : '') +
      (t.trend ? trendChartSVG(t.trend, { secondary: t.trendSecondary }) : (t.trend === null && t.history ? '<p class="tracker-desc muted-note">Trend chart not available for this report — see the README for why.</p>' : '')) +
      '<div class="tracker-foot">' +
      (t.previous != null ? '<span class="tracker-vs">Was ' + esc(t.previous) + '</span>' : '<span></span>') +
      histStripHtml(t.history) +
      '</div></div>'
    );
  }

  // A divider between consecutive chart cards, printed only when both
  // land on the same page — however many that naturally is (usually two,
  // sometimes one for a card with a longer description) — since
  // break-inside:avoid (see css/app.css) now reliably keeps each card
  // whole rather than letting the page boundary cut through its chart.
  function pairedTrackerCardsHtml(list) {
    return list.map(trackerCardHtml).join('<div class="tr-divider"></div>');
  }

  function renderDebt() {
    var root = document.getElementById('view-debt');
    var debt = D.debt[state.reportId];
    if (!debt || !debt.available) {
      root.innerHTML =
        '<div class="empty-state"><b>No Debt & Payment Processing data in this report.</b><br>' +
        esc(debt ? debt.note : 'This section is a newer addition to the Practice Performance Dashboard.') +
        '</div>';
      return;
    }
    var html = '<div class="report-meta"><b>' + esc(debt.asOf) + '</b><span>' + esc(debt.note) + '</span></div>';
    html += filterBarHtml('debt', 'Search trackers…');
    html += debt.groups
      .map(function (g) {
        var sh = sectionHead(g.title);
        return sh.openTag + '<div class="trackers">' + g.trackers.map(trackerCardHtml).join('') + '</div>' + sh.closeTag;
      })
      .join('');
    root.innerHTML = html;
    wireCollapsibles(root);
    wireFilters(root, 'debt', '.tracker-card');
  }

  /* ---------- Follow-Up & Action Queues ---------- */

  function clinicFolderHtml(folder) {
    var tiles = folder.clinics
      .map(function (c) {
        return (
          '<div class="clinic-tile" data-search="' + esc((folder.label + ' ' + c.clinic).toLowerCase()) + '">' +
          '<div class="ct-name">' + esc(c.clinic) + '</div>' +
          '<div class="ct-val">' + esc(c.current) + '</div>' +
          '<div class="tl-label ' + (c.status || 'none') + '">' + statusWord(c.status) + '</div>' +
          histStripHtml(c.history4, '4-week history') +
          '</div>'
        );
      })
      .join('');
    var sh = sectionHead(folder.label, { right: '<span class="sh-note">Total = ' + esc(folder.current) + ' (was ' + esc(folder.previous) + ') · Target = ' + esc(folder.target) + '</span>' });
    return sh.openTag + '<div class="clinic-group" id="tr-' + folder.id + '">' + tiles + '</div>' + sh.closeTag;
  }

  function renderFollowup() {
    var root = document.getElementById('view-followup');
    var f = D.followup[state.reportId];
    var reviewsData = D.reviews[state.reportId];
    var docAudit = reviewsData && reviewsData.documentAudit;
    var html = '';

    html += filterBarHtml('fu', 'Search trackers, clinics, at-a-glance…');

    // Patient Claiming sits directly under Medicare Rejections itself —
    // nested inside the same Follow-Up Queues collapsible, between the
    // Medicare Rejections card and the rest of the queue trackers — per
    // explicit instruction on where it should flow.
    var medicareRejections = f.queueTrackers.filter(function (t) { return t.id === 'medicare-rejections'; })[0];
    var restQueueTrackers = f.queueTrackers.filter(function (t) { return t.id !== 'medicare-rejections'; });

    var qsh = sectionHead('Follow-Up Queues');
    html += qsh.openTag;
    html += '<div class="trackers trackers-charts">' + (medicareRejections ? trackerCardHtml(medicareRejections) : '') + '</div>';

    var pc = f.patientClaiming;
    if (pc) {
      var pcsh = sectionHead(pc.label, { right: '<span class="sh-note">' + esc(pc.subtitle) + '</span>' });
      html += pcsh.openTag + '<div class="panel" id="tr-patient-claiming" data-search="patient claiming">' +
        '<div class="tcards" style="margin-bottom:16px">' +
        '<div class="tcard"><div class="tcard-label">Total patients</div><div class="tcard-val"><span class="v">' + pc.current + '</span></div></div>' +
        '<div class="tcard"><div class="tcard-label">Unreceived rebates</div><div class="tcard-val"><span class="v">' + money(pc.currentAmount) + '</span></div></div>' +
        '</div>' +
        '<div class="rtable-wrap" style="max-height:none"><table class="rtable"><thead><tr><th>Practice</th><th class="r">Patients</th><th class="r">Amount</th></tr></thead><tbody>' +
        pc.clinics.map(function (c) {
          return '<tr><td class="strong">' + esc(c.clinic) + '</td><td class="r num">' + c.patients + '</td><td class="r num">' + money(c.amount) + '</td></tr>';
        }).join('') +
        '</tbody></table></div>' +
        // Report #53 is missing this pair of 4-report trend charts
        // entirely (its own deck only has the table above) — trend4 is
        // optional, and its section is simply skipped when absent rather
        // than rendering charts with no data.
        (pc.trend4 ? '<div class="grid2">' +
          '<div><h3 class="chart-title">Total patients (last 4 reports)</h3>' + barChartSVG({ labels: pc.trend4.labels, values: pc.trend4.patients }, { width: 460 }) + '</div>' +
          '<div><h3 class="chart-title">Total rebate amount (last 4 reports)</h3>' + barChartSVG({ labels: pc.trend4.labels, values: pc.trend4.amounts }, { width: 460, formatValue: moneyCompact }) + '</div>' +
          '</div>' : '') +
        (pc.note ? '<p class="foot-note">' + esc(pc.note) + '</p>' : '') +
        '</div>' + pcsh.closeTag;
    } else {
      html += '<div class="section-head"><h2>Patient Claiming</h2></div>' +
        '<div class="legacy-card">Not present in this report — Patient Claiming is a newer addition to the Practice Performance Dashboard (see Debt &amp; Payment Processing for the same caveat).</div>';
    }

    html += '<div class="trackers trackers-charts">' + pairedTrackerCardsHtml(restQueueTrackers) + '</div>';
    html += qsh.closeTag;

    html += f.perClinicFolders.map(clinicFolderHtml).join('');

    var atsh = sectionHead('At a Glance');
    html += atsh.openTag + '<div class="panel" id="tr-at-a-glance">';
    html += f.atAGlance
      .map(function (i) {
        if (i.olderReportOnly) {
          return (
            '<div class="brow brow-note" data-search="' + esc(i.label.toLowerCase()) + '"><div class="bl">' + esc(i.label) + ' <span class="legacy-pill">older reports only</span></div>' +
            '<div class="bv">' + esc(i.note) + '</div></div>'
          );
        }
        return (
          '<div class="brow" data-search="' + esc(i.label.toLowerCase()) + '"><div class="bl"><span class="tl-dot ' + (i.status || 'none') + '" style="margin-right:8px"></span>' + esc(i.label) + '</div>' +
          '<div></div><div class="bv">' + i.value + '</div></div>'
        );
      })
      .join('');
    if (docAudit) {
      html += '<h3 class="chart-title" style="margin-top:22px">Document Audit</h3>' +
        '<p class="tracker-desc">Imported document volume, per report.</p>' +
        barChartSVG(docAudit) +
        (docAudit.note ? '<p class="foot-note">' + esc(docAudit.note) + '</p>' : '');
    }
    html += '</div>' + atsh.closeTag;

    var hsh = sectionHead('HotDoc NUAs', { right: f.hotdocCommentary ? '<span class="sh-note">' + esc(f.hotdocCommentary) + '</span>' : '' });
    html += hsh.openTag + '<div class="trackers trackers-charts">';
    html += f.hotdocNuas
      .map(function (t) {
        if (t.olderReportOnly) {
          return (
            '<div class="tracker-card legacy-card" data-search="' + esc(t.label.toLowerCase()) + '"><h4 style="margin:0 0 6px;color:var(--ink)">' + esc(t.label) + ' <span class="legacy-pill">older reports only</span></h4>' +
            '<p style="margin:0">' + esc(t.note) + '</p></div>'
          );
        }
        return trackerCardHtml(t);
      })
      .join('<div class="tr-divider"></div>');
    html += '</div>' + hsh.closeTag;

    root.innerHTML = html;
    wireCollapsibles(root);
    wireFilters(root, 'fu', '.tracker-card, .clinic-tile, .brow, #tr-patient-claiming');
  }

  // Shared search + status filter bar, reused by any page with a set of
  // status-carrying cards (Follow-Up & Action Queues, Debt & Payment).
  function filterBarHtml(prefix, placeholder) {
    return '<div class="filters" id="' + prefix + '-filters">' +
      '<div class="fgrp inv"><span class="flbl">Search</span><div class="sinput">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3-3"/></svg>' +
      '<input type="text" id="' + prefix + '-search" placeholder="' + esc(placeholder) + '"></div></div>' +
      '<div class="fgrp"><span class="flbl">Status</span><div class="selwrap"><select id="' + prefix + '-status">' +
      '<option value="all">All</option><option value="good">Good</option><option value="average">Average</option><option value="atrisk">At risk</option>' +
      '</select></div></div>' +
      '<div class="fgrp act"><span class="flbl">&nbsp;</span><button class="btn" id="' + prefix + '-reset" type="button">Clear</button></div>' +
      '</div>' +
      '<p class="result-meta filters-empty" id="' + prefix + '-result-meta" hidden>No trackers match these filters.</p>';
  }

  function wireFilters(root, prefix, candidateSelector) {
    var search = root.querySelector('#' + prefix + '-search');
    var status = root.querySelector('#' + prefix + '-status');
    var reset = root.querySelector('#' + prefix + '-reset');
    var resultMeta = root.querySelector('#' + prefix + '-result-meta');

    // Every filterable unit on the page: tracker cards (status + label
    // text), and on Follow-Up also clinic tiles, brow rows and the
    // Patient Claiming panel. We match on a data-search string where
    // present, and fall back to the card's own visible text otherwise.
    var candidates = Array.prototype.slice.call(root.querySelectorAll(candidateSelector));

    function apply() {
      var q = search.value.trim().toLowerCase();
      var st = status.value;
      var visibleCount = 0;
      candidates.forEach(function (el) {
        var text = (el.dataset.search || el.textContent || '').toLowerCase();
        var matchesText = !q || text.indexOf(q) !== -1;
        // Status comes from whichever status-carrying element is present
        // (.tl-label on tracker/clinic cards, .tl-dot on At-a-Glance rows).
        // A legacy/placeholder card carries neither and is only ever a
        // stand-in note, not a real tracker, so a specific status filter
        // hides it rather than showing it under every status.
        var elStatus = null;
        var statusEl = el.querySelector('.tl-label, .tl-dot');
        ['good', 'average', 'atrisk'].forEach(function (s) {
          if (statusEl && statusEl.classList.contains(s)) elStatus = s;
        });
        var isLegacy = el.classList.contains('legacy-card');
        var matchesStatus = st === 'all' || (isLegacy ? false : elStatus === st);
        var show = matchesText && matchesStatus;
        el.hidden = !show;
        if (show) visibleCount++;
      });
      resultMeta.hidden = visibleCount !== 0;
    }

    search.addEventListener('input', debounce(apply, 120));
    status.addEventListener('change', apply);
    reset.addEventListener('click', function () {
      search.value = '';
      status.value = 'all';
      apply();
    });
  }

  function debounce(fn, ms) {
    var t;
    return function () {
      var args = arguments;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(null, args); }, ms);
    };
  }

  /* ---------- Reviews & Trends ---------- */

  function renderReviews() {
    var root = document.getElementById('view-reviews');
    var r = D.reviews[state.reportId];

    var clinics = r.clinics
      .map(function (c) {
        return (
          '<div class="clinic-review-card"><h3>' + esc(c.name) + '</h3><div class="cr-addr">' + esc(c.address) + '</div>' +
          '<div class="cr-rating"><span class="num">' + c.rating + '</span>' + stars(c.rating) + '<span class="cr-count">' + c.reviewCount.toLocaleString() + ' reviews</span></div>' +
          '<div class="cr-rolling"><div class="cr-rolling-badge">Average from our last 20 reviews <b>' + c.rolling20Avg + '</b></div>' +
          '<span class="cr-trend-arrow ' + c.trend + '" data-tip="Rolling average vs. the previous 20 reviews: ' + esc(trendWord(c.trend)) + '">' +
          '<span class="cr-arrow-glyph">' + { increased: '▲', decreased: '▼', unchanged: '↔' }[c.trend] + '</span>' +
          '<span class="cr-arrow-word">' + esc(trendWord(c.trend)) + '</span></span></div>' +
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
          (rv.ownerReply ? '<p class="rc-reply"><b>YourGP (owner):</b> ' + esc(rv.ownerReply) + '</p>' : '') +
          '</div>'
        );
      })
      .join('');

    root.innerHTML =
      '<div class="section-head"><h2>Google Reviews</h2></div>' +
      '<div class="review-clinics">' + clinics + '</div>' +
      '<div class="section-head"><h2>Reviews Over the Week</h2></div>' +
      '<div class="review-feed">' + feed + '</div>';
    wireCollapsibles(root);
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
        (p.notes ? '<div class="person-notes">' + esc(p.notes).replace(/\n/g, '<br>') + '</div>' : '');
    } else {
      lines =
        '<div class="person-meta">Coach: ' + esc(p.coach) + '<br>SLIDE Offboarding Started: ' + esc(p.offboardStarted) + '<br>Last Day of Work: ' + esc(p.lastDay) + '</div>' +
        '<div class="person-progress"><div class="pp-row"><span>Tasks completed</span><span class="pp-pct">' + p.tasksDone + ' / ' + p.tasksTotal + ' · ' + p.pctDone + '%</span></div>' +
        '<div class="pp-track"><div class="pp-fill" style="width:' + p.pctDone + '%"></div></div></div>';
    }
    var search = [p.name, p.role, p.dept, p.coach].join(' ').toLowerCase();
    return (
      '<div class="person-card" data-search="' + esc(search) + '"><h5>' + esc(p.name) + ' ' + badges + '</h5>' +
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
      '<div class="kanban-body" data-col="' + kind + '">' + body + '</div></div>'
    );
  }

  function renderStaff() {
    var root = document.getElementById('view-staff');
    var s = D.staff[state.reportId];
    root.innerHTML =
      '<div class="report-meta"><b>' + esc(s.asOf) + '</b><span>SLIDE Staff Onboarding, Induction &amp; Offboarding Tracker</span></div>' +
      '<div class="filters"><div class="fgrp inv"><span class="flbl">Search</span><div class="sinput">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3-3"/></svg>' +
      '<input type="text" id="staff-search" placeholder="Search by name, role, department, coach…"></div></div>' +
      '<div class="fgrp act"><span class="flbl">&nbsp;</span><button class="btn" id="staff-reset" type="button">Clear</button></div></div>' +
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

    var search = root.querySelector('#staff-search');
    var reset = root.querySelector('#staff-reset');
    var cards = Array.prototype.slice.call(root.querySelectorAll('.person-card'));
    function apply() {
      var q = search.value.trim().toLowerCase();
      cards.forEach(function (el) { el.hidden = q && el.dataset.search.indexOf(q) === -1; });
    }
    search.addEventListener('input', debounce(apply, 120));
    reset.addEventListener('click', function () { search.value = ''; apply(); });
  }

  /* ---------- report picker (calendar) ---------- */

  function reportDate(reportId) {
    var iso = REG.byNumber[reportId].iso;
    var p = iso.split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]);
  }

  function monthKey(d) { return d.getFullYear() + '-' + (d.getMonth() + 1); }

  function renderPickerButton() {
    var reg = REG.byNumber[state.reportId];
    document.getElementById('report-picker-label').textContent = reg.label + ' · ' + reg.dateLabel;
  }

  function renderCalendar() {
    var panel = document.getElementById('report-picker-panel');
    var d = state.calendarDate;
    var year = d.getFullYear(), month = d.getMonth();
    var firstOfMonth = new Date(year, month, 1);
    var startOffset = (firstOfMonth.getDay() + 6) % 7; // Monday-first
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var monthLabel = firstOfMonth.toLocaleDateString('en-AU', { month: 'long', year: 'numeric' });

    var cells = '';
    for (var i = 0; i < startOffset; i++) cells += '<div class="cal-cell empty"></div>';
    for (var day = 1; day <= daysInMonth; day++) {
      var iso = year + '-' + String(month + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
      var rep = REG.byIso[iso];
      if (!rep) {
        cells += '<div class="cal-cell"><span class="cal-daynum">' + day + '</span></div>';
      } else if (rep.hasData) {
        var isSelected = rep.number === state.reportId;
        cells += '<button class="cal-cell cal-report has-data' + (isSelected ? ' selected' : '') + '" data-report="' + rep.number + '" data-tip="' + esc(rep.label) + ' — loaded">' +
          '<span class="cal-daynum">' + day + '</span><span class="cal-dot"></span></button>';
      } else {
        cells += '<button class="cal-cell cal-report no-data" data-tip="' + esc(rep.label) + ' — not loaded in Phase 1" disabled>' +
          '<span class="cal-daynum">' + day + '</span><span class="cal-dot"></span></button>';
      }
    }

    var loadedQuick = REG.reports
      .filter(function (r) { return r.hasData; })
      .reverse() // newest first — the list scrolls, so lead with what people look for most
      .map(function (r) {
        return '<button class="cal-quick' + (r.number === state.reportId ? ' on' : '') + '" data-report="' + r.number + '">' + r.label + ' · ' + r.dateLabel + '</button>';
      })
      .join('');

    panel.innerHTML =
      '<div class="cal-quicklist">' + loadedQuick + '</div>' +
      '<div class="cal-head">' +
      '<button class="cal-nav" id="cal-prev" aria-label="Previous month">‹</button>' +
      '<span class="cal-month">' + monthLabel + '</span>' +
      '<button class="cal-nav" id="cal-next" aria-label="Next month">›</button>' +
      '</div>' +
      '<div class="cal-grid cal-dow"><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span><span>Su</span></div>' +
      '<div class="cal-grid">' + cells + '</div>' +
      '<div class="cal-legend"><span><i class="cal-dot loaded"></i>Loaded</span><span><i class="cal-dot"></i>Not loaded yet</span></div>';

    panel.querySelector('#cal-prev').addEventListener('click', function (e) {
      e.stopPropagation();
      state.calendarDate = new Date(year, month - 1, 1);
      renderCalendar();
    });
    panel.querySelector('#cal-next').addEventListener('click', function (e) {
      e.stopPropagation();
      state.calendarDate = new Date(year, month + 1, 1);
      renderCalendar();
    });
    panel.querySelectorAll('[data-report]').forEach(function (btn) {
      btn.addEventListener('click', function () { selectReport(Number(btn.dataset.report)); });
    });
  }

  function openPicker() {
    document.getElementById('report-picker').classList.add('open');
    document.getElementById('report-picker-btn').setAttribute('aria-expanded', 'true');
    if (!state.calendarDate) state.calendarDate = reportDate(state.reportId);
    renderCalendar();
  }
  function closePicker() {
    document.getElementById('report-picker').classList.remove('open');
    document.getElementById('report-picker-btn').setAttribute('aria-expanded', 'false');
  }

  function selectReport(reportId) {
    if (reportId === state.reportId) { closePicker(); return; }
    state.reportId = reportId;
    state.calendarDate = reportDate(reportId);
    state.overviewFilter = 'all';
    renderPickerButton();
    closePicker();
    // Every page's data may have changed — force a re-render of all of
    // them, not just the current one, next time each is visited.
    rendered = {};
    RENDERERS[state.page]();
    rendered[state.page] = state.reportId;
  }

  function wireReportPicker() {
    var btn = document.getElementById('report-picker-btn');
    var panel = document.getElementById('report-picker');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (panel.classList.contains('open')) closePicker(); else openPicker();
    });
    document.addEventListener('click', function (e) {
      if (!panel.contains(e.target) && e.target !== btn) closePicker();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePicker(); });
  }

  /* ---------- export (whole report -> browser print/save-as-PDF) ---------- */

  // CSS string literal escaping for the @page rules injected into
  // #print-page-style — the only part of the print stylesheet that has
  // to be dynamic (the report label/date), since @page content can't
  // reference the DOM directly.
  function cssStr(s) {
    return '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
  }

  // A compact card for the section chapter pages (print-only) — title,
  // status badge, weekly history and description, condensed from the
  // same tracker object trackerCardHtml() renders in full on that
  // section's own detail page.
  function chapterCardHtml(t) {
    return (
      '<div class="chp-card ' + (t.status || 'none') + '">' +
      '<h5>' + esc(t.label) + '</h5>' +
      '<span class="chp-status ' + (t.status || 'none') + '">' + statusWord(t.status) + '</span>' +
      (t.history ? histStripHtml(t.history.slice(-5)) : '') +
      (t.description ? '<p>' + esc(t.description) + '</p>' : '') +
      '</div>'
    );
  }

  // The short report's metric grid is the same condensed card, but with
  // its traffic light alongside the text (not stacked, as on Overview's
  // own light-cards) — there's no vertical room to spare once all 20
  // cards have to share a single page.
  function metricCardHtml(t) {
    return (
      '<div class="chp-card ps-card ' + (t.status || 'none') + '">' +
      tlightHtml(t.status) +
      '<div class="ps-card-body">' +
      '<h5>' + esc(t.label) + '</h5>' +
      '<span class="chp-status ' + (t.status || 'none') + '">' + statusWord(t.status) + '</span>' +
      (t.history ? histStripHtml(t.history.slice(-5)) : '') +
      '</div></div>'
    );
  }

  function buildDebtChapterHtml(reportId) {
    var debt = D.debt[reportId];
    if (!debt || !debt.available) return '';
    // Chromium's print engine mis-paginates a flex row that overflows a
    // page (the same fragmentation limitation noted below for
    // .trackers-charts), so with 4 groups the 3rd/4th columns would get
    // visually cut off rather than flowing onto their own page. Pairing
    // groups into their own forced-break block keeps each physical page
    // to the 2-column layout that fits cleanly within the page height.
    var pairs = [];
    for (var i = 0; i < debt.groups.length; i += 2) pairs.push(debt.groups.slice(i, i + 2));
    var blocks = pairs.map(function (pair, idx) {
      var cols = pair.map(function (g) {
        return '<div class="chp-col"><h4>' + esc(g.title) + '</h4><div class="chp-grid">' +
          g.trackers.map(chapterCardHtml).join('') + '</div></div>';
      }).join('');
      return (
        '<div class="chapter-page-block">' +
        (idx === 0 ? '<div class="chapter-eyebrow">Section</div><h1 class="chapter-title">Debt &amp; Payment Processing</h1>' : '') +
        '<div class="chapter-split">' + cols + '</div>' +
        '</div>'
      );
    }).join('');
    return blocks;
  }

  function buildFollowupChapterHtml(reportId) {
    var f = D.followup[reportId];
    if (!f) return '';
    return (
      '<div class="chapter-eyebrow">Section</div>' +
      '<h1 class="chapter-title">Follow-Up &amp; Action Queues</h1>' +
      '<div class="chp-grid chp-grid-wide">' + f.queueTrackers.map(chapterCardHtml).join('') + '</div>'
    );
  }

  function exportReport(mode) {
    closePicker();
    closeExportPicker();
    closeDrawer();
    if (mode === 'short') { exportShortReport(); return; }

    var reg = REG.byNumber[state.reportId];

    // A fresh, from-scratch render of every page for the current report —
    // this is also what clears any in-progress search text, status filter
    // or collapsed section, so the export always covers everything rather
    // than whatever was left filtered/collapsed on screen.
    state.overviewFilter = 'all';
    PAGES.forEach(function (p, i) {
      RENDERERS[p]();
      rendered[p] = state.reportId;
      // Page titles normally live in the topbar, which print hides — each
      // view needs its own numbered heading (matching the cover page's
      // contents list), so a reader dropped into the middle of the
      // printed document can still tell which section they're in (the
      // small running footer, set up below, additionally repeats the
      // section name and page number on every physical page).
      document.getElementById('view-' + p).insertAdjacentHTML('afterbegin',
        '<div class="print-section-heading">' +
        '<span class="psh-num">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<div><h1>' + esc(PAGE_TITLES[p][0]) + '</h1>' +
        '<div class="psh-byline">' + esc(reg.label) + ' · ' + esc(reg.dateLabel) + '</div></div>' +
        '</div>');
    });

    // The running header's report label/date is the one part of the
    // print stylesheet that's dynamic per report — @page content can't
    // read the DOM, so it's injected here as a tiny generated stylesheet
    // instead. Everything else (brand, section footers, page numbers)
    // is static CSS in css/app.css.
    document.getElementById('print-page-style').textContent =
      '@page { @top-right { content: ' + cssStr(reg.label + ' · ' + reg.dateLabel) + '; ' +
      'font-family: "Hanken Grotesk", Arial, sans-serif; font-size: 9.5px; color: #7c8798; } }';

    // Section chapter pages: an at-a-glance card grid for Debt & Payment
    // and Follow-Up, opening each section before its own fuller
    // per-tracker pages — every one of that section's own trackers, not
    // just Overview's condensed subset.
    document.getElementById('print-chapter-debt').innerHTML = buildDebtChapterHtml(state.reportId);
    document.getElementById('print-chapter-followup').innerHTML = buildFollowupChapterHtml(state.reportId);

    // A real cover page rather than a thin running header — title, report
    // date, an at-a-glance status count (the same good/average/at-risk
    // tally Overview's own health strip shows), the top at-risk items as
    // a Key Highlights summary, and a contents list, so the export reads
    // as a standalone document rather than a printed web page.
    var allCards = overviewDisplayedCards(state.reportId);
    var counts = { good: 0, average: 0, atrisk: 0 };
    allCards.forEach(function (c) { if (c.status) counts[c.status]++; });
    var highlights = allCards.filter(function (c) { return c.status === 'atrisk'; }).slice(0, 5);

    document.getElementById('print-cover-page').innerHTML =
      '<div class="pc-brand">YourGP</div>' +
      '<h1 class="pc-title">Practice Performance Dashboard</h1>' +
      '<div class="pc-report">' + esc(reg.label) + '</div>' +
      '<div class="pc-date">' + esc(reg.dateLabel) + '</div>' +
      '<div class="pc-summary">' +
      '<div class="pc-stat good"><b>' + counts.good + '</b><span>Good</span></div>' +
      '<div class="pc-stat average"><b>' + counts.average + '</b><span>Average</span></div>' +
      '<div class="pc-stat atrisk"><b>' + counts.atrisk + '</b><span>At risk</span></div>' +
      '</div>' +
      '<div class="pc-cols">' +
      '<div class="pc-col"><h3>Key Highlights</h3>' +
      (highlights.length
        ? highlights.map(function (c) {
          return '<div class="pc-highlight-row"><span class="pc-hl-dot"></span>' + esc(c.label) +
            '<b>' + esc(c.current == null ? 'At risk' : c.current) + '</b></div>';
        }).join('')
        : '<div class="pc-highlight-row">Nothing is flagged at risk this week — nice work.</div>') +
      '</div>' +
      '<div class="pc-col pc-contents"><h3>Contents</h3><ol>' +
      PAGES.map(function (p, i) { return '<li><span>' + String(i + 1).padStart(2, '0') + '</span>' + esc(PAGE_TITLES[p][0]) + '</li>'; }).join('') +
      '</ol></div>' +
      '</div>';

    document.body.classList.add('exporting');
    window.print();
  }

  // However long a bad week's at-risk list gets, Page 1 still has to hold
  // it plus the header/stats above it on a single physical page — capped
  // here rather than left to overflow silently into an uncontrolled extra
  // page, which would break the "always exactly 3 pages" promise.
  var NEEDS_ATTENTION_MAX = 11;

  // The 3-page alternative: an executive summary (stats + every at-risk
  // metric), one page condensing every tracked Debt & Payment / Follow-Up
  // metric to a compact status card (the same card style as the full
  // report's chapter pages, just without the per-tracker chart pages that
  // make up most of the full export's length), and a closing page
  // pointing back to the live dashboard for anyone who wants more detail.
  function exportShortReport() {
    var reg = REG.byNumber[state.reportId];

    document.getElementById('print-page-style').textContent =
      '@page { @top-right { content: ' + cssStr(reg.label + ' · ' + reg.dateLabel) + '; ' +
      'font-family: "Hanken Grotesk", Arial, sans-serif; font-size: 9.5px; color: #7c8798; } }';

    var allCards = overviewDisplayedCards(state.reportId);
    var counts = { good: 0, average: 0, atrisk: 0 };
    allCards.forEach(function (c) { if (c.status) counts[c.status]++; });
    var atRisk = allCards.filter(function (c) { return c.status === 'atrisk'; });

    document.getElementById('print-short-page1').innerHTML =
      '<div class="pc-brand">YourGP</div>' +
      '<h1 class="pc-title">Practice Performance Dashboard</h1>' +
      '<div class="pc-report">' + esc(reg.label) + '</div>' +
      '<div class="pc-date">' + esc(reg.dateLabel) + '</div>' +
      '<div class="pc-summary">' +
      '<div class="pc-stat good"><b>' + counts.good + '</b><span>Good</span></div>' +
      '<div class="pc-stat average"><b>' + counts.average + '</b><span>Average</span></div>' +
      '<div class="pc-stat atrisk"><b>' + counts.atrisk + '</b><span>At risk</span></div>' +
      '</div>' +
      '<div class="ps-needs"><h3>Needs Attention' + (atRisk.length ? ' (' + atRisk.length + ')' : '') + '</h3>' +
      (atRisk.length
        ? atRisk.slice(0, NEEDS_ATTENTION_MAX).map(function (c) {
          return '<div class="pc-highlight-row"><span class="pc-hl-dot"></span>' + esc(c.label) +
            '<b>' + esc(c.current == null ? 'At risk' : c.current) + '</b></div>';
        }).join('') + (atRisk.length > NEEDS_ATTENTION_MAX
          ? '<div class="ps-needs-more">+ ' + (atRisk.length - NEEDS_ATTENTION_MAX) + ' more — see the dashboard for the full list.</div>'
          : '')
        : '<div class="pc-highlight-row">Nothing is flagged at risk this week — nice work.</div>') +
      '</div>';

    var debtCards = allCards.filter(function (c) { return c.pageId === 'debt'; });
    var followupCards = allCards.filter(function (c) { return c.pageId === 'followup'; });
    document.getElementById('print-short-page2').innerHTML =
      '<div class="chapter-eyebrow">Section</div>' +
      '<h1 class="chapter-title">All Tracked Metrics</h1>' +
      (followupCards.length
        ? '<div class="ps-grid-title">Follow-Up &amp; Action Queues</div><div class="ps-grid">' +
          followupCards.map(metricCardHtml).join('') + '</div>'
        : '') +
      (debtCards.length
        ? '<div class="ps-grid-title">Debt &amp; Payment Processing</div><div class="ps-grid">' +
          debtCards.map(metricCardHtml).join('') + '</div>'
        : '');

    document.getElementById('print-short-page3').innerHTML =
      '<p>For more information, visit the Practice Performance Dashboard</p>';

    document.body.classList.add('exporting', 'exporting-short');
    window.print();
  }

  function openExportPicker() {
    document.getElementById('export-picker').classList.add('open');
    document.getElementById('export-btn').setAttribute('aria-expanded', 'true');
  }
  function closeExportPicker() {
    document.getElementById('export-picker').classList.remove('open');
    document.getElementById('export-btn').setAttribute('aria-expanded', 'false');
  }

  function wireExport() {
    var btn = document.getElementById('export-btn');
    var picker = document.getElementById('export-picker');
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (picker.classList.contains('open')) closeExportPicker(); else openExportPicker();
    });
    document.addEventListener('click', function (e) {
      if (!picker.contains(e.target) && e.target !== btn) closeExportPicker();
    });
    document.querySelectorAll('.export-option').forEach(function (opt) {
      opt.addEventListener('click', function () { exportReport(opt.dataset.mode); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeExportPicker(); });
    // Chrome/Firefox fire this after the print dialog closes (whether
    // printed, saved or cancelled) — either way it's safe to restore the
    // normal single-page view.
    window.addEventListener('afterprint', function () {
      document.body.classList.remove('exporting', 'exporting-short');
    });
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
    reviews: ['Reviews & Trends', 'Google reviews per clinic and this week’s individual review snippets'],
    staff: ['Staff & Doctors', 'SLIDE onboarding, induction and offboarding tracker'],
  };

  function navigate(pageId, anchorId) {
    if (PAGES.indexOf(pageId) === -1) pageId = 'overview';
    state.page = pageId;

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

    if (rendered[pageId] !== state.reportId) {
      RENDERERS[pageId]();
      rendered[pageId] = state.reportId;
    }

    closeDrawer();
    closePicker();
    closeExportPicker();
    if (anchorId) {
      setTimeout(function () { flashHighlight(document.getElementById(anchorId)); }, 60);
    } else {
      window.scrollTo(0, 0);
    }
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
    wireReportPicker();
    wireExport();
    initTooltip();
    renderPickerButton();
    navigate(currentPageFromHash());
  }

  document.addEventListener('DOMContentLoaded', init);
})();
