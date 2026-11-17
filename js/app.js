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
  // The live, publicly-reachable deployment — linked from the short
  // export's closing page so a printed/PDF'd report can point readers
  // back to the real thing.
  var DASHBOARD_URL = 'https://weeklyreport-zeta.vercel.app/';
  var PAGES = ['overview', 'debt', 'followup', 'reviews', 'staff'];
  // Routable, but not a report section — never part of export's chapter
  // list or contents page, just a utility page reachable from the nav.
  var UTILITY_PAGES = ['settings'];

  var state = {
    page: 'overview',
    reportId: REG.latest,
    calendarMonthIso: null, // set on first picker open
    overviewFilter: 'all', // 'all' | 'good' | 'average' | 'atrisk' — set by clicking a health-strip pill
    globalSearch: '', // lowercased, trimmed — set by the sticky topbar search (Kenny feedback, Category 4)
  };

  var rendered = {}; // page -> reportId last rendered for, so a report switch forces a re-render

  // One global search bar lives in the topbar and works on every page
  // (Kenny feedback, Category 4) — each page registers how to re-apply
  // the current query to its own already-rendered cards here, keyed by
  // page id, so typing a query doesn't force a full re-render of
  // whichever page happens to be showing.
  var pageSearchHandlers = {};

  function applyGlobalSearch() {
    var fn = pageSearchHandlers[state.page];
    if (fn) fn();
  }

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

  // Signed dollar amount for a week-over-week change (Kenny feedback,
  // Category 6: "Last 7 days") — "+$413.20"/"-$413.20" rather than
  // money()'s "$-413.20" for a negative value.
  function moneySigned(n) {
    if (typeof n !== 'number') return '—';
    return (n > 0 ? '+' : n < 0 ? '-' : '') + money(Math.abs(n));
  }

  function signedNum(n) {
    if (typeof n !== 'number') return '—';
    return (n > 0 ? '+' : '') + n;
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

    // A null entry (a week with no recorded value — e.g. a report whose
    // own description didn't print the secondary figure that week) breaks
    // the line into separate segments around the gap, rather than being
    // plotted as a false zero.
    function pathFor(vals) {
      var d = '';
      var pendingMove = true;
      vals.forEach(function (v, i) {
        if (v == null) { pendingMove = true; return; }
        var p = xy(i, v);
        d += (pendingMove ? 'M' : 'L') + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ' ';
        pendingMove = false;
      });
      return d.trim();
    }

    var dots = values
      .map(function (v, i) {
        if (v == null) return '';
        var p = xy(i, v);
        var lbl = esc(labels[i] || '');
        return (
          '<circle class="tc-dot" data-tip="' + lbl + ': ' + v + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="6"/>' +
          '<text class="tc-val" x="' + p[0].toFixed(1) + '" y="' + (p[1] - 10).toFixed(1) + '" text-anchor="middle">' + v + '</text>'
        );
      })
      .join('');

    // The secondary line gets its own (smaller, tinted) dots and value
    // labels too — previously it only ever drew the line itself.
    var secondaryDots = opts.secondary
      ? opts.secondary.values
          .map(function (v, i) {
            if (v == null) return '';
            var p = xy(i, v);
            var lbl = esc(labels[i] || '');
            return (
              '<circle class="tc-dot2" data-tip="' + lbl + ': ' + esc(opts.secondary.name) + ' = ' + v + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="5"/>' +
              '<text class="tc-val2" x="' + p[0].toFixed(1) + '" y="' + (p[1] + 18).toFixed(1) + '" text-anchor="middle">' + v + '</text>'
            );
          })
          .join('')
      : '';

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
      ? '<div class="trend-legend"><span><i></i>' + esc(opts.primaryName || 'Count') + '</span><span><i class="b"></i>' + esc(secondary.name) + '</span></div>'
      : '';

    var svgStyle = wide ? ' style="width:' + W + 'px;max-width:none"' : '';

    return (
      '<div class="chartbox' + (wide ? ' chartbox-scroll' : '') + '"><svg class="trendchart"' + svgStyle + ' viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">' +
      '<line class="tc-axis" x1="' + padL + '" y1="' + axisY + '" x2="' + (W - padR) + '" y2="' + axisY + '"/>' +
      '<path class="tc-line" d="' + pathFor(values) + '"/>' +
      secondaryPath + dots + secondaryDots + ticks +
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
    // opts.fullWidth opts out of this and always stretches to fill the
    // container instead (Kenny feedback: Patient Claiming's charts should
    // use the full available width rather than capping out and leaving a
    // gap once they pass 8 bars).
    var wide = n > 8 && !opts.fullWidth;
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
        var display = formatValue(v, i);
        // Optional per-bar status colour (Kenny feedback, Category 6:
        // "make graphs convey how critical the problem is") — e.g. every
        // bar in red for a chart that's inherently a backlog, or red/good
        // per bar for a week-over-week change chart.
        var barClass = opts.barClassFor ? ' ' + opts.barClassFor(v, i) : '';
        return (
          '<rect class="bc-bar' + barClass + '" data-tip="' + esc(labels[i]) + ': ' + esc(display) + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + h.toFixed(1) + '"/>' +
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

  /* =====================================================================
     Overview-only information-architecture components.
     ===================================================================== */

  var STATUS_ORDINAL = { atrisk: 0, average: 1, good: 2 };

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
      '<div class="light-card" data-goto="' + m.pageId + '" data-anchor="tr-' + m.id + '" data-search="' + esc(m.label.toLowerCase()) + '" tabindex="0" role="button">' +
      '<h4>' + esc(m.label) + '</h4>' +
      (opts.showLabel ? '<span class="tl-label ' + (m.status || 'none') + '">' + statusWord(m.status) + '</span>' : '') +
      tlightHtml(m.status) +
      (m.history ? histStripHtml(m.history.slice(-5)) : '') +
      '</div>'
    );
  }

  // Kenny feedback, Category 3 follow-up: the rest of Practice Health's
  // cards (everything folded in under "everything in one place" besides
  // the report's original 7 main trackers) show as a compact single-line
  // list instead of another row of full cards, to save space — status
  // dot, label, current value and trend arrow only.
  function followupListRowHtml(m) {
    return (
      '<div class="followup-list-row" data-goto="' + m.pageId + '" data-anchor="tr-' + m.id + '" data-search="' + esc(m.label.toLowerCase()) + '" tabindex="0" role="button">' +
      '<span class="tl-dot ' + (m.status || 'none') + '"></span>' +
      '<span class="flr-label">' + esc(m.label) + '</span>' +
      '<span class="flr-val">' + (m.current == null ? '—' : esc(m.current)) + '</span>' +
      arrowHtml(m.arrow) +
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

  // Practice Health's original 7 "main" trackers — the ones the source
  // report itself always led with — stay full cards on Overview; every
  // other Practice Health card (folded in under "everything in one
  // place") drops to a compact list row instead (see followupMainHtml).
  var FOLLOWUP_MAIN_IDS = {
    'medicare-rejections': true, 'uncompleted-appointments': true, 'held-billings': true,
    'reception-to-advise': true, 'unallocated-reports': true, 'ereferrals-out': true,
    'faxes-out-folder': true,
  };

  // The exact set of cards Overview displays: every Debt & Payment
  // tracker, and (Kenny feedback, Category 3) every Practice Health
  // card — never the full buildSections() output, which also carries
  // Reviews and Staff, rendered separately (Reviews) or not at all
  // (Staff) on this page. Shared with exportReport()'s cover page so its
  // stat counts and Key Highlights can never drift from what Overview
  // itself displays.
  function overviewDisplayedCards(reportId) {
    return D.overview.buildSections(reportId).reduce(function (acc, s) {
      var cards = (s.id === 'followup' || s.id === 'debt-payment') ? s.cards : [];
      return acc.concat(cards.map(function (c) { return Object.assign({}, c, { sectionTitle: s.title, pageId: s.pageId }); }));
    }, []);
  }

  function renderOverview() {
    var root = document.getElementById('view-overview');
    var sections = D.overview.buildSections(state.reportId);
    var reviewsData = D.reviews[state.reportId];

    var allCards = overviewDisplayedCards(state.reportId);
    var counts = { good: 0, average: 0, atrisk: 0 };
    allCards.forEach(function (c) { if (c.status) counts[c.status]++; });

    var filter = state.overviewFilter || 'all';

    // Google reviews lead the page — scores and trend only, never the
    // individual review text (that stays on Reviews & Trends itself) —
    // and aren't part of the Good/Average/At-risk filter below, since a
    // review rating isn't really the same kind of operational status as
    // everything else on this page.
    var html = '';
    if (reviewsData) {
      html += '<div class="section-head"><h2>' + sectionIcon('reviews') + 'Google Reviews</h2>' +
        '<button class="section-link" data-goto="reviews">View detail →</button></div>' +
        '<div class="review-clinics">' + reviewsData.clinics.map(clinicReviewCardHtml).join('') + '</div>';
    }

    // The "main" row keeps the fixed reading order the source report
    // itself uses (Medicare Rejections, Uncompleted Appointments, Held
    // Billings, Reception to Advise, Unallocated Reports, eReferrals
    // Out, Faxes Out Folder) rather than sorting by status — that's just
    // the natural order these already appear in the data. Everything
    // else folded into Practice Health under "everything in one place"
    // (Direct to Patient File Folder onward — Kenny feedback, Category 3
    // follow-up) drops to the compact list below instead of its own row
    // of cards.
    function followupMainHtml(x) {
      var withPage = x.cards.map(function (c) { return Object.assign({}, c, { pageId: x.sec.pageId }); });
      var main = withPage.filter(function (c) { return FOLLOWUP_MAIN_IDS[c.id]; });
      var rest = withPage.filter(function (c) { return !FOLLOWUP_MAIN_IDS[c.id]; });
      return (
        '<div class="section-head"><h2>' + sectionIcon(x.sec.pageId) + esc(x.sec.title) + '</h2>' +
        '<button class="section-link" data-goto="' + x.sec.pageId + '">View detail →</button></div>' +
        '<div class="light-cards">' + main.map(function (c) { return lightCardHtml(c); }).join('') + '</div>' +
        (rest.length ? '<div class="followup-list">' + rest.map(followupListRowHtml).join('') + '</div>' : '')
      );
    }

    // Debt & Payment Processing's finance reports: title, traffic light,
    // status word and weekly history only — the current/target box and
    // description are dropped from Overview specifically (they're still
    // on the tracker's own detail page for anyone who needs them).
    // Left exactly as it was (Kenny feedback, Category 3: "leave Debt
    // and Payment as is").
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

    // Practice Health leads the page (after Reviews), then Debt &
    // Payment Processing (the finance reports), then the health strip.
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

    // Kenny feedback, Category 4: the sticky topbar search narrows
    // Overview's cards (on top of the Good/Average/At-risk filter above)
    // by label/clinic name — re-run on every render, since a health-chip
    // click rebuilds this page's HTML from scratch.
    var searchCandidates = Array.prototype.slice.call(root.querySelectorAll('.light-card, .followup-list-row, .clinic-review-card'));
    function applySearch() {
      var q = state.globalSearch;
      searchCandidates.forEach(function (el) {
        var text = (el.dataset.search || el.textContent || '').toLowerCase();
        el.hidden = !!q && text.indexOf(q) === -1;
      });
    }
    applySearch();
    pageSearchHandlers.overview = applySearch;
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

  // Kenny's feedback, Category 1: a small emoji reaction bar (👍/❗/🎉) on
  // every tracker card, shared across everyone viewing this report (see
  // js/data/reactions.data.js) — scoped per report + card id, so a
  // reaction logged against this week's "Medicare Rejections" card
  // doesn't carry over to next week's. Hidden from the printed/PDF
  // export (css/app.css, body.exporting) since it's an on-screen,
  // interactive-only feature.
  var REACTION_EMOJI = { thumbsup: '👍', exclamation: '❗', party: '🎉' };
  function reactionBarHtml(cardId) {
    var api = D.reactionsApi;
    if (!api || !api.configured()) return '';
    var counts = api.countsFor(state.reportId, cardId);
    return (
      '<div class="card-reactions" data-card-id="' + esc(cardId) + '">' +
      api.REACTIONS.map(function (r) {
        var voted = api.hasVoted(state.reportId, cardId, r);
        return '<button type="button" class="reaction-btn' + (voted ? ' voted' : '') + '" data-reaction="' + r + '" aria-pressed="' + voted + '">' +
          '<span class="reaction-emoji">' + REACTION_EMOJI[r] + '</span>' +
          '<span class="reaction-count">' + (counts[r] || 0) + '</span></button>';
      }).join('') +
      '</div>'
    );
  }

  function wireReactionBars(root) {
    var api = D.reactionsApi;
    if (!api || !api.configured()) return;
    root.querySelectorAll('.card-reactions').forEach(function (bar) {
      if (bar.dataset.wired) return;
      bar.dataset.wired = '1';
      bar.querySelectorAll('.reaction-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var cardId = bar.dataset.cardId;
          var reaction = btn.dataset.reaction;
          var countEl = btn.querySelector('.reaction-count');
          var willVote = !btn.classList.contains('voted');
          // Optimistic repaint — toggleReaction() already updated the
          // shared cache synchronously, so just reflect that here rather
          // than wait on the network round-trip.
          btn.classList.toggle('voted', willVote);
          btn.setAttribute('aria-pressed', String(willVote));
          countEl.textContent = Math.max(0, Number(countEl.textContent) + (willVote ? 1 : -1));
          api.toggleReaction(state.reportId, cardId, reaction).catch(function (err) {
            // Roll back — the shared cache already rolled itself back too.
            btn.classList.toggle('voted', !willVote);
            btn.setAttribute('aria-pressed', String(!willVote));
            countEl.textContent = Math.max(0, Number(countEl.textContent) + (willVote ? -1 : 1));
            console.error('toggleReaction failed:', err);
          });
        });
      });
    });
  }

  // Called once a page finishes rendering (its cards' reaction bars show
  // 0s from whatever was last cached) and again once the real counts for
  // this report have loaded — repaints each bar in place rather than
  // re-rendering the page, so scroll position/filters/collapsed sections
  // aren't disturbed.
  // Paints whatever's already cached immediately (so clicks work right
  // away even before the network round-trip), then kicks off a fetch for
  // this report's real counts the first time it's needed and repaints
  // once that resolves.
  function loadAndRefreshReactions(root) {
    var api = D.reactionsApi;
    if (!api || !api.configured()) return;
    refreshReactionBars(root);
    if (!D.reactionsLoaded[state.reportId]) {
      api.loadReactions(state.reportId).then(function () { refreshReactionBars(root); });
    }
  }

  function refreshReactionBars(root) {
    var api = D.reactionsApi;
    if (!api || !api.configured()) return;
    root.querySelectorAll('.card-reactions').forEach(function (bar) {
      var cardId = bar.dataset.cardId;
      bar.querySelectorAll('.reaction-btn').forEach(function (btn) {
        var reaction = btn.dataset.reaction;
        var voted = api.hasVoted(state.reportId, cardId, reaction);
        btn.classList.toggle('voted', voted);
        btn.setAttribute('aria-pressed', String(voted));
        btn.querySelector('.reaction-count').textContent = api.countsFor(state.reportId, cardId)[reaction] || 0;
      });
    });
    wireReactionBars(root);
  }

  // Kenny feedback, Category 2026-11: location filtering. The three
  // practices (Crace, Denman, Lyneham) plus Garema Place Surgery — merged
  // the same way Patient Claiming already merges "Crace4Kids" into
  // "Crace" (Category 6). Abhi's source names Garema rows just "Garema"
  // (per Kenny), but the fuller "Garema Place Surgery" already appears
  // elsewhere (Reviews, Report #61's own raw-data tables) — both
  // normalize to the same "Garema" bucket.
  var PRACTICE_NAMES = ['Crace', 'Denman', 'Lyneham'];

  function normalizeLocation(raw) {
    if (raw == null) return null;
    var s = String(raw).trim();
    if (!s) return null;
    if (s === 'Crace4Kids' || s === 'Crace for Kids') return 'Crace';
    if (s === 'Garema Place Surgery') return 'Garema';
    return s;
  }

  // Whether a set of (already-normalized) row locations supports the
  // full "All/Crace/Denman/Lyneham/Garema" filter (Kenny's Case 1 — every
  // row actually names its practice), the narrower "All/YourGP/Garema"
  // filter (Case 2 — the three practices can't be told apart, but Garema
  // rows are flagged), or no filter at all — so a tracker only ever gets
  // this control once its own data actually supports it.
  function locationFilterKind(locs) {
    var hasPractice = locs.filter(function (l) { return l && PRACTICE_NAMES.indexOf(l) !== -1; }).length > 0;
    var hasGarema = locs.filter(function (l) { return l === 'Garema'; }).length > 0;
    if (hasPractice) return 'four';
    if (hasGarema) return 'two';
    return null;
  }

  function locationFilterBarHtml(kind) {
    // "YourGP" (Kenny feedback, Category 2026-11) groups Crace+Denman+
    // Lyneham together on the 4-way filter too, same as it already does
    // on the 2-way one — the click handler's own "yourgp" matching (any
    // row that isn't Garema) already covers both without changes there.
    var opts = kind === 'four'
      ? [['all', 'All'], ['yourgp', 'YourGP'], ['crace', 'Crace'], ['denman', 'Denman'], ['lyneham', 'Lyneham'], ['garema', 'Garema']]
      : [['all', 'All'], ['yourgp', 'YourGP'], ['garema', 'Garema']];
    return '<div class="loc-filter" data-kind="' + kind + '">' +
      opts.map(function (o, i) {
        return '<button type="button" class="loc-filter-btn' + (i === 0 ? ' active' : '') + '" data-loc="' + o[0] + '">' + o[1] + '</button>';
      }).join('') +
      '</div>';
  }

  function locAttr(loc) {
    if (!loc) return '';
    return loc === 'Garema' ? 'garema' : loc.toLowerCase();
  }

  // Kenny feedback, Category 2026-11: the location filter pill bar now
  // sits above a tracker's chart (trackerCardHtml) rather than inside its
  // "Details are here" dropdown (detailedDataHtml) — both need the same
  // {kind, rowLocs} worked out from the tracker's own rawDataTable, so
  // it's shared here rather than computed twice.
  function rawDataTableLocationInfo(rawDataTable) {
    if (!rawDataTable) return null;
    var locColIdx = -1;
    rawDataTable.columns.forEach(function (c, i) { if (c.label.toLowerCase() === 'location') locColIdx = i; });
    if (locColIdx === -1) return null;
    var rowLocs = rawDataTable.rows.map(function (row) { return normalizeLocation(row[locColIdx]); });
    var kind = locationFilterKind(rowLocs);
    return kind ? { kind: kind, rowLocs: rowLocs } : null;
  }

  // Wires every .loc-filter on the page (same once-only pattern as
  // wireReactionBars) to show/hide whichever rows or clinic tiles sit
  // inside its enclosing .loc-filter-scope and carry a matching
  // data-loc. "yourgp" matches anything that isn't Garema, including
  // rows with no recognisable location at all.
  //
  // Raw-data-table rows are only ever touched by this filter, so their
  // visibility is set directly. .clinic-tile elements are also candidates
  // in the page's own status/search filter (wireFilters) — setting
  // .hidden on them here would fight with that, so this only records the
  // match on data-locMatch and asks the page to re-run its own filter
  // (passed in as `reapply`), which reads that attribute too.
  function wireLocationFilters(root, reapply) {
    root.querySelectorAll('.loc-filter-scope').forEach(function (scope) {
      var bar = scope.querySelector('.loc-filter');
      if (!bar || bar.dataset.wired) return;
      bar.dataset.wired = '1';
      var items = scope.querySelectorAll('tr[data-loc], .clinic-tile[data-loc]');
      var chartSlot = scope.querySelector('.trend-chart-slot');
      bar.querySelectorAll('.loc-filter-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          bar.querySelectorAll('.loc-filter-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
          var sel = btn.dataset.loc;
          var touchedShared = false;
          var visibleRows = [];
          items.forEach(function (el) {
            var loc = el.dataset.loc;
            var show = sel === 'all' || loc === sel || (sel === 'yourgp' && loc !== 'garema');
            if (el.tagName === 'TR') {
              el.hidden = !show;
              if (show) visibleRows.push(el);
            } else {
              el.dataset.locMatch = show ? '1' : '0';
              touchedShared = true;
            }
          });
          if (touchedShared && reapply) reapply();
          if (chartSlot) redrawFilteredChart(chartSlot, sel, visibleRows);
        });
      });
    });
  }

  // Kenny feedback, Category 2026-11 (live filtered chart): redraws a
  // tracker's trend chart to match the location just selected — "All"
  // always restores the exact series the report printed; any specific
  // location recomputes only the chart's last point (this report's own
  // week) from however many of the now-visible rows remain, since that's
  // the only week with real per-row location data to count. Every earlier
  // week on the chart stays exactly as printed, because there's no
  // per-location breakdown on record for them to recompute from.
  function redrawFilteredChart(slot, sel, visibleRows) {
    var meta;
    try { meta = JSON.parse(slot.dataset.chartMeta); } catch (e) { return; }
    var series = { labels: meta.labels, values: meta.values };
    var secondary = meta.secondaryName ? { name: meta.secondaryName, values: meta.secondaryValues } : null;

    if (sel !== 'all') {
      series = { labels: meta.labels, values: meta.values.slice() };
      series.values[series.values.length - 1] = visibleRows.length;
      if (secondary) {
        secondary = { name: secondary.name, values: secondary.values.slice() };
        var last = secondary.values.length - 1;
        if (meta.secondaryMode === 'overdueCount') {
          secondary.values[last] = visibleRows.filter(function (r) { return r.classList.contains('row-overdue'); }).length;
        } else if (meta.secondaryMode === 'maxAge') {
          var ages = visibleRows
            .map(function (r) { return r.dataset.age != null ? Number(r.dataset.age) : null; })
            .filter(function (a) { return a != null; });
          secondary.values[last] = ages.length ? Math.max.apply(null, ages) : 0;
        }
      }
    }

    slot.innerHTML = trendChartSVG(series, { secondary: secondary, primaryName: meta.primaryName });
  }

  // Kenny feedback, Category 2026-11 (overdue colouring): a raw-data row's
  // date columns are free-text, transcribed exactly as each source screen
  // prints them — either dd/mm/yyyy (Best Practice's claiming/billing
  // screens) or yyyy-mm-dd (the eReferral exports) — never real Date
  // values. This parses either, returning null for anything else (blank
  // cells, unrecognised formats) rather than guessing.
  function parseRowDate(str) {
    if (!str) return null;
    var s = String(str).trim();
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (m) return new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
    return null;
  }

  // Whole calendar days between two dates, computed off UTC day-number so
  // daylight-saving transitions never shift the count by an hour's worth
  // of a day.
  function daysBetween(a, b) {
    var utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    var utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((utcB - utcA) / 86400000);
  }

  // The real "Snapshot @ 10:00am on <date>" printed on a report's own
  // cover page — the correct "today" for deciding whether a row in that
  // report's own raw-data tables is overdue. Not every loaded report has
  // one on record (reports.registry.js only carries it for editions that
  // actually have a raw-data table with dated rows); returns null
  // otherwise, same as the date parser above, rather than guessing at the
  // registry's own (filename-derived, consistently a day earlier) date.
  function reportSnapshotDate(reportId) {
    var reg = REG.byNumber[reportId];
    if (!reg || !reg.snapshotIso) return null;
    var parts = reg.snapshotIso.split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  // The real end date of a report's own "Reporting on the period ..."
  // window (Kenny feedback, Category 2026-11) — a raw-data row dated
  // after this isn't really this report's data at all, it's the live
  // export bleeding into the *next* period, since the screenshot behind
  // it is always taken some days after the period closes. null for any
  // report without one on record, same as reportSnapshotDate() above.
  function reportPeriodEndDate(reportId) {
    var reg = REG.byNumber[reportId];
    if (!reg || !reg.periodEndIso) return null;
    var parts = reg.periodEndIso.split('-').map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  // Decides a raw-data row's overdue state from its tracker's own
  // overdueRule (set per tracker in the data — each source screen's own
  // "older than N days" wording, and whether N itself counts as overdue,
  // turned out to differ between Best Practice's claiming/billing screens
  // and its follow-up inbox screen, calibrated against each report's own
  // already-printed overdue counts rather than assumed). Returns null when
  // there's no rule, no snapshot date on record for this report, or the
  // row's own date column doesn't parse — never guesses a verdict. Both
  // the row's background colour and its status-column tick (Kenny
  // feedback, Category 2026-11) read this one function, so they can never
  // disagree with each other.
  // How many days old a row is, per its overdueRule's own date column —
  // shared by rowOverdueState() below and by the live-filtered chart's
  // "maxAge" mode (Kenny feedback, Category 2026-11), which needs the raw
  // age rather than just the overdue/not-overdue verdict. null for an
  // "always" rule (no date column to speak of) or anything unparseable.
  function rowAgeDays(rule, row, columns) {
    if (!rule || rule.always) return null;
    var snap = reportSnapshotDate(state.reportId);
    if (!snap) return null;
    var colIdx = -1;
    columns.forEach(function (c, i) { if (c.label === rule.dateColumn) colIdx = i; });
    if (colIdx === -1) return null;
    var rowDate = parseRowDate(row[colIdx]);
    if (!rowDate) return null;
    return daysBetween(rowDate, snap);
  }

  function rowOverdueState(rule, row, columns) {
    if (!rule) return null;
    if (rule.always) return 'overdue';
    var age = rowAgeDays(rule, row, columns);
    if (age == null) return null;
    var overdue = rule.inclusive ? age >= rule.thresholdDays : age > rule.thresholdDays;
    return overdue ? 'overdue' : 'ontrack';
  }

  function overdueClassFor(overdueState) {
    return overdueState === 'overdue' ? ' row-overdue' : overdueState === 'ontrack' ? ' row-ontrack' : '';
  }

  function overdueTickHtml(overdueState) {
    if (!overdueState) return '<td class="od-tick"></td>';
    var glyph = overdueState === 'overdue' ? '✕' : '✓';
    return '<td class="od-tick ' + overdueState + '"><span aria-label="' + (overdueState === 'overdue' ? 'Overdue' : 'Not overdue') + '">' + glyph + '</span></td>';
  }

  // Kenny feedback, Category 5: a collapsible "Details are here" dropdown
  // under a tracker, opening its real source export (`rawDataTable`) —
  // originally also repeated the weekly trend/history figures already
  // shown in the chart above, but that table was dropped per later
  // feedback since it was just restating the chart; only a tracker that
  // actually carries a `rawDataTable` gets this dropdown at all now. The
  // location filter bar that used to sit at the top of this dropdown now
  // renders in trackerCardHtml() instead (Kenny feedback, Category
  // 2026-11) — this still tags each row with data-loc so that bar, up in
  // the card's own header area, can still find and filter these rows.
  function detailedDataHtml(t) {
    var rawTable = '';
    if (t.rawDataTable) {
      var locInfo = rawDataTableLocationInfo(t.rawDataTable);
      // Kenny feedback, Category 2026-11 (status column): a leading
      // tick-only column, shown only where the tracker actually has an
      // overdueRule to check against — reads rowOverdueState() once per
      // row and feeds both this tick and the row's background colour, so
      // the two can never disagree.
      var hasOverdueRule = !!t.rawDataTable.overdueRule;

      // Kenny feedback, Category 2026-11 (tracking period): a row dated
      // after this report's own tracking period ends isn't really this
      // report's data — it's the live export bleeding into the *next*
      // period. Split those out into their own reference table below,
      // rather than counting them toward `current`, the overdue tally or
      // the location filter/chart. Only trackers whose overdueRule names a
      // real date column can be checked this way (the "always" rule — e.g.
      // Uncompleted Appointments — has no such column, so nothing is ever
      // split out for those).
      var periodEnd = reportPeriodEndDate(state.reportId);
      var periodDateColIdx = -1;
      if (t.rawDataTable.overdueRule && t.rawDataTable.overdueRule.dateColumn) {
        t.rawDataTable.columns.forEach(function (c, i) { if (c.label === t.rawDataTable.overdueRule.dateColumn) periodDateColIdx = i; });
      }
      var inRows = [], outRows = [];
      t.rawDataTable.rows.forEach(function (row, ri) {
        var d = periodDateColIdx !== -1 ? parseRowDate(row[periodDateColIdx]) : null;
        (periodEnd && d && d > periodEnd ? outRows : inRows).push(ri);
      });

      function rawRowHtml(ri, withOverdue) {
        var row = t.rawDataTable.rows[ri];
        // data-loc is left off out-of-period rows (withOverdue false) so
        // they're never touched by the location filter either — a plain,
        // always-visible reference list, same as having no tick column.
        var dataLoc = withOverdue && locInfo ? ' data-loc="' + locAttr(locInfo.rowLocs[ri]) + '"' : '';
        var overdueState = withOverdue ? rowOverdueState(t.rawDataTable.overdueRule, row, t.rawDataTable.columns) : null;
        // Kenny feedback, Category 2026-11 (live filtered chart): each
        // row's own age, so a "maxAge"-mode secondary trend line (e.g.
        // eReferrals Out's "Age of oldest eReferral") can recompute
        // itself from whichever rows are visible after filtering.
        var age = withOverdue ? rowAgeDays(t.rawDataTable.overdueRule, row, t.rawDataTable.columns) : null;
        var dataAge = age != null ? ' data-age="' + age + '"' : '';
        return '<tr class="' + overdueClassFor(overdueState).trim() + '"' + dataLoc + dataAge + '>' +
          (withOverdue && hasOverdueRule ? overdueTickHtml(overdueState) : '') +
          row.map(function (cell, i) {
            return '<td' + (t.rawDataTable.columns[i].num ? ' class="r num"' : '') + '>' + esc(cell) + '</td>';
          }).join('') + '</tr>';
      }

      rawTable =
        '<h5 class="dd-subhead">' + esc(t.rawDataTable.caption) + '</h5>' +
        '<div class="rtable-wrap"><table class="rtable rtable-dense"><thead><tr>' +
        (hasOverdueRule ? '<th class="od-tick-head"></th>' : '') +
        t.rawDataTable.columns.map(function (c) { return '<th' + (c.num ? ' class="r"' : '') + '>' + esc(c.label) + '</th>'; }).join('') +
        '</tr></thead><tbody>' +
        inRows.map(function (ri) { return rawRowHtml(ri, true); }).join('') +
        '</tbody></table></div>';

      if (outRows.length) {
        var reg = REG.byNumber[state.reportId];
        rawTable +=
          '<h5 class="dd-subhead dd-subhead-muted">Outside this report’s tracking period' +
          (reg && reg.periodLabel ? ' (' + esc(reg.periodLabel) + ')' : '') +
          ' — shown for reference, not counted in Current</h5>' +
          '<div class="rtable-wrap rtable-outperiod"><table class="rtable rtable-dense"><thead><tr>' +
          t.rawDataTable.columns.map(function (c) { return '<th' + (c.num ? ' class="r"' : '') + '>' + esc(c.label) + '</th>'; }).join('') +
          '</tr></thead><tbody>' +
          outRows.map(function (ri) { return rawRowHtml(ri, false); }).join('') +
          '</tbody></table></div>';
      }
    }

    if (!rawTable) return '';
    return (
      '<details class="detailed-data">' +
      '<summary>Details are here</summary>' +
      rawTable +
      '</details>'
    );
  }

  // Kenny feedback, Category 2026-11 (live filtered chart): wraps the
  // trend chart in a slot carrying everything wireLocationFilters needs
  // to redraw it when the location filter changes — the original,
  // unfiltered series (so "All" can always restore exactly what the
  // report actually printed) plus the secondary line's own mode, if it
  // has one. Only trackers with a location filter get this wrapper;
  // everything else renders the chart exactly as before.
  function trendChartHtml(t, locInfo) {
    var chart = trendChartSVG(t.trend, { secondary: t.trendSecondary, primaryName: t.label });
    if (!locInfo) return chart;
    var meta = {
      labels: t.trend.labels,
      values: t.trend.values,
      primaryName: t.label,
      secondaryName: t.trendSecondary ? t.trendSecondary.name : null,
      secondaryValues: t.trendSecondary ? t.trendSecondary.values : null,
      secondaryMode: t.trendSecondary ? t.trendSecondary.mode || null : null,
    };
    return '<div class="trend-chart-slot" data-chart-meta="' + esc(JSON.stringify(meta)) + '">' + chart + '</div>';
  }

  function trackerCardHtml(t) {
    // Kenny feedback, Category 2026-11: the location filter now sits
    // above the chart rather than inside the "Details are here" dropdown
    // it used to open into — the card itself becomes the .loc-filter-scope
    // (it already carries this tracker's own id, so no extra wrapper is
    // needed), and wireLocationFilters finds the real rows regardless of
    // how deep inside the collapsed dropdown they sit.
    var locInfo = t.rawDataTable ? rawDataTableLocationInfo(t.rawDataTable) : null;
    return (
      '<div class="tracker-card' + (locInfo ? ' loc-filter-scope' : '') + '" id="tr-' + t.id + '">' +
      '<div class="tr-print-head"><span class="tr-print-dot ' + (t.status || 'none') + '"></span>' +
      '<h2>' + esc(t.label) + ' = ' + esc(t.current == null ? '—' : t.current) + '</h2>' +
      (t.previous != null ? '<span class="tr-print-was">(was ' + esc(t.previous) + ')</span>' : '') +
      '</div>' +
      '<div class="tracker-head-row">' +
      '<div class="tracker-top">' + tlightHtml(t.status) +
      '<div class="tracker-head"><h4>' + esc(t.label) + '</h4>' +
      '<span class="tl-label ' + (t.status || 'none') + '">' + statusWord(t.status) + '</span></div></div>' +
      '<div class="tracker-current ' + (t.status || 'none') + '"><b>Current: ' + esc(t.current) + '</b>Target: ' + esc(t.target) + '</div>' +
      '</div>' +
      (t.description ? '<p class="tracker-desc">' + esc(t.description) + '</p>' : '') +
      (locInfo ? locationFilterBarHtml(locInfo.kind) : '') +
      (t.trend ? trendChartHtml(t, locInfo) : (t.trend === null && t.history ? '<p class="tracker-desc muted-note">Trend chart not available for this report — see the README for why.</p>' : '')) +
      '<div class="tracker-foot">' +
      (t.previous != null ? '<span class="tracker-vs">Was ' + esc(t.previous) + '</span>' : '<span></span>') +
      histStripHtml(t.history) +
      '</div>' +
      detailedDataHtml(t) +
      reactionBarHtml(t.id) +
      '</div>'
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
      root.innerHTML = '<div class="empty-state"><b>No Debt & Payment Processing data in this report.</b></div>';
      return;
    }
    var html = '<div class="report-meta"><b>' + esc(debt.asOf) + '</b></div>';
    html += filterBarHtml('debt');
    html += debt.groups
      .map(function (g) {
        var sh = sectionHead(g.title);
        return sh.openTag + '<div class="trackers">' + g.trackers.map(trackerCardHtml).join('') + '</div>' + sh.closeTag;
      })
      .join('');
    root.innerHTML = html;
    wireCollapsibles(root);
    pageSearchHandlers.debt = wireFilters(root, 'debt', '.tracker-card');
    wireLocationFilters(root, pageSearchHandlers.debt);
    loadAndRefreshReactions(root);
  }

  /* ---------- Follow-Up & Action Queues ---------- */

  function clinicFolderHtml(folder) {
    var tiles = folder.clinics
      .map(function (c) {
        return (
          '<div class="clinic-tile" data-loc="' + locAttr(normalizeLocation(c.clinic)) + '" data-search="' + esc((folder.label + ' ' + c.clinic).toLowerCase()) + '">' +
          '<div class="ct-name">' + esc(c.clinic) + '</div>' +
          '<div class="ct-val">' + esc(c.current) + '</div>' +
          '<div class="tl-label ' + (c.status || 'none') + '">' + statusWord(c.status) + '</div>' +
          histStripHtml(c.history4, '4-week history') +
          '</div>'
        );
      })
      .join('');
    // Garema isn't in this part of Abhi's source yet (Kenny confirmed,
    // Category 2026-11) — shown as its own tile so the location filter
    // has somewhere to land, with no figure rather than a guessed one.
    tiles += '<div class="clinic-tile no-data" data-loc="garema" data-search="' + esc((folder.label + ' garema').toLowerCase()) + '">' +
      '<div class="ct-name">Garema</div>' +
      '<div class="ct-val muted">No data yet</div>' +
      '</div>';
    var sh = sectionHead(folder.label, { right: '<span class="sh-note">Total = ' + esc(folder.current) + ' (was ' + esc(folder.previous) + ') · Target = ' + esc(folder.target) + '</span>' });
    return sh.openTag + '<div class="loc-filter-scope">' + locationFilterBarHtml('four') +
      '<div class="clinic-group" id="tr-' + folder.id + '">' + tiles + '</div></div>' + sh.closeTag;
  }

  // Kenny feedback, Category 6: "Crace" and "Crace4Kids" are one practice
  // in reality — the source system (YGP Apps) just hasn't been fixed to
  // stop splitting them yet. Merged for display only (summed, rounded to
  // the cent); the underlying per-report transcription is left exactly
  // as printed, in case the eventual source fix needs comparing against it.
  function mergeCraceClinics(clinics) {
    var merged = [];
    var crace = null;
    clinics.forEach(function (c) {
      if (c.clinic === 'Crace' || c.clinic === 'Crace4Kids') {
        crace = crace || { clinic: 'Crace', patients: 0, amount: 0 };
        crace.patients += c.patients;
        crace.amount = Math.round((crace.amount + c.amount) * 100) / 100;
      } else {
        merged.push(c);
      }
    });
    if (crace) merged.unshift(crace);
    return merged;
  }

  // Every loaded report up to and including upToReportId that has
  // Patient Claiming data, oldest first — stops at the first report
  // without it, so this never reaches back past when Patient Claiming
  // started being tracked at all (Report #52). Used for both the
  // "Historic patient claiming" full-history charts and the "Last 7
  // days" week-over-week comparison (Kenny feedback, Category 6) — both
  // built purely from numbers already transcribed from real reports,
  // never guessed at.
  function patientClaimingHistory(upToReportId) {
    var regs = REG.reports
      .filter(function (r) { return r.hasData && r.number <= upToReportId; })
      .sort(function (a, b) { return a.number - b.number; });
    var out = [];
    for (var i = regs.length - 1; i >= 0; i--) {
      var pc = D.followup[regs[i].number] && D.followup[regs[i].number].patientClaiming;
      if (!pc) break;
      out.unshift({ reportId: regs[i].number, dateLabel: regs[i].dateLabel, current: pc.current, currentAmount: pc.currentAmount });
    }
    return out;
  }

  function renderFollowup() {
    var root = document.getElementById('view-followup');
    var f = D.followup[state.reportId];
    var reviewsData = D.reviews[state.reportId];
    var docAudit = reviewsData && reviewsData.documentAudit;
    var html = '';

    html += filterBarHtml('fu');

    // Patient Claiming sits directly under Medicare Rejections itself —
    // nested inside the same Follow-Up Queues collapsible, between the
    // Medicare Rejections card and the rest of the queue trackers — per
    // explicit instruction on where it should flow.
    var medicareRejections = f.queueTrackers.filter(function (t) { return t.id === 'medicare-rejections'; })[0];
    var restQueueTrackers = f.queueTrackers.filter(function (t) { return t.id !== 'medicare-rejections'; });

    // Named "Action Queues" rather than repeating the page's own name
    // (now "Practice Health", Kenny feedback Category 2) for this one
    // collapsible group within it.
    var qsh = sectionHead('Action Queues');
    html += qsh.openTag;
    html += '<div class="trackers trackers-charts">' + (medicareRejections ? trackerCardHtml(medicareRejections) : '') + '</div>';

    var pc = f.patientClaiming;
    if (pc) {
      var pcHistory = patientClaimingHistory(state.reportId);
      var pcPrev = pcHistory.length > 1 ? pcHistory[pcHistory.length - 2] : null;
      var mergedClinics = mergeCraceClinics(pc.clinics);
      var histLabels = pcHistory.map(function (h) { return 'Report #' + h.reportId + ' (' + h.dateLabel + ')'; });
      var allAtRisk = function () { return 'atrisk'; };

      // Kenny feedback, Category 6: split into "Historic patient
      // claiming" (the cumulative backlog, as before) and "Last 7 days"
      // (what changed since the previous report) — two collapsibles
      // under one plain, non-collapsing heading that still identifies
      // the tracker and carries its search target/anchor.
      html += '<div class="section-head"><h2>' + esc(pc.label) + '</h2><span class="sh-note">' + esc(pc.subtitle) + '</span></div>' +
        '<div class="panel" id="tr-patient-claiming" data-search="patient claiming">';

      var histSh = sectionHead('Historic patient claiming');
      html += histSh.openTag +
        '<div class="tcards" style="margin-bottom:16px">' +
        '<div class="tcard"><div class="tcard-label">Total patients</div><div class="tcard-val"><span class="v">' + pc.current + '</span></div></div>' +
        '<div class="tcard"><div class="tcard-label">Unreceived rebates</div><div class="tcard-val"><span class="v">' + money(pc.currentAmount) + '</span></div></div>' +
        '</div>' +
        '<div class="loc-filter-scope">' + locationFilterBarHtml('four') +
        '<div class="rtable-wrap" style="max-height:none"><table class="rtable"><thead><tr><th>Practice</th><th class="r">Patients</th><th class="r">Amount</th></tr></thead><tbody>' +
        mergedClinics.map(function (c) {
          return '<tr data-loc="' + locAttr(normalizeLocation(c.clinic)) + '"><td class="strong">' + esc(c.clinic) + '</td><td class="r num">' + c.patients + '</td><td class="r num">' + money(c.amount) + '</td></tr>';
        }).join('') +
        // Garema isn't in Patient Claiming's source yet (Kenny confirmed,
        // Category 2026-11) — its own row so the filter has somewhere to
        // land, with no figure rather than a guessed one.
        '<tr data-loc="garema"><td class="strong">Garema</td><td class="r num muted">No data yet</td><td class="r num muted">No data yet</td></tr>' +
        '</tbody></table></div></div>' +
        '<p class="foot-note">Crace and Crace4Kids are combined into one "Crace" row above — the source system (YGP Apps) still splits them; a fix is being raised there separately.</p>' +
        // The backlog is inherently a problem area (every week scores
        // "At risk" — see overview.data.js), so both charts are drawn in
        // red throughout rather than only past some threshold. Stacked
        // full-width rather than side by side: this series grows by one
        // report every week, so it's already past the point (more than
        // 8 bars) where squeezing it into half a row would hide the dates.
        (pcHistory.length > 1 ?
          '<h3 class="chart-title">Total patients over time</h3>' + barChartSVG({ labels: histLabels, values: pcHistory.map(function (h) { return h.current; }) }, { barClassFor: allAtRisk, fullWidth: true }) +
          '<h3 class="chart-title" style="margin-top:18px">Total rebate amount over time</h3>' + barChartSVG({ labels: histLabels, values: pcHistory.map(function (h) { return h.currentAmount; }) }, { formatValue: moneyCompact, barClassFor: allAtRisk, fullWidth: true })
          : '') +
        (pc.note ? '<p class="foot-note">' + esc(pc.note) + '</p>' : '') +
        histSh.closeTag;

      var weekSh = sectionHead('Last 7 days (since the previous report)');
      html += weekSh.openTag;
      if (pcPrev) {
        var deltaPatients = pc.current - pcPrev.current;
        var deltaAmount = Math.round((pc.currentAmount - pcPrev.currentAmount) * 100) / 100;
        var patientsClass = deltaPatients > 0 ? 'atrisk' : deltaPatients < 0 ? 'good' : 'average';
        var amountClass = deltaAmount > 0 ? 'atrisk' : deltaAmount < 0 ? 'good' : 'average';
        var deltaLabels = pcHistory.slice(1).map(function (h) { return 'Report #' + h.reportId + ' (' + h.dateLabel + ')'; });
        var deltas = pcHistory.slice(1).map(function (h, i) { return h.current - pcHistory[i].current; });
        html +=
          '<div class="tcards" style="margin-bottom:16px">' +
          '<div class="tcard"><div class="tcard-label">New patients this week</div><div class="tcard-val"><span class="v ' + patientsClass + '">' + signedNum(deltaPatients) + '</span></div></div>' +
          '<div class="tcard"><div class="tcard-label">Change in unreceived rebates</div><div class="tcard-val"><span class="v ' + amountClass + '">' + moneySigned(deltaAmount) + '</span></div></div>' +
          '</div>' +
          '<h3 class="chart-title">Weekly change in patients awaiting rebate</h3>' +
          barChartSVG({ labels: deltaLabels, values: deltas.map(Math.abs) }, {
            formatValue: function (v, i) { return signedNum(deltas[i]); },
            barClassFor: function (v, i) { return deltas[i] > 0 ? 'atrisk' : deltas[i] < 0 ? 'good' : 'average'; },
            fullWidth: true,
          });
      } else {
        html += '<p class="tracker-desc">No comparison available yet — this is the first report Patient Claiming was tracked in.</p>';
      }
      html += weekSh.closeTag;

      html += '</div>';
    } else {
      html += '<div class="section-head"><h2>Patient Claiming</h2></div>' +
        '<div class="legacy-card">No Patient Claiming data in this report.</div>';
    }

    html += '<div class="trackers trackers-charts">' + pairedTrackerCardsHtml(restQueueTrackers) + '</div>';
    html += qsh.closeTag;

    html += f.perClinicFolders.map(clinicFolderHtml).join('');

    var atsh = sectionHead('At a Glance');
    html += atsh.openTag + '<div class="panel" id="tr-at-a-glance">';
    html += f.atAGlance
      .filter(function (i) { return !i.olderReportOnly; })
      .map(function (i) {
        return (
          '<div class="brow" data-search="' + esc(i.label.toLowerCase()) + '"><div class="bl"><span class="tl-dot ' + (i.status || 'none') + '" style="margin-right:8px"></span>' + esc(i.label) + '</div>' +
          '<div></div><div class="bv">' + i.value + '</div></div>'
        );
      })
      .join('');
    if (docAudit) {
      html += '<h3 class="chart-title" style="margin-top:22px">Document Audit</h3>' +
        '<p class="tracker-desc">Imported document volume, per report.</p>' +
        barChartSVG(docAudit);
    }
    html += '</div>' + atsh.closeTag;

    var hsh = sectionHead('HotDoc NUAs');
    html += hsh.openTag + '<div class="trackers trackers-charts">';
    html += f.hotdocNuas
      .filter(function (t) { return !t.olderReportOnly; })
      .map(trackerCardHtml)
      .join('<div class="tr-divider"></div>');
    html += '</div>' + hsh.closeTag;

    root.innerHTML = html;
    wireCollapsibles(root);
    pageSearchHandlers.followup = wireFilters(root, 'fu', '.tracker-card, .clinic-tile, .brow, #tr-patient-claiming');
    wireLocationFilters(root, pageSearchHandlers.followup);
    loadAndRefreshReactions(root);
  }

  // Shared status filter bar, reused by any page with a set of
  // status-carrying cards (Follow-Up & Action Queues, Debt & Payment).
  // Text search itself now lives in the sticky topbar search (Kenny
  // feedback, Category 4) rather than a per-page box — this bar only
  // ever handles the Good/Average/At-risk dropdown, and combines with
  // whatever the topbar search currently holds.
  function filterBarHtml(prefix) {
    return '<div class="filters" id="' + prefix + '-filters">' +
      '<div class="fgrp"><span class="flbl">Status</span><div class="selwrap"><select id="' + prefix + '-status">' +
      '<option value="all">All</option><option value="good">Good</option><option value="average">Average</option><option value="atrisk">At risk</option>' +
      '</select></div></div>' +
      '<div class="fgrp act"><span class="flbl">&nbsp;</span><button class="btn" id="' + prefix + '-reset" type="button">Clear</button></div>' +
      '</div>' +
      '<p class="result-meta filters-empty" id="' + prefix + '-result-meta" hidden>No trackers match these filters.</p>';
  }

  // Returns the apply() function so the caller can register it against
  // this page's id in pageSearchHandlers — re-run whenever the global
  // search query changes while this page is showing.
  function wireFilters(root, prefix, candidateSelector) {
    var status = root.querySelector('#' + prefix + '-status');
    var reset = root.querySelector('#' + prefix + '-reset');
    var resultMeta = root.querySelector('#' + prefix + '-result-meta');

    // Every filterable unit on the page: tracker cards (status + label
    // text), and on Follow-Up also clinic tiles, brow rows and the
    // Patient Claiming panel. We match on a data-search string where
    // present, and fall back to the card's own visible text otherwise.
    var candidates = Array.prototype.slice.call(root.querySelectorAll(candidateSelector));

    function apply() {
      var q = state.globalSearch;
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
        // Combines with a sibling .loc-filter pill (Kenny feedback,
        // Category 2026-11) where one is present on this element —
        // data-locMatch is left unset on anything the location filter
        // doesn't touch, which always passes.
        var matchesLoc = el.dataset.locMatch === undefined || el.dataset.locMatch === '1';
        var show = matchesText && matchesStatus && matchesLoc;
        el.hidden = !show;
        if (show) visibleCount++;
      });
      resultMeta.hidden = visibleCount !== 0;
    }

    status.addEventListener('change', apply);
    reset.addEventListener('click', function () {
      status.value = 'all';
      apply();
    });
    apply();
    return apply;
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

  // Shared between the Reviews & Trends detail page and Overview (Kenny
  // feedback, Category 3: reviews lead Overview, scores and trend only —
  // no review text) so both read from exactly one markup definition.
  function clinicReviewCardHtml(c) {
    return (
      '<div class="clinic-review-card" data-search="' + esc(c.name.toLowerCase()) + '"><h3>' + esc(c.name) + '</h3><div class="cr-addr">' + esc(c.address) + '</div>' +
      '<div class="cr-rolling"><div class="cr-rolling-badge">Average from our last 20 reviews <b>' + c.rolling20Avg + '</b></div>' +
      '<span class="cr-trend-arrow ' + c.trend + '" data-tip="Rolling average vs. the previous 20 reviews: ' + esc(trendWord(c.trend)) + '">' +
      '<span class="cr-arrow-glyph">' + { increased: '▲', decreased: '▼', unchanged: '↔' }[c.trend] + '</span>' +
      '<span class="cr-arrow-word">' + esc(trendWord(c.trend)) + '</span></span></div>' +
      '<div class="cr-rating"><span class="num">' + c.rating + '</span>' + stars(c.rating) + '<span class="cr-count">' + c.reviewCount.toLocaleString() + ' reviews</span></div>' +
      '</div>'
    );
  }

  function reviewCardHtml(rv) {
    var search = (rv.author + ' ' + (rv.text || '')).toLowerCase();
    return (
      '<div class="review-card" data-search="' + esc(search) + '"><div class="rc-top"><div class="review-avatar">' + esc(rv.author[0]) + '</div>' +
      '<div><div class="rc-name">' + esc(rv.author) + (rv.isNew ? ' <span class="rc-new">New</span>' : '') + '</div>' +
      '<div class="rc-meta">' + esc(rv.reviewerMeta) + '</div></div></div>' +
      stars(rv.rating) + ' <span class="rc-when">' + esc(rv.when) + '</span>' +
      (rv.text ? '<p class="rc-text">' + esc(rv.text) + '</p>' : '') +
      (rv.ownerReply ? '<p class="rc-reply"><b>YourGP (owner):</b> ' + esc(rv.ownerReply) + '</p>' : '') +
      '</div>'
    );
  }

  // A clinic's own card name ("YourGP@Crace", "Garema Place Surgery") ->
  // the short site key a weekReviews row tags itself with ("Crace",
  // "Garema") — only used to group the weekly feed under each site's own
  // heading, kept separate from normalizeLocation() since clinic names
  // carry the "YourGP@" prefix that raw-data Location columns never do.
  function clinicSiteKey(name) {
    if (name.indexOf('YourGP@') === 0) return name.slice(7);
    if (name === 'Garema Place Surgery') return 'Garema';
    return name;
  }

  function renderReviews() {
    var root = document.getElementById('view-reviews');
    var r = D.reviews[state.reportId];

    var clinics = r.clinics.map(clinicReviewCardHtml).join('');

    // Kenny feedback: reviews must stay grouped under their own site, never
    // mixed together — only reports whose weekReviews rows actually carry
    // a `site` tag get this grouped layout; older reports without one fall
    // back to the single flat feed exactly as before.
    var hasSites = r.weekReviews.some(function (rv) { return !!rv.site; });
    var feed;
    if (hasSites) {
      var order = r.clinics.map(function (c) { return clinicSiteKey(c.name); });
      var bySite = {};
      r.weekReviews.forEach(function (rv) {
        var key = rv.site || 'Other';
        (bySite[key] = bySite[key] || []).push(rv);
      });
      order.forEach(function (key) { if (!bySite[key]) delete bySite[key]; });
      var siteKeys = order.filter(function (key) { return bySite[key]; });
      Object.keys(bySite).forEach(function (key) { if (siteKeys.indexOf(key) === -1) siteKeys.push(key); });
      feed = siteKeys
        .map(function (key) {
          return (
            '<h3 class="review-site-head">' + esc(key) + ' <span class="review-site-count">' + bySite[key].length + (bySite[key].length === 1 ? ' review' : ' reviews') + '</span></h3>' +
            '<div class="review-feed">' + bySite[key].map(reviewCardHtml).join('') + '</div>'
          );
        })
        .join('');
    } else {
      feed = '<div class="review-feed">' + r.weekReviews.map(reviewCardHtml).join('') + '</div>';
    }

    root.innerHTML =
      '<div class="section-head"><h2>Google Reviews</h2></div>' +
      '<div class="review-clinics">' + clinics + '</div>' +
      '<div class="section-head"><h2>Reviews Over the Week</h2></div>' +
      feed;
    wireCollapsibles(root);

    // Kenny feedback, Category 4: sticky topbar search — by clinic name
    // on the score cards, by reviewer/review text on the feed below.
    var searchCandidates = Array.prototype.slice.call(root.querySelectorAll('.clinic-review-card, .review-card'));
    var feedGroups = Array.prototype.slice.call(root.querySelectorAll('.review-feed'));
    function applySearch() {
      var q = state.globalSearch;
      searchCandidates.forEach(function (el) {
        var text = (el.dataset.search || el.textContent || '').toLowerCase();
        el.hidden = !!q && text.indexOf(q) === -1;
      });
      // Grouped-by-site layout: hide a site's heading along with its grid
      // once every card inside it is filtered out, so search doesn't leave
      // a dangling "Crace (10)" heading over an empty grid.
      feedGroups.forEach(function (grid) {
        var anyVisible = Array.prototype.slice.call(grid.querySelectorAll('.review-card')).some(function (c) { return !c.hidden; });
        grid.hidden = !anyVisible;
        var heading = grid.previousElementSibling;
        if (heading && heading.classList.contains('review-site-head')) heading.hidden = !anyVisible;
      });
    }
    applySearch();
    pageSearchHandlers.reviews = applySearch;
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
      '<div class="report-meta"><b>' + esc(s.asOf) + '</b></div>' +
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

    var cards = Array.prototype.slice.call(root.querySelectorAll('.person-card'));
    function apply() {
      var q = state.globalSearch;
      cards.forEach(function (el) { el.hidden = !!q && el.dataset.search.indexOf(q) === -1; });
    }
    apply();
    pageSearchHandlers.staff = apply;
  }

  /* ---------- settings: per-tracker threshold editor (Phase 3) ----------
     Reads/writes js/data/thresholds.data.js's Supabase-backed table.
     Every metric with a traffic light on Overview gets a row here — the
     13 Debt & Payment trackers (whose source report only ever prints an
     already-bucketed phrase, so they get a phrase->status mapping) and
     the 7 Follow-Up "main" trackers (whose source report prints a real
     count, so they get a numeric good/average boundary). Thresholds here
     are entirely additive: until a row is saved for a tracker, nothing
     about how that tracker's status is computed changes anywhere else in
     the app. */
  var SETTINGS_METRICS = [
    { section: 'Practice Health', metrics: [
      { id: 'medicare-rejections', label: 'Medicare Rejections', defaultType: 'numeric' },
      { id: 'uncompleted-appointments', label: 'Uncompleted Appointments', defaultType: 'numeric' },
      { id: 'held-billings', label: 'Held Billings', defaultType: 'numeric' },
      { id: 'reception-to-advise', label: 'Reception to Advise', defaultType: 'numeric' },
      { id: 'unallocated-reports', label: 'Unallocated Reports', defaultType: 'numeric' },
      { id: 'ereferrals-out', label: 'eReferrals Out', defaultType: 'numeric' },
      { id: 'faxes-out-folder', label: 'Faxes Out Folder', defaultType: 'numeric' },
    ] },
    { section: 'Debt & Payment Processing', metrics: [
      { id: 'debt-90-trend', label: '90+ Day Debt Trend', defaultType: 'enum' },
      { id: 'debt-90-cleanup', label: '90+ Day Pending Practice Team Cleanup', defaultType: 'enum' },
      { id: 'debt-90-actioned', label: '90+ Day Invoices Actioned with last follow up not more than 1 month', defaultType: 'enum' },
      { id: 'remittance-attend-to-time', label: 'All Remittance Attend-To Time', defaultType: 'enum' },
      { id: 'pending-investigation-remittances', label: 'Pending Investigation Remittances', defaultType: 'enum' },
      { id: 'payment-sources-actioned', label: 'All Payment sources actioned (Cloop, GP Xero, Tyro Health)', defaultType: 'enum' },
      { id: 'upstream-errors-rework', label: 'Upstream Errors – Rework Items', defaultType: 'enum' },
      { id: 'doctor-payments-on-schedule', label: 'Doctor Payments Disbursed on Schedule with No Critical Issues', defaultType: 'enum' },
      { id: 'payment-errors-discovered', label: 'Payment Errors Discovered', defaultType: 'enum' },
      { id: 'critical-payment-errors', label: 'Critical Payment Errors', defaultType: 'enum' },
      { id: 'open-cases-outstanding', label: 'Open Cases Outstanding', defaultType: 'enum' },
      { id: 'average-age-open-cases', label: 'Median Age of Open Cases', defaultType: 'enum' },
      { id: 'backlog-trend', label: 'Backlog Trend', defaultType: 'enum' },
    ] },
  ];

  // Which SETTINGS_METRICS group's tab is showing — persists across
  // re-renders (e.g. after a save) so the editor doesn't jump back to the
  // first tab underneath the user.
  var settingsActiveTab = 0;

  // A small (i) badge that uses the app's existing chart-tip mechanism —
  // any [data-tip] element gets a hover/focus tooltip for free via
  // initTooltip()'s delegated listener, so this needs no new JS wiring.
  function infoIcon(text) {
    return '<span class="info-ic" tabindex="0" data-tip="' + esc(text) + '">i</span>';
  }

  var SETTINGS_TYPE_INFO = 'Numeric threshold: the color is computed from a real number this tracker reports each week. Phrase mapping: the color is set by matching the exact wording this week’s report prints (e.g. "Critical", "Reduced").';
  var SETTINGS_DIRECTION_INFO = 'Lower is better: smaller numbers are Good, and going over the line means At risk. Higher is better: bigger numbers are Good, and falling under the line means At risk.';
  var SETTINGS_GOOD_INFO = 'The cutoff where this metric counts as Good.';
  var SETTINGS_AVERAGE_INFO = 'The cutoff where this metric counts as Average. Anything past this point (further from Good) counts as At risk.';
  var SETTINGS_PHRASE_INFO = 'Type the exact wording this tracker’s report prints (e.g. "Increased", "Critical") and choose which color it should mean.';

  function settingsNumericBodyHtml(cfg) {
    var dir = (cfg && cfg.direction) || 'lower-better';
    return (
      '<div class="st-numeric">' +
      '<label><span class="st-label-row">Direction' + infoIcon(SETTINGS_DIRECTION_INFO) + '</span><span class="selwrap"><select class="st-direction">' +
      '<option value="lower-better"' + (dir === 'lower-better' ? ' selected' : '') + '>Lower is better (At risk above the line)</option>' +
      '<option value="higher-better"' + (dir === 'higher-better' ? ' selected' : '') + '>Higher is better (At risk below the line)</option>' +
      '</select></span></label>' +
      '<label><span class="st-label-row">Good threshold' + infoIcon(SETTINGS_GOOD_INFO) + '</span><input type="number" step="any" class="st-good" value="' + (cfg && cfg.good_bound != null ? esc(cfg.good_bound) : '') + '"></label>' +
      '<label><span class="st-label-row">Average threshold' + infoIcon(SETTINGS_AVERAGE_INFO) + '</span><input type="number" step="any" class="st-average" value="' + (cfg && cfg.average_bound != null ? esc(cfg.average_bound) : '') + '"></label>' +
      '</div>'
    );
  }

  function settingsEnumRowHtml(phrase, status) {
    return (
      '<div class="st-enum-row">' +
      '<input type="text" class="st-enum-phrase" placeholder="e.g. Increased" value="' + esc(phrase || '') + '">' +
      '<span class="selwrap"><select class="st-enum-status">' +
      ['good', 'average', 'atrisk'].map(function (s) {
        return '<option value="' + s + '"' + (status === s ? ' selected' : '') + '>' + statusWord(s) + '</option>';
      }).join('') +
      '</select></span>' +
      '<button type="button" class="st-enum-remove" aria-label="Remove">✕</button>' +
      '</div>'
    );
  }

  function settingsEnumBodyHtml(cfg) {
    var map = (cfg && cfg.enum_map) || {};
    var keys = Object.keys(map);
    var rows = keys.length
      ? keys.map(function (k) { return settingsEnumRowHtml(k, map[k]); }).join('')
      : settingsEnumRowHtml('', 'atrisk');
    return (
      '<div class="st-enum">' +
      '<span class="st-label-row">Phrases' + infoIcon(SETTINGS_PHRASE_INFO) + '</span>' +
      '<div class="st-enum-rows">' + rows + '</div>' +
      '<button type="button" class="st-enum-add btn">+ Add phrase</button>' +
      '</div>'
    );
  }

  function settingsRowBodyHtml(type, cfg) {
    return type === 'numeric' ? settingsNumericBodyHtml(cfg) : settingsEnumBodyHtml(cfg);
  }

  function settingsRowHtml(metric) {
    var cfg = D.thresholds[metric.id];
    var type = (cfg && cfg.metric_type) || metric.defaultType;
    var isConfigured = !!(cfg && cfg.updated_at);
    var savedNote = isConfigured
      ? '<span class="st-saved">Last saved ' + esc(new Date(cfg.updated_at).toLocaleString()) + '</span>'
      : '<span class="st-saved"></span>';
    var unconfiguredNote = isConfigured
      ? ''
      : '<p class="st-unconfigured">Not configured yet — using this report’s own status</p>';
    return (
      '<div class="settings-row" data-tracker="' + esc(metric.id) + '" data-label="' + esc(metric.label) + '">' +
      '<div class="settings-row-head">' +
      '<h4>' + esc(metric.label) + '</h4>' +
      '<div class="st-head-right">' + infoIcon(SETTINGS_TYPE_INFO) + '<span class="selwrap"><select class="st-type">' +
      '<option value="numeric"' + (type === 'numeric' ? ' selected' : '') + '>Numeric threshold</option>' +
      '<option value="enum"' + (type === 'enum' ? ' selected' : '') + '>Phrase mapping</option>' +
      '</select></span></div>' +
      '</div>' +
      unconfiguredNote +
      '<div class="settings-row-body">' + settingsRowBodyHtml(type, cfg) + '</div>' +
      '<div class="settings-row-foot">' +
      savedNote +
      '<button type="button" class="btn btn-primary st-save">Save</button>' +
      '</div>' +
      '</div>'
    );
  }

  function settingsTabsHtml() {
    return '<div class="settings-tabs" role="tablist">' +
      SETTINGS_METRICS.map(function (group, i) {
        return '<button type="button" class="settings-tab' + (i === settingsActiveTab ? ' active' : '') + '" data-tab="' + i + '" role="tab" aria-selected="' + (i === settingsActiveTab ? 'true' : 'false') + '">' + esc(group.section) + '</button>';
      }).join('') +
      '</div>';
  }

  function settingsEditorHtml() {
    return settingsTabsHtml() + SETTINGS_METRICS.map(function (group, i) {
      return (
        '<div class="settings-section' + (i === settingsActiveTab ? '' : ' hidden-tab') + '" data-tab-panel="' + i + '">' +
        '<div class="settings-rows">' + group.metrics.map(settingsRowHtml).join('') + '</div></div>'
      );
    }).join('');
  }

  function wireSettingsTabs(root) {
    root.querySelectorAll('.settings-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        settingsActiveTab = Number(btn.dataset.tab);
        root.querySelectorAll('.settings-tab').forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('active', active);
          b.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        root.querySelectorAll('[data-tab-panel]').forEach(function (panel) {
          panel.classList.toggle('hidden-tab', panel.dataset.tabPanel !== String(settingsActiveTab));
        });
      });
    });
  }

  function wireSettingsRow(row) {
    var trackerId = row.dataset.tracker;
    var label = row.dataset.label;
    var typeSelect = row.querySelector('.st-type');
    var body = row.querySelector('.settings-row-body');
    var saveBtn = row.querySelector('.st-save');

    typeSelect.addEventListener('change', function () {
      body.innerHTML = settingsRowBodyHtml(typeSelect.value, null);
      wireEnumButtons();
    });

    function wireEnumButtons() {
      var addBtn = row.querySelector('.st-enum-add');
      if (!addBtn) return;
      addBtn.addEventListener('click', function () {
        row.querySelector('.st-enum-rows').insertAdjacentHTML('beforeend', settingsEnumRowHtml('', 'atrisk'));
        wireRemoveButtons();
      });
      wireRemoveButtons();
    }
    function wireRemoveButtons() {
      row.querySelectorAll('.st-enum-remove').forEach(function (btn) {
        btn.onclick = function () { btn.closest('.st-enum-row').remove(); };
      });
    }
    wireEnumButtons();

    saveBtn.addEventListener('click', function () {
      var type = typeSelect.value;
      var payload = { label: label, metric_type: type };
      if (type === 'numeric') {
        payload.direction = row.querySelector('.st-direction').value;
        payload.good_bound = row.querySelector('.st-good').value;
        payload.average_bound = row.querySelector('.st-average').value;
      } else {
        var map = {};
        row.querySelectorAll('.st-enum-row').forEach(function (r) {
          var phrase = r.querySelector('.st-enum-phrase').value.trim();
          if (phrase) map[phrase] = r.querySelector('.st-enum-status').value;
        });
        payload.enum_map = map;
      }
      saveBtn.disabled = true;
      saveBtn.textContent = 'Saving…';
      D.thresholdsApi.saveThreshold(trackerId, payload).then(function () {
        renderSettings();
      }).catch(function (err) {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save';
        var note = row.querySelector('.st-saved');
        note.className = 'st-saved st-error';
        note.textContent = err.message || 'Save failed — try again.';
      });
    });
  }

  function renderSettings() {
    var root = document.getElementById('view-settings');
    if (!D.thresholdsLoaded) {
      root.innerHTML = '<div class="report-meta"><b>Tracker thresholds</b><span>Loading…</span></div>';
      D.thresholdsApi.loadThresholds().then(renderSettingsBody);
      return;
    }
    renderSettingsBody();
  }

  function renderSettingsBody() {
    var root = document.getElementById('view-settings');
    var loggedIn = D.thresholdsApi.isLoggedIn();
    var email = D.thresholdsApi.currentUserEmail();

    var authHtml = loggedIn
      ? '<div class="settings-auth signed-in"><span>Signed in as <b>' + esc(email) + '</b></span>' +
        '<button type="button" class="btn" id="settings-signout">Sign out</button></div>'
      : '<form class="settings-auth" id="settings-login-form">' +
        '<input type="email" id="settings-email" placeholder="you@ygp.au" autocomplete="username" required>' +
        '<input type="password" id="settings-password" placeholder="Password" autocomplete="current-password" required>' +
        '<button type="submit" class="btn btn-primary">Sign in</button>' +
        '<div class="settings-error" id="settings-login-error" hidden></div>' +
        '</form>';

    root.innerHTML =
      '<div class="report-meta settings-meta"><div><b>Tracker thresholds</b>' +
      '<span>Set where each metric’s Good / Average / At-risk line sits. Viewing is open to everyone; saving changes needs a practice-manager login.</span></div>' +
      '<button type="button" class="btn" id="settings-refresh">Refresh</button></div>' +
      authHtml +
      (loggedIn
        ? '<div class="settings-editor">' + settingsEditorHtml() + '</div>'
        : '<div class="settings-locked">Sign in above to edit thresholds. Current values (read-only):' +
          '<div class="settings-editor settings-readonly">' + settingsEditorHtml() + '</div></div>');

    wireSettingsTabs(root);

    // Kenny feedback, Category 4: sticky topbar search — by metric name,
    // within whichever tab is currently open.
    var searchCandidates = Array.prototype.slice.call(root.querySelectorAll('.settings-row'));
    function applySearch() {
      var q = state.globalSearch;
      searchCandidates.forEach(function (el) {
        var text = (el.dataset.label || el.textContent || '').toLowerCase();
        el.hidden = !!q && text.indexOf(q) === -1;
      });
    }
    applySearch();
    pageSearchHandlers.settings = applySearch;

    if (loggedIn) {
      root.querySelectorAll('.settings-row').forEach(wireSettingsRow);
    } else {
      // Read-only view: disable every input/button, nothing here can save.
      root.querySelectorAll('.settings-readonly input, .settings-readonly select, .settings-readonly button').forEach(function (el) {
        el.disabled = true;
      });

      var form = root.querySelector('#settings-login-form');
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var email2 = form.querySelector('#settings-email').value.trim();
        var password = form.querySelector('#settings-password').value;
        var errorEl = form.querySelector('#settings-login-error');
        var btn = form.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Signing in…';
        errorEl.hidden = true;
        D.thresholdsApi.signIn(email2, password).then(function () {
          renderSettings();
        }).catch(function (err) {
          btn.disabled = false;
          btn.textContent = 'Sign in';
          errorEl.textContent = err.message || 'Sign-in failed.';
          errorEl.hidden = false;
        });
      });
    }

    var signOutBtn = root.querySelector('#settings-signout');
    if (signOutBtn) signOutBtn.addEventListener('click', function () { D.thresholdsApi.signOut(); renderSettings(); });

    root.querySelector('#settings-refresh').addEventListener('click', function (e) {
      e.target.disabled = true;
      e.target.textContent = 'Refreshing…';
      D.thresholdsApi.loadThresholds().then(renderSettingsBody);
    });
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
      '<h1 class="chapter-title">Practice Health</h1>' +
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
        '<div><h1>' + esc(PAGE_TITLES[p]) + '</h1>' +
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
      '<h1 class="pc-title">Dashy Weekly</h1>' +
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
      PAGES.map(function (p, i) { return '<li><span>' + String(i + 1).padStart(2, '0') + '</span>' + esc(PAGE_TITLES[p]) + '</li>'; }).join('') +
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
      '<h1 class="pc-title">Dashy Weekly</h1>' +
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
        ? '<div class="ps-grid-title">Practice Health</div><div class="ps-grid">' +
          followupCards.map(metricCardHtml).join('') + '</div>'
        : '') +
      (debtCards.length
        ? '<div class="ps-grid-title">Debt &amp; Payment Processing</div><div class="ps-grid">' +
          debtCards.map(metricCardHtml).join('') + '</div>'
        : '');

    // The URL is printed as plain text too, not just as the link's href —
    // "Microsoft Print to PDF" and similar printer-driver export paths
    // flatten the page like a physical printer would and drop hyperlink
    // annotations entirely, so the only way the address survives those
    // paths is if it's actually visible on the page.
    document.getElementById('print-short-page3').innerHTML =
      '<p>For more information, visit <a class="ps-dashboard-link" href="' + esc(DASHBOARD_URL) + '">Dashy Weekly</a></p>' +
      '<p class="ps-dashboard-url">' + esc(DASHBOARD_URL) + '</p>';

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
    settings: renderSettings,
  };
  // Just the display title now — the on-screen subtitle these used to
  // pair with was removed (Kenny feedback, Category 1: the left menu
  // already covers it), leaving only PAGE_TITLES[p] itself still read,
  // for the print chapter headings and the export cover page's contents
  // list.
  var PAGE_TITLES = {
    overview: 'Overview',
    debt: 'Debt & Payment Processing',
    followup: 'Practice Health',
    reviews: 'Reviews & Trends',
    staff: 'SLIDE Dashboard',
    settings: 'Settings',
  };

  function navigate(pageId, anchorId) {
    if (PAGES.indexOf(pageId) === -1 && UTILITY_PAGES.indexOf(pageId) === -1) pageId = 'overview';
    state.page = pageId;

    document.querySelectorAll('.view').forEach(function (v) { v.classList.remove('active'); });
    document.getElementById('view-' + pageId).classList.add('active');

    document.querySelectorAll('.nav-item').forEach(function (b) {
      var on = b.dataset.page === pageId;
      b.classList.toggle('on', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });

    if (rendered[pageId] !== state.reportId) {
      RENDERERS[pageId]();
      rendered[pageId] = state.reportId;
    } else {
      // Already rendered for this report (cached) — still re-apply the
      // sticky topbar search in case its query changed while another
      // page was showing.
      applyGlobalSearch();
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

  // Kenny feedback, Category 4: one sticky search bar in the topbar,
  // present on every page — replaces the per-page search boxes that
  // used to live on Debt, Practice Health and SLIDE Dashboard.
  function wireGlobalSearch() {
    var input = document.getElementById('global-search');
    var clearBtn = document.getElementById('global-search-clear');
    if (!input) return;

    function setQuery(value) {
      state.globalSearch = value.trim().toLowerCase();
      clearBtn.hidden = !value;
      applyGlobalSearch();
    }

    input.addEventListener('input', debounce(function () { setQuery(input.value); }, 120));
    clearBtn.addEventListener('click', function () {
      input.value = '';
      setQuery('');
      input.focus();
    });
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
    wireGlobalSearch();
    initTooltip();
    renderPickerButton();
    navigate(currentPageFromHash());
  }

  document.addEventListener('DOMContentLoaded', init);
})();
