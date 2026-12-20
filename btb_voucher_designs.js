// btb_voucher_designs.js v1.0.0 (2026-12-18) — ready-made gift voucher pictures for the POS.
// Draws a 1200x600 picture on a canvas with the recipient, game or value, message, from and code filled in.
// window.BtbVoucherDesigns = { list, render(key, voucher, w), toBlob(canvas) }
// voucher = { code, type, value, players, gameName, recipient, fromName, message }
(function () {
  const W = 1200, H = 600;
  const LIST = [
    { key: 'christmas', label: 'Christmas' },
    { key: 'birthday', label: 'Birthday' },
    { key: 'general', label: 'Any occasion' }
  ];
  function rng(seed) { let a = 0; for (let i = 0; i < seed.length; i++) a = (a * 31 + seed.charCodeAt(i)) | 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clear(x, y) { return !(x < 790 && y > 50 && y < 575); }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function wrap(c, text, maxW, maxLines) {
    const words = String(text || '').replace(/\s+/g, ' ').trim().split(' '); const lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (c.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur);
    if (lines.length > maxLines) { lines.length = maxLines; let l = lines[maxLines - 1]; while (l && c.measureText(l + '…').width > maxW) l = l.slice(0, -1); lines[maxLines - 1] = l.replace(/\s+$/, '') + '…'; }
    return lines;
  }
  function spaced(c, text, x, y, gap) { let cx = x; for (const ch of String(text)) { c.fillText(ch, cx, y); cx += c.measureText(ch).width + gap; } }

  function bgChristmas(c, r) {
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#7f1d1d'); g.addColorStop(1, '#14532d'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { const px = r() * W, py = r() * H, pr = 1.5 + r() * 4, pa = 0.25 + r() * 0.6; if (!clear(px, py) && r() > 0.12) continue; c.fillStyle = 'rgba(255,255,255,' + pa + ')'; c.beginPath(); c.arc(px, py, pr, 0, 7); c.fill(); }
    // holly, top right
    for (const [x, y, a] of [[1040, 90, -0.6], [1100, 110, 0.5], [1070, 150, 1.6]]) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#15803d'; c.beginPath(); c.ellipse(0, 0, 64, 24, 0, 0, 7); c.fill(); c.strokeStyle = '#86efac'; c.lineWidth = 2; c.beginPath(); c.moveTo(-54, 0); c.lineTo(54, 0); c.stroke(); c.restore(); }
    for (const [x, y] of [[1066, 112], [1086, 124], [1072, 132]]) { c.fillStyle = '#dc2626'; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.arc(x - 4, y - 4, 3.5, 0, 7); c.fill(); }
    c.strokeStyle = '#f5d98b'; c.lineWidth = 4; rr(c, 24, 24, W - 48, H - 48, 22); c.stroke();
    return { accent: '#f5d98b', text: '#ffffff', sub: '#fde9b0', box: 'rgba(0,0,0,.35)' };
  }
  function bgBirthday(c, r) {
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#4c1d95'); g.addColorStop(1, '#0e7490'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const cols = ['#fde68a', '#f9a8d4', '#67e8f9', '#a7f3d0', '#fca5a5', '#ffffff'];
    for (let i = 0; i < 70; i++) { const px = r() * W, py = r() * H; if (!clear(px, py) && r() > 0.12) continue; c.save(); c.translate(px, py); c.rotate(r() * 6); c.fillStyle = cols[Math.floor(r() * cols.length)]; c.globalAlpha = 0.85; c.fillRect(0, 0, 8 + r() * 12, 5 + r() * 6); c.restore(); }
    for (const [x, y, col] of [[960, 120, '#f472b6'], [1050, 80, '#fbbf24'], [1120, 150, '#22d3ee']]) {
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 52); c.quadraticCurveTo(x - 14, y + 120, x + 6, y + 190); c.stroke();
      c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 40, 52, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(x, y + 52); c.lineTo(x - 7, y + 64); c.lineTo(x + 7, y + 64); c.fill();
      c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(x - 14, y - 18, 8, 14, 0.5, 0, 7); c.fill();
    }
    c.strokeStyle = '#ffffff'; c.lineWidth = 3; rr(c, 24, 24, W - 48, H - 48, 22); c.stroke();
    return { accent: '#fde68a', text: '#ffffff', sub: '#e0f2fe', box: 'rgba(0,0,0,.3)' };
  }
  function bgGeneral(c, r) {
    c.fillStyle = '#0b1020'; c.fillRect(0, 0, W, H);
    const g = c.createRadialGradient(900, 120, 20, 900, 120, 700); g.addColorStop(0, 'rgba(7,180,197,.35)'); g.addColorStop(1, 'rgba(7,180,197,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = 1; for (let x = 0; x < W; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); } for (let y = 0; y < H; y += 40) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    // keyhole, top right
    c.fillStyle = 'rgba(7,180,197,.9)'; c.beginPath(); c.arc(1060, 120, 42, 0, 7); c.fill(); c.beginPath(); c.moveTo(1040, 150); c.lineTo(1080, 150); c.lineTo(1092, 230); c.lineTo(1028, 230); c.closePath(); c.fill();
    c.fillStyle = '#0b1020'; c.beginPath(); c.arc(1060, 114, 16, 0, 7); c.fill(); c.fillRect(1054, 120, 12, 60);
    c.strokeStyle = '#07b4c5'; c.lineWidth = 4; rr(c, 24, 24, W - 48, H - 48, 22); c.stroke();
    return { accent: '#22d3ee', text: '#ffffff', sub: '#a5f3fc', box: 'rgba(7,180,197,.18)' };
  }

  // key: 'christmas' | 'birthday' | 'general', or { img: <loaded Image>, dark: true|false } for an uploaded background
  function render(key, v, width) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
    const custom = key && typeof key === 'object';
    let th;
    if (custom) {
      c.drawImage(key.img, 0, 0, W, H);
      th = key.dark ? { accent: '#111827', text: '#111827', sub: '#374151', box: 'rgba(255,255,255,.78)' } : { accent: '#ffffff', text: '#ffffff', sub: '#f3f4f6', box: 'rgba(0,0,0,.5)', shadow: true };
    } else th = (key === 'christmas' ? bgChristmas : key === 'birthday' ? bgBirthday : bgGeneral)(c, rng(String(v.code || 'x') + key));
    if (th.shadow) { c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 8; c.shadowOffsetY = 2; }
    const SANS = 'Arial, Helvetica, sans-serif', SERIF = 'Georgia, "Times New Roman", serif';
    c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    if (!custom) {
      c.fillStyle = th.text; c.font = 'bold 26px ' + SANS; spaced(c, 'BEYOND THE BOX', 80, 88, 5);
      c.fillStyle = th.sub; c.font = '18px ' + SANS; spaced(c, 'ESCAPE ROOMS · HASTINGS', 80, 116, 3);
    }
    c.fillStyle = th.accent; c.font = 'bold 76px ' + SERIF; c.fillText('Gift Voucher', 80, 212);
    let y = 272;
    const rec = String(v.recipient || '').trim();
    if (rec) { c.fillStyle = th.text; c.font = 'bold 42px ' + SANS; c.fillText(wrap(c, 'For ' + rec, 760, 1)[0], 80, y); y += 54; }
    const pl = parseInt(v.players) || 0, gn = String(v.gameName || '').trim();
    const what = v.type === 'players' ? (pl + ' player' + (pl === 1 ? '' : 's') + (gn ? ' · ' + (/^any game$/i.test(gn) ? 'any game' : gn) : '')) : '$' + Math.round(parseFloat(v.value) || 0);
    c.fillStyle = th.text; c.font = '36px ' + SANS; c.fillText(wrap(c, what, 760, 1)[0], 80, y); y += 52;
    const msg = String(v.message || '').trim();
    if (msg) { c.fillStyle = th.sub; c.font = 'italic 26px ' + SERIF; wrap(c, msg, 700, 2).forEach((l) => { c.fillText(l, 80, y); y += 36; }); }
    const from = String(v.fromName || '').trim();
    if (from) { c.fillStyle = th.text; c.font = '28px ' + SANS; c.fillText(wrap(c, 'From ' + from, 560, 1)[0], 80, 498); }
    c.save(); c.shadowColor = 'transparent'; c.fillStyle = th.box; rr(c, 800, 408, 340, 130, 16); c.fill(); c.restore();
    c.textAlign = 'center'; c.fillStyle = th.sub; c.font = 'bold 16px ' + SANS; c.fillText('VOUCHER CODE', 970, 446);
    c.fillStyle = th.accent; let fs = 44; c.font = 'bold ' + fs + 'px "Courier New", monospace'; while (c.measureText(v.code || '').width > 300 && fs > 20) { fs -= 2; c.font = 'bold ' + fs + 'px "Courier New", monospace'; }
    c.fillText(String(v.code || ''), 970, 500);
    c.textAlign = 'left'; c.fillStyle = th.sub; c.font = '17px ' + SANS; c.fillText('btbescaperooms.co.nz  ·  Present this code when you book', 80, 556);
    if (!width || width === W) return cv;
    const sm = document.createElement('canvas'); sm.width = width; sm.height = Math.round(H * width / W); sm.getContext('2d').drawImage(cv, 0, 0, sm.width, sm.height); return sm;
  }
  function toBlob(canvas) { return new Promise((res) => canvas.toBlob(res, 'image/png')); }
  window.BtbVoucherDesigns = { list: LIST, render: render, toBlob: toBlob };
})();
