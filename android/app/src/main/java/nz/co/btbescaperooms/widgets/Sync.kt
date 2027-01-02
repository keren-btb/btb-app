package nz.co.btbescaperooms.widgets

import android.content.Context
import androidx.glance.appwidget.GlanceAppWidget
import androidx.glance.appwidget.updateAll
import androidx.work.Constraints
import androidx.work.CoroutineWorker
import androidx.work.ExistingPeriodicWorkPolicy
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.PeriodicWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.WorkerParameters
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import java.util.concurrent.TimeUnit

/** Fetches fresh BtB data and redraws every widget. */
class SyncWorker(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {
    override suspend fun doWork(): Result {
        Sync.run(applicationContext, "by itself")
        return Result.success()
    }
}

object Sync {
    private const val PERIODIC = "btb-widgets-sync"
    private const val NOW = "btb-widgets-now"
    private const val CATCH_UP = "btb-widgets-catch-up"

    enum class Outcome { UPDATED, FAILED, SIGNED_OUT }

    /** For an update that should finish even if the screen that started it has closed. */
    val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default)

    private val online = Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build()

    /** Every 15 minutes (the shortest Android allows); Android may wait longer while the phone sleeps. */
    fun schedule(context: Context) {
        val req = PeriodicWorkRequestBuilder<SyncWorker>(15, TimeUnit.MINUTES).setConstraints(online).build()
        WorkManager.getInstance(context).enqueueUniquePeriodicWork(PERIODIC, ExistingPeriodicWorkPolicy.KEEP, req)
    }

    fun refreshNow(context: Context) {
        val req = OneTimeWorkRequestBuilder<SyncWorker>().setConstraints(online).build()
        WorkManager.getInstance(context).enqueueUniqueWork(NOW, ExistingWorkPolicy.REPLACE, req)
    }

    /**
     * Asked for by Android's own half-hourly widget update, when the 15-minute one hasn't been getting through.
     * Doesn't disturb one that is already waiting.
     */
    fun catchUp(context: Context) {
        val req = OneTimeWorkRequestBuilder<SyncWorker>().setConstraints(online).build()
        WorkManager.getInstance(context).enqueueUniqueWork(CATCH_UP, ExistingWorkPolicy.KEEP, req)
    }

    /**
     * One update: fetch, save, redraw. [attempts] is for a tap: a phone that has been holding the app back can
     * take a second or two to let it online again.
     */
    suspend fun run(context: Context, how: String, attempts: Int = 1): Outcome {
        val ctx = context.applicationContext
        if (!Api.isSignedIn(ctx)) {
            redrawAll(ctx)
            return Outcome.SIGNED_OUT
        }
        val started = System.currentTimeMillis()
        var outcome = Outcome.FAILED
        var problem = "couldn't reach BtB"
        for (n in 1..attempts) {
            if (n > 1) delay(1500)
            try {
                val snap = withContext(Dispatchers.IO) { Loader.load(ctx) }
                Store.save(ctx, snap)
                outcome = Outcome.UPDATED
                break
            } catch (e: ApiException) {
                if (!Api.isSignedIn(ctx)) { // the login was ended (signed out elsewhere, or a new password)
                    problem = "needs signing in again"
                    outcome = Outcome.SIGNED_OUT
                    break
                }
                if (e.wantsCode) { // let in from the BtB app: More, Sign-in code, BtB widgets, Let in
                    problem = "needs letting in (BtB app: More, Sign-in code)"
                    break
                }
                problem = "BtB answered with error ${e.status}"
            } catch (e: java.io.IOException) {
                problem = "couldn't reach BtB"
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                problem = "BtB's answer didn't make sense"
            }
        }
        if (outcome != Outcome.UPDATED) {
            Store.saveError(ctx, if (outcome == Outcome.SIGNED_OUT) "Please sign in again" else "Couldn't update", started)
        }
        Store.noteTry(ctx, started, how, if (outcome == Outcome.UPDATED) "worked" else problem)
        redrawAll(ctx)
        return outcome
    }

    fun stop(context: Context) {
        WorkManager.getInstance(context).cancelUniqueWork(PERIODIC)
    }

    suspend fun redrawAll(context: Context) {
        Store.redraw() // a widget that is still "live" from a moment ago reads the saved data again
        val all: List<GlanceAppWidget> =
            listOf(AllInOneWidget(), TodayWidget(), NeedsYouWidget(), NextGameWidget(), QuickOpenWidget())
        // One widget that can't be drawn must not stop the others.
        all.forEach { w ->
            try {
                w.updateAll(context)
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                android.util.Log.w("BtB", "Couldn't redraw ${w.javaClass.simpleName}", e)
            }
        }
    }
}
