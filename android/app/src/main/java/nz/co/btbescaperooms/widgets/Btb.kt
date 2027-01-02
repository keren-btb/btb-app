package nz.co.btbescaperooms.widgets

import android.content.Context
import android.content.Intent
import android.net.Uri
import androidx.compose.ui.graphics.Color
import java.time.Instant
import java.time.LocalDate
import java.time.LocalTime
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

/** Fixed settings for the BtB app. */
object Btb {
    const val SUPABASE_URL = "https://dcksohetvlonijtcbjwe.supabase.co"

    // The public ("anon") key: the same one every BtB web page already uses. It only lets a
    // signed-in person see what their own login allows. The master (service) key is never here.
    const val ANON_KEY =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRja3NvaGV0dmxvbmlqdGNiandlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4NTQ1NzgsImV4cCI6MjA5NjQzMDU3OH0.M_oDB2e0upZUYZijNmigsmXtcKaAFx8iF-nn5FZUkzk"

    const val APP_BASE = "https://www.btbescaperooms.co.nz/app/"
    const val PAGE_HOME = "btb_app.html"
    const val PAGE_POS = "pos.html"
    const val PAGE_FRONT_DESK = "front_desk.html"
    const val PAGE_TASK_HUB = "task_hub.html"
    const val PAGE_STAFF_PORTAL = "staff_portal.html"
    const val PAGE_MESSAGES = "clients_mobile.html"

    val NZ: ZoneId = ZoneId.of("Pacific/Auckland")

    // Keren's colours: teal header with dark navy text, dark body text.
    val TEAL = Color(0xFF07B4C5)
    val NAVY = Color(0xFF1A1035)
    val INK = Color(0xFF111827)
    val INK2 = Color(0xFF374151)
    val SEC = Color(0xFF4B5563)
    val WHITE = Color(0xFFFFFFFF)
    val LINE = Color(0xFFD1D5DB)
    val GREEN_BG = Color(0xFFD1FAE5)
    val GREEN_TX = Color(0xFF065F46)
    val AMBER_BG = Color(0xFFFDE68A)
    val AMBER_TX = Color(0xFF78350F)
    val RED_BG = Color(0xFFFEE2E2)
    val RED_TX = Color(0xFF991B1B)
    val CYAN_BG = Color(0xFFE0F7FA)
    val PURPLE_BG = Color(0xFFEDE9FE)
    val PURPLE_TX = Color(0xFF3B0764)

    /** An intent that opens a BtB app page (in the installed BtB Staff app if there is one, else the browser). */
    fun pageIntent(page: String): Intent =
        Intent(Intent.ACTION_VIEW, Uri.parse(APP_BASE + page)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)

    /**
     * The quick "Add a job" page (add_job.html). It has its own address outside /app/, so the phone opens its own home
     * screen icon's window if it's installed, or the browser if it isn't, with the same BtB Staff sign-in.
     */
    const val ADD_JOB = "https://www.btbescaperooms.co.nz/add/add_job.html"

    fun addJobIntent(): Intent =
        Intent(Intent.ACTION_VIEW, Uri.parse(ADD_JOB)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)

    fun settingsIntent(context: Context): Intent =
        Intent(context, SettingsActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)

    /** Opens the small "Updating…" box, which fetches fresh data for the widgets. */
    fun refreshIntent(context: Context): Intent =
        Intent(context, RefreshActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)

    private val DAY = DateTimeFormatter.ofPattern("EEE", Locale.ENGLISH)

    private val DATE = DateTimeFormatter.ofPattern("EEE d MMM", Locale.ENGLISH)

    /** "Wed 30 Dec" */
    fun dayDate(d: LocalDate): String = DATE.format(d)

    /** "Tue 10:22am" */
    fun dayTime(ms: Long): String {
        val t = Instant.ofEpochMilli(ms).atZone(NZ)
        return DAY.format(t) + " " + bookingTime(t.toLocalTime())
    }

    /** "14:30:00" -> 14:30, or null. */
    fun parseTime(t: String?): LocalTime? {
        if (t.isNullOrBlank() || t == "null") return null
        return try {
            val p = t.split(":")
            LocalTime.of(p[0].trim().toInt(), p.getOrElse(1) { "0" }.trim().toInt())
        } catch (e: Exception) {
            null
        }
    }

    /** Shift style, as in the morning brief: 10:00, 4:30 (no am/pm). */
    fun shiftTime(t: LocalTime?): String {
        if (t == null) return "?"
        val h = if (t.hour % 12 == 0) 12 else t.hour % 12
        return "$h:%02d".format(t.minute)
    }

    /** Booking style: 11:00am, 2:30pm. */
    fun bookingTime(t: LocalTime?): String {
        if (t == null) return "Time TBC"
        val h = if (t.hour % 12 == 0) 12 else t.hour % 12
        val ap = if (t.hour < 12) "am" else "pm"
        return "$h:%02d$ap".format(t.minute)
    }
}
