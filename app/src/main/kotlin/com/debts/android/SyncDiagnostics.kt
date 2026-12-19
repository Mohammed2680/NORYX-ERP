package com.debts.android

import android.content.Context
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * سجل تشخيص آمن للمزامنة. لا يُسمح بكتابة أسماء العملاء أو الهواتف أو المبالغ هنا.
 * يحتفظ بآخر 250 سطراً فقط حتى لا ينمو تخزين التطبيق بلا حدود.
 */
object SyncDiagnostics {
    private const val PREFS = "diouni_sync_diagnostics"
    private const val KEY_LINES = "lines"
    private const val MAX_LINES = 250
    private val lock = Any()
    private val format = SimpleDateFormat("HH:mm:ss.SSS", Locale.US)

    fun append(context: Context, event: String) {
        if ((context.applicationInfo.flags and android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) == 0) return
        val safe = event.replace(Regex("[\\r\\n]+"), " ").take(500)
        synchronized(lock) {
            val prefs = context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            val old = prefs.getString(KEY_LINES, "") ?: ""
            val lines = (old.lines().filter { it.isNotBlank() } + "${format.format(Date())} $safe")
                .takeLast(MAX_LINES)
            prefs.edit().putString(KEY_LINES, lines.joinToString("\n")).apply()
        }
    }

    fun read(context: Context): String {
        synchronized(lock) {
            return context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .getString(KEY_LINES, "") ?: ""
        }
    }

    fun clear(context: Context) {
        context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            .edit().remove(KEY_LINES).apply()
    }
}
