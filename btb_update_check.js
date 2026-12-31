/* btb_update_check.js v1.1.0 (1 Jan 2027: no longer downloads the whole page a second time. It asks the website "has this page
   changed since my copy?". If not, the answer is a few letters and the browser reads its own copy; before, every opening fetched the page twice.)
   v1.0.1 (21 Dec 2026: sits above the tab bar; also on the calendar, POS, front desk, Task Hub and Staff Portal) — tells you when a newer copy of the page you're on has gone live.
   A page left open (or kept by the browser) can be older than what's on the website, so new
   features don't appear until it's reloaded. This looks at the live copy when the page opens and
   whenever you come back to the tab (at most every 5 minutes). If the live BUILD_VERSION is
   different, a bar at the bottom offers Reload. It never reloads by itself, so nothing typed is lost.
   Needs the page to have `const BUILD_VERSION = 'x.y.z';`. Used by clients, clients_mobile, btb_app, pos, front_desk, task_hub and staff_portal. */
(function () {
  if (typeof BUILD_VERSION === 'undefined') return;
  const running = String(BUILD_VERSION);
  let last = 0;
  async function check() {
    if (document.getElementById('btbNewVersion') || Date.now() - last < 5 * 60 * 1000) return;
    last = Date.now();
    try {
      // The address the page was opened with is the one the browser has a copy under. 'no-cache' = always ask the website first.
      const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      const r = await fetch(((nav && nav.name) || location.href).split('#')[0], { cache: 'no-cache' });
      if (!r.ok) return;
      const m = (await r.text()).match(/const BUILD_VERSION\s*=\s*'([0-9.]+)'/);
      if (m && m[1] !== running) show(m[1]);
    } catch (e) { /* offline or server down: say nothing */ }
  }
  function show(v) {
    const bar = document.createElement('div');
    bar.id = 'btbNewVersion';
    bar.setAttribute('role', 'status');
    bar.style.cssText = 'position:fixed;left:50%;bottom:calc(16px + var(--bn, 0px));transform:translateX(-50%);z-index:9999;background:#0e7490;color:#fff;border-radius:12px;padding:10px 12px 10px 16px;box-shadow:0 6px 20px rgba(0,0,0,.2);display:flex;gap:12px;align-items:center;font-family:inherit;font-size:13px;font-weight:600;line-height:1.3;max-width:calc(100vw - 32px)';
    bar.innerHTML = '<span>A newer version of this page is ready (v' + v.replace(/[^0-9.]/g, '') + ').</span>'
      + '<button type="button" style="font:inherit;background:#fff;color:#0e7490;border:none;border-radius:8px;padding:6px 12px;cursor:pointer">Reload</button>'
      + '<button type="button" aria-label="Not now" style="font:inherit;background:none;color:#fff;border:none;cursor:pointer;padding:4px 6px">✕</button>';
    const [reload, close] = bar.querySelectorAll('button');
    reload.onclick = () => location.reload();
    close.onclick = () => bar.remove();
    document.body.appendChild(bar);
  }
  check();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
})();
