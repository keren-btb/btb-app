// btb_deposits.js v1.0.0 (29 Dec 2026, Keren): what happens to a cancelled booking's deposit.
// Keren: "if I mark a booking as canceled, I can choose to get deposit automatically transferred to a new game as long as
// it is booked by a certain date".
//   btbDeposits.slot(id)            the choice, for the Cancel booking box (fills itself in; empty when no deposit was paid)
//   btbDeposits.forget(id)          starts the choice again (the box was opened or closed)
//   btbDeposits.ready(id)           checked when Confirm cancel is pressed: false = the choice has only just shown, or needs a date
//   btbDeposits.apply(id)           saves the choice once the booking is cancelled. Gives back the line for the customer's email
//   btbDeposits.ask(opts)           the same choice in a box of its own, for cancelling a hire (several bookings at once)
//   btbDeposits.panel(el, client, {booking})  a customer's kept deposits, with the buttons to change them
//   btbDeposits.notice(el, client)  one line for the booking form when a deposit is waiting
//   btbDeposits.moved(ids)          says so when a deposit has gone on a booking just made
//   btbDeposits.words(k, names)     one kept deposit in a few words (Reports)
// Keren: "How do I mark that I am keeping deposit and they have lost it": BtB keeps it, marked with who and when.
// The database does the moving (sql/2026-12-29_kept_deposits.sql): the deposit goes on the customer's next confirmed booking,
// online or made by staff. Only owners, admins and managers can choose. Nothing here emails anyone.
// Uses SB_URL, H(), currentUser and escapeHtml() from the page.
(function () {
  'use strict';
  const esc = (s) => escapeHtml(s), $ = (id) => document.getElementById(id);
  const money = (n) => '$' + (Number.isInteger(+n) ? +n : (+n).toFixed(2));
  const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland' }).format(new Date());
  const dt = (s) => new Date(s + 'T12:00');
  const day = (s) => dt(s).toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short', ...(s.slice(0, 4) !== today().slice(0, 4) ? { year: 'numeric' } : {}) }).replace(',', '');
  const longDay = (s) => dt(s).toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', '');
  const pad = (n) => String(n).padStart(2, '0');
  function monthOn() { const [y, m, d] = today().split('-').map(Number), last = new Date(y, m + 1, 0).getDate(), x = new Date(y, m, Math.min(d, last)); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()); }
  const canChoose = () => !!currentUser && (['admin', 'manager'].includes(currentUser.role) || !!currentUser.isOwner);
  async function get(path) { const r = await fetch(`${SB_URL}/rest/v1/${path}`, { headers: H() }); if (!r.ok) throw new Error('HTTP ' + r.status); const j = await r.json(); return Array.isArray(j) ? j : []; }
  async function call(fn, body) {
    const r = await fetch(`${SB_URL}/rest/v1/rpc/${fn}`, { method: 'POST', headers: H(), body: JSON.stringify(body) }), j = await r.json().catch(() => null);
    if (!r.ok) throw new Error((j && j.message) || 'Error ' + r.status); return j;
  }
  const usual = () => { try { return +(bookingConfig.depositAmount ?? 35); } catch (e) { return 35; } };
  const paidOn = (b) => !b.deposit_paid ? 0 : b.deposit_amount != null ? +b.deposit_amount || 0 : Math.min(usual(), +b.total_amount || 0);
  const otherMoney = (b) => { let p = b.payments; try { if (typeof p === 'string') p = JSON.parse(p); } catch (e) { p = []; } return (Array.isArray(p) ? p : []).filter((x) => !(x.method === 'invoice' && x.status === 'pending')).reduce((a, x) => a + (+x.amount || 0), 0); };
  const COLS = 'id,client_id,group_booking_id,game_name,booking_date,slot_time,status,total_amount,deposit_amount,deposit_paid,payments';
  // their other bookings still to come: ones with no deposit first
  async function coming(b, skip) {
    const who = [b.client_id && `client_id.eq.${b.client_id}`, b.group_booking_id && `group_booking_id.eq.${b.group_booking_id}`].filter(Boolean); if (!who.length) return [];
    return (await get(`game_bookings?or=(${who.join(',')})&status=eq.confirmed&booking_date=gte.${today()}&order=booking_date,slot_time&select=${COLS}`)).filter((x) => !skip.includes(x.id)).sort((p, q) => !!p.deposit_paid - !!q.deposit_paid);
  }
  const named = (b) => `${b.game_name || 'Booking'}, ${day(b.booking_date)}`;

  if (!document.getElementById('btbDepCss')) {
    const s = document.createElement('style'); s.id = 'btbDepCss';
    s.textContent = '.bd{border:2px solid #0e7490;background:#fff;border-radius:12px;padding:10px 12px;margin:0 0 12px;color:#111827;font-size:15px;line-height:1.4;text-align:left}'
      + '.bd h4{margin:0 0 6px;font-size:16px;color:#111827}.bd p{margin:6px 0 0}.bd small{display:block;font-size:14px;color:#1f2937}'
      + '.bd label.o{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-top:1px solid #d1d5db;cursor:pointer;margin:0}.bd label.o input[type=radio]{width:22px;height:22px;margin:0;flex:none;accent-color:#0e7490}.bd label.o b{font-weight:700}.bd label.o>span{flex:1;min-width:0}'
      + '.bd label.t{display:flex;gap:10px;align-items:flex-start;font-size:14px;color:#111827;cursor:pointer;border-top:1px solid #d1d5db;padding-top:9px}.bd label.t input{width:20px;height:20px;flex:none;margin:0;accent-color:#0e7490}.bd .f{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 9px 32px}.bd input[type=date],.bd select{font:inherit;font-size:16px;color:#111827;background:#fff;border:2px solid #374151;border-radius:10px;padding:8px 10px;max-width:100%;box-sizing:border-box;min-height:44px}'
      + '.bd .b{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:10px;border:2px solid #1a1035;background:#fff;color:#1a1035;font:700 15px/1.2 inherit;font-family:inherit;cursor:pointer}.bd .b.go{background:#0e7490;border-color:#0e7490;color:#fff}.bd .b.no{border-color:#b91c1c;color:#b91c1c}'
      + '.bd .bt{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.bd .m{color:#b91c1c;font-weight:600}.bd .m:empty{display:none}.bd .it+.it{border-top:1px solid #d1d5db;margin-top:10px;padding-top:10px}'
      + '.bd-ov{position:fixed;inset:0;z-index:9100;background:rgba(17,24,39,.65);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:18px 10px}.bd-box{width:100%;max-width:460px;background:#fff;border-radius:16px;padding:16px;color:#111827;font-size:15px}.bd-box h3{margin:0 0 10px;font-size:18px;color:#111827}'
      + '.bd-toast{position:fixed;left:12px;right:12px;bottom:84px;z-index:9200;max-width:520px;margin:0 auto;background:#1a1035;color:#fff;border-radius:12px;padding:14px 16px;font-size:16px;font-weight:600;line-height:1.35;box-shadow:0 6px 24px rgba(0,0,0,.35)}';
    document.head.appendChild(s);
  }

  // ── the choice ──
  // C[id] = {state: 'loading'|'ok'|'failed', rows, amount, others, pick: 'leave'|'keep'|'move', by, to, seen}
  const C = {};
  async function load(id, ids) {
    const c = C[id] = { state: 'loading', pick: 'leave', tell: false, by: monthOn(), rows: [], others: [], amount: 0, ids };
    c.wait = (async () => {
      try {
        c.rows = await get(`game_bookings?id=in.(${ids.join(',')})&select=${COLS}`);
        c.paid = c.rows.filter((b) => paidOn(b) > 0); c.amount = c.paid.reduce((a, b) => a + paidOn(b), 0);
        if (c.amount > 0 && canChoose()) { c.others = await coming(c.paid[0], ids); if (c.others[0]) c.to = c.others[0].id; }
        c.state = 'ok';
      } catch (e) { console.warn('Deposit check:', e.message); c.state = 'failed'; }
    })();
    await c.wait; if (C[id] === c) draw(id);
  }
  const noClient = (c) => c.paid.some((b) => !b.client_id);
  function inner(id) {
    const c = C[id]; if (!c) return '';
    if (c.state === 'loading') return '<p style="margin:0 0 10px;font-size:14px;color:#111827">Checking for a deposit…</p>';
    if (c.state === 'failed') return '<p style="margin:0 0 10px;font-size:14px;font-weight:600;color:#b91c1c">Couldn\'t check for a deposit. If they paid one, it stays on this booking for now.</p>';
    if (!(c.amount > 0)) return '';
    const m = money(c.amount), rest = c.rows.reduce((a, b) => a + otherMoney(b), 0), n = c.paid.length > 1 ? ' deposits' : ' deposit';
    if (!canChoose()) return `<div class="bd">They've paid a <b>${m}</b> deposit. It stays on this booking. Keren or Joolz can choose what happens to it.</div>`;
    const o = (v, t, s) => `<label class="o"><input type="radio" name="bd-${id}" value="${v}" ${c.pick === v ? 'checked' : ''} onchange="btbDeposits._pick('${id}','${v}')"><span><b>${t}</b><small>${s}</small></span></label>`;
    return `<div class="bd" role="group" aria-label="What happens to the deposit"><h4>What happens to their ${m}${n}?</h4>
      ${o('leave', 'Decide later', 'Nothing changes yet. You can choose on their page in Clients.')}
      ${noClient(c) ? '<small style="border-top:1px solid #d1d5db;padding-top:8px">This booking has no customer in Clients, so the deposit can\'t follow them to a new game.</small>' : o('keep', 'Move it to their next game', 'It goes on by itself when they book again, online or with you, if they book by this date:')
        + `<div class="f"><input type="date" id="bdBy-${id}" aria-label="They need to book by" min="${today()}" value="${esc(c.by)}" onfocus="btbDeposits._pick('${id}','keep')" onchange="btbDeposits._by('${id}',this.value)"></div>`}
      ${c.others.length ? o('move', 'Move it now', 'To a game they\'ve already booked:') + `<div class="f"><select id="bdTo-${id}" aria-label="Which game" onfocus="btbDeposits._pick('${id}','move')" onchange="btbDeposits._to('${id}',this.value)">${c.others.map((b) => `<option value="${esc(b.id)}" ${b.id === c.to ? 'selected' : ''}>${esc(named(b))}</option>`).join('')}</select></div>` : ''}
      ${o('lost', 'BtB keeps it', `They've lost their ${m}${n}. It won't go on another game.`)}
      ${rest > 0 ? `<p><small>They've also paid ${money(rest)} towards this game. That stays on this booking.</small></p>` : ''}
      <p class="m" id="bdMsg-${id}" role="alert"></p><p id="bdMail-${id}">${mailNote(id)}</p></div>`;
  }
  function mailLine(c, html) {
    const m = money(c.amount), t = c.pick === 'keep' && c.by ? `We've kept your ${m} deposit for you. Make a new booking by ${longDay(c.by)} and we'll put it towards that game. You can book on our website using this email address, or just reply to this email.`
      : c.pick === 'lost' ? (c.tell ? lostLine(c) : '')
      : c.pick === 'move' && c.to ? (() => { const b = c.others.find((x) => x.id === c.to); return `We've moved your ${m} deposit to your ${b.game_name} booking on ${longDay(b.booking_date)}.`; })() : '';
    return html ? esc(t) : t;
  }
  const lostLine = (c) => `Your ${money(c.amount)} deposit won't be refunded or moved to another game.`;
  // they've lost it: their email only says so if this is ticked
  function mailNote(id) { const c = C[id], t = mailLine(c, true), box = $('cancelEmailChk-' + id); if (c.pick === 'lost') return box && box.checked ? `<label class="t"><input type="checkbox" id="bdTell-${id}" ${c.tell ? 'checked' : ''} onchange="btbDeposits._tell('${id}',this.checked)"><span>Also tell them in the email: "${esc(lostLine(c))}"</span></label>` : ''; return t && box && box.checked ? `<small>Their email will also say: "${t}"</small>` : ''; }
  function draw(id) { const el = $('bdSlot-' + id); if (el) el.innerHTML = inner(id); }
  function slot(id) {
    if (!C[id]) setTimeout(() => load(id, [id]).catch(() => {}), 0), C[id] = { state: 'loading', wait: Promise.resolve(), pick: 'leave' };
    setTimeout(() => { const e = $('cancelEmailChk-' + id); if (e && !e.dataset.bd) { e.dataset.bd = 1; e.addEventListener('change', () => note(id)); } }, 0);
    return `<div id="bdSlot-${id}">${inner(id)}</div>`;
  }
  const note = (id) => { const el = $('bdMail-' + id); if (el) el.innerHTML = mailNote(id); };
  function pick(id, v) { const c = C[id]; if (!c) return; c.pick = v; const r = document.querySelector(`input[name="bd-${id}"][value="${v}"]`); if (r) r.checked = true; if ($('bdMsg-' + id)) $('bdMsg-' + id).textContent = ''; note(id); }
  async function ready(id) {
    if (!C[id]) return true;
    const early = C[id].state === 'loading'; // pressed before the choice could show
    for (let i = 0; i < 80 && C[id] && C[id].state === 'loading'; i++) await new Promise((r) => setTimeout(r, 150));
    const now = C[id]; if (!now || now.state !== 'ok' || !(now.amount > 0) || !canChoose()) return true;
    if (early) { draw(id); return false; }
    if (now.pick === 'keep') {
      const v = ($('bdBy-' + id) || {}).value || ''; now.by = v;
      const bad = !v ? 'Choose the date they need to book by.' : v < today() ? 'That date has already gone. Choose today or later.' : v > String(+today().slice(0, 4) + 2) + today().slice(4) ? 'Choose a date in the next two years.' : '';
      if (bad) { $('bdBy-' + id).focus(); $('bdMsg-' + id).textContent = bad; return false; }
    }
    return true;
  }
  // after the booking is cancelled. {mail: line for the email, error}
  async function apply(id) {
    const c = C[id], out = { mail: '', error: '' }; if (!c || c.state !== 'ok' || !(c.amount > 0) || !canChoose()) { delete C[id]; return out; }
    const left = [];
    if (c.pick !== 'leave') for (const b of c.paid) {
      try { if (c.pick === 'keep') await call('keep_deposit', { p_booking: b.id, p_by: c.by }); else if (c.pick === 'lost') await call('deposit_lost', { p_booking: b.id }); else await call('move_deposit', { p_booking: b.id, p_to: c.to }); }
      catch (e) { left.push(e.message); }
    }
    if (left.length) out.error = `The booking is cancelled, but ${c.pick === 'lost' ? 'it isn\'t marked that BtB keeps the deposit' : 'the deposit wasn\'t moved'}: ${left[0]} It's still on the cancelled booking. Open the customer in Clients to choose again.`;
    else out.mail = mailLine(c);
    delete C[id]; return out;
  }

  // for a hire: several bookings cancelled together. Gives back false when they press Never mind
  function ask({ ids, title, go }) {
    return new Promise((done) => {
      const id = 'ask', ov = document.createElement('div'); ov.className = 'bd-ov';
      ov.innerHTML = `<div class="bd-box" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h3>${esc(title)}</h3><div id="bdSlot-${id}"></div><div class="bd" style="border:0;padding:0;margin:0"><div class="bt" style="margin-top:4px"><button type="button" class="b" data-x="no">Never mind</button><button type="button" class="b no" data-x="yes">${esc(go)}</button></div></div></div>`;
      document.body.appendChild(ov); C[id] = null; load(id, ids).catch(() => {}); draw(id); ov.querySelector('[data-x=no]').focus();
      const end = (v) => { document.removeEventListener('keydown', key); ov.remove(); if (!v) delete C[id]; done(v); };
      const key = (e) => { if (e.key === 'Escape') end(false); }; document.addEventListener('keydown', key);
      ov.addEventListener('click', async (e) => { const x = e.target.dataset && e.target.dataset.x; if (x === 'no') end(false); else if (x === 'yes') { const b = e.target; b.disabled = true; const ok = await ready(id); b.disabled = false; if (ok) end(true); } });
    });
  }

  // ── a customer's deposits ──
  // P[key] = what is showing, so a press knows what it is about
  const P = {}; let pn = 0;
  const lostBy = (k) => [k.kept_by, day(new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland' }).format(new Date(k.kept_at)))].filter(Boolean).join(', ');
  function words(k, names) {
    const m = money(k.amount), to = names && names[k.used_on];
    if (k.status === 'used') return `${m} moved to ${to ? named(to) : 'a new booking'}`;
    if (k.status === 'lost') return `${m} kept by BtB, they've lost it (${lostBy(k)})`;
    if (k.status !== 'waiting') return '';
    return k.book_by >= today() ? `${m} waiting, to be booked by ${day(k.book_by)}` : `${m} not used by ${day(k.book_by)}`;
  }
  async function panel(el, client, opt) {
    if (!el || !client) return; opt = opt || {}; const key = el.dataset.bdKey || (el.dataset.bdKey = 'p' + (++pn)), my = (P[key] && P[key].n || 0) + 1, wrap = opt.wrap || el;
    const p = P[key] = { ...(P[key] || {}), n: my, el, client, opt };
    try {
      const enc = encodeURIComponent(client);
      const [kept, gone] = await Promise.all([get(`kept_deposits?client_id=eq.${enc}&status=in.(waiting,used,lost)&order=kept_at.desc&limit=50&select=*`), get(`game_bookings?client_id=eq.${enc}&status=eq.cancelled&deposit_paid=is.true&order=booking_date.desc&limit=50&select=${COLS}`)]);
      const ids = [...new Set(kept.map((k) => k.used_on).filter(Boolean))], used = ids.length ? await get(`game_bookings?id=in.(${ids.join(',')})&select=id,game_name,booking_date,status`) : [];
      if (P[key].n !== my) return;
      p.names = Object.fromEntries(used.map((b) => [b.id, b])); p.gone = gone.filter((b) => paidOn(b) > 0);
      const mine = (k) => !opt.booking || k.from_booking === opt.booking || k.used_on === opt.booking;
      p.kept = kept.filter((k) => mine(k) && (k.status === 'used' || p.gone.some((b) => b.id === k.from_booking)));
      p.loose = p.gone.filter((b) => (!opt.booking || b.id === opt.booking) && !kept.some((k) => k.status !== 'used' && k.from_booking === b.id));
      drawPanel(key);
    } catch (e) { console.warn('Deposits:', e.message); if (P[key].n === my && !p.kept) wrap.style.display = 'none'; }
  }
  function drawPanel(key, msg) {
    const p = P[key], w = p.opt.wrap || p.el, own = canChoose(), rows = [];
    const btn = (t, a, id, cls) => `<button type="button" class="b ${cls || ''}" onclick="btbDeposits._do('${key}','${a}','${id || ''}')">${t}</button>`;
    const edit = (id, go) => `<p>They need to book by:</p><div class="bt" style="margin-top:4px"><input type="date" id="bdE-${key}" aria-label="They need to book by" min="${today()}" value="${esc(p.date || monthOn())}">${btn(go, 'save', id, 'go')}${btn('Cancel', 'shut')}</div>`;
    const choose = (id) => p.to == null ? '<p>Looking for their bookings…</p>' : p.to.length ? `<p>Which booking?</p><div class="bt" style="margin-top:4px"><select id="bdT-${key}" aria-label="Which booking">${p.to.map((b) => `<option value="${esc(b.id)}">${esc(named(b))}</option>`).join('')}</select>${btn('Move it', 'put', id, 'go')}${btn('Cancel', 'shut')}</div>` : `<p>They have no other booking coming up.</p><div class="bt">${btn('OK', 'shut')}</div>`;
    const part = (from, open, text, buttons) => rows.push(`<div class="it">${text}${!own ? '' : p.open === 'date|' + from ? edit(from, 'Save') : p.open === 'to|' + from ? choose(from) : p.open === 'lost|' + from ? `<p>They lose their deposit and BtB keeps it. You can change this later.</p><div class="bt">${btn('Yes, BtB keeps it', 'lost', from, 'go')}${btn('Cancel', 'shut')}</div>` : `<div class="bt">${buttons}</div>`}</div>`);
    p.kept.forEach((k) => {
      const m = money(k.amount), src = `${esc(k.from_game || 'a booking')}, ${esc(k.from_date ? day(k.from_date) : '')}`, f = k.from_booking;
      if (k.status === 'used') return rows.push(`<div class="it"><b>${m}</b> moved from ${src} to <b>${esc(p.names[k.used_on] ? named(p.names[k.used_on]) : 'a new booking')}</b>.</div>`);
      if (k.status === 'lost') return part(f, 0, `<b>BtB keeps the ${m} deposit</b> from ${src}.<br>They've lost it. Marked by ${esc(lostBy(k))}.`, btn('Move it to their next game', 'date', f) + btn('Put it on a booking', 'to', f) + btn('Not decided yet', 'stop', f));
      const on = k.book_by >= today();
      part(f, 0, on ? `<b>${m} deposit waiting</b> from ${src}.<br>It goes on their next booking by itself, if they book by <b>${esc(day(k.book_by))}</b>.` : `<b>${m} deposit not used</b> from ${src}.<br>They didn't book by ${esc(day(k.book_by))}, so it stays with BtB.`,
        btn(on ? 'Change the date' : 'Give them longer', 'date', f) + btn('Put it on a booking', 'to', f) + btn('BtB keeps it', 'ask', f));
    });
    p.loose.forEach((b) => part(b.id, 0, `<b>${money(paidOn(b))} deposit</b> on ${esc(named(b))}, which was cancelled.<br>Not decided yet.`, btn('Move it to their next game', 'date', b.id) + btn('Put it on a booking', 'to', b.id) + btn('BtB keeps it', 'ask', b.id)));
    p.el.innerHTML = rows.length ? `<div class="bd" style="margin:0">${rows.join('')}<p class="m" role="alert">${esc(msg || '')}</p></div>` : '';
    w.style.display = rows.length ? '' : 'none';
  }
  async function act(key, a, id) {
    const p = P[key]; if (!p || p.busy) return; const k = p.kept.find((x) => x.status !== 'used' && x.from_booking === id);
    if (a === 'shut') { p.open = ''; return drawPanel(key); }
    if (a === 'date') { p.open = 'date|' + id; p.date = k && k.book_by && k.book_by >= today() ? k.book_by : monthOn(); drawPanel(key); const i = $('bdE-' + key); if (i) i.focus(); return; }
    if (a === 'ask') { p.open = 'lost|' + id; return drawPanel(key); }
    if (a === 'to') { p.open = 'to|' + id; p.to = null; drawPanel(key); try { p.to = await coming(p.gone.find((b) => b.id === id), [id]); } catch (e) { p.open = ''; return drawPanel(key, 'Couldn\'t load their bookings. Check the internet and try again.'); } if (p.open === 'to|' + id) drawPanel(key); return; }
    p.busy = true; let bad = '';
    try {
      if (a === 'save') { const v = $('bdE-' + key).value; p.date = v; if (!v || v < today()) { p.busy = false; return drawPanel(key, 'Choose today or a later date.'); } await call('keep_deposit', { p_booking: id, p_by: v }); }
      else if (a === 'put') await call('move_deposit', { p_booking: id, p_to: $('bdT-' + key).value });
      else if (a === 'lost') await call('deposit_lost', { p_booking: id });
      else if (a === 'stop') await call('stop_keeping_deposit', { p_id: k.id });
      p.open = '';
    } catch (e) { bad = 'Not saved. ' + e.message; }
    p.busy = false; if (bad) return drawPanel(key, bad);
    await panel(p.el, p.client, p.opt); if (p.opt.changed) p.opt.changed();
  }

  // ── booking form ──
  async function notice(el, client) {
    if (!el) return; el.innerHTML = ''; if (!client) return; el.dataset.for = client;
    try {
      const k = await get(`kept_deposits?client_id=eq.${encodeURIComponent(client)}&status=eq.waiting&book_by=gte.${today()}&order=book_by&select=amount,from_game,from_date,book_by`);
      if (el.dataset.for !== client || !k.length) return;
      el.innerHTML = `<div class="bd">${k.map((x) => `They have a <b>${money(x.amount)} deposit</b> waiting from ${esc(x.from_game || 'a cancelled game')}, ${esc(x.from_date ? day(x.from_date) : '')}.`).join('<br>')}<br>It goes on this booking by itself, so leave "Deposit paid?" as <b>Not paid yet</b>.</div>`;
    } catch (e) { console.warn('Deposit notice:', e.message); }
  }
  let tt; function toast(t) { let el = $('bdToast'); if (!el) { el = document.createElement('div'); el.id = 'bdToast'; el.className = 'bd-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); } el.textContent = t; clearTimeout(tt); tt = setTimeout(() => el.remove(), 7000); }
  async function moved(ids) {
    ids = (ids || []).filter(Boolean); if (!ids.length) return [];
    try { const k = await get(`kept_deposits?used_on=in.(${ids.join(',')})&status=eq.used&select=amount,from_game,from_date,used_on`); if (k.length) toast(`${money(k.reduce((a, x) => a + +x.amount, 0))} deposit moved to this booking from their cancelled ${k[0].from_game || 'game'}${k[0].from_date ? ', ' + day(k[0].from_date) : ''}.`); return k; } catch (e) { console.warn('Deposit moved:', e.message); return []; }
  }
  window.btbDeposits = { slot, forget: (id) => { delete C[id]; }, ready, apply, ask, panel, notice, moved, words, canChoose, day, _pick: pick, _by: (id, v) => { C[id].by = v; pick(id, 'keep'); }, _tell: (id, v) => { C[id].tell = v; }, _to: (id, v) => { C[id].to = v; pick(id, 'move'); }, _do: act };
})();
