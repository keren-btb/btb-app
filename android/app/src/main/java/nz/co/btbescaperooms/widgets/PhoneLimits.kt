package nz.co.btbescaperooms.widgets

import android.app.ActivityManager
import android.app.usage.UsageStatsManager
import android.content.Context
import android.os.Build
import android.os.PowerManager

/**
 * How much the phone is holding BtB back to save battery. Phones do this to apps they think aren't being used;
 * at the "rare" and "restricted" levels Android also keeps an app's background work offline, so the widgets stop.
 */
class PhoneLimits(val setting: String, val unrestricted: Boolean, val level: String?) {
    companion object {
        fun read(context: Context): PhoneLimits {
            val power = context.getSystemService(PowerManager::class.java)
            val free = power.isIgnoringBatteryOptimizations(context.packageName)
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.P) {
                return PhoneLimits(if (free) "Unrestricted" else "Optimised", free, null)
            }
            val blocked = context.getSystemService(ActivityManager::class.java).isBackgroundRestricted
            val setting = if (blocked) "Restricted" else if (free) "Unrestricted" else "Optimised"
            val bucket = context.getSystemService(UsageStatsManager::class.java).appStandbyBucket
            return PhoneLimits(setting, free && !blocked, levelName(bucket))
        }

        fun levelName(bucket: Int): String = when {
            bucket <= 10 -> "no limits"
            bucket <= 20 -> "light limits"
            bucket <= 30 -> "some limits"
            bucket <= 40 -> "strong limits (rarely used app)"
            else -> "strongest limits"
        }
    }
}
