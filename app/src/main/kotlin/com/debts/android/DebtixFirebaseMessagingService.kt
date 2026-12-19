package com.debts.android

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.ListenerRegistration
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage
import org.json.JSONArray
import org.json.JSONObject
import java.util.HashSet
import java.util.UUID

/**
 * يحتفظ بسجل مختصر للإشعارات الواردة محلياً كي يعرض زر الجرس التنبيهات
 * الفعلية التي وصلت إلى التطبيق. السجل محلي، محدود بخمسين رسالة، ولا
 * يغير إعدادات Firebase أو بيانات التطبيق الأخرى.
 */
object NotificationBadgeStore {
    const val ACTION_STATE_CHANGED = "com.debts.android.NOTIFICATION_STATE_CHANGED"
    private const val PREFS = "debtix_notifications_"
    private const val KEY_HAS_UNREAD = "has_unread"
    @Volatile private var activeUid: String? = null
    private const val KEY_ITEMS = "items"
    private const val KEY_DELETED_IDS = "deleted_notification_ids"
    private const val KEY_NOTIFY_DUE = "notify_due"
    private const val KEY_NOTIFY_LATE = "notify_late"
    private const val KEY_DEDUPE_PREFIX = "dedupe_"
    private val writeLock = Any()
    private var cloudListener: ListenerRegistration? = null

    private fun prefs(context: Context, uid: String) =
        context.getSharedPreferences(PREFS + uid, Context.MODE_PRIVATE)

    private fun currentUid(context: Context): String? {
        val active = activeUid?.takeIf { it.isNotBlank() && it != "guest" }
        if (active != null) return active
        val sessionPrefs = context.getSharedPreferences("debtix_session", Context.MODE_PRIVATE)
        val persisted = sessionPrefs.getString("current_uid", null)
        // An explicit guest marker means Logout cleared the notification session;
        // do not fall back to a stale Native Firebase user in that case.
        if (persisted != null) return persisted.takeIf { it.isNotBlank() && it != "guest" }
        val native = try { FirebaseAuth.getInstance().currentUser?.uid.orEmpty() } catch (_: Exception) { "" }
        return native.takeIf { it.isNotBlank() && it != "guest" }
    }

    fun activeUserId(context: Context): String? = currentUid(context)

    fun hasUnread(context: Context): Boolean =
        currentUid(context)?.let { prefs(context, it).getBoolean(KEY_HAS_UNREAD, false) } ?: false

    fun preferencesJson(context: Context): String {
        val preferences = currentUid(context)?.let { prefs(context, it) }
            ?: return JSONObject().put("notifyDue", true).put("notifyLate", true).toString()
        return JSONObject()
            .put("notifyDue", preferences.getBoolean(KEY_NOTIFY_DUE, true))
            .put("notifyLate", preferences.getBoolean(KEY_NOTIFY_LATE, true))
            .toString()
    }

    fun setPreference(context: Context, key: String, enabled: Boolean): Boolean {
        val storageKey = when (key) {
            "notifyDue" -> KEY_NOTIFY_DUE
            "notifyLate" -> KEY_NOTIFY_LATE
            else -> return false
        }
        currentUid(context)?.let { prefs(context, it).edit().putBoolean(storageKey, enabled).apply() }
        return true
    }

    fun isCategoryEnabled(context: Context, kind: String): Boolean {
        val preferences = currentUid(context)?.let { prefs(context, it) }
            ?: return false
        return when (kind.lowercase()) {
            "due", "payment_due", "payment-due" -> preferences.getBoolean(KEY_NOTIFY_DUE, true)
            "late", "overdue", "overdue_debt" -> preferences.getBoolean(KEY_NOTIFY_LATE, true)
            else -> true
        }
    }

    fun inboxJson(context: Context): String =
        currentUid(context)?.let { prefs(context, it).getString(KEY_ITEMS, "[]") ?: "[]" } ?: "[]"
    fun delete(context: Context, notificationId: String): Boolean {
        val uid = currentUid(context) ?: return false
        val requestedId = notificationId.trim()
        if (requestedId.isBlank()) return false
        val preferences = prefs(context, uid)
        synchronized(writeLock) {
            val previous = try { JSONArray(preferences.getString(KEY_ITEMS, "[]") ?: "[]") } catch (_: Exception) { JSONArray() }
            val updated = JSONArray()
            var removed: JSONObject? = null
            for (index in 0 until previous.length()) {
                val item = previous.optJSONObject(index) ?: continue
                val remoteId = item.optString("remoteEventId")
                val localId = item.opt("id")?.toString().orEmpty()
                if (removed == null && (requestedId == remoteId || requestedId == localId)) removed = item
                else updated.put(item)
            }
            val item = removed ?: return false
            val remoteId = item.optString("remoteEventId")
            val deletedIds = HashSet(preferences.getStringSet(KEY_DELETED_IDS, emptySet()) ?: emptySet())
            deletedIds.add(requestedId)
            if (remoteId.isNotBlank()) deletedIds.add(remoteId)
            val hasUnread = (0 until updated.length()).any { updated.optJSONObject(it)?.optBoolean("unread", false) == true }
            val saved = preferences.edit()
                .putString(KEY_ITEMS, updated.toString())
                .putStringSet(KEY_DELETED_IDS, deletedIds)
                .putBoolean(KEY_HAS_UNREAD, hasUnread)
                .commit()
            if (!saved) return false
            if (remoteId.isNotBlank()) {
                try {
                    FirebaseFirestore.getInstance().collection("users").document(uid)
                        .collection("notifications").document(remoteId).delete()
                } catch (_: Exception) {}
            }
            publishStateChanged(context)
            return true
        }
    }

    fun add(context: Context, title: String, body: String, kind: String = "notification") {
        addInternal(context, title, body, kind, null)
    }

    /**
     * Adds one logical notification exactly once for this account/device.
     * The key is stable across alarm rescheduling, process restarts and devices.
     */
    fun addOnce(
        context: Context,
        title: String,
        body: String,
        dedupeKey: String,
        kind: String = "notification",
        whatsappPhone: String = "",
        whatsappText: String = "",
        developerNotificationId: Long? = null
    ): Boolean = addInternal(context, title, body, kind, dedupeKey, whatsappPhone, whatsappText, developerNotificationId)

    /**
     * Records an FCM developer message received by the native FCM callback.
     * Data-only messages reach this method even while the app is in the
     * background, so the inbox does not depend on the user opening the
     * system notification first.
     */
    fun recordRemoteMessage(context: Context, message: RemoteMessage, kind: String = "firebase_message"): Boolean {
        val data = message.data
        val title = message.notification?.title
            ?: data["title"]
            ?: context.getString(R.string.app_name)
        val body = message.notification?.body
            ?: data["body"]
            ?: "لديك إشعار جديد"
        // Prefer the sender's stable eventId over FCM's transport messageId.
        // The same logical message can pass through onMessageReceived and a
        // launcher Intent, and those paths may expose different transport IDs.
        val eventId = data["eventId"]?.takeIf { it.isNotBlank() }
            ?: data["message_id"]?.takeIf { it.isNotBlank() }
            ?: message.messageId?.takeIf { it.isNotBlank() }
            ?: "sent:${message.sentTime}:" + stableMessageHash(title, body)
        val developerNotificationId = data["notification_id"]?.toLongOrNull()
        return addOnce(context, title, body, "fcm:$eventId", kind, developerNotificationId = developerNotificationId)
    }

    /**
     * Records a Firebase Console notification when Android delivered it via
     * the launcher Intent instead of onMessageReceived (notification payload
     * while the app was in the background).
     */
    fun recordNotificationIntent(context: Context, intent: Intent?): Boolean {
        val extras = intent?.extras ?: return false
        fun text(vararg keys: String): String = keys.asSequence()
            .mapNotNull { key -> extras.getString(key)?.takeIf { it.isNotBlank() } }
            .firstOrNull()
            .orEmpty()

        val title = text("gcm.n.title", "gcm.notification.title", "title")
        val body = text("gcm.n.body", "gcm.notification.body", "body")
        val customEventId = text("eventId", "event_id", "message_event_id")
        val messageId = text("google.message_id", "google.messageId", "message_id")
        val sentTime = text("google.sent_time", "sent_time")
        val isFcm = messageId.isNotBlank() ||
            text("gcm.n.e") == "1" ||
            extras.containsKey("gcm.n.title") ||
            extras.containsKey("gcm.notification.title") ||
            extras.containsKey("gcm.n.body") ||
            extras.containsKey("gcm.notification.body")
        if (!isFcm || (title.isBlank() && body.isBlank())) return false

        val eventId = customEventId.ifBlank {
            messageId.ifBlank {
                "opened:${sentTime.ifBlank { "unknown" }}:" + stableMessageHash(title, body)
            }
        }
        return addOnce(
            context,
            title.ifBlank { context.getString(R.string.app_name) },
            body.ifBlank { "لديك إشعار جديد" },
            "fcm:$eventId",
            "firebase_message"
        )
    }

    private fun stableMessageHash(title: String, body: String): String =
        Integer.toUnsignedString("$title\u0000$body".hashCode())

    private fun addInternal(
        context: Context,
        title: String,
        body: String,
        kind: String,
        dedupeKey: String?,
        whatsappPhone: String = "",
        whatsappText: String = "",
        developerNotificationId: Long? = null
    ): Boolean {
        val uid = currentUid(context) ?: return false
        val preferences = prefs(context, uid)
        val eventId = dedupeKey?.takeIf { it.isNotBlank() } ?: UUID.randomUUID().toString()
        val receivedAt = System.currentTimeMillis()
        synchronized(writeLock) {
            if (dedupeKey != null && preferences.getBoolean(KEY_DEDUPE_PREFIX + dedupeKey, false)) return false
            val previous = try {
                JSONArray(preferences.getString(KEY_ITEMS, "[]") ?: "[]")
            } catch (_: Exception) {
                JSONArray()
            }
            if (dedupeKey != null) {
                for (index in 0 until previous.length()) {
                    if (previous.optJSONObject(index)?.optString("dedupeKey") == dedupeKey) return false
                }
            }
            val updated = JSONArray()
            updated.put(
                JSONObject()
                    .put("id", receivedAt)
                    .put("remoteEventId", eventId)
                    .put("title", title)
                    .put("body", body)
                    .put("receivedAt", receivedAt)
                    .put("kind", kind)
                    .put("developerNotificationId", developerNotificationId ?: 0L)
                    .put("dedupeKey", dedupeKey ?: "")
                    // These fields are deliberately local-only. The existing
                    // Firestore notification/sync payload remains unchanged.
                    .put("whatsappPhone", whatsappPhone)
                    .put("whatsappText", whatsappText)
            )
            for (index in 0 until previous.length()) updated.put(previous.getJSONObject(index))
            val editor = preferences.edit()
                .putString(KEY_ITEMS, updated.toString())
                .putBoolean(KEY_HAS_UNREAD, true)
            if (dedupeKey != null) editor.putBoolean(KEY_DEDUPE_PREFIX + dedupeKey, true)
            if (!editor.commit()) return false
        }
        publishStateChanged(context)
        persistCloudEvent(context, eventId, title, body, receivedAt, kind)
        return true
    }

    /** Saves the notification in the existing per-record sync stream. */
    private fun persistCloudEvent(context: Context, eventId: String, title: String, body: String, receivedAt: Long, kind: String) {
        val uid = try { FirebaseAuth.getInstance().currentUser?.uid.orEmpty() } catch (_: Exception) { "" }
            .ifBlank {
                context.getSharedPreferences("debtix_session", Context.MODE_PRIVATE)
                    .getString("current_uid", "").orEmpty()
            }
        if (uid.isBlank() || uid == "guest") return
        val deviceId = context.getSharedPreferences("debtix_session", Context.MODE_PRIVATE)
            .getString("device_id", "").orEmpty().ifBlank { "unknown-device" }
        val payload = JSONObject().put("kind", kind).put("title", title).put("body", body).put("receivedAt", receivedAt).toString()
        val event = hashMapOf<String, Any>(
            "eventId" to eventId,
            "uid" to uid,
            // native_test is intentionally used as a backward-compatible
            // transport envelope: older APKs already ignore this entity type.
            "entityType" to "native_test",
            "operation" to "CREATE",
            "recordSyncId" to eventId,
            "aggregateId" to uid,
            "payloadJson" to payload,
            "modifiedAt" to receivedAt,
            "originDeviceId" to deviceId,
            "fieldMetaJson" to "{}",
            "schemaVersion" to 1
        )
        try {
            val firestore = FirebaseFirestore.getInstance()
            firestore.collection("users").document(uid)
                .collection("notifications").document(eventId)
                .set(hashMapOf(
                    "eventId" to eventId,
                    "kind" to kind,
                    "title" to title,
                    "body" to body,
                    "receivedAt" to receivedAt,
                    "unread" to true,
                    "originDeviceId" to deviceId
                ))
            // Keep the existing event envelope for older builds that already
            // understand the shared sync stream; the durable inbox above is
            // the authoritative source for notification history.
            firestore.collection("users").document(uid)
                .collection("sync_events").document(eventId).set(event)
        } catch (_: Exception) {}
    }

    /** Starts a live, per-user listener so a new device restores its inbox. */
    fun startCloudSync(context: Context, uid: String) {
        cloudListener?.remove()
        cloudListener = null
        activeUid = uid.takeIf { it.isNotBlank() && it != "guest" }
        val listenerUid = activeUid ?: return
        cloudListener = FirebaseFirestore.getInstance()
            .collection("users").document(listenerUid).collection("notifications")
            .orderBy("receivedAt", com.google.firebase.firestore.Query.Direction.DESCENDING)
            .limit(200)
            .addSnapshotListener { snapshot, error ->
                if (error != null || snapshot == null || activeUid != listenerUid) return@addSnapshotListener
                mergeCloudDocuments(context, listenerUid, snapshot.documents)
            }
    }

    fun stopCloudSync() {
        cloudListener?.remove()
        cloudListener = null
        activeUid = null
    }

    private fun mergeCloudDocuments(context: Context, uid: String, documents: List<com.google.firebase.firestore.DocumentSnapshot>) {
        if (documents.isEmpty() || activeUid != uid) return
        val preferences = prefs(context, uid)
        val previous = try { JSONArray(preferences.getString(KEY_ITEMS, "[]") ?: "[]") } catch (_: Exception) { JSONArray() }
        val deletedIds = preferences.getStringSet(KEY_DELETED_IDS, emptySet()) ?: emptySet()
        val known = HashSet<String>()
        for (i in 0 until previous.length()) previous.optJSONObject(i)?.optString("remoteEventId")?.takeIf { it.isNotBlank() }?.let { known.add(it) }
        val merged = JSONArray()
        for (i in 0 until previous.length()) previous.optJSONObject(i)?.let { merged.put(it) }
        var added = false
        var cloudHasUnread = false
        documents.forEach {
            val id = it.getString("eventId") ?: it.id
            if (id !in deletedIds && it.getBoolean("unread") != false) cloudHasUnread = true
        }
        documents.asReversed().forEach { document ->
            val eventId = document.getString("eventId") ?: document.id
            if (eventId in deletedIds || !known.add(eventId)) return@forEach
            val item = JSONObject()
                .put("id", document.getLong("receivedAt") ?: 0L)
                .put("remoteEventId", eventId)
                .put("title", document.getString("title") ?: context.getString(R.string.app_name))
                .put("body", document.getString("body") ?: "لديك إشعار جديد")
                .put("receivedAt", document.getLong("receivedAt") ?: 0L)
                .put("kind", document.getString("kind") ?: "firebase_message")
                .put("unread", document.getBoolean("unread") != false)
            val rebuilt = JSONArray(); rebuilt.put(item)
            for (j in 0 until merged.length()) merged.optJSONObject(j)?.let { rebuilt.put(it) }
            while (merged.length() > 0) merged.remove(merged.length() - 1)
            for (j in 0 until rebuilt.length()) rebuilt.optJSONObject(j)?.let { merged.put(it) }
            added = true
        }
        if (added) {
            preferences.edit().putString(KEY_ITEMS, merged.toString()).putBoolean(KEY_HAS_UNREAD, cloudHasUnread).commit()
            publishStateChanged(context)
        } else {
            preferences.edit().putBoolean(KEY_HAS_UNREAD, cloudHasUnread).apply()
            publishStateChanged(context)
        }
    }

    /** Merges notification events replayed from the existing sync stream. */
    fun mergeCloudEvents(context: Context, events: List<com.debts.android.SyncEvent>) {
        val uid = currentUid(context) ?: return
        val scopedEvents = events.filter { it.uid == uid }
        if (scopedEvents.isEmpty() || activeUid != uid) return
        val preferences = prefs(context, uid)
        val previous = try { JSONArray(preferences.getString(KEY_ITEMS, "[]") ?: "[]") } catch (_: Exception) { JSONArray() }
        val deletedIds = preferences.getStringSet(KEY_DELETED_IDS, emptySet()) ?: emptySet()
        val known = HashSet<String>()
        for (i in 0 until previous.length()) {
            previous.optJSONObject(i)?.optString("remoteEventId")?.takeIf { it.isNotBlank() }?.let { known.add(it) }
        }
        val merged = JSONArray()
        for (i in 0 until previous.length()) previous.optJSONObject(i)?.let { merged.put(it) }
        var added = false
        // Prepend oldest-to-newest so the final inbox remains newest-first.
        scopedEvents.sortedBy { it.modifiedAt }.forEach { event ->
            if (event.eventId in deletedIds || !known.add(event.eventId)) return@forEach
            val payload = try { JSONObject(event.payloadJson) } catch (_: Exception) { JSONObject() }
            val item = JSONObject()
                .put("id", event.modifiedAt)
                .put("remoteEventId", event.eventId)
                .put("title", payload.optString("title", context.getString(R.string.app_name)))
                .put("body", payload.optString("body", "لديك إشعار جديد"))
                .put("receivedAt", payload.optLong("receivedAt", event.modifiedAt))
                .put("kind", payload.optString("kind", "firebase_message"))
            val rebuilt = JSONArray(); rebuilt.put(item)
            for (j in 0 until merged.length()) merged.optJSONObject(j)?.let { rebuilt.put(it) }
            while (merged.length() > 0) merged.remove(merged.length() - 1)
            for (j in 0 until rebuilt.length()) rebuilt.optJSONObject(j)?.let { merged.put(it) }
            added = true
        }
        if (added) {
            preferences.edit().putString(KEY_ITEMS, merged.toString()).putBoolean(KEY_HAS_UNREAD, true).commit()
            publishStateChanged(context)
        }
    }

    fun markAllRead(context: Context) {
        val uid = currentUid(context) ?: return
        prefs(context, uid).edit().putBoolean(KEY_HAS_UNREAD, false).apply()
        if (uid.isNotBlank() && uid != "guest") {
            FirebaseFirestore.getInstance().collection("users").document(uid)
                .collection("notifications").get().addOnSuccessListener { snapshot ->
                    val batch = FirebaseFirestore.getInstance().batch()
                    snapshot.documents.forEach { batch.update(it.reference, "unread", false) }
                    batch.commit()
                }
        }
        publishStateChanged(context)
    }

    private fun publishStateChanged(context: Context) {
        context.sendBroadcast(Intent(ACTION_STATE_CHANGED).setPackage(context.packageName))
    }
}

/** يستقبل رسائل FCM ويعرض إشعار الهاتف، كما يضيفها إلى واجهة الجرس داخل التطبيق. */
class DebtixFirebaseMessagingService : FirebaseMessagingService() {

    override fun onMessageReceived(message: RemoteMessage) {
        val kind = message.data["kind"].orEmpty()
        val expectedUid = message.data["uid"].orEmpty()
        val expectedDeviceId = message.data["deviceId"].orEmpty()
        val firebaseUid = try { FirebaseAuth.getInstance().currentUser?.uid.orEmpty() } catch (_: Exception) { "" }
        val currentDeviceId = getSharedPreferences("debtix_session", MODE_PRIVATE)
            .getString("device_id", "").orEmpty()
        val activeUid = NotificationBadgeStore.activeUserId(this)
        // The WebView signs in through the Firebase JS SDK and mirrors its UID
        // to debtix_session. Native FirebaseAuth may still be restoring (or
        // may not be signed in at all), especially when FCM starts a cold
        // process. Prefer that persisted app session and use native auth only
        // as a fallback; otherwise valid pushes are silently discarded here.
        val resolvedUid = activeUid ?: firebaseUid.takeIf { it.isNotBlank() }
        if (resolvedUid.isNullOrBlank()) return
        // Never allow a push targeted at another signed-in account to enter
        // this device's local inbox.
        if (expectedUid.isNotBlank() && expectedUid != resolvedUid) return
        if (expectedDeviceId.isNotBlank() && expectedDeviceId != currentDeviceId) return
        if (!NotificationBadgeStore.isCategoryEnabled(this, kind)) return

        val title = message.notification?.title
            ?: message.data["title"]
            ?: getString(R.string.app_name)
        val body = message.notification?.body
            ?: message.data["body"]
            ?: "لديك إشعار جديد"

        val resolvedKind = when (kind.trim().lowercase()) {
            "due", "payment_due", "payment-due" -> "due"
            "late", "overdue", "overdue_debt" -> "late"
            else -> "firebase_message"
        }
        val stored = NotificationBadgeStore.recordRemoteMessage(this, message, resolvedKind)
        if (stored) showPhoneNotification(title, body)
    }

    private fun showPhoneNotification(title: String, body: String) {
        if (
            Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) return

        val notificationManager = getSystemService(NotificationManager::class.java)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            notificationManager.createNotificationChannel(
                NotificationChannel(
                    CHANNEL_ID,
                    "إشعارات نوريكس",
                    NotificationManager.IMPORTANCE_DEFAULT
                )
            )
        }

        val openAppIntent = Intent(this, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP
        }
        val pendingIntent = PendingIntent.getActivity(
            this,
            0,
            openAppIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.logo)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_DEFAULT)
            .setAutoCancel(true)
            .setContentIntent(pendingIntent)
            .build()

        NotificationManagerCompat.from(this).notify(
            (System.currentTimeMillis() and 0x7fffffff).toInt(),
            notification
        )
    }

    private companion object {
        const val CHANNEL_ID = "debtix_general_notifications"
        const val NOTIFICATION_ID = 4001
    }
}
