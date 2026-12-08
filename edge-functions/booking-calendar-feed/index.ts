// booking-calendar-feed (v1.0.0 - 2026-12-08)
//
// Phone calendar links for BtB bookings. An iPhone (or any calendar app) subscribes to:
//   https://dcksohetvlonijtcbjwe.supabase.co/functions/v1/booking-calendar-feed?t=<token>&c=mine
//   https://dcksohetvlonijtcbjwe.supabase.co/functions/v1/booking-calendar-feed?t=<token>&c=all
// The token is the person's secret code from staff_calendar_feeds (shown in the Staff Portal,
// My profile > Phone calendar). There is no login (calendar apps can't log in), so the long
// secret token in the link is the only protection: verify_jwt is OFF for this function.
//
//   c=mine -> bookings this person is assigned to as GM
//   c=all  -> every booking (owners only)
//
// Read only: nothing here changes any booking. The calendar is built fresh from the app
// each time the phone checks, so it can't get out of step.
// Cancelled bookings are shown as "CANCELLED - ..." and marked as free time.
// Abandoned bookings, enquiries and waitlist entries are left out.
// Every event UID ends with "@btb-bookings" so sync-calendar-availability (v5+) can skip
// these events if they ever come back in through someone's personal calendar feed (24me).

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const NZ_TZ = "Pacific/Auckland";
const DAYS_BACK = 60;
const DAYS_AHEAD = 400;
const LEAVE_OUT = ["abandoned", "enquiry", "waitlist"];
const UID_SUFFIX = "@btb-bookings";

function dbHeaders() {
  return { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` };
}

async function db(path: string) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { headers: dbHeaders() });
  if (!r.ok) throw new Error(`${path.split("?")[0]} ${r.status}: ${await r.text()}`);
  return await r.json();
}

// ---------- time helpers (NZ local -> UTC) ----------
function nzOffsetMinutes(utcDate: Date): number {
  const dtf = new Intl.DateTimeFormat("en-US", { timeZone: NZ_TZ, timeZoneName: "shortOffset" });
  const part = dtf.formatToParts(utcDate).find((p) => p.type === "timeZoneName");
  const m = part?.value.match(/GMT([+-]\d+)(?::?(\d+))?/);
  if (!m) return 0;
  const h = parseInt(m[1], 10);
  const mi = m[2] ? parseInt(m[2], 10) : 0;
  return h * 60 + (h < 0 ? -mi : mi);
}
function nzLocalToUTC(date: string, time: string): Date {
  const [y, mo, d] = date.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  const guess = Date.UTC(y, mo - 1, d, h, mi || 0, 0);
  const off = nzOffsetMinutes(new Date(guess));
  return new Date(guess - off * 60000);
}
function nzTodayStr(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: NZ_TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
function addDays(date: string, n: number): string {
  const [y, mo, d] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, mo - 1, d + n));
  return t.toISOString().slice(0, 10);
}
function icsUTC(d: Date): string {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}
function icsDate(date: string): string {
  return date.replace(/-/g, "");
}
function toMinutes(t: string | null): number | null {
  if (!t) return null;
  const [h, m] = t.split(":").map(Number);
  return isNaN(h) ? null : h * 60 + (m || 0);
}
function hhmm12(t: string | null): string {
  const m = toMinutes(t);
  if (m === null) return "";
  const h = Math.floor(m / 60), mi = m % 60;
  return `${((h + 11) % 12) + 1}:${String(mi).padStart(2, "0")}${h < 12 ? "am" : "pm"}`;
}

// ---------- ICS text helpers ----------
function esc(s: unknown): string {
  return String(s ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\n|\r/g, "\\n");
}
// Fold lines at 75 bytes (UTF-8 safe, never splits an emoji).
function fold(line: string): string {
  const enc = new TextEncoder();
  const out: string[] = [];
  let cur = "", bytes = 0;
  for (const ch of line) {
    const b = enc.encode(ch).length;
    if (bytes + b > (out.length ? 74 : 75)) { out.push(cur); cur = ""; bytes = 0; }
    cur += ch; bytes += b;
  }
  out.push(cur);
  return out.join("\r\n ");
}

function parseIds(v: unknown): string[] {
  if (!v) return [];
  if (Array.isArray(v)) return v.map(String);
  try { const p = JSON.parse(String(v)); return Array.isArray(p) ? p.map(String) : []; } catch { return []; }
}

function textResponse(msg: string, status: number) {
  return new Response(msg, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

Deno.serve(async (req: Request) => {
  try {
    const url = new URL(req.url);
    const token = (url.searchParams.get("t") || "").trim();
    const which = url.searchParams.get("c") === "all" ? "all" : "mine";
    if (!/^[0-9a-f-]{36}$/i.test(token)) return textResponse("Calendar link not found.", 404);

    const feeds = await db(`staff_calendar_feeds?token=eq.${token}&select=staff_id`);
    if (!feeds.length) return textResponse("Calendar link not found.", 404);
    const staffId: string = feeds[0].staff_id;

    const staffRows = await db(`staff?select=id,name,active,is_owner`);
    const me = staffRows.find((s: any) => s.id === staffId);
    if (!me || me.active === false) return textResponse("Calendar link not found.", 404);
    if (which === "all" && !me.is_owner) return textResponse("This calendar is for owners only.", 403);
    const staffName = new Map<string, string>(staffRows.map((s: any) => [s.id, s.name]));

    const today = nzTodayStr();
    const from = addDays(today, -DAYS_BACK), to = addDays(today, DAYS_AHEAD);
    const cols = "id,client_id,game_id,game_name,booking_date,slot_time,players_booked,assigned_staff_ids,status,occasion,name_of_special_person,notes_when_booked,play_location,venue_address,pickup_time,dropoff_time,time_tbc,group_booking_id,updated_at,created_at";
    const leaveOut = `(${LEAVE_OUT.join(",")})`;
    let bookings: any[] = await db(`game_bookings?select=${cols}&booking_date=gte.${from}&booking_date=lte.${to}&or=(status.is.null,status.not.in.${leaveOut})&order=booking_date,slot_time`);

    if (which === "mine") bookings = bookings.filter((b) => parseIds(b.assigned_staff_ids).includes(staffId));

    const games = await db(`games?select=id,name,duration,icon,hire_period_hours`);
    const gameById = new Map<string, any>(games.map((g: any) => [g.id, g]));

    const clientIds = [...new Set(bookings.map((b) => b.client_id).filter(Boolean))];
    const clientById = new Map<string, any>();
    for (let i = 0; i < clientIds.length; i += 150) {
      const chunk = clientIds.slice(i, i + 150);
      const rows = await db(`clients?select=id,first_name,last_name,phone,company&id=in.(${chunk.join(",")})`);
      for (const c of rows) clientById.set(c.id, c);
    }

    const calName = which === "all" ? "BtB – All bookings" : `BtB – ${me.name}'s games`;
    const lines: string[] = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//BtB Escape Rooms//Booking calendar 1.0.0//EN",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      `X-WR-CALNAME:${esc(calName)}`,
      `X-WR-TIMEZONE:${NZ_TZ}`,
      "REFRESH-INTERVAL;VALUE=DURATION:PT15M",
      "X-PUBLISHED-TTL:PT15M",
    ];
    const stamp = icsUTC(new Date());

    for (const b of bookings) {
      const g = gameById.get(b.game_id) || {};
      const c = clientById.get(b.client_id) || null;
      const custName = c ? `${c.first_name || ""} ${c.last_name || ""}`.trim() : "";
      const gameName = b.game_name || g.name || "Booking";
      const icon = g.icon && !/^https?:/i.test(g.icon) ? `${g.icon} ` : "";
      const isHire = b.play_location === "hire";
      const players = b.players_booked ? ` (${b.players_booked})` : "";
      const status = String(b.status || "");

      let prefix = "";
      if (status === "cancelled") prefix = "CANCELLED – ";
      else if (status === "group_request") prefix = "GROUP REQUEST – ";
      else if (status === "requested" || status === "time_request") prefix = "REQUEST – ";
      else if (status === "no_show") prefix = "NO SHOW – ";
      const summary = `${prefix}${icon}${isHire ? "Hire: " : ""}${gameName}${custName ? " – " + custName : ""}${players}`;

      const gmIds = parseIds(b.assigned_staff_ids);
      const gmNames = gmIds.map((id) => staffName.get(id) || "?");
      const desc: string[] = [];
      if (custName) desc.push(`Customer: ${custName}${c?.company ? " (" + c.company + ")" : ""}`);
      if (c?.phone) desc.push(`Phone: ${c.phone}`);
      if (b.players_booked) desc.push(`Players: ${b.players_booked}`);
      desc.push(`GM: ${gmNames.length ? gmNames.join(", ") : "needs a GM"}`);
      if (b.occasion) desc.push(`Occasion: ${b.occasion}${b.name_of_special_person ? " – " + b.name_of_special_person : ""}`);
      if (isHire) {
        if (b.venue_address) desc.push(`Venue: ${b.venue_address}`);
        if (b.dropoff_time) desc.push(`Drop-off: ${hhmm12(b.dropoff_time)}`);
        if (b.pickup_time) desc.push(`Pick-up: ${hhmm12(b.pickup_time)}`);
      }
      if (b.time_tbc) desc.push("Time to be confirmed");
      if (b.notes_when_booked) desc.push(`Notes: ${b.notes_when_booked}`);
      if (status && status !== "confirmed" && status !== "completed") desc.push(`Status: ${status.replace(/_/g, " ")}`);

      lines.push("BEGIN:VEVENT");
      lines.push(`UID:${b.id}${UID_SUFFIX}`);
      lines.push(`DTSTAMP:${stamp}`);
      const startMin = toMinutes(b.slot_time);
      if (startMin === null || b.time_tbc) {
        lines.push(`DTSTART;VALUE=DATE:${icsDate(b.booking_date)}`);
        lines.push(`DTEND;VALUE=DATE:${icsDate(addDays(b.booking_date, 1))}`);
      } else {
        const start = nzLocalToUTC(b.booking_date, b.slot_time);
        let lengthMin = Number(g.duration) || 60;
        if (isHire) {
          const pick = toMinutes(b.pickup_time);
          if (pick !== null && pick > startMin) lengthMin = pick - startMin;
          else if (g.hire_period_hours) lengthMin = Math.round(Number(g.hire_period_hours) * 60);
        }
        const end = new Date(start.getTime() + lengthMin * 60000);
        lines.push(`DTSTART:${icsUTC(start)}`);
        lines.push(`DTEND:${icsUTC(end)}`);
      }
      lines.push(`SUMMARY:${esc(summary)}`);
      lines.push(`DESCRIPTION:${esc(desc.join("\n"))}`);
      if (isHire && b.venue_address) lines.push(`LOCATION:${esc(b.venue_address)}`);
      if (status === "cancelled") lines.push("TRANSP:TRANSPARENT");
      const changed = b.updated_at || b.created_at;
      if (changed) { try { lines.push(`LAST-MODIFIED:${icsUTC(new Date(changed + (String(changed).match(/[Z+]/) ? "" : "Z")))}`); } catch { /* skip */ } }
      lines.push("END:VEVENT");
    }
    lines.push("END:VCALENDAR");

    const body = lines.map(fold).join("\r\n") + "\r\n";
    return new Response(body, {
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": `inline; filename="btb-${which}.ics"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.log(`[booking-calendar-feed] error: ${String(err)}`);
    return textResponse("Calendar is not available right now.", 500);
  }
});
