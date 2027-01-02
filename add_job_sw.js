// add_job_sw.js v1.0.0 (3 Jan 2027): lets the Add a job icon open with no signal, and open fast on a slow one.
// Only for add_job.html (its scope is './add_job'). Phone notifications (sw.js) and the front desk's own one (front_desk_sw.js) aren't touched.
// It keeps one copy of the page and the scripts and icons it asks for. No jobs, no logins and nothing from the database.
// The website is asked first every time. The kept copy is used when it can't be reached, answers with an error, or
// takes longer than WAIT. A new page only replaces the kept one once everything it needs is kept too.
// To switch it off for good, replace everything below with:
//   self.addEventListener('install',()=>self.skipWaiting());
//   self.addEventListener('activate',e=>e.waitUntil(caches.delete('btb-add-job').then(()=>self.registration.unregister())));
// Don't just delete this file: a phone that has it would keep it.
const CACHE = 'btb-add-job', PAGE = new URL('add_job.html', self.registration.scope).href, WAIT = 1500;

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(fetch(PAGE, { cache: 'no-cache' }).then(keep)); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return; // the database is never touched
  if (e.request.mode === 'navigate') { if (/\/add_job(\.html)?$/.test(url.pathname)) e.respondWith(openPage(e)); return; }
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request)).then(kept => kept || fetch(e.request))); // files are kept under the names this page asks for
});

const url = e => new URL(e.request.url);
async function openPage(e) {
  const kept = await (await caches.open(CACHE)).match(PAGE);
  const live = fetch(e.request);
  e.waitUntil(live.then(r => (r.ok ? keep(r.clone()) : null)).catch(() => {}));
  if (!kept) return live;
  try {
    const r = await Promise.race([live, new Promise(ok => setTimeout(ok, WAIT, null))]);
    if (r && r.type === 'opaqueredirect' && /\.pages\.dev$/.test(url(e).hostname)) return r; // the backup copy's address drops the .html
    if (r && r.ok && isPage(await r.clone().text())) return r;
    // The browser drops a late answer once it has the kept page, so ask again: a slow phone must still get new versions
    if (!r) e.waitUntil(fetch(PAGE, { cache: 'no-cache', signal: AbortSignal.timeout(20000) }).then(keep).catch(() => {}));
  } catch (err) { /* no connection */ }
  return kept;
}
// The whole Add a job page: not half a file, and not the website's home page, which the server sends when a page is missing
const isPage = html => /const BUILD_VERSION\s*=/.test(html) && /<title>BtB Add a job<\/title>/.test(html) && /<\/html>\s*$/.test(html);
const good = r => r.ok && !/text\/html/i.test(r.headers.get('content-type') || '');

async function keep(res) {
  const html = await res.text();
  if (!res.ok || !isPage(html)) throw new Error('not the Add a job page');
  const cache = await caches.open(CACHE), want = new Set();
  for (const m of html.matchAll(/<(?:script|link)\b[^>]*?\s(?:src|href)="([^"]+)"/g)) { const x = new URL(m[1], PAGE); if (x.origin === self.location.origin) want.add(x.href); }
  // A file is fetched again with each new page, so a changed script or icon under the same name is picked up too
  const got = await Promise.all([...want].map(async u => { const r = await fetch(u, { cache: 'no-cache' }); if (!good(r)) throw new Error('file: ' + u); return [u, r]; }));
  for (const [u, r] of got) await cache.put(u, r);
  await cache.put(PAGE, new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
  for (const k of await cache.keys()) if (k.url !== PAGE && !want.has(k.url)) await cache.delete(k); // files only an older version used
}
