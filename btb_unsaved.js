/* BtB shared "changes not saved" warning (v1.0.0, 26 Dec 2026)
   Keren: "check all pages where i change things and do warning for leaving page without saving".
   Loaded by every staff page, after the page's own script. When something typed or changed on the page hasn't been
   saved, leaving (a link, a tab, the bottom bar, Back or Close on a panel, log out) asks first. Closing or reloading
   the browser shows the browser's own warning.
   How it knows: it remembers what each box held before it was touched. A box counts as saved when a Save button next to
   it, or the box itself (many save as you change them), is followed by a save to the database that worked.
   A page can add its own rules before this file loads, in window.BTB_UNSAVED:
     skip:   'selector'                 boxes that are only filters or searches
     forms:  [{at, name, save, box}]    at = the part of the page, name = what it is, save = its Save button (a selector),
                                        or null when finishing it sends, books or charges something (then it only offers to stay)
     states: [{name, at, get, set, save}]  changes kept in the page, not in boxes: get() gives them as text, set(text) puts them back
     flags:  [{name, dirty, save, undo}]   dirty() says yes or no; undo() forgets the change
     nav:    'selector'                 other buttons that leave the page or tab
     stays:  'selector'                 buttons that look like leaving but keep what was typed
   Everything here is worked out on the page; nothing is sent anywhere. */
(function () {
  'use strict';
  if (window.BtbUnsaved) return;
  const C = Object.assign({ skip: '', forms: [], states: [], flags: [], nav: '', stays: '' }, window.BTB_UNSAVED || {});
  const FIELD = 'input,textarea,select';
  const NEVER = 'input[type=hidden],input[type=search],input[type=button],input[type=submit],input[type=reset],[readonly],#loginEmail,#loginPass,[data-no-unsaved]' + (C.skip ? ',' + C.skip : '');
  const base = new WeakMap(), touched = new Set();
  let letGo = false, asking = null, lastHand = -1e9;
  const now = () => performance.now();

  // ── boxes ──
  const val = e => e.type === 'checkbox' || e.type === 'radio' ? (e.checked ? '1' : '') : e.type === 'file' ? (e.files && e.files.length ? '1' : '') : String(e.value == null ? '' : e.value);
  const shown = e => {
    if (!e || !e.isConnected) return false;
    const r = e.type === 'file' ? (e.closest('label') || e.parentElement) : e;
    if (!r || !r.getClientRects().length) return false;
    const p = e.closest('.panel'); if (p && /translate|matrix/.test(getComputedStyle(p).transform) && !p.classList.contains('open')) return false;
    const m = e.closest('.center-modal'); return !(m && !m.classList.contains('open'));
  };
  const isField = e => !!e && e.matches && e.matches(FIELD) && !e.matches(NEVER) && !e.disabled && !/search|filter/i.test(e.id + ' ' + (e.name || '')) && !/^\s*(search|find|filter)/i.test(e.placeholder || '');
  const roots = () => { const h = document.getElementById('ncHost'); return h && h.shadowRoot ? [document, h.shadowRoot] : [document]; };
  const all = sel => roots().flatMap(r => [...r.querySelectorAll(sel)]);
  const changed = e => (e.type === 'file' ? val(e) : val(e).trim()) !== String(base.get(e) == null ? '' : base.get(e)).trim();
  function sweep() {
    if (document.hidden) return;
    all(FIELD).forEach(e => { if (!touched.has(e)) base.set(e, val(e)); });
    touched.forEach(e => { if (!e.isConnected) touched.delete(e); });
    C.states.forEach(s => {
      const r = s.at ? document.querySelector(s.at) : document.body, on = !!r && (!s.at || shown(r)) && (!s.when || !!s.when());
      if (!on) { s._on = false; s._hand = false; return; }
      if (!s._on || !s._hand) { s._on = true; s._base = s.get(); }
    });
  }
  function touch(e) {
    if (!isField(e) || touched.has(e)) return;
    if (!base.has(e)) base.set(e, e.type === 'checkbox' || e.type === 'radio' ? (e.defaultChecked ? '1' : '') : e.tagName === 'SELECT' ? val(e) : e.type === 'file' ? '' : e.defaultValue);
    touched.add(e);
  }

  // ── what is not saved ──
  const ACT = /^\W*(save|update|add|create|submit|send|confirm|book|report|log|mark|yes|issue|done|finish|checked|apply|set|charge|pay|get|sign|give)\b/i;
  const SENDS = /\b(e-?mail|send|sms|text|resend|book|charge|pay|sign|approval|managers)\b/i;
  const label = b => (b.textContent || b.value || '').replace(/\s+/g, ' ').trim() || b.title || b.getAttribute('aria-label') || '';
  const usable = b => b.getClientRects().length && !b.disabled;
  function formOf(e) {
    const f = C.forms.find(x => e.closest(x.at));
    if (f) return { cfg: f, root: f.box ? e.closest(f.box) || e.closest(f.at) : e.closest(f.at), name: f.name };
    for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
      const bs = [...p.querySelectorAll('button,input[type=submit]')].filter(b => usable(b) && ACT.test(label(b)));
      if (bs.length) return { root: p, auto: bs.find(b => /^\W*(save|update)\b/i.test(label(b)) && !SENDS.test(label(b))) || null };
    }
    return { root: e.parentElement, auto: null };
  }
  const saveBtn = i => {
    if (i.save) return all(i.save).find(usable) || null;
    const f = i.form; if (!f) return null;
    if (f.cfg) { if (!f.cfg.save) return null; return [...(f.root ? f.root.querySelectorAll(f.cfg.save) : [])].find(usable) || all(f.cfg.save).find(usable) || null; }
    return f.auto;
  };
  function dirty(inside) {
    const out = [];
    touched.forEach(e => { if (shown(e) && !e.disabled && changed(e) && (!inside || inside.contains(e))) { const f = formOf(e); out.push({ el: e, form: f, name: f.name }); } });
    C.states.forEach(s => { if (!s._on) return; const r = s.at ? document.querySelector(s.at) : null; if (r && !shown(r)) return; if (s.when && !s.when()) return; if (s.get() !== s._base && (!inside || !r || inside.contains(r) || r.contains(inside))) out.push({ st: s, name: s.name, save: s.save, el: r }); });
    C.flags.forEach(f => { if (!inside && f.dirty()) out.push({ flag: f, name: f.name, save: f.save }); });
    return out;
  }
  function clean(items) { items.forEach(i => { if (i.st) { i.st._base = i.st.get(); i.st._hand = false; } else if (i.el && !i.flag) { base.set(i.el, val(i.el)); touched.delete(i.el); } }); tell(); }
  function putBack(items) {
    items.forEach(i => {
      if (i.flag) { if (i.flag.undo) i.flag.undo(); return; }
      if (i.st) { if (i.st.set) i.st.set(i.st._base); i.st._hand = false; }
      else if (i.el && !i.flag) { const b = base.get(i.el); if (i.el.type === 'checkbox' || i.el.type === 'radio') i.el.checked = b === '1'; else if (i.el.type === 'file') i.el.value = ''; else i.el.value = b == null ? '' : b; touched.delete(i.el); }
    });
    tell();
  }
  const tell = () => { try { document.dispatchEvent(new CustomEvent('btb-unsaved')); } catch (e) {} };

  // ── did a save work? watch what the page sends after a press ──
  const jobs = new Set();
  const READS = /\/auth\/v1\/|error_logs|\/rpc\/(staff_booking_slots|staff_pin_list|staff_names|booking_invoices|booking_history|past_lock_\w+|staff_find_client_id|check_\w+|next_invoice_number)/;
  const real = window.fetch;
  window.fetch = function (u, o) {
    const p = real.apply(this, arguments);
    if (!jobs.size) return p;
    const url = String(u && u.url || u), m = String(o && o.method || u && u.method || 'GET').toUpperCase();
    if (READS.test(url) || /"action":"(get_my_role|look)"/.test(String(o && o.body || ''))) return p; // the page looking things up by itself
    const write = m !== 'GET' && m !== 'HEAD';
    const mine = [...jobs]; mine.forEach(j => { j.open++; });
    const end = ok => mine.forEach(j => { j.open--; j.last = now(); if (write) { if (ok) j.ok++; else j.bad++; } });
    p.then(r => end(r.ok), () => end(false));
    return p;
  };
  function watch(items, wait) {
    if (!items.length) return null;
    const j = { items, open: 0, ok: 0, bad: 0, last: 0, until: Infinity, done: null };
    j.end = new Promise(r => { j.res = r; }); jobs.add(j); const began = now();
    setTimeout(() => { j.until = now() + wait; }, 0);
    const t = setInterval(() => {
      if (j.open > 0 && now() - began < 25000) return; const quiet = now() - j.last;
      if (j.last ? quiet < 350 : now() < j.until) return;
      clearInterval(t); jobs.delete(j);
      if (j.ok && !j.bad) { clean(j.items); j.res('saved'); } else j.res(j.bad ? 'failed' : 'nothing');
    }, 60);
    return j;
  }

  // ── leaving ──
  const LEAVE = '[onclick*="showTab("],[onclick*="switchTab("],[onclick*="setView("],[onclick*="location.href"],[onclick*="location.assign"],[onclick*="doLogout"],[data-tab],[data-bn]' + (C.nav ? ',' + C.nav : '');
  const CLOSE = /\b(close|back|tsxModalClose|psaClose)\w*\(/i, NOTCLOSE = /close(BookingActions|RoomSheet|ProfileMenu|PhoneMenu|AllTimers|GameInfo|SalesSnapshot)/i;
  const SAYSNO = /^\W*(cancel|not yet|never mind|don.?t|no\b|discard)/i;
  const BOX = '.panel,.center-modal,.tsx-modal,.modal-backdrop,.modal-card,.overlay,.drawer,.psa-sheet-wrap,.veil,.prod-detail-overlay,.wishlist-overlay,.vp-overlay,.qs-overlay,.spin-wrap,#ov,#laMoreBox,#panel';
  function leaving(path, ev) {
    const el = path.find(n => n.matches && n.matches('a[href],button,[onclick],[role=button],[data-a]')); if (!el) return null;
    if (el.closest('.bu-ask') || (C.stays && el.matches(C.stays))) return null;
    if (el.matches('a[href]')) {
      const h = el.getAttribute('href') || '';
      if (el.target === '_blank' || ev.ctrlKey || ev.metaKey || ev.shiftKey || el.hasAttribute('download') || /^(#|javascript:|tel:|mailto:|sms:)/i.test(h) || h === '') { if (!el.hasAttribute('onclick') && !el.matches(LEAVE)) return null; }
      else return { el, items: dirty() };
    }
    const oc = el.getAttribute('onclick') || '', word = label(el);
    if (el.matches('[data-bn=more]') || SAYSNO.test(word)) return null;
    if (el.matches(LEAVE) && !/window\.open/.test(oc) && !/save|submit|create/i.test(oc)) return { el, items: dirty() };
    if (el.matches('[data-a=close],[data-a=home]')) return { el, items: dirty() };
    if (CLOSE.test(oc) && !NOTCLOSE.test(oc)) {
      if (/event\.target===?this/.test(oc) && path[0] !== el) return null;
      const box = el.matches(BOX) ? el : el.closest(BOX); return { el, items: dirty(box || undefined) };
    }
    return null;
  }
  window.addEventListener('click', ev => {
    if (ev.isTrusted) lastHand = now();
    const path = ev.composedPath();
    if (!letGo && !asking) {
      const go = leaving(path, ev);
      if (go && go.items.length) {
        ev.preventDefault(); ev.stopImmediatePropagation();
        ask(go.items, () => { go.el.click(); }); return;
      }
      if (go) setTimeout(() => { C.states.forEach(s => { s._hand = false; }); sweep(); }, 50); // moved on with nothing to lose: what comes next is a fresh start
    }
    // a Save (or Add, Create…) press: watch whether it worked
    const b = path.find(n => n.matches && n.matches('button,input[type=submit],[onclick]'));
    if (b && !b.closest('.bu-ask')) {
      const it = dirty().filter(i => i.st ? i.save && b.matches(i.save) : i.form && i.form.cfg && i.form.cfg.save ? b.matches(i.form.cfg.save) : i.form && i.form.root && i.form.root.contains(b) && ACT.test(label(b)));
      C.states.forEach(t => { if (t._on && t.save && b.matches(t.save) && !it.some(i => i.st === t)) it.push({ st: t }); }); // a Save that copies the boxes into the page
      watch(it, 2500);
    }
    setTimeout(() => { sweep(); tell(); }, 0);
  }, true);
  const hand = ev => {
    if (ev.isTrusted) lastHand = now();
    const path = ev.composedPath(), e = path[0];
    if (ev.isTrusted && !(asking)) C.states.forEach(s => { if (s._on && (!s.at || path.some(n => n.matches && n.matches(s.at)))) s._hand = true; });
    if (e && e.matches && e.matches(FIELD) && !touched.has(e)) base.set(e, val(e));
  };
  window.addEventListener('pointerdown', hand, true); window.addEventListener('keydown', ev => {
    hand(ev);
    if (ev.key === 'Enter' && !asking) { const e = ev.composedPath()[0]; if (isField(e) && e.tagName !== 'TEXTAREA') { const r = formOf(e).root; watch(dirty().filter(i => i.el === e || (i.form && i.form.root === r)), 2500); } }
  }, true);
  window.addEventListener('focusin', hand, true);
  ['input', 'change'].forEach(t => window.addEventListener(t, ev => {
    const e = ev.composedPath()[0]; if (!isField(e)) return;
    if (!ev.isTrusted && now() - lastHand > 1500) { base.set(e, val(e)); return; } // the page filled it in, not a person
    if (!ev.isTrusted && !base.has(e)) { base.set(e, val(e)); return; }
    touch(e);
    if (t === 'change') watch([{ el: e }], 900); // boxes that save themselves as soon as they change
    setTimeout(tell, 0);
  }, true));
  window.addEventListener('beforeunload', ev => {
    if (letGo || [...jobs].some(j => j.ok && !j.bad)) return; // the page is moving on by itself after a save that worked
    if (!dirty().length) return; ev.preventDefault(); ev.returnValue = ''; });

  // ── the question ──
  const css = '.bu-ask{position:fixed;inset:0;z-index:2147483000;background:rgba(26,16,53,.6);display:flex;align-items:center;justify-content:center;padding:16px;font-family:inherit}'
    + '.bu-ask>div{background:#fff;border-radius:14px;padding:18px;width:100%;max-width:350px;box-shadow:0 12px 40px rgba(0,0,0,.35);text-align:left}'
    + '.bu-ask h2{font-size:18px;font-weight:700;color:#111827;margin:0 0 6px;line-height:1.25}.bu-ask p{font-size:14px;color:#1f2937;margin:0 0 10px;line-height:1.4}.bu-ask p:empty{display:none}'
    + '.bu-ask .bu-m{font-weight:700}.bu-ask button{display:block;width:100%;min-height:46px;margin:8px 0 0;padding:8px;border-radius:10px;border:2px solid #07b4c5;background:#fff;color:#1a1035;font-weight:700;font-size:15px;font-family:inherit;cursor:pointer;text-transform:none;letter-spacing:0}'
    + '.bu-ask button.go{background:#07b4c5}.bu-ask button.stay2{border-color:transparent;text-decoration:underline}.bu-ask button:disabled{opacity:.6}.bu-ask button:focus-visible{outline:3px solid #1a1035;outline-offset:2px}';
  function ask(items, go) {
    if (asking) return;
    if (!document.getElementById('buCss')) { const s = document.createElement('style'); s.id = 'buCss'; s.textContent = css; document.head.appendChild(s); }
    const names = [...new Set(items.map(i => i.name).filter(Boolean))], what = names.length ? names.slice(0, 3).join(' and ') : '';
    const can = items.every(i => saveBtn(i)), back = document.activeElement;
    const w = asking = document.createElement('div'); w.className = 'bu-ask';
    w.innerHTML = '<div role="alertdialog" aria-modal="true" aria-labelledby="buT"><h2 id="buT"></h2><p></p><p class="bu-m" role="status"></p>'
      + (can ? '<button type="button" class="go">Save</button><button type="button" class="no">Don\'t save</button><button type="button" class="stay stay2">Stay on this page</button>'
        : '<button type="button" class="go stay">Stay and finish</button><button type="button" class="no">Leave without saving</button>') + '</div>';
    const q = c => w.querySelector(c);
    q('h2').textContent = can ? 'Save your changes?' : 'Leave without finishing?';
    q('p').textContent = can ? (what ? 'You changed ' + what + ' and haven\'t saved yet.' : 'You changed something here and haven\'t saved it yet.') : (what ? 'You\'ve started ' + what + ', and it isn\'t saved yet.' : 'What you typed or changed here isn\'t saved yet.');
    document.body.appendChild(w);
    const shut = () => { w.remove(); asking = null; document.removeEventListener('keydown', key, true); };
    const stay = () => { shut(); const e = items[0].el; if (e && e.isConnected && e.matches(FIELD)) { try { e.scrollIntoView({ block: 'center' }); e.focus({ preventScroll: true }); } catch (x) {} } else if (back && back.focus) back.focus(); };
    const leave = () => { letGo = true; try { go(); } finally { setTimeout(() => { letGo = false; sweep(); }, 1500); } };
    let busy = false;
    const key = e => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (!busy) stay(); }
      else if (e.key === 'Tab') { const b = [...w.querySelectorAll('button')], i = b.indexOf(document.activeElement); e.preventDefault(); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); }
    };
    document.addEventListener('keydown', key, true);
    q('.stay').onclick = stay;
    q('.no').onclick = () => { putBack(items); shut(); leave(); };
    if (can) q('.go').onclick = async () => {
      busy = true; q('.bu-m').textContent = 'Saving…'; w.querySelectorAll('button').forEach(b => { b.disabled = true; });
      const left = items.slice(); let res = 'saved';
      while (left.length && res === 'saved') {
        const b = saveBtn(left[0]); if (!b) { res = left.every(i => i.el && !shown(i.el)) ? 'saved' : 'nothing'; break; }
        const grp = left.filter(i => saveBtn(i) === b), j = watch(grp, 2500);
        letGo = true; try { b.click(); } finally { letGo = false; }
        res = await j.end; grp.forEach(i => left.splice(left.indexOf(i), 1));
      }
      busy = false;
      if (res === 'saved') { shut(); leave(); return; }
      shut(); toast(res === 'failed' ? 'That did not save. Please try again.' : 'Not saved yet. Check the message on the page, then press Save.');
      const e = items[0].el; if (e && e.isConnected && e.matches(FIELD)) e.scrollIntoView({ block: 'center' });
    };
    q('.go').focus();
  }
  function toast(t) {
    const d = document.createElement('div'); d.setAttribute('role', 'alert'); d.textContent = t;
    d.setAttribute('style', 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:2147483000;background:#fef3c7;border:2px solid #d97706;color:#1f2937;border-radius:10px;padding:12px 16px;font-weight:700;font-size:14px;max-width:92vw;box-shadow:0 6px 20px rgba(0,0,0,.3)');
    document.body.appendChild(d); setTimeout(() => d.remove(), 6000);
  }
  window.BtbUnsaved = { dirty: at => { const r = at ? document.querySelector(at) : null; return at && !r ? false : dirty(r || undefined).length > 0; }, clean: at => { const r = document.querySelector(at); if (r) clean(dirty(r)); }, list: () => dirty(), refresh: sweep };
  sweep(); setInterval(sweep, 600);
})();
