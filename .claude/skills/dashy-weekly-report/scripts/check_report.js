// Consistency check for a new Dashy Weekly report vs the previous one.
// Usage: node check_report.js <path-to-js/data> <reportNumber>
// Ends with "ALL CHECKS PASSED" or "PROBLEMS: n" (exit code 1).
global.window = {};
global.localStorage = { getItem() { return null; }, setItem() {} };
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = process.argv[2], N = Number(process.argv[3]);
if (!dir || !N) { console.error('usage: node check_report.js <js/data dir> <reportNumber>'); process.exit(2); }
for (const f of ['reports.registry.js', 'debt.data.js', 'followup.data.js', 'reviews.data.js', 'staff.data.js']) {
  vm.runInThisContext(fs.readFileSync(path.join(dir, f), 'utf8'), { filename: f });
}
const D = window.DASHBOARD_DATA;
let bad = 0;
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const fail = (...m) => { bad++; console.log('PROBLEM:', ...m); };
const rolled = (cur, prev) => cur && prev && eq(cur.slice(0, -1), prev.slice(1));

// Previous loaded report
const loaded = D.reportsRegistry.reports.filter(r => r.hasData).map(r => r.number).sort((a, b) => a - b);
const P = loaded.filter(n => n < N).pop();
const r = D.reportsRegistry.byNumber[N];
if (!r) fail('registry has no report', N);
else {
  console.log(`registry #${N}: date ${r.iso}, snapshot ${r.snapshotIso}, periodEnd ${r.periodEndIso}, label ${r.periodLabel}, hasData ${r.hasData}, latest ${D.reportsRegistry.latest}`);
  if (!r.hasData || !r.snapshotIso || !r.periodEndIso || !r.periodLabel) fail('registry fields missing for', N);
  if (D.reportsRegistry.latest !== N) fail('latest is', D.reportsRegistry.latest, 'not', N);
}
console.log(`comparing #${N} against previous loaded report #${P}`);

for (const key of ['debt', 'followup', 'reviews', 'staff']) if (!D[key][N]) fail(`${key}.data.js has no entry for ${N}`);

// Trend lengths for both reports (catches the old off-by-one)
for (const n of [P, N]) {
  const fu = D.followup[n]; if (!fu) continue;
  for (const t of [...(fu.queueTrackers || []), ...(fu.hotdocNuas || [])]) {
    if (!t.trend) continue;
    const L = t.trend.labels.length, V = t.trend.values.length, S = t.trendSecondary ? t.trendSecondary.values.length : V;
    if (L !== V || S !== V) fail(`#${n} ${t.id}: labels ${L}, values ${V}, secondary ${S}`);
  }
  const da = D.reviews[n] && D.reviews[n].documentAudit;
  if (da && da.labels.length !== da.values.length) fail(`#${n} documentAudit labels ${da.labels.length} vs values ${da.values.length}`);
}

const a = D.followup[P], b = D.followup[N];
if (a && b) {
  const prevT = [...a.queueTrackers, ...a.hotdocNuas];
  for (const t of [...b.queueTrackers, ...b.hotdocNuas]) {
    const p = prevT.find(x => x.id === t.id);
    if (!p) { console.log('  (new tracker, no previous)', t.id); continue; }
    if (t.trend && p.trend && !rolled(t.trend.values, p.trend.values)) fail('trend not rolled:', t.id);
    if (t.trend && p.trend && !rolled(t.trend.labels, p.trend.labels)) fail('trend labels not rolled:', t.id);
    if (t.trendSecondary && p.trendSecondary && !rolled(t.trendSecondary.values, p.trendSecondary.values)) fail('secondary not rolled:', t.id);
    if (t.history && p.history && !rolled(t.history, p.history)) fail('history not rolled:', t.id);
    if (t.history && t.status && t.history[t.history.length - 1] !== t.status) fail('history last != status:', t.id);
    if (typeof t.current === 'number' && typeof p.current === 'number' && t.previous !== p.current) fail(`previous ${t.previous} != last current ${p.current}:`, t.id);
    if (t.trend && typeof t.current === 'number' && t.trend.values[t.trend.values.length - 1] !== t.current) fail('last trend value != current:', t.id);
    console.log(`  ${t.id}: current ${t.current}, status ${t.status}, rows ${t.rawDataTable ? t.rawDataTable.rows.length : '-'}`);
  }
  for (const f of b.perClinicFolders) {
    const p = a.perClinicFolders.find(x => x.id === f.id);
    if (f.history && p && p.history && !rolled(f.history, p.history)) fail('folder history not rolled:', f.id);
    if (p && f.previous !== p.current) fail('folder previous != last current:', f.id);
    for (const c of f.clinics) {
      const pc = p && p.clinics.find(x => x.clinic === c.clinic);
      if (pc && (!rolled(c.history4, pc.history4) || c.previous !== pc.current)) fail('clinic history/previous:', f.id, c.clinic);
      if (c.history4 && c.history4[c.history4.length - 1] !== c.status) fail('clinic history4 last != status:', f.id, c.clinic);
    }
    const sum = f.clinics.reduce((s, c) => s + c.current, 0);
    if (sum !== f.current) fail(`folder sum ${sum} != current ${f.current}:`, f.id);
  }
  const pcN = b.patientClaiming;
  const ps = pcN.clinics.reduce((s, c) => s + c.patients, 0), am = pcN.clinics.reduce((s, c) => s + c.amount, 0);
  if (ps !== pcN.current || Math.abs(am - pcN.currentAmount) > 0.005) fail(`patientClaiming sums ${ps}/${am.toFixed(2)} vs ${pcN.current}/${pcN.currentAmount}`);
  if (!rolled(pcN.trend4.patients, a.patientClaiming.trend4.patients) || !rolled(pcN.trend4.amounts, a.patientClaiming.trend4.amounts)) fail('patientClaiming trend4 not rolled');
  console.log(`  patientClaiming ${ps} / $${am.toFixed(2)}; atAGlance ${b.atAGlance.filter(x => !x.olderReportOnly).map(x => x.value).join('/')}`);
}

const dN = D.debt[N], dP = D.debt[P];
if (dN && dP && dN.available && dP.available) {
  for (const g of dN.groups) for (const t of g.trackers) {
    const pg = dP.groups.find(x => x.id === g.id), p = pg && pg.trackers.find(x => x.id === t.id);
    if (p && !rolled(t.history, p.history)) fail('debt history not rolled:', t.id);
    if (t.history[t.history.length - 1] !== t.status) fail('debt history last != status:', t.id);
  }
}

const rv = D.reviews[N], rvP = D.reviews[P];
if (rv && rvP) {
  if (!rolled(rv.documentAudit.values, rvP.documentAudit.values)) fail('documentAudit values not rolled');
  if (!rolled(rv.documentAudit.labels, rvP.documentAudit.labels)) fail('documentAudit labels not rolled');
  const noSite = rv.weekReviews.filter(x => !x.site);
  if (noSite.length) fail('weekReviews without site:', noSite.map(x => x.author).join(', '));
  const bySite = {}; rv.weekReviews.forEach(x => { bySite[x.site] = (bySite[x.site] || 0) + 1; });
  console.log('  reviews by site', JSON.stringify(bySite), 'documentAudit', rv.documentAudit.values[rv.documentAudit.values.length - 1]);
}
const st = D.staff[N];
if (st) {
  const c = st.columns;
  console.log('  staff totals', JSON.stringify(st.totals), 'cards', c.onboarding.length, c.induction.length, c.offboarding.length);
}

console.log(bad ? `PROBLEMS: ${bad}` : 'ALL CHECKS PASSED');
process.exit(bad ? 1 : 0);
