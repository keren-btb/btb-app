// btb-booking-confirmation
// BUILD VERSION: v1.12.1 — 2026-12-29
// v1.12.1 changes: for The Cube the same answer adds that one person can play it for the price of two.
// v1.12.0 changes: 'Can I bring fewer people than I booked for?' says 2 players, not 3, for a game that costs less for two
//   than for three (The Cube). It is worked out from the game's own prices. Every other email is unchanged.
// v1.11.0 changes: HIRED-OUT GAMES (Keren: 'Fix the hire email'). A hired-out game no longer tells the customer to come to
//   BtB, arrive 5 minutes early, or about room player limits. It shows the venue, how it gets there and back (with times),
//   whether a game master is coming, and the play time note. A detail the booking doesn't have is left out. Time not agreed
//   yet = 'To be confirmed' and an all-day calendar entry. Hire packages get the same lines. A group with games at BtB AND
//   hired out gets both parts, each naming its games, and one calendar invite for each. The calendar invite for a hire has
//   the venue and no 'arrive early'. Emails for games played at BtB are unchanged.
// v1.10.0 changes: 'How long have I got in the room?' gives the game's play time range when it has one (The Cube: 60–75
//   minutes); other games still say up to an hour. A hired-out game with a note about its time (BtB App > Settings > Games,
//   saved in btb_booking_config.hireNotes) shows its play time and that note.
// v1.9.0 changes: booking policy — 'Need to change or cancel' now lists the deposit rules (7+ days refund; under 7 days
//   moved to a new date with 24h notice for one room / 48h for groups and multi-room; later or no-show not refunded);
//   'fewer people' answers: one room minimum 3 players; packages at least 4 per room booked (a game master per room).
// v1.8.0 changes: the deposit asked for is the one set on the booking (BtB App 'Deposit to ask for'): a booking with
//   deposit_amount set asks for that amount, one without it the standard $35 per game; a package adds its games up
//   (BtB App puts a package's whole deposit on its first game, the others $0). No deposit set (0) = no deposit box.
//   Single bookings whose deposit is already marked paid now say 'Deposit received — thank you!' instead of asking again.
// v1.7.0 changes: PAY BY INVOICE — if a sent (or paid) invoice already covers the booking/package, the email says
//   it's being paid by invoice (number, amount, due date) instead of asking for a $35 deposit; the deposit/balance
//   lines, the 'Need a tax invoice?' link and the general payment options are left out. The history note it adds
//   to the client now has a subject and direction so it shows properly in Clients.
// v1.6.0 changes: {force:true} (service key only — used by btb-admin 'confirmation_email' when staff press Send in
//   BtB App > ⋯ > Confirmation email) sends even if 'don't send' was ticked or it was sent before (a resend).
// v1.5.0 changes: every confirmation email has a 'Need an invoice? Fill in your invoice details' link (the booking's private
//   link to invoice_request.html) so companies can ask to pay by invoice and give their PO / accounts email etc.
// v1.4.0 changes: PACKAGES (bookings sharing a group_booking_id) now get ONE email, laid out like an invoice:
//   each game with its time, players and price, food/drink/extras lines, hire fees, total, a $35 deposit PER GAME,
//   and the balance due on the day. Only the first game of the package sends it (the others are marked sent),
//   so the customer never gets one email per game. The calendar invite covers the whole package.
//   Only 'confirmed' bookings are emailed. {preview:true} returns the email instead of sending it (service key only).
//   Single bookings: unchanged.
// v1.3.0 changes: headline split over two lines ("— Congratulations —" then "you're booked!"); "with Beyond the Box
//   Escape Rooms" now comes before the game name; when the customer chose cash the deposit box asks them to call and
//   arrange a time to pop in (same as card).
// v1.2.0 changes: added game emoji — 📦 for Gregg in the Box, 🎄 for Saving Christmas (🕵️ Sherlock unchanged).
// v1.1.1 changes: when the customer chose "card" on the widget, the deposit box now asks them to call to
//   arrange a time to pop in and pay by eftpos or credit card (open Saturdays 10am–2pm).
// v1.1.0 changes: game name now on its own line in the same teal as the headline (🕵️ emoji for Sherlock only);
//   the $35 deposit request now ALWAYS shows (removed the "Deposit noted" wording) and mentions the
//   payment method the customer chose on the widget; internet banking details split onto separate
//   lines (heading, account name, account number).
// v1.0.1 changes: deposit box wording shortened (removed the "helps us avoid no-shows" sentence).
// v1.0.0 changes: payment options account name now "Keane and Matthews Partnership";
//   added a clear $35 deposit request box.
//
// Called by a database trigger (on_booking_created_send_confirmation) the
// instant a new row lands in game_bookings — NOT called directly by any
// app. Auth is a shared-secret check (the trigger sends the project's own
// service role key as the bearer token), not a normal staff login, since
// this needs to fire for anonymous public bookings too.

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const BUILD_VERSION = 'v1.12.1'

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

function esc(s: unknown): string {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))
}

function formatMoney(v: string | number | null): string {
  const n = Number(v || 0)
  const neg = n < 0 ? '-' : ''
  const a = Math.abs(n)
  return Number.isInteger(a) ? `${neg}$${a}` : `${neg}$${a.toFixed(2)}`
}

function formatDate(dateStr: string): string {
  // dateStr is 'YYYY-MM-DD', a plain NZ local date with no time component
  const [y, m, d] = dateStr.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  return dt.toLocaleDateString('en-NZ', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
}

function formatTime(timeStr: string): string {
  // timeStr is 'HH:MM:SS'
  const [h, min] = timeStr.split(':').map(Number)
  const ampm = h >= 12 ? 'pm' : 'am'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return min === 0 ? `${h12}${ampm}` : `${h12}:${String(min).padStart(2, '0')}${ampm}`
}

function icsTimestamp(dateStr: string, timeStr: string): string {
  // e.g. '2026-08-04', '10:30:00' -> '20260804T103000'
  return `${dateStr.replace(/-/g, '')}T${timeStr.replace(/:/g, '')}`
}

function addMinutes(timeStr: string, minsToAdd: number): string {
  const [h, m, s] = timeStr.split(':').map(Number)
  const total = h * 60 + m + minsToAdd
  const nh = Math.floor(total / 60) % 24
  const nm = total % 60
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}:${String(s || 0).padStart(2, '0')}`
}
function toMins(t: string): number { const [h, m] = t.split(':').map(Number); return h * 60 + m }

function buildIcs(opts: { uid: string; gameName: string; dateStr: string; startTime: string; durationMins: number; address: string }): string {
  const endTime = addMinutes(opts.startTime, opts.durationMins)
  const dtStart = icsTimestamp(opts.dateStr, opts.startTime)
  const dtEnd = icsTimestamp(opts.dateStr, endTime)
  const dtStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Beyond the Box//Booking Confirmation//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${opts.uid}@btbescaperooms.co.nz`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART;TZID=Pacific/Auckland:${dtStart}`,
    `DTEND;TZID=Pacific/Auckland:${dtEnd}`,
    `SUMMARY:${opts.gameName} — Beyond the Box`,
    `LOCATION:${opts.address}`,
    `DESCRIPTION:Your Beyond the Box booking. Arrive 5 minutes early — doors open before briefing.`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

// v1.11.0: calendar entry for a hired-out game. Its own venue and details; no time agreed yet = an all-day entry.
function icsText(v: string): string { return v.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1') }
function buildHireIcs(o: { uid: string; gameName: string; dateStr: string; startTime: string; durationMins: number; tbc: boolean; address: string; details: string[] }): string {
  const dtStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
  const next = new Date(o.dateStr + 'T00:00:00Z'); next.setUTCDate(next.getUTCDate() + 1)
  const endMins = toMins(o.startTime) + o.durationMins // past midnight = the next day
  const endDate = endMins >= 1440 ? next.toISOString().slice(0, 10) : o.dateStr
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Beyond the Box//Booking Confirmation//EN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${o.uid}@btbescaperooms.co.nz`,
    `DTSTAMP:${dtStamp}`,
    ...(o.tbc
      ? [`DTSTART;VALUE=DATE:${o.dateStr.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${next.toISOString().slice(0, 10).replace(/-/g, '')}`]
      : [`DTSTART;TZID=Pacific/Auckland:${icsTimestamp(o.dateStr, o.startTime)}`, `DTEND;TZID=Pacific/Auckland:${icsTimestamp(endDate, addMinutes(o.startTime, o.durationMins))}`]),
    `SUMMARY:${icsText(o.gameName)} — Beyond the Box hire${o.tbc ? ' (time to be confirmed)' : ''}`,
    ...(o.address ? [`LOCATION:${icsText(o.address)}`] : []),
    `DESCRIPTION:${icsText(['Your Beyond the Box hire.', ...o.details].join(' '))}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str)
  let binary = ''
  for (const b of bytes) binary += String.fromCharCode(b)
  return btoa(binary)
}

const VENUE_ADDRESS = 'Upstairs, 105 Market Street North, Hastings'
const COLLECT_ADDRESS = '105 Market Street North, Hastings (upstairs)'
// Where the customer pages live (change when the app moves from /test/ to the live site)
const PUBLIC_BASE = 'https://www.btbescaperooms.co.nz/book/'
function invoiceBox(url: string): string {
  return `<p style="margin:14px 0 0;font-size:14px;color:#374151">🧾 <strong>Need a tax invoice?</strong> <a href="${url}" style="color:#07b4c5">Fill in your invoice details</a> (company name, PO number, accounts email) and we'll email you an invoice.</p>`
}
const DEPOSIT_REQUEST_AMOUNT = 35 // per game, when the booking has no deposit amount set
// v1.8.0: deposit asked for one booking row
function depositAsk(r: Record<string, any>): number { return r.deposit_amount != null ? Math.max(0, Number(r.deposit_amount) || 0) : DEPOSIT_REQUEST_AMOUNT }

// v1.7.0: booking paid by invoice
type InvInfo = { number: string; total: number; due: string; paid: boolean; email: string }
function invoicePayBox(inv: InvInfo): string {
  if (inv.paid) return `<div style="margin:14px 0 0;padding:12px 14px;background:#f0fdf4;border:1px solid #86efac;border-radius:8px">
      <p style="margin:0;font-size:14px;color:#166534"><strong>Paid by invoice ${esc(inv.number)} — thank you!</strong> There's nothing more to pay.</p></div>`
  return `<div style="margin:14px 0 0;padding:12px 14px;background:#ecfeff;border:1px dashed #07b4c5;border-radius:8px">
      <p style="margin:0 0 4px;font-size:15px;color:#111827"><strong>Paying by invoice</strong></p>
      <p style="margin:0;font-size:14px;color:#374151">We've emailed you invoice <strong>${esc(inv.number)}</strong> for ${formatMoney(inv.total)}${inv.email ? ` (sent to ${esc(inv.email)})` : ''}. Please pay it${inv.due ? ` by <strong>${esc(inv.due)}</strong>` : ''} using the bank details on the invoice. No separate deposit is needed.</p>
    </div>`
}

// v1.11.0: what a hire customer needs to know, from what the booking holds. A detail that isn't on the booking is left out.
// 'many' = more than one game going out together (it / them).
type HireLine = { q: string; a: string }
function hireLines(r: Record<string, any>, many = false): HireLine[] {
  const it = many ? 'them' : 'it'
  const at = (t: string | null, nextDay = false) => t ? ` at ${formatTime(t)}${nextDay ? ' the next day' : ''}` : ''
  const lines: HireLine[] = []
  if (r.dropoff_method === 'we_drop_off') lines.push({ q: `How ${many ? 'do they' : 'does it'} get to me?`, a: `We'll drop ${it} off to you${at(r.dropoff_time)}.` })
  else if (r.dropoff_method === 'customer_collects') lines.push({ q: `How ${many ? 'do they' : 'does it'} get to me?`, a: `Please pick ${it} up from us${at(r.dropoff_time)}. We're at ${COLLECT_ADDRESS}. Look for the pathway sign with Beyond the Box on it.` })
  // a time to come back that is earlier than the start means the next day, the same as the BtB App calendar
  const from = Math.min(...[r.time_tbc ? null : r.slot_time, r.dropoff_time].filter(Boolean).map(toMins))
  const nextDay = !!r.pickup_time && Number.isFinite(from) && toMins(r.pickup_time) <= from
  if (r.pickup_method === 'we_pick_up') lines.push({ q: `How ${many ? 'do they' : 'does it'} get back to you?`, a: `We'll pick ${it} up from you${at(r.pickup_time, nextDay)}.` })
  else if (r.pickup_method === 'customer_returns') lines.push({ q: `How ${many ? 'do they' : 'does it'} get back to you?`, a: `Please bring ${it} back to us${at(r.pickup_time, nextDay)}.` })
  if (r.gm_attends === true) lines.push({ q: `Who runs ${it}?`, a: `A game master comes with ${it} and runs ${it} for you.` })
  else if (r.gm_attends === false) lines.push({ q: `Who runs ${it}?`, a: `You run ${it} yourselves. No game master comes with ${it}.` })
  return lines
}
function faqHtml(lines: HireLine[]): string {
  return lines.map(l => `<p style="font-size:14px;margin:0 0 4px"><strong>${esc(l.q)}</strong></p>
    <p style="font-size:14px;color:#374151;margin:0 0 12px">${esc(l.a)}</p>`).join('\n\n    ')
}
// Hired-out games with the same venue, date and arrangements go together; different arrangements are listed separately.
function hireGroups(rows: Record<string, any>[]): Record<string, any>[][] {
  const m = new Map<string, Record<string, any>[]>()
  for (const r of rows.filter(x => x.play_location === 'hire')) {
    const k = JSON.stringify([r.booking_date, r.venue_address || '', r.dropoff_method, r.dropoff_time, r.pickup_method, r.pickup_time, r.gm_attends, !!r.time_tbc, r.time_tbc ? '' : r.slot_time])
    m.set(k, [...(m.get(k) || []), r])
  }
  return [...m.values()]
}
const TBC_TEXT = "To be confirmed. We'll be in touch."

// Emoji shown before the game name (only games listed here get one)
function gameEmoji(gameName: string): string {
  const n = gameName.toLowerCase()
  if (n.includes('sherlock')) return '🕵️ '
  if (n.includes('gregg in the box')) return '📦 '
  if (n.includes('saving christmas')) return '🎄 '
  return ''
}

// Plain-English version of what the customer picked on the booking widget
function depositMethodText(method: string | null): string {
  switch (method) {
    case 'stripe': return 'card'
    case 'bank_transfer': return 'bank transfer'
    case 'cash': return 'cash in person'
    case 'invoice': return 'invoice'
    default: return ''
  }
}

const PAYMENT_OPTIONS = `
    <h2 style="font-size:15px;color:#111827;margin:0 0 8px">Payment options</h2>
    <ul style="font-size:14px;color:#374151;padding-left:20px;margin:0 0 20px">
      <li>Internet Banking<br>Account name: Keane and Matthews Partnership<br>Account number: 38-9022-0859175-00</li>
      <li>Cash on the day</li>
      <li>Eftpos on the day</li>
      <li>Invoice by arrangement</li>
    </ul>`

const SIGN_OFF = `
    <p style="font-size:14px;margin:20px 0 4px">We're looking forward to seeing you!</p>
    <p style="font-size:14px;margin:0 0 20px"><em>The team at Beyond the Box Escape Rooms — Joolz &amp; Keren</em><br>
    <a href="mailto:info@BtbEscapeRooms.co.nz" style="color:#07b4c5">info@BtbEscapeRooms.co.nz</a> · 0220 537 365</p>

    <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0">

    <p style="font-size:13px;color:#6b7280;margin:0 0 4px"><strong>Need to change or cancel your booking?</strong></p>
    <p style="font-size:13px;color:#6b7280;margin:0 0 6px">Just reply to this email or give us a call/text on 0220 537 365 as soon as you can.</p>
    <ul style="font-size:13px;color:#6b7280;margin:0;padding-left:18px">
      <li><strong>7 or more days' notice:</strong> we'll refund your deposit in full.</li>
      <li><strong>Less than 7 days:</strong> we can't refund the deposit, but we'll move it to a new date if you give us at least 24 hours' notice (one room) or 48 hours' notice (groups and bookings of two or more rooms).</li>
      <li><strong>Later than that, or no-shows:</strong> the deposit isn't refundable.</li>
    </ul>

    <p style="font-size:12px;color:#9ca3af;margin:20px 0 0">A calendar invite is attached to this email.</p>`

function buildEmailHtml(opts: {
  firstName: string; gameName: string; dateDisplay: string; timeDisplay: string; players: number;
  total: string; depositAmount: number; depositMethod: string | null; invoiceUrl?: string; inv?: InvInfo | null;
  depositPaid?: boolean; playTime?: string; hireTime?: string; hire?: Record<string, any> | null; twoPayLess?: boolean; oneCanPlay?: boolean;
}): string {
  const greeting = opts.firstName ? `Hi ${esc(opts.firstName)},` : 'Hi there,'
  const deposit = formatMoney(opts.depositAmount)
  let depositText: string
  if (opts.depositMethod === 'stripe') {
    // Card can't be taken online — ask them to call and pop in during open hours
    depositText = `Your booking is made. Please pay your ${deposit} deposit as soon as you can. You chose to pay by card — please call us to see when you can pop in and pay by eftpos or credit card (we're always open Saturdays 10am to 2pm). The remaining balance is due on the day.`
  } else if (opts.depositMethod === 'cash') {
    // Cash is paid in person — ask them to call and arrange a time to pop in
    depositText = `Your booking is made. Please pay your ${deposit} deposit as soon as you can. You chose to pay by cash — please call us to see when you can pop in and pay your deposit (we're always open Saturdays 10am to 2pm). The remaining balance is due on the day.`
  } else {
    const methodText = depositMethodText(opts.depositMethod)
    const methodLine = methodText ? ` You chose to pay by ${methodText}.` : ''
    depositText = `Your booking is made. Please pay your ${deposit} deposit as soon as you can using one of the options below.${methodLine} The remaining balance is due on the day.`
  }
  const depositLine = opts.depositAmount <= 0 ? ''
    : opts.depositPaid ? `<div style="margin:12px 0 0;padding:12px 14px;background:#f0fdf4;border:1px solid #86efac;border-radius:8px">
      <p style="margin:0;font-size:14px;color:#166534"><strong>Your ${deposit} deposit has been received — thank you!</strong> The remaining balance is due on the day.</p></div>`
    : `<div style="margin:12px 0 0;padding:12px 14px;background:#ecfeff;border:1px dashed #07b4c5;border-radius:8px">
      <p style="margin:0 0 4px;font-size:15px;color:#111827"><strong>Please pay your ${deposit} deposit</strong></p>
      <p style="margin:0;font-size:14px;color:#374151">${depositText}</p>
    </div>`
  // v1.11.0: a hired-out game has its own questions and answers
  const hireQs = opts.hire ? [...hireLines(opts.hire), ...(opts.hireTime ? [{ q: 'How long does the game take?', a: opts.hireTime }] : [])] : []
  const hireFaq = hireQs.length ? `<h2 style="font-size:15px;color:#111827;margin:0 0 8px">About your hire</h2>

    ${faqHtml(hireQs)}` : ''
  return `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#111827">
    <p style="font-size:14px;margin:0 0 12px;color:#4b5563">${greeting}</p>
    <h1 style="color:#07b4c5;font-size:22px;margin:0 0 2px">— Congratulations —</h1>
    <h1 style="color:#07b4c5;font-size:22px;margin:0 0 8px">you're booked!</h1>
    <p style="font-size:16px;margin:0 0 2px">with Beyond the Box Escape Rooms</p>
    <p style="font-size:22px;margin:0 0 16px;color:#07b4c5"><strong>${gameEmoji(opts.gameName)}${esc(opts.gameName)}</strong></p>

    <table style="width:100%;border-collapse:collapse;margin-bottom:16px">
      <tr><td style="padding:4px 0;color:#6b7280;font-size:14px">📅 Date</td><td style="padding:4px 0;font-size:14px"><strong>${opts.dateDisplay}</strong></td></tr>
      <tr><td style="padding:4px 0;color:#6b7280;font-size:14px">🕐 Time</td><td style="padding:4px 0;font-size:14px"><strong>${opts.timeDisplay}</strong></td></tr>
${opts.hire && opts.hire.venue_address ? `      <tr><td style="padding:4px 0;color:#6b7280;font-size:14px">📍 Venue</td><td style="padding:4px 0;font-size:14px"><strong>${esc(opts.hire.venue_address)}</strong></td></tr>
` : ''}${opts.hire && !(opts.players > 1) ? '' : `      <tr><td style="padding:4px 0;color:#6b7280;font-size:14px">👥 Players</td><td style="padding:4px 0;font-size:14px"><strong>${opts.players}</strong></td></tr>
`}    </table>

    <p style="font-size:18px;margin:0"><strong>Total: ${opts.total}</strong></p>
    ${opts.inv ? invoicePayBox(opts.inv) : depositLine}
    ${opts.invoiceUrl && !opts.inv ? invoiceBox(opts.invoiceUrl) : ''}

    <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0">
    ${opts.inv ? '' : PAYMENT_OPTIONS}

    ${opts.hire ? hireFaq : `<h2 style="font-size:15px;color:#111827;margin:0 0 8px">FAQ</h2>

    <p style="font-size:14px;margin:0 0 4px"><strong>Where should I come?</strong></p>
    <p style="font-size:14px;color:#374151;margin:0 0 12px">${VENUE_ADDRESS}. Look for the pathway sign with Beyond the Box on it.</p>

    <p style="font-size:14px;margin:0 0 4px"><strong>What time should I arrive?</strong></p>
    <p style="font-size:14px;color:#374151;margin:0 0 12px">Briefing starts at your booking time — doors open 5 minutes before.</p>

    <p style="font-size:14px;margin:0 0 4px"><strong>How long have I got in the room?</strong></p>
    <p style="font-size:14px;color:#374151;margin:0 0 12px">${opts.playTime ? `A brief intro, then ${esc(opts.playTime)} minutes of gameplay.` : 'A brief intro, then up to an hour of gameplay.'}</p>

    <p style="font-size:14px;margin:0 0 4px"><strong>Can I bring more people than I booked for?</strong></p>
    <p style="font-size:14px;color:#374151;margin:0 0 12px">Yes, up to the room maximum — extra guests can pay individually.</p>

    <p style="font-size:14px;margin:0 0 4px"><strong>Can I bring fewer people than I booked for?</strong></p>
    <p style="font-size:14px;color:#374151;margin:0 0 12px">Yes — we charge for the people who come on the day, down to a minimum of ${opts.twoPayLess ? `2 players for ${esc(opts.gameName)}${opts.oneCanPlay ? ' (one person can play it for the price of two)' : ''}` : '3 players for one room'}.</p>`}
    ${SIGN_OFF}
  </div>`
}

// ── PACKAGE (several bookings sharing a group_booking_id) ─────────────
type Row = Record<string, any>
function parseList(v: unknown): any[] {
  if (Array.isArray(v)) return v
  if (typeof v === 'string' && v.trim()) { try { const p = JSON.parse(v); return Array.isArray(p) ? p : [] } catch { return [] } }
  return []
}
const td = 'padding:8px 6px;font-size:14px;border-bottom:1px solid #f1f5f9;vertical-align:top'
const tdR = td + ';text-align:right;white-space:nowrap'

export function buildPackageHtml(o: { firstName: string; dateDisplay: string; rows: Row[]; durations: Record<string, number>; invoiceUrl?: string; inv?: InvInfo | null; hireTimes?: Record<string, string> }): { html: string; total: number } {
  const rows = o.rows
  const greeting = o.firstName ? `Hi ${esc(o.firstName)},` : 'Hi there,'
  // v1.11.0: games here at BtB and games hired out each get their own part of the email
  const here = rows.filter(r => r.play_location !== 'hire')
  const groups = hireGroups(rows)
  const isHire = !here.length
  const mixed = here.length > 0 && groups.length > 0
  const names = (l: Row[]) => l.map(r => r.game_name).join(' + ')
  const times = [...new Set(rows.map(r => r.slot_time))]
  const sameTime = times.length === 1
  const timed = rows.filter(r => !r.time_tbc)
  const tbc = !timed.length

  const gameLines: string[] = []
  const extraLines: string[] = []
  let total = 0
  for (const r of rows) {
    const rowTotal = Number(r.total_amount || 0)
    total += rowTotal
    const addons = parseList(r.addons)
    const hireExtras = parseList(r.hire_extras)
    const fees = Number(r.gm_fee || 0) + Number(r.travel_fee || 0)
    const extrasSum = addons.reduce((a, x) => a + (Number(x.amount) || 0), 0) + hireExtras.reduce((a, x) => a + (Number(x.amount) || 0), 0)
    const gamePrice = rowTotal - extrasSum - fees
    const when = r.play_location === 'hire' ? (r.time_tbc ? 'time to be confirmed' : `from ${formatTime(r.slot_time)}`) : formatTime(r.slot_time)
    const who = r.play_location === 'hire' ? 'hired out' : `${r.players_booked} player${r.players_booked === 1 ? '' : 's'}`
    gameLines.push(`<tr><td style="${td}"><strong>${gameEmoji(r.game_name || '')}${esc(r.game_name)}</strong><br><span style="color:#6b7280;font-size:13px">${when} · ${who}</span>${r.play_location === 'hire' && o.hireTimes?.[r.game_id] ? `<br><span style="color:#374151;font-size:13px">${esc(o.hireTimes[r.game_id])}</span>` : ''}</td><td style="${tdR}">${formatMoney(gamePrice)}</td></tr>`)
    for (const x of addons) extraLines.push(`<tr><td style="${td}">${esc(x.label || 'Extra')}</td><td style="${tdR}">${formatMoney(x.amount)}</td></tr>`)
    if (Number(r.gm_fee || 0)) extraLines.push(`<tr><td style="${td}">Game master</td><td style="${tdR}">${formatMoney(r.gm_fee)}</td></tr>`)
    if (Number(r.travel_fee || 0)) extraLines.push(`<tr><td style="${td}">Travel</td><td style="${tdR}">${formatMoney(r.travel_fee)}</td></tr>`)
    for (const x of hireExtras) extraLines.push(`<tr><td style="${td}">${esc(x.label || 'Extra')}</td><td style="${tdR}">${formatMoney(x.amount)}</td></tr>`)
  }

  const games = rows.length
  const depositDue = rows.reduce((a, r) => a + depositAsk(r), 0)
  const standardDeposit = rows.every(r => r.deposit_amount == null)
  const depositPaid = rows.reduce((a, r) => a + (r.deposit_paid ? Number(r.deposit_amount || 0) : 0), 0)
  const depositStill = Math.max(0, Math.min(depositDue, total) - depositPaid)
  const balance = Math.max(0, total - Math.max(depositPaid, Math.min(depositDue, total)))

  const start = (tbc ? rows : timed).map(r => r.slot_time).sort()[0]
  const whenLine = tbc ? TBC_TEXT
    : isHire && sameTime && timed.length === rows.length ? `Starting ${formatTime(start)}`
    : sameTime && timed.length === rows.length ? `All games start at ${formatTime(start)}` : `Starting ${formatTime(start)} — times for each game below`

  const depositBox = depositDue <= 0 ? '' : depositStill > 0
    ? `<div style="margin:14px 0 0;padding:12px 14px;background:#ecfeff;border:1px dashed #07b4c5;border-radius:8px">
        <p style="margin:0 0 4px;font-size:15px;color:#111827"><strong>Please pay your ${formatMoney(depositStill)} deposit</strong></p>
        <p style="margin:0;font-size:14px;color:#374151">${standardDeposit ? `That's ${formatMoney(DEPOSIT_REQUEST_AMOUNT)} per game${depositPaid ? ` (less the ${formatMoney(depositPaid)} already paid — thank you)` : ''}. ` : depositPaid ? `(Less the ${formatMoney(depositPaid)} already paid — thank you.) ` : ''}Please pay it as soon as you can using one of the options below. The rest is due on the day.</p></div>`
    : `<div style="margin:14px 0 0;padding:12px 14px;background:#f0fdf4;border:1px solid #86efac;border-radius:8px">
        <p style="margin:0;font-size:14px;color:#166534"><strong>Deposit received — thank you!</strong> The rest is due on the day.</p></div>`

  // One venue for every hired-out game goes at the top; different venues are given with their own games below.
  const venues = [...new Set(groups.map(g => String(g[0].venue_address || '').trim()))]
  const oneVenue = venues.length === 1 ? venues[0] : ''
  const hireHtml = groups.map(g => {
    const lines = [...(mixed || !oneVenue ? (g[0].venue_address ? [{ q: `Where ${g.length > 1 ? 'are they' : 'is it'} going?`, a: String(g[0].venue_address) }] : []) : []), ...hireLines(g[0], g.length > 1)]
    if (!lines.length) return ''
    return `<h2 style="font-size:15px;color:#111827;margin:0 0 8px">About your hire${mixed || groups.length > 1 ? `: ${esc(names(g))}` : ''}</h2>
    ${faqHtml(lines)}`
  }).filter(Boolean).join('\n    ')
  const hereTitle = mixed ? `Your game${here.length > 1 ? 's' : ''} at BtB: ${esc(names(here))}` : 'FAQ'

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#111827">
    <p style="font-size:14px;margin:0 0 12px;color:#4b5563">${greeting}</p>
    <h1 style="color:#07b4c5;font-size:22px;margin:0 0 2px">— Congratulations —</h1>
    <h1 style="color:#07b4c5;font-size:22px;margin:0 0 8px">you're booked!</h1>
    <p style="font-size:16px;margin:0 0 14px">with Beyond the Box Escape Rooms</p>

    <table style="width:100%;border-collapse:collapse;margin-bottom:6px">
      <tr><td style="padding:3px 0;color:#6b7280;font-size:14px;width:80px">📅 Date</td><td style="padding:3px 0;font-size:14px"><strong>${o.dateDisplay}</strong></td></tr>
      <tr><td style="padding:3px 0;color:#6b7280;font-size:14px">🕐 Time</td><td style="padding:3px 0;font-size:14px"><strong>${whenLine}</strong></td></tr>
      ${isHire && oneVenue ? `<tr><td style="padding:3px 0;color:#6b7280;font-size:14px">📍 Venue</td><td style="padding:3px 0;font-size:14px"><strong>${esc(oneVenue)}</strong></td></tr>` : ''}
    </table>

    <h2 style="font-size:15px;color:#111827;margin:18px 0 4px">Your booking</h2>
    <table style="width:100%;border-collapse:collapse">
      <tr><th style="text-align:left;font-size:12px;color:#6b7280;padding:6px;border-bottom:2px solid #e5e7eb;font-weight:600">Item</th><th style="text-align:right;font-size:12px;color:#6b7280;padding:6px;border-bottom:2px solid #e5e7eb;font-weight:600">Amount</th></tr>
      ${gameLines.join('')}
      ${extraLines.join('')}
      <tr><td style="padding:10px 6px;font-size:16px"><strong>Total</strong></td><td style="padding:10px 6px;font-size:16px;text-align:right"><strong>${formatMoney(total)}</strong></td></tr>
      ${o.inv ? `<tr><td style="padding:2px 6px;font-size:14px;color:#374151">${o.inv.paid ? 'Paid by' : 'To pay by'} invoice ${esc(o.inv.number)}</td><td style="padding:2px 6px;font-size:14px;text-align:right;color:#374151">${o.inv.paid ? 'Paid' : (o.inv.due ? 'Due ' + esc(o.inv.due) : '')}</td></tr>` : `
      ${depositDue > 0 ? `<tr><td style="padding:2px 6px;font-size:14px;color:#374151">Deposit${standardDeposit ? ` (${formatMoney(DEPOSIT_REQUEST_AMOUNT)} × ${games} game${games === 1 ? '' : 's'})` : ''}</td><td style="padding:2px 6px;font-size:14px;text-align:right;color:#374151">${formatMoney(Math.min(depositDue, total))}</td></tr>` : ''}
      <tr><td style="padding:2px 6px;font-size:14px;color:#374151">Balance due on the day</td><td style="padding:2px 6px;font-size:14px;text-align:right;color:#374151">${formatMoney(balance)}</td></tr>`}
    </table>
    ${o.inv ? invoicePayBox(o.inv) : depositBox}
    ${o.invoiceUrl && !o.inv ? invoiceBox(o.invoiceUrl) : ''}

    <hr style="border:none;border-top:1px solid #e5e7eb;margin:20px 0">
    ${o.inv ? '' : PAYMENT_OPTIONS}

    ${isHire ? '' : `<h2 style="font-size:15px;color:#111827;margin:0 0 8px">${hereTitle}</h2>
    <p style="font-size:14px;margin:0 0 4px"><strong>Where should I come?</strong></p>
    <p style="font-size:14px;color:#374151;margin:0 0 12px">${VENUE_ADDRESS}. Look for the pathway sign with Beyond the Box on it.</p>

    <p style="font-size:14px;margin:0 0 4px"><strong>What time should I arrive?</strong></p>
    <p style="font-size:14px;color:#374151;margin:0 0 12px">Briefing starts at your booking time — doors open 5 minutes before. Please arrive a few minutes before the first game.</p>

    <p style="font-size:14px;margin:0 0 4px"><strong>Can numbers change?</strong></p>
    <p style="font-size:14px;color:#374151;margin:0 0 12px">Yes — just let us know. Extra guests can pay on the day. If fewer people come, we charge for at least 4 players per room booked (e.g. 8 for two rooms), because each room needs its own game master. If your numbers drop, tell us at least 48 hours ahead and we can change your booking to fewer rooms.</p>`}${hireHtml ? (isHire ? '' : '\n    ') + hireHtml : ''}
    ${SIGN_OFF}
  </div>`
  return { html, total }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const resendKey = Deno.env.get('RESEND_API_KEY')

    const authHeader = req.headers.get('Authorization') || ''
    if (authHeader !== `Bearer ${serviceKey}`) return json({ error: 'Unauthorized' }, 401)

    const admin = createClient(supabaseUrl, serviceKey)
    const body = await req.json()
    const bookingId = body.booking_id as string
    const preview = body.preview === true
    const force = body.force === true
    if (!bookingId) return json({ error: 'Missing booking_id' }, 400)

    const COLS = 'id, client_id, game_id, game_name, booking_date, slot_time, players_booked, total_amount, deposit_amount, deposit_paid, deposit_method, skip_confirmation_email, confirmation_email_sent_at, status, group_booking_id, addons, hire_extras, gm_fee, travel_fee, play_location, venue_address, time_tbc, gm_attends, dropoff_method, dropoff_time, pickup_method, pickup_time, created_at, public_token'
    const { data: booking, error: bErr } = await admin.from('game_bookings').select(COLS).eq('id', bookingId).maybeSingle()
    if (bErr) return json({ error: bErr.message }, 500)
    if (!booking) return json({ error: 'Booking not found' }, 404)

    if (!preview) {
      if (booking.skip_confirmation_email && !force) return json({ ok: true, skipped: 'flagged_no_email' })
      if (booking.confirmation_email_sent_at && !force) return json({ ok: true, skipped: 'already_sent' })
      if (booking.status && booking.status !== 'confirmed') return json({ ok: true, skipped: 'status_' + booking.status })
    }
    if (!resendKey && !preview) return json({ error: 'RESEND_API_KEY not configured yet' }, 500)

    // Package? Gather every game in it. Only the first game (earliest time, then id) sends the email.
    let members: Row[] = [booking]
    if (booking.group_booking_id) {
      const { data: grp } = await admin.from('game_bookings').select(COLS).eq('group_booking_id', booking.group_booking_id).neq('status', 'cancelled')
      if (grp && grp.length > 1) {
        members = grp.sort((a: Row, b: Row) => String(a.slot_time).localeCompare(String(b.slot_time)) || String(a.id).localeCompare(String(b.id)))
        if (!preview && !force && members[0].id !== booking.id) return json({ ok: true, skipped: 'package_member_sent_by_first_game' })
        if (!preview && !force && members.some(m => m.confirmation_email_sent_at)) return json({ ok: true, skipped: 'already_sent' })
      }
    }
    const isPackage = members.length > 1

    const { data: client } = await admin.from('clients').select('first_name, last_name, email').eq('id', booking.client_id).maybeSingle()
    if (!client?.email && !preview) {
      console.error('No client email on file for booking', bookingId)
      return json({ ok: false, error: 'No client email on file — confirmation not sent' })
    }

    const gameIds = [...new Set(members.map(m => m.game_id))]
    const { data: gameRows } = await admin.from('games').select('id, duration, play_time_min, play_time_max, pricing_preset_id').in('id', gameIds)
    const durations: Record<string, number> = {}
    for (const g of gameRows || []) durations[g.id] = g.duration || 60
    // v1.10.0: play time ranges, and the owners' note about the time for hired-out games
    const playTimes: Record<string, string> = {}
    for (const g of gameRows || []) if (g.play_time_min && g.play_time_max && g.play_time_min !== g.play_time_max) playTimes[g.id] = `${g.play_time_min}–${g.play_time_max}`
    const hireTimes: Record<string, string> = {}
    if (members.some(m => m.play_location === 'hire')) {
      try {
        const { data: cfg } = await admin.from('settings').select('value').eq('key', 'btb_booking_config').maybeSingle()
        const notes = JSON.parse(cfg?.value || '{}').hireNotes || {}
        for (const id of gameIds) {
          const note = String(notes[id] || '').trim()
          const g = (gameRows || []).find((x: Row) => x.id === id)
          const mins = playTimes[id] || g?.play_time_max || g?.duration // v1.11.0: one play time (60) shows too, so 'a bit longer' makes sense
          if (note) hireTimes[id] = `${mins ? `Play time is about ${mins} minutes. ` : ''}${note}`
        }
      } catch (e) { console.error('Hire notes not read:', (e as Error).message) } // the email still goes without them
    }

    // v1.12.0: two players pay less than three for this game (The Cube), so its smallest charge is for 2, not 3
    let twoPayLess = false, oneCanPlay = false // v1.12.1: one person can play, for what two pay
    if (!isPackage && booking.play_location !== 'hire') {
      try {
        const { data: cfg } = await admin.from('settings').select('value').eq('key', 'btb_booking_config').maybeSingle()
        const c = JSON.parse(cfg?.value || '{}')
        const preset = (gameRows || []).find((x: Row) => x.id === booking.game_id)?.pricing_preset_id
        const tiers = c.gamePriceTiers?.[booking.game_id] || (c.pricingPresets || []).find((x: Row) => x.id === preset)?.tiers
        const price = (n: number) => { const t = (Array.isArray(tiers) ? tiers : []).find((x: Row) => n >= Number(x.min) && n <= Number(x.max)); return t ? n * Number(t.pp) : NaN }
        twoPayLess = price(2) > 0 && price(2) < price(3)
        oneCanPlay = twoPayLess && price(1) === price(2)
      } catch (e) { console.error('Prices not read:', (e as Error).message) } // the email still goes, with the usual words
    }

    const dateDisplay = formatDate(booking.booking_date)
    // v1.7.0: is this booking/package already on a sent (or paid) invoice?
    let inv: InvInfo | null = null
    if (booking.client_id) {
      const ids = new Set(members.map(m => String(m.id)))
      const { data: invs } = await admin.from('invoices').select('invoice_number, status, total, due_date, booking_ids, group_booking_id, bill_email, created_at')
        .eq('client_id', booking.client_id).in('status', ['sent', 'paid']).order('created_at', { ascending: false })
      const hit = (invs || []).find((i: Row) =>
        (booking.group_booking_id && i.group_booking_id === booking.group_booking_id) ||
        parseList(i.booking_ids).some((x: unknown) => ids.has(String(x))))
      if (hit) inv = { number: hit.invoice_number, total: Number(hit.total || 0), due: hit.due_date ? formatDate(hit.due_date) : '', paid: hit.status === 'paid', email: hit.bill_email || '' }
    }
    const invoiceUrl = `${PUBLIC_BASE}invoice_request.html?b=${booking.id}&t=${booking.public_token}`
    let html: string, subject: string
    const invites: string[] = []
    if (isPackage) {
      html = buildPackageHtml({ firstName: client?.first_name || '', dateDisplay, rows: members, durations, invoiceUrl, inv, hireTimes }).html
      subject = '🔑 Your Beyond the Box booking is confirmed!'
      const here = members.filter(m => m.play_location !== 'hire')
      if (here.length) {
        const start = here.map(m => m.slot_time).sort()[0]
        const end = Math.max(...here.map(m => toMins(m.slot_time) + (durations[m.game_id] || 60)))
        invites.push(buildIcs({ uid: booking.group_booking_id, gameName: here.map(m => m.game_name).join(' + '), dateStr: here[0].booking_date, startTime: start, durationMins: end - toMins(start), address: VENUE_ADDRESS }))
      }
    } else {
      html = buildEmailHtml({
        firstName: client?.first_name || '',
        gameName: booking.game_name,
        dateDisplay,
        timeDisplay: booking.play_location === 'hire' && booking.time_tbc ? TBC_TEXT : formatTime(booking.slot_time),
        players: booking.players_booked,
        total: formatMoney(booking.total_amount),
        depositAmount: depositAsk(booking),
        depositPaid: !!booking.deposit_paid,
        depositMethod: booking.deposit_method,
        invoiceUrl,
        inv,
        playTime: playTimes[booking.game_id],
        hireTime: booking.play_location === 'hire' ? hireTimes[booking.game_id] : undefined,
        hire: booking.play_location === 'hire' ? booking : null,
        twoPayLess,
        oneCanPlay,
      })
      subject = '🔑 Your Beyond the Box booking is confirmed!'
      if (booking.play_location !== 'hire') invites.push(buildIcs({ uid: booking.id, gameName: booking.game_name, dateStr: booking.booking_date, startTime: booking.slot_time, durationMins: durations[booking.game_id] || 60, address: VENUE_ADDRESS }))
    }
    // v1.11.0: hired-out games: an invite at the venue for each set of games going out together
    hireGroups(members).forEach((g, i) => invites.push(buildHireIcs({
      uid: `${isPackage ? booking.group_booking_id : booking.id}-hire${i ? i + 1 : ''}`, gameName: g.map(m => m.game_name).join(' + '),
      dateStr: g[0].booking_date, startTime: g[0].slot_time, durationMins: Math.max(...g.map(m => durations[m.game_id] || 60)),
      tbc: !!g[0].time_tbc, address: g[0].venue_address || '', details: hireLines(g[0], g.length > 1).map(l => l.a),
    })))

    if (preview) return json({ ok: true, preview: true, subject, to: client?.email || null, html, version: BUILD_VERSION, invoice: inv?.number || null })

    const sendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Beyond the Box Bookings <enquiries@mail.btbescaperooms.co.nz>',
        to: [client!.email],
        subject,
        html,
        attachments: invites.map((x, i) => ({ filename: i ? `booking-${i + 1}.ics` : 'booking.ics', content: utf8ToBase64(x) })),
      }),
    })
    const sendData = await sendRes.json()
    if (!sendRes.ok) {
      console.error('Resend error:', JSON.stringify(sendData))
      return json({ error: sendData?.message || 'Resend error' }, 502)
    }

    await admin.from('game_bookings').update({ confirmation_email_sent_at: new Date().toISOString() }).in('id', members.map(m => m.id))

    if (booking.client_id) {
      await admin.from('client_interactions').insert({
        client_id: booking.client_id,
        type: 'email',
        direction: 'outbound',
        subject: subject,
        from_email: 'enquiries@mail.btbescaperooms.co.nz',
        content: isPackage
          ? `Package confirmation sent: ${members.map(m => m.game_name).join(' + ')} on ${booking.booking_date}`
          : `Booking confirmation sent: ${booking.game_name} on ${booking.booking_date}`,
        to_do: false,
        to_do_done: false,
      })
    }

    return json({ ok: true, id: sendData?.id, version: BUILD_VERSION, package: isPackage })
  } catch (e) {
    console.error('btb-booking-confirmation error:', (e as Error).message)
    return json({ error: (e as Error).message }, 500)
  }
})
