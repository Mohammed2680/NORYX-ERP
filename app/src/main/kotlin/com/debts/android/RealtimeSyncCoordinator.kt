package com.debts.android

import android.util.Log
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Konnash-style orchestration layer adapted to Diouni. It owns gates and
 * start/stop decisions; Firestore and SQLite details stay in the service/repositories.
 */
class RealtimeSyncCoordinator {
    private val tag = "AUTO-SYNC"
    private val started = AtomicBoolean(false)
    @Volatile private var authReady = false
    @Volatile private var deviceReady = false
    @Volatile private var networkReady = false
    @Volatile private var uid: String? = null

    fun setAuth(uid: String?) {
        this.uid = uid?.takeIf { it.isNotBlank() }
        authReady = this.uid != null
        logState("auth")
    }

    fun setDeviceReady(ready: Boolean) {
        deviceReady = ready
        logState("device")
    }

    fun setNetworkReady(ready: Boolean) {
        networkReady = ready
        logState("network")
    }

    fun canRun(): Boolean = authReady && deviceReady && networkReady && uid != null

    fun shouldStart(): Boolean = canRun() && started.compareAndSet(false, true)

    fun markStopped() { started.set(false) }

    fun currentUid(): String? = uid

    fun debugState(): String = "auth=$authReady device=$deviceReady network=$networkReady uid=${uid?.take(8) ?: "none"} started=${started.get()}"

    private fun logState(source: String) {
        Log.i(tag, "coordinator source=$source auth=$authReady device=$deviceReady network=$networkReady uid=${uid?.take(8) ?: "none"}")
    }
}
