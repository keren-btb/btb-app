// btb_password.js v1.1.0 (2026-12-25) — also puts 'See password' / 'Hide password' under every password box (Keren's ask).
// v1.0.0 (2026-12-14) — 'set a new password at next login', shared by the staff pages.
// An admin ticks it in Staff Portal > Staff > Logins & access. While it is on, the page is covered
// until the person chooses a new password; then they log in again with it.

// ---------- 'See password' under a password box ----------
// Every staff page's sign-in box (id loginPass) gets it by itself. For a box made later, call
// btbSeePassword('its id'), or pass two boxes to show and hide them together. Passwords start hidden, and hide
// again on Enter or when another button is pressed. The box itself isn't moved, so saved passwords still fill in.
(function () {
  const EYE = '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>';
  const icon = (shown) => '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex:none;display:block">'
    + EYE + (shown ? '<path d="M4 20 20 4"/>' : '') + '</svg>';
  // near-black words on a light card, white words on a dark one
  function inkFor(el) {
    for (let n = el; n && n.nodeType === 1; n = n.parentElement) {
      const c = (getComputedStyle(n).backgroundColor.match(/[\d.]+/g) || []).map(Number);
      if (c.length < 3 || (c.length > 3 && c[3] < 0.5)) continue;
      return (c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000 > 140 ? '#111827' : '#ffffff';
    }
    return '#111827';
  }
  const hideAll = [];
  function add(...boxes) {
    boxes = boxes.map((b) => (typeof b === 'string' ? document.getElementById(b) : b)).filter(Boolean);
    if (!boxes.length || boxes[0].dataset.seePassword) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btb-see-password';
    btn.setAttribute('aria-controls', boxes.map((b) => b.id).join(' '));
    boxes.forEach((b) => {
      b.dataset.seePassword = '1';
      // while it can be seen it's an ordinary text box: keep spell check and capitals away from it
      b.setAttribute('spellcheck', 'false'); b.setAttribute('autocapitalize', 'off'); b.setAttribute('autocorrect', 'off');
    });
    let shown = false;
    function set(on) {
      shown = on;
      boxes.forEach((b) => {
        const focused = document.activeElement === b, from = b.selectionStart, to = b.selectionEnd;
        b.type = on ? 'text' : 'password';
        if (focused) try { b.setSelectionRange(from, to); } catch (e) {}
      });
      btn.innerHTML = icon(on) + '<span>' + (on ? 'Hide password' : 'See password') + '</span>';
    }
    const last = boxes[boxes.length - 1], above = last.closest('label') || last;
    const gap = parseFloat(getComputedStyle(above).marginBottom) || 0; // sit close to the box; the page's gap goes below
    btn.style.cssText = 'display:inline-flex;align-items:center;gap:8px;min-height:44px;width:auto;margin:' + (-gap) + 'px 0 ' + gap + 'px;padding:0 6px;background:transparent;border:none;border-radius:8px;box-shadow:none;'
      + 'font-family:inherit;font-size:15px;font-weight:600;line-height:1.2;letter-spacing:normal;text-transform:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;color:' + inkFor(last.parentElement);
    // a tap keeps the typing place (and the phone's keyboard) in the password box
    btn.addEventListener('mousedown', (e) => e.preventDefault());
    btn.addEventListener('click', () => set(!shown));
    boxes.forEach((b) => b.addEventListener('keydown', (e) => { if (e.key === 'Enter') set(false); }, true));
    above.insertAdjacentElement('afterend', btn);
    hideAll.push(() => { if (shown) set(false); });
    set(false);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('button');
    if (b && !b.classList.contains('btb-see-password')) hideAll.forEach((f) => f());
  }, true);
  window.addEventListener('pagehide', () => hideAll.forEach((f) => f()));
  // Edge shows an eye of its own inside the box: one is enough
  const st = document.createElement('style');
  st.textContent = 'input[data-see-password]::-ms-reveal{display:none}.btb-see-password:focus-visible{outline:3px solid currentColor;outline-offset:-2px}';
  document.head.appendChild(st);
  window.btbSeePassword = add;
  const start = () => {
    const b = document.getElementById('loginPass');
    if (b && !b.getAttribute('autocomplete')) b.setAttribute('autocomplete', 'current-password');
    add('loginPass');
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

// ---------- 'New password at next login' ----------
(function () {
  const SB = 'https://dcksohetvlonijtcbjwe.supabase.co';
  const ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRja3NvaGV0dmxvbmlqdGNiandlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4NTQ1NzgsImV4cCI6MjA5NjQzMDU3OH0.M_oDB2e0upZUYZijNmigsmXtcKaAFx8iF-nn5FZUkzk';
  let checked = null, busy = false, shown = false;
  const session = () => { try { return JSON.parse(localStorage.getItem('btb_staff_session') || 'null'); } catch (e) { return null; } };
  const logOut = () => { try { localStorage.removeItem('btb_staff_session'); } catch (e) {} location.reload(); };

  function show() {
    if (shown) return; shown = true;
    const input = 'width:100%;box-sizing:border-box;padding:12px;border-radius:10px;border:1px solid #d1d5db;font-size:16px;margin-bottom:10px;color:#111827;background:#fff';
    const box = document.createElement('div');
    box.setAttribute('style', 'position:fixed;inset:0;z-index:2147483647;background:#1a1035;color:#fff;display:flex;align-items:center;justify-content:center;padding:24px;font-family:system-ui,-apple-system,Segoe UI,sans-serif');
    box.innerHTML = '<form style="width:100%;max-width:340px;text-align:center">'
      + '<div style="font-size:20px;font-weight:700;margin-bottom:8px">Choose a new password</div>'
      + '<div style="font-size:14px;margin-bottom:16px">At least 8 characters. You will then log in again with it.</div>'
      + '<input type="password" id="btbPw1" placeholder="New password" autocomplete="new-password" style="' + input + '">'
      + '<input type="password" id="btbPw2" placeholder="Type it again" autocomplete="new-password" style="' + input + '">'
      + '<div id="btbPwMsg" style="font-size:14px;min-height:20px;margin-bottom:8px;color:#fecaca"></div>'
      + '<button type="submit" style="width:100%;background:#07b4c5;color:#fff;border:none;padding:12px;border-radius:10px;font-weight:700;font-size:15px;cursor:pointer">Save new password</button>'
      + '<button type="button" id="btbPwOut" style="background:none;border:none;color:#fff;text-decoration:underline;cursor:pointer;font-size:13px;margin-top:14px">Log out</button></form>';
    (document.body || document.documentElement).appendChild(box);
    window.btbSeePassword('btbPw1', 'btbPw2');
    // keep the page's own keyboard shortcuts out of the typing
    box.addEventListener('keydown', (e) => e.stopPropagation());
    box.querySelector('#btbPwOut').onclick = logOut;
    box.querySelector('form').onsubmit = async (e) => {
      e.preventDefault();
      const msg = box.querySelector('#btbPwMsg'), a = box.querySelector('#btbPw1').value, b = box.querySelector('#btbPw2').value;
      if (a !== b) { msg.textContent = 'The two do not match.'; return; }
      msg.textContent = 'Saving…';
      try {
        const r = await fetch(SB + '/functions/v1/staff-accounts', { method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session().token, apikey: ANON },
          body: JSON.stringify({ action: 'set_my_password', password: a }) });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) { msg.textContent = d.error || 'Not saved. Please try again.'; return; }
        alert('Password saved. Now log in with your new password.');
        logOut();
      } catch (err) { msg.textContent = 'Not saved. Check the internet and try again.'; }
    };
  }

  async function check() {
    if (busy || shown) return;
    const s = session();
    if (!s || !s.token || s.token === checked) return;
    if (s.expiresAt && s.expiresAt < Date.now()) return;
    busy = true;
    try {
      const r = await fetch(SB + '/auth/v1/user', { headers: { apikey: ANON, Authorization: 'Bearer ' + s.token } });
      if (!r.ok) return;
      const u = await r.json();
      checked = s.token;
      if (u && u.app_metadata && u.app_metadata.must_change_password === true) show();
    } catch (e) { /* offline — leave it */ }
    finally { busy = false; }
  }
  check();
  setInterval(check, 2000);
})();
