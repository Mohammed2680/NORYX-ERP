package com.debts.android.sync

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import com.debts.android.RealtimeSyncService
import com.google.firebase.auth.FirebaseAuth

/** Idempotent wake-up worker; it never touches WebView directly. */
class PendingChangesWorker(appContext: Context, params: WorkerParameters) : CoroutineWorker(appContext, params) {
    override suspend fun doWork(): Result {
        val uid = inputData.getString(KEY_UID) ?: FirebaseAuth.getInstance().currentUser?.uid ?: return Result.failure()
        if (FirebaseAuth.getInstance().currentUser?.uid != uid) return Result.failure()
        return try {
            applicationContext.startService(android.content.Intent(applicationContext, RealtimeSyncService::class.java).apply {
                action = RealtimeSyncService.ACTION_FLUSH
                putExtra(RealtimeSyncService.EXTRA_UID, uid)
            })
            Result.success()
        } catch (_: Throwable) { Result.retry() }
    }

    companion object { const val KEY_UID = "uid" }
}
