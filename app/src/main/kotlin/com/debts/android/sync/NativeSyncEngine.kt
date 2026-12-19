package com.debts.android.sync

import android.content.Context
import com.debts.android.RealtimeSyncService
import com.debts.android.SyncOutboxRepository
import com.debts.android.DatabaseHelper
import com.debts.android.ensureNewSyncSchema
import com.google.firebase.auth.FirebaseAuth
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow

/**
 * The only public sync entry point. The existing service remains the lifecycle
 * owner so WebView pages cannot create listeners or parallel writers.
 */
class NativeSyncEngine(context: Context) : SyncEngine {
    private val appContext = context.applicationContext
    private val auth = FirebaseAuth.getInstance()
    private val db = DatabaseHelper(appContext)
    private val outbox = SyncOutboxRepository(db)
    private val stateStore = SyncStateStore(appContext)
    private val state = MutableStateFlow(SyncStatus())

    init { db.ensureNewSyncSchema() }

    override suspend fun restoreUser(uid: String): SyncResult = dispatch(uid, SyncPhase.RESTORING, RealtimeSyncService.ACTION_RESTORE)
    override suspend fun syncIncremental(uid: String): SyncResult = dispatch(uid, SyncPhase.SYNCING, RealtimeSyncService.ACTION_FLUSH)
    override suspend fun pushPendingChanges(uid: String): SyncResult = dispatch(uid, SyncPhase.PUSHING, RealtimeSyncService.ACTION_FLUSH)

    override fun observeRemoteChanges(uid: String) {
        if (isCurrentUser(uid)) RealtimeSyncService.start(appContext)
    }

    override fun stopForUser(uid: String) {
        if (state.value.uid == uid) stopAll()
    }

    override fun stopAll() {
        appContext.stopService(android.content.Intent(appContext, RealtimeSyncService::class.java))
        state.value = state.value.copy(phase = SyncPhase.IDLE)
    }

    override fun observeStatus(): StateFlow<SyncStatus> = state.asStateFlow()

    /** Non-blocking entry point for AndroidBridge/WebView callers. */
    fun requestRestore(uid: String): Boolean = dispatch(uid, SyncPhase.RESTORING, RealtimeSyncService.ACTION_RESTORE).success

    private fun dispatch(uid: String, phase: SyncPhase, action: String): SyncResult {
        if (!isCurrentUser(uid)) return fail(uid, "uid_mismatch")
        val current = stateStore.read(uid).copy(uid = uid, phase = phase, lastError = null)
        state.value = current
        stateStore.write(current)
        return try {
            appContext.startService(android.content.Intent(appContext, RealtimeSyncService::class.java).apply { this.action = action })
            SyncResult(true, phase)
        } catch (t: Throwable) { fail(uid, t::class.java.simpleName) }
    }

    private fun isCurrentUser(uid: String): Boolean = uid.isNotBlank() && auth.currentUser?.uid == uid
    private fun fail(uid: String, error: String): SyncResult {
        val failed = stateStore.read(uid).copy(uid = uid, phase = SyncPhase.FAILED, lastError = error)
        state.value = failed; stateStore.write(failed)
        return SyncResult(false, SyncPhase.FAILED, error = error)
    }
}
