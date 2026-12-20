// btb_timepicker.js v1.0.0 — 20 Dec 2026
// Keren's time picker (Picker 1 from the app review): big hour and minute boxes, AM / PM, a round
// dial to tap the hour, and 00 / 15 / 30 / 45 for the minutes (any other minute can be typed).
//
// Works by itself on every time box on the page, the same way btb_stepper.js works on number boxes:
//  - every <input type="time"> and <input type="datetime-local"> (date and time) is upgraded,
//    including boxes the page adds later (booking cards, pop-ups, settings rows);
//  - the real box stays in the page (hidden) and keeps its value in the same 24-hour form
//    ("14:30", or "2026-12-20T14:30"), so the page's own code is unchanged;
//  - a button in its place shows the time ("2:30 PM") and opens the picker when tapped;
//  - choosing a time fires 'input' and 'change' on the real box, so oninput / onchange still run;
//  - a time set by the page's code (box.value = ...) shows on the button straight away;
//  - a disabled box gives a disabled button; an optional box gets a Clear button in the picker.
// To keep the phone's own time box somewhere, mark the input data-native-time.
// Pages can also ask for a time from code: btbPickTime({value:'15:00', title:'Suggest a time'})
// gives back a Promise with "HH:MM", or null if the person pressed Cancel.
(function () {
  if (window.__btbTimePicker) return; window.__btbTimePicker = true;
  const NAVY = '#1a1035', TEAL = '#07b4c5', TINT = '#cdeff3';
  const css = `
:where(.btp-btn){display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:8px 10px;border:1px solid #9ca3af;border-radius:8px;background:#fff;color:#111827;font:inherit;font-size:15px;text-align:left;cursor:pointer;box-sizing:border-box;max-width:100%}
.btp-btn{justify-content:flex-start;white-space:nowrap;-webkit-tap-highlight-color:transparent}
.btp-btn .btp-ic{flex:none;font-size:15px;line-height:1}
.btp-btn .btp-ph{color:#374151}
.btp-btn:disabled{opacity:.55;cursor:not-allowed}
.btp-btn:focus-visible{outline:3px solid ${TEAL};outline-offset:2px}
.btp-ov{position:fixed;inset:0;z-index:2147483000;background:rgba(17,10,36,.55);display:flex;align-items:flex-end;justify-content:center}
@media(min-width:560px){.btp-ov{align-items:center}}
.btp-sh{background:#fff;color:#111827;width:100%;max-width:380px;border-radius:22px 22px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));box-shadow:0 -6px 30px rgba(0,0,0,.25);font-family:inherit;max-height:100vh;overflow-y:auto;box-sizing:border-box}
@media(min-width:560px){.btp-sh{border-radius:22px}}
.btp-ti{font-size:17px;font-weight:800;color:${NAVY};margin:0 0 10px}
.btp-dt{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:15px;font-weight:700;color:#374151}
.btp-dt input{flex:1;min-height:44px;font-size:16px;padding:6px 10px;border:1px solid #9ca3af;border-radius:10px;color:#111827;background:#fff;font-family:inherit}
.btp-hd{display:flex;align-items:stretch;justify-content:center;gap:8px}
.btp-box{width:96px;height:80px;border-radius:14px;border:2px solid ${TEAL};background:#e5f6f8;color:${NAVY};font-weight:800;font-size:50px;line-height:1;font-family:inherit;text-align:center;padding:0;cursor:pointer;box-sizing:border-box;-webkit-appearance:none;appearance:none}
.btp-box.on{background:${TEAL};color:${NAVY}}
.btp-col{font-weight:800;font-size:44px;line-height:80px;font-family:inherit;color:${NAVY}}
.btp-ap{display:flex;flex-direction:column;width:62px;border:2px solid ${TEAL};border-radius:12px;overflow:hidden;margin-left:6px}
.btp-ap button{flex:1;border:0;background:#fff;color:#374151;font-weight:800;font-size:17px;line-height:1;font-family:inherit;cursor:pointer;padding:0}
.btp-ap button.on{background:${TEAL};color:${NAVY}}
.btp-dial{display:block;margin:14px auto 4px;width:100%;max-width:280px;height:auto;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}
.btp-lab{font-size:14px;font-weight:700;color:#374151;margin:8px 0 6px}
.btp-chips{display:flex;gap:8px}
.btp-chips button{flex:1;min-height:44px;border-radius:22px;border:2px solid ${TEAL};background:#fff;color:${NAVY};font-weight:700;font-size:16px;line-height:1;font-family:inherit;cursor:pointer}
.btp-chips button.on{background:${TEAL}}
.btp-ft{display:flex;gap:10px;margin-top:16px}
.btp-ft button{flex:1;min-height:48px;border-radius:12px;font-weight:800;font-size:16px;line-height:1;font-family:inherit;cursor:pointer}
.btp-cancel{background:#fff;border:2px solid #9ca3af;color:#111827}
.btp-clear{background:#fff;border:2px solid #dc2626;color:#991b1b;flex:0 0 auto!important;padding:0 14px}
.btp-set{background:${TEAL};border:2px solid ${TEAL};color:${NAVY}}
.btp-set:disabled{opacity:.5}
.btp-err{color:#991b1b;font-size:14px;font-weight:700;margin-top:8px;min-height:0}
@media(prefers-reduced-motion:no-preference){.btp-sh{animation:btpUp .16s ease-out}}
@keyframes btpUp{from{transform:translateY(30px);opacity:.4}to{transform:none;opacity:1}}`;
  const st = document.createElement('style'); st.textContent = css; (document.head || document.documentElement).appendChild(st);

  const pad = n => String(n).padStart(2, '0');
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MONS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtTime(hm) {
    const m = /^(\d{1,2}):(\d{2})/.exec(hm || ''); if (!m) return '';
    const h = +m[1], h12 = h % 12 || 12; return `${h12}:${m[2]} ${h < 12 ? 'AM' : 'PM'}`;
  }
  function fmtDate(d) { // 'YYYY-MM-DD' -> 'Sun 20 Dec'
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); if (!m) return '';
    const dt = new Date(+m[1], +m[2] - 1, +m[3]); return `${DAYS[dt.getDay()]} ${+m[3]} ${MONS[+m[2] - 1]}`;
  }
  function labelFor(input) {
    let t = '';
    try {
      if (input.labels && input.labels[0]) t = input.labels[0].textContent;
      if (!t && input.getAttribute('aria-label')) t = input.getAttribute('aria-label');
      if (!t) { // the app's usual layout: <div><div class="form-label">Time</div><input ...></div>
        const prev = input.previousElementSibling;
        if (prev && !/^(INPUT|SELECT|BUTTON|TEXTAREA)$/.test(prev.tagName)) t = prev.textContent;
      }
      if (!t && input.parentElement && input.parentElement.tagName === 'LABEL') t = input.parentElement.textContent;
    } catch (e) {}
    t = (t || '').replace(/\s+/g, ' ').replace(/[*:]\s*$/, '').trim();
    return t.length > 40 || !/[A-Za-z]/.test(t) ? '' : t;
  }

  // ---------- the picker sheet ----------
  let open = null; // currently open sheet
  function picker(opts) {
    // opts: {value:'HH:MM'|'', date:'YYYY-MM-DD'|null (null = no date row), title, clearable, min, max}
    return new Promise(resolve => {
      if (open) open.close(undefined);
      let h24 = null, min = null, mode = 'h';
      const mv = /^(\d{1,2}):(\d{2})/.exec(opts.value || '');
      if (mv) { h24 = +mv[1]; min = +mv[2]; }
      let pm = h24 == null ? true : h24 >= 12; // escape rooms run mostly in the afternoon
      const ov = document.createElement('div'); ov.className = 'btp-ov';
      ov.innerHTML = `<div class="btp-sh" role="dialog" aria-modal="true" aria-label="Pick a time">
        <div class="btp-ti"></div>
        ${opts.date != null ? `<label class="btp-dt">Date <input type="date" class="btp-date" data-native-time></label>` : ''}
        <div class="btp-hd">
          <button type="button" class="btp-box btp-h" aria-label="Hour"></button>
          <span class="btp-col">:</span>
          <input class="btp-box btp-m" inputmode="numeric" maxlength="2" aria-label="Minutes" autocomplete="off">
          <div class="btp-ap"><button type="button" data-ap="am">AM</button><button type="button" data-ap="pm">PM</button></div>
        </div>
        <svg class="btp-dial" viewBox="0 0 280 280" aria-label="Clock: tap the hour"></svg>
        <div class="btp-lab">Minutes</div>
        <div class="btp-chips">${['00', '15', '30', '45'].map(m => `<button type="button" data-m="${+m}">${m}</button>`).join('')}</div>
        <div class="btp-err" aria-live="polite"></div>
        <div class="btp-ft">${opts.clearable ? '<button type="button" class="btp-clear">Clear</button>' : ''}<button type="button" class="btp-cancel">Cancel</button><button type="button" class="btp-set">Set</button></div>
      </div>`;
      const q = s => ov.querySelector(s);
      q('.btp-ti').textContent = opts.title || 'Pick a time';
      const dateIn = q('.btp-date'); if (dateIn && opts.date) dateIn.value = opts.date;
      const hBtn = q('.btp-h'), mIn = q('.btp-m'), dial = q('.btp-dial'), err = q('.btp-err'), setBtn = q('.btp-set');

      function cur() { return h24 == null || min == null ? '' : pad(h24) + ':' + pad(min); }
      function draw() {
        hBtn.textContent = h24 == null ? '--' : pad(h24 % 12 || 12);
        if (document.activeElement !== mIn) mIn.value = min == null ? '' : pad(min);
        mIn.placeholder = '--';
        hBtn.classList.toggle('on', mode === 'h'); mIn.classList.toggle('on', mode === 'm');
        ov.querySelectorAll('[data-ap]').forEach(b => b.classList.toggle('on', (b.dataset.ap === 'pm') === pm));
        ov.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('on', +b.dataset.m === min));
        const sel = h24 == null ? null : (h24 % 12 || 12);
        const c = 140, r = 108; let s = `<circle cx="${c}" cy="${c}" r="138" fill="${TINT}"/>`;
        if (sel != null) {
          const a = (sel * 30 - 90) * Math.PI / 180, x = c + r * Math.cos(a), y = c + r * Math.sin(a);
          s += `<line x1="${c}" y1="${c}" x2="${x}" y2="${y}" stroke="${NAVY}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="23" fill="${TEAL}"/>`;
        }
        s += `<circle cx="${c}" cy="${c}" r="5" fill="${NAVY}"/>`;
        for (let n = 1; n <= 12; n++) {
          const a = (n * 30 - 90) * Math.PI / 180;
          s += `<text x="${c + r * Math.cos(a)}" y="${c + r * Math.sin(a) + 7}" text-anchor="middle" font-size="20" font-weight="${n === sel ? 800 : 600}" fill="${NAVY}" font-family="inherit">${n}</text>`;
        }
        dial.innerHTML = s;
        const t = cur(); setBtn.textContent = t ? 'Set ' + fmtTime(t) : 'Set';
        setBtn.disabled = !t || (dateIn && !dateIn.value);
        err.textContent = '';
      }
      function setHour12(n) { h24 = (n % 12) + (pm ? 12 : 0); if (min == null) min = 0; }
      function dialHit(ev) {
        const r = dial.getBoundingClientRect(); const x = ev.clientX - r.left - r.width / 2, y = ev.clientY - r.top - r.height / 2;
        if (Math.hypot(x, y) < r.width * 0.12) return; // centre dot: ignore
        let ang = Math.atan2(y, x) * 180 / Math.PI + 90; if (ang < 0) ang += 360;
        const n = Math.round(ang / 30) % 12 || 12; setHour12(n); draw();
      }
      let dragging = false;
      dial.addEventListener('pointerdown', e => { dragging = true; try { dial.setPointerCapture(e.pointerId); } catch (x) {} dialHit(e); });
      dial.addEventListener('pointermove', e => { if (dragging) dialHit(e); });
      dial.addEventListener('pointerup', () => { if (dragging) { dragging = false; mode = 'm'; draw(); } });
      dial.addEventListener('pointercancel', () => { dragging = false; });
      hBtn.addEventListener('click', () => { mode = 'h'; draw(); });
      mIn.addEventListener('focus', () => { mode = 'm'; hBtn.classList.remove('on'); mIn.classList.add('on'); try { mIn.select(); } catch (e) {} });
      mIn.addEventListener('input', () => {
        const v = mIn.value.replace(/\D/g, '').slice(0, 2); mIn.value = v;
        if (v === '') { min = null; } else if (+v <= 59) { min = +v; if (h24 == null) setHour12(12); }
        const keep = mIn.value; draw(); mIn.value = keep;
        if (v !== '' && +v > 59) { err.textContent = 'Minutes go up to 59.'; setBtn.disabled = true; }
      });
      mIn.addEventListener('blur', () => { mIn.value = min == null ? '' : pad(min); });
      ov.querySelectorAll('[data-ap]').forEach(b => b.addEventListener('click', () => {
        pm = b.dataset.ap === 'pm'; if (h24 != null) h24 = (h24 % 12) + (pm ? 12 : 0); draw();
      }));
      ov.querySelectorAll('[data-m]').forEach(b => b.addEventListener('click', () => {
        min = +b.dataset.m; if (h24 == null) setHour12(12); mode = 'm'; draw();
      }));
      if (dateIn) dateIn.addEventListener('input', draw);

      function close(result) {
        if (!open || open.ov !== ov) return; open = null;
        document.removeEventListener('keydown', onKey, true); ov.remove(); resolve(result);
      }
      function onKey(e) {
        if (e.key === 'Escape') { e.preventDefault(); close(undefined); }
        else if (e.key === 'Enter' && !setBtn.disabled) { e.preventDefault(); setBtn.click(); }
      }
      setBtn.addEventListener('click', () => {
        const t = cur(); if (!t) return;
        if (opts.min && t < opts.min) { err.textContent = 'The earliest is ' + fmtTime(opts.min) + '.'; return; }
        if (opts.max && t > opts.max) { err.textContent = 'The latest is ' + fmtTime(opts.max) + '.'; return; }
        close(dateIn ? { date: dateIn.value, time: t } : { time: t });
      });
      q('.btp-cancel').addEventListener('click', () => close(undefined));
      const clr = q('.btp-clear'); if (clr) clr.addEventListener('click', () => close({ clear: true }));
      ov.addEventListener('pointerdown', e => { if (e.target === ov) close(undefined); });
      document.addEventListener('keydown', onKey, true);
      open = { ov, close };
      draw(); document.body.appendChild(ov);
      try { (h24 == null ? hBtn : setBtn).focus({ preventScroll: true }); } catch (e) {}
    });
  }

  // For code: btbPickTime({value, title, min, max}) -> Promise<'HH:MM' | null>
  window.btbPickTime = function (o) {
    o = o || {};
    return picker({ value: o.value || '', date: null, title: o.title || 'Pick a time', clearable: false, min: o.min, max: o.max })
      .then(r => (r && r.time) || null);
  };

  // ---------- upgrading the page's time boxes ----------
  const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  function upgrade(input) {
    if (input.__btp || input.hasAttribute('data-native-time')) return;
    const isDT = input.type === 'datetime-local'; if (input.type !== 'time' && !isDT) return;
    input.__btp = true;
    const btn = document.createElement('button'); btn.type = 'button';
    btn.className = ((input.className || '') + ' btp-btn').trim();
    const w = input.style.width, mw = input.style.minWidth;
    if (input.getAttribute('style')) btn.setAttribute('style', input.getAttribute('style'));
    if (!w && !mw && isDT) btn.style.minWidth = '190px';
    btn.style.display = input.style.display === 'none' ? 'none' : '';
    const label = labelFor(input);
    function show() {
      const v = proto.get.call(input) || '';
      let txt = '';
      if (isDT) { const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(v); if (m) txt = fmtDate(m[1]) + ', ' + fmtTime(m[2]); }
      else txt = fmtTime(v);
      btn.innerHTML = `<span class="btp-ic" aria-hidden="true">🕑</span><span class="${txt ? '' : 'btp-ph'}"></span>`;
      btn.lastChild.textContent = txt || (isDT ? 'Pick date and time' : 'Pick a time');
      btn.setAttribute('aria-label', (label ? label + ': ' : '') + (txt || 'no time picked'));
      btn.disabled = input.disabled || input.readOnly;
    }
    // A time put in by the page's code shows on the button straight away.
    Object.defineProperty(input, 'value', {
      configurable: true, enumerable: true,
      get() { return proto.get.call(this); },
      set(v) { proto.set.call(this, v); show(); }
    });
    btn.addEventListener('click', async () => {
      if (input.disabled || input.readOnly) return;
      const v = proto.get.call(input) || '';
      let date = null, time = v;
      if (isDT) {
        const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(v);
        if (m) { date = m[1]; time = m[2]; }
        else { const d = new Date(); date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; time = ''; }
      }
      const min = !isDT && /^\d{2}:\d{2}/.test(input.min || '') ? input.min.slice(0, 5) : null;
      const max = !isDT && /^\d{2}:\d{2}/.test(input.max || '') ? input.max.slice(0, 5) : null;
      const r = await picker({ value: time, date: isDT ? date : null, title: label || (isDT ? 'Pick date and time' : 'Pick a time'), clearable: !input.required, min, max });
      if (r === undefined) { try { btn.focus({ preventScroll: true }); } catch (e) {} return; }
      const nv = r.clear ? '' : (isDT ? r.date + 'T' + r.time : r.time);
      if (nv !== v) {
        proto.set.call(input, nv); show();
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
      try { btn.focus({ preventScroll: true }); } catch (e) {}
    });
    // The page sometimes calls box.focus() to point at a missing time: open the picker instead.
    input.focus = function () { btn.focus(); if (!proto.get.call(input)) btn.click(); };
    input.parentNode.insertBefore(btn, input);
    input.style.display = 'none';
    input.__btpShow = show; input.__btpBtn = btn;
    show();
    new MutationObserver(show).observe(input, { attributes: true, attributeFilter: ['disabled', 'readonly'] });
  }
  function scan(root) {
    if (!root.querySelectorAll) return;
    if (root.matches && root.matches('input[type=time],input[type=datetime-local]')) upgrade(root);
    root.querySelectorAll('input[type=time],input[type=datetime-local]').forEach(upgrade);
  }
  // A box that leaves the page takes its button with it.
  function tidy(node) {
    if (node.nodeType !== 1) return;
    const list = node.matches && node.matches('input') ? [node] : (node.querySelectorAll ? node.querySelectorAll('input') : []);
    list.forEach(i => { if (i.__btpBtn && !i.isConnected && i.__btpBtn.isConnected) i.__btpBtn.remove(); });
  }
  function start() {
    scan(document);
    new MutationObserver(ms => ms.forEach(m => { m.addedNodes.forEach(n => { if (n.nodeType === 1) scan(n); }); m.removedNodes.forEach(tidy); }))
      .observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
