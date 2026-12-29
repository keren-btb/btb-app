package nz.co.btbescaperooms.widgets

import android.content.Context
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.update
import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime

data class Shift(val start: LocalTime?, val end: LocalTime?, val name: String, val standby: Boolean)

data class Booking(
    val time: LocalTime?,
    val game: String,
    val who: String,
    val players: Int,
    val gms: String,
    val pay: String, // Money.PAID, DEPOSIT_PAID, NOT_PAID, or "" (no price). For a package: the whole package.
    val done: Boolean,
    val group: String = "", // group_booking_id: games booked together as one package share it
)

/** One day's shifts and games. */
data class Day(val date: String, val shifts: List<Shift>, val bookings: List<Booking>) {
    val localDate: LocalDate get() = LocalDate.parse(date)

    /** Nothing left to do: every shift has ended, and every game is done or started over an hour and a half ago. */
    fun isOver(now: LocalTime): Boolean =
        shifts.all { it.end != null && !it.end.isAfter(now) } &&
            bookings.all { it.done || (it.time != null && it.time.toSecondOfDay() + 90 * 60 <= now.toSecondOfDay()) }

    fun toJson(): JSONObject = JSONObject().put("date", date)
        .put("shifts", JSONArray().apply {
            shifts.forEach {
                put(JSONObject().put("start", it.start?.toString() ?: JSONObject.NULL)
                    .put("end", it.end?.toString() ?: JSONObject.NULL)
                    .put("name", it.name).put("standby", it.standby))
            }
        })
        .put("bookings", JSONArray().apply {
            bookings.forEach {
                put(JSONObject().put("time", it.time?.toString() ?: JSONObject.NULL)
                    .put("game", it.game).put("who", it.who).put("players", it.players)
                    .put("gms", it.gms).put("pay", it.pay).put("done", it.done).put("group", it.group))
            }
        })

    companion object {
        fun fromJson(o: JSONObject): Day {
            val sh = o.optJSONArray("shifts") ?: JSONArray()
            val bk = o.optJSONArray("bookings") ?: JSONArray()
            return Day(
                o.optString("date"),
                (0 until sh.length()).map { i ->
                    val x = sh.getJSONObject(i)
                    Shift(Btb.parseTime(x.optString("start")), Btb.parseTime(x.optString("end")),
                        x.optString("name"), x.optBoolean("standby"))
                },
                (0 until bk.length()).map { i ->
                    val x = bk.getJSONObject(i)
                    Booking(Btb.parseTime(x.optString("time")), x.optString("game"), x.optString("who"),
                        x.optInt("players"), x.optString("gms"), x.optString("pay"), x.optBoolean("done"),
                        x.optString("group"))
                },
            )
        }
    }
}

/** What the widgets show. Saved on the phone, so widgets draw at once and still show something offline. */
data class Snapshot(
    val signedIn: Boolean,
    val updatedAt: Long,
    val date: String,
    val isOwner: Boolean,
    val shifts: List<Shift>,
    val bookings: List<Booking>,
    val depositsDue: Int,
    val requests: Int,
    val messages: Int,
    val jobs: Int,
    val error: String?,
    val tomorrow: Day? = null,
) {
    fun isToday(now: Long): Boolean = date == Instant.ofEpochMilli(now).atZone(Btb.NZ).toLocalDate().toString()

    /** More than an hour since the last good update, or from another day: the widgets say OUT OF DATE. */
    fun isOld(now: Long): Boolean =
        updatedAt != 0L && (now - updatedAt >= OLD_AFTER_MS || updatedAt - now > OLD_AFTER_MS || !isToday(now))

    /** "Tue 10:22am": always with the day, so it stays true even if the phone stops redrawing the widget. */
    fun asAt(): String = Btb.dayTime(updatedAt)

    /** The saved list for a date. After midnight, last night's "tomorrow" is today's list until the next update. */
    fun day(on: LocalDate): Day? = when (on.toString()) {
        date -> Day(date, shifts, bookings)
        tomorrow?.date -> tomorrow
        else -> null
    }

    /** The next game still to start: today's, or else tomorrow's first one. */
    fun upNext(now: Long): Pair<LocalDate, Booking>? {
        val t = Instant.ofEpochMilli(now).atZone(Btb.NZ)
        val today = t.toLocalDate()
        day(today)?.bookings
            ?.firstOrNull { !it.done && it.time != null && !it.time.isBefore(t.toLocalTime().minusMinutes(5)) }
            ?.let { return today to it }
        val next = today.plusDays(1)
        return day(next)?.bookings?.firstOrNull { it.time != null }?.let { next to it }
    }

    fun toJson(): String = JSONObject()
        .put("updatedAt", updatedAt).put("date", date).put("isOwner", isOwner)
        .put("depositsDue", depositsDue).put("requests", requests)
        .put("messages", messages).put("jobs", jobs).put("error", error ?: JSONObject.NULL)
        .put("shifts", Day(date, shifts, bookings).toJson().getJSONArray("shifts"))
        .put("bookings", Day(date, shifts, bookings).toJson().getJSONArray("bookings"))
        .put("tomorrow", tomorrow?.toJson() ?: JSONObject.NULL)
        .toString()

    companion object {
        const val OLD_AFTER_MS = 60 * 60 * 1000L

        fun empty(signedIn: Boolean, error: String? = null) = Snapshot(
            signedIn, 0, "", false, emptyList(), emptyList(), -1, -1, -1, -1, error
        )

        fun fromJson(s: String): Snapshot {
            val o = JSONObject(s)
            val today = Day.fromJson(o)
            return Snapshot(
                signedIn = true,
                updatedAt = o.optLong("updatedAt"),
                date = o.optString("date"),
                isOwner = o.optBoolean("isOwner"),
                shifts = today.shifts,
                bookings = today.bookings,
                depositsDue = o.optInt("depositsDue", -1),
                requests = o.optInt("requests", -1),
                messages = o.optInt("messages", -1),
                jobs = o.optInt("jobs", -1),
                error = if (o.isNull("error")) null else o.optString("error"),
                tomorrow = o.optJSONObject("tomorrow")?.let { Day.fromJson(it) },
            )
        }
    }
}

object Store {
    private const val PREFS = "btb_widgets"

    /** Goes up by one whenever the widgets should read the saved data again. */
    private val _changes = MutableStateFlow(0)
    val changes: StateFlow<Int> = _changes

    fun redraw() = _changes.update { it + 1 }

    fun load(context: Context): Snapshot {
        if (!Api.isSignedIn(context)) return Snapshot.empty(false)
        val s = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("snapshot", null)
            ?: return Snapshot.empty(true)
        return try { Snapshot.fromJson(s) } catch (e: Exception) { Snapshot.empty(true) }
    }

    fun save(context: Context, snap: Snapshot) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putString("snapshot", snap.toJson()).apply()
    }

    /** Keep the last good data, but note that this update failed. */
    fun saveError(context: Context, message: String, started: Long) {
        val old = load(context)
        if (old.updatedAt >= started) return // another update got through while this one was failing
        save(context, old.copy(error = message))
    }

    /** The last try, whether it worked or not: shown on the Widget sign-in screen. */
    fun noteTry(context: Context, at: Long, how: String, result: String) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putString("last_try", "${Btb.dayTime(at)}, $how: $result").apply()
    }

    fun lastTry(context: Context): String? =
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("last_try", null)

    fun clear(context: Context) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().clear().apply()
    }
}

/** Reads today's BtB information, using the same filters as the front desk screen. */
object Loader {
    private val NOT_A_GAME = "cancelled,abandoned,group_request,enquiry,waitlist,requested,time_request"

    fun load(context: Context): Snapshot {
        val todayDate = LocalDate.now(Btb.NZ)
        val today = todayDate.toString()
        val tomorrow = todayDate.plusDays(1).toString()
        val me = Api.staffId(context)
        val owner = Api.isOwner(context)

        // Staff names, for shifts and GMs. Like the front desk: the database's staff_names() first (game
        // masters can only read their own staff row), then the staff table (owners and managers).
        val names = HashMap<String, String>()
        fun addNames(rows: Any?) {
            if (rows !is JSONArray) return
            for (i in 0 until rows.length()) {
                val s = rows.optJSONObject(i) ?: continue
                val id = s.optString("id")
                val n = s.optString("name")
                if (id.isNotBlank() && n.isNotBlank() && n != "null") names[id] = n
            }
        }
        try { addNames(Api.rpc(context, "staff_names")) } catch (e: ApiException) { if (e.status == 401) throw e } catch (_: Exception) { }
        try { addNames(Api.getJson(context, "staff?select=id,name")) } catch (e: ApiException) { if (e.status == 401) throw e } catch (_: Exception) { }
        // First names only on the widgets (Jorja Mayo shows as Jorja). Two staff with the same first name get
        // their last initial too.
        val short = shortNames(names)
        fun nameOf(id: String) = if (id == me) "You" else short[id]?.takeIf { it.isNotBlank() } ?: "Staff"

        // Shifts today and tomorrow (joined up when one runs straight into the next, like the front desk does).
        val rawShifts = Api.getJson(
            context,
            "assigned_shifts?shift_date=in.($today,$tomorrow)&status=neq.open&staff_id=not.is.null" +
                "&order=custom_start_time&select=shift_date,staff_id,custom_start_time,custom_end_time,is_standby"
        ) as JSONArray
        data class S(val id: String, val start: LocalTime, var end: LocalTime?, val standby: Boolean)
        fun shiftsOn(date: String): List<Shift> {
            val merged = ArrayList<S>()
            for (i in 0 until rawShifts.length()) {
                val r = rawShifts.getJSONObject(i)
                if (r.optString("shift_date").take(10) != date) continue
                val start = Btb.parseTime(r.optString("custom_start_time")) ?: continue
                val end = Btb.parseTime(r.optString("custom_end_time"))
                val id = r.optString("staff_id")
                val standby = r.optBoolean("is_standby", false)
                val prev = merged.find { it.id == id && it.standby == standby && it.end == start }
                if (prev != null) prev.end = end else merged.add(S(id, start, end, standby))
            }
            merged.sortBy { it.start }
            // People on exactly the same shift share one line, e.g. "11:00–1:00  Joolz, Jorja".
            return groupShifts(merged.map { ShiftPart(it.id, it.start, it.end, it.standby) }, me, ::nameOf)
        }

        // The usual deposit (Settings > Booking config), for bookings with no deposit amount saved.
        val defaultDeposit = try {
            val rows = Api.getJson(context, "settings?key=eq.btb_booking_config&select=value") as JSONArray
            Money.defaultDeposit(if (rows.length() > 0) rows.getJSONObject(0).opt("value") else null)
        } catch (e: ApiException) { if (e.status == 401) throw e; 35.0 } catch (_: Exception) { 35.0 }

        // Today's and tomorrow's games.
        val raw = Api.getJson(
            context,
            "game_bookings?booking_date=in.($today,$tomorrow)&status=not.in.($NOT_A_GAME)&order=booking_date,slot_time" +
                "&select=game_name,booking_date,status,source,slot_time,time_tbc,players_booked,assigned_staff_ids," +
                "total_amount,deposit_amount,deposit_paid,payments,done,group_booking_id," +
                "clients(first_name,last_name)"
        ) as JSONArray
        // Games booked together (a package) share a group_booking_id. Their Paid badge is worked out for the
        // whole package, because the deposit and payments are usually saved on the first game only.
        fun groupOf(b: JSONObject) = b.optString("group_booking_id").takeIf { it.isNotBlank() && it != "null" } ?: ""
        val allGames = (0 until raw.length()).map { raw.getJSONObject(it) }
        fun gamesOn(date: String) = allGames.filter { it.optString("booking_date").take(10) == date }
        val packages = allGames.filter { groupOf(it).isNotEmpty() }.groupBy { groupOf(it) }.filterValues { it.size > 1 }
        fun bookingsOn(date: String) = gamesOn(date).map { b ->
            val c = b.optJSONObject("clients")
            val who = cleanName(c?.let {
                cleanName(it.optString("last_name")).takeIf { s -> s.isNotBlank() }
                    ?: it.optString("first_name")
            } ?: "")
            val gms = staffIds(b).joinToString(", ") { nameOf(it) }
            val group = groupOf(b)
            val members = packages[group]
            Booking(
                time = if (b.optBoolean("time_tbc")) null else Btb.parseTime(b.optString("slot_time")),
                game = b.optString("game_name", "Game"),
                who = who,
                players = b.optInt("players_booked", 0),
                gms = gms,
                pay = if (members != null) Money.packageBadge(members, defaultDeposit) else Money.badge(b, defaultDeposit),
                done = b.optBoolean("done", false),
                group = group,
            )
        }

        // The "Needs you" numbers. Each is read on its own: if one isn't allowed for this login it shows "–".
        fun safeCount(path: String) = try { Api.count(context, path) } catch (e: ApiException) {
            if (e.status == 401) throw e else -1
        }
        // Deposits not paid today: the same test as the front desk (no deposit asked for, something already
        // paid, or a walk-in today: not counted).
        val depositsDue = gamesOn(today).count { Money.depositIsOwed(it, today) }
        val requests = safeCount(
            "game_bookings?booking_date=gte.$today&status=in.(requested,time_request,group_request)&select=id"
        )
        val messages = safeCount(
            "client_interactions?direction=eq.inbound&to_do=eq.true&to_do_done=eq.false&select=id"
        )
        val jobs = try {
            val path = if (owner) "cl_todos?status=eq.open&owners_only=eq.true&select=due_date,remind_days"
            // Staff: the staff jobs the front desk lists, given to them or to nobody.
            else "cl_todos?status=eq.open&owners_only=eq.false&" +
                (if (me != null) "or=(assigned_staff_id.is.null,assigned_staff_id.eq.$me)" else "assigned_staff_id=is.null") +
                "&select=due_date,remind_days"
            val rows = Api.getJson(context, path) as JSONArray
            val d = LocalDate.parse(today)
            (0 until rows.length()).count { i ->
                val r = rows.getJSONObject(i)
                jobShowsToday(r.optString("due_date"), r.optLong("remind_days", 0), d)
            }
        } catch (e: ApiException) {
            if (e.status == 401) throw e else -1
        }

        return Snapshot(
            signedIn = true,
            updatedAt = System.currentTimeMillis(),
            date = today,
            isOwner = owner,
            shifts = shiftsOn(today),
            bookings = bookingsOn(today),
            depositsDue = depositsDue,
            requests = requests,
            messages = messages,
            jobs = jobs,
            error = null,
            tomorrow = Day(tomorrow, shiftsOn(tomorrow), bookingsOn(tomorrow)),
        )
    }

    /** A customer name for the widget: no "null" and no dash or spaces in front ("-Revolution Electrical"). */
    fun cleanName(n: String?): String {
        if (n == null || n == "null") return ""
        return n.trimStart('-', '–', '—', ' ', '.').trim()
    }

    /** One person's (joined-up) shift, before shifts with the same times are put on one line. */
    data class ShiftPart(val id: String, val start: LocalTime?, val end: LocalTime?, val standby: Boolean)

    /**
     * Shifts with exactly the same start, end and standby share one line, in start-time order. Your own
     * shift on its own reads "You at BtB"; shared with others it reads "You, Joolz".
     */
    fun groupShifts(parts: List<ShiftPart>, me: String?, nameOf: (String) -> String): List<Shift> {
        val groups = LinkedHashMap<Triple<LocalTime?, LocalTime?, Boolean>, MutableList<String>>()
        for (p in parts) {
            val ids = groups.getOrPut(Triple(p.start, p.end, p.standby)) { ArrayList() }
            if (p.id !in ids) ids.add(p.id)
        }
        return groups.entries
            .sortedWith(compareBy(nullsLast<LocalTime>()) { it.key.first })
            .map { (k, ids) ->
                val mine = me != null && me in ids
                val others = ids.filter { it != me }.map(nameOf)
                val name = when {
                    mine && others.isEmpty() -> "You at BtB"
                    mine -> (listOf("You") + others).joinToString(", ")
                    else -> others.joinToString(", ")
                }
                Shift(k.first, k.second, name, k.third)
            }
    }

    /**
     * Staff first names for the widgets: "Jorja Mayo" becomes "Jorja". When two staff share a first name,
     * both get their last initial, e.g. "Sam K." and "Sam T.".
     */
    fun shortNames(full: Map<String, String>): Map<String, String> {
        fun first(n: String) = n.trim().split(Regex("\\s+")).first()
        val counts = full.values.groupingBy { first(it).lowercase() }.eachCount()
        return full.mapValues { (_, n) ->
            val words = n.trim().split(Regex("\\s+"))
            val f = words.first()
            if ((counts[f.lowercase()] ?: 0) > 1 && words.size > 1) "$f ${words.last().first().uppercaseChar()}." else f
        }
    }

    /** A booking's game masters. assigned_staff_ids is saved as text holding a JSON list, e.g. ["uuid"]. */
    fun staffIds(b: JSONObject): List<String> {
        val arr: JSONArray = b.optJSONArray("assigned_staff_ids") ?: try {
            JSONArray(b.optString("assigned_staff_ids").trim().takeIf { it.startsWith("[") } ?: "[]")
        } catch (_: Exception) { JSONArray() }
        return (0 until arr.length()).map { arr.optString(it) }.filter { it.isNotBlank() && it != "null" }
    }

    /** A job counts from (due date minus its remind days), or straight away when it has no due date. */
    fun jobShowsToday(due: String?, remindDays: Long, today: LocalDate): Boolean {
        if (due.isNullOrBlank() || due == "null") return true
        return try { !LocalDate.parse(due).minusDays(remindDays).isAfter(today) } catch (_: Exception) { true }
    }
}
