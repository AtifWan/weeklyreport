/*
  Weekly Report — app logic.
  One data source (APPOINTMENTS, a stand-in for a real weekly export from the
  practice management system) drives every number on the page: the stat
  cards, the two bar panels, the attendance split and the table. Swap
  APPOINTMENTS for a fetch() against your real export and everything above
  it recalculates the same way.
*/
(() => {
  'use strict';

  /* ---------- date helpers ---------- */

  const DAY_MS = 24 * 60 * 60 * 1000;
  const WEEKDAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function startOfWeek(date) {
    const d = new Date(date);
    const isoDay = (d.getDay() + 6) % 7; // Monday = 0
    d.setDate(d.getDate() - isoDay);
    d.setHours(0, 0, 0, 0);
    return d;
  }

  function addDays(date, n) {
    const d = new Date(date);
    d.setDate(d.getDate() + n);
    return d;
  }

  function fmtDay(date) {
    return `${date.getDate()} ${MONTH_SHORT[date.getMonth()]}`;
  }

  function fmtRange(start, end) {
    if (start.getMonth() === end.getMonth()) {
      return `${start.getDate()}–${end.getDate()} ${MONTH_SHORT[start.getMonth()]} ${end.getFullYear()}`;
    }
    return `${fmtDay(start)} – ${fmtDay(end)} ${end.getFullYear()}`;
  }

  function isoDate(date) {
    const d = new Date(date);
    const off = d.getTimezoneOffset();
    return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
  }

  function money(n) {
    return n.toLocaleString('en-AU', { style: 'currency', currency: 'AUD' });
  }

  const today = new Date();
  const thisWeekStart = startOfWeek(today);
  const thisWeekEnd = addDays(thisWeekStart, 6);
  const lastWeekStart = addDays(thisWeekStart, -7);
  const lastWeekEnd = addDays(thisWeekStart, -1);

  /* ---------- sample data ----------
     Stand-in for a weekly export. dayOffset 0=Mon .. 5=Sat (the practice is
     closed Sunday). fee is null for a visit nothing was billed for. */
  const APPOINTMENTS = [
    { dayOffset: 0, time: '09:00', patient: 'Jane Cooper', isNew: false, provider: 'Dr Nguyen', location: 'Crace', status: 'Completed', fee: 42.35 },
    { dayOffset: 0, time: '09:40', patient: 'Wade Warren', isNew: false, provider: 'Dr Patel', location: 'Denman', status: 'Completed', fee: 82.90 },
    { dayOffset: 0, time: '10:20', patient: 'Esther Howard', isNew: false, provider: 'Dr Nguyen', location: 'Crace', status: 'No-show', fee: null },
    { dayOffset: 0, time: '11:00', patient: 'Cameron Williamson', isNew: false, provider: "Dr O'Connor", location: 'Lyneham', status: 'Completed', fee: 116.60 },
    { dayOffset: 0, time: '14:30', patient: 'Brooklyn Simmons', isNew: true, provider: 'Dr Nguyen', location: 'Crace', status: 'Completed', fee: 42.35 },

    { dayOffset: 1, time: '09:20', patient: 'Leslie Alexander', isNew: false, provider: 'Dr Patel', location: 'Denman', status: 'Completed', fee: 42.35 },
    { dayOffset: 1, time: '10:00', patient: 'Jenny Wilson', isNew: false, provider: "Dr O'Connor", location: 'Lyneham', status: 'Cancelled', fee: null },
    { dayOffset: 1, time: '11:40', patient: 'Guy Hawkins', isNew: false, provider: 'Dr Nguyen', location: 'Crace', status: 'Completed', fee: 82.90 },
    { dayOffset: 1, time: '15:10', patient: 'Kathryn Murphy', isNew: true, provider: 'Dr Patel', location: 'Denman', status: 'Completed', fee: 42.35 },

    { dayOffset: 2, time: '09:00', patient: 'Courtney Henry', isNew: false, provider: 'Dr Nguyen', location: 'Crace', status: 'Completed', fee: 42.35 },
    { dayOffset: 2, time: '09:40', patient: 'Robert Fox', isNew: false, provider: "Dr O'Connor", location: 'Lyneham', status: 'Completed', fee: 116.60 },
    { dayOffset: 2, time: '10:40', patient: 'Darlene Robertson', isNew: false, provider: 'Dr Patel', location: 'Denman', status: 'Completed', fee: 42.35 },
    { dayOffset: 2, time: '13:00', patient: 'Albert Flores', isNew: false, provider: 'Dr Nguyen', location: 'Crace', status: 'No-show', fee: null },
    { dayOffset: 2, time: '15:40', patient: 'Savannah Nguyen', isNew: true, provider: "Dr O'Connor", location: 'Lyneham', status: 'Completed', fee: 82.90 },

    { dayOffset: 3, time: '09:10', patient: 'Eleanor Pena', isNew: false, provider: 'Dr Patel', location: 'Denman', status: 'Completed', fee: 42.35 },
    { dayOffset: 3, time: '10:30', patient: 'Ronald Richards', isNew: false, provider: 'Dr Nguyen', location: 'Crace', status: 'Completed', fee: 42.35 },
    { dayOffset: 3, time: '12:00', patient: 'Theresa Webb', isNew: false, provider: "Dr O'Connor", location: 'Lyneham', status: 'Cancelled', fee: null },
    { dayOffset: 3, time: '14:00', patient: 'Marvin McKinney', isNew: false, provider: 'Dr Patel', location: 'Denman', status: 'Completed', fee: 82.90 },

    { dayOffset: 4, time: '09:00', patient: 'Annette Black', isNew: false, provider: 'Dr Nguyen', location: 'Crace', status: 'Completed', fee: 42.35 },
    { dayOffset: 4, time: '10:20', patient: 'Dianne Russell', isNew: false, provider: "Dr O'Connor", location: 'Lyneham', status: 'Completed', fee: 116.60 },
    { dayOffset: 4, time: '11:50', patient: 'Bessie Cooper', isNew: false, provider: 'Dr Patel', location: 'Denman', status: 'Completed', fee: 42.35 },
    { dayOffset: 4, time: '15:20', patient: 'Arlene McCoy', isNew: false, provider: 'Dr Nguyen', location: 'Crace', status: 'Completed', fee: 42.35 },

    { dayOffset: 5, time: '09:00', patient: 'Floyd Miles', isNew: false, provider: 'Dr Patel', location: 'Crace', status: 'Completed', fee: 42.35 },
    { dayOffset: 5, time: '09:40', patient: 'Devon Lane', isNew: false, provider: 'Dr Nguyen', location: 'Crace', status: 'No-show', fee: null },
  ];

  // A stored reference for the prior week — normally the same export, one
  // period back. Only the totals are needed for the KPI deltas.
  const LAST_WEEK = { booked: 22, seen: 17, newPatients: 2, noShowsCancelled: 4, billings: 998.40, avgWaitMin: 16 };
  const AVG_WAIT_MIN = 14; // reception-to-room, tracked separately at front desk

  /* ---------- derive everything from APPOINTMENTS ---------- */

  function summarise(rows) {
    const completed = rows.filter(r => r.status === 'Completed');
    const noShow = rows.filter(r => r.status === 'No-show');
    const cancelled = rows.filter(r => r.status === 'Cancelled');
    const byDay = [0, 0, 0, 0, 0, 0];
    const byLocation = {};
    rows.forEach(r => {
      byDay[r.dayOffset]++;
      byLocation[r.location] = (byLocation[r.location] || 0) + 1;
    });
    return {
      booked: rows.length,
      completed: completed.length,
      noShow: noShow.length,
      cancelled: cancelled.length,
      noShowsCancelled: noShow.length + cancelled.length,
      newPatients: rows.filter(r => r.isNew).length,
      billings: completed.reduce((sum, r) => sum + (r.fee || 0), 0),
      byDay,
      byLocation,
    };
  }

  const summary = summarise(APPOINTMENTS);

  /* ---------- render: page chrome ---------- */

  function renderHeader() {
    document.getElementById('week-range').textContent = fmtRange(thisWeekStart, thisWeekEnd);
    document.getElementById('rchip-this').textContent = `This week (${fmtRange(thisWeekStart, thisWeekEnd)})`;
    document.getElementById('rchip-last').textContent = `Last week (${fmtRange(lastWeekStart, lastWeekEnd)})`;
    document.getElementById('generated-stamp').textContent =
      `Generated ${today.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' })}, ` +
      today.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' });
    document.getElementById('date-from').value = isoDate(thisWeekStart);
    document.getElementById('date-to').value = isoDate(thisWeekEnd);
  }

  /* ---------- render: KPI cards ----------
     Only two cards get a coloured delta (.d-up / .d-down): the ones where
     the arithmetic direction we're showing actually lines up with this
     system's fixed up=vermillion/down=blue convention (more no-shows is
     worse; a shorter wait is better). Everywhere else "more/higher" would
     be the good outcome, which that convention can't represent without
     misreading the arrow, so those deltas stay plain, uncoloured text —
     the coloured rail on the .good/.crit card is the semantic cue there. */

  function pct(part, whole) {
    return whole ? Math.round((part / whole) * 1000) / 10 : 0;
  }

  function renderKpis() {
    const attendanceRate = pct(summary.completed, summary.booked);
    const lastAttendanceRate = pct(LAST_WEEK.seen, LAST_WEEK.booked);
    const noShowRate = pct(summary.noShowsCancelled, summary.booked);
    const billingsDeltaPct = pct(summary.billings - LAST_WEEK.billings, LAST_WEEK.billings);
    const waitDeltaMin = AVG_WAIT_MIN - LAST_WEEK.avgWaitMin;

    setText('k-booked', summary.booked.toLocaleString());
    setText('k-booked-vs', `vs last week ${LAST_WEEK.booked.toLocaleString()} (${signed(summary.booked - LAST_WEEK.booked)})`);

    setText('k-seen', summary.completed.toLocaleString());
    setText('k-seen-note', `${attendanceRate}% attendance rate`);
    setText('k-seen-vs', `vs last week ${LAST_WEEK.seen.toLocaleString()} seen (${lastAttendanceRate}% attendance)`);

    setText('k-new', summary.newPatients.toLocaleString());
    setText('k-new-note', `${pct(summary.newPatients, summary.booked)}% of this week's visits`);
    setText('k-new-vs', `vs last week ${LAST_WEEK.newPatients} (${signed(summary.newPatients - LAST_WEEK.newPatients)})`);

    setText('k-noshow', summary.noShowsCancelled.toLocaleString());
    setText('k-noshow-note', `${noShowRate}% of bookings · ${summary.noShow} no-show, ${summary.cancelled} cancelled`);
    setText('k-noshow-delta', `▲ ${summary.noShowsCancelled - LAST_WEEK.noShowsCancelled} (${signed(pct(summary.noShowsCancelled - LAST_WEEK.noShowsCancelled, LAST_WEEK.noShowsCancelled))}%)`);

    setText('k-billings', money(summary.billings));
    setText('k-billings-vs', `vs last week ${money(LAST_WEEK.billings)} (${signed(billingsDeltaPct)}%)`);

    setText('k-wait', `${AVG_WAIT_MIN} min`);
    setText('k-wait-delta', `▼ ${Math.abs(waitDeltaMin)} min (${signed(pct(waitDeltaMin, LAST_WEEK.avgWaitMin))}%)`);
  }

  function signed(n) {
    return n > 0 ? `+${n}` : `${n}`;
  }

  function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }

  /* ---------- render: by-day bar panel ---------- */

  function renderDayBars() {
    const wrap = document.getElementById('day-bars');
    wrap.innerHTML = '';
    const max = Math.max(...summary.byDay, 1);
    summary.byDay.forEach((count, i) => {
      const date = addDays(thisWeekStart, i);
      const col = document.createElement('div');
      col.className = 'daycol';
      col.dataset.tip = `${WEEKDAY_SHORT[i]} ${fmtDay(date)} · ${count} appointment${count === 1 ? '' : 's'}`;
      const val = document.createElement('div');
      val.className = 'dayval';
      val.textContent = count;
      const bar = document.createElement('div');
      bar.className = 'daybar';
      bar.style.height = `${Math.max(6, Math.round((count / max) * 130))}px`;
      col.append(val, bar);
      wrap.appendChild(col);
    });
    const busiest = WEEKDAY_SHORT[summary.byDay.indexOf(max)];
    setText('day-take', `Reads as: ${busiest} is the busiest day this week; Saturday morning runs a short list at under half weekday volume.`);
  }

  /* ---------- render: by-location bar panel ---------- */

  function renderLocationBars() {
    const wrap = document.getElementById('location-bars');
    wrap.innerHTML = '';
    const entries = Object.entries(summary.byLocation).sort((a, b) => b[1] - a[1]);
    const max = entries.length ? entries[0][1] : 1;
    entries.forEach(([loc, count]) => {
      const row = document.createElement('div');
      row.className = 'brow';
      row.innerHTML = `
        <div class="bl">${loc}</div>
        <div class="minibar"><i style="width:${Math.round((count / max) * 100)}%"></i></div>
        <div class="bv">${count}<small>${pct(count, summary.booked)}% of bookings</small></div>`;
      wrap.appendChild(row);
    });
    const [topLoc, topCount] = entries[0];
    const [, lowCount] = entries[entries.length - 1];
    const ratio = Math.round((topCount / lowCount) * 10) / 10;
    setText('location-take', `Reads as: ${topLoc} carries the largest share of this week's bookings, about ${ratio}× the lowest site.`);
  }

  /* ---------- render: attendance split ---------- */

  function renderSplit() {
    const notCompleted = summary.noShowsCancelled;
    const completedPct = pct(summary.completed, summary.booked);
    const notCompletedPct = pct(notCompleted, summary.booked);
    document.getElementById('split-meta').innerHTML =
      `${summary.booked} appointments booked this week · ` +
      `<span style="color:var(--live-ink);font-weight:700">Completed ${summary.completed} (${completedPct}%)</span> · ` +
      `No-show or cancelled ${notCompleted} (${notCompletedPct}%)`;
    document.getElementById('split-a').style.width = `${completedPct}%`;
    document.getElementById('split-a').textContent = `Completed ${completedPct}%`;
    document.getElementById('split-b').style.width = `${notCompletedPct}%`;
    document.getElementById('split-b').textContent = `${notCompletedPct}%`;
  }

  /* ---------- table: filter, sort, render ---------- */

  const statusChipClass = { Completed: 'paid', Cancelled: 'unpaid', 'No-show': 'crit' };
  let sortKey = 'day';
  let sortDir = 1; // 1 asc, -1 desc

  function rowDate(row) {
    return addDays(thisWeekStart, row.dayOffset);
  }

  function currentFilters() {
    return {
      from: document.getElementById('date-from').value,
      to: document.getElementById('date-to').value,
      location: document.getElementById('filter-location').value,
      provider: document.getElementById('filter-provider').value,
      search: document.getElementById('filter-search').value.trim().toLowerCase(),
    };
  }

  function applyFilters(rows) {
    const f = currentFilters();
    return rows.filter(r => {
      const iso = isoDate(rowDate(r));
      if (f.from && iso < f.from) return false;
      if (f.to && iso > f.to) return false;
      if (f.location !== 'All' && r.location !== f.location) return false;
      if (f.provider !== 'All' && r.provider !== f.provider) return false;
      if (f.search && !r.patient.toLowerCase().includes(f.search)) return false;
      return true;
    });
  }

  function sortRows(rows) {
    const keyed = rows.map((r, i) => ({ r, i }));
    keyed.sort((a, b) => {
      let av, bv;
      switch (sortKey) {
        case 'day': av = a.r.dayOffset * 1440 + toMinutes(a.r.time); bv = b.r.dayOffset * 1440 + toMinutes(b.r.time); break;
        case 'patient': av = a.r.patient; bv = b.r.patient; break;
        case 'provider': av = a.r.provider; bv = b.r.provider; break;
        case 'location': av = a.r.location; bv = b.r.location; break;
        case 'status': av = a.r.status; bv = b.r.status; break;
        case 'fee': av = a.r.fee || 0; bv = b.r.fee || 0; break;
        default: av = a.i; bv = b.i;
      }
      if (av < bv) return -1 * sortDir;
      if (av > bv) return 1 * sortDir;
      return a.i - b.i;
    });
    return keyed.map(k => k.r);
  }

  function toMinutes(hhmm) {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }

  function renderTable() {
    const tbody = document.getElementById('appt-body');
    const filtered = sortRows(applyFilters(APPOINTMENTS));
    tbody.innerHTML = '';

    if (filtered.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td colspan="7" class="rtable-empty">No appointments match these filters. Try widening the date range or clearing the location and provider filters.</td>`;
      tbody.appendChild(tr);
    } else {
      filtered.forEach(r => {
        const date = rowDate(r);
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td class="strong">${WEEKDAY_SHORT[r.dayOffset]} ${fmtDay(date)}</td>
          <td>${r.time}</td>
          <td>${r.patient}${r.isNew ? ' <span style="color:var(--ink-faint);font-weight:500">(new)</span>' : ''}</td>
          <td>${r.provider}</td>
          <td>${r.location}</td>
          <td><span class="chip ${statusChipClass[r.status]}">${r.status}</span></td>
          <td class="r num">${r.fee != null ? r.fee.toFixed(2) : '—'}</td>`;
        tbody.appendChild(tr);
      });
    }

    const total = filtered.reduce((sum, r) => sum + (r.fee || 0), 0);
    document.getElementById('appt-total').textContent = money(total);
    document.getElementById('result-meta').textContent =
      `Showing ${filtered.length} of ${APPOINTMENTS.length} appointments this week`;
    document.getElementById('pager-summary').textContent = `Showing ${filtered.length} of ${APPOINTMENTS.length}`;
  }

  function wireSort() {
    document.querySelectorAll('#appt-table button.thsort').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.key;
        if (sortKey === key) {
          sortDir *= -1;
        } else {
          sortKey = key;
          sortDir = 1;
        }
        document.querySelectorAll('#appt-table button.thsort').forEach(b => {
          const on = b === btn;
          b.classList.toggle('on', on);
          b.parentElement.removeAttribute('aria-sort');
          const arrow = b.querySelector('.thsort-i');
          arrow.textContent = on ? (sortDir === 1 ? '▲' : '▼') : '⇅';
        });
        btn.closest('th').setAttribute('aria-sort', sortDir === 1 ? 'ascending' : 'descending');
        renderTable();
      });
    });
  }

  function wireFilters() {
    ['date-from', 'date-to', 'filter-location', 'filter-provider'].forEach(id => {
      document.getElementById(id).addEventListener('change', renderTable);
    });
    document.getElementById('filter-search').addEventListener('input', debounce(renderTable, 150));
    document.getElementById('filter-reset').addEventListener('click', () => {
      document.getElementById('date-from').value = isoDate(thisWeekStart);
      document.getElementById('date-to').value = isoDate(thisWeekEnd);
      document.getElementById('filter-location').value = 'All';
      document.getElementById('filter-provider').value = 'All';
      document.getElementById('filter-search').value = '';
      renderTable();
    });
  }

  function debounce(fn, ms) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  }

  /* ---------- period chips (Week is the only wired granularity) ---------- */

  function wirePeriodChips() {
    document.querySelectorAll('.period-ctl .pchip').forEach(chip => {
      chip.addEventListener('click', () => {
        if (chip.dataset.period === 'week') return;
        showToast('Only the weekly view has data in this starter — extend js/app.js to add day, fortnight, month or quarter rollups.');
      });
    });
  }

  /* ---------- toast ---------- */

  let toastTimer;
  function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  }

  /* ---------- CSV export ---------- */

  function wireExport() {
    document.getElementById('export-btn').addEventListener('click', () => {
      const rows = sortRows(applyFilters(APPOINTMENTS));
      const header = ['Date', 'Time', 'Patient', 'Provider', 'Location', 'Status', 'Fee'];
      const lines = [header.join(',')].concat(rows.map(r => {
        const date = rowDate(r);
        return [
          `${WEEKDAY_SHORT[r.dayOffset]} ${fmtDay(date)}`,
          r.time,
          csvField(r.patient),
          csvField(r.provider),
          r.location,
          r.status,
          r.fee != null ? r.fee.toFixed(2) : '',
        ].join(',');
      }));
      const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `weekly-report-${isoDate(thisWeekStart)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Downloaded weekly-report.csv');
    });
  }

  function csvField(value) {
    return /[,"\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
  }

  /* ---------- mobile drawer ---------- */

  function wireDrawer() {
    const sidebar = document.querySelector('.sidebar');
    const backdrop = document.querySelector('.nav-backdrop');
    const open = () => { sidebar.classList.add('open'); backdrop.classList.add('show'); };
    const close = () => { sidebar.classList.remove('open'); backdrop.classList.remove('show'); };
    document.querySelectorAll('.menu-btn').forEach(btn => btn.addEventListener('click', open));
    backdrop.addEventListener('click', close);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    document.getElementById('nav-appointments').addEventListener('click', () => {
      close();
      document.getElementById('appointments-panel').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  /* ---------- boot ---------- */

  function init() {
    renderHeader();
    renderKpis();
    renderDayBars();
    renderLocationBars();
    renderSplit();
    wireSort();
    wireFilters();
    wirePeriodChips();
    wireExport();
    wireDrawer();
    renderTable();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
