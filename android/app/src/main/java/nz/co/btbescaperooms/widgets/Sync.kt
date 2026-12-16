package nz.co.btbescaperooms.widgets

import android.content.Context
import androidx.glance.GlanceId
import androidx.glance.action.ActionParameters
import androidx.glance.appwidget.action.ActionCallback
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
import java.util.concurrent.TimeUnit

/** Fetches fresh BtB data and redraws every widget. */
class SyncWorker(context: Context, params: WorkerParameters) : CoroutineWorker(context, params) {
    override suspend fun doWork(): Result {
        val ctx = applicationContext
        if (!Api.isSignedIn(ctx)) {
            Sync.redrawAll(ctx)
            return Result.success()
        }
        try {
            Store.save(ctx, Loader.load(ctx))
        } catch (e: ApiException) {
            if (e.status == 401) Store.saveError(ctx, "Please sign in again") else Store.saveError(ctx, "Couldn't update")
        } catch (e: Exception) {
            Store.saveError(ctx, "Couldn't update")
        }
        Sync.redrawAll(ctx)
        return Result.success()
    }
}

object Sync {
    private const val PERIODIC = "btb-widgets-sync"
    private const val NOW = "btb-widgets-now"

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

    fun stop(context: Context) {
        WorkManager.getInstance(context).cancelUniqueWork(PERIODIC)
    }

    suspend fun redrawAll(context: Context) {
        TodayWidget().updateAll(context)
        NeedsYouWidget().updateAll(context)
        NextGameWidget().updateAll(context)
        QuickOpenWidget().updateAll(context)
        AllInOneWidget().updateAll(context)
    }
}

/** The ↻ on a widget. */
class RefreshCallback : ActionCallback {
    override suspend fun onAction(context: Context, glanceId: GlanceId, parameters: ActionParameters) {
        Sync.refreshNow(context)
    }
}
