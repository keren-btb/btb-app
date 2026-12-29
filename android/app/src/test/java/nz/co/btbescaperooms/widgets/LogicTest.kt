package nz.co.btbescaperooms.widgets

import org.json.JSONArray
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.LocalDate
import java.time.LocalTime

/** Checks the parts of the app that don't need a phone. GitHub runs these before every build. */
class LogicTest {

    @Test fun signInWithFirstName() {
        assertEquals("keren@btbescaperooms.co.nz", Api.loginEmail("Keren"))
        assertEquals("keren@btbescaperooms.co.nz", Api.loginEmail("  keren "))
        assertEquals("someone@gmail.com", Api.loginEmail("Someone@Gmail.com"))
        assertEquals("", Api.loginEmail("   "))
    }

    @Test fun times() {
        assertEquals(LocalTime.of(14, 30), Btb.parseTime("14:30:00"))
        assertEquals(LocalTime.of(9, 0), Btb.parseTime("09:00"))
        assertNull(Btb.parseTime(null))
        assertNull(Btb.parseTime("null"))
        assertNull(Btb.parseTime("rubbish"))
        assertEquals("10:00", Btb.shiftTime(LocalTime.of(10, 0)))
        assertEquals("4:30", Btb.shiftTime(LocalTime.of(16, 30)))
        assertEquals("12:00", Btb.shiftTime(LocalTime.of(12, 0)))
        assertEquals("10:00am", Btb.bookingTime(LocalTime.of(10, 0)))
        assertEquals("2:30pm", Btb.bookingTime(LocalTime.of(14, 30)))
        assertEquals("12:15pm", Btb.bookingTime(LocalTime.of(12, 15)))
        assertEquals("Time TBC", Btb.bookingTime(null))
    }

    /** Tue 29 Dec 2026, New Zealand time. */
    private fun nz(h: Int, m: Int, day: Int = 29) =
        java.time.ZonedDateTime.of(2026, 12, day, h, m, 0, 0, Btb.NZ).toInstant().toEpochMilli()

    @Test fun saysWhenItIsOutOfDate() {
        val snap = Snapshot.empty(true).copy(updatedAt = nz(10, 22), date = "2026-12-29")
        assertEquals("Tue 10:22am", snap.asAt())
        assertFalse(snap.isOld(nz(10, 22)))
        assertFalse(snap.isOld(nz(11, 21)))
        assertTrue(snap.isOld(nz(11, 22)))
        assertTrue(snap.isOld(nz(20, 58)))
        // Just after midnight it's yesterday's list, however recent.
        val late = snap.copy(updatedAt = nz(23, 50))
        assertFalse(late.isOld(nz(23, 59)))
        assertTrue(late.isOld(nz(0, 5, day = 30)))
        assertFalse(late.isToday(nz(0, 5, day = 30)))
        // Nothing fetched yet is "Loading…", not out of date.
        assertFalse(Snapshot.empty(true).isOld(nz(12, 0)))
        // The phone's clock put back by a lot.
        assertTrue(snap.isOld(nz(8, 0)))
    }

    @Test fun tomorrowOnTheWidget() {
        val shift = Shift(LocalTime.of(10, 0), LocalTime.of(14, 0), "You at BtB", false)
        val wed = Day("2026-12-30", listOf(shift), listOf(booking(10, 30), booking(12, 0)))
        val snap = Snapshot.empty(true).copy(
            updatedAt = nz(10, 22), date = "2026-12-29", shifts = listOf(shift),
            bookings = listOf(booking(10, 30), booking(18, 30)), tomorrow = wed,
        )
        assertEquals(snap, Snapshot.fromJson(snap.toJson()))
        // The next game is today's while there is one, then tomorrow's first.
        assertEquals(LocalDate.of(2026, 12, 29) to LocalTime.of(18, 30), snap.upNext(nz(11, 0))?.let { it.first to it.second.time })
        assertEquals(LocalDate.of(2026, 12, 30) to LocalTime.of(10, 30), snap.upNext(nz(20, 0))?.let { it.first to it.second.time })
        assertNull(snap.copy(tomorrow = null).upNext(nz(20, 0)))
        // Tomorrow's first game counts even at the same time of day as now.
        assertEquals(LocalTime.of(10, 30), snap.upNext(nz(23, 0))?.second?.time)
        // Today is over once shifts have ended and the last game started an hour and a half ago.
        val today = snap.day(LocalDate.of(2026, 12, 29))!!
        assertFalse(today.isOver(LocalTime.of(13, 0)))
        assertFalse(today.isOver(LocalTime.of(19, 59)))
        assertTrue(today.isOver(LocalTime.of(20, 0)))
        assertTrue(Day("2026-12-29", emptyList(), emptyList()).isOver(LocalTime.of(8, 0)))
        assertFalse(Day("2026-12-29", emptyList(), listOf(booking(10, 0).copy(time = null))).isOver(LocalTime.of(23, 0)))
        // After midnight, the saved tomorrow is today's list, and it's marked out of date.
        assertEquals(wed, snap.day(LocalDate.of(2026, 12, 30)))
        assertTrue(snap.isOld(nz(0, 5, day = 30)))
        assertNull(snap.day(LocalDate.of(2026, 12, 31)))
        assertEquals("Wed 30 Dec", Btb.dayDate(LocalDate.of(2026, 12, 30)))
    }

    @Test fun phoneLimitNames() {
        assertEquals("no limits", PhoneLimits.levelName(5))
        assertEquals("no limits", PhoneLimits.levelName(10))
        assertEquals("strong limits (rarely used app)", PhoneLimits.levelName(40))
        assertEquals("strongest limits", PhoneLimits.levelName(45))
    }

    @Test fun customerNamesWithoutDash() {
        assertEquals("Revolution Electrical", Loader.cleanName("-Revolution Electrical"))
        assertEquals("Harrison", Loader.cleanName(" Harrison "))
        assertEquals("", Loader.cleanName("null"))
        assertEquals("", Loader.cleanName(null))
    }

    @Test fun packageBadgeCountsEveryGame() {
        val first = JSONObject().put("total_amount", "140").put("payments", "[{\"amount\":100}]")
        val second = JSONObject().put("total_amount", "245")
        assertEquals(Money.DEPOSIT_PAID, Money.packageBadge(listOf(first, second), 35.0))
        assertEquals(Money.NOT_PAID, Money.packageBadge(listOf(JSONObject().put("total_amount", "10"), second), 35.0))
        val paidAll = JSONObject().put("total_amount", "385").put("payments", "[{\"amount\":385}]")
        assertEquals(Money.PAID, Money.packageBadge(listOf(paidAll, JSONObject().put("total_amount", "0")), 35.0))
    }

    @Test fun savedPackageGroupComesBack() {
        val b = Booking(LocalTime.of(18, 0), "Sherlock", "Revolution Electrical", 6, "You", Money.NOT_PAID, false, "g1")
        val snap = Snapshot(true, 1, "2026-12-19", true, emptyList(), listOf(b), 0, 0, 0, 0, null)
        assertEquals("g1", Snapshot.fromJson(snap.toJson()).bookings[0].group)
    }

    @Test fun firstNamesOnly() {
        val short = Loader.shortNames(mapOf("j" to "Jorja Mayo", "z" to "Joolz", "a" to "Sam Kay", "b" to "sam  Tui"))
        assertEquals("Jorja", short["j"])
        assertEquals("Joolz", short["z"])
        assertEquals("Sam K.", short["a"])
        assertEquals("sam T.", short["b"])
    }

    @Test fun sameShiftsShareALine() {
        val t = { h: Int, m: Int -> LocalTime.of(h, m) }
        val names = mapOf("z" to "Joolz", "j" to "Jorja")
        val nameOf = { id: String -> if (id == "me") "You" else names[id] ?: "Staff" }
        val parts = listOf(
            Loader.ShiftPart("z", t(11, 0), t(13, 0), false),
            Loader.ShiftPart("j", t(11, 0), t(13, 0), false),
            Loader.ShiftPart("me", t(12, 0), t(12, 45), false),
            Loader.ShiftPart("me", t(15, 0), t(18, 30), false),
            Loader.ShiftPart("j", t(15, 0), t(18, 30), true),
        )
        val out = Loader.groupShifts(parts, "me", nameOf)
        assertEquals(listOf("Joolz, Jorja", "You at BtB", "You at BtB", "Jorja"), out.map { it.name })
        assertTrue(out[3].standby)
        val shared = Loader.groupShifts(listOf(
            Loader.ShiftPart("z", t(10, 0), t(12, 0), false),
            Loader.ShiftPart("me", t(10, 0), t(12, 0), false),
        ), "me", nameOf)
        assertEquals(listOf("You, Joolz"), shared.map { it.name })
    }

    @Test fun gameMastersFromTextOrList() {
        assertEquals(listOf("a", "b"), Loader.staffIds(JSONObject().put("assigned_staff_ids", "[\"a\",\"b\"]")))
        assertEquals(listOf("a"), Loader.staffIds(JSONObject().put("assigned_staff_ids", JSONArray().put("a"))))
        assertEquals(emptyList<String>(), Loader.staffIds(JSONObject().put("assigned_staff_ids", "[]")))
        assertEquals(emptyList<String>(), Loader.staffIds(JSONObject().put("assigned_staff_ids", JSONObject.NULL)))
        assertEquals(emptyList<String>(), Loader.staffIds(JSONObject()))
        assertEquals(emptyList<String>(), Loader.staffIds(JSONObject().put("assigned_staff_ids", "not a list")))
    }

    @Test fun jobsCountFromTheirRemindDay() {
        val today = LocalDate.of(2026, 12, 16)
        assertTrue(Loader.jobShowsToday(null, 0, today))
        assertTrue(Loader.jobShowsToday("null", 0, today))
        assertTrue(Loader.jobShowsToday("2026-12-16", 0, today))
        assertTrue(Loader.jobShowsToday("2026-12-10", 0, today))
        assertFalse(Loader.jobShowsToday("2026-12-17", 0, today))
        assertTrue(Loader.jobShowsToday("2026-12-19", 3, today))
        assertFalse(Loader.jobShowsToday("2026-12-20", 3, today))
    }

    private fun booking(h: Int, m: Int, done: Boolean = false) =
        Booking(LocalTime.of(h, m), "Sherlock", "Smith", 4, "Jorja", Money.NOT_PAID, done)

    @Test fun savedDataComesBackTheSame() {
        val today = LocalDate.now(Btb.NZ).toString()
        val snap = Snapshot(
            true, 123L, today, true,
            listOf(Shift(LocalTime.of(10, 0), LocalTime.of(16, 30), "You at BtB", false),
                Shift(LocalTime.of(10, 0), null, "James", true)),
            listOf(booking(11, 0), Booking(null, "Gregg in the Box", "", 0, "", "", false)),
            2, 1, 0, -1, null,
        )
        assertEquals(snap, Snapshot.fromJson(snap.toJson()))
        val withError = snap.copy(error = "Couldn't update")
        assertEquals(withError, Snapshot.fromJson(withError.toJson()))
    }

    @Test fun nextGameSkipsFinishedAndPastGames() {
        val snap = Snapshot.empty(true).copy(
            date = "2026-12-29",
            bookings = listOf(booking(10, 0, done = true), booking(11, 0), booking(14, 30)),
        )
        fun next(h: Int, m: Int) = snap.upNext(nz(h, m))?.second?.time
        assertEquals(LocalTime.of(11, 0), next(10, 50))
        assertEquals(LocalTime.of(11, 0), next(11, 4))
        assertEquals(LocalTime.of(14, 30), next(11, 6))
        assertNull(next(15, 0))
        assertNull(snap.copy(date = "2000-01-01").upNext(nz(9, 0)))
    }

    private fun b(vararg pairs: Pair<String, Any?>) = JSONObject().apply {
        put("status", "confirmed"); put("booking_date", "2026-12-16"); put("total_amount", 105)
        pairs.forEach { (k, v) -> put(k, v ?: JSONObject.NULL) }
    }

    @Test fun moneyLikeTheFrontDesk() {
        // Badge
        assertEquals(Money.NOT_PAID, Money.badge(b(), 35.0))
        assertEquals(Money.DEPOSIT_PAID, Money.badge(b("deposit_paid" to true), 35.0))
        assertEquals(Money.DEPOSIT_PAID, Money.badge(b("deposit_paid" to true, "deposit_amount" to "50.00"), 35.0))
        assertEquals(Money.PAID, Money.badge(b("payments" to "[{\"amount\":105,\"method\":\"eftpos\"}]"), 35.0))
        assertEquals(Money.PAID, Money.badge(b("deposit_paid" to true, "payments" to "[{\"amount\":70}]"), 35.0))
        assertEquals(Money.NOT_PAID, Money.badge(b("payments" to "[{\"amount\":105,\"method\":\"invoice\",\"status\":\"pending\"}]"), 35.0))
        assertEquals("", Money.badge(b("total_amount" to null), 35.0))
        // Deposit owed
        assertTrue(Money.depositIsOwed(b(), "2026-12-16"))
        assertFalse(Money.depositIsOwed(b("deposit_paid" to true), "2026-12-16"))
        assertFalse(Money.depositIsOwed(b("deposit_amount" to 0), "2026-12-16"))
        assertFalse(Money.depositIsOwed(b("payments" to "[{\"amount\":20}]"), "2026-12-16"))
        assertFalse(Money.depositIsOwed(b("source" to "walkin"), "2026-12-16"))
        assertTrue(Money.depositIsOwed(b("source" to "walkin"), "2026-12-15"))
        assertFalse(Money.depositIsOwed(b("status" to "requested"), "2026-12-16"))
        assertFalse(Money.depositIsOwed(b("total_amount" to null), "2026-12-16"))
        // Usual deposit from Settings
        assertEquals(40.0, Money.defaultDeposit("{\"depositAmount\":40}"), 0.001)
        assertEquals(40.0, Money.defaultDeposit(JSONObject().put("depositAmount", "40")), 0.001)
        assertEquals(35.0, Money.defaultDeposit(null), 0.001)
        assertEquals(35.0, Money.defaultDeposit("{}"), 0.001)
    }
}
