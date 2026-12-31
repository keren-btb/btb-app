/* btb_role.js v1.0.0 (1 Jan 2027) - "who is this login?", asked once per page opening instead of 3 to 5 times.
   The page, btb_access.js, btb_nav.js and btb_help.js each asked the btb-admin function the same question (get_my_role)
   when a page opened, and that function takes about half a second (a second or more at times). Some pages (Staff Portal,
   Reports, Front desk, Task Hub) can't show anything until they have the answer.
   This file, loaded at the top of the page:
   1. asks straight away, while the rest of the page is still loading;
   2. gives that one answer to everything on the page that asks within 20 seconds, with the same login;
   3. asks the database itself first (function my_login, sql/2027-01-01_my_login.sql), which is much quicker. If that
      isn't there, refuses, or is slow, it asks btb-admin exactly as before.
   Nothing about who may see what changes: the page still asks every time it opens, and the database rules do the guarding.
   The callers are untouched: this catches their request in window.fetch. An answer that isn't OK is never shared. */
(function () {
  if (window.btbRole) return;
  var SB = 'https://dcksohetvlonijtcbjwe.supabase.co';
  var ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRja3NvaGV0dmxvbmlqdGNiandlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4NTQ1NzgsImV4cCI6MjA5NjQzMDU3OH0.M_oDB2e0upZUYZijNmigsmXtcKaAFx8iF-nn5FZUkzk';
  var EDGE = SB + '/functions/v1/btb-admin', BODY = '{"action":"get_my_role"}';
  var KEEP = 20000, SLOW = 2500;
  var real = window.fetch.bind(window), now = null; // now = { token, at, p }

  function usual(token) {
    return real(EDGE, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token, apikey: ANON }, body: BODY });
  }
  // The database's answer as a Response, or null when btb-admin should be asked instead
  function quick(token) {
    try { if (sessionStorage.getItem('btb_role_usual')) return Promise.resolve(null); } catch (e) {}
    var ask = real(SB + '/rest/v1/rpc/my_login', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token, apikey: ANON }, body: '{}' })
      .then(function (r) {
        if (r.status === 404) { try { sessionStorage.setItem('btb_role_usual', '1'); } catch (e) {} } // not in the database yet
        return r.ok ? r.text() : '';
      })
      .then(function (t) {
        var j = null; try { j = JSON.parse(t); } catch (e) {}
        return j && j.id && j.role ? new Response(t, { status: 200, headers: { 'Content-Type': 'application/json' } }) : null;
      }).catch(function () { return null; });
    return Promise.race([ask, new Promise(function (ok) { setTimeout(ok, SLOW, null); })]);
  }
  function role(token) {
    if (!now || now.token !== token || Date.now() - now.at > KEEP) {
      var mine = now = { token: token, at: Date.now(), p: null };
      mine.p = quick(token).then(function (r) { return r || usual(token); });
      mine.p.then(function (r) { if (!r.ok && now === mine) now = null; }, function () { if (now === mine) now = null; });
    }
    return now.p.then(function (r) { return r.clone(); });
  }
  window.btbRole = role;

  window.fetch = function (input, init) {
    if (input === EDGE && init && init.body === BODY && !init.signal) {
      var h = init.headers || {}, a = String((typeof h.get === 'function' ? h.get('Authorization') : h.Authorization) || '');
      if (/^Bearer ./.test(a) && a.slice(7) !== ANON) return role(a.slice(7));
    }
    return real(input, init);
  };

  try {
    var s = JSON.parse(localStorage.getItem('btb_staff_session') || 'null');
    if (s && s.token && s.refreshToken && (s.expiresAt || 0) - Date.now() > 5 * 60 * 1000) role(s.token).catch(function () {});
  } catch (e) {}
})();
