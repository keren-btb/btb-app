// BtB icons v1.0.0 (19 Dec 2026): safety net for the small icon font in btb_icons.css.
// If a page shows a Tabler icon that is not in the small font (for example a new POS category icon typed in
// Settings), this loads the full Tabler icon set once, so that icon still shows. Nothing else changes.
// HAVE is the list of icons in btb-icons.woff2. NOT_IN_TABLER are names the app uses that Tabler Icons does not
// have at all (they show blank with the full set too), so they don't trigger the full set.
(function(){
  var HAVE='ti-alert-circle ti-alert-triangle ti-antenna ti-arrow-back-up ti-arrow-down ti-arrow-left ti-arrow-right ti-arrow-up ti-arrows-exchange ti-arrows-split ti-ban ti-battery-2 ti-bell ti-bell-off ti-bolt ti-box ti-brand-apple ti-briefcase ti-bug ti-building ti-building-store ti-calendar ti-calendar-check ti-calendar-event ti-calendar-off ti-calendar-plus ti-calendar-question ti-calendar-search ti-calendar-share ti-calendar-time ti-calendar-week ti-camera ti-camera-plus ti-cards ti-cash ti-cash-register ti-certificate ti-chart-bar ti-check ti-checklist ti-checks ti-chevron-down ti-chevron-left ti-chevron-right ti-chevron-up ti-circle ti-circle-check ti-circle-x ti-circles ti-clipboard-text ti-clock ti-clock-bolt ti-clock-check ti-clock-dollar ti-clock-edit ti-clock-play ti-clock-plus ti-coffee ti-coin ti-confetti ti-copy ti-credit-card ti-crown ti-currency-dollar ti-device-desktop ti-device-floppy ti-device-gamepad-2 ti-device-vision-pro ti-dice ti-door ti-door-enter ti-door-exit ti-dots-vertical ti-download ti-edit ti-eraser ti-external-link ti-eye ti-eye-off ti-file-invoice ti-file-plus ti-file-spreadsheet ti-file-text ti-file-type-pdf ti-files ti-first-aid-kit ti-flag ti-gift ti-grid-dots ti-hand-click ti-hand-finger ti-hand-grab ti-hand-stop ti-headset ti-heart ti-help ti-help-circle ti-history ti-home ti-id-badge ti-id-badge-2 ti-inbox ti-info-circle ti-key ti-layout-grid ti-link ti-list ti-list-check ti-list-details ti-lock ti-lock-open ti-logout ti-mail ti-mail-check ti-mail-forward ti-map-pin ti-menu-2 ti-message ti-message-circle ti-message-reply ti-moon ti-note ti-notes ti-package ti-pencil ti-phone ti-photo ti-photo-off ti-photo-plus ti-photo-up ti-pin ti-player-play ti-player-stop ti-plug ti-plus ti-point ti-power ti-printer ti-puzzle ti-receipt ti-receipt-refund ti-refresh ti-repeat ti-repeat-off ti-replace ti-search ti-send ti-settings ti-shield ti-shopping-cart ti-signature ti-sparkles ti-star ti-sun ti-table ti-tag ti-text-caption ti-ticket ti-tool ti-trash ti-truck ti-typography ti-upload ti-urgent ti-user ti-user-check ti-user-circle ti-user-edit ti-user-off ti-user-plus ti-user-share ti-user-star ti-users ti-users-group ti-users-plus ti-x'.split(' ');
  var NOT_IN_TABLER='ti-check-checks ti-chevron ti-player-play-filled ti-player-stop-filled ti-shield-alert ti-user-clock ti-vr'.split(' ');
  var FULL='https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@3.59.0/dist/tabler-icons.min.css';
  var ok={},i;for(i=0;i<HAVE.length;i++)ok[HAVE[i]]=1;for(i=0;i<NOT_IN_TABLER.length;i++)ok[NOT_IN_TABLER[i]]=1;
  var loaded=false,obs=null;
  function loadFull(name){
    if(loaded)return;loaded=true;
    var l=document.createElement('link');l.rel='stylesheet';l.href=FULL;document.head.appendChild(l);
    if(obs)obs.disconnect();
    try{console.info('BtB icons: '+name+' is not in the small icon font, so the full icon set was loaded.')}catch(e){}
  }
  function checkEl(el){
    if(loaded||!el.classList||!el.classList.contains('ti'))return;
    for(var j=0;j<el.classList.length;j++){var c=el.classList[j];if(c.indexOf('ti-')===0&&!ok[c]){loadFull(c);return}}
  }
  function scan(root){
    if(loaded||!root||root.nodeType!==1)return;
    checkEl(root);
    var list=root.querySelectorAll('.ti');
    for(var j=0;j<list.length&&!loaded;j++)checkEl(list[j]);
  }
  function start(){
    scan(document.documentElement);
    if(loaded||!window.MutationObserver)return;
    obs=new MutationObserver(function(muts){
      for(var a=0;a<muts.length&&!loaded;a++){var m=muts[a];
        if(m.type==='attributes')checkEl(m.target);
        else for(var b=0;b<m.addedNodes.length&&!loaded;b++)scan(m.addedNodes[b]);
      }
    });
    obs.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
  window.btbIconsFullLoaded=function(){return loaded};
})();
