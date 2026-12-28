import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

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

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const clip = (v: unknown, n: number) => (v == null ? null : String(v).trim().slice(0, n) || null)
const DEPOSIT_PER_GAME = 35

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

// v8: voucher checks — each visitor gets this many wrong codes an hour (Keren's Option A, 21 Dec 2026)
const VOUCHER_WRONG_PER_HOUR = 10
const VOUCHER_TOO_MANY = 'Too many voucher codes tried. Please call us on 022 053 7365 and we\'ll sort your voucher out.'

// The visitor's internet address, scrambled (SHA-256 with the server's secret), so the address itself is never stored.
// If no address comes with the request (shouldn't happen), there is no limit, so real customers are never lumped together.
async function visitorKey(req: Request, secret: string): Promise<string | null> {
  const ip = req.headers.get('cf-connecting-ip')
    || (req.headers.get('x-forwarded-for') || '').split(',')[0].trim()
    || req.headers.get('x-real-ip') || ''
  if (!ip) return null
  const data = new TextEncoder().encode(secret.slice(-24) + '|' + ip)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 32)
}

// btb-public: for the customer-facing pages (booking_widget.html, invoice_request.html, invoice_view.html).
// Unlike btb-admin, this does NOT require a staff login — it's called by
// anonymous customers. Because of that, every action here must be written
// defensively: return the absolute minimum needed, never the full row, and
// never trust anything from the request body beyond what's explicitly used.
// v3 (2026-11-23): invoice_form / invoice_request / invoice_view — each needs the booking's (or invoice's)
// private link token, so a customer can only ever see or fill in their own.
// v4 (2026-11-23): invoice_view also returns deposit_due ("Deposit of $X due now" on the invoice).
// v5 (2026-12-07): the invoice request note on the client lists everything the customer filled in.
// v6 (2026-12-07): invoice_view also returns customer_note (the 'Note' printed on the invoice).
// v7 (2026-12-15): redeem_voucher only marks a voucher used for the new online booking that used that code.
// v8 (2026-12-21): validate_voucher allows 10 wrong codes an hour for each visitor (table voucher_check_attempts,
//   visitor = scrambled internet address); after that it asks them to call. Right codes don't count. (v9: no address on the request = no limit.)
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceKey  = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const admin = createClient(supabaseUrl, serviceKey)

    const body   = await req.json()
    const action = body.action as string

    // Checks a voucher code and returns only what's needed to show/apply a
    // discount in the booking widget. Does NOT mark the voucher used — that
    // only happens at actual booking submission via redeem_voucher below,
    // so an abandoned booking never burns a customer's voucher.
    if (action === 'validate_voucher') {
      const code = String(body.code || '').trim().toUpperCase()
      if (!code) return json({ valid: false, message: 'Enter a voucher code.' })

      // v8: too many wrong codes from this visitor in the last hour → stop here
      const visitor = await visitorKey(req, serviceKey)
      const since = new Date(Date.now() - 60 * 60 * 1000).toISOString()
      const { count: wrong } = visitor ? await admin.from('voucher_check_attempts')
        .select('id', { count: 'exact', head: true })
        .eq('visitor', visitor).gte('created_at', since) : { count: 0 }
      if ((wrong ?? 0) >= VOUCHER_WRONG_PER_HOUR) return json({ valid: false, message: VOUCHER_TOO_MANY })

      const { data: v, error } = await admin
        .from('vouchers')
        .select('code, type, value, players, game_id, game_name, status')
        .eq('code', code)
        .maybeSingle()

      if (error) return json({ valid: false, message: 'Could not check that code right now.' })
      if (!v || v.status !== 'active') {
        // v8: count this wrong code for this visitor (and tidy rows older than a day)
        if (visitor) await admin.from('voucher_check_attempts').insert({ visitor })
        await admin.from('voucher_check_attempts').delete().lt('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
        // Deliberately generic — never reveal WHY a code failed (used /
        // never existed / cancelled) to avoid helping someone guess codes.
        return json({ valid: false, message: 'That voucher code is not valid.' })
      }

      return json({
        valid: true,
        code: v.code,
        type: v.type,
        value: v.value,
        players: v.players,
        game_id: v.game_id,
        game_name: v.game_name,
      })
    }

    // Marks a voucher as used and links it to the booking that was just
    // created. Re-checks status itself (never trusts the widget) so a code
    // can't be redeemed twice even if two tabs tried to use it at once.
    if (action === 'redeem_voucher') {
      const code = String(body.code || '').trim().toUpperCase()
      const bookingId = String(body.bookingId || '')
      if (!code || !UUID.test(bookingId)) return json({ ok: false, message: 'Missing code or booking.' }, 400)

      // v7: only the online booking that just used this code can mark it used — so knowing a code
      // isn't enough to burn someone else's voucher.
      const { data: bk } = await admin.from('game_bookings')
        .select('id, source, status, addons, created_at')
        .eq('id', bookingId).maybeSingle()
      let usesCode = false
      try {
        const list = typeof bk?.addons === 'string' ? JSON.parse(bk.addons || '[]') : (bk?.addons || [])
        usesCode = Array.isArray(list) && list.some((x: any) =>
          String(x?.label || '').trim().toUpperCase() === `VOUCHER ${code}` && Number(x?.amount) < 0)
      } catch (_) { usesCode = false }
      // created_at is stored without a time zone (UTC), so read it as UTC
      const made = bk ? new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(String(bk.created_at)) ? bk.created_at : `${bk.created_at}Z`).getTime() : NaN
      const fresh = Number.isFinite(made) && (Date.now() - made) < 30 * 60 * 1000
      if (!bk || bk.source !== 'online' || !['confirmed', 'requested'].includes(bk.status) || !fresh || !usesCode) {
        return json({ ok: false, message: 'That booking can\'t use this voucher.' }, 403)
      }

      const { data: updated, error } = await admin
        .from('vouchers')
        .update({ status: 'used', used_at: new Date().toISOString(), used_on_booking: bookingId })
        .eq('code', code)
        .eq('status', 'active')
        .select('code')
        .maybeSingle()

      if (error) return json({ ok: false, message: 'Could not redeem voucher.' }, 500)
      if (!updated) return json({ ok: false, message: 'Voucher was no longer valid — it may have just been used.' }, 409)

      return json({ ok: true })
    }

    // ── INVOICE DETAILS (customer) ─────────────────────────────────────
    // Looks up the booking by id + its private token (from the confirmation email or booking page).
    async function bookingByToken(): Promise<any | null> {
      const id = String(body.bookingId || ''), tok = String(body.token || '')
      if (!UUID.test(id) || !UUID.test(tok)) return null
      const { data } = await admin.from('game_bookings')
        .select('id, client_id, game_name, booking_date, slot_time, players_booked, total_amount, deposit_paid, deposit_amount, group_booking_id, status, public_token, notes_when_booked')
        .eq('id', id).maybeSingle()
      if (!data || data.public_token !== tok || data.status === 'cancelled') return null
      return data
    }

    if (action === 'invoice_form') {
      const b = await bookingByToken()
      if (!b) return json({ ok: false, message: 'This link is not valid any more — please contact us.' }, 404)
      let members = [b]
      if (b.group_booking_id) {
        const { data } = await admin.from('game_bookings')
          .select('id, game_name, booking_date, slot_time, players_booked, total_amount, deposit_paid, deposit_amount, status')
          .eq('group_booking_id', b.group_booking_id).neq('status', 'cancelled')
        if (data && data.length) members = data
      }
      const { data: c } = b.client_id
        ? await admin.from('clients').select('first_name, last_name, email, phone, company').eq('id', b.client_id).maybeSingle()
        : { data: null }
      const companyFromNotes = (String(b.notes_when_booked || '').match(/Company:\s*([^·]+)/) || [])[1]?.trim() || null
      const total = members.reduce((a, m) => a + Number(m.total_amount || 0), 0)
      const paid = members.reduce((a, m) => a + (m.deposit_paid ? Number(m.deposit_amount || 0) : 0), 0)
      const { data: prior } = await admin.from('invoice_requests').select('id, created_at').eq('booking_id', b.id).order('created_at', { ascending: false }).limit(1)
      return json({
        ok: true,
        date: b.booking_date,
        games: members.sort((x, y) => String(x.slot_time).localeCompare(String(y.slot_time))).map(m => ({ name: m.game_name, time: String(m.slot_time).slice(0, 5), players: m.players_booked })),
        total, depositDue: Math.min(total, DEPOSIT_PER_GAME * members.length), depositPaid: paid,
        prefill: { contact_name: c ? [c.first_name, c.last_name].filter(Boolean).join(' ') : null, email: c?.email || null, phone: c?.phone || null, org_name: c?.company || companyFromNotes },
        alreadySent: !!(prior && prior.length),
      })
    }

    if (action === 'invoice_request') {
      const b = await bookingByToken()
      if (!b) return json({ ok: false, message: 'This link is not valid any more — please contact us.' }, 404)
      const f = body.fields || {}
      const email = cleanEmail(clip(f.email, 200)) // v10: spaces come out by themselves
      if (!clip(f.org_name, 200) || !email) return json({ ok: false, message: 'Please give the name to invoice and a valid email address.' }, 400)
      if (emailProblem(email)) return json({ ok: false, message: 'Please check your email address. ' + emailProblem(email) }, 400)
      const what = ['deposit', 'full_now', 'full_after'].includes(f.invoice_what) ? f.invoice_what : 'full_now'
      const row = {
        booking_id: b.id, group_booking_id: b.group_booking_id, client_id: b.client_id,
        org_name: clip(f.org_name, 200), contact_name: clip(f.contact_name, 120), email, phone: clip(f.phone, 40),
        po_number: clip(f.po_number, 80), narration: clip(f.narration, 300), invoice_what: what,
        billing_address: clip(f.billing_address, 400), terms_note: clip(f.terms_note, 200), notes: clip(f.notes, 1000), source: 'customer',
      }
      const { error } = await admin.from('invoice_requests').insert(row)
      if (error) return json({ ok: false, message: 'Could not save your details — please try again or call us.' }, 500)
      // Shows as a to-do on the client so staff see it (Clients page) as well as on the Invoices page
      if (b.client_id) {
        await admin.from('client_interactions').insert({
          client_id: b.client_id, type: 'note', direction: 'inbound', to_do: true, to_do_done: false,
          // v5: everything the customer typed, one item per line
          content: [`🧾 Invoice requested — ${b.game_name} on ${b.booking_date}`,
            ['Invoice to', row.org_name], ['Contact', row.contact_name], ['Email', email], ['Phone', row.phone],
            ['What to invoice', what === 'deposit' ? 'Deposit' : what === 'full_after' ? 'Full amount after the event' : 'Full amount now'],
            ['PO number', row.po_number], ['Reference / narration', row.narration], ['Billing address', row.billing_address],
            ['Payment terms', row.terms_note], ['Notes', row.notes]]
            .map((x: any) => Array.isArray(x) ? (x[1] ? `${x[0]}: ${x[1]}` : '') : x).filter(Boolean).join('\n'),
        })
      }
      return json({ ok: true })
    }

    if (action === 'invoice_view') {
      const id = String(body.invoiceId || ''), tok = String(body.token || '')
      if (!UUID.test(id) || !UUID.test(tok)) return json({ ok: false }, 404)
      const { data: inv } = await admin.from('invoices')
        .select('invoice_number, kind, status, issue_date, due_date, bill_to, contact_name, bill_address, po_number, reference, lines, total, gst, paid_amount, deposit_due, customer_note, public_token')
        .eq('id', id).maybeSingle()
      if (!inv || inv.public_token !== tok || inv.status === 'draft') return json({ ok: false }, 404)
      delete (inv as any).public_token
      return json({ ok: true, invoice: inv })
    }

    return json({ error: 'Unknown action' }, 400)

  } catch (e) {
    return json({ error: (e as Error).message }, 500)
  }
})
