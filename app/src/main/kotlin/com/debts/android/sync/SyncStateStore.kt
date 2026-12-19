package com.debts.android.sync

import android.content.Context
import org.json.JSONObject

/** Durable state/cursor metadata; never stores credentials or remote payloads. */
class SyncStateStore(context: Context) {
    private val prefs = context.applicationContext.getSharedPreferences("debtix_sync_state", Context.MODE_PRIVATE)

    fun read(uid: String): SyncStatus {
        val o = JSONObject(prefs.getString(key(uid), "{}") ?: "{}")
        val lastError = if (!o.has("lastError") || o.isNull("lastError")) {
            null
        } else {
            o.optString("lastError")
        }
        return SyncStatus(
            uid = uid,
            phase = runCatching { SyncPhase.valueOf(o.optString("phase", SyncPhase.IDLE.name)) }.getOrDefault(SyncPhase.IDLE),
            pendingCount = o.optInt("pendingCount", 0),
            loadedCount = o.optInt("loadedCount", 0),
            lastSuccessfulSyncAt = o.optLongOrNull("lastSuccessfulSyncAt"),
            lastRestoreAt = o.optLongOrNull("lastRestoreAt"),
            lastError = lastError
        )
    }

    fun write(status: SyncStatus) {
        val o = JSONObject().apply {
            put("uid", status.uid)
            put("phase", status.phase.name)
            put("pendingCount", status.pendingCount)
            put("loadedCount", status.loadedCount)
            putNullable("lastSuccessfulSyncAt", status.lastSuccessfulSyncAt)
            putNullable("lastRestoreAt", status.lastRestoreAt)
            putNullable("lastError", status.lastError)
        }
        status.uid?.let { prefs.edit().putString(key(it), o.toString()).apply() }
    }

    private fun key(uid: String) = "state_${uid}"
    private fun JSONObject.putNullable(name: String, value: Any?) { if (value == null) put(name, JSONObject.NULL) else put(name, value) }
    private fun JSONObject.optLongOrNull(name: String): Long? = if (isNull(name) || !has(name)) null else optLong(name)
}
