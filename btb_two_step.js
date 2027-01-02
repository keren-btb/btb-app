/* btb_two_step.js v1.0.0 (2 Jan 2027): the 6-number sign-in code for admin logins (Keren picked Option A on 2 Jan 2027;
   made to be easy for Joolz). Only fetched when it's needed: btb_role.js loads it when the database says a sign-in needs its
   code, and btb_nav.js when More > Sign-in code is opened. Staff logins never load it.
     btbCode.ask(token)  makes sure this sign-in has its code: a remembered phone or computer goes straight in, otherwise the
                         code box shows. Gives back true once in. (Sign out is the other way out of the box.)
     btbCode.open()      the Sign-in code screen: phones that make the codes, devices that aren't asked, helping someone in
   The database does the refusing and the checking (sql/2027-01-02_sign_in_code.sql); this file is only the screens.
   What is kept on a remembered device: a long random key in localStorage ('btb_device_' + the login's id). It is no use without
   the password, and stops working when the device is forgotten on the Sign-in code screen or its time is up. */
(function () {
  if (window.btbCode) return;
  const SB = 'https://dcksohetvlonijtcbjwe.supabase.co';
  const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRja3NvaGV0dmxvbmlqdGNiandlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4NTQ1NzgsImV4cCI6MjA5NjQzMDU3OH0.M_oDB2e0upZUYZijNmigsmXtcKaAFx8iF-nn5FZUkzk';
  const KEY = 'btb_staff_session', PENDING = 'btb_code_setup', TELL = 'btb_code_done';
  const ua = navigator.userAgent, touch = navigator.maxTouchPoints > 1;
  const IPHONE = /iPhone|iPod/.test(ua), IPAD = /iPad/.test(ua) || (/Macintosh/.test(ua) && touch), ANDROID = /Android/.test(ua);
  const APPLE = IPHONE || IPAD, HAND = APPLE || ANDROID;
  const DEVICE = IPHONE ? 'iPhone' : IPAD ? 'iPad' : ANDROID ? (/Mobile/.test(ua) ? 'Android phone' : 'Android tablet') : /Windows/.test(ua) ? 'Windows computer' : /Macintosh/.test(ua) ? 'Mac' : 'computer';
  const LABEL = DEVICE[0].toUpperCase() + DEVICE.slice(1) + (/Edg\//.test(ua) ? ', Edge' : /OPR\//.test(ua) ? ', Opera' : /SamsungBrowser/.test(ua) ? ', Samsung Internet' : /CriOS|Chrome\//.test(ua) ? ', Chrome' : /FxiOS|Firefox\//.test(ua) ? ', Firefox' : /Safari\//.test(ua) ? ', Safari' : '');
  const get = (s, k) => { try { return s.getItem(k); } catch (e) { return null; } }, put = (s, k, v) => { try { if (v == null) s.removeItem(k); else s.setItem(k, v); } catch (e) {} };
  const session = () => { try { return JSON.parse(get(localStorage, KEY) || 'null'); } catch (e) { return null; } };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const day = (d) => new Date(d).toLocaleDateString('en-NZ', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Pacific/Auckland' });
  const list = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' or ' + a[a.length - 1] : a[0] || '');
  const uidOf = (t) => { try { return JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).sub; } catch (e) { return ''; } };
  const shared = () => get(localStorage, 'btb_shared') === '1'; // the front desk login has been used in this browser (btb_role.js notes it)

  // The login being asked about: the one signing in now (not saved yet), or the saved one, whichever token is newest
  let asked = null;
  function token() { const s = session(); return asked && (!s || uidOf(asked) !== s.id) ? asked : (s && s.token) || asked || ANON; }
  async function rpc(name, body) {
    const r = await fetch(SB + '/rest/v1/rpc/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: 'Bearer ' + token() }, body: JSON.stringify(body || {}) });
    const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {}
    if (!r.ok) { const er = new Error((d && d.message) || ('Error ' + r.status)); er.status = r.status; throw er; }
    return d;
  }
  const trouble = (e) => (e && e.status === 401 ? 'This sign-in has run out. Tap Sign out, then sign in again.' : 'Could not check. Check the internet and try again.');

  // ---------- the look ----------
  const css = `.bts{border:0;padding:0;margin:auto;width:min(460px,calc(100vw - 24px));max-height:calc(100dvh - 24px);border-radius:20px;background:#fff;color:#111827;font:17px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left;box-sizing:border-box;overflow:auto;overscroll-behavior:contain}
.bts::backdrop{background:rgba(17,10,36,.8)}.bts.bts-lock::backdrop{background:#1a1035}
.bts *{box-sizing:border-box;letter-spacing:normal}.bts .bts-in{padding:20px 18px}
.bts h2{margin:0 0 8px;font-size:24px;line-height:1.2;font-weight:800;color:#1a1035}.bts h3{margin:22px 0 6px;font-size:18px;font-weight:800;color:#1a1035}
.bts p{margin:0 0 12px;color:#111827;font-size:17px}.bts a{color:#0b5563;font-weight:700}
.bts .bts-code{display:block;width:100%;height:68px;font:700 34px/1 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:9px;text-align:center;padding:0 6px;border:3px solid #1a1035;border-radius:14px;color:#111827;background:#fff;font-variant-numeric:tabular-nums}
.bts .bts-code:focus{outline:4px solid #07b4c5;outline-offset:1px}
.bts .bts-b{display:flex;align-items:center;justify-content:center;width:100%;min-height:54px;padding:10px 14px;margin:10px 0 0;border-radius:14px;border:2px solid #1a1035;background:#1a1035;color:#fff;font:800 18px/1.25 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center;text-decoration:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.bts a.bts-b{color:#fff}.bts .bts-b.bts-lite{background:#fff;color:#111827;border-color:#374151}.bts .bts-b.bts-sm{width:auto;min-height:44px;font-size:16px;margin:0;padding:6px 14px;flex:none}
.bts .bts-b:disabled{opacity:.55;cursor:default}.bts .bts-b:focus-visible,.bts summary:focus-visible,.bts .bts-tick:focus-within{outline:3px solid #07b4c5;outline-offset:2px}
.bts .bts-msg{margin:10px 0 0;font-weight:700;color:#a11616}.bts .bts-msg:empty{margin:0}.bts .bts-msg.bts-good{color:#1a1035}
.bts .bts-tick{display:flex;align-items:center;gap:12px;margin:0 0 14px;padding:10px 12px;border:2px solid #374151;border-radius:14px;cursor:pointer;min-height:56px;color:#111827;font-size:17px;line-height:1.3}
.bts .bts-tick input{background:#fff;width:28px;height:28px;flex:none;margin:0;accent-color:#1a1035}.bts .bts-tick b{display:block}
.bts details{margin:14px 0 0;border-top:2px solid #d1d5db;padding-top:6px}.bts summary{min-height:44px;display:flex;align-items:center;font-weight:800;cursor:pointer;color:#111827;list-style-position:inside}
.bts summary::before{content:'▸';margin-right:8px}.bts details[open]>summary::before{content:'▾'}.bts summary::-webkit-details-marker{display:none}
.bts .bts-row{display:flex;align-items:center;gap:10px;padding:12px 0;border-top:2px solid #e5e7eb}.bts .bts-row>span{flex:1;min-width:0;overflow-wrap:anywhere}.bts .bts-row small{display:block;font-size:15px;color:#374151}
.bts .bts-big{font:800 44px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:8px;text-align:center;padding:14px 0 14px 8px;margin:0 0 12px;background:#cdeff3;border-radius:14px;color:#1a1035;font-variant-numeric:tabular-nums}
.bts .bts-note{background:#cdeff3;border-radius:14px;padding:12px 14px;margin:0 0 14px;color:#111827;font-weight:600}.bts .bts-note.bts-warn{background:#fff3d6;border:2px solid #b45309}
.bts .bts-qr{display:block;width:230px;height:230px;max-width:100%;margin:6px auto 10px;background:#fff}
.bts .bts-key{font:700 18px/1.6 ui-monospace,Consolas,monospace;word-break:break-word;background:#f3f4f6;border-radius:10px;padding:10px;text-align:center;-webkit-user-select:all;user-select:all;color:#111827;margin:0 0 12px}
.bts .bts-st{font-weight:800;margin:16px 0 6px}`;

  // ---------- the pop-up (a <dialog>, so it sits above everything, the "choose a new password" screen too) ----------
  let dlg = null, locked = false, back = null, closed = null;
  function show(html, lock) {
    if (!document.getElementById('btsCss')) { const s = document.createElement('style'); s.id = 'btsCss'; s.textContent = css; document.head.appendChild(s); }
    if (!dlg) {
      back = document.activeElement; dlg = document.createElement('dialog'); dlg.className = 'bts'; dlg.id = 'btbCode';
      dlg.addEventListener('keydown', (e) => e.stopPropagation()); // the page's own keyboard shortcuts stay out of it
      dlg.addEventListener('cancel', (e) => { e.preventDefault(); if (!locked) shut(); });
      (document.body || document.documentElement).appendChild(dlg);
    }
    locked = !!lock; dlg.classList.toggle('bts-lock', locked);
    dlg.innerHTML = '<div class="bts-in">' + html + '</div>'; dlg.setAttribute('aria-label', (dlg.querySelector('h2') || {}).textContent || 'Sign-in code');
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else { dlg.setAttribute('open', ''); dlg.style.cssText = 'position:fixed;inset:0;z-index:2147483647'; } }
    dlg.scrollTop = 0; return dlg;
  }
  function shut() { if (!dlg) return; const d = dlg, f = closed; dlg = null; closed = null; locked = false; if (d.open && d.close) d.close(); d.remove(); if (back && back.focus) try { back.focus(); } catch (e) {} back = null; if (f) f(); }
  const $ = (q) => dlg && dlg.querySelector(q), on = (q, f) => { const el = $(q); if (el) el.onclick = f; };
  const say = (m, good) => { const el = $('.bts-msg'); if (el) { el.textContent = m || ''; el.classList.toggle('bts-good', !!good); } };
  const btn = (id, t, lite) => '<button type="button" class="bts-b' + (lite ? ' bts-lite' : '') + '" id="' + id + '">' + t + '</button>';
  const codeBox = '<input class="bts-code" id="btsCode" data-no-unsaved type="text" inputmode="numeric" pattern="[0-9 ]*" maxlength="7" autocomplete="one-time-code" aria-label="6-number code">';
  function tickBox(st) {
    const sh = shared(), pre = HAND && !sh;
    return '<label class="bts-tick"><input type="checkbox" id="btsKeep" data-no-unsaved' + (pre ? ' checked' : '') + '><span><b>Remember this ' + esc(DEVICE) + ' for ' + esc(st.days) + ' days</b>'
      + (sh ? 'This looks like the shop\'s shared computer, so leave this off.' : 'Only on your own phone or computer.') + '</span></label>';
  }
  // the code box: sends by itself once 6 numbers are in
  function wire(send, done) {
    const c = $('#btsCode'), go = $('#btsGo'); let busy = false;
    const run = async () => {
      if (busy || !dlg) return; const v = c.value.replace(/\D/g, ''); if (v.length !== 6) { say('Type all 6 numbers.'); c.focus(); return; }
      busy = true; say('Checking…', true); go.disabled = true; let r;
      try { r = await send(v, !!($('#btsKeep') || {}).checked); } catch (e) { r = { msg: trouble(e) }; }
      busy = false; if (!dlg || !c.isConnected) return; go.disabled = false;
      if (r && r.ok) { done(r); return; }
      c.value = ''; say((r && r.msg) || 'That code didn\'t work.'); if (!(r && r.wait)) c.focus();
    };
    c.addEventListener('input', () => { if (c.value.replace(/\D/g, '').length === 6) run(); });
    c.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); run(); } });
    go.onclick = run; setTimeout(() => { if (c.isConnected) c.focus(); }, 60);
  }
  const where = (st) => {
    const names = (st.entries || []).map((n) => '<b>' + esc(n) + '</b>').join(' or ');
    return APPLE ? 'Tap the box. Your ' + esc(DEVICE) + ' may offer the numbers above the keyboard. If not, open <b>Passwords</b>, then <b>Codes</b>.'
      : 'Open the app on your phone that makes your codes' + (names ? ' and find ' + names : '') + '.';
  };
  function passed(r) { // remember what the database gave back, and tell other open BtB pages
    const u = uidOf(token()); if (r.token && u) put(localStorage, 'btb_device_' + u, r.token);
    put(localStorage, TELL, String(Date.now()));
  }

  // ---------- asked for a code ----------
  let asking = null;
  function ask(t) {
    if (!asking) asking = doAsk(t).finally(() => { asking = null; });
    return asking;
  }
  async function doAsk(t) {
    asked = t; const u = uidOf(t), mine = get(localStorage, 'btb_device_' + u); let why = '';
    try {
      if (mine) {
        const r = await rpc('two_step_known_device', { p_token: mine });
        if (r && r.ok) return true;
        why = (r && r.why) || ''; if (why === 'forgotten') put(localStorage, 'btb_device_' + u, null);
      }
      if (await rpc('two_step_ok') === true) return true; // given on another tab meanwhile
    } catch (e) { /* no internet for a moment: the box says so when it's used */ }
    let st = null; try { st = await rpc('two_step_status'); } catch (e) {}
    st = st || { days: 90, setup: true, entries: [], helpers: ['another owner'] };
    return new Promise((ok) => askBox(st, why, ok));
  }
  function askBox(st, why, ok) {
    if (closed) closed = null;
    const who = list(st.helpers.length ? st.helpers : ['another owner']);
    const help = 'Ask ' + esc(who) + ' to open <b>More</b>, then <b>Sign-in code</b>, then <b>Help someone sign in</b>, and read you the 6 numbers it shows. Type them in this box.';
    show('<h2>Type your 6 numbers</h2>'
      + (why === 'run_out' ? '<p class="bts-note">It\'s been ' + esc(st.days) + ' days on this ' + esc(DEVICE) + ', so it\'s asking once more.</p>' : '')
      + '<p>' + (st.setup ? where(st) : 'Your login has no phone set up for codes yet. ' + help) + '</p>'
      + tickBox(st) + codeBox + '<div class="bts-msg" role="alert"></div>' + btn('btsGo', 'Sign in')
      + (st.setup ? '<details><summary>I can\'t get a code</summary><p>' + help + '</p></details>' : '')
      + btn('btsOut', 'Sign out', 1), true);
    const finish = (r) => { window.removeEventListener('storage', other); if (r) passed(r); shut(); ok(true); if (r && r.how === 'help') setTimeout(() => setup(st, true), 600); };
    // the code was given in another tab or window
    const other = async (e) => { if (e.key !== TELL || !dlg) return; try { if (await rpc('two_step_ok') === true) finish(null); } catch (er) {} };
    window.addEventListener('storage', other);
    wire((v, keep) => rpc('two_step_enter', { p_code: v, p_remember: keep, p_label: LABEL }), finish);
    on('#btsOut', () => { put(localStorage, KEY, null); location.reload(); });
  }
  // a code typed again, for something that needs one typed in the last few minutes
  function codeFirst(st, then, keep) {
    show('<h2>' + (keep ? 'Remember this ' + esc(DEVICE) : 'Type your 6 numbers first') + '</h2><p>' + where(st) + '</p>' + codeBox + '<div class="bts-msg" role="alert"></div>' + btn('btsGo', keep ? 'Remember it' : 'Next') + btn('btsBack', 'Back', 1));
    wire((v) => rpc('two_step_enter', { p_code: v, p_remember: !!keep, p_label: LABEL }), (r) => { passed(r); then(r); });
    on('#btsBack', () => open());
  }
  // runs something; if the database wants a code first, asks for it and runs it again
  async function act(st, call, then) {
    let r; try { r = await call(); } catch (e) { r = { msg: trouble(e) }; }
    if (r && r.need_code) { if (!st.setup) { setup(st); return; } codeFirst(st, () => act(st, call, then)); return; }
    if (r && r.ok) then(r); else { await open(); say((r && r.msg) || 'That didn\'t work. Try again.'); }
  }

  // ---------- setting up a phone that makes the codes ----------
  function loadQr() { return window.qrcode ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'btb_qr.js?v=1.0.0'; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  async function draw(uri) {
    const c = $('#btsQr'); if (!c) return;
    try {
      await loadQr(); const q = window.qrcode(0, 'M'); q.addData(uri); q.make(); if (!c.isConnected) return;
      const m = q.getModuleCount(), n = m + 8, s = Math.floor(460 / n), off = Math.floor((460 - s * n) / 2) + s * 4, x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, 460, 460); x.fillStyle = '#000';
      for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) if (q.isDark(i, j)) x.fillRect(off + j * s, off + i * s, s, s);
    } catch (e) { if (c.isConnected) c.outerHTML = '<p>The square could not be drawn. Use the setup key instead.</p>'; }
  }
  async function setup(st, afterHelp) {
    st = st || {};
    show('<h2>' + (afterHelp ? 'You\'re in. Now set up your phone' : st.setup ? 'Add another phone' : 'Set up your codes') + '</h2>'
      + '<p>' + (afterHelp ? 'Do this now, so that you can make your own numbers next time.' : 'Your phone will make 6 numbers that only you have. It takes about a minute.') + '</p>'
      + (HAND ? '<p>Are the codes going on this ' + esc(DEVICE) + '?</p>' : '<p>Have your phone with you.</p>')
      + '<div class="bts-msg" role="alert"></div>'
      + (HAND ? btn('btsHere', 'Yes, this ' + esc(DEVICE)) + btn('btsElse', 'No, a different phone', 1) : btn('btsElse', 'Next'))
      + btn('btsBack', afterHelp ? 'Not now' : 'Back', 1));
    const start = (here) => async () => {
      dlg.querySelectorAll('button').forEach((b) => { b.disabled = true; }); let r;
      try { r = await rpc('two_step_add_device', { p_label: here ? DEVICE[0].toUpperCase() + DEVICE.slice(1) : 'Phone' }); } catch (e) { r = { msg: trouble(e) }; }
      if (!dlg) return; dlg.querySelectorAll('button').forEach((b) => { b.disabled = false; });
      if (r && r.need_code) { codeFirst(st, () => { st.setup = true; setup(st); }); return; }
      if (!r || !r.ok) { say((r && r.msg) || 'Could not start. Try again.'); return; }
      put(sessionStorage, PENDING, JSON.stringify({ id: r.id, at: Date.now(), here, u: uidOf(token()) })); // not the secret, only which set-up it is
      addIt(st, r, here);
    };
    on('#btsHere', start(true)); on('#btsElse', start(false)); on('#btsBack', () => (afterHelp ? shut() : open()));
  }
  function addIt(st, r, here) {
    const key = '<p>Or choose to type a setup key in the app, and use this:</p><div class="bts-key">' + esc(r.key.replace(/(.{4})/g, '$1 ').trim()) + '</div>';
    const square = '<canvas class="bts-qr" id="btsQr" width="460" height="460" role="img" aria-label="Square to scan"></canvas>';
    let first;
    if (here && APPLE) {
      first = '<div class="bts-st">1. Tap this button</div><p>Your ' + esc(DEVICE) + ' asks which password it belongs to. Pick the one for <b>btbescaperooms.co.nz</b>, then come back here.</p>'
        + '<a class="bts-b" id="btsLink" href="' + esc(r.apple) + '">Add it to Passwords</a>'
        + '<details id="btsMore"><summary>Use a different app</summary><p><a href="' + esc(r.uri) + '">Open it in your codes app</a>.</p>' + key + '</details>';
    } else if (here) {
      first = '<div class="bts-st">1. Add it to your codes app</div><p>You need an app that makes codes, such as Microsoft Authenticator. Use the one you already have for other 2-step logins.</p>'
        + '<a class="bts-b" id="btsLink" href="' + esc(r.uri) + '">Open my codes app</a><details id="btsMore"><summary>Nothing opened?</summary>' + key + '</details>';
    } else {
      first = '<div class="bts-st">1. Scan this square with the phone</div><p>iPhone: point the Camera at it and tap what comes up. Android: open your codes app, such as Microsoft Authenticator, and press +.</p>' + square
        + '<details id="btsMore"><summary>Can\'t scan it?</summary>' + key + '</details><p style="margin-top:10px">Don\'t share this square or take a photo of it.</p>';
    }
    last(st, r.id, first, here); if (!here) draw(r.uri);
  }
  function last(st, id, first, here) {
    show('<h2>Set up your codes</h2>' + first + '<div class="bts-st">' + (first ? '2. ' : '') + 'Type the 6 numbers it shows</div>'
      + tickBox({ days: st.days || 90 }) + codeBox + '<div class="bts-msg" role="alert"></div>' + btn('btsGo', 'Finish') + btn('btsBack', first ? 'Cancel' : 'Start again', 1));
    wire((v, keep) => rpc('two_step_confirm_device', { p_id: id, p_code: v, p_remember: keep, p_label: LABEL }), (r) => { put(sessionStorage, PENDING, null); passed(r); finished(r); });
    if (here && first) { const c = $('#btsCode'); setTimeout(() => { if (c.isConnected) { c.blur(); dlg.scrollTop = 0; } }, 80); } // step 1 comes first: no keyboard over it yet
    on('#btsBack', () => { put(sessionStorage, PENDING, null); if (first) open(); else setup(st); });
  }
  function finished(r) {
    show('<h2>All done</h2><p class="bts-note">' + (r.token ? 'This ' + esc(DEVICE) + ' is remembered until ' + esc(day(r.until)) + '.' : 'Your codes work.') + '</p>'
      + '<p>On your other phones and computers: sign in, open <b>More</b>, then <b>Sign-in code</b>, and tap <b>Remember this device</b>. Then they won\'t stop you later.</p>' + btn('btsOk', 'OK'));
    on('#btsOk', shut);
  }

  // ---------- the Sign-in code screen ----------
  async function open() {
    if (asking) await asking; // the page is asking for a code right now: that comes first
    const u = (session() || {}).id;
    let p = null; try { p = JSON.parse(get(sessionStorage, PENDING) || 'null'); } catch (e) {}
    if (!dlg) show('<h2>Sign-in code</h2><p>One moment…</p>');
    let st = null, bad = ''; try { st = await rpc('two_step_status'); } catch (e) { bad = trouble(e); }
    if (!dlg) return;
    if (st && !st.ok) { await ask(token()); return open(); } // this sign-in's own code first
    if (!st || !st.devices) { show('<h2>Sign-in code</h2><p>' + esc(bad || 'This login doesn\'t use a sign-in code.') + '</p>' + btn('btsOk', 'Close')); on('#btsOk', shut); return; }
    // came back from the phone's Passwords app and the page had to load again: carry on at the numbers
    if (p && p.u === u && Date.now() - p.at < 55 * 60000) { last(st, p.id, '', p.here); return; }
    const here = st.known.find((k) => k.this), row = (a, b, c) => '<div class="bts-row"><span>' + a + (b ? '<small>' + b + '</small>' : '') + '</span>' + c + '</div>';
    const small = (what, id, t) => '<button type="button" class="bts-b bts-lite bts-sm" data-' + what + '="' + esc(id) + '">' + t + '</button>';
    show('<h2>Sign-in code</h2>'
      + (st.on && !st.guard ? '<p class="bts-note bts-warn">The check in the database is missing, so codes aren\'t protecting your login. Please tell Claude.</p>' : '')
      + '<p class="bts-note">' + (st.on ? 'It\'s on. A phone or computer that isn\'t remembered asks for 6 numbers when you sign in.' : 'It isn\'t switched on for you yet, so nothing asks for a code. You can get ready now.') + '</p>'
      + '<div class="bts-msg" role="alert"></div>'
      + (!st.setup ? '<h3>Your codes</h3><p>No phone is set up yet.</p>' + btn('btsSet', 'Set up my codes')
        : '<h3>This ' + esc(DEVICE) + '</h3>' + (here ? '<p>Remembered until ' + esc(day(here.until)) + '. It won\'t ask until then.</p>' : '<p>Not remembered.' + (shared() ? ' It looks like the shop\'s shared computer, so it\'s best left that way.' : '') + '</p>' + btn('btsRem', 'Remember this device', shared()))
          + '<h3>Phones that make your codes</h3>' + st.devices.map((d) => row('<b>' + esc(d.label) + '</b>', 'Added ' + esc(day(d.added)) + '. Called "' + esc(d.entry) + '" in the app.', st.devices.length > 1 ? small('drop', d.id, 'Remove') : '')).join('')
          + (st.devices.length === 1 ? '<p>Add a second one, in case this phone is lost.</p>' : '') + (st.devices.length < 4 ? btn('btsSet', 'Add another phone', 1) : '')
          + '<h3>Devices that don\'t ask</h3>' + (st.known.length ? st.known.map((k) => row('<b>' + esc(k.label) + '</b>' + (k.this ? ' (this one)' : ''), 'Until ' + esc(day(k.until)) + '. Last signed in ' + esc(day(k.used)) + '.', small('forget', k.id, 'Forget'))).join('') : '<p>None yet.</p>')
          + (st.widgets.length ? '<h3>BtB widgets on your Android phone</h3>' + st.widgets.map((w, i) => row('<b>Widgets' + (i ? ' ' + (i + 1) : '') + '</b>', (w.ok ? 'Let in. ' : 'Not let in yet. ') + 'Last updated ' + esc(day(w.used)) + '.', small(w.ok ? 'stop' : 'let', w.id, w.ok ? 'Stop' : 'Let in'))).join('') : '')
          + (st.owner && st.people && st.people.length ? '<h3>Help someone sign in</h3><p>If they can\'t get a code, read them 6 numbers.</p>'
            + st.people.map((x) => row('<b>' + esc(x.name) + '</b>', x.setup ? (x.on ? 'Asked for a code' : 'Set up, not switched on') : 'No phone set up yet', x.on ? small('help', x.id, 'Get numbers') : '') + (x.known && x.on ? row('', esc(x.name) + '\'s remembered devices: ' + esc(x.known), small('all', x.id, 'Forget them')) : '')).join('') : '')
          + (st.known.filter((k) => !k.this).length ? '<h3>Lost a phone or computer?</h3><p>This makes every other phone and computer of yours ask for a code again, widgets too.</p>' + btn('btsAll', 'Forget all my other devices', 1) : ''))
      + btn('btsOk', 'Close', st.setup ? 0 : 1));
    on('#btsOk', shut); on('#btsSet', () => setup(st));
    on('#btsRem', () => codeFirst(st, () => open(), true));
    on('#btsAll', () => { if (confirm('Every other phone and computer of yours will ask for a code again. OK?')) act(st, () => rpc('two_step_forget'), () => open()); });
    const each = (what, f) => dlg.querySelectorAll('[data-' + what + ']').forEach((b) => { b.onclick = () => f(b.getAttribute('data-' + what), b); });
    each('drop', (id) => { const d = st.devices.find((x) => x.id === id); if (confirm('Remove "' + d.label + '"? It won\'t make working codes any more.')) act(st, () => rpc('two_step_remove_device', { p_id: id }), () => open()); });
    each('forget', (id) => { const k = st.known.find((x) => x.id === id); if (confirm('"' + k.label + '" will ask for a code again. OK?')) act(st, () => rpc('two_step_forget', { p_id: id }), () => (k.this ? shut() : open())); });
    each('let', (id) => act(st, () => rpc('two_step_widgets', { p_session: id, p_allow: true }), () => open()));
    each('stop', (id) => act(st, () => rpc('two_step_widgets', { p_session: id, p_allow: false }), () => open()));
    each('all', (id) => { const x = st.people.find((y) => y.id === id); if (confirm('Every phone and computer of ' + x.name + '\'s will ask for a code again. OK?')) act(st, () => rpc('two_step_forget', { p_for: id }), () => open()); });
    each('help', (id) => act(st, () => rpc('two_step_help_code', { p_for: id }), (r) => {
      show('<h2>Numbers for ' + esc(r.name) + '</h2><p>Make sure it\'s really ' + esc(r.name) + ' asking, then read these out. They work once, for ' + esc(r.minutes) + ' minutes.</p><div class="bts-big">' + esc(r.code.slice(0, 3) + ' ' + r.code.slice(3)) + '</div><p>' + esc(r.name) + ' types them where it says "Type your 6 numbers".</p>' + btn('btsOk', 'Done'));
      on('#btsOk', () => open());
    }));
  }

  window.btbCode = { ask, open };
})();
