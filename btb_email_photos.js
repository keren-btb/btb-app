/* btb_email_photos.js v1.0.0 (30 Dec 2026): photos in the emails staff write to customers.
   Keren: "Can you make the app able to send photos".
   Two parts:
   1. btbEmailPhotos.make(host) draws Add photos under a message box and gives back a small object: count(), busy(), text(),
      payload(), clear(), lock(on). Used by the client pages and btb_email_box.js. Each photo is made smaller on the device
      first (long side 2048, JPEG, under about 900 KB), which also takes out the hidden details a phone stores in it, like where it was taken.
      payload() goes to btb-admin 'send_enquiry_template_email' as photos, only when there are some.
   2. btbEmailPhotos.html(message) and btbEmailPhotos.look() show the photos that went with a message already sent. They are
      in the private email-photos storage bucket. The server gives a short-lived link only to a login that can see that message.
   Needs the page's own SB_URL and H. */
(function () {
  const MAX = 8, SIDE = 2048, AIM = 900 * 1024, BUCKET = 'email-photos';
  const h = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const many = n => n + (n === 1 ? ' photo' : ' photos');
  const size = b => b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB';
  const css = `.ep{margin:0 0 10px;color:#111827}.ep-b{display:flex;flex-wrap:wrap;gap:8px}
.ep button.ep-add{min-height:44px;display:inline-flex;align-items:center;gap:7px;padding:8px 14px;border:2px solid #07b4c5;border-radius:10px;background:#fff;color:#1a1035;font:inherit;font-size:14px;font-weight:700;cursor:pointer}
.ep button:disabled{opacity:.6}.ep button:focus-visible,.ep-list button:focus-visible,.ep-view button:focus-visible{outline:3px solid #1a1035;outline-offset:2px}
.ep-n{font-size:13px;color:#374151;margin-top:6px}.ep-w{font-size:13px;font-weight:600;color:#b91c1c;margin-top:6px;overflow-wrap:anywhere}.ep-n:empty,.ep-w:empty{display:none}
.ep-g{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}.ep-g:empty{display:none}
.ep-t{position:relative;width:96px;height:96px;border-radius:10px;border:1px solid #9ca3af;background:#e5e7eb}.ep-t img{width:100%;height:100%;object-fit:cover;border-radius:9px;display:block}
.ep-t .ep-x{position:absolute;top:0;right:0;width:44px;height:44px;padding:0;border:0;background:none;cursor:pointer;display:flex;align-items:flex-start;justify-content:flex-end}
.ep-t .ep-x span{margin:4px;width:26px;height:26px;border-radius:50%;background:#1a1035;color:#fff;border:2px solid #fff;font-size:14px;font-weight:700;line-height:1;display:flex;align-items:center;justify-content:center}
.ep-list{margin-top:12px}.ep-list .ep-h{font-size:13px;font-weight:700;color:#111827;margin-bottom:6px}.ep-list .ep-g{margin-top:0}
.ep-list .ep-t{padding:0;cursor:pointer;overflow:hidden}.ep-list .ep-again{min-height:44px;padding:8px 14px;border:2px solid #07b4c5;border-radius:10px;background:#fff;color:#1a1035;font:inherit;font-size:14px;font-weight:700;cursor:pointer}
.ep-tag{color:#111827;font-weight:600;white-space:nowrap}
.ep-view{position:fixed;inset:0;z-index:4000;background:rgba(17,24,39,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px;box-sizing:border-box}
.ep-view img{max-width:100%;max-height:calc(100% - 64px);object-fit:contain;border-radius:8px;background:#fff}.ep-view div{display:flex;gap:10px;align-items:center;color:#fff;font-size:15px;font-weight:700}
.ep-view button{min-height:46px;min-width:46px;padding:8px 18px;border:2px solid #07b4c5;border-radius:10px;background:#fff;color:#1a1035;font:inherit;font-size:15px;font-weight:700;cursor:pointer}`;
  function style() { if (document.getElementById('epCss')) return; const s = document.createElement('style'); s.id = 'epCss'; s.textContent = css; document.head.appendChild(s); }

  // ── adding photos to an email ──
  const read = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = () => rej(new Error('read')); r.readAsDataURL(b); });
  async function shrink(file) {
    const u = URL.createObjectURL(file), img = new Image();
    try {
      await new Promise((res, rej) => { img.onload = res; img.onerror = () => rej(new Error('open')); img.src = u; });
      const w = img.naturalWidth, t = img.naturalHeight; if (!w || !t) throw new Error('open');
      let out = null;
      for (const [side, q] of [[SIDE, .86], [SIDE, .76], [1600, .76], [1280, .7]]) {
        const k = Math.min(1, side / Math.max(w, t)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(t * k));
        const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
        out = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); c.width = c.height = 0;
        if (out && out.size <= AIM) break;
      }
      if (!out || !out.size) throw new Error('open');
      return out;
    } finally { URL.revokeObjectURL(u); }
  }
  function make(host, ready) { // ready: called when the photos just added are ready to send
    style();
    let list = [], working = 0, turn = 0, off = false, bad = '', chain = Promise.resolve();
    const touch = !!(window.matchMedia && matchMedia('(pointer:coarse)').matches);
    host.innerHTML = `<div class="ep"><div class="ep-b"><button type="button" class="ep-add" data-ep="pick"><i class="ti ti-photo-plus"></i> Add photos</button>${touch ? '<button type="button" class="ep-add" data-ep="take"><i class="ti ti-camera"></i> Take a photo</button>' : ''}</div>
      <input type="file" accept="image/*" multiple hidden data-no-unsaved data-ep="files" aria-label="Choose photos"><input type="file" accept="image/*" capture="environment" hidden data-no-unsaved data-ep="camera" aria-label="Take a photo">
      <div class="ep-g"></div><div class="ep-n" role="status"></div><div class="ep-w" role="alert"></div></div>`;
    const q = s => host.querySelector(s), files = q('[data-ep=files]'), camera = q('[data-ep=camera]');
    function draw() {
      q('.ep-g').innerHTML = list.map((p, i) => `<div class="ep-t"><img src="${h(p.url)}" alt="Photo ${i + 1}"><button type="button" class="ep-x" data-i="${i}" aria-label="Remove photo ${i + 1}"><span aria-hidden="true">✕</span></button></div>`).join('');
      q('.ep-n').textContent = working ? 'Getting ' + many(working) + ' ready…' : list.length ? many(list.length) + ' will go with this email (' + size(list.reduce((a, p) => a + p.size, 0)) + ')' : '';
      q('.ep-w').textContent = bad;
      host.querySelectorAll('button').forEach(b => { b.disabled = off || (b.classList.contains('ep-add') && list.length + working >= MAX); });
    }
    function add(input) {
      const got = [...input.files]; input.value = ''; if (!got.length || off) return;
      const room = MAX - list.length - working, mine = turn, take = got.slice(0, Math.max(0, room)); bad = '';
      if (got.length > room) bad = `Only ${many(MAX)} can go in one email, so ${got.length - take.length} ${got.length - take.length === 1 ? "wasn't" : "weren't"} added.`;
      working += take.length; draw();
      take.forEach(f => { chain = chain.then(async () => { // one at a time: phone photos are big
        if (mine !== turn) return;
        try {
          const b = await shrink(f), data = await read(b); if (mine !== turn) return;
          list.push({ data, size: b.size, url: URL.createObjectURL(b) });
        } catch (e) { if (mine !== turn) return; console.error('Email photo:', e); bad += (bad ? ' ' : '') + `${f.name || 'That one'} couldn't be opened as a photo, so it wasn't added. Try a JPG or a screenshot of it.`; }
        working--; draw(); if (!working && ready) ready();
      }); });
    }
    files.onchange = () => add(files); camera.onchange = () => add(camera);
    host.onclick = e => {
      const b = e.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.ep === 'pick') files.click(); else if (b.dataset.ep === 'take') camera.click();
      else if (b.classList.contains('ep-x')) { const p = list.splice(+b.dataset.i, 1)[0]; if (p) URL.revokeObjectURL(p.url); bad = ''; draw(); (host.querySelectorAll('.ep-x')[Math.min(+b.dataset.i, list.length - 1)] || q('.ep-add')).focus(); }
    };
    draw();
    return {
      count: () => list.length, busy: () => working > 0,
      text: () => list.length || working ? 'photos ' + list.map(p => p.url).join(' ') + ' ' + working : '',
      payload: () => list.length ? { photos: list.map(p => p.data) } : {},
      clear() { turn++; working = 0; bad = ''; list.forEach(p => URL.revokeObjectURL(p.url)); list = []; draw(); },
      lock(on) { off = !!on; draw(); },
    };
  }

  // ── photos on a message already sent ──
  const links = {}; // path -> {url, until}
  const paths = i => Array.isArray(i && i.photo_paths) ? i.photo_paths.filter(Boolean) : [];
  const tag = i => { const n = paths(i).length; return n ? `<span class="ep-tag"><i class="ti ti-photo"></i> ${many(n)} ·</span> ` : ''; };
  const html = i => { const p = paths(i); return p.length ? `<div class="ep-list" data-paths="${h(JSON.stringify(p))}"><div class="ep-h">${many(p.length)} sent with this email</div><div class="ep-g"></div></div>` : ''; };
  async function getLinks(want) {
    const need = want.filter(p => !(links[p] && links[p].until > Date.now()));
    if (need.length) {
      const r = await fetch(`${SB_URL}/storage/v1/object/sign/${BUCKET}`, { method: 'POST', headers: H(), body: JSON.stringify({ expiresIn: 600, paths: need }) });
      const d = await r.json().catch(() => null); if (!r.ok || !Array.isArray(d)) throw new Error((d && d.message) || 'sign ' + r.status);
      d.forEach(x => { const u = x.signedURL || x.signedUrl; if (u) links[x.path] = { url: `${SB_URL}/storage/v1${u}`, until: Date.now() + 480000 }; });
    }
    return want.map(p => links[p] && links[p].url);
  }
  async function fill(el) {
    const p = JSON.parse(el.dataset.paths), g = el.querySelector('.ep-g');
    const again = () => { p.forEach(x => delete links[x]); g.innerHTML = `<div><div class="ep-n" style="margin:0 0 6px">The photos couldn't be shown just now.</div><button type="button" class="ep-again">Try again</button></div>`; g.querySelector('button').onclick = () => { g.innerHTML = ''; fill(el); }; };
    try {
      const u = await getLinks(p); if (!u.some(Boolean)) return again();
      g.innerHTML = u.map((x, i) => x ? `<button type="button" class="ep-t" aria-label="Open photo ${i + 1}"><img src="${h(x)}" alt="Photo ${i + 1} sent with this email"></button>` : '').join('');
      g.querySelectorAll('img').forEach(m => { m.onerror = again; });
      g.querySelectorAll('button').forEach((b, i) => { b.onclick = e => { e.stopPropagation(); view(u.filter(Boolean), i, b); }; });
    } catch (e) { console.error('Email photos:', e); again(); }
  }
  // a message's photos load when it is opened, not before
  const seen = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seen.unobserve(e.target); fill(e.target); } }), { rootMargin: '200px' }) : null;
  function look() { style(); document.querySelectorAll('.ep-list:not([data-on])').forEach(el => { el.dataset.on = '1'; if (seen) seen.observe(el); else fill(el); }); }
  function view(u, i, back) {
    const w = document.createElement('div'); w.className = 'ep-view'; w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.setAttribute('aria-label', 'Photo');
    w.innerHTML = `<img alt=""><div>${u.length > 1 ? '<button type="button" data-d="-1" aria-label="Photo before">‹</button><span></span><button type="button" data-d="1" aria-label="Next photo">›</button>' : ''}<button type="button" data-d="0">Close</button></div>`;
    const show = () => { const m = w.querySelector('img'); m.src = u[i]; m.alt = `Photo ${i + 1} of ${u.length}`; const s = w.querySelector('span'); if (s) s.textContent = `${i + 1} of ${u.length}`; };
    const shut = () => { w.remove(); document.removeEventListener('keydown', key, true); if (back && back.isConnected) back.focus(); };
    const go = d => { i = (i + d + u.length) % u.length; show(); };
    const key = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); shut(); } else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'Tab') { const b = [...w.querySelectorAll('button')], n = b.indexOf(document.activeElement); e.preventDefault(); b[(n + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); }
    };
    w.onclick = e => { e.stopPropagation(); const b = e.target.closest('button'); if (b) { if (+b.dataset.d) go(+b.dataset.d); else shut(); } else if (e.target === w) shut(); };
    document.addEventListener('keydown', key, true); document.body.appendChild(w); show(); w.querySelector('[data-d="0"]').focus();
  }
  window.btbEmailPhotos = { make, html, tag, look, MAX, WAIT: 'Your photos are still being made ready. Press Send again in a moment.' };
})();
