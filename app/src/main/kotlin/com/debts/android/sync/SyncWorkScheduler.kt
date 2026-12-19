package com.debts.android.sync

import android.content.Context
import androidx.work.Constraints
import androidx.work.Data
import androidx.work.ExistingWorkPolicy
import androidx.work.NetworkType
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager

object SyncWorkScheduler {
    fun enqueue(context: Context, uid: String) {
        if (uid.isBlank()) return
        val request = OneTimeWorkRequestBuilder<PendingChangesWorker>()
            .setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build())
            .setInputData(Data.Builder().putString(PendingChangesWorker.KEY_UID, uid).build())
            .build()
        WorkManager.getInstance(context.applicationContext).enqueueUniqueWork("debtix-sync-$uid", ExistingWorkPolicy.KEEP, request)
    }
}
