package nz.co.btbescaperooms.widgets

import org.json.JSONArray
import org.json.JSONObject

/**
 * Money on a booking, worked out the same way as the front desk screen (front_desk.html v1.8.1):
 * paidSoFar(), the Paid / Deposit paid / Not paid badge, and depositIsOwed().
 */
object Money {
    const val PAID = "Paid"
    const val DEPOSIT_PAID = "Deposit paid"
    const val NOT_PAID = "Not paid"

    /** A number field, or null when it's empty. */
    fun num(b: JSONObject, key: String): Double? {
        if (!b.has(key) || b.isNull(key)) return null
        val v = b.opt(key)
        return when (v) {
            is Number -> v.toDouble()
            is String -> v.trim().toDoubleOrNull()
            else -> null
        }
    }

    /** payments is saved as text holding a JSON list (or, sometimes, a list). */
    fun payments(b: JSONObject): List<JSONObject> {
        val arr: JSONArray = b.optJSONArray("payments") ?: try {
            JSONArray(b.optString("payments").trim().takeIf { it.startsWith("[") } ?: "[]")
        } catch (_: Exception) { JSONArray() }
        return (0 until arr.length()).mapNotNull { arr.optJSONObject(it) }
    }

    private fun amount(p: JSONObject): Double = num(p, "amount") ?: 0.0

    /** Payments (not counting invoices still waiting to be paid), plus the deposit if it's marked paid. */
    fun paidSoFar(b: JSONObject, defaultDeposit: Double): Double {
        val pay = payments(b)
            .filter { !(it.optString("method") == "invoice" && it.optString("status") == "pending") }
            .sumOf { amount(it) }
        val total = num(b, "total_amount") ?: 0.0
        val dep = num(b, "deposit_amount") ?: minOf(defaultDeposit, total)
        return pay + if (b.optBoolean("deposit_paid", false)) dep else 0.0
    }

    /** "Paid", "Deposit paid", "Not paid", or "" when there's no price (nothing to show). */
    fun badge(b: JSONObject, defaultDeposit: Double): String {
        val total = num(b, "total_amount") ?: 0.0
        if (total <= 0) return ""
        val paid = paidSoFar(b, defaultDeposit)
        return when {
            paid >= total - 0.005 -> PAID
            paid > 0 -> DEPOSIT_PAID
            else -> NOT_PAID
        }
    }

    /** The badge for a package of games: everything paid across all its games against their total. */
    fun packageBadge(games: List<JSONObject>, defaultDeposit: Double): String {
        val total = games.sumOf { num(it, "total_amount") ?: 0.0 }
        if (total <= 0) return ""
        val paid = games.sumOf { paidSoFar(it, defaultDeposit) }
        return when {
            paid >= total - 0.005 -> PAID
            paid > 0 -> DEPOSIT_PAID
            else -> NOT_PAID
        }
    }

    /** A confirmed game whose deposit hasn't been paid and should have been. */
    fun depositIsOwed(b: JSONObject, today: String): Boolean {
        if (b.optString("status") != "confirmed" || b.optBoolean("deposit_paid", false)) return false
        val dep = num(b, "deposit_amount")
        if (dep != null && dep <= 0) return false                        // no deposit asked for
        if (payments(b).any { amount(it) > 0 }) return false              // something paid already
        if (b.optString("booking_date") == today && b.optString("source") == "walkin") return false // walk-ins pay on the day
        return (num(b, "total_amount") ?: 0.0) > 0
    }

    /** The deposit amount from Settings > Booking config (btb_booking_config), or 35. */
    fun defaultDeposit(configValue: Any?): Double {
        val o: JSONObject? = when (configValue) {
            is JSONObject -> configValue
            is String -> try { JSONObject(configValue) } catch (_: Exception) { null }
            else -> null
        }
        return o?.let { num(it, "depositAmount") } ?: 35.0
    }
}
