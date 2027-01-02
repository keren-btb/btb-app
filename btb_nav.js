// btb_nav.js v1.3.0 — 2 Jan 2027 (More › Sign-in code, for admin logins, once it is in the database; the screen is btb_two_step.js)
// v1.2.1 — 29 Dec 2026 (signing out on any page also clears the front desk's saved bookings, see btb_fd_offline.js)
// v1.2.0 — 29 Dec 2026 (on a page with no "?" button, POS for now, More › Help opens at that page's part of the guide)
// v1.1.0 — 27 Dec 2026 (v1.1.0: signing out also ends the login on the server; Keren: 2A)
// v1.0.1 — 20 Dec 2026 (More › Help only for owners while btb_help.js has OWNERS_ONLY = true)
// v1.0.0 — 20 Dec 2026
// Keren's Option C from the app review: the same tab bar along the bottom of every staff page.
//   Calendar · Front desk · POS · Tasks · More
// - Calendar opens the BtB App in the same window, on the day you were last looking at
//   (the BtB App saves it as 'btb_cal_day'; after 12 hours it opens today instead).
// - The page you're on is highlighted; pages without their own tab are under More.
// - Only shows when someone is signed in, and only the tabs their login can use
//   (asks btb-admin get_my_role once per login, like btb_access.js). If that can't be
//   checked it shows every tab; each page still checks access itself.
// - Hidden for the front desk login (it stays on the front desk screen), and when printing.
// - Nothing else on a page was taken away: every page's own links still work.
// To go back to Option A later, or to turn the bar off: set ON = false below (or take the
// <script src="btb_nav.js"> line off a page).
// ---- v1.1.0: signing out ends the login on the server too (Keren: 2A, 27 Dec 2026) ----
// Before: Log out only forgot the login on that device. The login itself stayed valid on Supabase, so a copy of it
// (for example from a shared or lost device's saved data) could keep being renewed for weeks.
// Now: whenever a page removes the saved login ('btb_staff_session'), which is what every Log out, Sign out and
// "Log out" on the no-access screen does, this tells Supabase to end that login (only that device's login:
// other devices stay signed in). It runs on its own, whatever the tab bar below is set to, and never stops a
// page from signing out: if Supabase can't be reached the page still signs out as before.
(function () {
  if (window.__btbServerLogout) return; window.__btbServerLogout = true;
  const SB = 'https://dcksohetvlonijtcbjwe.supabase.co';
  const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRja3NvaGV0dmxvbmlqdGNiandlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4NTQ1NzgsImV4cCI6MjA5NjQzMDU3OH0.M_oDB2e0upZUYZijNmigsmXtcKaAFx8iF-nn5FZUkzk';
  const KEY = 'btb_staff_session';
  let store, orig;
  try { store = window.localStorage; orig = Storage.prototype.removeItem; } catch (e) { return; }
  function post(path, token, body) {
    const h = { apikey: ANON, 'Content-Type': 'application/json' }; if (token) h.Authorization = 'Bearer ' + token;
    return fetch(SB + '/auth/v1/' + path, { method: 'POST', keepalive: true, headers: h, body: body ? JSON.stringify(body) : undefined });
  }
  // A login that has run out (over an hour without the page open) has to be renewed once before it can be ended.
  function endOnServer(raw) {
    let s = null; try { s = JSON.parse(raw || 'null'); } catch (e) {}
    const token = (s && (s.token || s.access_token)) || '', renew = (s && (s.refreshToken || s.refresh_token)) || '';
    if (!token) return;
    const renewed = () => !renew ? null : post('token?grant_type=refresh_token', '', { refresh_token: renew })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (d) { return d && d.access_token ? post('logout?scope=local', d.access_token) : null; });
    try {
      const old = s.expiresAt && s.expiresAt - Date.now() < 5000;
      (old ? Promise.resolve(renewed()) : post('logout?scope=local', token).then(function (r) { return r.status === 401 || r.status === 403 ? renewed() : null; })).catch(function () {});
    } catch (e) {}
  }
  Storage.prototype.removeItem = function (k) {
    try { if (this === store && k === KEY) endOnServer(store.getItem(KEY)); } catch (e) {}
    try { if (this === store && k === KEY) orig.call(store, 'btb_fd_bookings'); } catch (e) {} // 29 Dec 2026: signing out on any page also clears the front desk's saved bookings (btb_fd_offline.js)
    return orig.apply(this, arguments);
  };
})();

(function () {
  const ON = true;
  if (!ON || window.__btbNav) return; window.__btbNav = true;
  const SB = 'https://dcksohetvlonijtcbjwe.supabase.co';
  const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRja3NvaGV0dmxvbmlqdGNiandlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4NTQ1NzgsImV4cCI6MjA5NjQzMDU3OH0.M_oDB2e0upZUYZijNmigsmXtcKaAFx8iF-nn5FZUkzk';
  const NAVY = '#1a1035', TINT = '#cdeff3';
  const page = (location.pathname.split('/').pop() || 'btb_app.html').toLowerCase() || 'btb_app.html';
  const key = page.replace(/\.html$/, '');
  const TAB_OF = { 'btb_app.html': 'cal', 'front_desk.html': 'fd', 'pos.html': 'pos', 'task_hub.html': 'tasks' };
  const active = TAB_OF[page] || 'more';

  const css = `
html.btbnav-on{--bn:calc(60px + env(safe-area-inset-bottom))}
html.btbnav-on body{padding-bottom:var(--bn)!important}
#btbNav{position:fixed;left:0;right:0;bottom:0;z-index:450;background:#fff;border-top:2px solid #d1d5db;padding:4px 4px calc(4px + env(safe-area-inset-bottom));font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif;box-shadow:0 -2px 10px rgba(0,0,0,.06)}
#btbNav .bn-in{display:flex;max-width:640px;margin:0 auto;gap:2px}
#btbNav a,#btbNav button{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;min-height:50px;padding:3px 2px;border:0;background:none;border-radius:12px;color:#374151;font-weight:800;font-size:11.5px;line-height:1.15;font-family:inherit;text-decoration:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
#btbNav .bn-ic{font-size:20px;line-height:24px}
#btbNav .on{background:${TINT};color:${NAVY}}
#btbNav a:focus-visible,#btbNav button:focus-visible{outline:3px solid #07b4c5;outline-offset:-3px}
#btbNavMore{position:fixed;inset:0;z-index:2147482000;background:rgba(17,10,36,.5);display:none;align-items:flex-end;justify-content:center}
#btbNavMore.open{display:flex}
#btbNavMore .bm{background:#fff;width:100%;max-width:480px;border-radius:20px 20px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom));box-sizing:border-box;max-height:85vh;overflow-y:auto;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif}
#btbNavMore .bm-t{font-size:17px;font-weight:800;color:${NAVY};margin:2px 4px 10px}
#btbNavMore .bm-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
#btbNavMore .bm-g a{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 4px;border:2px solid #d1d5db;border-radius:14px;color:#111827;text-decoration:none;font-size:13.5px;font-weight:800;text-align:center;min-height:76px;justify-content:center}
#btbNavMore .bm-g a.on{background:${TINT};border-color:#07b4c5;color:${NAVY}}
#btbNavMore .bm-g .bn-ic{font-size:24px}
#btbNavMore .bm-x{display:block;width:100%;margin-top:12px;min-height:46px;border-radius:12px;border:2px solid #9ca3af;background:#fff;color:#111827;font-size:16px;font-weight:800;font-family:inherit;cursor:pointer}
@media print{#btbNav{display:none!important}html.btbnav-on body{padding-bottom:0!important}}
/* Things on these pages that sit along the bottom of the screen move up above the bar */
html.btbnav-on #btbHelpBtn{bottom:calc(12px + var(--bn))!important}
html.btbnav-on #fdBack{bottom:calc(12px + var(--bn))!important}
html.btbnav-on #btbNewVersion{bottom:calc(16px + var(--bn))!important}
/* POS: the app fills the screen, so make it shorter by the bar */
html.btbnav-on.bn-pos #mainApp{height:calc(100vh - var(--bn))!important;height:calc(100dvh - var(--bn))!important}
html.btbnav-on.bn-pos body{padding-bottom:0!important}
/* Staff Portal */
html.btbnav-on.bn-staff_portal .nav{height:calc(100dvh - 53px - var(--bn))!important}
html.btbnav-on.bn-staff_portal .content-area{height:calc(100vh - 53px - var(--bn))!important;height:calc(100dvh - 53px - var(--bn))!important}
html.btbnav-on.bn-staff_portal .panel{height:calc(100vh - var(--bn))!important;height:calc(100dvh - var(--bn))!important}
html.btbnav-on.bn-staff_portal .bottom-bar{bottom:var(--bn)!important;padding-bottom:4px!important}
@media(max-width:760px){html.btbnav-on.bn-staff_portal #btbHelpBtn{bottom:calc(78px + var(--bn))!important}}
/* Task Hub */
html.btbnav-on.bn-task_hub .fab{bottom:calc(18px + var(--bn))!important}
html.btbnav-on.bn-task_hub .undo-bar{bottom:calc(92px + var(--bn))!important}
html.btbnav-on.bn-task_hub #btbHelpBtn{bottom:calc(78px + var(--bn))!important}
/* Clients and Reports: the side menu fills the screen height */
html.btbnav-on.bn-clients .sidebar,html.btbnav-on.bn-reports .sidebar{height:calc(100vh - var(--bn))!important;height:calc(100dvh - var(--bn))!important}
html.btbnav-on.bn-clients .side-panel{bottom:var(--bn)!important}
/* Front desk screen */
html.btbnav-on.bn-front_desk #app{height:calc(100vh - var(--bn))!important;height:calc(100dvh - var(--bn))!important}
html.btbnav-on.bn-front_desk body{padding-bottom:0!important}
html.btbnav-on.bn-front_desk #toast{bottom:calc(26px + var(--bn))!important}
/* Receipts: the Save bar sits on top of the tab bar */
html.btbnav-on.bn-receipt_capture .savebar{bottom:var(--bn)!important;padding-bottom:10px!important}`;
  const st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);
  document.documentElement.classList.add('bn-' + key);

  function session() { try { return JSON.parse(localStorage.getItem('btb_staff_session') || 'null'); } catch (e) { return null; } }
  function parseTabs(v) { if (Array.isArray(v)) return v; try { const a = JSON.parse(v || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function calHref() {
    try {
      const c = JSON.parse(localStorage.getItem('btb_cal_day') || 'null');
      if (c && /^\d{4}-\d{2}-\d{2}$/.test(c.d) && Date.now() - (c.t || 0) < 12 * 3600 * 1000) return 'btb_app.html?date=' + c.d;
    } catch (e) {}
    return 'btb_app.html';
  }

  let role = null, roleFor = null, asking = false;
  try { const c = JSON.parse(sessionStorage.getItem('btbnav_role') || 'null'); if (c) { role = c.role; roleFor = c.token; } } catch (e) {}
  async function askRole(token) {
    if (asking) return; asking = true;
    try {
      const r = await fetch(`${SB}/functions/v1/btb-admin`, { method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token, apikey: ANON },
        body: JSON.stringify({ action: 'get_my_role' }) });
      if (r.ok) {
        const j = await r.json();
        role = j && j.role ? { role: j.role, tabs: parseTabs(j.allowed_tabs), code: typeof j.sign_in_code === 'boolean' } : null; roleFor = token;
        try { sessionStorage.setItem('btbnav_role', JSON.stringify({ token, role })); } catch (e) {}
        draw();
      }
    } catch (e) { /* offline: keep showing every tab */ }
    finally { asking = false; }
  }
  // Which tabs this login can use. Unknown login (not checked yet): show everything.
  function can(what) {
    if (what === 'help') return window.BTB_HELP_OWNERS_ONLY === false || window.__btbOwner === true;
    if (what === 'code') return !!(role && role.code && window.btbCodeBox);
    if (!role) return true;
    if (role.role === 'admin') return true;
    const t = role.tabs || [], mgr = role.role === 'manager';
    switch (what) {
      case 'cal': return t.includes('calendar') || mgr;
      case 'pos': return t.includes('pos') || mgr;
      case 'tasks': return t.includes('task_hub') || mgr;
      case 'fd': return mgr || role.role === 'gamemaster' || t.includes('front_desk');
      case 'leads': return t.includes('leads') || mgr;
      case 'staff_portal': return t.includes('staff_portal') || mgr;
      case 'reports': return t.includes('reports') || mgr;
      case 'control_room': return t.includes('control_room') || mgr;
      case 'mgr': return mgr;
      case 'admin': return false;
    }
    return true;
  }
  function frontDeskLogin() { return !!(role && role.role !== 'admin' && (role.tabs || []).includes('front_desk')); }

  const MORE = [
    ['clients.html', '👥', 'Clients', 'leads', ['clients.html', 'clients_mobile.html', 'client_profile.html']],
    ['staff_portal.html', '🧑‍🤝‍🧑', 'Staff Portal', 'staff_portal', ['staff_portal.html', 'shift_offer.html']],
    ['control_room.html', '🎛️', 'Control Room', 'control_room', ['control_room.html']],
    ['reports.html', '📊', 'Reports', 'reports', ['reports.html']],
    ['invoices.html', '🧾', 'Invoices', 'mgr', ['invoices.html', 'invoice_view.html']],
    ['receipt_capture.html', '📷', 'Receipts', 'mgr', ['receipt_capture.html']],
    ['smart_devices.html', '🔌', 'Plugs & cameras', 'mgr', ['smart_devices.html']],
    ['site_rooms.html', '🌐', 'Website', 'mgr', ['site_rooms.html', 'site_faqs.html', 'site_reviews.html']],
    ['activity_log.html', '📜', 'Activity log', 'admin', ['activity_log.html']],
    ['#sign-in-code', '🔑', 'Sign-in code', 'code', []],
    ['help.html', '❓', 'Help', 'help', ['help.html']], // owners only while btb_help.js has OWNERS_ONLY = true
  ];

  let bar = null, sheet = null;
  function draw() {
    const s = session();
    const signedIn = !!(s && s.token && (!s.expiresAt || s.expiresAt > Date.now() - 60000));
    if (signedIn && s.token !== roleFor) { role = null; askRole(s.token); }
    const show = signedIn && !frontDeskLogin() && document.body;
    if (!show) {
      if (bar) bar.style.display = 'none';
      document.documentElement.classList.remove('btbnav-on');
      return;
    }
    if (!bar) {
      bar = document.createElement('nav'); bar.id = 'btbNav'; bar.setAttribute('aria-label', 'Go to');
      document.body.appendChild(bar);
    }
    const tabs = [['cal', calHref(), '📅', 'Calendar'], ['fd', 'front_desk.html', '🛎️', 'Front desk'], ['pos', 'pos.html', '💳', 'POS'], ['tasks', 'task_hub.html', '✅', 'Tasks']]
      .filter(t => can(t[0]));
    const h = tabs.map(([id, href, ic, label]) =>
      `<a href="${href}" data-bn="${id}" class="${id === active ? 'on' : ''}"${id === active ? ' aria-current="page"' : ''}><span class="bn-ic" aria-hidden="true">${ic}</span>${label}</a>`).join('')
      + `<button type="button" data-bn="more" class="${active === 'more' ? 'on' : ''}" aria-haspopup="dialog"><span class="bn-ic" aria-hidden="true">☰</span>More</button>`;
    if (bar.__h !== h) { bar.innerHTML = `<div class="bn-in">${h}</div>`; bar.__h = h; }
    bar.style.display = '';
    document.documentElement.classList.add('btbnav-on');
  }
  function openMore() {
    if (!sheet) {
      sheet = document.createElement('div'); sheet.id = 'btbNavMore';
      sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('.bm-x')) sheet.classList.remove('open'); });
      document.body.appendChild(sheet);
    }
    const items = MORE.filter(m => !m[3] || can(m[3]));
    sheet.innerHTML = `<div class="bm" role="dialog" aria-modal="true" aria-label="More pages"><div class="bm-t">More</div><div class="bm-g">`
      + items.map(([href, ic, label, , pages]) => `<a href="${href === 'help.html' && window.BTB_HELP_HREF || href}" class="${pages.includes(page) ? 'on' : ''}"><span class="bn-ic" aria-hidden="true">${ic}</span>${label}</a>`).join('')
      + `</div><button type="button" class="bm-x">Close</button></div>`;
    sheet.classList.add('open');
  }
  // v1.3.0: the Sign-in code screen opens over the page you're on
  function openCode() { window.btbCodeBox().then(b => b.open()).catch(() => alert('Could not open it. Check the internet and try again.')); }
  document.addEventListener('click', e => {
    if (e.target.closest && e.target.closest('#btbNavMore a[href="#sign-in-code"]')) { e.preventDefault(); sheet.classList.remove('open'); openCode(); return; }
    const a = e.target.closest && e.target.closest('#btbNav [data-bn]'); if (!a) return;
    if (a.dataset.bn === 'more') { e.preventDefault(); openMore(); return; }
    if (a.dataset.bn === 'cal') a.href = calHref(); // the day may have changed since the bar was drawn
    if (a.dataset.bn === active && a.dataset.bn !== 'cal') { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheet && sheet.classList.contains('open')) sheet.classList.remove('open'); });
  // straight to it: a link ending in #sign-in-code, or a set-up the phone interrupted by opening its Passwords app
  function codeWanted() {
    if (!session() || !window.btbCodeBox) return;
    let p = null; try { p = JSON.parse(sessionStorage.getItem('btb_code_setup') || 'null'); } catch (e) {}
    if (location.hash === '#sign-in-code') { history.replaceState(null, '', location.pathname + location.search); openCode(); }
    else if (p && p.u === session().id && Date.now() - p.at < 55 * 60000) openCode();
  }
  function start() { draw(); codeWanted(); setInterval(draw, 3000); window.addEventListener('storage', e => { if (e.key === 'btb_staff_session' || e.key === 'btb_cal_day') draw(); }); }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
