// btb_icon.js v1.0.0 — 7 Dec 2026
// A game's icon is either an emoji (e.g. 🤖) or a link to a small picture uploaded in Settings > Games & activities.
// gameIconHtml() gives what to put on the page (emoji, or the picture sized like an emoji);
// gameIconText() is for places that can only show text (dropdown lists) — a picture gives '' there.
(function () {
  const isUrl = v => /^https?:\/\//i.test(String(v || ''));
  window.gameIconIsImage = isUrl;
  window.gameIconHtml = function (icon, fallback) {
    const v = icon || fallback || '';
    if (!isUrl(v)) return v;
    const safe = String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    return `<img src="${safe}" alt="" class="btb-game-icon" style="width:1.2em;height:1.2em;object-fit:contain;vertical-align:-0.22em;display:inline-block">`;
  };
  window.gameIconText = function (icon, fallback) {
    const v = icon || fallback || '';
    return isUrl(v) ? '' : v;
  };
})();
