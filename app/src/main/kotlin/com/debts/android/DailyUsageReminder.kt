package com.debts.android

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

/** Local, per-user daily usage reminder. It never writes to Firebase or the app database. */
object DailyUsageReminder {
    private const val PREFS_PREFIX = "debtix_daily_reminder_"
    private const val ACTION_REMINDER = "com.debts.android.DAILY_USAGE_REMINDER"
    private const val ACTION_BOOT = "com.debts.android.DAILY_USAGE_BOOT"
    private const val EXTRA_DATE = "reminder_date"
    private const val KEY_ENABLED = "enabled"
    private const val KEY_LAST_USED = "last_used_date"
    private const val KEY_LAST_NOTIFIED = "last_notified_date"
    private const val KEY_LANGUAGE = "language"
    private const val REQUEST_CODE = 741208
    private const val CHANNEL_AR = "debtix_daily_usage_ar"
    private const val CHANNEL_EN = "debtix_daily_usage_en"
    private const val HOUR = 20
    private const val MINUTE = 0
    private const val DATE_PATTERN = "yyyy-MM-dd"

    private fun uid(context: Context): String = context.getSharedPreferences("debtix_session", Context.MODE_PRIVATE)
        .getString("current_uid", "guest").orEmpty().ifBlank { "guest" }

    private fun prefs(context: Context, userId: String = uid(context)) =
        context.getSharedPreferences(PREFS_PREFIX + userId, Context.MODE_PRIVATE)

    private fun today(): String = SimpleDateFormat(DATE_PATTERN, Locale.US).format(Date())

    fun preferencesJson(context: Context): String {
        val p = prefs(context)
        return org.json.JSONObject()
            .put("enabled", p.getBoolean(KEY_ENABLED, false))
            .put("language", p.getString(KEY_LANGUAGE, "ar") ?: "ar")
            .toString()
    }

    fun setEnabled(context: Context, enabled: Boolean): Boolean {
        val userId = uid(context)
        if (userId == "guest") return false
        val editor = prefs(context, userId).edit().putBoolean(KEY_ENABLED, enabled)
        if (enabled) editor.putString(KEY_LAST_USED, today())
        editor.apply()
        if (enabled) schedule(context) else cancel(context)
        return true
    }

    fun setLanguage(context: Context, language: String): Boolean {
        val normalized = if (language == "en") "en" else "ar"
        val userId = uid(context)
        if (userId == "guest") return false
        prefs(context, userId).edit().putString(KEY_LANGUAGE, normalized).apply()
        return true
    }

    /** Called by the process-level Activity lifecycle; opening any screen counts as use. */
    fun markUsed(context: Context) {
        val userId = uid(context)
        if (userId == "guest") return
        val p = prefs(context, userId)
        if (!p.getBoolean(KEY_ENABLED, false)) return
        p.edit().putString(KEY_LAST_USED, today()).apply()
        schedule(context)
    }

    fun rescheduleIfEnabled(context: Context) {
        if (uid(context) != "guest" && prefs(context).getBoolean(KEY_ENABLED, false)) schedule(context)
    }

    fun cancel(context: Context) {
        val manager = context.getSystemService(AlarmManager::class.java) ?: return
        val pending = pendingIntent(context, PendingIntent.FLAG_NO_CREATE)
        if (pending != null) {
            manager.cancel(pending)
            pending.cancel()
        }
    }

    private fun schedule(context: Context) {
        val manager = context.getSystemService(AlarmManager::class.java) ?: return
        val pending = pendingIntent(context, PendingIntent.FLAG_UPDATE_CURRENT) ?: return
        val now = System.currentTimeMillis()
        val next = Calendar.getInstance().apply {
            timeInMillis = now
            set(Calendar.HOUR_OF_DAY, HOUR)
            set(Calendar.MINUTE, MINUTE)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
            if (timeInMillis <= now) add(Calendar.DAY_OF_YEAR, 1)
        }
        manager.cancel(pending)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            manager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next.timeInMillis, pending)
        } else {
            manager.set(AlarmManager.RTC_WAKEUP, next.timeInMillis, pending)
        }
    }

    private fun pendingIntent(context: Context, flag: Int): PendingIntent? {
        val intent = Intent(context, DailyUsageReminderReceiver::class.java).setAction(ACTION_REMINDER)
        return PendingIntent.getBroadcast(
            context, REQUEST_CODE, intent,
            flag or PendingIntent.FLAG_IMMUTABLE
        )
    }

    private fun post(context: Context, language: String) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            context.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) return
        val english = language == "en"
        val channelId = if (english) CHANNEL_EN else CHANNEL_AR
        val channelName = if (english) "Daily usage reminders" else "تذكير الاستخدام اليومي"
        val title = if (english) "🔔 Reminder from Noryx" else "🔔 تذكير من نوريكس"
        val body = if (english) {
            "Don’t forget to record your transactions and debts today 💙"
        } else {
            "لا تنسَ تسجيل معاملاتك وديونك اليوم 💙"
        }
        val manager = context.getSystemService(NotificationManager::class.java) ?: return
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            manager.createNotificationChannel(NotificationChannel(channelId, channelName, NotificationManager.IMPORTANCE_DEFAULT))
        }
        val open = PendingIntent.getActivity(
            context, REQUEST_CODE + 1,
            Intent(context, MainActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val notification = NotificationCompat.Builder(context, channelId)
            // The phone notification uses the application icon, as requested.
            .setSmallIcon(R.drawable.logo)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setContentIntent(open)
            .setAutoCancel(true)
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .build()
        NotificationManagerCompat.from(context).notify(REQUEST_CODE, notification)
    }

    internal fun deliver(context: Context) {
        val userId = uid(context)
        if (userId == "guest") return
        val p = prefs(context, userId)
        if (!p.getBoolean(KEY_ENABLED, false)) return
        val date = today()
        if (p.getString(KEY_LAST_NOTIFIED, "") == date) return
        if (p.getString(KEY_LAST_USED, "") == date) {
            schedule(context)
            return
        }
        post(context, p.getString(KEY_LANGUAGE, "ar") ?: "ar")
        p.edit().putString(KEY_LAST_NOTIFIED, date).apply()
        schedule(context)
    }

}

// Kept as a top-level receiver name for a simple, explicit AndroidManifest declaration.
class DailyUsageReminderReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        val app = context.applicationContext
        when (intent?.action) {
            "com.debts.android.DAILY_USAGE_REMINDER" -> DailyUsageReminder.deliver(app)
            "com.debts.android.DAILY_USAGE_BOOT",
            Intent.ACTION_BOOT_COMPLETED, Intent.ACTION_MY_PACKAGE_REPLACED,
            Intent.ACTION_LOCKED_BOOT_COMPLETED -> {
                DebtNotificationScheduler.reschedule(app)
                DailyUsageReminder.rescheduleIfEnabled(app)
            }
        }
    }
}
