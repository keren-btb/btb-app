// btb_stepper.js v1.0.0 — 7 Dec 2026
// Big − / + buttons either side of any number box marked data-stepper (e.g. number of players).
// Works on boxes that are added to the page later too. Tapping a button changes the number by 1
// (kept between the box's min and max) and tells the page, the same as typing in the box.
(function () {
  if (window.__btbStepper) return; window.__btbStepper = true;
  const css = `.btb-step{display:flex;align-items:stretch;width:100%;max-width:220px;border:1px solid #d1d5db;border-radius:10px;overflow:hidden;background:#fff}
.btb-step button{flex:none;width:44px;min-height:42px;border:none;background:#e5e7eb;font-size:24px;font-weight:800;line-height:1;cursor:pointer;color:#111827;padding:0;font-family:inherit;touch-action:manipulation}
.btb-step button:active{background:#07b4c5;color:#fff}
.btb-step input{flex:1;min-width:0;width:auto!important;border:none!important;border-radius:0!important;text-align:center;font-size:17px!important;font-weight:700;margin:0!important;box-shadow:none!important;-moz-appearance:textfield}
.btb-step input::-webkit-outer-spin-button,.btb-step input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function step(input, d) {
    const min = input.min !== '' ? Number(input.min) : -Infinity, max = input.max !== '' ? Number(input.max) : Infinity;
    const cur = parseInt(input.value, 10);
    let v = isNaN(cur) ? (d > 0 ? Math.max(1, min) : Math.max(1, min)) : cur + d;
    v = Math.min(max, Math.max(min, v));
    input.value = v;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function wrap(input) {
    if (input.dataset.stepperDone) return; input.dataset.stepperDone = '1';
    input.setAttribute('inputmode', 'numeric');
    const box = document.createElement('div'); box.className = 'btb-step';
    const minus = document.createElement('button'); minus.type = 'button'; minus.textContent = '\u2212'; minus.setAttribute('aria-label', 'One less');
    const plus = document.createElement('button'); plus.type = 'button'; plus.textContent = '+'; plus.setAttribute('aria-label', 'One more');
    minus.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); step(input, -1); });
    plus.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); step(input, 1); });
    input.parentNode.insertBefore(box, input);
    box.appendChild(minus); box.appendChild(input); box.appendChild(plus);
  }
  function scan(root) { (root.querySelectorAll ? root.querySelectorAll('input[data-stepper]') : []).forEach(wrap); if (root.matches && root.matches('input[data-stepper]')) wrap(root); }
  function start() {
    scan(document);
    new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) scan(n); }))).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
