/*
  Tracker thresholds — the Phase 3 seam.

  Unlike every other file in js/data/, this one isn't static: it talks to
  a small hosted Supabase project (Postgres + REST API + auth) so practice
  managers can edit, from a page in this app, where each tracker's
  Good/Average/At-risk line actually sits — without a code change or a
  new session with whoever maintains this repo.

  Table: tracker_thresholds (tracker_id text primary key, label text,
  metric_type 'numeric'|'enum', direction 'lower-better'|'higher-better',
  good_bound numeric, average_bound numeric, enum_map jsonb, updated_by
  uuid, updated_at timestamptz). RLS: anyone can read, only a signed-in
  user can write — see js/settings.md or the SQL this project was set up
  with for the exact policies.

  Everything here is additive and safe by construction: computeStatus()
  only overrides a tracker's hand-transcribed status when a threshold row
  actually exists for it AND the tracker has a real numeric current value
  to test against. Until a practice manager configures a metric on the
  Settings page, this whole file is a no-op and every report looks
  exactly as it did before Phase 3 — there's no seed data and no
  guessed-at default thresholds baked in here.
*/
(function () {
  window.DASHBOARD_DATA = window.DASHBOARD_DATA || {};
  var D = window.DASHBOARD_DATA;

  // Filled in once this app has its own Supabase project. Both values are
  // meant to be public — the anon/publishable key only ever grants what
  // this project's row-level-security policies allow (read for everyone,
  // write for a signed-in user), never a backdoor.
  var SUPABASE_URL = 'https://tzffmmqbbevmfrovrxlk.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_NquNpuaHAjLOxJeDYfYebw_jBU6C_FN';

  // tracker_id -> { metric_type, direction, good_bound, average_bound, enum_map, updated_at, updated_by }
  D.thresholds = {};
  D.thresholdsLoaded = false;

  var AUTH_STORAGE_KEY = 'ygp_dashboard_auth';

  function configured() {
    return !!(SUPABASE_URL && SUPABASE_ANON_KEY);
  }

  function restHeaders(extra) {
    var h = { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' };
    var session = getSession();
    h.Authorization = 'Bearer ' + (session ? session.access_token : SUPABASE_ANON_KEY);
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }

  // ---------- auth ----------

  function getSession() {
    try {
      var raw = localStorage.getItem(AUTH_STORAGE_KEY);
      if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || !s.access_token || !s.expires_at) return null;
      if (Date.now() >= s.expires_at) { localStorage.removeItem(AUTH_STORAGE_KEY); return null; }
      return s;
    } catch (e) {
      return null;
    }
  }

  function isLoggedIn() {
    return !!getSession();
  }

  function currentUserEmail() {
    var s = getSession();
    return s && s.user && s.user.email ? s.user.email : null;
  }

  function signIn(email, password) {
    if (!configured()) return Promise.reject(new Error('Supabase is not configured yet.'));
    return fetch(SUPABASE_URL + '/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { apikey: SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email, password: password }),
    }).then(function (res) {
      return res.json().then(function (body) {
        if (!res.ok) throw new Error(body && body.error_description || body && body.msg || 'Sign-in failed.');
        var session = {
          access_token: body.access_token,
          refresh_token: body.refresh_token,
          expires_at: Date.now() + (body.expires_in || 3600) * 1000,
          user: { id: body.user && body.user.id, email: body.user && body.user.email },
        };
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
        return session;
      });
    });
  }

  function signOut() {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }

  // ---------- reading thresholds (public — no login required) ----------

  function loadThresholds() {
    if (!configured()) { D.thresholdsLoaded = true; return Promise.resolve(D.thresholds); }
    return fetch(SUPABASE_URL + '/rest/v1/tracker_thresholds?select=*', {
      headers: { apikey: SUPABASE_ANON_KEY },
    }).then(function (res) {
      if (!res.ok) throw new Error('Could not load thresholds (' + res.status + ').');
      return res.json();
    }).then(function (rows) {
      var map = {};
      rows.forEach(function (r) { map[r.tracker_id] = r; });
      D.thresholds = map;
      D.thresholdsLoaded = true;
      return map;
    }).catch(function (err) {
      D.thresholdsLoaded = true;
      console.error('loadThresholds failed:', err);
      return D.thresholds;
    });
  }

  // ---------- writing thresholds (requires a signed-in user; RLS enforces this too) ----------

  function saveThreshold(trackerId, config) {
    if (!configured()) return Promise.reject(new Error('Supabase is not configured yet.'));
    if (!isLoggedIn()) return Promise.reject(new Error('You need to sign in first.'));
    var session = getSession();
    var payload = {
      tracker_id: trackerId,
      label: config.label,
      metric_type: config.metric_type,
      direction: config.direction || null,
      good_bound: config.good_bound === '' || config.good_bound == null ? null : Number(config.good_bound),
      average_bound: config.average_bound === '' || config.average_bound == null ? null : Number(config.average_bound),
      enum_map: config.enum_map || null,
      updated_by: session.user.id,
      updated_at: new Date().toISOString(),
    };
    return fetch(SUPABASE_URL + '/rest/v1/tracker_thresholds?on_conflict=tracker_id', {
      method: 'POST',
      headers: restHeaders({ Prefer: 'resolution=merge-duplicates,return=representation' }),
      body: JSON.stringify(payload),
    }).then(function (res) {
      return res.json().then(function (body) {
        if (!res.ok) throw new Error(body && body.message || 'Save failed.');
        D.thresholds[trackerId] = Array.isArray(body) ? body[0] : body;
        return D.thresholds[trackerId];
      });
    });
  }

  // ---------- applying a threshold to a raw number ----------

  // Returns 'good' | 'average' | 'atrisk', or null when there's no
  // configured rule for this tracker, or the current value isn't a plain
  // number (e.g. a Debt & Payment tracker whose source report only ever
  // prints an already-bucketed phrase like "More than 50%") — callers
  // fall back to the tracker's own hand-transcribed status in that case.
  function computeStatus(trackerId, rawValue) {
    var cfg = D.thresholds[trackerId];
    if (!cfg) return null;
    if (cfg.metric_type === 'enum') {
      if (rawValue == null || !cfg.enum_map) return null;
      return cfg.enum_map[String(rawValue)] || null;
    }
    if (typeof rawValue !== 'number' || !isFinite(rawValue)) return null;
    var good = cfg.good_bound, avg = cfg.average_bound;
    if (good == null && avg == null) return null;
    if (cfg.direction === 'higher-better') {
      if (good != null && rawValue >= good) return 'good';
      if (avg != null && rawValue >= avg) return 'average';
      return 'atrisk';
    }
    // default: lower-better
    if (good != null && rawValue <= good) return 'good';
    if (avg != null && rawValue <= avg) return 'average';
    return 'atrisk';
  }

  D.thresholdsApi = {
    configured: configured,
    loadThresholds: loadThresholds,
    saveThreshold: saveThreshold,
    computeStatus: computeStatus,
    isLoggedIn: isLoggedIn,
    currentUserEmail: currentUserEmail,
    signIn: signIn,
    signOut: signOut,
  };
})();
