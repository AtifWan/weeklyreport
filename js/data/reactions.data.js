/*
  Card reactions — Kenny's feedback, Category 1 ("add reaction buttons or
  emojis so viewers can interact"). Like thresholds.data.js, this is a
  live seam, not static data: it talks to the same small hosted Supabase
  project so a reaction tapped by anyone looking at the dashboard shows up
  for everyone else looking at the same report, on the same card — no
  login required to react, same as viewing the dashboard itself.

  Table: card_reactions (id uuid primary key default gen_random_uuid(),
  report_id integer, card_id text, reaction text check in ('thumbsup',
  'exclamation','party'), voter_id text, created_at timestamptz default
  now(), unique(report_id, card_id, reaction, voter_id)). RLS: anyone can
  select/insert/delete — there's no login gate here at all (unlike
  thresholds, which requires a practice-manager sign-in to write), since
  reacting is meant to be as frictionless as looking at the page. See the
  SQL this project was set up with for the exact policies.

  voter_id is a random id generated once per browser and kept in
  localStorage — not an identity, just enough to let a single browser
  toggle its own reaction on/off without a login. Nothing here is
  additive-only the way thresholds.data.js is: reactions are meant to be
  visible as soon as this file loads, so every tracker card always shows
  a (possibly all-zero) reaction bar.
*/
(function () {
  window.DASHBOARD_DATA = window.DASHBOARD_DATA || {};
  var D = window.DASHBOARD_DATA;

  // Same project as thresholds.data.js — one small Supabase backend for
  // both of this app's "live" features.
  var SUPABASE_URL = 'https://tzffmmqbbevmfrovrxlk.supabase.co';
  var SUPABASE_ANON_KEY = 'sb_publishable_NquNpuaHAjLOxJeDYfYebw_jBU6C_FN';

  var VOTER_STORAGE_KEY = 'ygp_dashboard_voter_id';
  var REACTIONS = ['thumbsup', 'exclamation', 'party'];

  // reportId -> { cardId -> { thumbsup: n, exclamation: n, party: n } }
  D.reactionCounts = {};
  // reportId -> { cardId -> { thumbsup: bool, exclamation: bool, party: bool } } — this browser's own votes
  D.reactionVoted = {};
  // reportId -> true once that report's reactions have been fetched at least once
  D.reactionsLoaded = {};

  function configured() {
    return !!(SUPABASE_URL && SUPABASE_ANON_KEY);
  }

  function voterId() {
    try {
      var id = localStorage.getItem(VOTER_STORAGE_KEY);
      if (id) return id;
      id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : ('v-' + Date.now() + '-' + Math.random().toString(36).slice(2));
      localStorage.setItem(VOTER_STORAGE_KEY, id);
      return id;
    } catch (e) {
      // localStorage unavailable (private browsing, etc.) — fall back to a
      // per-page-load id; reactions still work, just can't be toggled off
      // across a reload from this same browser.
      return 'v-' + Date.now() + '-' + Math.random().toString(36).slice(2);
    }
  }

  function emptyCounts() {
    return { thumbsup: 0, exclamation: 0, party: 0 };
  }

  function loadReactions(reportId) {
    if (!configured()) { D.reactionsLoaded[reportId] = true; return Promise.resolve(); }
    return fetch(SUPABASE_URL + '/rest/v1/card_reactions?report_id=eq.' + encodeURIComponent(reportId) + '&select=card_id,reaction,voter_id', {
      headers: { apikey: SUPABASE_ANON_KEY },
    }).then(function (res) {
      if (!res.ok) throw new Error('Could not load reactions (' + res.status + ').');
      return res.json();
    }).then(function (rows) {
      var me = voterId();
      var counts = {};
      var voted = {};
      rows.forEach(function (r) {
        counts[r.card_id] = counts[r.card_id] || emptyCounts();
        counts[r.card_id][r.reaction] = (counts[r.card_id][r.reaction] || 0) + 1;
        if (r.voter_id === me) {
          voted[r.card_id] = voted[r.card_id] || {};
          voted[r.card_id][r.reaction] = true;
        }
      });
      D.reactionCounts[reportId] = counts;
      D.reactionVoted[reportId] = voted;
      D.reactionsLoaded[reportId] = true;
    }).catch(function (err) {
      D.reactionsLoaded[reportId] = true;
      console.error('loadReactions failed:', err);
    });
  }

  function countsFor(reportId, cardId) {
    var forReport = D.reactionCounts[reportId];
    return (forReport && forReport[cardId]) || emptyCounts();
  }

  function hasVoted(reportId, cardId, reaction) {
    var forReport = D.reactionVoted[reportId];
    return !!(forReport && forReport[cardId] && forReport[cardId][reaction]);
  }

  // Toggles this browser's reaction on a card, updating the local cache
  // immediately (so the UI can repaint before the network round-trip)
  // and returns a promise that rejects — with the local cache rolled
  // back — if the write didn't actually go through.
  function toggleReaction(reportId, cardId, reaction) {
    if (!configured()) return Promise.reject(new Error('Reactions are not configured yet.'));
    if (REACTIONS.indexOf(reaction) === -1) return Promise.reject(new Error('Unknown reaction.'));

    D.reactionCounts[reportId] = D.reactionCounts[reportId] || {};
    D.reactionCounts[reportId][cardId] = D.reactionCounts[reportId][cardId] || emptyCounts();
    D.reactionVoted[reportId] = D.reactionVoted[reportId] || {};
    D.reactionVoted[reportId][cardId] = D.reactionVoted[reportId][cardId] || {};

    var alreadyVoted = !!D.reactionVoted[reportId][cardId][reaction];
    var counts = D.reactionCounts[reportId][cardId];

    // Optimistic local update.
    counts[reaction] = Math.max(0, counts[reaction] + (alreadyVoted ? -1 : 1));
    D.reactionVoted[reportId][cardId][reaction] = !alreadyVoted;

    var me = voterId();
    var qs = 'report_id=eq.' + encodeURIComponent(reportId) +
      '&card_id=eq.' + encodeURIComponent(cardId) +
      '&reaction=eq.' + encodeURIComponent(reaction) +
      '&voter_id=eq.' + encodeURIComponent(me);

    var request = alreadyVoted
      ? fetch(SUPABASE_URL + '/rest/v1/card_reactions?' + qs, {
          method: 'DELETE',
          headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY },
        })
      : fetch(SUPABASE_URL + '/rest/v1/card_reactions', {
          method: 'POST',
          headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY, 'Content-Type': 'application/json', Prefer: 'resolution=ignore-duplicates' },
          body: JSON.stringify({ report_id: reportId, card_id: cardId, reaction: reaction, voter_id: me }),
        });

    return request.then(function (res) {
      if (!res.ok) throw new Error('Reaction failed (' + res.status + ').');
      return { counts: counts, voted: !alreadyVoted };
    }).catch(function (err) {
      // Roll back the optimistic update.
      counts[reaction] = Math.max(0, counts[reaction] + (alreadyVoted ? 1 : -1));
      D.reactionVoted[reportId][cardId][reaction] = alreadyVoted;
      throw err;
    });
  }

  D.reactionsApi = {
    configured: configured,
    REACTIONS: REACTIONS,
    loadReactions: loadReactions,
    countsFor: countsFor,
    hasVoted: hasVoted,
    toggleReaction: toggleReaction,
  };
})();
