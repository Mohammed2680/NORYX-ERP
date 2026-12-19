package com.debts.android

import android.content.Context
import android.content.Intent

/**
 * Native UI entry point for the existing synchronization engine.
 * No new sync protocol is introduced: every operation delegates to
 * RealtimeSyncService and its existing actions.
 */
class NativeSyncCoordinator(private val context: Context) {
    private val appContext = context.applicationContext

    fun start() {
        RealtimeSyncService.start(appContext)
    }

    fun setDeviceReady(ready: Boolean) {
        appContext.startService(
            Intent(appContext, RealtimeSyncService::class.java).apply {
                action = RealtimeSyncService.ACTION_DEVICE_STATE
                putExtra(RealtimeSyncService.EXTRA_DEVICE_READY, ready)
            }
        )
    }

    fun requestFlush(): Boolean {
        runCatching { DebtNotificationScheduler.onOperationSaved(appContext, UserSession.currentUserId(appContext)) }
        return appContext.startService(
            Intent(appContext, RealtimeSyncService::class.java).apply {
                action = RealtimeSyncService.ACTION_FLUSH
            }
        ) != null
    }

    fun stop() {
        appContext.stopService(Intent(appContext, RealtimeSyncService::class.java))
    }
}
