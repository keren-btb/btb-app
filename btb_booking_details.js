// btb_booking_details.js v1.1.0 (29 Dec 2026, Keren): a cancelled booking's deposit can be moved to their next game here, and it says where a
// moved one went (btb_deposits.js).
// v1.0.1 (29 Dec 2026, Keren): says when no deposit is expected (the tickbox in Who Owes Money).
// v1.0.0 (29 Dec 2026, Keren): everything about one booking in one box, opened from Reports
// (tap a booking in any table). Keren: "basically every bit of information about this booking so that I can go back
// and check if someone queries something".
//   btbStory.open(id)          opens the box
//   btbStory.events(b, extra)  what happened, oldest first (used by the tests too)
//   btbStory.cancelInfo(b, log) when, by whom and why a booking was cancelled
// It uses helpers from reports.html (moneyState, corporateOf, fmtMoney…). It only reads, except 'Save reason' on a
// cancelled booking, which adds one line to that booking's staff comments.
// Who changed what comes from activity_log: kept since 14 Dec 2026, and only owners can read it.
(function () {
  const LOG_SINCE = '14 Dec 2026';
  const esc = (s) => escapeHtml(s);
  const utc = (s) => { if (!s) return null; const t = String(s); return new Date(/[zZ]|[+-]\d\d(:?\d\d)?$/.test(t) ? t : t.replace(' ', 'T') + 'Z'); };
  const list = (v) => { const a = safeJSON(v); return Array.isArray(a) ? a : typeof a === 'string' ? list(a) : []; };
  const nzDay = (d) => d.toLocaleDateString('en-NZ', { timeZone: 'Pacific/Auckland', weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const nzTime = (d) => d.toLocaleTimeString('en-NZ', { timeZone: 'Pacific/Auckland', hour: 'numeric', minute: '2-digit' }).replace(/\s?([ap])\.?m\.?/i, (m, a) => ' ' + a.toUpperCase() + 'M');
  const when = (s) => { const d = utc(s); return d && !isNaN(d) ? nzDay(d) + ', ' + nzTime(d) : ''; };
  const payKey = (p) => [p.at || '', p.amount, p.method, p.splitPerson || ''].join('|');
  const how = (m) => METHOD_LABELS[m] || m || 'not recorded';
  const day = (s) => new Date(s + 'T12:00').toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const payText = (p) => (p.refund || p.amount < 0 ? 'Money given back: ' + fmtMoney(Math.abs(p.amount)) : fmtMoney(p.amount) + ' paid') + ', ' + how(p.method) + (p.splitPerson ? ' (' + p.splitPerson + ')' : '') + (p.method === 'invoice' && p.status === 'pending' ? ' (not paid yet)' : '') + (p.ref ? ', ref ' + p.ref : '') + (p.reason ? ', ' + p.reason : '');
  const addText = (a) => { const n = parseFloat(a.amount) || 0; return (a.label || 'Extra') + ' ' + (n < 0 ? '-' : '') + fmtMoney(Math.abs(n)); };
  const whoText = (w) => (w === 'Online' ? 'the customer, on the website' : w === 'System' ? 'the app' : w || '');

  // One saved change in plain words. Several things changed at once give several lines.
  function changeLines(c, x) {
    const out = [], has = (k) => Object.prototype.hasOwnProperty.call(c, k);
    const names = (v) => list(v).map((id) => (x.staff || {})[id] || 'someone no longer on the staff list').join(' and ') || 'nobody';
    if (has('status')) {
      const [a, z] = c.status;
      out.push(z === 'cancelled' ? 'Cancelled' : z === 'completed' ? 'Marked as played' : z === 'confirmed' ? (a === 'completed' ? 'No longer marked as played' : a === 'cancelled' ? 'Cancellation taken back' : 'Booking confirmed') : 'Changed from ' + a + ' to ' + z);
    }
    if (has('no_show')) out.push(c.no_show[1] ? 'Marked as a no-show' : 'No-show mark taken off');
    if (has('game_name')) out.push('Game changed from ' + c.game_name[0] + ' to ' + c.game_name[1]);
    if (has('booking_date') || has('slot_time')) {
      const d = has('booking_date') ? c.booking_date : [null, null], t = has('slot_time') ? c.slot_time.map((v) => fmt12((v || '').slice(0, 5))) : [null, null];
      out.push('Moved from ' + [d[0] && day(d[0]), t[0]].filter(Boolean).join(', ') + ' to ' + [d[1] && day(d[1]), t[1]].filter(Boolean).join(', '));
    }
    if (has('players_booked')) { const [a, z] = c.players_booked, n = (z || 0) - (a || 0); out.push('Players changed from ' + a + ' to ' + z + (n > 0 ? ' (' + n + ' added)' : ' (' + -n + ' taken off)')); }
    if (has('players_actual') && c.players_actual[1] != null) out.push('Players who came: ' + c.players_actual[1]);
    if (has('addons')) {
      const o = list(c.addons[0]).map((a) => JSON.stringify(a)), n = list(c.addons[1]).map((a) => JSON.stringify(a));
      const left = o.slice(); n.forEach((s) => { const i = left.indexOf(s); if (i >= 0) left.splice(i, 1); else out.push('Added: ' + addText(JSON.parse(s))); });
      left.forEach((s) => out.push('Taken off: ' + addText(JSON.parse(s))));
    }
    if (has('total_amount')) out.push('Price changed from ' + (c.total_amount[0] == null ? 'nothing' : fmtMoney(c.total_amount[0])) + ' to ' + (c.total_amount[1] == null ? 'nothing' : fmtMoney(c.total_amount[1])));
    if (has('payments')) {
      const o = list(c.payments[0]), n = list(c.payments[1]), ok = o.map(payKey), nk = n.map(payKey);
      n.filter((p) => !ok.includes(payKey(p))).forEach((p) => out.push(payText(p)));
      o.filter((p) => !nk.includes(payKey(p))).forEach((p) => out.push('Payment taken off: ' + fmtMoney(p.amount) + ', ' + how(p.method)));
    }
    if (has('deposit_paid')) {
      if (c.deposit_paid[1]) {
        const d = x.after || {};
        out.push('Deposit marked as paid' + (d.deposit_amount != null ? ': ' + fmtMoney(d.deposit_amount) : '') + (d.deposit_method ? ', ' + how(d.deposit_method) : '') + (d.deposit_paid_at ? ', received ' + nzDay(utc(d.deposit_paid_at)) : '') + (d.deposit_ref ? ', ref ' + d.deposit_ref : ''));
      } else if (!(has('staff_notes') && /deposit moved to /.test(String(c.staff_notes[1])) && !/deposit moved to /.test(String(c.staff_notes[0])))) out.push('Deposit no longer marked as paid'); // moved: its staff comment says where
    } else {
      if (has('deposit_ref')) out.push('Deposit reference changed to ' + (c.deposit_ref[1] || 'nothing'));
      if (has('deposit_amount') && c.deposit_amount[1] != null && !(parseFloat(c.deposit_amount[1]) > 0)) out.push('No deposit expected, paying in full on the day');
      else if (has('deposit_amount')) out.push('Deposit changed from ' + (c.deposit_amount[0] == null ? 'nothing' : fmtMoney(c.deposit_amount[0])) + ' to ' + (c.deposit_amount[1] == null ? 'nothing' : fmtMoney(c.deposit_amount[1])));
      if (has('deposit_method') && c.deposit_method[1]) out.push('Deposit payment changed to ' + how(c.deposit_method[1]));
    }
    if (has('assigned_staff_ids')) out.push('Gamemaster changed from ' + names(c.assigned_staff_ids[0]) + ' to ' + names(c.assigned_staff_ids[1]));
    if (has('staff_notes')) {
      const o = list(c.staff_notes[0]), n = list(c.staff_notes[1]);
      n.filter((t) => !o.includes(t) && !/^Game changed from/.test(t)).forEach((t) => out.push('Staff comment added: ' + t));
      o.filter((t) => !n.includes(t)).forEach((t) => out.push('Staff comment taken off: ' + t));
    }
    if (has('tags')) {
      const o = list(c.tags[0]), n = list(c.tags[1]), nm = (id) => (x.tags || {})[id] || id;
      n.filter((t) => !o.includes(t)).forEach((t) => out.push('Tag added: ' + nm(t))); o.filter((t) => !n.includes(t)).forEach((t) => out.push('Tag taken off: ' + nm(t)));
    }
    if (has('gm_notes') && c.gm_notes[1]) out.push('Gamemaster notes: ' + c.gm_notes[1]);
    if (has('time_taken') && c.time_taken[1] != null) out.push('Finished in ' + c.time_taken[1] + ' minutes' + (has('clues_given') && c.clues_given[1] != null ? ' with ' + c.clues_given[1] + ' clue' + (c.clues_given[1] === 1 ? '' : 's') : ''));
    if (has('client_id')) out.push(c.client_id[0] ? 'Moved to another customer record' : 'Linked to a customer record');
    if (has('occasion')) out.push('Occasion changed to ' + (c.occasion[1] || 'none'));
    if (has('notes_when_booked')) out.push('Booking note changed to: ' + (c.notes_when_booked[1] || 'nothing'));
    if (has('group_booking_id')) out.push(c.group_booking_id[1] ? 'Put in a group with other games' : 'Taken out of its group');
    if (has('confirmation_email_sent_at') && c.confirmation_email_sent_at[1]) out.push('Confirmation email sent');
    return out; // timers, photos and the like are left out
  }

  // What happened, oldest first: [{at, lines, who}]
  function events(b, x) {
    x = x || {}; const ev = [], add = (at, lines, who, more) => { if (at && lines.length) ev.push({ at: utc(at).toISOString(), lines, who: whoText(who), ...(more || {}) }); };
    const log = x.log || [], made = log.find((l) => l.action === 'added');
    const src = b.source === 'online' ? 'Booked on the website' : b.source === 'cal.com' ? 'Booked on the old booking page (cal.com)' : 'Added by staff';
    const first = (made && made.row_data) || {};
    add(b.created_at, [src + ': ' + (first.game_name || b.game_name) + ', ' + (first.players_booked || b.players_booked) + ' player' + ((first.players_booked || b.players_booked) === 1 ? '' : 's')], made && made.who !== 'Online' && made.who !== 'System' ? made.who : (x.staff || {})[b.created_by_staff]);
    const seenPay = new Set(); let depLogged = false, mailLogged = false;
    log.filter((l) => l.action === 'changed' && l.changes).forEach((l) => {
      const lines = changeLines(l.changes, { ...x, after: l.row_data });
      if (l.changes.payments) list(l.changes.payments[1]).forEach((p) => seenPay.add(payKey(p)));
      if (l.changes.deposit_paid && l.changes.deposit_paid[1]) depLogged = true;
      if (l.changes.confirmation_email_sent_at) mailLogged = true;
      add(l.at, lines, l.who);
    });
    // saved with the booking itself (or before the log began)
    list(b.payments).filter((p) => !seenPay.has(payKey(p))).forEach((p) => add(p.at, [payText(p)], p.by));
    if (b.deposit_paid && !depLogged && b.deposit_paid_at) add(b.deposit_paid_at, ['Deposit received: ' + fmtMoney(depositPaidAmount(b)) + ', ' + how(b.deposit_method) + (b.deposit_ref ? ', ref ' + b.deposit_ref : '')], b.deposit_recorded_by, { dayOnly: true });
    if (b.confirmation_email_sent_at && !mailLogged) add(b.confirmation_email_sent_at, ['Confirmation email sent'], '');
    if (!log.length) list(b.addons).filter((a) => a.at).forEach((a) => add(a.at, ['Added: ' + addText(a)], a.by));
    (x.invoices || []).forEach((i) => {
      add(i.created_at, ['Invoice ' + i.invoice_number + ' made for ' + fmtMoney(i.total)], i.created_by);
      if (i.sent_at) add(i.sent_at, ['Invoice ' + i.invoice_number + ' sent' + (i.sent_to ? ' to ' + i.sent_to : '')], '');
      if (i.paid_at) add(i.paid_at, ['Invoice ' + i.invoice_number + ' paid: ' + fmtMoney(i.paid_amount || i.total) + (i.paid_method ? ', ' + how(i.paid_method) : '') + (i.paid_ref ? ', ref ' + i.paid_ref : '')], '');
    });
    const from = utc(b.created_at), to = b.booking_date ? new Date(b.booking_date + 'T12:00') : null;
    (x.messages || []).filter((m) => { const d = utc(m.created_at); return !/^Booking confirmation sent/.test(m.content || '') && d >= new Date(from - 2 * 864e5) && (!to || d <= new Date(+to + 14 * 864e5)); }).forEach((m) => {
      const mail = m.type === 'email', dir = m.direction === 'outbound';
      add(m.created_at, [mail ? (dir ? 'Email to the customer' : 'Email from the customer') + (m.subject ? ': ' + m.subject : '') : (dir ? 'Note' : 'Message or note')], '', { full: m.content || '' });
    });
    return ev.sort((p, q) => p.at.localeCompare(q.at));
  }

  // When, by whom and why. log = this booking's change to 'cancelled', if it was logged.
  function cancelInfo(b, log) {
    const notes = list(b.staff_notes), n = String(b.notes_when_booked || ''); let why = '', m;
    for (const t of notes) {
      if ((m = /^Cancelled because: ([\s\S]*?)(?: \([^()]*\))?$/.exec(t))) why = m[1];
      else if (/^Cancelled by the customer in cal\.com/.test(t)) why = (m = /reason: ([\s\S]*)$/.exec(t)) ? m[1] : 'Customer cancelled on the old booking page';
      else if (!why && (m = /^Time request declined[^:]*(?:pm|am)(?:: ([\s\S]*))?$/i.exec(t))) why = 'Time request turned down' + (m[1] ? ': ' + m[1] : '');
      else if (!why && /^Group request closed/.test(t)) why = 'Group request closed';
      else if (!why && /no[ -]?show/i.test(t)) why = 'Staff comment: ' + t;
    }
    // turned down through the server: the log says 'the app', the note says who pressed it
    const by = (notes.map((t) => /^(?:Time request declined|Group request closed) by (.+?) \d{1,2} \w{3}/.exec(t)).find(Boolean) || [])[1] || '';
    if (!why && /Abandoned before confirming/i.test(n)) why = "Didn't finish booking online";
    if (!why && (m = /Rescheduled to[^|·]*/i.exec(n))) why = m[0].trim();
    let at = log && log.at, sure = !!at;
    if (!at && b.updated_at && Math.abs(utc(b.updated_at) - utc(b.created_at)) > 60000) at = b.updated_at;
    return { at: at ? utc(at) : null, sure, who: by || (log ? whoText(log.who) : ''), why };
  }

  const css = '.bst-ov{position:fixed;inset:0;z-index:9000;background:rgba(17,24,39,.65);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:18px 10px}'
    + '.bst-box{width:100%;max-width:720px;margin:0 auto;background:#fff;color:#111827;border-radius:16px;font-size:15px;line-height:1.45;overflow:hidden}'
    + '.bst-top{background:#1a1035;color:#fff;padding:14px 16px;display:flex;gap:12px;align-items:flex-start}.bst-top h2{font-size:20px;line-height:1.25;margin:0 0 2px;color:#fff}.bst-top div{flex:1;min-width:0}.bst-top p{margin:0;font-size:15px;color:#fff}'
    + '.bst-x{flex:none;width:44px;height:44px;border-radius:12px;border:2px solid #fff;background:transparent;color:#fff;font-size:22px;line-height:1;cursor:pointer}'
    + '.bst-in{padding:14px 16px 18px}.bst-in h3{font-size:16px;margin:18px 0 6px;color:#111827;border-bottom:2px solid #07b4c5;padding-bottom:3px}.bst-in h3:first-child{margin-top:0}'
    + '.bst-r{display:flex;gap:10px;padding:5px 0;border-bottom:1px solid #e5e7eb}.bst-r>span:first-child{flex:0 0 128px;font-weight:600}.bst-r>span:last-child{flex:1;min-width:0;overflow-wrap:anywhere}'
    + '.bst-owe{font-size:18px;font-weight:700;padding:8px 0 2px}.bst-ev{padding:8px 0;border-bottom:1px solid #e5e7eb;overflow-wrap:anywhere}.bst-ev b{display:block;font-size:14px}.bst-ev small{font-size:14px;color:#374151}'
    + '.bst-ev summary{cursor:pointer;color:#0e7490;font-weight:600}.bst-ev pre{white-space:pre-wrap;font:inherit;background:#f3f4f6;border-radius:8px;padding:8px;margin:6px 0 0}'
    + '.bst-btns{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}.bst-b{display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:10px;border:2px solid #1a1035;background:#fff;color:#1a1035;font:700 15px/1.2 inherit;font-family:inherit;text-decoration:none;cursor:pointer}'
    + '.bst-why{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}.bst-why input{flex:1 1 200px;font:inherit;font-size:16px;padding:9px 10px;border:2px solid #374151;border-radius:10px;color:#111827}.bst-msg{color:#b91c1c;font-weight:600;min-height:20px}'
    + '@media (max-width:480px){.bst-r>span:first-child{flex-basis:104px}.bst-ov{padding:8px 6px}}';
  const row = (l, v) => v == null || v === '' ? '' : `<div class="bst-r"><span>${esc(l)}</span><span>${v}</span></div>`;

  function html(b, x) {
    const m = moneyState(b, x.invoices), corp = corporateOf(b, x.invoices), cancelled = b.status === 'cancelled', pays = list(b.payments), adds = list(b.addons), tags = list(b.tags).map((t) => (x.tags || {})[t]).filter(Boolean);
    const ci = cancelled ? cancelInfo(b, (x.log || []).slice().reverse().find((l) => l.changes && l.changes.status && l.changes.status[1] === 'cancelled')) : null;
    const others = (x.others || []).filter((o) => o.id !== b.id && !['abandoned'].includes(o.status));
    const same = new Set(others.filter((o) => (o.status === 'cancelled' || o.no_show) && !(o.group_booking_id && o.group_booking_id === b.group_booking_id)).map((o) => o.group_booking_id || o.id)).size;
    const c = b.clients || {}, contact = [c.phone, c.email].filter(Boolean).map(esc).join('<br>');
    const gms = list(b.assigned_staff_ids).map((id) => (x.staff || {})[id] || 'Someone no longer on the staff list').map(esc).join(', ');
    let dep = '';
    if (b.deposit_paid) dep = esc(fmtMoney(depositPaidAmount(b)) + ' paid, ' + how(b.deposit_method)) + (b.deposit_paid_at ? '<br>Received ' + esc(nzDay(utc(b.deposit_paid_at))) : '<br>Date not recorded') + (b.deposit_ref ? '<br>Reference: ' + esc(b.deposit_ref) : '') + (b.deposit_recorded_by ? '<br>Recorded by ' + esc(b.deposit_recorded_by) : '');
    else if (cancelled && list(b.staff_notes).some((t) => /deposit moved to /.test(t))) dep = 'Moved to another booking';
    else if (parseFloat(b.deposit_amount) > 0) dep = esc(fmtMoney(b.deposit_amount)) + ' asked for, <b>not paid as a deposit</b>' + (b.deposit_method ? '<br>Said they\'d pay by: ' + esc(how(b.deposit_method)) : '');
    else if (b.status === 'confirmed' && !(m.paid > 0) && m.owing > 0) dep = b.deposit_amount != null && b.deposit_amount !== '' ? 'None expected, paying in full on the day' : 'The usual deposit, <b>not paid yet</b>';
    else dep = 'No deposit recorded';
    const inv = (x.invoices || []).map((i) => `<b>${esc(i.invoice_number)}</b>, ${esc(fmtMoney(i.total))} to ${esc(i.bill_to || '')}: ` + (i.sent_at ? 'sent ' + esc(when(i.sent_at)) : 'not sent') + (i.status === 'paid' ? ', paid ' + esc(i.paid_at ? nzDay(utc(i.paid_at)) : '') : i.status === 'void' ? ', cancelled' : ', <b>not paid yet</b>')).join('<br>');
    const ev = events(b, x), st = bookingState(b);
    return `<div class="bst-top"><div><h2 id="bstTitle">${esc(customerName(b))}</h2><p>${esc(b.game_name)} · ${esc(day(b.booking_date))}${b.time_tbc ? '' : ', ' + esc(fmt12((b.slot_time || '').slice(0, 5)))}</p></div><button class="bst-x" type="button" data-bst="close" aria-label="Close">✕</button></div>
    <div class="bst-in">
      <h3>Money</h3>
      <div><span class="badge ${m.badge}">${esc(m.label)}</span> <span class="badge ${st.badge}">${esc(st.label)}</span>${corp ? ' <span class="badge badge-purple">Corporate</span>' : ''}</div>
      ${!cancelled && m.owing > 0 ? `<div class="bst-owe">${esc(fmtMoney(m.owing))} still to pay</div>` : ''}
      ${row('Price', b.total_amount == null ? 'No price saved' : esc(fmtMoney(b.total_amount)))}
      ${adds.length ? row('Extras and money off', adds.map((a) => esc(addText(a)) + (a.by ? ' (' + esc(a.by) + ')' : '')).join('<br>')) : ''}
      ${row('Deposit', dep)}<div id="bstDep" style="margin:8px 0"></div>
      ${row('Payments', pays.length ? pays.map((p) => esc(payText(p)) + (p.at ? '<br><small>' + esc(when(p.at)) + '</small>' : '')).join('<br>') : b.deposit_paid ? 'Nothing after the deposit yet' : 'None recorded')}
      ${(x.vouchers || []).length ? row('Voucher', x.vouchers.map((v) => `<b>${esc(v.code)}</b>, worth ${esc(fmtMoney(v.value))}` + (v.purchased_by ? ', bought by ' + esc(v.purchased_by) : '') + (v.paid_amount ? ', ' + esc(fmtMoney(v.paid_amount) + ' paid, ' + how(v.how_paid)) + (v.paid_at ? ' on ' + esc(nzDay(utc(v.paid_at))) : '') : '')).join('<br>')) : ''}
      ${row('Invoice', inv || 'None made')}
      ${row('For Xero', corp ? '<b>182 Sales - Corporate</b><br>' + esc(corp.why) : 'Nothing here says it was a business. If it was the public, it\'s <b>181 Sales</b>.')}
      ${cancelled ? `<h3>Cancelled</h3>
        ${row('When', ci.at ? (ci.sure ? '' : 'About ') + esc(when(ci.at)) + (ci.sure ? '' : ' (the last change to it; the exact time wasn\'t kept)') : 'Not recorded')}
        ${row('By', esc(ci.who) || 'Not recorded')}
        ${row('Why', ci.why ? esc(ci.why) : `No reason saved.<div class="bst-why"><input id="bstWhy" maxlength="300" placeholder="Type why, if you know" aria-label="Why it was cancelled"><button type="button" class="bst-b" data-bst="why">Save reason</button></div><div class="bst-msg" id="bstWhyMsg" role="status"></div>`)}` : ''}
      ${same ? row('Before', esc(same + ' other cancelled booking' + (same === 1 ? '' : 's') + ' or no-show' + (same === 1 ? '' : 's') + ' from this customer')) : ''}
      <h3>Booking</h3>
      ${row('Booked', esc(when(b.created_at)))}
      ${row('Where', b.source === 'online' ? 'On the website' : b.source === 'cal.com' ? 'Old booking page (cal.com)' : 'Added by staff')}
      ${row('Players', esc(b.players_booked) + ' booked' + (b.players_actual != null ? ', ' + esc(b.players_actual) + ' came' : ''))}
      ${row('Occasion', esc([b.occasion, [b.name_of_special_person, b.age_of_special_person].filter(Boolean).join(', ')].filter(Boolean).join(': ')))}
      ${row('Gamemaster', gms)}
      ${row('Tags', tags.map(esc).join(', '))}
      ${row('Contact', contact)}
      ${row('Company', c.company ? esc(c.company) : '')}
      <h3>Comments</h3>
      ${row('When booked', esc(b.notes_when_booked)) + row('Staff', list(b.staff_notes).map(esc).join('<br>')) + row('Gamemaster', esc(b.gm_notes)) + ((x.waivers || 0) ? row('Waivers', esc(x.waivers + ' signed')) : '') || '<div>No comments.</div>'}
      <h3>What happened</h3>
      ${ev.map((e) => `<div class="bst-ev"><b>${esc(e.dayOnly ? nzDay(new Date(e.at)) : when(e.at))}</b>${e.lines.map(esc).join('<br>')}${e.who ? ` <small>by ${esc(e.who)}</small>` : ''}${e.full ? `<details><summary>Read it</summary><pre>${esc(e.full)}</pre></details>` : ''}</div>`).join('')}
      ${utc(b.created_at) < new Date('2026-12-14T07:00:00Z') || !(x.log || []).length ? `<p style="margin:8px 0 0">Who changed what has been kept since ${LOG_SINCE}, for owners to see. Changes before then weren't kept, except what's above.</p>` : ''}
      ${(x.failed || []).length ? `<p class="bst-msg">Didn't load: ${esc(x.failed.join(', '))}. Close this and tap the booking again.</p>` : ''}
      ${others.length ? `<h3>Their other bookings</h3>${others.sort((p, q) => q.booking_date.localeCompare(p.booking_date)).map((o) => row(fmtDate(o.booking_date), `<a href="#" data-bst="go" data-id="${esc(o.id)}" style="color:#0e7490;font-weight:600">${esc(o.game_name)}</a>, ${esc(bookingState(o).label.toLowerCase())}`)).join('')}` : ''}
      <div class="bst-btns"><a class="bst-b" href="btb_app.html?date=${esc(b.booking_date)}&booking=${esc(b.id)}">Open in the calendar</a>${b.client_id && !b.pastLocked ? `<a class="bst-b" href="clients.html?client=${esc(b.client_id)}">Open the customer</a>` : ''}<button type="button" class="bst-b" data-bst="close">Close</button></div>
    </div>`;
  }

  let ov = null, cur = null, seq = 0, lastFocus = null;
  function close() { if (!ov) return; ov.remove(); ov = null; cur = null; seq++; document.body.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  async function get(name, path, failed) {
    try { const r = await fetch(`${SB_URL}/rest/v1/${path}`, { headers: H() }); if (!r.ok) throw new Error('HTTP ' + r.status); const j = await r.json(); return Array.isArray(j) ? j : []; }
    catch (e) { failed.push(name); console.error('Booking details: ' + name, e); return []; }
  }
  async function open(id) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return;
    const my = ++seq, failed = [];
    if (!ov) {
      lastFocus = document.activeElement;
      if (!document.getElementById('bstCss')) { const s = document.createElement('style'); s.id = 'bstCss'; s.textContent = css; document.head.appendChild(s); }
      ov = document.createElement('div'); ov.className = 'bst-ov'; document.body.appendChild(ov); document.body.style.overflow = 'hidden';
      ov.addEventListener('click', click);
    }
    ov.innerHTML = '<div class="bst-box" role="dialog" aria-modal="true" aria-label="Booking details"><div class="bst-in" style="padding:40px;text-align:center"><span class="spinner"></span>Loading the booking…</div></div>';
    const rows = await get('the booking', `game_bookings?id=eq.${id}&select=*,clients(first_name,last_name,email,phone,company,source)`, failed);
    if (my !== seq) return;
    if (window.btbPast) await btbPast.fill(rows);
    const b = rows[0];
    if (!b) { ov.firstChild.innerHTML = '<div class="bst-in"><p>This booking couldn\'t be opened. Check the internet and try again.</p><div class="bst-btns"><button type="button" class="bst-b" data-bst="close">Close</button></div></div>'; return; }
    const gid = b.group_booking_id;
    const [log, inv, msgs, others, staff, waivers] = await Promise.all([
      get('the change log', `activity_log?table_name=eq.game_bookings&row_id=eq.${id}&order=at.asc,id.asc&limit=1000&select=at,who,action,changes,row_data`, failed),
      get('invoices', `invoices?${gid ? `or=(booking_ids.cs.%7B${id}%7D,group_booking_id.eq.${gid})` : `booking_ids=cs.%7B${id}%7D`}&order=created_at.asc&select=*`, failed),
      b.client_id ? get('messages', `client_interactions?client_id=eq.${b.client_id}&order=created_at.asc&limit=500&select=type,direction,subject,content,created_at`, failed) : [],
      b.client_id ? get('their other bookings', `game_bookings?client_id=eq.${b.client_id}&select=id,game_name,booking_date,status,no_show,group_booking_id`, failed) : [],
      get('staff names', 'staff?select=id,name', failed),
      get('waivers', `waivers?booking_id=eq.${id}&select=id`, failed),
    ]);
    if (my !== seq) return;
    const codes = list(b.addons).map((a) => (String(a.voucher || a.label || '').match(/BTB-[A-Z0-9]{6}/) || [])[0]).filter(Boolean);
    const x = { log, invoices: inv, messages: msgs, others, staff: Object.fromEntries(staff.map((s) => [s.id, s.name])), tags: tagNames, waivers: waivers.length, failed, vouchers: allVouchers.filter((v) => v.used_on_booking === id || codes.includes(v.code)) };
    cur = b; ov.firstChild.innerHTML = html(b, x); ov.scrollTop = 0; ov.querySelector('.bst-x').focus({ preventScroll: true });
    // v1.1.0: a deposit from a cancelled booking: waiting, moved, or the buttons to move it
    if (window.btbDeposits && b.client_id && !b.pastLocked) btbDeposits.panel(document.getElementById('bstDep'), b.client_id, { booking: id, changed: () => { open(id); if (window.refreshReports) refreshReports(); } });
  }
  async function saveWhy() {
    const inp = document.getElementById('bstWhy'), msg = document.getElementById('bstWhyMsg'), why = inp.value.trim(); if (!why) { msg.textContent = 'Type the reason first.'; return; }
    const id = cur.id; msg.textContent = 'Saving…';
    try {
      const u = `${SB_URL}/rest/v1/game_bookings?id=eq.${id}`;
      const g = await fetch(u + '&select=staff_notes', { headers: H() }); if (!g.ok) throw new Error('HTTP ' + g.status);
      const now = (await g.json())[0]; if (!now) throw new Error('booking not found');
      const stamp = new Date().toLocaleString('en-NZ', { timeZone: 'Pacific/Auckland', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
      const r = await fetch(u, { method: 'PATCH', headers: { ...H(), Prefer: 'return=representation' }, body: JSON.stringify({ staff_notes: JSON.stringify([...list(now.staff_notes), `Cancelled because: ${why.replace(/[()\s]+/g, ' ').trim()} (${(currentUser && currentUser.name) || 'staff'}, ${stamp})`]) }) });
      if (!r.ok) throw new Error('HTTP ' + r.status); if (!(await r.json())[0]) throw new Error('not saved');
      open(id); if (window.refreshReports) refreshReports();
    } catch (e) { msg.textContent = 'Not saved: ' + e.message; }
  }
  function click(e) {
    if (e.target === ov) return close();
    const t = e.target.closest('[data-bst]'); if (!t) return;
    const a = t.dataset.bst; if (a === 'close') close(); else if (a === 'why') saveWhy(); else if (a === 'go') { e.preventDefault(); open(t.dataset.id); }
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ov) close(); });
  window.btbStory = { open, close, events, changeLines, cancelInfo, html, isOpen: () => !!ov };
})();
