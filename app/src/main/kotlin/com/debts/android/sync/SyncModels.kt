package com.debts.android.sync

import kotlinx.coroutines.flow.StateFlow

/** Public, Activity-independent contract for the single Android sync engine. */
interface SyncEngine {
    suspend fun restoreUser(uid: String): SyncResult
    suspend fun syncIncremental(uid: String): SyncResult
    suspend fun pushPendingChanges(uid: String): SyncResult
    fun observeRemoteChanges(uid: String)
    fun stopForUser(uid: String)
    fun stopAll()
    fun observeStatus(): StateFlow<SyncStatus>
}

enum class SyncPhase { IDLE, RESTORING, SYNCING, PUSHING, OFFLINE, FAILED }

data class SyncStatus(
    val uid: String? = null,
    val phase: SyncPhase = SyncPhase.IDLE,
    val pendingCount: Int = 0,
    val loadedCount: Int = 0,
    val lastSuccessfulSyncAt: Long? = null,
    val lastRestoreAt: Long? = null,
    val lastError: String? = null
)

data class SyncResult(
    val success: Boolean,
    val phase: SyncPhase,
    val changedCount: Int = 0,
    val error: String? = null
)
