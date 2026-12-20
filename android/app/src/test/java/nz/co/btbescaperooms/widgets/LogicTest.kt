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

    @Test fun timeUntilGame() {
        val now = LocalTime.of(13, 5)
        assertEquals("in 25 min", Loader.untilText(LocalTime.of(13, 30), now))
        assertEquals("in 1 hr", Loader.untilText(LocalTime.of(14, 5), now))
        assertEquals("in 1 hr 25 min", Loader.untilText(LocalTime.of(14, 30), now))
        assertEquals("starting now", Loader.untilText(LocalTime.of(13, 0), now))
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
        val today = LocalDate.now(Btb.NZ).toString()
        val snap = Snapshot.empty(true).copy(
            date = today,
            bookings = listOf(booking(10, 0, done = true), booking(11, 0), booking(14, 30)),
        )
        assertEquals(LocalTime.of(11, 0), snap.nextGame(LocalTime.of(10, 50))?.time)
        assertEquals(LocalTime.of(11, 0), snap.nextGame(LocalTime.of(11, 4))?.time)
        assertEquals(LocalTime.of(14, 30), snap.nextGame(LocalTime.of(11, 6))?.time)
        assertNull(snap.nextGame(LocalTime.of(15, 0)))
        assertNull(snap.copy(date = "2000-01-01").nextGame(LocalTime.of(9, 0)))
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
