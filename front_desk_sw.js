// front_desk_sw.js v1.0.0 (29 Dec 2026, Keren): lets the front desk screen open with no internet.
// Only for front_desk.html (its scope is './front_desk'), and only switched on for the front desk login
// (btb_fd_offline.js). No other page uses it. Phone notifications stay with sw.js, which isn't changed.
//
// It keeps ONE copy of the page, with the scripts, styles, icons and logo that page asks for. No bookings, no
// customer details and nothing from the database go in here: those are in btb_fd_offline.js.
//
// New versions always win: the page is asked for from the website every single time. The kept copy is only used when
// the website can't be reached, answers with an error, or takes longer than WAIT. So after a pull, a reload shows
// the new version, exactly as before. A new page only replaces the kept copy once everything it needs is kept too.
//
// To switch it off for good: replace everything below with
//   self.addEventListener('install',()=>self.skipWaiting());
//   self.addEventListener('activate',e=>e.waitUntil(caches.delete('btb-front-desk').then(()=>self.registration.unregister())));
// and take the btbFdCopy.keepPage() line out of front_desk.html. Don't just delete this file: a computer that has it would keep it.
const CACHE = 'btb-front-desk';
const PAGE = new URL('front_desk.html', self.registration.scope).href;
const WAIT = 8000;       // the page
const WAIT_FILE = 5000;  // a script, style or picture
let keptUntil = 0;       // the kept page was just used: give it its kept files straight away

self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(fetch(PAGE, { cache: 'no-cache' }).then(keep)); });
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;       // the database, Stripe, pictures elsewhere: never touched
  if (req.mode === 'navigate') { e.respondWith(openPage(e)); return; }
  if (/\/front_desk(\.html)?$/.test(url.pathname)) return; // btb_update_check.js asking which version is live: must be the real answer
  e.respondWith(openFile(e));
});

// The first of: the answer, a failure, or 'slow' after ms
function within(p, ms) {
  return Promise.race([p, new Promise((ok) => setTimeout(ok, ms, 'slow'))]);
}

async function openPage(e) {
  const kept = await (await caches.open(CACHE)).match(PAGE);
  const live = fetch(e.request);
  // keep the newest page for next time, also when it arrives too late for this time
  e.waitUntil(live.then((r) => (r.ok ? keep(r.clone()) : null)).catch(() => {}));
  if (!kept) return live;
  let slow = false;
  try {
    const r = await within(live, WAIT);
    if (r !== 'slow' && (r.ok || r.type === 'opaqueredirect')) { keptUntil = 0; return r; }
    slow = r === 'slow';
  } catch (err) { /* no connection */ }
  // The browser drops the late answer once it has the kept page, so ask again: a website that is always slow must
  // still bring new versions (they show on the next reload, and btb_update_check.js offers it).
  if (slow) e.waitUntil(fetch(PAGE, { cache: 'no-cache', signal: AbortSignal.timeout(20000) }).then(keep).catch(() => {}));
  keptUntil = Date.now() + 60000;
  return kept;
}

async function openFile(e) {
  const cache = await caches.open(CACHE);
  const kept = await cache.match(e.request);
  if (kept && Date.now() < keptUntil) return kept;
  const live = fetch(e.request);
  if (!kept) return live;                                  // not one of the page's own files
  e.waitUntil(live.then((r) => (good(r) ? cache.put(e.request, r.clone()) : null)).catch(() => {}));
  try {
    const r = await within(live.then((x) => x.clone()), WAIT_FILE);
    if (r !== 'slow' && r.ok) return r;
  } catch (err) { /* no connection */ }
  return kept;
}

// a real file, not an error page sent in its place
function good(r) { return r.ok && !/text\/html/i.test(r.headers.get('content-type') || ''); }

// Keep this page and everything it loads. Fails (and leaves the last good copy alone) if any of it can't be fetched.
async function keep(res) {
  if (!res.ok) throw new Error('front desk page: ' + res.status);
  const html = await res.text();
  // only the whole front desk page: not a half-copied file, not a host's "back soon" page
  if (!/const BUILD_VERSION\s*=/.test(html) || !/<title>BtB Front Desk<\/title>/.test(html) || !/<\/html>\s*$/.test(html)) throw new Error('not the front desk page');
  const cache = await caches.open(CACHE);
  const want = new Set();
  const add = (u, base) => { if (!u || /[$'{}]/.test(u)) return; const x = new URL(u, base); x.hash = ''; if (x.origin === self.location.origin) want.add(x.href); };
  for (const m of html.matchAll(/<(?:script|img)\b[^>]*?\ssrc="([^"]+)"/g)) add(m[1], PAGE);
  for (const m of html.matchAll(/<link\b[^>]*?\shref="([^"]+)"/g)) add(m[1], PAGE);
  for (const u of [...want]) {
    let r = await cache.match(u);
    if (!r) { r = await fetch(u); if (!good(r)) throw new Error('front desk file: ' + u); await cache.put(u, r.clone()); }
    if (/\.css$/.test(new URL(u).pathname)) for (const m of (await r.text()).matchAll(/url\(["']?([^"')]+)["']?\)/g)) if (!/^data:/.test(m[1])) add(m[1], u);
  }
  for (const u of want) if (!(await cache.match(u))) { const r = await fetch(u); if (!good(r)) throw new Error('front desk file: ' + u); await cache.put(u, r); }
  await cache.put(PAGE, new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
  // files only an older version used
  for (const k of await cache.keys()) if (k.url !== PAGE && !want.has(k.url)) await cache.delete(k);
}
