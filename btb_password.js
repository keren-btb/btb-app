// btb_password.js v1.0.0 (2026-12-14) — 'set a new password at next login', shared by the staff pages.
// An admin ticks it in Staff Portal > Staff > Logins & access. While it is on, the page is covered
// until the person chooses a new password; then they log in again with it.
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
