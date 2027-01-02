// shift-offer
// BUILD VERSION: v1.4.1 — 2027-01-02
// v1.4.0: a "no" is kept when the shift is offered to someone else or posted as open (the Roster shows it
//         as 'Said no'); answering the same thing twice doesn't alert the owners again.
// v1.3.0: shift requests go to the person's personal email; the work email is only used if there isn't one.
// v1.2.0: buttons built as table cells with padding (Outlook dropped the link padding, so the words ran
//         together); note on its own line; offer can send the person asking a copy (copy_to_me), whose
//         buttons don't answer for the staff member.
// v1.1.0: the offer email and answer page list the person's shifts from today up to the offered one;
//         new 'preview' action (owners/managers) to see, or email an owner, a sample offer without offering.
// Ask one staff member whether they want a shift (instead of giving it to them outright, or posting it
// as an open shift anyone can claim). They answer YES, NO or QUERY:
//   - from the buttons in the email (they open shift_offer.html, which calls this function with the
//     private token from the link; nothing happens until they press the button on that page, so email
//     link checkers can't answer for them),
//   - or in the Staff Portal (Home › Shifts offered to you), logged in.
// YES makes it their shift (assigned). NO and QUERY leave it held for the owners, who are told straight
// away (phone notification + email) and can ask again with a note, offer it to someone else, post it as
// open, or delete it.
//
// Actions (POST JSON):
//   offer    { shift_id, staff_id, message?, dry_run?, copy_to_me? }  — owners/managers/admins (staff login). dry_run
//            records nothing and sends nothing; it answers with the email it would send (for testing).
//   withdraw { shift_id, make_open?: boolean }           — owners/managers/admins. Takes the offer back;
//            make_open posts the shift as open for anyone to claim.
//   look     { token }                                   — public (the email link page).
//   preview  { staff_id, shift_id? | shift_date+start+end (+notes, standby), message?, email_owner_id? }
//            — owners/managers. Builds the email the person would get, records nothing, offers nothing.
//            email_owner_id (an owner's staff id) emails that owner the sample, marked SAMPLE; nobody else.
//   answer   { token | offer_id, answer: 'yes'|'no'|'query', text? } — public with token, or the
//            logged-in staff member the offer is for (offer_id).
// The service role key counts as a manager (for tests); with it, quiet: true skips the owners' alerts.
// verify_jwt is off: this function checks the login itself (offer/withdraw/answer by offer_id) or the
// private token (look/answer by token).

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import webpush from 'npm:web-push@3.6.7'

const BUILD_VERSION = 'v1.4.1'
const FROM = 'Beyond the Box <enquiries@mail.btbescaperooms.co.nz>'
// Same folder as the other staff pages (see .cpanel.yml: public_html/test/). Change when the app moves.
const SITE = 'https://www.btbescaperooms.co.nz/app/'
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }
const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } })
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const mins = (t: string) => { const a = String(t || '').slice(0, 5).split(':').map(Number); return (a[0] || 0) * 60 + (a[1] || 0) }
function fmtTime(t: string) { const m = mins(t); const h = Math.floor(m / 60), mm = m % 60; const ap = h >= 12 ? 'pm' : 'am'; const h12 = h % 12 || 12; return mm ? `${h12}:${String(mm).padStart(2, '0')}${ap}` : `${h12}${ap}` }
function fmtDate(d: string) { const [y, m, dd] = d.split('-').map(Number); return new Date(Date.UTC(y, m - 1, dd)).toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }) }
const first = (n: string) => String(n || '').trim().split(/\s+/)[0] || ''
const nzToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Pacific/Auckland' }).format(new Date())

async function sendEmail(to: string, subject: string, html: string) {
  const key = Deno.env.get('RESEND_API_KEY')
  if (!key) return { ok: false, error: 'email not set up' }
  if (!to) return { ok: false, error: 'no email address' }
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: FROM, to: [to], subject, html }) })
  const d = await r.json().catch(() => ({}))
  return r.ok ? { ok: true } : { ok: false, error: d?.message || 'Resend error' }
}
async function pushTo(admin: any, staffIds: string[], title: string, body: string, url = 'staff_portal.html') {
  const ids = [...new Set(staffIds.filter(Boolean))]
  const pub = Deno.env.get('VAPID_PUBLIC_KEY'), priv = Deno.env.get('VAPID_PRIVATE_KEY')
  if (!ids.length || !pub || !priv) return 0
  webpush.setVapidDetails('mailto:info@btbescaperooms.co.nz', pub, priv)
  const { data: subs } = await admin.from('push_subscriptions').select('*').in('staff_id', ids).eq('notify_tasks', true)
  if (!subs || !subs.length) return 0
  const payload = JSON.stringify({ title: title.slice(0, 80), body: body.slice(0, 200), url, tag: 'btb-offer-' + Date.now() })
  const res = await Promise.allSettled(subs.map((s: any) => webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload)))
  const dead: string[] = []
  res.forEach((r, i) => { if (r.status === 'rejected') { const c = (r.reason as any)?.statusCode; if (c === 404 || c === 410) dead.push(subs[i].endpoint) } })
  if (dead.length) await admin.from('push_subscriptions').delete().in('endpoint', dead)
  return res.filter((r) => r.status === 'fulfilled').length
}

const when = (sh: any) => `${fmtDate(sh.shift_date)}, ${fmtTime(sh.custom_start_time)}–${fmtTime(sh.custom_end_time)}`
const shortWhen = (sh: any) => {
  const [y, m, d] = sh.shift_date.split('-').map(Number)
  const day = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-NZ', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
  return `${day} ${fmtTime(sh.custom_start_time)}–${fmtTime(sh.custom_end_time)}`
}

// the person's own shifts from today (NZ) up to and including the offered day, so they can see their week
async function theirShifts(admin: any, staffId: string, sh: any) {
  const from = nzToday()
  if (!sh?.shift_date || sh.shift_date < from) return []
  const { data } = await admin.from('assigned_shifts').select('id, shift_date, custom_start_time, custom_end_time, is_standby')
    .eq('staff_id', staffId).gte('shift_date', from).lte('shift_date', sh.shift_date).neq('status', 'open')
    .order('shift_date').order('custom_start_time').limit(40)
  return (data || []).filter((x: any) => x.id !== sh.id).map((x: any) => shortWhen(x) + (x.is_standby ? ' (on call)' : ''))
}

function shiftsBlock(list: string[]) {
  const body = list.length
    ? `<ul style="font-size:13px;margin:0;padding-left:18px;color:#374151">${list.map((l) => `<li style="margin:2px 0">${esc(l)}</li>`).join('')}</ul>`
    : `<p style="font-size:13px;margin:0;color:#6b7280">No other shifts between today and then.</p>`
  return `<div style="margin:0 0 14px;padding:10px 14px;background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px">
    <p style="font-size:13px;font-weight:bold;margin:0 0 4px;color:#374151">Your shifts from today until then</p>
    ${body}
  </div>`
}

function offerEmail(name: string, sh: any, message: string, token: string, again: boolean, mine: string[] = [], banner = '') {
  const link = (a: string) => `${SITE}shift_offer.html?t=${token}&a=${a}`
  // each button is its own table cell with padding (some mail apps, e.g. Outlook, ignore padding on links)
  const btn = (a: string, label: string, bg: string) => `<td bgcolor="${bg}" style="background:${bg};border-radius:8px;padding:12px 18px;text-align:center"><a href="${link(a)}" style="color:#ffffff;text-decoration:none;font-size:15px;font-weight:bold;font-family:Arial,Helvetica,sans-serif;display:block">&nbsp;${label}&nbsp;</a></td>`
  const gap = `<td style="width:10px;font-size:1px;line-height:1px">&nbsp;</td>`
  return `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#111827">
  ${banner}<p style="font-size:14px;margin:0 0 12px;color:#4b5563">Hi ${esc(first(name))},</p>
  <h1 style="color:#07b4c5;font-size:22px;margin:0 0 10px">${again ? 'About the shift we asked you about' : 'Would you like this shift?'}</h1>
  <table style="width:100%;border-collapse:collapse;margin-bottom:14px">
    <tr><td style="padding:4px 0;color:#6b7280;font-size:14px;width:90px">📅 When</td><td style="padding:4px 0;font-size:14px"><strong>${esc(when(sh))}</strong></td></tr>
    ${sh.is_standby ? `<tr><td style="padding:4px 0;color:#6b7280;font-size:14px">📞 Type</td><td style="padding:4px 0;font-size:14px">On-call / standby (stay reachable; paid only if called in)</td></tr>` : ''}
    ${sh.notes ? `<tr><td style="padding:4px 0;color:#6b7280;font-size:14px;vertical-align:top">📝 Notes</td><td style="padding:4px 0;font-size:14px">${esc(sh.notes)}</td></tr>` : ''}
  </table>
  ${message ? `<div style="padding:12px 14px;background:#f0fdfa;border-left:3px solid #07b4c5;border-radius:6px;margin:0 0 14px;font-size:14px;"><strong>A note for you:</strong><br>${esc(message).replace(/\n/g, '<br>')}</div>` : ''}
  ${shiftsBlock(mine)}
  <p style="font-size:14px;margin:0 0 10px">Please let us know:</p>
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;margin:0 0 6px"><tr>${btn('yes', 'YES, I can work it', '#16a34a')}${gap}${btn('no', "NO, I can't", '#dc2626')}${gap}${btn('query', 'I have a question', '#6366f1')}</tr></table>
  <p style="font-size:12px;color:#6b7280;margin:6px 0 14px">You can also answer in the Staff Portal on your Home page. It isn't your shift until you say yes.</p>
  <p style="font-size:14px;margin:0"><em>Keren &amp; Joolz, Beyond the Box Escape Rooms</em></p>
</div>`
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405)
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    const admin = createClient(supabaseUrl, serviceKey)
    const b = await req.json().catch(() => ({}))
    const action = String(b.action || '')

    // who is calling (if logged in)
    let me: any = null, myRole: string | null = null
    const authHeader = req.headers.get('Authorization') || ''
    if (authHeader.startsWith('Bearer ') && authHeader.slice(7) !== anonKey) {
      const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } })
      const codeCheck = userClient.rpc('two_step_ok').then((r) => r)
      const { data: { user } } = await userClient.auth.getUser()
      // an admin login that hasn't given its sign-in code is refused (sql/2027-01-02_sign_in_code.sql)
      const code = await codeCheck
      if (user && code.error) return json({ error: 'Could not check this login. Please try again.' }, 503)
      if (user && code.data !== true) return json({ error: 'This login needs its 6-number sign-in code. Reload the page and type it.', code: 'btb_sign_in_code' }, 403)
      if (user) {
        const { data: st } = await admin.from('staff').select('id, name, is_owner').eq('user_role_id', user.id).maybeSingle()
        const { data: rr } = await admin.from('user_roles').select('role').eq('id', user.id).maybeSingle()
        me = st; myRole = rr?.role ?? null
      }
    }
    // the service role key (scheduled jobs / testing) counts as a manager; only it can pass quiet: true,
    // which records answers without alerting the owners (used for tests with made-up staff)
    const isService = authHeader === `Bearer ${serviceKey}`
    const isBoss = isService || (!!me && (me.is_owner === true || myRole === 'admin' || myRole === 'manager'))
    const quiet = isService && b.quiet === true

    const { data: owners } = await admin.from('staff').select('id, name, email').eq('is_owner', true).eq('active', true)
    const ownerIds = (owners || []).map((o: any) => o.id)

    // ---------- OFFER ----------
    if (action === 'offer') {
      if (!isBoss) return json({ error: 'Only owners and managers can offer shifts.' }, 403)
      const shiftId = String(b.shift_id || ''), staffId = String(b.staff_id || '')
      if (!UUID.test(shiftId) || !UUID.test(staffId)) return json({ error: 'Missing shift or person.' }, 400)
      const message = String(b.message || '').trim().slice(0, 1000)
      const dry = b.dry_run === true
      const { data: sh } = await admin.from('assigned_shifts').select('*').eq('id', shiftId).maybeSingle()
      if (!sh) return json({ error: 'That shift no longer exists.' }, 404)
      if (sh.staff_id) return json({ error: 'That shift already belongs to someone.' }, 409)
      if (!['open', 'offered'].includes(sh.status)) return json({ error: 'That shift can’t be offered right now.' }, 409)
      const { data: person } = await admin.from('staff').select('id, name, email, personal_email, active').eq('id', staffId).maybeSingle()
      if (!person || person.active === false) return json({ error: 'That person isn’t an active staff member.' }, 400)
      // they can't be offered a shift that overlaps one they already have
      const { data: theirs } = await admin.from('assigned_shifts').select('id, custom_start_time, custom_end_time').eq('staff_id', staffId).eq('shift_date', sh.shift_date).neq('status', 'open')
      const clash = (theirs || []).find((x: any) => mins(x.custom_start_time) < mins(sh.custom_end_time) && mins(sh.custom_start_time) < mins(x.custom_end_time))
      if (clash) return json({ error: `${first(person.name)} already has a shift ${fmtTime(clash.custom_start_time)}–${fmtTime(clash.custom_end_time)} that day.` }, 409)

      const { data: prev } = await admin.from('shift_offers').select('id, staff_id, status').eq('shift_id', shiftId).neq('status', 'withdrawn')
      const again = (prev || []).some((o: any) => o.staff_id === staffId)
      const to = String(person.personal_email || '').trim() || String(person.email || '').trim()
      const mine = await theirShifts(admin, staffId, sh)
      if (dry) {
        return json({ ok: true, dry_run: true, version: BUILD_VERSION, would_email: to ? to.replace(/^(.).*(@.*)$/, '$1…$2') : null,
          html: offerEmail(person.name, sh, message, '00000000-0000-0000-0000-000000000000', again, mine) })
      }
      // earlier asks for this shift are replaced by this one; another person's "no" is kept (Roster shows it)
      const replace = (prev || []).filter((o: any) => o.staff_id === staffId || o.status === 'waiting' || o.status === 'query')
      if (replace.length) await admin.from('shift_offers').update({ status: 'withdrawn' }).in('id', replace.map((o: any) => o.id))
      const { data: offer, error: insErr } = await admin.from('shift_offers').insert({ shift_id: shiftId, staff_id: staffId, message: message || null, created_by: me?.name || (isService ? 'system' : null) }).select('id, token').single()
      if (insErr) return json({ error: insErr.message }, 500)
      const { error: upErr } = await admin.from('assigned_shifts').update({ status: 'offered', offered_to: staffId }).eq('id', shiftId).is('staff_id', null)
      if (upErr) return json({ error: upErr.message }, 500)

      const em = await sendEmail(to, again ? `About the shift on ${shortWhen(sh)}` : `Would you like a shift? ${shortWhen(sh)}`, offerEmail(person.name, sh, message, offer.token, again, mine))
      await admin.from('shift_offers').update({ email_result: em.ok ? 'sent' : 'not sent: ' + em.error }).eq('id', offer.id)
      // a copy for the person asking (handy for checking); its buttons use a dummy code so they can't answer
      let copied: boolean | null = null
      if (b.copy_to_me === true && me?.id) {
        const { data: meRow } = await admin.from('staff').select('email').eq('id', me.id).maybeSingle()
        const myEmail = String(meRow?.email || '').trim()
        if (myEmail) {
          const banner = `<div style="padding:10px 14px;background:#fef3c7;border:1px solid #f59e0b;border-radius:8px;margin:0 0 14px;font-size:13px;color:#92400e"><strong>Your copy.</strong> This is what ${esc(first(person.name))} was sent${em.ok ? '' : ' (their email did NOT go: ' + esc(em.error) + ')'}. The buttons in your copy don't answer for them.</div>`
          const c = await sendEmail(myEmail, `COPY: ${again ? `About the shift on ${shortWhen(sh)}` : `Would you like a shift? ${shortWhen(sh)}`} (sent to ${first(person.name)})`, offerEmail(person.name, sh, message, '00000000-0000-0000-0000-000000000000', again, mine, banner))
          copied = c.ok
        } else copied = false
      }
      const pushed = await pushTo(admin, [staffId], '📅 Would you like a shift?', `${shortWhen(sh)}. Tap to answer Yes, No or ask a question.`)
      // the earlier person, if they were still waiting, hears it's been taken back
      for (const o of prev || []) if (o.staff_id !== staffId && o.status === 'waiting') await pushTo(admin, [o.staff_id], '📅 Shift offer taken back', `${shortWhen(sh)} is no longer offered to you.`)
      return json({ ok: true, version: BUILD_VERSION, offer_id: offer.id, emailed: em.ok, email_error: em.ok ? null : em.error, pushed, copied })
    }

    // ---------- PREVIEW (sample, nothing offered) ----------
    if (action === 'preview') {
      if (!isBoss) return json({ error: 'Only owners and managers can do this.' }, 403)
      const staffId = String(b.staff_id || '')
      if (!UUID.test(staffId)) return json({ error: 'Missing person.' }, 400)
      const { data: person } = await admin.from('staff').select('id, name').eq('id', staffId).maybeSingle()
      if (!person) return json({ error: 'Person not found.' }, 404)
      let sh: any = null
      if (b.shift_id) {
        if (!UUID.test(String(b.shift_id))) return json({ error: 'Missing shift.' }, 400)
        const { data } = await admin.from('assigned_shifts').select('*').eq('id', String(b.shift_id)).maybeSingle()
        sh = data
      } else if (/^\d{4}-\d{2}-\d{2}$/.test(String(b.shift_date || '')) && /^\d{1,2}:\d{2}/.test(String(b.start || '')) && /^\d{1,2}:\d{2}/.test(String(b.end || ''))) {
        sh = { id: null, shift_date: String(b.shift_date), custom_start_time: String(b.start), custom_end_time: String(b.end), notes: String(b.notes || '').trim() || null, is_standby: b.standby === true }
      }
      if (!sh) return json({ error: 'Missing shift date and times.' }, 400)
      const message = String(b.message || '').trim().slice(0, 1000)
      const mine = await theirShifts(admin, staffId, sh)
      const { data: theirs } = await admin.from('assigned_shifts').select('id, custom_start_time, custom_end_time').eq('staff_id', staffId).eq('shift_date', sh.shift_date).neq('status', 'open')
      const clash = (theirs || []).find((x: any) => x.id !== sh.id && mins(x.custom_start_time) < mins(sh.custom_end_time) && mins(sh.custom_start_time) < mins(x.custom_end_time))
      const html = offerEmail(person.name, sh, message, '00000000-0000-0000-0000-000000000000', false, mine)
      let emailed: any = null
      if (b.email_owner_id) {
        // samples only ever go to an owner, never to the staff member
        const owner = (owners || []).find((o: any) => o.id === String(b.email_owner_id))
        if (!owner || !owner.email) return json({ error: 'Samples can only be emailed to an owner.' }, 400)
        emailed = await sendEmail(owner.email, `SAMPLE (not sent to ${first(person.name)}): Would you like a shift? ${shortWhen(sh)}`, html)
      }
      return json({ ok: true, version: BUILD_VERSION, their_shifts: mine, clash: clash ? `${fmtTime(clash.custom_start_time)}–${fmtTime(clash.custom_end_time)}` : null, emailed, html })
    }

    // ---------- WITHDRAW ----------
    if (action === 'withdraw') {
      if (!isBoss) return json({ error: 'Only owners and managers can do this.' }, 403)
      const shiftId = String(b.shift_id || '')
      if (!UUID.test(shiftId)) return json({ error: 'Missing shift.' }, 400)
      const { data: sh } = await admin.from('assigned_shifts').select('*').eq('id', shiftId).maybeSingle()
      if (!sh) return json({ error: 'That shift no longer exists.' }, 404)
      if (sh.status !== 'offered') return json({ error: 'That shift isn’t waiting on an offer any more.' }, 409)
      const { data: prev } = await admin.from('shift_offers').select('id, staff_id, status').eq('shift_id', shiftId).neq('status', 'withdrawn')
      // a "no" is kept (Roster shows it); only asks still waiting or with a question are taken back
      const takeBack = (prev || []).filter((o: any) => o.status === 'waiting' || o.status === 'query')
      if (takeBack.length) await admin.from('shift_offers').update({ status: 'withdrawn' }).in('id', takeBack.map((o: any) => o.id))
      const { error } = await admin.from('assigned_shifts').update({ status: 'open', offered_to: null }).eq('id', shiftId).eq('status', 'offered')
      if (error) return json({ error: error.message }, 500)
      for (const o of prev || []) if (o.status === 'waiting' || o.status === 'query') await pushTo(admin, [o.staff_id], '📅 Shift offer taken back', `${shortWhen(sh)} is no longer offered to you.`)
      return json({ ok: true, now: 'open' })
    }

    // ---------- LOOK / ANSWER: find the offer ----------
    if (action === 'look' || action === 'answer') {
      let offer: any = null
      if (b.token) {
        if (!UUID.test(String(b.token))) return json({ error: 'This link isn’t valid.' }, 404)
        const { data } = await admin.from('shift_offers').select('*').eq('token', String(b.token)).maybeSingle()
        offer = data
      } else if (b.offer_id && me) {
        if (!UUID.test(String(b.offer_id))) return json({ error: 'Not found.' }, 404)
        const { data } = await admin.from('shift_offers').select('*').eq('id', String(b.offer_id)).eq('staff_id', me.id).maybeSingle()
        offer = data
      }
      if (!offer) return json({ error: 'This link isn’t valid.' }, 404)
      const { data: sh } = await admin.from('assigned_shifts').select('*').eq('id', offer.shift_id).maybeSingle()
      const { data: person } = await admin.from('staff').select('id, name').eq('id', offer.staff_id).maybeSingle()
      // still live = this is the current ask and the shift is still waiting on this person
      const live = !!sh && offer.status !== 'withdrawn' && sh.status === 'offered' && sh.offered_to === offer.staff_id && !sh.staff_id
      const theirsNow = !!sh && sh.staff_id === offer.staff_id
      const past = !!sh && sh.shift_date < nzToday()
      const view = {
        first_name: first(person?.name || ''),
        when: sh ? when(sh) : null,
        notes: sh?.notes || null,
        standby: !!sh?.is_standby,
        message: offer.message || null,
        status: offer.status,
        query_text: offer.query_text || null,
        state: !sh ? 'gone' : theirsNow ? 'yours' : past ? 'past' : live ? 'live' : 'gone',
        their_shifts: [] as string[],
      }
      if (view.state === 'live') view.their_shifts = await theirShifts(admin, offer.staff_id, sh)
      if (action === 'look') return json({ ok: true, offer: view })

      const answer = String(b.answer || '')
      const text = String(b.text || '').trim().slice(0, 1000)
      if (!['yes', 'no', 'query'].includes(answer)) return json({ error: 'Please choose Yes, No or Question.' }, 400)
      if (view.state === 'yours') return json({ ok: true, already: true, offer: view })
      if (view.state !== 'live') return json({ error: view.state === 'past' ? 'That shift has already happened.' : 'This shift isn’t offered to you any more. Please talk to Keren or Joolz.', offer: view }, 409)
      if (answer === 'query' && !text) return json({ error: 'Please type your question.' }, 400)
      const nowIso = new Date().toISOString()
      const name = person?.name || 'Staff'
      // the same answer again (e.g. pressed twice): nothing new to tell the owners
      if (answer !== 'yes' && offer.status === answer && String(offer.query_text || '') === text) {
        return json({ ok: true, already: true, offer: view })
      }

      if (answer === 'yes') {
        const { data: theirs } = await admin.from('assigned_shifts').select('id, custom_start_time, custom_end_time').eq('staff_id', offer.staff_id).eq('shift_date', sh.shift_date).neq('status', 'open').neq('id', sh.id)
        const clash = (theirs || []).find((x: any) => mins(x.custom_start_time) < mins(sh.custom_end_time) && mins(sh.custom_start_time) < mins(x.custom_end_time))
        if (clash) return json({ error: `You already have a shift ${fmtTime(clash.custom_start_time)}–${fmtTime(clash.custom_end_time)} that day, which overlaps this one. Please talk to Keren or Joolz.` }, 409)
        const { data: upd, error } = await admin.from('assigned_shifts').update({ staff_id: offer.staff_id, status: 'assigned', assigned_at: nowIso, offered_to: null })
          .eq('id', sh.id).eq('status', 'offered').eq('offered_to', offer.staff_id).is('staff_id', null).select('id')
        if (error) return json({ error: error.message }, 500)
        if (!upd || !upd.length) return json({ error: 'This shift isn’t offered to you any more. Please talk to Keren or Joolz.' }, 409)
      }
      await admin.from('shift_offers').update({ status: answer, query_text: answer === 'yes' ? null : (text || null), responded_at: nowIso }).eq('id', offer.id)

      // tell the owners straight away
      const head = answer === 'yes' ? `✅ ${first(name)} said YES` : answer === 'no' ? `❌ ${first(name)} said NO` : `❓ ${first(name)} has a question`
      const pushBody = `${shortWhen(sh)}${answer === 'yes' ? ' is now their shift.' : text ? ': ' + text : '.'}`
      if (!quiet) await pushTo(admin, ownerIds, head + ' to a shift', pushBody)
      const what = answer === 'yes' ? `<p>It's now their shift (it shows on the Roster).</p>`
        : answer === 'no' ? `<p>${text ? `Their reason: <strong>${esc(text)}</strong></p><p>` : ''}The shift is still held, not open. In the Staff Portal Roster you can offer it to someone else, post it as an open shift, or delete it.</p>`
        : `<p>Their question: <strong>${esc(text)}</strong></p><p>In the Staff Portal Roster, tap the shift and use <em>Ask again with a note</em> to answer them (they get the Yes / No buttons again), or talk to them directly.</p>`
      for (const o of quiet ? [] : owners || []) {
        if (!o.email) continue
        await sendEmail(o.email, `${head.replace(/^\S+\s/, '')} to the shift on ${shortWhen(sh)}`,
          `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;color:#111827"><p>Hi ${esc(first(o.name))},</p><p><strong>${esc(name)}</strong> answered <strong>${answer === 'query' ? 'QUERY' : answer.toUpperCase()}</strong> to the shift on <strong>${esc(when(sh))}</strong>.</p>${what}<p><a href="${SITE}staff_portal.html" style="color:#07b4c5">Open the Staff Portal</a></p></div>`)
      }
      const { data: fresh } = await admin.from('shift_offers').select('status, query_text').eq('id', offer.id).single()
      return json({ ok: true, offer: { ...view, status: fresh?.status, query_text: fresh?.query_text, state: answer === 'yes' ? 'yours' : 'live' } })
    }

    return json({ error: 'unknown action' }, 400)
  } catch (e) {
    console.error('shift-offer error:', (e as Error).message)
    return json({ error: (e as Error).message }, 500)
  }
})
