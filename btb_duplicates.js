// btb_duplicates.js v1.1.0 (29 Dec 2026): a merge keeps both email addresses, the one picked first and the other second.
// v1.0.0 (27 Dec 2026): customers who may be in Clients twice. Keren picked it on 27 Dec 2026.
// Casual game masters add each booking as a new customer (the app doesn't tell them who is already in Clients). When an
// owner opens the BtB App or Clients, a bar at the top says how many customers may be in twice. Check shows the two
// records next to each other: Merge, Not the same person, or Skip. A merge can be undone for 30 days.
// The database does the work and only answers owners (sql/2026-12-27_casual_bookings_and_merge.sql).
// If that isn't in the database yet, or the login isn't an owner, this file does nothing.
(function () {
  if (window.btbDuplicates) return;
  const SB = 'https://dcksohetvlonijtcbjwe.supabase.co';
  const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRja3NvaGV0dmxvbmlqdGNiandlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4NTQ1NzgsImV4cCI6MjA5NjQzMDU3OH0.M_oDB2e0upZUYZijNmigsmXtcKaAFx8iF-nn5FZUkzk';
  const PAGE = (location.pathname.split('/').pop() || '').toLowerCase();
  const ON_CLIENTS = /^clients/.test(PAGE);
  const LATER = 'btb_dup_later'; // the day Later was pressed on this device (BtB App only)
  const session = () => { try { return JSON.parse(localStorage.getItem('btb_staff_session') || 'null'); } catch (e) { return null; } };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland' }).format(new Date());
  const day = (d) => { const x = new Date(String(d).length === 10 ? d + 'T12:00' : (/Z$|[+-]\d\d:?\d\d$/.test(d) ? d : d + 'Z')); return isNaN(x) ? '' : x.toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', year: 'numeric' }); };
  const many = (n, one, more) => n + ' ' + (n === 1 ? one : more || one + 's');
  const nameOf = (c) => [c.first_name, c.last_name].filter(Boolean).join(' ').trim() || 'No name';
  const send = window.fetch.bind(window); // from before btb_unsaved.js, so a look-up here never counts as someone's save
  async function rpc(name, body) {
    const s = session();
    const r = await send(SB + '/rest/v1/rpc/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: 'Bearer ' + ((s || {}).token || ANON) }, body: JSON.stringify(body || {}) });
    const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {}
    if (!r.ok) { const er = new Error((d && d.message) || ('Error ' + r.status)); er.known = !!(d && d.code === 'P0001'); throw er; }
    return d;
  }

  const css = '.bdu-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;padding:10px 14px;background:#fff7ed;color:#111827;border-bottom:2px solid #c2410c;font:600 15px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;flex:none}'
    + '.bdu-bar.quiet{background:#fff;border-bottom-color:#9ca3af}.bdu-bar>span{flex:1 1 200px;min-width:0}'
    + '.bdu-btn{min-height:44px;padding:0 16px;border-radius:10px;border:2px solid #1a1035;background:#1a1035;color:#fff;font:700 15px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;cursor:pointer;touch-action:manipulation}'
    + '.bdu-btn.lite{background:#fff;color:#111827;border-color:#374151}.bdu-btn:disabled{opacity:.6;cursor:default}.bdu-btn:focus-visible,.bdu-pick:focus-within{outline:3px solid #07b4c5;outline-offset:2px}'
    + '.bdu-ov{position:fixed;inset:0;z-index:2147482000;background:rgba(17,24,39,.7);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:20px 12px}'
    + '.bdu-box{width:100%;max-width:760px;margin:auto;background:#fff;color:#111827;border-radius:18px;padding:18px;font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left;box-sizing:border-box}'
    + '.bdu-box h2{margin:0 0 6px;font-size:21px;line-height:1.25;color:#111827}.bdu-box p{margin:0 0 12px;color:#111827}.bdu-n{font-size:14px;font-weight:700;color:#374151;margin-bottom:2px}'
    + '.bdu-two{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}@media(max-width:600px){.bdu-two{grid-template-columns:1fr}}'
    + '.bdu-card{border:2px solid #9ca3af;border-radius:14px;padding:12px;min-width:0;overflow-wrap:anywhere}.bdu-card h3{margin:0 0 6px;font-size:15px;color:#111827}'
    + '.bdu-pick{display:flex;align-items:flex-start;gap:10px;min-height:44px;box-sizing:border-box;padding:8px 10px;margin:4px 0;border:2px solid #d1d5db;border-radius:10px;cursor:pointer;color:#111827}.bdu-pick.on{border-color:#15803d;background:#ecfdf5}'
    + '.bdu-pick input{width:20px;height:20px;margin:2px 0 0;flex:none;accent-color:#15803d}.bdu-pick b,.bdu-same b{display:block;font-size:13px;font-weight:600;color:#374151}.bdu-same{padding:8px 12px;margin:4px 0}'
    + '.bdu-more{margin:8px 0 0;padding:8px 0 0;border-top:1px solid #d1d5db;font-size:14px;color:#111827}.bdu-more div{margin:2px 0}'
    + '.bdu-msg{min-height:22px;margin:8px 0;font-weight:600;color:#b91c1c}.bdu-row{display:flex;gap:10px;flex-wrap:wrap}.bdu-row .bdu-btn{flex:1 1 150px}'
    + '.bdu-sum{border:2px solid #15803d;background:#ecfdf5;border-radius:14px;padding:12px;margin:12px 0;overflow-wrap:anywhere}.bdu-old{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid #d1d5db}.bdu-old span{flex:1;min-width:0;overflow-wrap:anywhere}';
  function style() { if (document.getElementById('bduCss')) return; const s = document.createElement('style'); s.id = 'bduCss'; s.textContent = css; document.head.appendChild(s); }

  // ---------- the bar at the top ----------
  function place(el) {
    const holder = document.getElementById('btbPastBar'); if (holder) { holder.appendChild(el); return true; }
    const top = document.querySelector('.topbar') || document.querySelector('.app-header') || document.querySelector('div.header') || document.querySelector('header'); if (!top) return false;
    top.insertAdjacentElement('afterend', el); return true;
  }
  let askedFor = '', askedAt = 0, busyBar = false;
  async function bar(fresh) {
    const s = session(), was = document.getElementById('bduBar');
    if (!s || !s.token || s.role !== 'admin') { if (was) was.remove(); askedFor = ''; return; }
    if (busyBar || document.hidden || (!fresh && askedFor === s.id && Date.now() - askedAt < 1800000)) return; // asks again after half an hour
    busyBar = true; askedAt = Date.now(); let n = null;
    try { n = await rpc('client_duplicate_count'); askedFor = s.id; } catch (e) { askedFor = s.id; } finally { busyBar = false; }
    const old = document.getElementById('bduBar');
    const later = !ON_CLIENTS && (() => { try { return localStorage.getItem(LATER) === today(); } catch (e) { return false; } })();
    const show = n && (n.pairs > 0 ? !later : ON_CLIENTS && n.merges > 0);
    if (!show) { if (old) old.remove(); return; }
    style(); const el = old || document.createElement('div'); el.id = 'bduBar'; el.className = 'bdu-bar' + (n.pairs ? '' : ' quiet'); el.setAttribute('role', 'status');
    el.innerHTML = n.pairs
      ? '<span>👥 ' + (n.pairs === 1 ? '1 customer may be in Clients twice.' : n.pairs + ' customers may be in Clients twice.') + '</span><button type="button" class="bdu-btn" data-bdu="open">Check</button>' + (ON_CLIENTS ? '' : '<button type="button" class="bdu-btn lite" data-bdu="later">Later</button>')
      : '<span>✓ No customers are in twice.</span><button type="button" class="bdu-btn lite" data-bdu="open">Recent merges</button>';
    el.querySelector('[data-bdu="open"]').onclick = open;
    const l = el.querySelector('[data-bdu="later"]'); if (l) l.onclick = () => { try { localStorage.setItem(LATER, today()); } catch (e) {} el.remove(); };
    if (!old) place(el);
  }

  // ---------- the box ----------
  let ov = null, back = null, data = null, at = 0, changed = false, takes = {}, done = 0;
  function close() { if (ov) ov.remove(); ov = null; if (changed) { changed = false; location.reload(); return; } bar(true); if (back && back.focus) try { back.focus(); } catch (e) {} back = null; }
  function box(html) {
    style();
    if (!ov) { back = document.activeElement; ov = document.createElement('div'); ov.className = 'bdu-ov'; ov.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Escape') close(); }); document.body.appendChild(ov); }
    ov.innerHTML = '<div class="bdu-box" role="dialog" aria-modal="true" aria-label="Customers who may be in twice" tabindex="-1">' + html + '</div>'; ov.scrollTop = 0;
    ov.querySelectorAll('[data-bdu="close"]').forEach((b) => { b.onclick = close; });
    try { ov.firstChild.focus(); } catch (e) {} return ov.firstChild;
  }
  const say = (m) => { const el = ov && ov.querySelector('.bdu-msg'); if (el) el.textContent = m || ''; };
  const plain = (e) => (e && e.known ? e.message : 'That didn\'t save. Check the internet and try again.');
  const btn = (a, t, lite) => '<button type="button" class="bdu-btn' + (lite ? ' lite' : '') + '" data-bdu="' + a + '">' + t + '</button>';
  const on = (a, f) => { const b = ov.querySelector('[data-bdu="' + a + '"]'); if (b) b.onclick = f; };
  async function act(f) {
    if (!ov) return; const bs = [...ov.querySelectorAll('button')]; bs.forEach((b) => { b.disabled = true; }); say('');
    try { await f(); } catch (e) { console.error('Duplicates:', e); bs.forEach((b) => { b.disabled = false; }); say(plain(e)); }
  }
  async function open() {
    box('<h2>Customers who may be in twice</h2><p>Loading…</p>');
    try { data = await rpc('client_duplicates'); } catch (e) { box('<h2>Customers who may be in twice</h2><p>Couldn\'t load them. Check the internet and try again.</p><div class="bdu-row">' + btn('close', 'Close', 1) + '</div>'); return; }
    at = 0; done = 0; draw();
  }
  const FIELDS = [['name', 'Name'], ['phone', 'Phone'], ['email', 'Email'], ['company', 'Company']];
  const val = (c, f) => (f === 'name' ? nameOf(c) : String(c[f] || '').trim());
  const digits = (p) => String(p || '').replace(/^\s*(\+\s*64|0064)\s*\(?0?\)?/, '0').replace(/\D/g, '');
  const same = (f, a, b) => (f === 'phone' ? digits(a) === digits(b) : a.toLowerCase() === b.toLowerCase());
  // the addresses the merged customer has, in order: the picked one, then the others (two are kept as addresses, any more go in the notes)
  function mails(p) {
    const out = []; [takes.email === 'two' && val(p.two, 'email') || val(p.one, 'email'), val(p.one, 'email'), val(p.two, 'email'), val(p.one, 'email2'), val(p.two, 'email2')]
      .forEach((m) => { if (m && !out.some((x) => x.toLowerCase() === m.toLowerCase())) out.push(m); }); return out;
  }
  function choice(p) { // which details differ (both filled in, so one has to be picked)
    return FIELDS.filter(([f]) => { const a = val(p.one, f), b = val(p.two, f); return a && b && !same(f, a, b); }).map(([f]) => f);
  }
  function card(c, which, diff, title) {
    const side = which === 'one' ? 'one' : 'two';
    const rows = FIELDS.map(([f, label]) => {
      const v = val(c, f); if (!v) return f === 'company' ? '' : '<div class="bdu-same"><b>' + label + '</b>None</div>';
      const more = f === 'email' && c.email2 ? '<div class="bdu-same"><b>Second email</b>' + esc(c.email2) + '</div>' : '';
      if (!diff.includes(f)) return '<div class="bdu-same"><b>' + label + '</b>' + esc(v) + '</div>' + more;
      const picked = (takes[f] || 'one') === side;
      return '<label class="bdu-pick' + (picked ? ' on' : '') + '"><input type="radio" data-no-unsaved name="bdu_' + f + '" value="' + side + '"' + (picked ? ' checked' : '') + '><span><b>' + label + '</b>' + esc(v) + '</span></label>' + more;
    }).join('');
    const got = [c.games ? many(c.games, 'booking') : 'No bookings', c.messages ? many(c.messages, 'message or note', 'messages and notes') : '', c.vouchers ? many(c.vouchers, 'voucher') : '', c.invoices ? many(c.invoices, 'invoice') : '', c.wishlist ? many(c.wishlist, 'wishlist entry', 'wishlist entries') : ''].filter(Boolean).join(', ');
    const bk = (c.bookings || []).map((b) => '<div>' + esc(day(b.date)) + ': ' + esc(b.game || 'A game') + (b.status && !/^(confirmed|completed)$/.test(b.status) ? ' (' + esc(String(b.status).replace(/_/g, ' ')) + ')' : '') + '</div>').join('');
    return '<div class="bdu-card"><h3>' + title + '</h3>' + rows + '<div class="bdu-more"><div>Added ' + esc(day(c.created_at)) + (c.added_by ? ' by ' + esc(c.added_by) : c.source === 'online' ? ' online' : '') + '</div><div><b>' + got + '</b></div>' + bk
      + (c.notes ? '<div><b>Notes:</b> ' + esc(c.notes).replace(/\n/g, '<br>') + '</div>' : '') + '</div></div>';
  }
  function merges() {
    const m = (data && data.merges) || []; if (!m.length) return '';
    return '<div style="margin-top:16px"><b>Merged in the last 30 days</b>' + m.map((x, i) => '<div class="bdu-old"><span>' + esc(x.name) + '<br><small style="color:#374151">' + esc(day(x.at)) + (x.by ? ' by ' + esc(x.by) : '') + '</small></span><button type="button" class="bdu-btn lite" data-undo="' + i + '">Undo</button></div>').join('') + '</div>';
  }
  function wireMerges() {
    ov.querySelectorAll('[data-undo]').forEach((b) => { b.onclick = () => { const x = data.merges[+b.dataset.undo]; if (!confirm('Undo this merge? ' + x.name + ' goes back to two customers, each with their own bookings.')) return; act(async () => { await rpc('undo_client_merge', { p_id: x.id }); changed = true; await open(); }); }; });
  }
  function draw(keepPicks) {
    const list = data.pairs || [];
    if (at >= list.length) {
      box('<h2>' + (list.length ? 'That\'s all of them' : 'No customers are in twice') + '</h2><p>' + (done ? many(done, 'customer') + ' merged.' : list.length ? 'Any you skipped will be here next time.' : 'You\'ll see a note at the top of the app when someone may be in twice.') + '</p>' + merges() + '<div class="bdu-msg" role="alert"></div><div class="bdu-row">' + btn('close', 'Close') + '</div>');
      wireMerges(); return;
    }
    const p = list[at]; if (!keepPicks) takes = {};
    const why = [p.same_email ? 'email' : '', p.same_phone ? 'phone' : '', p.same_name ? 'name' : ''].filter(Boolean);
    const head = '<div class="bdu-n">' + (at + 1) + ' of ' + list.length + '</div><h2>Is this the same person?</h2><p>They have the same ' + why.join(why.length === 3 ? ', ' : ' and ').replace(/, ([^,]*)$/, ' and $1') + '.</p>';
    if (p.one.locked || p.two.locked) {
      box(head + '<p>🔒 One of them is a past customer, so the details are locked.</p><div class="bdu-msg" role="alert"></div><div class="bdu-row">' + btn('close', 'Close', 1) + btn('skip', 'Skip', 1) + (window.btbPast && btbPast.open ? btn('unlock', 'Unlock past customers') : '') + '</div>');
      on('skip', () => { at++; draw(); }); on('unlock', () => { ov.style.zIndex = '1000'; btbPast.open(() => { if (ov) ov.style.zIndex = ''; open(); }); }); return;
    }
    const diff = choice(p);
    box(head + (diff.length ? '<p>Tap the details to keep if you merge them.</p>' : '')
      + '<div class="bdu-two">' + card(p.one, 'one', diff, 'First record') + card(p.two, 'two', diff, 'Newer record') + '</div><div class="bdu-msg" role="alert"></div><div class="bdu-row">'
      + btn('merge', 'Same person: merge') + btn('not', 'Not the same person', 1) + btn('skip', 'Skip', 1) + btn('close', 'Close', 1) + '</div>' + merges());
    ov.querySelectorAll('.bdu-pick input').forEach((i) => { i.onchange = () => { const f = i.name.slice(4); takes[f] = i.value; ov.querySelectorAll('input[name="' + i.name + '"]').forEach((x) => x.closest('.bdu-pick').classList.toggle('on', x.checked)); }; });
    on('merge', () => sure(p, diff)); on('skip', () => { at++; draw(); });
    on('not', () => act(async () => { await rpc('client_not_same_person', { p_one: p.one.id, p_two: p.two.id }); list.splice(at, 1); draw(); }));
    wireMerges();
  }
  // the last look before the two become one
  function sure(p, diff) {
    const get = (f) => { const a = val(p.one, f), b = val(p.two, f); return f === 'name' && !diff.includes(f) ? a : (takes[f] === 'two' && b) || a || b; };
    const em = mails(p), lost = diff.filter((f) => f !== 'email').map((f) => [f, takes[f] === 'two' ? val(p.one, f) : val(p.two, f)]).concat(em.slice(2).map((m) => ['email', m]));
    const sum = (k, one, more) => { const n = (p.one[k] || 0) + (p.two[k] || 0); return n ? many(n, one, more) : ''; };
    const got = [sum('games', 'booking'), sum('messages', 'message or note', 'messages and notes'), sum('vouchers', 'voucher'), sum('invoices', 'invoice'), sum('wishlist', 'wishlist entry', 'wishlist entries')].filter(Boolean).join(', ') || 'No bookings';
    box('<h2>Merge these two into one customer?</h2><div class="bdu-sum"><b>' + esc(get('name')) + '</b><br>' + [get('phone'), em[0], em[1] && em[1] + ' (second email)', get('company')].filter(Boolean).map(esc).join('<br>') + '<br>' + got + '</div>'
      + (lost.length ? '<p>Kept in the notes: ' + lost.map(([f, v]) => f + ' ' + esc(v)).join(', ') + '.</p>' : '') + '<p>The newer record goes away. You can undo this for 30 days.</p><div class="bdu-msg" role="alert"></div><div class="bdu-row">' + btn('back', 'Back', 1) + btn('yes', 'Yes, merge') + '</div>');
    on('back', () => draw(true));
    on('yes', () => act(async () => {
      const take = []; diff.forEach((f) => { if (takes[f] === 'two') { if (f === 'name') take.push('first_name', 'last_name'); else take.push(f); } });
      const id = await rpc('merge_clients', { p_keep: p.one.id, p_gone: p.two.id, p_take: take }); changed = true; done++;
      const fresh = await rpc('client_duplicates').catch(() => null), skipped = at;
      if (fresh) { data = fresh; at = Math.min(skipped, data.pairs.length); }
      box('<h2>✓ Merged</h2><p><b>' + esc(get('name')) + '</b> is now one customer, with everything from both.</p><div class="bdu-msg" role="alert"></div><div class="bdu-row">' + btn('undo', 'Undo', 1) + (data.pairs.length > at ? btn('next', 'Next') : btn('next', 'Done')) + '</div>');
      on('undo', () => act(async () => { await rpc('undo_client_merge', { p_id: id }); done--; await open(); }));
      on('next', () => { if (data.pairs.length > at) draw(); else close(); });
    }));
  }

  window.btbDuplicates = { open, check: () => bar(true) };
  // after the page has opened, so it never slows it down; again when someone signs in
  const start = () => setTimeout(() => { bar(); setInterval(() => { if (!ov) bar(); }, 5000); }, 2500);
  if (document.readyState === 'complete') start(); else window.addEventListener('load', start);
})();
