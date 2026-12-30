/* btb_email_box.js v1.3.0 (30 Dec 2026): photos can go with the email (btb_email_photos.js, loaded before this file).
   v1.2.0 (29 Dec 2026): a client with two addresses has a To list to pick which one to send to.
   v1.1.0 (28 Dec 2026): an address that looks wrong can be corrected in the box (btb_email_check.js), and a failed send
   says why and keeps the message. v1.0.0 (26 Dec 2026): the client page's email box, opened over the page you are on.
   Keren: "3dot menu and email on customer booking tries to open outlook but it needs to use the email in the profile via resend."
   btbEmail.open({clientId, email, name, bookingKey}) draws the box. Opening it never sends anything: only Send email does.
   It sends the same way as the Clients page (btb-admin 'send_enquiry_template_email', through Resend), which also saves the
   email on the client's record. Needs btb_email_blocks.js on the page, and the page's own SB_URL, H, callEdgeFunction,
   currentUser and escapeHtml. Who may send: btbEmail.allowed(). The server also refuses casual logins by itself. */
(function () {
  const FROM = 'Beyond the Box <enquiries@mail.btbescaperooms.co.nz>', SUBJECT = 'Your booking at Beyond the Box';
  const NO = "Your login can't email customers. Please ask Keren or Joolz.";
  const h = s => escapeHtml(s == null ? '' : String(s)), $ = id => document.getElementById(id);
  let box = null, st = {}, who = null, templates = null, turn = 0, sending = false, back = null, pics = null;

  // the same people who can email from a client's page
  function allowed() {
    const u = currentUser; if (!u) return false;
    if (u.role === 'admin' || u.role === 'manager') return true;
    return u.role !== 'gamemaster_own' && (u.allowedTabs || []).includes('leads');
  }

  const CSS = `#btbEmailBox{position:fixed;inset:0;z-index:3000;background:rgba(17,24,39,.55);display:flex;align-items:flex-start;justify-content:center;padding:12px;overflow:auto;-webkit-overflow-scrolling:touch}
#btbEmailBox .eb{background:#fff;border-radius:14px;width:100%;max-width:660px;padding:14px;box-shadow:0 10px 30px rgba(0,0,0,.3);color:#111827;font-size:14px;margin:auto 0;box-sizing:border-box;min-width:0}
#btbEmailBox .eh{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px}
#btbEmailBox h2{font-size:18px;font-weight:700;margin:0;line-height:1.25;outline:none}#btbEmailBox .to{font-size:14px;color:#1f2937;margin-top:2px;overflow-wrap:anywhere}
#btbEmailBox .ex{min-width:44px;min-height:44px;border:2px solid #1a1035;background:#fff;color:#1a1035;border-radius:10px;font:inherit;font-weight:700;cursor:pointer;flex:none}
#btbEmailBox .form-label{font-size:12px;color:#374151;text-transform:none;letter-spacing:0}
#btbEmailBox .form-input,#btbEmailBox .form-select,#btbEmailBox textarea{box-sizing:border-box;width:100%;font:inherit;font-size:14px;color:#111827;background:#fff;border:1px solid #9ca3af;border-radius:8px;padding:9px 10px}
#btbEmailBox textarea.em{min-height:170px;resize:vertical;line-height:1.45}
#btbEmailBox .ef{font-size:12px;color:#4b5563;margin:4px 0 8px;overflow-wrap:anywhere}#btbEmailBox .ms{font-size:14px;font-weight:600;min-height:20px;margin-bottom:6px}
#btbEmailBox .ea{display:flex;gap:8px;flex-wrap:wrap}#btbEmailBox .ea button{min-height:46px;border-radius:10px;font:inherit;font-size:15px;font-weight:700;padding:8px 18px;cursor:pointer}
#btbEmailBox .es{background:#07b4c5;color:#1a1035;border:2px solid #07b4c5;flex:1 1 150px}#btbEmailBox .ec{background:#fff;color:#1a1035;border:2px solid #07b4c5}#btbEmailBox button:disabled{opacity:.6}
#btbEmailBox :focus-visible{outline:3px solid #1a1035;outline-offset:2px}`;

  const show = () => { if (!box) return; $('ebSubject').value = st.subject || ''; $('ebBody').value = st.body || ''; from(); };
  const from = () => { const t = (templates || []).find(x => x.id === st.templateId); $('ebFrom').textContent = 'From: ' + (t ? `${t.from_name} <${t.from_email}>` : FROM); };
  const say = (t, c) => { const m = $('ebMsg'); if (m) { m.textContent = t; m.style.color = c || '#374151'; } };
  // correct the address here: saved on the customer's record, and the message stays as typed
  const fixed = v => { if (!who) return; const second = who.field === 'email2'; who.email = who[second ? 'second' : 'main'] = v; toLine(); top(); if (who.onFixed && !second) who.onFixed(who.clientId, v); };
  const top = () => btbEmailCheck.fix($('ebToFix'), { email: who.email, field: who.field, clientId: who.clientId, then: fixed });
  // the To line: a list when the client has two addresses
  function toLine() {
    const t = $('ebTo');
    if (!who.second) { t.textContent = 'To: ' + who.email; return; }
    t.innerHTML = `<label for="ebToPick">To:</label> <select class="form-select" id="ebToPick" style="margin-top:4px"><option value="email">${h(who.main)}</option><option value="email2">${h(who.second)}</option></select>`;
    $('ebToPick').value = who.field;
    $('ebToPick').onchange = e => { who.field = e.target.value; who.email = who.field === 'email2' ? who.second : who.main; $('ebFix').innerHTML = ''; $('ebFix')._ec = null; top(); };
  }
  const again = (force, start) => btbEmailCheck.fix($('ebFix'), { email: who.email, field: who.field, clientId: who.clientId, force, start, title: force ? 'Check this email address' : '', reason: 'If it is wrong, correct it here.',
    button: who.clientId ? 'Save address and send' : 'Send to this address', then: v => { fixed(v); if (box) send(); } });
  const first = () => (who && who.first) || 'there';
  const blank = () => { const body = `Hi ${first()},\n\n`; return { templateId: '', subject: SUBJECT, body, genBody: body, bookingKey: st.bookingKey, voucherKey: st.voucherKey }; };

  function useTemplate(id) {
    const t = (templates || []).find(x => x.id === id), body = t && BTBMail.fill(t.body);
    st = t ? { templateId: id, subject: BTBMail.fill(t.subject), body, genBody: body, bookingKey: st.bookingKey, voucherKey: st.voucherKey } : blank();
    show(); BTBMail.render();
  }
  function pick(id) {
    const sel = $('ebTemplate');
    if (st.body !== st.genBody && !confirm('Replace what is in the message box? Your typed changes will be lost.')) { sel.value = st.templateId || ''; return; }
    BTBMail.ready().then(() => { if (box) useTemplate(id); });
  }
  function attach() {
    BTBMail.attach({
      el: $('ebBlocks'), bodyEl: () => $('ebBody'), subjectEl: () => $('ebSubject'), url: SB_URL, headers: () => H(),
      clientId: () => (box && who && who.clientId) || null, first, myName: () => String((currentUser && currentUser.name) || '').trim() || 'Beyond the Box', role: () => currentUser && currentUser.role,
      state: () => st,
      apply: next => { st = next; $('ebTemplate').value = ''; show(); },
      applyTemplate: useTemplate,
    });
  }

  async function open(o) {
    if (!allowed()) { alert(NO); return; }
    if (box) return;
    const mine = ++turn; back = document.activeElement; sending = false;
    who = { clientId: o.clientId || null, email: btbEmailCheck.clean(o.email), onFixed: o.onFixed, name: (o.name || '').trim(), first: (o.name || '').trim().split(/\s+/)[0] };
    who.field = 'email'; who.main = who.email; who.second = '';
    st = { bookingKey: o.bookingKey }; st = blank();
    if (!$('ebCss')) { const c = document.createElement('style'); c.id = 'ebCss'; c.textContent = CSS; document.head.appendChild(c); }
    box = document.createElement('div'); box.id = 'btbEmailBox'; box.className = 'veil';
    box.innerHTML = `<div class="eb" role="dialog" aria-modal="true" aria-labelledby="ebTitle">
      <div class="eh"><div style="min-width:0"><h2 id="ebTitle" tabindex="-1">Email ${h(who.name || 'this customer')}</h2><div class="to" id="ebTo">To: ${h(who.email)}</div></div><button type="button" class="ex" aria-label="Close" onclick="btbEmail.close()">✕</button></div>
      <div id="ebToFix"></div>
      <div id="ebBlocks"></div>
      <div class="form-row"><label class="form-label" for="ebTemplate">Template</label><select class="form-select" id="ebTemplate"><option value="">Free-form (write your own)</option></select></div>
      <div class="form-row"><label class="form-label" for="ebSubject">Subject</label><input class="form-input" type="text" id="ebSubject"></div>
      <label class="form-label" for="ebBody">Message</label><textarea class="em" id="ebBody"></textarea><div id="ebPhotos" style="margin-top:8px"></div>
      <div class="ef" id="ebFrom"></div><div class="ms" id="ebMsg" role="status"></div><div id="ebFix"></div>
      <div class="ea"><button type="button" class="es" id="ebSend"><i class="ti ti-send"></i> Send email</button><button type="button" class="ec" id="ebCancel">Cancel</button></div></div>`;
    document.body.appendChild(box); pics = btbEmailPhotos.make($('ebPhotos'), () => { const m = $('ebMsg'); if (m && m.textContent === btbEmailPhotos.WAIT) m.textContent = ''; }); show(); top();
    $('ebSubject').oninput = e => { st.subject = e.target.value; }; $('ebBody').oninput = e => { st.body = e.target.value; };
    $('ebTemplate').onchange = e => pick(e.target.value); $('ebSend').onclick = send; $('ebCancel').onclick = close;
    document.addEventListener('keydown', key, true); $('ebTitle').focus({ preventScroll: true });
    attach(); if (who.clientId) BTBMail.refresh();
    // the profile's own name and email, in case the booking on the screen is out of date
    if (who.clientId) fetch(`${SB_URL}/rest/v1/clients?id=eq.${encodeURIComponent(who.clientId)}&select=id,first_name,last_name,email,email2`, { headers: H() }).then(r => r.ok ? r.json() : []).then(rows => {
      const c = rows && rows[0]; if (!c || mine !== turn || !box || sending) return;
      const untouched = st.body === `Hi ${first()},\n\n`;
      if (c.email) who.email = who.main = btbEmailCheck.clean(c.email);
      who.field = 'email'; who.second = c.email && c.email2 ? btbEmailCheck.clean(c.email2) : '';
      if (c.first_name) who.first = String(c.first_name).trim();
      toLine(); top();
      if (untouched && !st.templateId) { st.body = st.genBody = `Hi ${first()},\n\n`; $('ebBody').value = st.body; }
    }).catch(() => {});
    if (!templates) try { templates = await callEdgeFunction('list_enquiry_templates', {}, currentUser.token); } catch (e) { templates = null; if (mine === turn && box) say('The templates could not load. You can still write your own.', '#b45309'); }
    if (mine === turn && box) { $('ebTemplate').innerHTML = '<option value="">Free-form (write your own)</option>' + (Array.isArray(templates) ? templates : []).map(t => `<option value="${h(t.id)}">${h(t.name)}</option>`).join(''); $('ebTemplate').value = st.templateId || ''; }
  }
  function close() {
    if (!box || sending) return;
    document.removeEventListener('keydown', key, true); pics.clear(); pics = null; box.remove(); box = null; turn++; st = {}; who = null;
    if (back && back.isConnected && back.focus) back.focus();
  }
  function key(e) {
    if (!box || document.querySelector('.bu-ask')) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); box.querySelector('.ex').click(); } // through the button, so the "not saved" question can ask
    else if (e.key === 'Tab') {
      const f = [...box.querySelectorAll('button,input,select,textarea')].filter(x => !x.disabled && x.getClientRects().length), a = document.activeElement;
      if (e.shiftKey ? a === f[0] || !box.contains(a) || a.id === 'ebTitle' : a === f[f.length - 1] || !box.contains(a)) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    }
  }
  async function send() {
    if (!box || sending) return;
    const subject = (st.subject || '').trim(), body = st.body || '';
    if (!who.email) return say('No email address on file.', '#b91c1c');
    if (!subject || !body.trim()) return say('Fill in the subject and message first.', '#b91c1c');
    if (body.trim() === `Hi ${first()},`) return say('Write your message first.', '#b91c1c');
    if (pics.busy()) return say(btbEmailPhotos.WAIT, '#b91c1c');
    const left = BTBMail.unfilled(subject + '\n' + body);
    if (left.length) return say('Not sent. Fill in ' + left.join(', ') + ' first.', '#b91c1c');
    if (btbEmailCheck.problem(who.email)) { const typed = $('ebToFix').querySelector('.btb-ec-in')?.value; $('ebToFix').innerHTML = ''; $('ebToFix')._ec = null; again(false, typed); return say('Not sent. Your message is still here.', '#b91c1c'); }
    $('ebFix').innerHTML = ''; $('ebFix')._ec = null;
    const t = (Array.isArray(templates) ? templates : []).find(x => x.id === st.templateId), to = who.email, btns = box.querySelectorAll('button'), n = pics.count();
    sending = true; pics.lock(true); btns.forEach(b => { b.disabled = true; }); say(n ? 'Sending your email and photos…' : 'Sending…');
    try {
      const r = await callEdgeFunction('send_enquiry_template_email', {
        to, subject, htmlBody: h(body).replace(/ {2}/g, '&nbsp; ').replace(/\n/g, '<br>'), plainBody: body,
        fromEmail: t && t.from_email, fromName: t && t.from_name, templateName: (t && t.name) || subject, clientId: who.clientId, staffId: currentUser.staffId, ...pics.payload(),
      }, currentUser.token);
      sending = false; close();
      showLinkCopiedToast('✉️ Email ' + (n ? 'and ' + n + (n === 1 ? ' photo' : ' photos') + ' ' : '') + 'sent to ' + to + (r && r.interactionLogError ? ". It couldn't be saved on their client page" : ''));
    } catch (e) { sending = false; if (box) { btns.forEach(b => { b.disabled = false; }); pics.lock(false); const w = btbEmailCheck.why(e); say('Not sent. ' + w + ' Your message is still here.', '#b91c1c'); if (/address/i.test(w)) again(true); } }
  }
  window.btbEmail = { open, close, allowed, isOpen: () => !!box, draft: () => box ? (st.subject || '') + '\n' + (st.body || '') + '\n' + pics.text() : '', NO };
})();
