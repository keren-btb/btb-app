// btb_help.js v1.0.0 — 2026-12-14: the small "?" button in the bottom-right corner of each staff page.
// Tapping it opens the Help page (help.html) at the part of the guide about the page you're on.
// To add it to a page: <script src="btb_help.js?v=1.0.0"></script> just before </body>.
// To point a page at another part of the guide, change its line in SECTIONS (the names are the section ids in help.html).
(function(){
  if (window.__btbHelp) return; window.__btbHelp = true;
  var SECTIONS = {
    'btb_app.html':'calendar-and-bookings', '':'calendar-and-bookings',
    'staff_portal.html':'staff-portal', 'pos.html':'pos', 'task_hub.html':'task-hub',
    'front_desk.html':'front-desk-screen', 'control_room.html':'control-room',
    'clients.html':'clients', 'clients_mobile.html':'clients', 'client_profile.html':'clients',
    'reports.html':'reports', 'invoices.html':'invoices', 'receipt_capture.html':'receipts',
    'activity_log.html':'activity-log', 'smart_devices.html':'plugs-cameras',
    'site_faqs.html':'settings', 'site_reviews.html':'settings', 'site_rooms.html':'settings'
  };
  // pages with a bar along the bottom: sit the button above it
  var RAISED = { 'staff_portal.html':1, 'task_hub.html':1 };
  var page = (location.pathname.split('/').pop() || '').toLowerCase();
  var sec = SECTIONS[page] || '';
  function add(){
    if (document.getElementById('btbHelpBtn')) return;
    var st = document.createElement('style');
    st.textContent = '#btbHelpBtn{position:fixed;right:12px;bottom:' + (RAISED[page] ? 78 : 12) + 'px;z-index:800;width:34px;height:34px;border-radius:50%;' +
      'background:#1a1035;color:#fff;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.35);font:800 18px/30px -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;' +
      'text-align:center;text-decoration:none;opacity:.9}#btbHelpBtn:hover{opacity:1;background:#07b4c5;color:#1a1035}@media print{#btbHelpBtn{display:none}}';
    document.head.appendChild(st);
    var a = document.createElement('a');
    a.id = 'btbHelpBtn'; a.href = 'help.html' + (sec ? '#' + sec : ''); a.textContent = '?';
    a.title = 'Help: how this page works'; a.setAttribute('aria-label', 'Help: how this page works');
    document.body.appendChild(a);
  }
  if (document.body) add(); else document.addEventListener('DOMContentLoaded', add);
})();
