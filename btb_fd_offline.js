// btb_fd_offline.js v1.0.0 (29 Dec 2026, Keren): the front desk screen's own copy of the bookings, for when it can't connect.
// Used by front_desk.html only. Two parts:
//   1. The bookings: today and the next 7 days, saved on this computer (localStorage 'btb_fd_bookings') every time the
//      screen loads them (every 30 seconds). One copy, written over each time, so past days drop out by themselves.
//   2. The page itself: front_desk_sw.js keeps a copy of the page so it still opens after a restart. No customer details in it.
//
// WHO: only the front desk login, so nobody's phone or home computer keeps a copy.
// KEPT:     day, time, game, first name and initial, players, game master, tags and occasion, total / paid / to pay,
//           invoice due date, what the customer asked us to know, staff notes, hired out or not.
// NOT KEPT: surname, phone, email, address, the birthday person's name and age, how they paid, messages, requests,
//           staff jobs, anything from past days. Phone numbers and emails inside notes are taken out.
// GONE:     when the front desk signs out (here, on any page with btb_nav.js, or when another login is used).
(function () {
  const KEY = 'btb_fd_bookings', SESSION = 'btb_staff_session', DAYS = 7;
  const tidy = (s) => String(s == null ? '' : s)
    .replace(/[^\s@,;:<>()]+@[^\s@,;:<>()]+\.[^\s@,;:<>()]+/g, '[email left out]')
    // phone numbers: starting + or 0, or 7 to 12 digits in one or two groups. Lists of ages and times are left alone.
    .replace(/(?:\+\d|\(?\b0)(?:[\s().-]*\d){6,12}|\b\d{3}[ -]?\d{4}\b|\b\d{8,12}\b/g, '[number left out]')
    .slice(0, 600);

  // One booking, cut down. It keeps the names of the real fields, so the screen draws it with the same code.
  // h: { who(b), note(b), paid(b), deposit(b), notes(b) } from front_desk.html
  function slim(b, h) {
    const who = h.who(b), sp = who.lastIndexOf(' '), dep = h.deposit(b), note = tidy(h.note(b));
    const out = { kept: true };
    ['id', 'game_id', 'game_name', 'booking_date', 'slot_time', 'time_tbc', 'players_booked', 'players_actual', 'status', 'done',
      'play_location', 'assigned_staff_ids', 'gm_parts', 'total_amount', 'deposit_paid', 'occasion', 'tags', 'source'].forEach((k) => { if (b[k] != null) out[k] = b[k]; });
    out.deposit_amount = dep;
    out.payments = [{ amount: Math.round((h.paid(b) - (b.deposit_paid ? dep : 0)) * 100) / 100 }];
    if (who) out.clients = sp > 0 ? { first_name: who.slice(0, sp), last_name: who.slice(sp + 1) } : { first_name: who };
    if (note) out.notes_when_booked = ' · Customer notes: ' + note.replace(/\s+/g, ' ');
    out.staff_notes = h.notes(b).map((n) => tidy(n)).filter(Boolean);
    return out;
  }

  // d: { uid, today, rows, games, staff, tags, invoices } — rows are the bookings from today to today + 7
  function save(d, h) {
    try {
      const to = addDay(d.today, DAYS), rows = d.rows.filter((b) => b.booking_date >= d.today && b.booking_date <= to).map((b) => slim(b, h));
      const ids = new Set(rows.map((b) => b.id)), gids = new Set(rows.map((b) => b.game_id)), sids = new Set();
      rows.forEach((b) => { let l = b.assigned_staff_ids; try { l = typeof l === 'string' ? JSON.parse(l) : l; } catch (e) {} if (Array.isArray(l)) l.forEach((x) => sids.add(x)); });
      const inv = {};
      Object.keys(d.invoices || {}).forEach((k) => { if (ids.has(k)) inv[k] = d.invoices[k].map((i) => ({ invoice_number: i.invoice_number, kind: i.kind, status: i.status, due_date: i.due_date, total: i.total, paid_amount: i.paid_amount })); });
      localStorage.setItem(KEY, JSON.stringify({ v: 1, uid: d.uid, at: Date.now(), from: d.today, to, rows, invoices: inv,
        games: d.games.filter((g) => gids.has(g.id)).map((g) => ({ id: g.id, name: g.name, icon: /^https?:/i.test(g.icon || '') ? '' : g.icon, duration: g.duration })),
        staff: d.staff.filter((s) => sids.has(s.id)).map((s) => ({ id: s.id, name: s.name })),
        tags: (d.tags || []).map((t) => ({ id: t.id, label: t.label, colorIdx: t.colorIdx })) }));
      return true;
    } catch (e) { console.warn('Front desk copy not saved:', e.message); return false; }
  }
  function addDay(ds, n) { const p = ds.split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10); }

  // the copy, if it belongs to this login and still has a day in it that isn't over
  function read(uid, today) {
    try {
      const c = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!c) return null;
      if (c.v !== 1 || c.uid !== uid || c.to < today || !Array.isArray(c.rows)) { clear(); return null; }
      return c;
    } catch (e) { return null; }
  }
  function clear() { try { localStorage.removeItem(KEY); } catch (e) {} }

  // Keep the page too. Chrome only: ask it not to throw the copy away when the disk is full (it doesn't ask the person anything).
  let pageKept = false;
  function keepPage() {
    if (!('serviceWorker' in navigator) || keepPage.asked) return; keepPage.asked = true;
    navigator.serviceWorker.register('front_desk_sw.js', { scope: './front_desk' })
      .then((r) => { const w = r.active || r.waiting || r.installing; const see = () => { if (r.active) { pageKept = true; if (api.onPageKept) api.onPageKept(); } };
        see(); if (w) w.addEventListener('statechange', see); })
      .catch((e) => console.warn('Front desk page not kept:', e.message));
    try { if (/Chrome\//.test(navigator.userAgent) && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
  }

  const api = window.btbFdCopy = { save, read, clear, keepPage, tidy, pageKept: () => pageKept, onPageKept: null };
  // signed out somewhere else: nothing stays behind
  try { if (!localStorage.getItem(SESSION)) clear(); } catch (e) {}
  window.addEventListener('storage', (e) => { if (e.key === SESSION && !e.newValue) clear(); });
})();
