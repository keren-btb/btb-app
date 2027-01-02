/* btb_role.js v1.2.0 (2 Jan 2027: the sign-in code for admins, see SIGN-IN CODE below. Nothing changes until it's switched on)
   v1.1.0 (2 Jan 2027: also asks for the page's own information early, see BTB_EARLY below)
   v1.0.0 (1 Jan 2027) - "who is this login?", asked once per page opening instead of 3 to 5 times.
   The page, btb_access.js, btb_nav.js and btb_help.js each asked the btb-admin function the same question (get_my_role)
   when a page opened, and that function takes about half a second (a second or more at times). Some pages (Staff Portal,
   Reports, Front desk, Task Hub) can't show anything until they have the answer.
   This file, loaded at the top of the page:
   1. asks straight away, while the rest of the page is still loading;
   2. gives that one answer to everything on the page that asks within 20 seconds, with the same login;
   3. asks the database itself first (function my_login, sql/2027-01-01_my_login.sql), which is much quicker. If that
      isn't there, refuses, or is slow, it asks btb-admin exactly as before.
   Nothing about who may see what changes: the page still asks every time it opens, and the database rules do the guarding.
   The callers are untouched: this catches their request in window.fetch. An answer that isn't OK is never shared.
   v1.1.0, BTB_EARLY: a page can list what it always asks the database for when it opens, just before this file is loaded:
     <script>window.BTB_EARLY=function(s,day){return ['settings','staff?user_role_id=eq.'+s.id]}</script>
   (s = the saved login, day(n) = the New Zealand date n days from today; 'rpc/name|{json}' for a database function that only reads.)
   Those questions go off straight away instead of waiting for the whole page to load, with the same login and the same
   database rules. When the page asks for exactly the same address, it is given that answer, once. Anything else is asked
   for normally, and so is an answer that failed. Only ever for reading. If an address is changed in the page and not in the
   list, nothing breaks: it is just asked for twice. Answers nobody collected are thrown away after 15 seconds, or as soon as
   the page saves anything, so an old answer can't be shown after a save.
   v1.2.0, SIGN-IN CODE: when the database refuses a request because this login hasn't given its 6-number code
   (sql/2027-01-02_sign_in_code.sql), the code box opens (btb_two_step.js, only fetched then), and the same request is sent
   again once the code is in. The database refused it before doing anything, so nothing can be saved twice. Every request
   waiting shares the one box, so the page carries on where it was and nothing typed is lost. */
(function () {
  if (window.btbRole) return;
  var SB = 'https://dcksohetvlonijtcbjwe.supabase.co';
  var ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRja3NvaGV0dmxvbmlqdGNiandlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4NTQ1NzgsImV4cCI6MjA5NjQzMDU3OH0.M_oDB2e0upZUYZijNmigsmXtcKaAFx8iF-nn5FZUkzk';
  var EDGE = SB + '/functions/v1/btb-admin', BODY = '{"action":"get_my_role"}';
  var KEEP = 20000, SLOW = 2500, NEED = {};
  var real = window.fetch.bind(window), now = null; // now = { token, at, p }

  // ---- v1.2.0: the sign-in code ----
  var HINT = 'btb_sign_in_code', getting = null;
  function codeBox() { // gives back btbCode, fetching btb_two_step.js the first time
    if (window.btbCode) return Promise.resolve(window.btbCode);
    if (!getting) getting = new Promise(function (ok, no) {
      var s = document.createElement('script'); s.src = 'btb_two_step.js?v=1.0.0';
      s.onload = function () { ok(window.btbCode); };
      s.onerror = function () { getting = null; s.remove(); no(new TypeError('The sign-in code box could not be loaded')); };
      (document.head || document.documentElement).appendChild(s);
    });
    return getting;
  }
  window.btbCodeBox = codeBox;
  function ready() { return new Promise(function (ok) { if (document.body) ok(); else document.addEventListener('DOMContentLoaded', function () { ok(); }); }); }
  var waiting = null; // one box, however many requests were refused
  function askCode(token) {
    if (!waiting) { waiting = ready().then(codeBox).then(function (b) { return b.ask(token); }); waiting.then(function () { waiting = null; }, function () { waiting = null; }); }
    return waiting;
  }
  function wantsCode(r) { // was this refused for want of the code?
    if (r.status !== 403) return Promise.resolve(false);
    return r.clone().text().then(function (t) { return t.indexOf(HINT) >= 0; }, function () { return false; });
  }
  function guarded(input, init) {
    return real(input, init).then(function (r) {
      if (r.status !== 403 || typeof input !== 'string' || input.indexOf(SB + '/') !== 0) return r;
      var t = header(init || {}, 'authorization').slice(7);
      return wantsCode(r).then(function (yes) {
        return yes && t ? askCode(t).then(function () { return real(input, init); }) : r;
      });
    });
  }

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
        if (j && j.need_code) return NEED;
        // the front desk login on this browser: a shared computer, so the code box won't suggest remembering it
        if (j && j.role !== 'admin' && /"front_desk"/.test(String(j.allowed_tabs))) try { localStorage.setItem('btb_shared', '1'); } catch (e) {}
        return j && j.id && j.role ? new Response(t, { status: 200, headers: { 'Content-Type': 'application/json' } }) : null;
      }).catch(function () { return null; });
    return Promise.race([ask, new Promise(function (ok) { setTimeout(ok, SLOW, null); })]);
  }
  function who(token, n) { // n: how many times the code has been asked for, so a fault can't go round for ever
    n = n || 0;
    return quick(token).then(function (r) { return r || usual(token); }).then(function (r) {
      var again = function () { return askCode(token).then(function () { return who(token, n + 1); }); };
      if (r === NEED) { if (n < 3) return again(); throw new TypeError('The sign-in code could not be checked'); }
      return wantsCode(r).then(function (yes) { return yes && n < 3 ? again() : r; });
    });
  }
  function role(token) {
    if (!now || now.token !== token || Date.now() - now.at > KEEP) {
      var mine = now = { token: token, at: Date.now(), p: null };
      mine.p = who(token);
      mine.p.then(function (r) { if (!r.ok && now === mine) now = null; }, function () { if (now === mine) now = null; });
    }
    return now.p.then(function (r) { return r.clone(); });
  }
  window.btbRole = role;

  // ---- v1.1.0: the page's own information, asked for early ----
  var REST = SB + '/rest/v1/', early = null; // early = { token, at, got }
  function nzDay(n) {
    var d = new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
    return new Date(Date.parse(d + 'T00:00:00Z') + (n || 0) * 864e5).toISOString().slice(0, 10);
  }
  function askEarly(s) {
    var list = typeof window.BTB_EARLY === 'function' ? window.BTB_EARLY(s, nzDay) : null;
    if (!list || !list.length) return;
    early = { token: s.token, at: Date.now(), got: {} };
    list.forEach(function (key) {
      var cut = key.indexOf('|'), o = { headers: { apikey: ANON, Authorization: 'Bearer ' + s.token, 'Content-Type': 'application/json' } };
      if (cut > 0) { o.method = 'POST'; o.body = key.slice(cut + 1); }
      early.got[key] = real(REST + (cut > 0 ? key.slice(0, cut) : key), o).catch(function () { return null; });
    });
  }
  function header(init, name) {
    var h = init.headers || {};
    if (typeof h.get === 'function') return h.get(name) || '';
    for (var k in h) if (k.toLowerCase() === name) return String(h[k]);
    return '';
  }
  // The answer already asked for, or null when the page should ask for itself
  function takeEarly(input, init) {
    if (!early || typeof input !== 'string' || input.indexOf(SB + '/') !== 0) return null;
    init = init || {};
    var m = String(init.method || 'GET').toUpperCase(), rest = input.indexOf(REST) === 0, key = rest ? input.slice(REST.length) : '';
    if (m === 'POST' && key.indexOf('rpc/') === 0) key += '|' + (init.body || '');
    else if (m !== 'GET') { if (rest && m !== 'HEAD' && key.indexOf('error_logs') !== 0) early = null; return null; } // something is being saved
    var p = early.got[key];
    if (Date.now() - early.at > 15000) { early = null; return null; }
    if (!p || header(init, 'authorization') !== 'Bearer ' + early.token || header(init, 'range') || /count|representation=|object/.test(header(init, 'prefer') + header(init, 'accept'))) return null;
    delete early.got[key];
    p = p.then(function (r) { return r && r.ok ? r : guarded(input, init); });
    if (!init.signal) return p;
    return Promise.race([p, new Promise(function (ok, no) {
      var stop = function () { no(new DOMException('The operation was aborted.', 'AbortError')); };
      if (init.signal.aborted) stop(); else init.signal.addEventListener('abort', stop, { once: true });
    })]);
  }

  window.fetch = function (input, init) {
    var ready = takeEarly(input, init);
    if (ready) return ready;
    if (input === EDGE && init && init.body === BODY && !init.signal) {
      var h = init.headers || {}, a = String((typeof h.get === 'function' ? h.get('Authorization') : h.Authorization) || '');
      if (/^Bearer ./.test(a) && a.slice(7) !== ANON) return role(a.slice(7));
    }
    return guarded(input, init);
  };

  try {
    var s = JSON.parse(localStorage.getItem('btb_staff_session') || 'null');
    if (s && s.token && s.refreshToken && (s.expiresAt || 0) - Date.now() > 5 * 60 * 1000) { role(s.token).catch(function () {}); askEarly(s); }
  } catch (e) {}
})();
