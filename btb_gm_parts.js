// btb_gm_parts.js v1.0.0 (29 Dec 2026, Keren): when two or more game masters share a game, who does the welcome, the room and the
// debrief, and who takes over the room part way. Used by the calendar (both looks), Staff Portal, front desk and Control Room, so
// they all say the same thing. Saved on the booking as gm_parts:
//   { welcome: staff id, room: staff id, takeover: { id: staff id, after: minutes after the start }, debrief: staff id }
// Empty means everyone ticked is there for the whole game, as before. Someone ticked with no part of their own counts for the whole
// game too (a trainee watching). The 15 minutes for the welcome and the debrief are also in the database (gm_part_span).
(function () {
  const PARTS = ['welcome', 'room', 'debrief'], LABEL = { welcome: 'Welcome', room: 'Room', debrief: 'Debrief' }, EDGE = 15;
  const list = v => { if (typeof v === 'string') { try { v = JSON.parse(v || '[]'); } catch (e) { v = []; } } return Array.isArray(v) ? v : []; };
  const mins = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
  const clock = m => { m = ((m % 1440) + 1440) % 1440; return ((Math.floor(m / 60) + 11) % 12 + 1) + (m % 60 ? ':' + String(m % 60).padStart(2, '0') : '') + (m < 720 ? 'am' : 'pm'); };
  // only what still fits: two or more people on, everyone named is one of them. Otherwise nothing
  function clean(p, gms, len) {
    if (typeof p === 'string') { try { p = JSON.parse(p); } catch (e) { p = null; } }
    gms = list(gms); if (!p || typeof p !== 'object' || gms.length < 2) return null;
    const o = {}; PARTS.forEach(k => { if (gms.includes(p[k])) o[k] = p[k]; });
    const t = p.takeover, a = t && Math.round(+t.after);
    if (o.room && t && gms.includes(t.id) && t.id !== o.room && a > 0) o.takeover = { id: t.id, after: Math.min(a, (len || 60) - 5) };
    return Object.keys(o).length ? o : null;
  }
  const fits = (game, playLocation) => !!game && game.category === 'escape' && playLocation !== 'hire';
  // a booking row as saved (assigned_staff_ids, gm_parts, play_location), with its game
  const of = (b, game, len) => fits(game, b.play_location) ? clean(b.gm_parts, b.assigned_staff_ids, len || (game && game.duration) || 60) : null;
  // one person's own time, in minutes from the start, and which parts are theirs
  function span(p, id, len) {
    const s = [], w = [];
    if (p) {
      if (p.welcome === id) { s.push([0, Math.min(EDGE, len)]); w.push('welcome'); }
      if (p.room === id) { s.push([0, p.takeover ? p.takeover.after : len]); w.push('room'); }
      if (p.takeover && p.takeover.id === id) { s.push([p.takeover.after, len]); w.push('room'); }
      if (p.debrief === id) { s.push([Math.max(len - EDGE, 0), len]); w.push('debrief'); }
    }
    if (!s.length) return { s: 0, e: len, parts: [] };
    return { s: Math.min(...s.map(x => x[0])), e: Math.max(...s.map(x => x[1])), parts: w, until: !!(p.takeover && p.room === id) };
  }
  const extras = (p, gms) => list(gms).filter(id => !(p.welcome === id || p.room === id || p.debrief === id || (p.takeover && p.takeover.id === id)));
  // "Welcome Joolz, room James then Keren from 2pm, debrief Keren"
  function words(p, gms, start, name) {
    const st = typeof start === 'number' ? start : mins(start), out = [];
    if (p.welcome) out.push('welcome ' + name(p.welcome));
    if (p.room) out.push('room ' + name(p.room) + (p.takeover ? ' then ' + name(p.takeover.id) + ' from ' + clock(st + p.takeover.after) : ''));
    if (p.debrief) out.push('debrief ' + name(p.debrief));
    const x = extras(p, gms).map(name); if (x.length) out.push('also on: ' + x.join(', '));
    const t = out.join(', '); return t.charAt(0).toUpperCase() + t.slice(1);
  }
  // the three boxes on a ticket. name(id, inSentence) gives "You" or "you" for the person looking; esc makes text safe
  function boxes(p, gms, start, me, name, esc) {
    const st = typeof start === 'number' ? start : mins(start), t = p.takeover, none = '<i>Not set</i>';
    const box = (k, txt, mine) => `<div${mine ? ' class="me"' : ''}><small>${LABEL[k]}</small>${txt}</div>`;
    const x = extras(p, gms).map(id => name(id));
    return `<div class="gmp${t ? ' h' : ''}">` + box('welcome', p.welcome ? esc(name(p.welcome)) : none, p.welcome === me)
      + box('room', p.room ? esc(name(p.room)) + (t ? `, then ${esc(name(t.id, true))} from ${clock(st + t.after)}` : '') : none, !!me && (p.room === me || !!(t && t.id === me)))
      + box('debrief', p.debrief ? esc(name(p.debrief)) : none, p.debrief === me) + '</div>'
      + (x.length ? `<div class="gmpx">Also on: ${esc(x.join(', '))}</div>` : '');
  }
  // change one thing. Pressing the person already chosen clears that part
  function change(p, gms, len, what, val) {
    const o = Object.assign({}, clean(p, gms, len) || {}); if (o.takeover) o.takeover = Object.assign({}, o.takeover);
    if (PARTS.includes(what)) { if (o[what] === val) delete o[what]; else o[what] = val; if (what === 'room' && (!o.room || (o.takeover && o.takeover.id === o.room))) delete o.takeover; }
    else if (what === 'takeover') { if (val && o.room) o.takeover = { id: val, after: (o.takeover && o.takeover.after) || Math.round(len / 10) * 5 }; else delete o.takeover; }
    else if (what === 'after' && o.takeover) o.takeover.after = +val;
    return clean(o, gms, len);
  }
  // the boxes on a booking for choosing who does what. The page gives its own buttons and lists:
  // o.btn(what, id, on, label), o.sel(what, [[value, label, chosen]], label for screen readers), o.note(part, id) = words to show, or ''
  function form(p, gms, start, len, name, esc, o) {
    p = p || {}; gms = list(gms); const t = p.takeover;
    const row = k => `<section><h4>${LABEL[k]}</h4><div class="tog">${gms.map(id => o.btn(k, id, p[k] === id, esc(name(id)))).join('')}</div>`
      + (k === 'room' && p.room ? `<div class="gmt">${o.sel('takeover', [['', 'Nobody', !t], ...gms.filter(id => id !== p.room).map(id => [id, name(id), !!t && t.id === id])], 'Who takes over the room')}<span>takes over${t ? ' at' : ''}</span>${t ? o.sel('after', times(start, len).map(([a, c]) => [a, c, a === t.after]), 'When they take over') : ''}</div>` : '')
      + [[k, p[k]], k === 'room' && t ? [k, t.id] : null].filter(x => x && x[1]).map(x => o.note(x[0], x[1])).filter(Boolean).map(x => `<p class="gmn">${esc(x)}</p>`).join('') + '</section>';
    return `<div class="gmf">${PARTS.map(row).join('')}</div>`;
  }
  // the times someone can take over: every 5 minutes inside the game
  const times = (start, len) => { const st = typeof start === 'number' ? start : mins(start), l = []; for (let a = 5; a < len; a += 5) l.push([a, clock(st + a)]); return l; };
  // training: a level that counts as trained covers every part
  const canDo = (rec, statuses, part) => !!rec && (!!((statuses || []).find(s => s.id === rec.status) || {}).qualifies || (rec.can_parts || []).includes(part));
  window.btbParts = { version: '1.0.0', PARTS, LABEL, clean, fits, of, span, extras, words, boxes, form, change, times, canDo, clock, list };
})();
