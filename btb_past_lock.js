// btb_past_lock.js v1.0.1 (2 Jan 2027: says what the code is called in your app, as new set-ups are called 'BtB app' and do for signing in too)
// v1.0.0 (26 Dec 2026): the code lock on past customers (Keren picked it on 26 Dec 2026).
// Past customers' details open for an hour when Keren or Joolz types the 6-number code from their authenticator app.
// The database does the locking (sql/2026-12-26_past_customer_lock.sql). This file is only the button, the code box,
// the set-up screen and a few helpers the staff pages share:
//   btbPast.find(email, phone)  the id of an existing customer with that exact email or phone (locked ones too), or null
//   btbPast.fill(rows)          booking rows: puts back old notes this login may see, and labels locked ones '🔒 Past customer'
//   btbPast.history(ids)        'Played before' for bookings: { bookingId: {times, games:[…], client_notes} }
//   btbPast.historyHtml(h)      the same as a line of text for a booking card
//   btbPast.open()              the code box
// If the lock isn't in the database yet, every part quietly does what the pages did before.
(function () {
  const SB = 'https://dcksohetvlonijtcbjwe.supabase.co';
  const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRja3NvaGV0dmxvbmlqdGNiandlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4NTQ1NzgsImV4cCI6MjA5NjQzMDU3OH0.M_oDB2e0upZUYZijNmigsmXtcKaAFx8iF-nn5FZUkzk';
  const LABEL = '🔒 Past customer';
  const PAGE = (location.pathname.split('/').pop() || '').toLowerCase();
  // pages that always show the bar at the top; on the others it only shows once a locked customer is on the screen
  const ALWAYS = ['clients.html', 'clients_mobile.html', 'client_profile.html', 'activity_log.html'];
  const session = () => { try { return JSON.parse(localStorage.getItem('btb_staff_session') || 'null'); } catch (e) { return null; } };
  const head = () => ({ 'Content-Type': 'application/json', apikey: ANON, Authorization: 'Bearer ' + ((session() || {}).token || ANON) });
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const time = (iso) => new Date(iso).toLocaleTimeString('en-NZ', { hour: 'numeric', minute: '2-digit', timeZone: 'Pacific/Auckland' });
  async function rpc(name, body) {
    const r = await fetch(SB + '/rest/v1/rpc/' + name, { method: 'POST', headers: head(), body: JSON.stringify(body || {}) });
    const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {}
    if (!r.ok) { const er = new Error((d && d.message) || ('Error ' + r.status)); er.status = r.status; er.missing = r.status === 404 || (d && d.code === 'PGRST202'); throw er; }
    return d;
  }

  // ---------- helpers for the pages ----------
  const nz = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland' }).format(d);
  const likeSafe = (s) => encodeURIComponent(s.replace(/[\\%_*]/g, '\\$&'));
  async function find(email, phone) {
    email = String(email || '').trim(); phone = String(phone || '').trim();
    if (!email && !phone) return null;
    try { return (await rpc('staff_find_client_id', { p_email: email || null, p_phone: email ? null : phone })) || null; }
    catch (e) {
      if (!e.missing) throw e;
      // before the lock is in the database: look the way the pages always did
      const r = await fetch(SB + '/rest/v1/clients?' + (email ? 'email=ilike.' + likeSafe(email) : 'phone=eq.' + encodeURIComponent(phone)) + '&select=id', { headers: head() });
      if (!r.ok) throw new Error(await r.text());
      const rows = await r.json(); return rows.length ? rows[0].id : null;
    }
  }
  const FIELDS = ['notes_when_booked', 'staff_notes', 'gm_notes', 'name_of_special_person', 'age_of_special_person', 'venue_address', 'venue_contact_phone', 'deposit_ref', 'photo_group_name'];
  const blank = (v) => v == null || v === '' || v === '[]';
  async function fill(rows) {
    if (!Array.isArray(rows) || !rows.length) return rows;
    const since = nz(new Date(Date.now() - 30 * 86400000));
    const old = rows.filter((r) => r && r.id && r.booking_date && r.booking_date < since && blank(r.notes_when_booked));
    if (!old.length) return rows;
    const priv = {};
    try {
      for (let i = 0; i < old.length; i += 100) {
        const r = await fetch(SB + '/rest/v1/booking_private?booking_id=in.(' + old.slice(i, i + 100).map((x) => x.id).join(',') + ')', { headers: head() });
        if (!r.ok) break;
        (await r.json()).forEach((p) => { priv[p.booking_id] = p; });
      }
    } catch (e) { /* offline: the page shows what it has */ }
    const st = await status().catch(() => null);
    let locked = 0;
    old.forEach((r) => {
      const p = priv[r.id];
      if (p) { FIELDS.forEach((f) => { if (blank(r[f]) && !blank(p[f])) r[f] = p[f]; }); return; }
      if (r.clients || !('clients' in r) || !st || !st.enabled || st.unlocked) return;
      r.clients = { first_name: LABEL, last_name: null, email: null, phone: null, company: null };
      r.pastLocked = true; locked++;
    });
    if (locked) { wantBar = true; bar(); }
    return rows;
  }
  async function history(ids) {
    ids = [...new Set((ids || []).filter(Boolean))]; const out = {};
    if (!ids.length) return out;
    try { ((await rpc('booking_history', { p_ids: ids.slice(0, 300) })) || []).forEach((h) => { out[h.booking_id] = h; }); } catch (e) { if (!e.missing) console.warn('Played before:', e.message); }
    return out;
  }
  function historyHtml(h) {
    if (!h) return '';
    const day = (d) => new Date(d + 'T12:00').toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' });
    const games = (h.games || []).slice(0, 6).map((g) => esc(g.game || 'A game') + ' (' + esc(day(g.date)) + (g.time_taken ? ', ' + esc(g.time_taken) + ' min' : '') + (g.clues != null ? ', ' + esc(g.clues) + ' clue' + (g.clues === 1 ? '' : 's') : '') + ')' + (g.notes ? ': ' + esc(g.notes) : ''));
    return (h.times ? '<b>👋 Played before' + (h.times > 1 ? ' (' + h.times + ' games)' : '') + ':</b> ' + games.join(' · ') : '')
      + (h.client_notes ? (h.times ? '<br>' : '') + '<b>About this group:</b> ' + esc(h.client_notes) : '');
  }

  // ---------- is it on, and is it open? ----------
  let cached = null, cachedFor = '', asking = null;
  async function status(fresh) {
    const s = session(); if (!s || !s.token) return null;
    if (!fresh && cached && cachedFor === s.token && Date.now() - cached.at < 60000) return cached.v;
    if (asking && !fresh) return asking;
    asking = rpc('past_lock_status').then((v) => { cached = { v, at: Date.now() }; cachedFor = s.token; return v; })
      .catch((e) => { if (e.missing) { cached = { v: null, at: Date.now() }; cachedFor = s.token; return null; } throw e; }).finally(() => { asking = null; });
    return asking;
  }

  // ---------- the bar at the top of the page ----------
  const css = '.bpl-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px 14px;background:#fff7ed;color:#111827;border-bottom:2px solid #c2410c;font:600 15px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;flex:none}'
    + '.bpl-bar.open{background:#ecfdf5;border-bottom-color:#15803d}.bpl-bar>span{flex:1 1 200px;min-width:0}'
    + '.bpl-btn{min-height:44px;padding:0 16px;border-radius:10px;border:2px solid #1a1035;background:#1a1035;color:#fff;font:700 15px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;cursor:pointer;touch-action:manipulation}'
    + '.bpl-btn.lite{background:#fff;color:#111827;border-color:#374151}.bpl-btn:disabled{opacity:.6;cursor:default}'
    + '.bpl-btn:focus-visible,.bpl-code:focus-visible,.bpl-in:focus-visible{outline:3px solid #07b4c5;outline-offset:2px}'
    + '.bpl-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(17,24,39,.7);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:20px 14px}'
    + '.bpl-box{width:100%;max-width:440px;margin:auto;background:#fff;color:#111827;border-radius:18px;padding:18px;font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left;box-sizing:border-box}'
    + '.bpl-box h2{margin:0 0 8px;font-size:21px;line-height:1.25;color:#111827}.bpl-box p{margin:0 0 12px;color:#111827}'
    + '.bpl-code{width:100%;box-sizing:border-box;font-size:32px;letter-spacing:8px;text-align:center;padding:12px;border:2px solid #374151;border-radius:12px;color:#111827;background:#fff;font-variant-numeric:tabular-nums}'
    + '.bpl-in{width:100%;box-sizing:border-box;font-size:16px;padding:12px;border:2px solid #374151;border-radius:10px;color:#111827;background:#fff;margin:4px 0 12px}'
    + '.bpl-msg{min-height:22px;margin:8px 0;font-weight:600;color:#b91c1c}.bpl-row{display:flex;gap:10px;flex-wrap:wrap}.bpl-row .bpl-btn{flex:1 1 130px}'
    + '.bpl-qr{display:block;width:220px;height:220px;margin:0 auto 12px;background:#fff}.bpl-key{font:700 17px/1.6 ui-monospace,Consolas,monospace;word-break:break-word;background:#f3f4f6;border-radius:10px;padding:10px;text-align:center;user-select:all;color:#111827;margin-bottom:12px}'
    + '.bpl-step{font-weight:700;margin:14px 0 6px}.bpl-dev{display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid #d1d5db}.bpl-dev span{flex:1}';
  function style() { if (document.getElementById('bplCss')) return; const s = document.createElement('style'); s.id = 'bplCss'; s.textContent = css; document.head.appendChild(s); }
  let wantBar = ALWAYS.includes(PAGE), timer = null;
  function place(el) {
    const holder = document.getElementById('btbPastBar'); if (holder) { holder.appendChild(el); return true; }
    const top = document.querySelector('.topbar') || document.querySelector('.app-header') || document.querySelector('div.header') || document.querySelector('header'); if (!top) return false;
    top.insertAdjacentElement('afterend', el); return true;
  }
  async function bar(fresh) {
    if (!wantBar) return;
    let st; try { st = await status(fresh); } catch (e) { return; }
    const was = document.getElementById('bplBar'); clearTimeout(timer);
    let cls = '', txt = '', btns = '';
    const b = (a, t, lite) => '<button type="button" class="bpl-btn' + (lite ? ' lite' : '') + '" data-bpl="' + a + '">' + t + '</button>';
    if (!st || (st.locked == null && !st.owner)) { if (was) was.remove(); return; }
    const mine = (st.devices || []).length;
    if (!st.enabled) {
      if (!st.owner || !ALWAYS.includes(PAGE) || PAGE === 'activity_log.html') { if (was) was.remove(); return; }
      if (mine) { cls = 'open'; txt = '✓ Your code for past customers is ready. The lock isn\'t on yet.'; btns = b('devices', 'My devices', 1); }
      else { txt = '🔒 Past customers are getting a code lock. Set up your code first.'; btns = b('setup', 'Set up my code'); }
    } else if (st.unlocked) {
      cls = 'open'; txt = '🔓 Past customers are open until ' + esc(time(st.until)) + '.';
      btns = b('lock', 'Lock now') + b('devices', 'My devices', 1);
      timer = setTimeout(async () => {
        const a = document.activeElement, typing = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName);
        if (!typing && !document.querySelector('.bpl-ov')) location.reload(); else bar(true);
      }, Math.max(1000, new Date(st.until) - Date.now() + 1500));
    } else if (st.owner) {
      txt = '🔒 ' + (st.locked === 1 ? '1 past customer is' : st.locked + ' past customers are') + ' locked.'; btns = b('unlock', 'Unlock');
    } else txt = '🔒 Past customers are locked. Only Keren or Joolz can open them.';
    style();
    const el = was || document.createElement('div'); el.id = 'bplBar'; el.className = 'bpl-bar ' + cls; el.setAttribute('role', 'status');
    el.innerHTML = '<span>' + txt + '</span>' + btns;
    if (!was) place(el);
  }

  // ---------- the pop-up ----------
  let ov = null, back = null;
  function close() { if (ov) ov.remove(); ov = null; if (back && back.focus) try { back.focus(); } catch (e) {} back = null; }
  function box(html) {
    style(); if (!ov) { back = document.activeElement; ov = document.createElement('div'); ov.className = 'bpl-ov'; ov.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') close(); }); document.body.appendChild(ov); }
    ov.innerHTML = '<div class="bpl-box" role="dialog" aria-modal="true">' + html + '</div>'; return ov.firstChild;
  }
  const say = (m, good) => { const el = ov && ov.querySelector('.bpl-msg'); if (el) { el.textContent = m || ''; el.style.color = good ? '#15803d' : '#b91c1c'; } };
  const codeBox = '<input class="bpl-code" id="bplCode" type="text" inputmode="numeric" pattern="[0-9 ]*" maxlength="7" autocomplete="one-time-code" aria-label="6-number code">';
  function wireCode(send) {
    const c = ov.querySelector('#bplCode'); let busy = false;
    const go = async () => {
      if (busy) return; const v = c.value.replace(/\D/g, ''); if (v.length !== 6) { say('Type all 6 numbers.'); return; }
      busy = true; say('Checking…', true); ov.querySelectorAll('button').forEach((x) => { x.disabled = true; });
      let r; try { r = await send(v); } catch (e) { r = { ok: false, msg: 'Could not check the code. Check the internet and try again.' }; }
      busy = false; if (!ov) return; ov.querySelectorAll('button').forEach((x) => { x.disabled = false; });
      if (r && r.ok) return done(r);
      c.value = ''; c.focus(); say((r && r.msg) || 'That code didn\'t work.');
    };
    c.addEventListener('input', () => { if (c.value.replace(/\D/g, '').length === 6) go(); });
    c.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    ov.querySelector('[data-bpl="go"]').onclick = go; setTimeout(() => c.focus(), 50);
  }
  let after = null;
  function done() { const f = after; after = null; close(); cached = null; if (f) f(); else location.reload(); }
  async function open(then) {
    after = typeof then === 'function' ? then : null;
    let st = null; try { st = await status(true); } catch (e) { alert('Could not reach the database. Check the internet and try again.'); return; }
    if (!st) return;
    if (!st.owner) { alert('Only Keren or Joolz can open past customers.'); return; }
    if (!(st.devices || []).length) { setup(); return; }
    if (st.unlocked && !after) { devices(); return; }
    if (st.unlocked) { done(); return; }
    box('<h2>🔒 Past customers</h2><p>Open your authenticator app, find ' + [...new Set(st.devices.map((d) => d.entry || 'BtB past customers'))].map((n) => '<b>' + esc(n) + '</b>').join(' or ') + ' and type its 6 numbers.</p>' + codeBox
      + '<div class="bpl-msg" role="alert"></div><div class="bpl-row"><button type="button" class="bpl-btn lite" data-bpl="close">Cancel</button><button type="button" class="bpl-btn" data-bpl="go">Unlock</button></div>'
      + '<p style="margin:12px 0 0">They stay open on this device for an hour, then lock again.</p>');
    wireCode((v) => rpc('past_lock_unlock', { p_code: v }));
  }
  function loadQr() {
    return window.qrcode ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'btb_qr.js?v=1.0.0'; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  }
  function setup() {
    const guess = /iPad|Tablet/i.test(navigator.userAgent) ? 'Tablet' : 'Phone';
    box('<h2>Set up your code</h2><p>You need an authenticator app, like Google Authenticator. Use the same one as for your other 2-step logins.</p>'
      + '<label for="bplLabel" style="font-weight:700">Which device is the app on?</label><input class="bpl-in" id="bplLabel" maxlength="40" value="' + guess + '">'
      + '<div class="bpl-msg" role="alert"></div><div class="bpl-row"><button type="button" class="bpl-btn lite" data-bpl="close">Cancel</button><button type="button" class="bpl-btn" data-bpl="next">Next</button></div>');
    ov.querySelector('[data-bpl="next"]').onclick = async (e) => {
      const btn = e.currentTarget; btn.disabled = true; let r;
      try { r = await rpc('past_lock_add_device', { p_label: ov.querySelector('#bplLabel').value }); } catch (er) { r = { msg: 'Could not start. Check the internet and try again.' }; }
      if (!ov) return; btn.disabled = false; if (!r || !r.ok) { say((r && r.msg) || 'Could not start.'); return; }
      showKey(r);
    };
  }
  async function showKey(r) {
    box('<h2>Add it to your app</h2><div class="bpl-step">1. In the authenticator app, press + and scan this square</div><canvas class="bpl-qr" id="bplQr" width="440" height="440" role="img" aria-label="Square code to scan"></canvas>'
      + '<p><b>App on this same phone?</b> <a id="bplLink" style="color:#0e7490;font-weight:700">Tap here to add it</a>. Or choose "Enter a setup key" in the app and type:</p>'
      + '<div class="bpl-key">' + esc(r.key.replace(/(.{4})/g, '$1 ').trim()) + '</div>'
      + '<div class="bpl-step">2. Type the 6 numbers the app shows</div>' + codeBox + '<div class="bpl-msg" role="alert"></div>'
      + '<div class="bpl-row"><button type="button" class="bpl-btn lite" data-bpl="close">Cancel</button><button type="button" class="bpl-btn" data-bpl="go">Finish</button></div>'
      + '<p style="margin:12px 0 0">Don\'t share this screen or take a photo of it. Anyone with the square could make your codes.</p>');
    ov.querySelector('#bplLink').href = r.uri;
    wireCode((v) => rpc('past_lock_confirm_device', { p_id: r.id, p_code: v }));
    try {
      await loadQr(); const q = window.qrcode(0, 'M'); q.addData(r.uri); q.make();
      const c = ov && ov.querySelector('#bplQr'); if (!c) return; const n = q.getModuleCount() + 8, u = Math.floor(440 / n), off = Math.floor((440 - u * n) / 2) + u * 4, x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, 440, 440); x.fillStyle = '#000';
      for (let i = 0; i < n - 8; i++) for (let j = 0; j < n - 8; j++) if (q.isDark(i, j)) x.fillRect(off + j * u, off + i * u, u, u);
    } catch (e) { const c = ov && ov.querySelector('#bplQr'); if (c) c.outerHTML = '<p>The square could not be drawn. Use the setup key below.</p>'; }
  }
  async function devices() {
    let st = null; try { st = await status(true); } catch (e) {} if (!st) return;
    const list = (st.devices || []).map((d) => '<div class="bpl-dev"><span><b>' + esc(d.label) + '</b><br>Added ' + esc(new Date(d.added).toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Pacific/Auckland' })) + '</span>'
      + (st.unlocked && st.devices.length > 1 ? '<button type="button" class="bpl-btn lite" data-bpl-remove="' + esc(d.id) + '" data-name="' + esc(d.label) + '">Remove</button>' : '') + '</div>').join('');
    box('<h2>Your devices</h2><p>' + (st.devices.length === 1 ? 'Add a second device, like a tablet, in case you lose this one.' : 'Any of these can make your code.') + '</p>' + list
      + '<div class="bpl-msg" role="alert"></div><div class="bpl-row"><button type="button" class="bpl-btn lite" data-bpl="close">Close</button><button type="button" class="bpl-btn" data-bpl="add">Add a device</button></div>');
    ov.querySelector('[data-bpl="add"]').onclick = () => { if (st.unlocked) setup(); else askFirst(setup); };
    ov.querySelectorAll('[data-bpl-remove]').forEach((x) => { x.onclick = async () => {
      if (!confirm('Remove "' + x.dataset.name + '"? Its codes will stop working.')) return;
      let r; try { r = await rpc('past_lock_remove_device', { p_id: x.dataset.bplRemove }); } catch (e) { r = { msg: 'Could not remove it. Try again.' }; }
      if (r && r.ok) devices(); else say((r && r.msg) || 'Could not remove it.');
    }; });
  }
  // the lock is off but a code is needed to add another device
  function askFirst(then) {
    after = then;
    box('<h2>Type your code first</h2><p>Use the 6 numbers from the device you already set up.</p>' + codeBox + '<div class="bpl-msg" role="alert"></div><div class="bpl-row"><button type="button" class="bpl-btn lite" data-bpl="close">Cancel</button><button type="button" class="bpl-btn" data-bpl="go">Next</button></div>');
    wireCode((v) => rpc('past_lock_unlock', { p_code: v }));
  }
  document.addEventListener('click', async (e) => {
    const t = e.target.closest && e.target.closest('[data-bpl]'); if (!t) return; const a = t.dataset.bpl;
    if (a === 'close') { after = null; close(); bar(true); }
    else if (a === 'unlock') open(); else if (a === 'setup') setup(); else if (a === 'devices') devices();
    else if (a === 'lock') { t.disabled = true; try { await rpc('past_lock_lock'); location.reload(); } catch (er) { t.disabled = false; alert('Could not lock. Check the internet and try again.'); } }
  });

  // show the bar as soon as someone is signed in, and keep it right
  let lastTok = null;
  setInterval(() => { const s = session(), k = s && s.token; if (k !== lastTok) { lastTok = k; if (k) setTimeout(() => bar(), 400); else { const w = document.getElementById('bplBar'); if (w) w.remove(); } } }, 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && document.getElementById('bplBar')) bar(true); });

  window.btbPast = { find, fill, history, historyHtml, open, status, bar, LABEL };
})();
