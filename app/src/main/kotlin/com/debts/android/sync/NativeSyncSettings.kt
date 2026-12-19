package com.debts.android.sync

import android.content.Context

/** Rollback switch. It is kept Native and is not exposed as a UI setting. */
object NativeSyncSettings {
    private const val PREFS = "debtix_sync_state"
    private const val KEY_ENABLED = "native_sync_enabled"
    // The supplied project is already in the Native-first staged phase; this
    // default preserves its current behavior while allowing an emergency rollback.
    fun isEnabled(context: Context): Boolean = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getBoolean(KEY_ENABLED, true)
    fun setEnabled(context: Context, enabled: Boolean) = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putBoolean(KEY_ENABLED, enabled).apply()
}
