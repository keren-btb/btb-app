// btb_help.js v1.2.4 — 2026-12-30: and Page Text, where it sat over Save page text. Keren: "Take it off there too".
// v1.2.3 — 2026-12-30: the same for Business details, Website wording, Booking Config (it sat over Save) and
// Logins & Roles (over Create login). Keren: "Take it off those too".
// v1.2.2 — 2026-12-30: no "?" button while Settings > Statuses is open in the BtB App, where it sat over Add
// (Keren: "Remove help from add status screen as it is right in top of button"). It's back as soon as that screen is closed.
// To do the same for another screen inside a page: add it to HIDE_WHILE. Help there is More › Help.
// v1.2.1 — 2026-12-29: no "?" button on Receipts either, where it sat over Save receipt (Keren: "Yes probably don't
// need the help button there either"). Help there is More › Help, which opens at the Receipts part.
// v1.2.0 — 2026-12-29: no "?" button on POS, where it sat over Pay (Keren: "The help button probably doesn't
// need to be on POS and it is over pay button"). On POS, help is More › Help, which opens at the POS part of the guide.
// To leave the button off another page: add it to NO_BUTTON. To put it back on POS: take it out.
// v1.1.0 — 2026-12-20: Help for owners only, for now (Keren: "At the moment can you make
// the help pages only available to owners").
//  - The small "?" button (bottom right of each staff page) only shows for owners.
//  - On help.html this file locks the page: only a signed-in owner sees it; anyone else sees a
//    "Help is for owners" screen. The tab bar's More › Help (btb_nav.js) also only shows for owners.
//  - To open Help to all staff again: set OWNERS_ONLY = false below. That one line changes all three.
// v1.0.0 — 2026-12-14: the small "?" button in the bottom-right corner of each staff page.
// Tapping it opens the Help page (help.html) at the part of the guide about the page you're on.
// To add it to a page: <script src="btb_help.js?v=1.2.4"></script> just before </body>.
// To point a page at another part of the guide, change its line in SECTIONS (the names are the section ids in help.html).
(function(){
  if (window.__btbHelp) return; window.__btbHelp = true;
  var OWNERS_ONLY = true;
  window.BTB_HELP_OWNERS_ONLY = OWNERS_ONLY;
  var SB = 'https://dcksohetvlonijtcbjwe.supabase.co';
  var ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRja3NvaGV0dmxvbmlqdGNiandlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4NTQ1NzgsImV4cCI6MjA5NjQzMDU3OH0.M_oDB2e0upZUYZijNmigsmXtcKaAFx8iF-nn5FZUkzk';
  var SECTIONS = {
    'btb_app.html':'calendar-and-bookings', '':'calendar-and-bookings',
    'staff_portal.html':'staff-portal', 'pos.html':'pos', 'task_hub.html':'task-hub',
    'front_desk.html':'front-desk-screen', 'control_room.html':'control-room',
    'clients.html':'clients', 'clients_mobile.html':'clients', 'client_profile.html':'clients',
    'reports.html':'reports', 'invoices.html':'invoices', 'receipt_capture.html':'receipts',
    'activity_log.html':'activity-log', 'smart_devices.html':'plugs-cameras',
    'site_faqs.html':'settings', 'site_reviews.html':'settings', 'site_rooms.html':'settings'
  };
  // pages with a bar along the bottom: sit the button above it
  var RAISED = { 'staff_portal.html':1, 'task_hub.html':1 };
  // pages with no "?" button: help is under More › Help instead (btb_nav.js), opening at this page's part of the guide
  var NO_BUTTON = { 'pos.html':1, 'receipt_capture.html':1 };
  // screens inside a page where the "?" button is hidden while they're open (the button stays on the rest of the page)
  var HIDE_WHILE = ['#pStatuses.open', '#pBusiness.open', '#pSiteText.open', '#pConfig.open', '#pRoles.open', '#pPageText.open']; // BtB App › Settings
  var page = (location.pathname.split('/').pop() || '').toLowerCase();
  var sec = SECTIONS[page] || '';
  var isHelpPage = page === 'help.html';
  if (NO_BUTTON[page]) window.BTB_HELP_HREF = 'help.html' + (sec ? '#' + sec : '');

  function session(){ try { return JSON.parse(localStorage.getItem('btb_staff_session') || 'null'); } catch (e) { return null; } }
  // Is the signed-in login an owner? true / false, or null when it can't be told (signed out, offline).
  // Kept for the browser tab (sessionStorage btb_owner_check) so it's asked once per login.
  var ownerFor = null, owner = null, asking = false;
  try { var c = JSON.parse(sessionStorage.getItem('btb_owner_check') || 'null'); if (c) { ownerFor = c.token; owner = c.owner; } } catch (e) {}
  window.__btbOwner = null;
  function checkOwner(done){
    var s = session();
    if (!s || !s.token || (s.expiresAt && s.expiresAt < Date.now() - 60000)) { window.__btbOwner = null; done(null); return; }
    if (s.token === ownerFor && owner !== null) { window.__btbOwner = owner; done(owner); return; }
    if (asking) { done(null); return; }
    asking = true;
    fetch(SB + '/functions/v1/btb-admin', { method:'POST',
      headers:{ 'Content-Type':'application/json', Authorization:'Bearer ' + s.token, apikey:ANON },
      body: JSON.stringify({ action:'get_my_role' }) })
      .then(function(r){ if (!r.ok) throw 0; return r.json(); })
      .then(function(role){
        if (!role || !role.id) return false;
        return fetch(SB + '/rest/v1/staff?user_role_id=eq.' + encodeURIComponent(role.id) + '&select=is_owner',
          { headers:{ apikey:ANON, Authorization:'Bearer ' + s.token } })
          .then(function(r){ if (!r.ok) throw 0; return r.json(); })
          .then(function(rows){ return !!(rows[0] && rows[0].is_owner); });
      })
      .then(function(o){
        owner = o; ownerFor = s.token; window.__btbOwner = o;
        try { sessionStorage.setItem('btb_owner_check', JSON.stringify({ token:s.token, owner:o })); } catch (e) {}
        asking = false; done(o);
      })
      .catch(function(){ asking = false; done(null); });
  }

  // ---- the "?" button on staff pages ----
  function add(){
    if (NO_BUTTON[page] || document.getElementById('btbHelpBtn')) return;
    var st = document.createElement('style');
    st.textContent = '#btbHelpBtn{position:fixed;right:12px;bottom:' + (RAISED[page] ? 78 : 12) + 'px;z-index:800;width:34px;height:34px;border-radius:50%;' +
      'background:#1a1035;color:#fff;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35);font:800 18px/30px -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;' +
      'text-align:center;text-decoration:none;opacity:.9}#btbHelpBtn:hover{opacity:1;background:#07b4c5;color:#1a1035}@media print{#btbHelpBtn{display:none}}' +
      HIDE_WHILE.map(function(q){ return 'body:has(' + q + ') #btbHelpBtn{display:none!important}'; }).join('');
    document.head.appendChild(st);
    var a = document.createElement('a');
    a.id = 'btbHelpBtn'; a.href = 'help.html' + (sec ? '#' + sec : ''); a.textContent = '?';
    a.title = 'Help: how this page works'; a.setAttribute('aria-label', 'Help: how this page works');
    document.body.appendChild(a);
  }
  function syncButton(){
    if (!OWNERS_ONLY) { add(); return; }
    checkOwner(function(o){
      var b = document.getElementById('btbHelpBtn');
      if (o === true) { if (!b) add(); else b.style.display = ''; }
      else if (b) b.style.display = 'none';
      // any other link to Help on the page (e.g. Task Hub's phone menu) follows the same rule
      document.querySelectorAll('a[href^="help.html"]').forEach(function(l){ if (l.id !== 'btbHelpBtn') l.style.display = o === true ? '' : 'none'; });
    });
  }

  // ---- the lock on help.html ----
  var lock = null;
  function showLock(msg, withSignIn){
    if (!lock) {
      lock = document.createElement('div'); lock.id = 'btbHelpLock';
      lock.setAttribute('style', 'position:fixed;inset:0;z-index:2147483600;background:#1a1035;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;font-family:system-ui,-apple-system,Segoe UI,sans-serif');
      document.body.appendChild(lock);
    }
    lock.innerHTML = '<div style="max-width:360px;text-align:center"><div style="font-size:44px;margin-bottom:10px">🔒</div>'
      + '<div style="font-size:20px;font-weight:700;margin-bottom:8px">Help is for owners at the moment</div>'
      + '<div style="font-size:15px;margin-bottom:20px;color:#e5e7eb">' + msg + '</div>'
      + '<a href="btb_app.html" style="display:block;background:#07b4c5;color:#1a1035;text-decoration:none;padding:12px;border-radius:10px;font-weight:700">'
      + (withSignIn ? 'Sign in to the BtB App' : 'Go to the BtB App') + '</a></div>';
    lock.style.display = 'flex';
  }
  function syncLock(){
    if (!lock || lock.style.display === 'none') { if (window.__btbOwner !== true) showLock('Checking your login…', false); }
    checkOwner(function(o){
      if (o === true) { if (lock) lock.style.display = 'none'; return; }
      var s = session();
      if (!s || !s.token) showLock('Sign in as an owner to read the staff guide.', true);
      else if (o === false) showLock('Ask Keren or Joolz if you need something from the guide.', false);
      else showLock('Checking your login… If this stays, check the internet and try again.', false);
    });
  }

  function start(){
    if (isHelpPage) {
      if (!OWNERS_ONLY) return;
      syncLock(); setInterval(syncLock, 3000);
      window.addEventListener('storage', function(e){ if (e.key === 'btb_staff_session') syncLock(); });
      return;
    }
    syncButton(); if (OWNERS_ONLY) setInterval(syncButton, 5000);
    window.addEventListener('storage', function(e){ if (e.key === 'btb_staff_session') syncButton(); });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
