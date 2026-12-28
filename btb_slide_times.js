/* btb_slide_times.js v1.0.0 (28 Dec 2026): start times that slide to fit.
   Keren: "Can't reset in 15. Need to have flexible start times possibly", then "Option A" (slide to fit).
   The Cube holds its room for 105 minutes (75 to play, 30 to reset) but the usual start times are 90 minutes apart, so one
   booking used to close the times on both sides of it. For a game ticked in Settings > Games, a usual time that is in the way of
   another booking of THE SAME game now moves just enough to fit: with a 6:30 PM game, 5:00 becomes 4:45 and 8:00 becomes 8:15.
   Rules:
    - a time only moves when a booking of the same game is in the way, by the least it can, and never by more than 45 minutes;
    - it moves to a quarter hour if one fits, otherwise to the nearest 5 minutes;
    - every offered time belongs to one usual time, so a day never has more times than usual;
    - a usual time that is already used by a booking (even one that was itself moved) is not offered again;
    - if nothing fits, the usual time stays in the list and shows as Full, the same as before.
   It only decides WHICH start times are listed. Whether a time can be booked (game master free, call-to-book, requests, closed
   days) is still decided by the page, and the database still refuses two bookings that overlap.
   Used by booking_widget.html, btb_app.html, btb_calendar_new.js and front_desk.html. No page needs it to load: without it
   they list the usual times. Which games slide: bookingConfig.slideGames (list of game ids); until it is set, only The Cube. */
(function () {
  if (window.btbSlide) return;
  const MAX = 45, APART = 45, FIRST = ['g_hire_cube'];
  const mins = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
  const hhmm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const num = (v, d) => (v === null || v === undefined || v === '' || isNaN(Number(v)) ? d : Number(v));
  const len = g => Number(g && g.duration) || 60;
  const buf = g => num(g && (g.bufferMinutes !== undefined ? g.bufferMinutes : g.buffer_minutes), 30);

  // Which games slide. The cafe never does: several tables can start at the same time there.
  function list(config) { return Array.isArray(config && config.slideGames) ? config.slideGames : FIRST; }
  function on(config, game) { return !!game && game.category !== 'cafe' && list(config).includes(game.id); }

  // The minutes a booking ties its game up for, reset included. A hire: from drop-off (or its start) to pick-up (or start + hire
  // time), because the game is away. The same sums as bookingRoomWindow() in the booking page and gameWindow() in the BtB App.
  function windowOf(game, b) {
    const s = mins(b.slot_time || b.time), L = len(game), B = buf(game);
    if ((b.play_location || b.playLocation) !== 'hire') return { s, e: s + L + B, start: s };
    const hours = num(game && (game.hirePeriodHours !== undefined ? game.hirePeriodHours : game.hire_period_hours), 0);
    const drop = b.dropoff_time || b.dropoffTime, pick = b.pickup_time || b.pickupTime;
    let a = s, e = s + Math.max(hours ? Math.round(hours * 60) : L, L);
    if (drop && mins(drop) < a) a = mins(drop);
    if (pick) e = mins(pick) > a ? mins(pick) : 24 * 60; // picked up earlier than it went out = comes back the next day
    return { s: a, e: e + B, start: null };
  }

  // usual: ['10:30', ...]; bookings: this game's bookings that day (confirmed, requested or completed).
  // Gives back [{ t, from, moved, full }] in time order: t = the time to show, from = the usual time it belongs to.
  function fit(game, usual, bookings) {
    const need = len(game) + buf(game), wins = (bookings || []).map(b => windowOf(game, b));
    const U = [...new Set((usual || []).map(mins))].sort((a, b) => a - b);
    const clash = m => wins.some(w => m < w.e && m + need > w.s);
    const used = new Set(); // each booking uses up the usual time it is nearest to
    wins.forEach(w => {
      if (w.start === null) return;
      const near = U.filter(u => Math.abs(u - w.start) <= MAX).sort((a, b) => Math.abs(a - w.start) - Math.abs(b - w.start))[0];
      if (near !== undefined) used.add(near);
    });
    const out = U.map(u => ({ u, m: u, full: clash(u) }));
    const taken = out.filter(o => !o.full).map(o => o.m);
    const options = u => {
      const l = [];
      for (let m = Math.ceil((u - MAX) / 5) * 5; m <= u + MAX; m += 5) if (m >= 0 && m + len(game) <= 1440 && !clash(m)) l.push(m);
      return l.sort((a, b) => (a % 15 ? 1 : 0) - (b % 15 ? 1 : 0) || Math.abs(a - u) - Math.abs(b - u) || a - b);
    };
    out.filter(o => o.full && !used.has(o.u)).map(o => ({ o, l: options(o.u) })).filter(x => x.l.length)
      .sort((a, b) => Math.abs(a.l[0] - a.o.u) - Math.abs(b.l[0] - b.o.u) || a.o.u - b.o.u)
      .forEach(({ o, l }) => {
        const m = l.find(x => taken.every(t => Math.abs(t - x) >= APART));
        if (m !== undefined) { o.m = m; o.full = false; taken.push(m); }
      });
    return out.map(o => ({ t: hhmm(o.m), from: hhmm(o.u), moved: o.m !== o.u, full: o.full })).sort((a, b) => a.t.localeCompare(b.t));
  }

  // The usual start times for a game on a weekday (0 = Sunday), the game's own if it has them. borrow: on a weekday that is closed
  // with no times of its own, the times of the nearest open day, the same way the booking page does it when an owner opens a day.
  function usual(config, gameId, dow, borrow) {
    const T = (config && config.slotTimes) || {}, of = d => { const c = T[d] || {}; return Array.isArray(c) ? c : c[gameId] || c.default || []; };
    const has = d => { const c = T[d]; return !!c && (Array.isArray(c) ? c.length > 0 : Object.values(c).some(v => Array.isArray(v) && v.length)); };
    const open = d => !!(((config && config.openingHours) || []).find(o => Number(o.day) === d) || {}).open;
    if (borrow && !open(dow) && !has(dow)) {
      const order = dow === 0 || dow === 6 ? [6, 5, 4, 3, 2, 1, 0] : [dow + 1, dow - 1, dow + 2, dow - 2, dow + 3, dow - 3, dow + 4, dow - 4, 6, 0];
      const d = order.find(x => x >= 0 && x <= 6 && x !== dow && open(x) && has(x));
      return d === undefined ? [] : [...of(d)].sort();
    }
    return [...of(dow)].sort();
  }

  window.btbSlide = { version: '1.0.0', MAX, list, on, fit, usual, windowOf };
})();
