package com.debts.android

import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.widget.Toast
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import kotlin.math.max
import com.google.firebase.auth.FirebaseAuth

/**
 * Schedules one local check per relevant customer and date. Each device
 * schedules from its own synchronized debt data, so the rule also works
 * while offline and does not require a server-side job for local delivery.
 */
object DebtNotificationScheduler {
    private const val PREFS = "debtix_notification_schedule"
    private const val KEY_SCHEDULED = "scheduled_ids"
    private const val KEY_SENT_PREFIX = "sent_"
    private const val ACTION = "com.debts.android.DEBT_NOTIFICATION_ALARM"
    private const val EXTRA_KIND = "kind"
    private const val EXTRA_USER = "uid"
    private const val EXTRA_CUSTOMER_ID = "customer_id"
    private const val EXTRA_CUSTOMER_NAME = "customer_name"
    private const val EXTRA_CUSTOMER_PHONE = "customer_phone"
    private const val EXTRA_NOTIFICATION_ID = "notification_id"
    private const val EXTRA_AMOUNT = "amount"
    private const val EXTRA_CURRENCY = "currency"
    private const val EXTRA_TRIGGER_DATE = "trigger_date"
    private const val EXTRA_EVENT_KEY = "event_key"
    private const val EXTRA_DAILY_REFRESH = "daily_refresh"
    private const val EXTRA_ONBOARDING = "onboarding"
    private const val KIND_ONBOARDING = "onboarding"
    private const val ONBOARDING_CHANNEL_AR = "debtix_onboarding_ar"
    private const val ONBOARDING_CHANNEL_EN = "debtix_onboarding_en"
    private const val ONBOARDING_DELAY_MS = 24L * 60L * 60L * 1000L
    private const val KEY_ONBOARDING_STARTED_PREFIX = "onboarding_started_"
    private const val KEY_ONBOARDING_NEW_USER_PREFIX = "onboarding_new_user_"
    private const val KEY_ONBOARDING_SENT_PREFIX = "onboarding_sent_"
    private const val KIND_DUE = "due"
    private const val KIND_LATE = "late"
    private const val ACTION_WHATSAPP = "com.debts.android.DEBT_REMINDER_WHATSAPP"
    private const val CHANNEL_ID = "debtix_debt_reminders"
    private const val CHANNEL_ID_EN = "debtix_debt_reminders_en"
    private const val CHANNEL_NAME = "تنبيهات الديون"
    private const val CHANNEL_NAME_EN = "Debt reminders"
    private const val MORNING_HOUR = 9
    private const val MORNING_MINUTE = 0

    private data class DebtRow(
        val id: Long,
        val amount: Double,
        val discount: Double,
        val date: String,
        val dueDate: String
    )

    private data class Candidate(
        val kind: String,
        val customerId: Long,
        val customerName: String,
        val customerPhone: String,
        val amount: Double,
        val currency: String,
        val triggerDate: String,
        val atMillis: Long
    )

    fun reschedule(context: Context) {
        val app = context.applicationContext
        val alarmManager = app.getSystemService(AlarmManager::class.java) ?: return
        cancelPreviouslyScheduled(app, alarmManager)

        val uid = app.getSharedPreferences("debtix_session", Context.MODE_PRIVATE)
            .getString("current_uid", "")
            .orEmpty()
        if (uid.isBlank() || uid == "guest") return

        val db = try { DatabaseHelper(app) } catch (_: Throwable) { return }
        val customers = try { db.getAllCustomers(uid) } catch (_: Throwable) { return }
        val currency = try { JSONObject(db.getSettingsBlob(uid).orEmpty()).optString("currency").trim() } catch (_: Throwable) { "" }
        val now = System.currentTimeMillis()
        try {
            while (customers.moveToNext()) {
                val customerId = customers.getLong(customers.getColumnIndexOrThrow("id"))
                val customerName = customers.getString(customers.getColumnIndexOrThrow("name")).orEmpty()
                val customerPhone = customers.getString(customers.getColumnIndexOrThrow("phone")).orEmpty()
                val transactions = try { db.getTransactions(uid, customerId.toInt()) } catch (_: Throwable) { null } ?: continue
                try {
                    val debts = ArrayList<DebtRow>()
                    var paymentPool = 0.0
                    while (transactions.moveToNext()) {
                        val type = transactions.getString(transactions.getColumnIndexOrThrow("type")).orEmpty()
                        val amount = transactions.getDouble(transactions.getColumnIndexOrThrow("amount"))
                        val date = transactions.getString(transactions.getColumnIndexOrThrow("date")).orEmpty()
                        if (type == "debt") {
                            debts.add(
                                DebtRow(
                                    id = transactions.getLong(transactions.getColumnIndexOrThrow("id")),
                                    amount = amount,
                                    discount = transactions.getDouble(transactions.getColumnIndexOrThrow("discount")),
                                    date = date,
                                    dueDate = transactions.getString(transactions.getColumnIndexOrThrow("dueDate")).orEmpty()
                                )
                            )
                        } else if (type == "payment") {
                            paymentPool += amount
                        }
                    }
                    val outstanding = debts.sortedBy { it.date }.map { it.copy() }.toMutableList()
                    var remainingPayments = paymentPool
                    outstanding.forEachIndexed { index, debt ->
                        val remaining = max(0.0, debt.amount - debt.discount)
                        val consumed = minOf(remaining, remainingPayments)
                        remainingPayments -= consumed
                        outstanding[index] = debt.copy(amount = remaining - consumed)
                    }
                    val open = outstanding.filter { it.amount > 0.0001 }
                    if (open.isNotEmpty()) {
                        val earliestDue = open.mapNotNull { debt ->
                            parseDate(debt.dueDate)?.let { debt to it }
                        }.minByOrNull { it.second.time }
                        if (earliestDue != null) {
                            val dueDate = formatDate(earliestDue.second)
                            schedule(
                                app, alarmManager,
                                Candidate(KIND_DUE, customerId, customerName, customerPhone, earliestDue.first.amount, currency, dueDate, atMorning(earliestDue.second)),
                                now
                            )
                        }
                        val oldest = open.minByOrNull { parseDate(it.date)?.time ?: Long.MAX_VALUE }
                        val oldDate = oldest?.let { parseDate(it.date) }
                        if (oldDate != null) {
                            val lateDate = addCalendarMonth(oldDate)
                            schedule(
                                app, alarmManager,
                                Candidate(KIND_LATE, customerId, customerName, customerPhone, oldest.amount, currency, formatDate(lateDate), atMorning(lateDate)),
                                now
                            )
                        }
                    }
                } finally {
                    transactions.close()
                }
            }
        } finally {
            customers.close()
        }
        scheduleOnboarding(app, alarmManager, uid, now)
        scheduleDailyRefresh(app, alarmManager, now)
    }

    /** Called only by the successful new-account flow; this reminder is never enabled for existing users. */
    fun markNewUser(context: Context, uid: String) {
        val app = context.applicationContext
        if (uid.isBlank() || uid == "guest") return
        val prefs = app.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        if (prefs.getBoolean(KEY_ONBOARDING_SENT_PREFIX + uid, false)) return
        val editor = prefs.edit().putBoolean(KEY_ONBOARDING_NEW_USER_PREFIX + uid, true)
        if (prefs.getLong(KEY_ONBOARDING_STARTED_PREFIX + uid, 0L) <= 0L) {
            editor.putLong(KEY_ONBOARDING_STARTED_PREFIX + uid, System.currentTimeMillis())
        }
        editor.apply()
        if (currentUid(app) == uid) reschedule(app)
    }

    /** Stop the onboarding alarm only after a real operation is committed locally. */
    fun onOperationSaved(context: Context, uid: String) {
        val app = context.applicationContext
        if (uid.isBlank() || uid == "guest") return
        val hasOperation = runCatching { DatabaseHelper(app).hasAnyRecordedOperation(uid) }.getOrDefault(false)
        if (!hasOperation) return
        app.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putBoolean(KEY_ONBOARDING_SENT_PREFIX + uid, true).apply()
        cancelOnboardingAlarm(app, uid)
    }

    fun cancel(context: Context) {
        val app = context.applicationContext
        val manager = app.getSystemService(AlarmManager::class.java) ?: return
        cancelPreviouslyScheduled(app, manager)
    }

    private fun schedule(context: Context, manager: AlarmManager, candidate: Candidate, now: Long) {
        val eventKey = eventKey(context, candidate)
        if (isSent(context, eventKey)) return
        val requestCode = stableCode(eventKey)
        val intent = Intent(context, DebtNotificationReceiver::class.java).apply {
            action = ACTION
            putExtra(EXTRA_KIND, candidate.kind)
            putExtra(EXTRA_USER, currentUid(context))
            putExtra(EXTRA_CUSTOMER_ID, candidate.customerId)
            putExtra(EXTRA_CUSTOMER_NAME, candidate.customerName)
            putExtra(EXTRA_CUSTOMER_PHONE, candidate.customerPhone)
            putExtra(EXTRA_AMOUNT, candidate.amount)
            putExtra(EXTRA_CURRENCY, candidate.currency)
            putExtra(EXTRA_TRIGGER_DATE, candidate.triggerDate)
            putExtra(EXTRA_EVENT_KEY, eventKey)
        }
        val pending = PendingIntent.getBroadcast(
            context, requestCode, intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val whenAt = if (candidate.atMillis <= now) now + 1500L else candidate.atMillis
        manager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, whenAt, pending)
        rememberScheduled(context, requestCode)
    }

    private fun scheduleOnboarding(context: Context, manager: AlarmManager, uid: String, now: Long) {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        if (!prefs.getBoolean(KEY_ONBOARDING_NEW_USER_PREFIX + uid, false) || prefs.getBoolean(KEY_ONBOARDING_SENT_PREFIX + uid, false)) return
        val startedAt = prefs.getLong(KEY_ONBOARDING_STARTED_PREFIX + uid, 0L)
        if (startedAt <= 0L) return
        val db = try { DatabaseHelper(context) } catch (_: Throwable) { return }
        if (db.hasAnyRecordedOperation(uid)) {
            prefs.edit().putBoolean(KEY_ONBOARDING_SENT_PREFIX + uid, true).apply()
            cancelOnboardingAlarm(context, uid)
            return
        }
        val intent = Intent(context, DebtNotificationReceiver::class.java).apply {
            action = ACTION
            putExtra(EXTRA_ONBOARDING, true)
            putExtra(EXTRA_USER, uid)
        }
        val pending = PendingIntent.getBroadcast(
            context, stableCode("$uid:onboarding"), intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val whenAt = max(now + 1500L, startedAt + ONBOARDING_DELAY_MS)
        manager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, whenAt, pending)
        rememberScheduled(context, stableCode("$uid:onboarding"))
    }

    private fun cancelOnboardingAlarm(context: Context, uid: String) {
        val code = stableCode("$uid:onboarding")
        val manager = context.getSystemService(AlarmManager::class.java)
        val pending = PendingIntent.getBroadcast(
            context, code, Intent(context, DebtNotificationReceiver::class.java).setAction(ACTION),
            PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
        )
        if (pending != null) {
            manager?.cancel(pending)
            pending.cancel()
        }
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val ids = prefs.getStringSet(KEY_SCHEDULED, emptySet()).orEmpty().toMutableSet()
        if (ids.remove(code.toString())) prefs.edit().putStringSet(KEY_SCHEDULED, ids).apply()
    }

    private fun scheduleDailyRefresh(context: Context, manager: AlarmManager, now: Long) {
        val intent = Intent(context, DebtNotificationReceiver::class.java).apply {
            action = ACTION
            putExtra(EXTRA_DAILY_REFRESH, true)
        }
        val pending = PendingIntent.getBroadcast(
            context, 731001, intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val next = Calendar.getInstance().apply {
            timeInMillis = now
            set(Calendar.HOUR_OF_DAY, MORNING_HOUR)
            set(Calendar.MINUTE, MORNING_MINUTE)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
            if (timeInMillis <= now) add(Calendar.DAY_OF_YEAR, 1)
        }
        manager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next.timeInMillis, pending)
        rememberScheduled(context, 731001)
    }

    private fun cancelPreviouslyScheduled(context: Context, manager: AlarmManager) {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        prefs.getStringSet(KEY_SCHEDULED, emptySet()).orEmpty().forEach { raw ->
            raw.toIntOrNull()?.let { code ->
                val pending = PendingIntent.getBroadcast(
                    context, code, Intent(context, DebtNotificationReceiver::class.java).setAction(ACTION),
                    PendingIntent.FLAG_NO_CREATE or PendingIntent.FLAG_IMMUTABLE
                )
                if (pending != null) manager.cancel(pending)
            }
        }
        prefs.edit().remove(KEY_SCHEDULED).apply()
    }

    private fun rememberScheduled(context: Context, code: Int) {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val ids = prefs.getStringSet(KEY_SCHEDULED, emptySet()).orEmpty().toMutableSet()
        ids.add(code.toString())
        prefs.edit().putStringSet(KEY_SCHEDULED, ids).apply()
    }

    private fun eventKey(context: Context, candidate: Candidate): String =
        if (candidate.kind == KIND_LATE) {
            // Late-debt reminder is intentionally sent once per customer only.
            "${currentUid(context)}:${candidate.kind}:${candidate.customerId}"
        } else {
            "${currentUid(context)}:${candidate.kind}:${candidate.customerId}:${candidate.triggerDate}"
        }

    private fun isSent(context: Context, key: String): Boolean =
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getBoolean(KEY_SENT_PREFIX + key, false)

    private fun markSent(context: Context, key: String) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit()
            .putBoolean(KEY_SENT_PREFIX + key, true).apply()
    }

    private fun currentUid(context: Context): String =
        context.getSharedPreferences("debtix_session", Context.MODE_PRIVATE)
            .getString("current_uid", "").orEmpty()

    private fun parseDate(value: String): Date? = try {
        SimpleDateFormat("yyyy-MM-dd", Locale.US).apply { isLenient = false }.parse(value)
    } catch (_: Throwable) { null }

    private fun formatDate(date: Date): String = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(date)

    private fun addDays(date: Date, days: Int): Date = Calendar.getInstance().apply {
        time = date
        add(Calendar.DAY_OF_YEAR, days)
    }.time
    private fun addCalendarMonth(date: Date): Date = Calendar.getInstance().apply {
        time = date
        add(Calendar.MONTH, 1)
    }.time

    private fun atMorning(date: Date): Long = Calendar.getInstance().apply {
        time = date
        set(Calendar.HOUR_OF_DAY, MORNING_HOUR)
        set(Calendar.MINUTE, MORNING_MINUTE)
        set(Calendar.SECOND, 0)
        set(Calendar.MILLISECOND, 0)
    }.timeInMillis

    private fun stableCode(value: String): Int = value.hashCode() and 0x7fffffff

    internal fun deliver(context: Context, kind: String, customerId: Long, customerName: String, customerPhone: String, amount: Double, currency: String, triggerDate: String, eventKey: String) {
        if (isSent(context, eventKey)) return
        if (!NotificationBadgeStore.isCategoryEnabled(context, kind)) {
            markSent(context, eventKey)
            return
        }
        if (!stillEligible(context, kind, customerId, triggerDate)) {
            markSent(context, eventKey)
            return
        }
        val language = notificationLanguage(context)
        val safeName = customerName.ifBlank { if (language == "en") "Customer" else "العميل" }
        val title = if (language == "en") {
            if (kind == KIND_DUE) "Payment due today" else "Overdue debt"
        } else {
            if (kind == KIND_DUE) "موعد السداد اليوم" else "دين متأخر"
        }
        val body = if (language == "en") {
            if (kind == KIND_DUE) "Payment is due today for $safeName"
            else "A debt for $safeName has been unpaid for a month"
        } else if (kind == KIND_DUE) {
            "حان تاريخ موعد السداد دين $safeName"
        } else {
            "مرّ شهر دون سداد دين $safeName"
        }
        val whatsappText = whatsappMessage(language, customerName, amount, currency)
        // The event key is UID + kind + customer + trigger date, so repeated
        // rescheduling or receiver delivery cannot create a second inbox item.
        if (!NotificationBadgeStore.addOnce(context, title, body, eventKey, kind, customerPhone, whatsappText)) {
            markSent(context, eventKey)
            return
        }
        postSystemNotification(context, title, body, stableCode(eventKey), kind, customerName, customerPhone, amount, currency, triggerDate)
        markSent(context, eventKey)
    }

    private fun stillEligible(context: Context, kind: String, customerId: Long, triggerDate: String): Boolean {
        val uid = currentUid(context)
        if (uid.isBlank() || uid == "guest") return false
        val db = try { DatabaseHelper(context) } catch (_: Throwable) { return false }
        val cursor = try { db.getTransactions(uid, customerId.toInt()) } catch (_: Throwable) { return false }
        return try {
            val debts = ArrayList<DebtRow>()
            var payments = 0.0
            while (cursor.moveToNext()) {
                val type = cursor.getString(cursor.getColumnIndexOrThrow("type")).orEmpty()
                val amount = cursor.getDouble(cursor.getColumnIndexOrThrow("amount"))
                if (type == "debt") debts.add(DebtRow(cursor.getLong(cursor.getColumnIndexOrThrow("id")), amount, cursor.getDouble(cursor.getColumnIndexOrThrow("discount")), cursor.getString(cursor.getColumnIndexOrThrow("date")).orEmpty(), cursor.getString(cursor.getColumnIndexOrThrow("dueDate")).orEmpty()))
                if (type == "payment") payments += amount
            }
            val open = debts.sortedBy { it.date }.map { it.copy() }.toMutableList()
            var pool = payments
            open.forEachIndexed { index, debt ->
                val base = max(0.0, debt.amount - debt.discount)
                val used = minOf(base, pool); pool -= used
                open[index] = debt.copy(amount = base - used)
            }
            val outstanding = open.filter { it.amount > 0.0001 }
            if (outstanding.isEmpty()) return false
            if (kind == KIND_DUE) outstanding.any { it.dueDate == triggerDate }
            else outstanding.minOfOrNull { parseDate(it.date)?.time ?: Long.MAX_VALUE }?.let { oldest ->
                val expected = parseDate(formatDate(Date(oldest)))?.let { formatDate(addCalendarMonth(it)) }
                expected == triggerDate
            } ?: false
        } finally { cursor.close() }
    }

    private fun onboardingLanguage(context: Context, uid: String): String {
        return try {
            val value = JSONObject(DatabaseHelper(context).getSettingsBlob(uid).orEmpty()).optString("language", "ar").lowercase()
            if (value == "en") "en" else "ar"
        } catch (_: Throwable) { "ar" }
    }

    private fun onboardingName(context: Context, uid: String, language: String): String {
        val fromSettings = try {
            val root = JSONObject(DatabaseHelper(context).getSettingsBlob(uid).orEmpty())
            sequenceOf("ownerName", "userName", "displayName", "name").map { root.optString(it).trim() }.firstOrNull { it.isNotBlank() }.orEmpty()
        } catch (_: Throwable) { "" }
        if (fromSettings.isNotBlank()) return fromSettings
        val fromFirebase = try { FirebaseAuth.getInstance().currentUser?.displayName?.trim().orEmpty() } catch (_: Throwable) { "" }
        if (fromFirebase.isNotBlank()) return fromFirebase
        return try { FirebaseAuth.getInstance().currentUser?.email?.substringBefore('@')?.trim().orEmpty() } catch (_: Throwable) { "" }
    }

    private fun deliverOnboarding(context: Context, uid: String) {
        val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        if (uid.isBlank() || uid == "guest" ||
            !prefs.getBoolean(KEY_ONBOARDING_NEW_USER_PREFIX + uid, false) ||
            prefs.getBoolean(KEY_ONBOARDING_SENT_PREFIX + uid, false)
        ) return
        if (currentUid(context) != uid) return
        val db = try { DatabaseHelper(context) } catch (_: Throwable) { return }
        if (db.hasAnyRecordedOperation(uid)) {
            prefs.edit().putBoolean(KEY_ONBOARDING_SENT_PREFIX + uid, true).apply()
            cancelOnboardingAlarm(context, uid)
            return
        }
        val language = onboardingLanguage(context, uid)
        val name = onboardingName(context, uid, language)
        val safeName = name.ifBlank { if (language == "en") "There" else "صديقنا" }
        val title = if (language == "en") "$safeName, a reminder from Noryx" else "$safeName، تذكير من نوريكس"
        val body = if (language == "en") "You have not recorded a transaction yet. Add your first debt, payment, financial entry, sale, or purchase to keep your records up to date." else "لم تسجل أي عملية بعد. سجّل أول دين أو سداد أو حركة مالية أو بيع أو شراء ليبقى حسابك محدثاً."
        postOnboardingNotification(context, title, body, stableCode("$uid:onboarding"), language)
        val now = System.currentTimeMillis()
        prefs.edit().putLong(KEY_ONBOARDING_STARTED_PREFIX + uid, now).apply()
        context.getSystemService(AlarmManager::class.java)?.let { scheduleOnboarding(context, it, uid, now) }
    }

    private fun postOnboardingNotification(context: Context, title: String, body: String, id: Int, language: String): Boolean {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && context.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return false
        val manager = context.getSystemService(NotificationManager::class.java)
        val channelId = if (language == "en") ONBOARDING_CHANNEL_EN else ONBOARDING_CHANNEL_AR
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channelName = if (language == "en") "Getting started with Noryx" else "البدء باستخدام نوريكس"
            val channel = NotificationChannel(channelId, channelName, NotificationManager.IMPORTANCE_DEFAULT).apply {
                description = if (language == "en") "Helpful reminders for new Noryx accounts" else "تذكيرات مساعدة للحسابات الجديدة في نوريكس"
            }
            manager.createNotificationChannel(channel)
        }
        val intent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
            putExtra("debtix_notification_route", "dashboard.html")
        }
        val pending = PendingIntent.getActivity(context, id, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        val notification = NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.drawable.logo)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setAutoCancel(true)
            .setContentIntent(pending)
            .build()
        NotificationManagerCompat.from(context).notify(id, notification)
        return true
    }

    private fun postSystemNotification(context: Context, title: String, body: String, id: Int, kind: String, customerName: String, customerPhone: String, amount: Double, currency: String, triggerDate: String) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            context.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) return
        val manager = context.getSystemService(NotificationManager::class.java)
        val language = notificationLanguage(context)
        val channelId = if (language == "en") CHANNEL_ID_EN else CHANNEL_ID
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channelName = if (language == "en") CHANNEL_NAME_EN else CHANNEL_NAME
            manager.createNotificationChannel(NotificationChannel(channelId, channelName, NotificationManager.IMPORTANCE_DEFAULT))
        }
        val intent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
        }
        val pending = PendingIntent.getActivity(context, id, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        val whatsappText = whatsappMessage(language, customerName, amount, currency)
        val whatsappIntent = Intent(context, DebtNotificationReceiver::class.java).apply {
            action = ACTION_WHATSAPP
            putExtra(EXTRA_NOTIFICATION_ID, id)
            putExtra(EXTRA_CUSTOMER_PHONE, customerPhone)
            putExtra("whatsapp_text", whatsappText)
        }
        val whatsappPending = PendingIntent.getBroadcast(
            context, id xor 0x51A7, whatsappIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        val actionLabel = if (language == "en") "Send via WhatsApp" else "إرسال عبر واتساب"
        val notification = NotificationCompat.Builder(context, channelId)
            .setSmallIcon(R.drawable.logo)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setAutoCancel(true)
            .setContentIntent(pending)
            .addAction(NotificationCompat.Action.Builder(0, actionLabel, whatsappPending).build())
            .build()
        NotificationManagerCompat.from(context).notify(id, notification)
    }

    private fun notificationLanguage(context: Context): String {
        return try {
            val uid = currentUid(context)
            val value = JSONObject(DatabaseHelper(context).getSettingsBlob(uid).orEmpty()).optString("language", "ar").lowercase()
            if (value == "en") "en" else "ar"
        } catch (_: Throwable) { "ar" }
    }

    private fun whatsappMessage(language: String, customerName: String, amount: Double, currency: String): String {
        val name = customerName.ifBlank { if (language == "en") "Customer" else "العميل" }
        val amountText = java.text.DecimalFormat("#,##0.##", java.text.DecimalFormatSymbols(Locale.US)).format(amount)
        val money = if (currency.isBlank()) amountText else "$amountText $currency"
        return if (language == "en") {
            "Hello $name, you have an outstanding amount of $money. Please kindly make the payment. Thank you."
        } else {
            "مرحباً $name، يوجد عليكم مبلغ قدره $money. نرجو منكم التكرم بالسداد. شكرًا لكم."
        }
    }

    private fun normalizeWhatsappPhone(context: Context, raw: String): String {
        var value = raw.map { ch ->
            when (ch) {
                in '٠'..'٩' -> ('0'.code + ch.code - '٠'.code).toChar()
                in '۰'..'۹' -> ('0'.code + ch.code - '۰'.code).toChar()
                else -> ch
            }
        }.joinToString("").trim()
        if (value.startsWith("00")) value = value.substring(2)
        value = value.filter { it.isDigit() }
        if (value.startsWith("0")) {
            val country = try {
                val locale = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                    context.resources.configuration.locales[0]
                } else {
                    @Suppress("DEPRECATION")
                    context.resources.configuration.locale
                }
                locale.country.uppercase(Locale.US)
            } catch (_: Throwable) {
                Locale.getDefault().country.uppercase(Locale.US)
            }
            val callingCode = mapOf("YE" to "967", "SA" to "966", "AE" to "971", "OM" to "968", "EG" to "20", "JO" to "962", "KW" to "965", "QA" to "974", "BH" to "973", "IQ" to "964", "SD" to "249", "SY" to "963", "TR" to "90")[country]
            if (!callingCode.isNullOrBlank()) value = callingCode + value.dropWhile { it == '0' }
        }
        return value
    }

    internal fun openWhatsappFromNotification(context: Context, rawPhone: String, text: String): Boolean =
        openWhatsapp(context, rawPhone, text)

    private fun openWhatsapp(context: Context, rawPhone: String, text: String): Boolean {
        val phone = normalizeWhatsappPhone(context, rawPhone)
        if (phone.isBlank()) {
            Toast.makeText(context, if (notificationLanguage(context) == "en") "This customer has no phone number" else "لا يوجد رقم هاتف محفوظ لهذا العميل", Toast.LENGTH_LONG).show()
            return false
        }
        val uri = Uri.parse("whatsapp://send?phone=$phone&text=${Uri.encode(text)}")
        for (packageName in listOf("com.whatsapp", "com.whatsapp.w4b")) {
            try {
                context.startActivity(Intent(Intent.ACTION_VIEW, uri).apply {
                    setPackage(packageName)
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                })
                return true
            } catch (_: Throwable) { }
        }
        Toast.makeText(context, if (notificationLanguage(context) == "en") "WhatsApp is not installed" else "تطبيق واتساب غير مثبت على الجهاز", Toast.LENGTH_LONG).show()
        return false
    }

    class DebtNotificationReceiver : BroadcastReceiver() {
        override fun onReceive(context: Context, intent: Intent?) {
            val incoming = intent ?: return
            if (incoming.action == ACTION_WHATSAPP) {
                val notificationId = incoming.getIntExtra(EXTRA_NOTIFICATION_ID, -1)
                if (notificationId >= 0) {
                    NotificationManagerCompat.from(context).cancel(notificationId)
                }
                openWhatsapp(context, incoming.getStringExtra(EXTRA_CUSTOMER_PHONE).orEmpty(), incoming.getStringExtra("whatsapp_text").orEmpty())
                return
            }
            if (incoming.getBooleanExtra(EXTRA_ONBOARDING, false)) {
                deliverOnboarding(context, incoming.getStringExtra(EXTRA_USER).orEmpty())
                return
            }
            if (incoming.getBooleanExtra(EXTRA_DAILY_REFRESH, false)) {
                reschedule(context)
                return
            }
            val kind = incoming.getStringExtra(EXTRA_KIND).orEmpty()
            val eventKey = incoming.getStringExtra(EXTRA_EVENT_KEY).orEmpty()
            if (kind.isBlank() || eventKey.isBlank()) return
            deliver(
                context,
                kind,
                incoming.getLongExtra(EXTRA_CUSTOMER_ID, -1L),
                incoming.getStringExtra(EXTRA_CUSTOMER_NAME).orEmpty(),
                incoming.getStringExtra(EXTRA_CUSTOMER_PHONE).orEmpty(),
                incoming.getDoubleExtra(EXTRA_AMOUNT, 0.0),
                incoming.getStringExtra(EXTRA_CURRENCY).orEmpty(),
                incoming.getStringExtra(EXTRA_TRIGGER_DATE).orEmpty(),
                eventKey
            )
        }
    }
}
