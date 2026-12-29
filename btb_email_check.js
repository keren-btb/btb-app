/* btb_email_check.js v1.1.0 (29 Dec 2026): fix() can correct a client's second address too (field: 'email2').
   v1.0.0 (28 Dec 2026): spaces in email addresses, on every page that takes one.
   Keren: "it hasn't sent as she typed her email address with a space in it ... give me a way to cope with this in the future".
   clean(v)    takes out hidden characters, and any space that can't change whose address it is ("sam@ gmail.com" -> "sam@gmail.com").
               It never guesses: a space in the middle of the part before the @ stays, because it may be a name typed in front
               ("Sam Lee sam@x.com" must not become "SamLeesam@x.com"). Those are caught by problem() instead.
   problem(v)  '' when the address looks right, otherwise why it doesn't, in plain words.
   The same rules are in the database (clean_email) and in the btb-admin and btb-public functions. Change all four together.
   Customer pages use clean, problem and contact. Staff pages also use okToSave, why and fix (the box that corrects an address). */
(function () {
  const HIDDEN = /[\u0000-\u0008\u000E-\u001F\u007F-\u0084\u0086-\u009F\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFE00-\uFE0F\uFEFF]/g;
  const SPACE = /[\s\u0085]+/g;

  function clean(v) {
    const s = String(v == null ? '' : v).replace(HIDDEN, '').replace(SPACE, ' ').trim();
    if (s.indexOf(' ') < 0) return s;
    const p = s.split('@'); if (p.length !== 2) return s;
    const before = p[0].trim(); if (before.indexOf(' ') >= 0) return s;
    let after = '';
    for (const bit of p[1].trim().split(' ')) {
      // only join while the address isn't finished yet: "gmail .com", "hot mail.com", "xtra.co. nz"
      if (!/[^.]\.[^.]/.test(after) || bit[0] === '.' || (after.slice(-1) === '.' && /^[a-z]{2}$/i.test(bit))) after += bit; else return s;
    }
    const out = before + '@' + after;
    return problem(out) ? s : out;
  }
  function problem(v) {
    const s = String(v == null ? '' : v);
    if (!s.replace(HIDDEN, '').trim()) return 'There is no email address.';
    if (/[\s\u0085]/.test(s)) return 'There is a space in it.';
    if (s.replace(HIDDEN, '') !== s) return 'There is a hidden character in it.';
    const p = s.split('@');
    if (p.length < 2) return 'There is no @ in it.';
    if (p.length > 2) return 'There is more than one @ in it.';
    if (!p[0]) return 'There is nothing before the @.';
    if (!p[1]) return 'There is nothing after the @.';
    const odd = p[0].match(/[^A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]/) || p[1].match(/[^A-Za-z0-9.-]/);
    if (odd) return 'It has a character that can\'t be in an email address: ' + String.fromCodePoint(s.codePointAt(s.indexOf(odd[0])));
    if (/^\.|\.$|\.\./.test(p[0]) || /^\.|\.$|\.\./.test(p[1])) return 'It has a dot in the wrong place.';
    if (!/\.[A-Za-z][A-Za-z0-9-]*[A-Za-z0-9]$/.test(p[1])) return 'The end isn\'t finished. It should finish with something like .com or .co.nz.';
    if (/(^|\.)-|-(\.|$)/.test(p[1])) return 'It has a dash in the wrong place.';
    return '';
  }
  // for a customer: '' or a sentence asking them to check it
  function ask(v) { const p = problem(v); return p ? 'Please check your email address. ' + p : ''; }
  // the boxes that take "email or phone": the cleaned value, and what to ask the customer (or '')
  function contact(v) {
    const s = String(v == null ? '' : v).trim();
    if (s.indexOf('@') >= 0) {
      const e = clean(s), both = problem(e) && /\s/.test(e) && e.replace(/\D/g, '').length >= 7;
      return { value: e, isEmail: true, ask: both ? 'Please enter just one here: your phone number or your email address.' : ask(e) };
    }
    return { value: s, isEmail: false, ask: /[a-z]/i.test(s) && s.replace(/\D/g, '').length < 6 ? 'Please enter a phone number, or a full email address like name@gmail.com.' : '' };
  }

  // ---- staff pages ----
  // true to carry on saving. Asks first when a newly typed address looks wrong. Empty, or not changed, is fine.
  function okToSave(v, was) {
    if (!v || v === was) return true;
    const p = problem(v);
    return !p || confirm('This email address looks wrong:\n\n' + v + '\n\n' + p + ' Emails to it won\'t arrive.\n\nPress Cancel to fix it, or OK to save it as it is.');
  }
  // why an email didn't send, in plain words
  function why(e) {
    const m = String((e && e.message) || e || '').trim();
    if (/failed to fetch|networkerror|load failed|network request failed/i.test(m)) return 'There is no connection to the internet just now, or it dropped. Check it, then try again.';
    if (/invalid `?to`?|needs to follow the/i.test(m)) return 'The email address looks wrong.';
    if (/^edge function error 5|^error 5/i.test(m) || !m) return 'The email service didn\'t answer. Wait a minute, then try again.';
    return m;
  }
  const h = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  /* The "looks wrong" box, drawn inside host. o: email, clientId (saved on their record when given), field ('email2' for a second address), button, title, then(newEmail),
     start (what is already typed in another box),
     force (show it even when the address looks right, e.g. a send was refused). Draws nothing when the address is fine. */
  function fix(host, o) {
    if (!host) return false;
    const p = problem(o.email);
    if (!o.email || (!p && !o.force)) { host.innerHTML = ''; host._ec = null; return false; }
    const key = (o.clientId || '') + '|' + (o.field || 'email') + '|' + o.email + '|' + (o.button || '') + '|' + (o.title || '');
    if (host._ec === key && host.firstChild) return true; // already showing: keep what is being typed
    host._ec = key;
    const start = clean(o.start || o.email), label = o.button || (o.clientId ? 'Save address' : 'Use this address');
    host.innerHTML = `<div class="btb-ec" role="group" aria-label="Correct the email address" style="background:#fffbeb;border:2px solid #b45309;border-radius:10px;padding:12px;margin:8px 0 12px;color:#111827;font-size:14px;line-height:1.45;text-align:left;box-sizing:border-box">
      <div style="font-weight:700">⚠️ ${h(o.title || 'This email address looks wrong')}</div>
      <div style="margin-top:2px;overflow-wrap:anywhere"><b style="white-space:pre-wrap">${h(o.email)}</b></div>
      <div>${h(p || o.reason || '')}${o.clientId && !o.button ? ' Correct it before you email them.' : ''}</div>
      <label style="display:block;margin-top:8px;font-weight:600">Correct email address<input class="btb-ec-in" type="text" inputmode="email" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" value="${h(start)}" style="display:block;width:100%;box-sizing:border-box;margin-top:4px;font:inherit;font-size:16px;font-weight:400;color:#111827;background:#fff;border:1px solid #6b7280;border-radius:8px;padding:10px"></label>
      <button type="button" class="btb-ec-go" style="margin-top:8px;min-height:44px;background:#07b4c5;color:#1a1035;border:none;border-radius:8px;padding:8px 16px;font:inherit;font-size:15px;font-weight:700;cursor:pointer">${h(label)}</button>
      <div class="btb-ec-msg" role="status" style="color:#b91c1c;font-weight:600;margin-top:6px"></div></div>`;
    const inp = host.querySelector('.btb-ec-in'), go = host.querySelector('.btb-ec-go'), msg = host.querySelector('.btb-ec-msg');
    const save = async () => {
      if (go.disabled) return;
      const v = clean(inp.value).toLowerCase(), bad = problem(v); inp.value = v;
      if (bad) { msg.textContent = 'Not saved. ' + bad; inp.focus(); return; }
      go.disabled = true; msg.textContent = '';
      try {
        if (o.clientId) {
          const r = await fetch(`${SB_URL}/rest/v1/clients?id=eq.${encodeURIComponent(o.clientId)}`, { method: 'PATCH', headers: { ...H(), 'Prefer': 'return=representation' }, body: JSON.stringify({ [o.field || 'email']: v }) });
          const rows = r.ok ? await r.json().catch(() => null) : null;
          if (!r.ok) throw new Error('Please try again.');
          if (!Array.isArray(rows) || !rows.length) throw new Error('Your login may not be able to change this customer. Please ask Keren or Joolz.');
        }
      } catch (e) { go.disabled = false; msg.textContent = 'Not saved. ' + why(e); return; }
      host.innerHTML = ''; host._ec = null;
      o.then(v);
    };
    go.onclick = save;
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); save(); } };
    return true;
  }

  // Any email box: spaces come out as soon as you leave it, before the page looks at it.
  function tidy(e) {
    const i = e.target;
    if (!i || i.tagName !== 'INPUT' || i.type !== 'email') return;
    const v = clean(i.value);
    if (v !== i.value) { i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }
  }
  document.addEventListener('change', tidy, true);
  document.addEventListener('blur', tidy, true);

  window.btbEmailCheck = { VERSION: '1.1.0', clean, problem, ask, contact, okToSave, why, fix };
})();
