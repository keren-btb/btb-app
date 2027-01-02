import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import webpush from 'npm:web-push@3.6.7'

// v38 (2027-01-02): an admin login that needs its 6-number sign-in code is refused until it has given it (two_step_ok).
// v37 (2026-12-30): Keren: "Can you make the app able to send photos". 'send_enquiry_template_email' takes photos
// (up to 8 JPEGs as base64, made smaller on the device). They go as attachments, and are kept in the private
// 'email-photos' bucket under the message's own id, with their paths on client_interactions.photo_paths. Who may send
// is unchanged, and an email with no photos does exactly what it did before.
// v36 (2026-12-28): Keren: "it hasn't sent as she typed her email address with a space in it". Every email sent from here has
// the spaces taken out of its address first, an address that can't work is refused with the reason in plain words, and
// the email service's own errors are put in plain words. New staff logins get the same clean address.
// v35 (2026-12-26): code lock on past customers — 'confirmation_email' won't show or send a past customer's
// confirmation (their name and email are in it) to a login that can't see that customer just now.
// v34 (2026-12-21): Keren's rule for receipt and voucher emails: "only owners, admin & managers can send email
// from their own device, with ability to add own wording. Others can send from front desk POS with a pin with no
// personal wording." Admin, manager and owner logins: unchanged. Any other login: only the front desk login
// (front_desk ticked) can send them, and only with a staff member's PIN (pinStaffId + pin, checked by
// check_staff_pin). A voucher email from them is built here from the voucher itself with the standard message
// (their wording and cc are ignored). Every receipt and voucher email (anyone) is written to the Activity log with
// who sent it: the PIN's person, or the login's own name.
// v33 (2026-12-20): Keren's Option A — Own-games (casual GM) logins can no longer preview/send booking
// confirmation emails ('confirmation_email') or send free-form emails ('send_enquiry_template_email').
// Front desk, managers and owners still can. Receipts and voucher emails unchanged.
// v32 (2026-12-07): send_voucher_email now also logs to the linked client's Emails/Calls/Notes
// timeline (client_interactions), the same way enquiry template emails already do — voucher
// emails weren't doing this before, so a sent voucher never showed up on the client's profile.
// v31 (2026-12-07): 'get_voucher_design_url' hands back a short-lived signed URL so staff can
// view the design image already uploaded for a voucher (the storage bucket is private, so the
// browser can't reach it directly).
// v30 (2026-12-07): send_voucher_email now accepts an optional cc — a second email address
// (e.g. staff's own, for a copy) CC'd on the same send alongside the customer.
// v29 (2026-12-07): voucher design images — 'upload_voucher_design' uploads a staff-provided
// design image to the private 'voucher-designs' storage bucket and links it to that voucher;
// send_voucher_email now accepts an optional designPath and attaches that file to the email.
// v28 (2026-11-23): 'confirmation_email' action — staff preview / send a booking's confirmation email from BtB App.
// v27 (2026-11-23): security — every action now needs a staff login (a user_roles row), not just any
// signed-in account; the client-email push is internal-only; email "from" addresses are locked to
// @mail.btbescaperooms.co.nz; create_staff_login checks the role is a real one.

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS, 'Content-Type': 'application/json' },
  })
}

// Spaces in email addresses (28 Dec 2026). The same rules as btb_email_check.js and the database's clean_email. Change all of them together.
// cleanEmail takes out hidden characters, and a space only where it can't change whose address it is. It never guesses:
// a space in the part before the @ stays, because it may be a name typed in front of the address.
const HIDDEN_CHARS = /[\u0000-\u0008\u000E-\u001F\u007F-\u0084\u0086-\u009F\u00AD\u034F\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFE00-\uFE0F\uFEFF]/g
function cleanEmail(v: unknown): string {
  const s = String(v ?? '').replace(HIDDEN_CHARS, '').replace(/[\s\u0085]+/g, ' ').trim()
  if (!s.includes(' ')) return s
  const p = s.split('@'); if (p.length !== 2) return s
  const before = p[0].trim(); if (before.includes(' ')) return s
  let after = ''
  for (const bit of p[1].trim().split(' ')) {
    if (!/[^.]\.[^.]/.test(after) || bit[0] === '.' || (after.endsWith('.') && /^[a-z]{2}$/i.test(bit))) after += bit; else return s
  }
  const out = `${before}@${after}`
  return emailProblem(out) ? s : out
}
function emailProblem(v: string): string {
  if (!v) return 'There is no email address.'
  if (/[\s\u0085]/.test(v)) return 'There is a space in it.'
  const p = v.split('@')
  if (p.length < 2) return 'There is no @ in it.'
  if (p.length > 2) return 'There is more than one @ in it.'
  if (!p[0]) return 'There is nothing before the @.'
  if (!p[1]) return 'There is nothing after the @.'
  if (/[^A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]/.test(p[0]) || /[^A-Za-z0-9.-]/.test(p[1])) return "It has a character that can't be in an email address."
  if (/^\.|\.$|\.\./.test(p[0]) || /^\.|\.$|\.\./.test(p[1])) return 'It has a dot in the wrong place.'
  if (!/\.[A-Za-z][A-Za-z0-9-]*[A-Za-z0-9]$/.test(p[1])) return "The end isn't finished. It should finish with something like .com or .co.nz."
  if (/(^|\.)-|-(\.|$)/.test(p[1])) return 'It has a dash in the wrong place.'
  return ''
}
const wrongAddress = (to: string, whose = 'That') => `${whose} email address looks wrong (${to || 'empty'}). ${emailProblem(to)}`
// the email service's answer, in plain words
function plainSendError(status: number, d: any): string {
  const m = String(d?.message || ''), n = String(d?.name || '')
  console.error('Resend refused:', status, n, m)
  if (/invalid `?(to|cc)`?|needs to follow the/i.test(m)) return 'The email service says the email address looks wrong.'
  if (/quota/i.test(n + m)) return "Today's email limit has been reached. Please try again tomorrow, or email them from Gmail."
  if (status === 429) return 'Too many emails went at once. Wait a minute, then try again.'
  if (status >= 500 || !m) return "The email service didn't answer. Wait a minute, then try again."
  return `The email service said: ${m}`
}

// v37: photos for an email. Anything that isn't a JPEG photo of a sensible size is refused before anything is sent.
const MAX_PHOTOS = 8, MAX_PHOTO_BYTES = 5 * 1024 * 1024, MAX_ALL_PHOTOS = 12 * 1024 * 1024
function readPhotos(v: unknown): { photos: { filename: string; content: string; bytes: Uint8Array }[]; error?: string } {
  if (v == null || (Array.isArray(v) && !v.length)) return { photos: [] }
  if (!Array.isArray(v)) return { photos: [], error: "The photos couldn't be read. Take them off, add them again, then send." }
  if (v.length > MAX_PHOTOS) return { photos: [], error: `Only ${MAX_PHOTOS} photos can go in one email.` }
  const photos = []
  let all = 0
  for (let n = 0; n < v.length; n++) {
    let bytes: Uint8Array
    try {
      if (typeof v[n] !== 'string' || v[n].length > MAX_PHOTO_BYTES * 1.4) throw new Error('size')
      const bin = atob(v[n])
      bytes = new Uint8Array(bin.length)
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    } catch (_e) {
      return { photos: [], error: `Photo ${n + 1} couldn't be read or is too big. Take it off, then send again.` }
    }
    all += bytes.length
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) return { photos: [], error: `Photo ${n + 1} isn't a photo the app can send. Take it off, then send again.` }
    if (bytes.length > MAX_PHOTO_BYTES || all > MAX_ALL_PHOTOS) return { photos: [], error: 'The photos are too big to send together. Take one off, then send again.' }
    photos.push({ filename: v.length === 1 ? 'Beyond the Box photo.jpg' : `Beyond the Box photo ${n + 1}.jpg`, content: v[n], bytes })
  }
  return { photos }
}

const VALID_ROLES = ['gamemaster_own', 'gamemaster', 'manager', 'admin']
const safeFrom = (e: unknown, fallback: string) =>
  (typeof e === 'string' && /^[a-z0-9._%+-]+@mail\.btbescaperooms\.co\.nz$/i.test(e.trim())) ? e.trim() : fallback
const safeName = (n: unknown) =>
  (typeof n === 'string' && n.trim()) ? n.replace(/[<>"\r\n]/g, '').trim().slice(0, 60) : 'Beyond the Box'

// v34: the standard voucher email (same as POS's buildVoucherEmailHtml + buildDefaultVoucherMessage).
const escHtml = (x: unknown) => String(x ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>)[c])
function standardVoucherMessage(v: any): string {
  const greeting = v.purchased_by ? `Hi ${v.purchased_by}, ` : 'Hi, '
  const thanks = v.status === 'requested' ? '' : 'thanks for your payment! '
  if (v.recipient) return `${greeting}${thanks}I hope ${v.recipient} will love their Beyond the Box gift voucher. Here's the code for your reference below.`
  return `${greeting}${thanks}Here's your Beyond the Box gift voucher code below.`
}
function voucherEmailHtml(v: any, personalMessage: string): string {
  const val = `$${Number(v.value || 0).toFixed(0)} value`
  const valueLine = v.type === 'players' ? `${v.players} player${v.players !== 1 ? 's' : ''}${v.game_name ? ' — ' + v.game_name : ''} (${val})` : val
  return `<div style="font-family:Arial,sans-serif;max-width:420px;margin:0 auto">
    <h2 style="color:#07b4c5;margin-bottom:4px">Beyond the Box</h2>
    <div style="color:#4b5563;font-size:13px;margin-bottom:16px">Your gift voucher</div>
    ${personalMessage ? `<div style="font-size:14px;color:#374151;margin-bottom:16px;white-space:pre-wrap">${escHtml(personalMessage)}</div>` : ''}
    <div style="text-align:center;background:#e0f7f9;border-radius:10px;padding:16px;margin-bottom:12px">
      <div style="font-size:11px;color:#07b4c5;text-transform:uppercase;letter-spacing:.5px;font-weight:600;margin-bottom:6px">Voucher code</div>
      <div style="font-family:monospace;font-size:22px;font-weight:700;color:#07b4c5;letter-spacing:2px">${escHtml(v.code)}</div>
    </div>
    <div style="font-size:14px;color:#374151;margin-bottom:6px">${escHtml(valueLine)}</div>
    ${v.recipient ? `<div style="font-size:13px;color:#4b5563">For: ${escHtml(v.recipient)}${v.from_name ? ' · From: ' + escHtml(v.from_name) : ''}</div>` : ''}
    ${v.status === 'requested' ? `<div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:12px;margin-top:12px;font-size:13px;color:#92400e"><b>How to pay</b><br>Internet banking to <b>Keane and Matthews Partnership</b><br>Account number <b>38-9022-0859175-00</b><br>Reference: <b>${escHtml(v.code)}</b></div>` : ''}
    <div style="color:#4b5563;font-size:12px;margin-top:20px">Present this code when booking online or in person at Beyond the Box, Hastings. Thanks for supporting us!</div>
  </div>`
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceKey  = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const anonKey     = Deno.env.get('SUPABASE_ANON_KEY')!

    const authHeader = req.headers.get('Authorization')
    if (!authHeader) return json({ error: 'Unauthorized' }, 401)

    const INTERNAL_ACTIONS = new Set(['send_client_email_push'])
    const presentedToken = authHeader.replace(/^Bearer\s+/i, '')
    const isInternalCall = presentedToken === serviceKey

    const admin = createClient(supabaseUrl, serviceKey)

    let user: { id: string; email?: string } | null = null
    if (!isInternalCall) {
      const userClient = createClient(supabaseUrl, anonKey, {
        global: { headers: { Authorization: authHeader } },
      })
      const codeCheck = userClient.rpc('two_step_ok').then((r) => r) // asked at the same time, so it takes no longer
      const { data: { user: authedUser }, error: authError } = await userClient.auth.getUser()
      if (authError || !authedUser) return json({ error: 'Invalid token' }, 401)
      // v38: an admin login that hasn't given its sign-in code gets nothing here either (sql/2027-01-02_sign_in_code.sql)
      const code = await codeCheck
      if (code.error) return json({ error: 'Could not check this login. Please try again.' }, 503)
      if (code.data !== true) return json({ error: 'This login needs its 6-number sign-in code. Reload the page and type it.', code: 'btb_sign_in_code' }, 403)
      user = authedUser
    }

    const body   = await req.json()
    const action = body.action as string

    if (isInternalCall && !INTERNAL_ACTIONS.has(action)) {
      return json({ error: 'Action not permitted for internal calls' }, 403)
    }

    // v27: staff only. get_my_role still answers (with null) so the login screens can say "no access".
    let callerRole: string | null = null
    let callerName = ''
    let callerTabs: string[] = []
    if (!isInternalCall) {
      const { data: roleRow } = await admin.from('user_roles').select('role, name, allowed_tabs').eq('id', user!.id).maybeSingle()
      callerRole = roleRow?.role ?? null
      callerName = roleRow?.name ?? (user!.email || '')
      try { const t = roleRow?.allowed_tabs; callerTabs = Array.isArray(t) ? t : JSON.parse(t || '[]') } catch (_e) { callerTabs = [] }
      if (!callerRole && action !== 'get_my_role') return json({ error: 'Staff login required' }, 403)
      if (INTERNAL_ACTIONS.has(action)) return json({ error: 'Internal only' }, 403)
    }

    // v33: casual (Own-games) logins can't see customers' confirmation emails or send free-form emails
    if (callerRole === 'gamemaster_own' && (action === 'confirmation_email' || action === 'send_enquiry_template_email')) {
      return json({ error: "Your login can't send this email. Please ask Keren or Joolz." }, 403)
    }

    // v34: who may send receipt and voucher emails, and who did.
    let emailSender = callerName
    let emailFree = true
    if (action === 'send_pos_receipt_email' || action === 'send_voucher_email') {
      emailFree = callerRole === 'admin' || callerRole === 'manager'
      if (!emailFree) {
        const { data: me } = await admin.from('staff').select('is_owner').eq('user_role_id', user!.id).maybeSingle()
        emailFree = !!me?.is_owner
      }
      if (!emailFree) {
        if (!callerTabs.includes('front_desk')) {
          return json({ error: 'Receipt and voucher emails are sent from the front desk POS with your staff PIN. Please ask Keren or Joolz if you need one sent.' }, 403)
        }
        const pinStaffId = String(body.pinStaffId || '')
        if (!/^[0-9a-f-]{36}$/i.test(pinStaffId) || !body.pin) return json({ error: 'Type your staff PIN to send this email.' }, 403)
        const userClient = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } })
        const { data: chk, error: chkErr } = await userClient.rpc('check_staff_pin', { p_staff_id: pinStaffId, p_pin: String(body.pin) })
        if (chkErr) return json({ error: 'Could not check the PIN: ' + chkErr.message }, 500)
        if (!chk || chk.ok !== true) return json({ error: (chk && chk.msg) || 'Wrong PIN.' }, 403)
        emailSender = chk.name || 'Staff member'
      }
    }
    async function logEmail(kind: string, to: string, rowId: string | null, extra: Record<string, unknown> = {}) {
      try {
        let staffId: string | null = null
        if (!emailFree && body.pinStaffId) staffId = String(body.pinStaffId)
        else { const { data: st } = await admin.from('staff').select('id').eq('user_role_id', user!.id).maybeSingle(); staffId = st?.id ?? null }
        await admin.from('activity_log').insert({
          user_id: user!.id, staff_id: staffId, who: emailFree ? emailSender : `${emailSender} (at ${callerName})`, via: 'login',
          table_name: kind === 'voucher' ? 'vouchers' : 'emails', row_id: rowId, action: 'emailed',
          row_data: { email: kind === 'voucher' ? 'Gift voucher email' : 'Receipt email', to, sent_by: emailSender, login: callerName, ...extra },
        })
      } catch (_e) { /* logging never blocks the email */ }
    }

    if (action === 'get_my_role') {
      const { data, error } = await admin.from('user_roles').select('*').eq('id', user!.id).maybeSingle()
      if (error) return json({ error: error.message }, 500)
      return json(data)
    }

    // v28: BtB App > ⋯ > Confirmation email — preview it, or send it (also re-sends / sends when "don't send" was ticked).
    if (action === 'confirmation_email') {
      const bookingId = String(body.bookingId || '')
      if (!/^[0-9a-f-]{36}$/i.test(bookingId)) return json({ error: 'Missing booking' }, 400)
      // v35: a booking over 30 days old whose customer this login can't see = a locked past customer
      const asCaller = createClient(supabaseUrl, anonKey, { global: { headers: { Authorization: authHeader } } })
      const { data: seen, error: seenErr } = await asCaller.from('game_bookings').select('client_id, booking_date, clients(id)').eq('id', bookingId).maybeSingle()
      if (seenErr) return json({ error: 'Could not check this booking: ' + seenErr.message }, 500)
      const old = seen?.booking_date && seen.booking_date < new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10)
      if (!seen || (old && seen.client_id && !seen.clients)) {
        return json({ error: 'This is a past customer, so their details are locked. Keren or Joolz can unlock past customers on the Clients page.' }, 403)
      }
      const r = await fetch(`${supabaseUrl}/functions/v1/btb-booking-confirmation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${serviceKey}` },
        body: JSON.stringify(body.send === true ? { booking_id: bookingId, force: true } : { booking_id: bookingId, preview: true }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok || d.ok === false) return json({ error: d.error || `Confirmation email error ${r.status}` }, 502)
      return json(d)
    }

    if (action === 'list_enquiry_templates') {
      const { data, error } = await admin.from('enquiry_templates').select('*').eq('active', true).order('sort_order')
      if (error) return json({ error: error.message }, 500)
      return json(data)
    }

    if (action === 'send_enquiry_template_email') {
      const { subject, htmlBody, plainBody, fromEmail, fromName, enquiryId, templateName, clientId, staffId } = body
      const to = cleanEmail(body.to) // v36
      const resendKey = Deno.env.get('RESEND_API_KEY')
      if (!resendKey) return json({ error: 'RESEND_API_KEY not configured yet' }, 500)
      if (!to || !subject || !htmlBody) return json({ error: 'Missing to/subject/body' }, 400)
      if (emailProblem(to)) return json({ error: wrongAddress(to) }, 400)
      const from = safeFrom(fromEmail, 'enquiries@mail.btbescaperooms.co.nz')

      // v37: the photos are saved first, so an email never goes with photos nobody can look up afterwards.
      const { photos, error: photoError } = readPhotos(body.photos)
      if (photoError) return json({ error: photoError }, 400)
      const messageId = crypto.randomUUID()
      const photoPaths: string[] = []
      const dropPhotos = async () => { // only the ones this email just saved, when it didn't go or couldn't be logged
        if (photoPaths.length) await admin.storage.from('email-photos').remove(photoPaths).catch(() => {})
      }
      if (clientId) {
        for (let n = 0; n < photos.length; n++) {
          const path = `${messageId}/${n + 1}.jpg`
          const { error: upErr } = await admin.storage.from('email-photos').upload(path, photos[n].bytes, { contentType: 'image/jpeg', upsert: false })
          if (upErr) {
            console.error('email-photos upload failed:', upErr.message)
            await dropPhotos()
            return json({ error: "The photos couldn't be saved, so nothing was sent. Wait a minute, then try again." }, 502)
          }
          photoPaths.push(path)
        }
      }

      let sendRes: Response
      try {
        sendRes = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            from: `${safeName(fromName)} <${from}>`,
            to: [to], subject, html: htmlBody,
            ...(photos.length ? { attachments: photos.map((p) => ({ filename: p.filename, content: p.content })) } : {}),
          }),
        })
      } catch (e) {
        await dropPhotos()
        throw e
      }
      const sendData = await sendRes.json().catch(() => ({}))
      if (!sendRes.ok) {
        await dropPhotos()
        return json({ error: plainSendError(sendRes.status, sendData) }, 502)
      }

      if (enquiryId) {
        try {
          const { data: row } = await admin.from('game_bookings').select('staff_notes').eq('id', enquiryId).maybeSingle()
          const notes = row?.staff_notes ? JSON.parse(row.staff_notes) : []
          notes.push({ text: `Emailed: ${templateName || subject}`, by: user!.email, at: new Date().toISOString() })
          await admin.from('game_bookings').update({ staff_notes: JSON.stringify(notes) }).eq('id', enquiryId)
        } catch (_e) { /* logging is best-effort */ }
      }

      let interactionLogError: string | null = null
      if (clientId) {
        const { error: logErr } = await admin.from('client_interactions').insert({
          client_id: clientId,
          staff_id: staffId || null,
          type: 'email',
          direction: 'outbound',
          subject: subject,
          content: (plainBody && String(plainBody).trim()) || subject,
          from_email: from,
          to_do: true,
          to_do_done: false,
          ...(photoPaths.length ? { id: messageId, photo_paths: photoPaths } : {}),
        })
        if (logErr) {
          await dropPhotos()
          interactionLogError = logErr.message
          console.error('client_interactions insert failed:', JSON.stringify(logErr))
        }
      } else {
        interactionLogError = 'No clientId was sent from the app'
        console.error('send_enquiry_template_email called with no clientId')
      }

      return json({ ok: true, id: sendData?.id, interactionLogError })
    }

    if (action === 'send_pos_receipt_email') {
      const { subject, htmlBody, fromEmail, fromName } = body
      const to = cleanEmail(body.to) // v36
      const resendKey = Deno.env.get('RESEND_API_KEY')
      if (!resendKey) return json({ error: 'RESEND_API_KEY not configured yet' }, 500)
      if (!to || !subject || !htmlBody) return json({ error: 'Missing to/subject/body' }, 400)
      if (emailProblem(to)) return json({ error: wrongAddress(to) }, 400)

      const sendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: `${safeName(fromName)} <${safeFrom(fromEmail, 'receipts@mail.btbescaperooms.co.nz')}>`,
          to: [to], subject, html: htmlBody,
        }),
      })
      const sendData = await sendRes.json().catch(() => ({}))
      if (!sendRes.ok) return json({ error: plainSendError(sendRes.status, sendData) }, 502)

      await logEmail('receipt', String(to), null, { subject })
      return json({ ok: true, id: sendData?.id, sentBy: emailSender })
    }

    if (action === 'send_voucher_email') {
      let { to, subject, htmlBody, fromEmail, fromName, voucherId, staffId, designPath, cc, clientId, plainBody } = body
      to = cleanEmail(to); cc = cleanEmail(cc) || null // v36
      const resendKey = Deno.env.get('RESEND_API_KEY')
      if (!resendKey) return json({ error: 'RESEND_API_KEY not configured yet' }, 500)
      // v34: not an owner/admin/manager: the email is built here from the voucher, with the standard message.
      if (!emailFree) {
        if (!voucherId) return json({ error: 'Missing voucher' }, 400)
        const { data: v, error: vErr } = await admin.from('vouchers').select('*').eq('id', voucherId).maybeSingle()
        if (vErr || !v) return json({ error: 'Voucher not found' }, 404)
        plainBody = standardVoucherMessage(v)
        htmlBody = voucherEmailHtml(v, plainBody)
        subject = 'Your Beyond the Box gift voucher'
        cc = null; fromEmail = null; fromName = null
        designPath = designPath ? (v.design_image_path || null) : null
        clientId = v.client_id || null
        staffId = body.pinStaffId || null
      }
      if (!to || !subject || !htmlBody) return json({ error: 'Missing to/subject/body' }, 400)
      if (emailProblem(to)) return json({ error: wrongAddress(to) }, 400)
      if (cc && emailProblem(cc)) return json({ error: wrongAddress(cc, 'The CC') }, 400)

      // v29: optional designPath — a file in the private 'voucher-designs' storage bucket —
      // gets downloaded here (service role) and attached to the email as a file.
      let attachments: { filename: string; content: string }[] | undefined
      if (designPath) {
        const { data: fileData, error: dlErr } = await admin.storage.from('voucher-designs').download(designPath)
        if (dlErr) return json({ error: 'Could not load the design image: ' + dlErr.message }, 500)
        const buf = new Uint8Array(await fileData.arrayBuffer())
        let bin = ''
        for (let i = 0; i < buf.length; i++) bin += String.fromCharCode(buf[i])
        attachments = [{ filename: String(designPath).split('/').pop() || 'voucher-design.png', content: btoa(bin) }]
      }

      const sendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: `${safeName(fromName)} <${safeFrom(fromEmail, 'vouchers@mail.btbescaperooms.co.nz')}>`,
          to: [to], subject, html: htmlBody,
          ...(attachments ? { attachments } : {}),
          ...(cc && typeof cc === 'string' ? { cc: [cc] } : {}),
        }),
      })
      const sendData = await sendRes.json().catch(() => ({}))
      if (!sendRes.ok) return json({ error: plainSendError(sendRes.status, sendData) }, 502)

      if (voucherId) {
        try {
          const { data: row } = await admin.from('vouchers').select('notes').eq('id', voucherId).maybeSingle()
          const stamp = `Emailed to ${to} on ${new Date().toISOString().slice(0,10)} by ${emailFree ? (callerName || user!.email) : emailSender + ' (front desk)'}${designPath ? ' (with design)' : ''}`
          const updates: Record<string, unknown> = { notes: row?.notes ? `${row.notes} · ${stamp}` : stamp }
          if (designPath) updates.design_sent_at = new Date().toISOString()
          await admin.from('vouchers').update(updates).eq('id', voucherId)
        } catch (_e) { /* logging is best-effort, never blocks the email send */ }
      }

      // v32: also log this send to the linked client's Emails/Calls/Notes timeline,
      // same as enquiry template emails — best-effort, never blocks the email send.
      if (clientId) {
        try {
          await admin.from('client_interactions').insert({
            client_id: clientId,
            staff_id: staffId || null,
            type: 'email',
            direction: 'outbound',
            subject: subject,
            content: (plainBody && String(plainBody).trim()) || subject,
            from_email: safeFrom(fromEmail, 'vouchers@mail.btbescaperooms.co.nz'),
            to_do: false,
            to_do_done: true,
          })
        } catch (_e) { /* logging is best-effort, never blocks the email send */ }
      }

      await logEmail('voucher', String(to), voucherId ? String(voucherId) : null, { design: !!designPath })
      return json({ ok: true, id: sendData?.id, sentBy: emailSender })
    }

    // v29: staff upload a finished voucher design image (e.g. made in Canva) and
    // link it to a specific voucher record, ready for send_voucher_email to attach.
    if (action === 'upload_voucher_design') {
      const { voucherId, filename, contentType, dataBase64 } = body
      if (!voucherId || !dataBase64) return json({ error: 'Missing voucherId or file data' }, 400)
      const ct = typeof contentType === 'string' ? contentType : ''
      const extFromType: Record<string, string> = {
        'image/png': 'png', 'image/jpeg': 'jpg', 'image/jpg': 'jpg',
        'image/webp': 'webp', 'image/gif': 'gif',
      }
      const ext = extFromType[ct] || (String(filename || '').split('.').pop() || 'png').toLowerCase()
      const path = `${voucherId}.${ext}`
      let bytes: Uint8Array
      try {
        const bin = atob(String(dataBase64))
        bytes = new Uint8Array(bin.length)
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
      } catch (_e) {
        return json({ error: 'Could not decode the uploaded file' }, 400)
      }
      const { error: upErr } = await admin.storage.from('voucher-designs').upload(path, bytes, {
        contentType: ct || 'image/png', upsert: true,
      })
      if (upErr) return json({ error: upErr.message }, 500)
      const { error: dbErr } = await admin.from('vouchers').update({ design_image_path: path }).eq('id', voucherId)
      if (dbErr) return json({ error: dbErr.message }, 500)
      return json({ ok: true, path })
    }

    // v31: staff viewing the design already uploaded against a voucher — a signed URL
    // valid for 5 minutes, since the 'voucher-designs' bucket is private.
    if (action === 'get_voucher_design_url') {
      const { voucherId } = body
      if (!voucherId) return json({ error: 'Missing voucherId' }, 400)
      const { data: row, error: rowErr } = await admin.from('vouchers').select('design_image_path').eq('id', voucherId).maybeSingle()
      if (rowErr) return json({ error: rowErr.message }, 500)
      if (!row?.design_image_path) return json({ error: 'No design has been uploaded for this voucher yet' }, 404)
      const { data: signed, error: signErr } = await admin.storage.from('voucher-designs').createSignedUrl(row.design_image_path, 300)
      if (signErr) return json({ error: signErr.message }, 500)
      return json({ ok: true, url: signed.signedUrl })
    }

    if (action === 'close_open_email_interactions') {
      const { clientId } = body
      if (!clientId) return json({ ok: true })
      const { error } = await admin
        .from('client_interactions')
        .update({ to_do_done: true })
        .eq('client_id', clientId)
        .eq('type', 'email')
        .eq('to_do', true)
        .eq('to_do_done', false)
      if (error) return json({ error: error.message }, 500)
      return json({ ok: true })
    }

    if (action === 'list_open_email_interactions') {
      const { data, error } = await admin
        .from('client_interactions')
        .select('client_id, created_at')
        .eq('type', 'email')
        .eq('to_do', true)
        .eq('to_do_done', false)
        .order('created_at', { ascending: false })
      if (error) return json({ error: error.message }, 500)
      return json(data)
    }

    if (action === 'send_help_push') {
      const { room } = body
      const vapidPublic  = Deno.env.get('VAPID_PUBLIC_KEY')
      const vapidPrivate = Deno.env.get('VAPID_PRIVATE_KEY')
      if (!vapidPublic || !vapidPrivate) return json({ error: 'VAPID keys not configured yet' }, 500)

      webpush.setVapidDetails('mailto:info@btbescaperooms.co.nz', vapidPublic, vapidPrivate)

      const { data: subs, error: subErr } = await admin.from('push_subscriptions').select('*').eq('notify_help_alerts', true)
      if (subErr) return json({ error: subErr.message }, 500)
      if (!subs || subs.length === 0) return json({ ok: true, sent: 0, failed: 0, note: 'No subscribed devices' })

      const payload = JSON.stringify({
        title: '🚨 Help needed',
        body: room ? `Help requested — ${String(room).slice(0, 80)}` : 'A help alert was raised',
        url: 'staff_portal.html',
        tag: 'btb-help-alert',
      })

      const results = await Promise.allSettled(
        subs.map((s: any) =>
          webpush.sendNotification(
            { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
            payload
          )
        )
      )

      const deadEndpoints: string[] = []
      results.forEach((r, i) => {
        if (r.status === 'rejected') {
          const statusCode = (r.reason as any)?.statusCode
          if (statusCode === 404 || statusCode === 410) deadEndpoints.push(subs[i].endpoint)
        }
      })
      if (deadEndpoints.length) {
        await admin.from('push_subscriptions').delete().in('endpoint', deadEndpoints)
      }

      return json({
        ok: true,
        sent: results.filter(r => r.status === 'fulfilled').length,
        failed: results.filter(r => r.status === 'rejected').length,
      })
    }

    if (action === 'send_client_email_push') {
      const { kind, clientName, subject: emailSubject } = body
      if (kind !== 'reply' && kind !== 'general') {
        return json({ error: 'kind must be "reply" or "general"' }, 400)
      }

      const vapidPublic  = Deno.env.get('VAPID_PUBLIC_KEY')
      const vapidPrivate = Deno.env.get('VAPID_PRIVATE_KEY')
      if (!vapidPublic || !vapidPrivate) {
        console.error('send_client_email_push: VAPID keys not configured')
        return json({ error: 'VAPID keys not configured yet' }, 500)
      }

      webpush.setVapidDetails('mailto:info@btbescaperooms.co.nz', vapidPublic, vapidPrivate)

      const prefCol = kind === 'reply' ? 'notify_client_reply' : 'notify_client_general'
      const { data: subs, error: subErr } = await admin.from('push_subscriptions').select('*').eq(prefCol, true)
      if (subErr) {
        console.error('send_client_email_push: query failed:', JSON.stringify(subErr))
        return json({ error: subErr.message }, 500)
      }
      if (!subs || subs.length === 0) return json({ ok: true, sent: 0, failed: 0, note: 'No devices opted in' })

      const title = kind === 'reply' ? '✉️ Client replied' : '📩 New client email'
      const who = clientName || 'A client'
      const payload = JSON.stringify({
        title,
        body: emailSubject ? `${who} — ${emailSubject}` : `${who} sent an email`,
        url: 'clients_mobile.html',
        tag: 'btb-client-email',
      })

      const results = await Promise.allSettled(
        subs.map((s: any) =>
          webpush.sendNotification(
            { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
            payload
          )
        )
      )

      results.forEach((r, i) => {
        if (r.status === 'rejected') {
          const reason: any = r.reason
          console.error(`send_client_email_push: FAILED device ${subs[i].id} — statusCode=${reason?.statusCode}`)
        }
      })

      const deadEndpoints: string[] = []
      results.forEach((r, i) => {
        if (r.status === 'rejected') {
          const statusCode = (r.reason as any)?.statusCode
          if (statusCode === 404 || statusCode === 410) deadEndpoints.push(subs[i].endpoint)
        }
      })
      if (deadEndpoints.length) {
        await admin.from('push_subscriptions').delete().in('endpoint', deadEndpoints)
      }

      return json({
        ok: true,
        sent: results.filter(r => r.status === 'fulfilled').length,
        failed: results.filter(r => r.status === 'rejected').length,
      })
    }

    if (callerRole !== 'admin') return json({ error: 'Admin only' }, 403)

    if (action === 'list_roles') {
      const { data, error } = await admin.from('user_roles').select('*')
      if (error) return json({ error: error.message }, 500)
      const ROLE_RANK: Record<string, number> = { admin: 0, manager: 1, gamemaster: 2, gamemaster_own: 3 }
      const sorted = (data || []).sort((a, b) => {
        const ra = ROLE_RANK[a.role] ?? 99
        const rb = ROLE_RANK[b.role] ?? 99
        if (ra !== rb) return ra - rb
        return (a.name || '').localeCompare(b.name || '')
      })
      return json(sorted)
    }

    if (action === 'create_staff_login') {
      const { password, name, role, allowed_tabs } = body
      const email = cleanEmail(body.email) // v36
      if (!VALID_ROLES.includes(role)) return json({ error: `Invalid role: ${role}` }, 400)
      const { data: authData, error: authErr } = await admin.auth.admin.createUser({ email, password, email_confirm: true })
      if (authErr) return json({ error: authErr.message }, 400)
      const { error: roleErr } = await admin.from('user_roles').insert({ id: authData.user.id, name, email, role, allowed_tabs })
      if (roleErr) {
        // don't leave a login behind that has no role
        await admin.auth.admin.deleteUser(authData.user.id).catch(() => {})
        return json({ error: roleErr.message }, 500)
      }
      return json({ id: authData.user.id })
    }

    if (action === 'update_tab_access') {
      const { userId, allowed_tabs } = body
      const { error } = await admin.from('user_roles').update({ allowed_tabs }).eq('id', userId)
      if (error) return json({ error: error.message }, 500)
      return json({ ok: true })
    }

    if (action === 'update_staff_role') {
      const { userId, role } = body
      if (!VALID_ROLES.includes(role)) return json({ error: `Invalid role: ${role}` }, 400)
      const { error } = await admin.from('user_roles').update({ role }).eq('id', userId)
      if (error) return json({ error: error.message }, 500)
      return json({ ok: true })
    }

    if (action === 'save_enquiry_template') {
      const { id, name, subject, from_email, from_name, body: tplBody, active, sort_order } = body
      const row = { name, subject, from_email: safeFrom(from_email, 'enquiries@mail.btbescaperooms.co.nz'), from_name, body: tplBody, active, sort_order, updated_at: new Date().toISOString() }
      if (id) {
        const { error } = await admin.from('enquiry_templates').update(row).eq('id', id)
        if (error) return json({ error: error.message }, 500)
        return json({ ok: true, id })
      } else {
        const { data, error } = await admin.from('enquiry_templates').insert(row).select('id').maybeSingle()
        if (error) return json({ error: error.message }, 500)
        return json({ ok: true, id: data?.id })
      }
    }

    if (action === 'delete_enquiry_template') {
      const { id } = body
      const { error } = await admin.from('enquiry_templates').delete().eq('id', id)
      if (error) return json({ error: error.message }, 500)
      return json({ ok: true })
    }

    return json({ error: 'Unknown action' }, 400)

  } catch (e) {
    return json({ error: (e as Error).message }, 500)
  }
})
