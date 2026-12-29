// btb_todo_jobs.js v1.0.0 — 29 Dec 2026
// Keren: "make sure that any todo jobs are easily accessible from the app and front desk for Dean, Sean and James".
// For staff logins (not owners/admins, and not the front desk's own login):
//  - btb_app.html: a "Jobs to do" box at the top of the calendar, in the old look and the new look. Each job has a
//    circle to tick it done (with Undo) and "I'll do it", so two people don't do the same one.
//  - every page that loads this file: a red number on Tasks in the bar along the bottom.
// A job is on the list when it is for this person or for anyone, and it is due (counting its "days before") or has no date.
// Jobs from customers and checklists are not here. Owners-only to-dos never reach it: the database hides them, and the
// look-up asks for the others only. Task Hub works out its own list and gives this file the number (btbTodoJobs.badge).
// To turn it off: set ON = false.
(function () {
  const ON = true;
  if (!ON || window.btbTodoJobs) return;
  const SB = 'https://dcksohetvlonijtcbjwe.supabase.co';
  const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRja3NvaGV0dmxvbmlqdGNiandlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4NTQ1NzgsImV4cCI6MjA5NjQzMDU3OH0.M_oDB2e0upZUYZijNmigsmXtcKaAFx8iF-nn5FZUkzk';
  const page = (location.pathname.split('/').pop() || 'btb_app.html').toLowerCase();
  const CARD = page === 'btb_app.html', SHOW = 4;
  const send = window.fetch.bind(window); // from before btb_unsaved.js, so this never counts as someone's save
  const root = document.documentElement;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');

  function session() { try { return JSON.parse(localStorage.getItem('btb_staff_session') || 'null'); } catch (e) { return null; } }
  function person() { // the signed-in staff member this list is for, or null
    const s = session();
    if (!s || !s.token || !s.role || s.role === 'admin' || (s.expiresAt && s.expiresAt < Date.now() + 5000)) return null;
    const t = Array.isArray(s.allowedTabs) ? s.allowedTabs : null;
    if (t && (t.includes('front_desk') || !(t.includes('task_hub') || s.role === 'manager'))) return null;
    return { token: s.token, id: s.id, staff: s.staffId || s.id };
  }
  async function db(path, method, body) {
    const p = person(); if (!p) throw new Error('Please sign in again.');
    const r = await send(SB + '/rest/v1/' + path, { method: method || 'GET', headers: { 'Content-Type': 'application/json', apikey: ANON, Authorization: 'Bearer ' + p.token, Prefer: 'return=representation' }, body: body ? JSON.stringify(body) : undefined });
    const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {}
    if (!r.ok) throw new Error((d && d.message) || ('Error ' + r.status));
    return d;
  }

  // ---- dates (New Zealand), the same rules as Task Hub ----
  const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Pacific/Auckland' });
  function add(ds, n, unit) {
    const [y, m, d] = ds.split('-').map(Number);
    if (unit === 'day' || unit === 'week') return new Date(Date.UTC(y, m - 1, d + n * (unit === 'week' ? 7 : 1))).toISOString().slice(0, 10);
    const tm = m - 1 + (unit === 'year' ? 12 * n : n), ty = y + Math.floor(tm / 12), mo = ((tm % 12) + 12) % 12;
    return new Date(Date.UTC(ty, mo, Math.min(d, new Date(Date.UTC(ty, mo + 1, 0)).getUTCDate()))).toISOString().slice(0, 10);
  }
  const fmt = ds => new Date(ds + 'T12:00:00Z').toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });
  const isDue = t => !!t.due_date && add(t.due_date, -(t.remind_days || 0), 'day') <= today();
  const onList = (t, me) => !t.owners_only && (!t.assigned_staff_id || t.assigned_staff_id === me) && (!t.due_date || isDue(t));

  // ---- the red number on Tasks ----
  const css = `
html[data-btb-todos] #btbNav [data-bn=tasks]{position:relative}
html[data-btb-todos] #btbNav [data-bn=tasks]::after{content:var(--btb-todos);position:absolute;top:0;left:50%;margin-left:7px;min-width:20px;height:20px;box-sizing:border-box;padding:0 5px;border-radius:99px;background:#dc2626;color:#fff;font-size:12px;font-weight:800;line-height:20px;text-align:center;box-shadow:0 0 0 2px #fff}
#btbTodoCard{box-sizing:border-box;background:#fff;color:#111827;border:2px solid #1a1035;border-radius:14px;overflow:hidden;margin:0 0 14px;font:600 16px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left}
#btbTodoCard[slot]{margin:10px 13px 2px}
#btbTodoCard .tj-h{display:flex;align-items:center;gap:8px;background:#07b4c5;color:#1a1035;padding:4px 6px 4px 14px;font-weight:800;font-size:17px;min-height:48px}
#btbTodoCard .tj-h span{flex:1}
#btbTodoCard .tj-h a{display:flex;align-items:center;min-height:44px;padding:0 10px;color:#1a1035;font-weight:800;font-size:15px;text-decoration:underline}
#btbTodoCard .tj-r{display:flex;align-items:center;gap:6px;border-top:1.5px solid #d1d5db;padding:4px 10px 4px 4px;min-height:56px}
#btbTodoCard .tj-r:first-of-type{border-top:0}
#btbTodoCard button{font:inherit;cursor:pointer;touch-action:manipulation}
#btbTodoCard .tj-t{flex:0 0 48px;height:48px;border:0;background:none;padding:0;display:flex;align-items:center;justify-content:center}
#btbTodoCard .tj-t i{width:32px;height:32px;box-sizing:border-box;border-radius:50%;border:3px solid #0e7490;background:#fff}
#btbTodoCard .tj-t:active i,#btbTodoCard .busy .tj-t i{background:#15803d;border-color:#15803d}
#btbTodoCard .tj-b{flex:1;min-width:0;padding:6px 0;color:#111827;text-decoration:none;overflow-wrap:anywhere}
#btbTodoCard .tj-b b{display:block;font-weight:700}
#btbTodoCard .tj-b small{display:block;font-size:14px;font-weight:600;color:#374151;margin-top:1px}
#btbTodoCard .tj-b small.now{color:#92400e;font-weight:800}#btbTodoCard .tj-b small.late{color:#b91c1c;font-weight:800}
#btbTodoCard .tj-m{flex:none;min-height:44px;padding:0 10px;border-radius:10px;border:2px solid #1a1035;background:#fff;color:#1a1035;font-size:14px;font-weight:800}
#btbTodoCard .tj-me{flex:none;padding:5px 10px;border-radius:99px;background:#dcfce7;color:#14532d;font-size:14px;font-weight:800}
#btbTodoCard .tj-u{display:flex;align-items:center;gap:10px;background:#ecfdf5;color:#14532d;padding:6px 10px 6px 14px;border-top:1.5px solid #d1d5db;font-weight:700}
#btbTodoCard .tj-u span{flex:1;min-width:0;overflow-wrap:anywhere}#btbTodoCard .tj-u.bad{background:#fef2f2;color:#991b1b}
#btbTodoCard .tj-more{display:block;border-top:1.5px solid #d1d5db;padding:13px 14px;color:#1a1035;font-weight:800;text-align:center}
#btbTodoCard :focus-visible{outline:3px solid #1a1035;outline-offset:-3px}
@media print{#btbTodoCard{display:none}}`;
  function style() { if (document.getElementById('btbTodoCss')) return; const s = document.createElement('style'); s.id = 'btbTodoCss'; s.textContent = css; document.head.appendChild(s); }
  let num = 0;
  function badge(n) {
    num = +n || 0; style();
    if (num) { root.style.setProperty('--btb-todos', JSON.stringify(String(num > 99 ? '99+' : num))); root.setAttribute('data-btb-todos', num); }
    else { root.style.removeProperty('--btb-todos'); root.removeAttribute('data-btb-todos'); }
    // the new calendar look has its own bar, inside its own box
    const h = document.getElementById('ncHost'), sr = h && h.shadowRoot; if (!sr) return;
    if (!sr.getElementById('btbTodoNc')) { const s = document.createElement('style'); s.id = 'btbTodoNc';
      s.textContent = ':host([data-todos]) .nav button[data-v=tasks] em::after{content:var(--btb-todos);position:absolute;top:-5px;right:0;min-width:20px;height:20px;box-sizing:border-box;padding:0 5px;border-radius:99px;background:#c8102e;color:#fff;font:800 12px/20px system-ui,sans-serif;text-align:center;box-shadow:0 0 0 2px #fff}'; sr.appendChild(s); }
    if (num) h.setAttribute('data-todos', num); else h.removeAttribute('data-todos');
  }

  // ---- the box on the calendar ----
  let jobs = [], who = '', at = 0, loading = false, note = null, noteT = 0;
  const rank = t => t.due_date ? t.due_date : '9999';
  function place(el) {
    const h = document.getElementById('ncHost');
    if (h && document.body.classList.contains('nc-on')) { if (el.parentNode !== h) { el.slot = 'past'; h.appendChild(el); } return true; }
    const c = document.getElementById('calendar'); if (!c) return false;
    if (el.parentNode !== c) { el.removeAttribute('slot'); c.prepend(el); }
    return true;
  }
  function row(t, me) {
    const d = !t.due_date ? ['', 'Any time'] : t.due_date < today() ? ['late', 'Overdue, was due ' + fmt(t.due_date)] : t.due_date === today() ? ['now', 'Due today'] : ['now', 'Due ' + fmt(t.due_date)];
    return `<div class="tj-r" data-id="${esc(t.id)}"><button type="button" class="tj-t" data-do="tick" aria-label="Mark done: ${esc(t.title)}"><i></i></button>`
      + `<a class="tj-b" href="task_hub.html?todo=${encodeURIComponent(t.id)}"><b>${esc(t.title)}</b><small class="${d[0]}">${esc(d[1])}${t.photo_path ? ' · photo' : ''}${t.notes ? ' · note' : ''}</small></a>`
      + (t.assigned_staff_id === me ? '<span class="tj-me">Yours</span>' : '<button type="button" class="tj-m" data-do="mine">I\'ll do it</button>') + '</div>';
  }
  function draw() {
    badge(jobs.length); if (!CARD) return;
    let el = document.getElementById('btbTodoCard');
    const p = person();
    if (!p || (!jobs.length && !note)) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('section'); el.id = 'btbTodoCard'; el.setAttribute('aria-label', 'Jobs to do'); el.addEventListener('click', press); }
    if (!place(el)) return;
    const h = `<div class="tj-h"><span>Jobs to do${jobs.length ? ` (${jobs.length})` : ''}</span><a href="task_hub.html?tab=todos">All to-dos</a></div>`
      + jobs.slice(0, SHOW).map(t => row(t, p.staff)).join('')
      + (jobs.length > SHOW ? `<a class="tj-more" href="task_hub.html?tab=todos">${jobs.length - SHOW} more in Task Hub</a>` : '')
      + (note ? `<div class="tj-u ${note.bad ? 'bad' : ''}" role="status"><span>${esc(note.text)}</span>${note.undo ? '<button type="button" class="tj-m" data-do="undo">Undo</button>' : ''}</div>` : '');
    if (el.__h !== h) { el.innerHTML = h; el.__h = h; }
  }
  function say(text, o) { note = { text, ...o }; clearTimeout(noteT); noteT = setTimeout(() => { note = null; draw(); }, o && o.undo ? 12000 : 8000); draw(); }
  async function load(now) {
    const p = person();
    if (!p) { if (who) { who = ''; jobs = []; note = null; draw(); } return; }
    if (loading || document.hidden || (!now && who === p.id && Date.now() - at < 60000)) return;
    if (who !== p.id) { jobs = []; note = null; }
    loading = true; at = Date.now(); who = p.id;
    try {
      const all = await db('cl_todos?status=eq.open&owners_only=eq.false&select=*&order=due_date.asc.nullslast,created_at') || [];
      jobs = all.filter(t => onList(t, p.staff)).sort((a, b) => rank(a).localeCompare(rank(b)));
    } catch (e) { console.warn('To-do jobs:', e.message); } // keeps the last list; asks again in a minute
    finally { loading = false; }
    draw();
  }
  let busy = false;
  async function press(e) {
    const b = e.target.closest('[data-do]'); if (!b || busy) return; e.preventDefault();
    const p = person(); if (!p) { say('Please sign in again, then try once more.', { bad: true }); return; }
    const r = b.closest('.tj-r'), t = r && jobs.find(x => x.id === r.dataset.id), at = new Date().toISOString(); busy = true;
    if (r) r.classList.add('busy');
    try {
      if (b.dataset.do === 'tick' && t) {
        const done = await db(`cl_todos?id=eq.${t.id}&status=eq.open`, 'PATCH', { status: 'done', done_at: at, done_by: p.staff, done_note: null, updated_at: at }); // only if still open, so two people can't tick it twice
        if (!done || !done.length) say(`"${t.title}" was already ticked by someone else.`);
        else {
          let next = null, due = '';
          if (t.repeat_every) { // a repeating job gets its next one straight away, as in Task Hub
            due = add(t.due_date || today(), t.repeat_every, t.repeat_unit || 'month');
            const { id: _1, status: _2, done_at: _3, done_by: _4, done_note: _5, reminded_for: _6, created_at: _7, updated_at: _8, ...copy } = t;
            next = ((await db('cl_todos', 'POST', { ...copy, due_date: due, created_by: p.staff })) || [])[0];
          }
          say(`✓ Done: ${t.title}${due ? '. Next one due ' + fmt(due) : ''}`, { undo: { id: t.id, next: next && next.id } });
        }
      } else if (b.dataset.do === 'mine' && t) {
        const got = await db(`cl_todos?id=eq.${t.id}&status=eq.open&assigned_staff_id=is.null`, 'PATCH', { assigned_staff_id: p.staff, updated_at: at });
        say(got && got.length ? `It's yours: ${t.title}` : `Someone else has already got "${t.title}".`);
      } else if (b.dataset.do === 'undo' && note && note.undo) {
        const u = note.undo; note = null;
        if (u.next) await db(`cl_todos?id=eq.${u.next}`, 'PATCH', { status: 'cancelled', done_note: 'Undone', updated_at: at });
        await db(`cl_todos?id=eq.${u.id}`, 'PATCH', { status: 'open', done_at: null, done_by: null, done_note: null, updated_at: at });
      }
    } catch (er) { say('Not saved: ' + er.message, { bad: true }); }
    finally { busy = false; if (r) r.classList.remove('busy'); }
    await load(true); draw();
  }

  window.btbTodoJobs = { badge, load: () => load(true), onList };
  if (page === 'task_hub.html') return; // Task Hub has the list already and gives its own number
  function start() {
    style(); load(true);
    setInterval(() => { load(); if (CARD) { const el = document.getElementById('btbTodoCard'); if (el) place(el); } if (num) badge(num); }, 2000); // looks every minute; the 2 seconds is for a sign-in or a change of look
    document.addEventListener('visibilitychange', () => { if (!document.hidden) load(true); });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
