"""Stands in for the BtB database, with made-up bookings. /tmp/phase picks what it answers (a, or b = after changes)."""
import json, sys, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse
LOG = open('/tmp/mock.log', 'a', buffering=1)
ME, J, D = 'me', 'jo', 'de'
def bk(t, g, last, n, gm, paid, **k):
    r = dict(game_name=g, booking_date='2026-12-29', status='confirmed', source='online', slot_time=t, time_tbc=False,
             players_booked=n, assigned_staff_ids=json.dumps(gm), total_amount=35 * n, deposit_amount=35,
             deposit_paid=paid != 'none', payments=json.dumps([{'amount': 35 * n}] if paid == 'all' else []), done=False,
             group_booking_id=None, clients=dict(first_name='', last_name=last))
    r.update(k); return r
def answer(path, q, count):
    b = open('/tmp/phase').read().strip() == 'b'
    if path.endswith('/token'):
        return dict(access_token='a%d' % time.time(), refresh_token='r', expires_in=3600, user=dict(id='u'))
    if path.endswith('/staff_names') or path.endswith('/staff'):
        return [dict(id=ME, name='Kim'), dict(id=J, name='Jordan'), dict(id=D, name='Sam')]
    if path.endswith('/assigned_shifts'):
        sh = lambda d, i, a, e: dict(shift_date=d, staff_id=i, custom_start_time=a, custom_end_time=e, is_standby=False)
        T, W = '2026-12-29', '2026-12-30'
        return [sh(T, J, '10:00', '14:00'), sh(T, ME, '14:00', '20:00'), sh(W, ME, '10:00', '18:30'), sh(W, J, '10:00', '14:00'), sh(W, D, '10:00', '14:00')]
    if path.endswith('/settings'): return [dict(value='{"depositAmount":35}')]
    if path.endswith('/game_bookings'):
        if count: return [dict(id=1)] * 2
        W = dict(booking_date='2026-12-30')
        r = [bk('10:30', 'Sherlock', 'Example', 4, [J], 'all'), bk('13:30', 'Gregg in the Box', 'Sample', 3, [J], 'dep'),
             bk('18:30', 'Sherlock', 'Testing', 5, [ME], 'none'),
             bk('10:30', 'Saving Christmas', 'Family', 5, [ME], 'none', **W), bk('12:00', 'The Cube', 'Friends', 4, [ME], 'dep', **W),
             bk('15:30', 'Sherlock', 'Cousins', 3, [ME], 'dep', group_booking_id='g', **W),
             bk('15:30', 'Gregg in the Box', 'Cousins', 3, [J], 'dep', group_booking_id='g', **W)]
        return r
    if path.endswith('/client_interactions'): return [dict(id=1)] * 3
    if path.endswith('/cl_todos'): return [dict(due_date=None, remind_days=0)] * 6
    return []
class H(BaseHTTPRequestHandler):
    def go(self):
        n = int(self.headers.get('Content-Length') or 0); self.rfile.read(n)
        u = urlparse(self.path); count = 'count=exact' in (self.headers.get('Prefer') or '')
        LOG.write('%.1f %s %s\n' % (time.time(), self.command, u.path))
        a = answer(u.path, u.query, count); body = json.dumps(a).encode()
        self.send_response(200); self.send_header('Content-Type', 'application/json'); self.send_header('Content-Length', str(len(body)))
        if count: self.send_header('Content-Range', '0-0/%d' % len(a))
        self.end_headers(); self.wfile.write(body)
    do_GET = do_POST = go
    def log_message(self, *a): pass
ThreadingHTTPServer(('0.0.0.0', 8099), H).serve_forever()
