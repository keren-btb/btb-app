// customer-alert
// BUILD VERSION: v1.1.0 — 2026-12-07
// v1.1.0: Keren's rules — EMAIL + phone notification: group requests 👥, enquiries/contact form 💬, gift voucher
//   requests 🎁, invoice requests 🧾, notes with a booking 📝. PHONE NOTIFICATION ONLY: waitlist 🔔, game wishlist 🎲,
//   customers' email replies. Every notification also carries the number of customer messages waiting, which the
//   phone shows on the app icon.
// Tells the owners (Keren & Joolz) straight away when a customer sends something in from the website:
// group booking requests, enquiries, contact-form messages, waitlist, gift voucher requests, game wishlist,
// invoice requests, and customers' email replies to emails sent from the app (those only land in the app,
// they aren't forwarded anywhere). Before this, these only made a quiet to-do on the client and nobody was told
// (a group request for Fri 11 Dec sat unseen for 5 days).
//
// Called by the database trigger on client_interactions (after insert) with the service role key:
//   { interaction_id }
// Only inbound items that were NOT typed in by a logged-in staff member reach here (the trigger checks).
// Skipped: '⏰' time-for-today requests (today-request already alerts for those).
// Sends: a phone notification (owners' devices) + an email to each active owner with the full message
// and a link that opens the client in BtB App.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import webpush from 'npm:web-push@3.6.7'

const BUILD_VERSION = 'v1.1.0'
const FROM = 'Beyond the Box <enquiries@mail.btbescaperooms.co.nz>'
const APP_BASE = 'https://www.btbescaperooms.co.nz/test/'
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' }
const json = (d: unknown, s = 200) => new Response(JSON.stringify(d), { status: s, headers: { ...CORS, 'Content-Type': 'application/json' } })
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))

async function sendEmail(to: string, subject: string, html: string, replyTo?: string) {
  const key = Deno.env.get('RESEND_API_KEY')
  if (!key || !to) return { ok: false, error: 'no key or address' }
  const body: any = { from: FROM, to: [to], subject, html }
  if (replyTo) body.reply_to = replyTo
  const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const d = await r.json().catch(() => ({}))
  return r.ok ? { ok: true } : { ok: false, error: d?.message || 'Resend error' }
}
async function pushTo(admin: any, staffIds: string[], title: string, body: string, url: string, badge?: number) {
  const ids = [...new Set(staffIds)]
  const pub = Deno.env.get('VAPID_PUBLIC_KEY'), priv = Deno.env.get('VAPID_PRIVATE_KEY')
  if (!ids.length || !pub || !priv) return 0
  webpush.setVapidDetails('mailto:info@btbescaperooms.co.nz', pub, priv)
  const { data: subs } = await admin.from('push_subscriptions').select('*').in('staff_id', ids)
  if (!subs || !subs.length) return 0
  const payload = JSON.stringify({ title: title.slice(0, 80), body: body.slice(0, 200), url, tag: 'btb-customer-' + Date.now(), badge })
  const res = await Promise.allSettled(subs.map((s: any) => webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload)))
  const dead: string[] = []
  res.forEach((r, i) => { if (r.status === 'rejected') { const c = (r.reason as any)?.statusCode; if (c === 404 || c === 410) dead.push(subs[i].endpoint) } })
  if (dead.length) await admin.from('push_subscriptions').delete().in('endpoint', dead)
  return res.filter((r) => r.status === 'fulfilled').length
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  try {
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    if ((req.headers.get('Authorization') || '') !== `Bearer ${serviceKey}`) return json({ error: 'Unauthorized' }, 401)
    const admin = createClient(Deno.env.get('SUPABASE_URL')!, serviceKey)
    const body = await req.json().catch(() => ({}))
    const id = String(body.interaction_id || '')
    const { data: i } = await admin.from('client_interactions')
      .select('id, client_id, type, direction, subject, content, created_at, clients(first_name, last_name, email, phone)')
      .eq('id', id).maybeSingle()
    if (!i || i.direction !== 'inbound') return json({ ok: true, skipped: 'not a customer message' })
    const isEmail = i.type === 'email'
    const text = String(i.content || '').trim()
    if (!text || text.startsWith('⏰')) return json({ ok: true, skipped: 'time request (already alerted) or empty' })

    const c: any = i.clients || {}
    const who = [c.first_name, c.last_name].filter(Boolean).join(' ') || 'A customer'
    const headline = (isEmail ? '✉️ Email: ' + (i.subject || '(no subject)') : text.split('\n')[0].replace(/^New enquiry:\s*/, '')).slice(0, 120)
    const page = i.client_id ? `clients.html?client=${encodeURIComponent(i.client_id)}` : 'clients.html'
    const link = APP_BASE + page

    // Which ones also get an email (the rest are a phone notification only)
    const wantsEmail = !isEmail && (/^(👥|💬|🎁|🧾|📝)/u.test(text) || /^(New enquiry|Group booking request|Requested a)/.test(text))
    const { count: waiting } = await admin.from('client_interactions').select('id', { count: 'exact', head: true })
      .eq('direction', 'inbound').eq('to_do', true).eq('to_do_done', false)

    const { data: owners } = await admin.from('staff').select('id, name, email').eq('is_owner', true).eq('active', true)
    const pushed = await pushTo(admin, (owners || []).map((o: any) => o.id), `📨 ${who}`, headline, page, waiting ?? undefined)
    let emailed = 0
    for (const o of (wantsEmail ? owners : []) || []) {
      if (!o.email) continue
      const r = await sendEmail(o.email, `📨 ${who}: ${headline}`, `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;color:#111827">
        <p>Hi ${esc(String(o.name || '').split(' ')[0])},</p>
        <p><strong>${esc(who)}</strong> ${isEmail ? 'replied by email' : 'just sent this in from the website'}:</p>
        <div style="padding:12px 14px;background:#f0fdfa;border-left:3px solid #07b4c5;border-radius:6px;margin:0 0 14px;font-size:14px;white-space:pre-wrap">${esc(text.length > 6000 ? text.slice(0, 6000) + '…' : text)}</div>
        <p style="font-size:13px;color:#4b5563">Phone: ${esc(c.phone || '—')}<br>Email: ${esc(c.email || '—')}</p>
        <p><a href="${link}" style="color:#07b4c5;font-weight:bold">Open ${esc(who)} in BtB App</a> — it's a to-do on their client page. Reply from there so the conversation is kept with the client.</p></div>`)
      if (r.ok) emailed++
    }
    return json({ ok: true, version: BUILD_VERSION, pushed, emailed, wantsEmail, waiting })
  } catch (e) {
    return json({ error: (e as Error).message }, 500)
  }
})
