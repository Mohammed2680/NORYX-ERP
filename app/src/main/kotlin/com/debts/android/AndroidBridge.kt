package com.debts.android

import android.content.ContentValues
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import android.content.SharedPreferences
import android.content.res.Configuration
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.graphics.pdf.PdfDocument
import android.graphics.RectF
import androidx.biometric.BiometricManager
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.print.PrintAttributes
import android.print.PrintManager
import android.util.Base64
import android.util.Log
import android.webkit.JavascriptInterface
import android.webkit.WebView
import android.database.sqlite.SQLiteDatabase
import android.widget.Toast
import androidx.core.content.FileProvider
import org.json.JSONArray
import org.json.JSONObject
import com.google.zxing.BarcodeFormat
import com.google.zxing.qrcode.QRCodeWriter
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.GoogleAuthProvider
import android.content.Intent
import java.io.File
import java.io.FileOutputStream
import java.text.DecimalFormat
import java.text.DecimalFormatSymbols
import java.util.UUID
import java.security.SecureRandom
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean
import com.debts.android.printing.NoryxPrintManager

class AndroidBridge(
    private val context: Context,
    private val webView: WebView? = null
) {


    private val db = DatabaseHelper(context)
    private val syncMutations by lazy { SyncMutationRepository(context) { currentUserId } }
    @Volatile private var pendingDebtAttachmentData = ""
    private val printerManager by lazy { NoryxPrintManager(context, webView) }

    /**
     * تُخزَّن الجلسة الحالية (uid المستخدم المسجّل دخوله عبر Firebase من
     * جانب JavaScript) في SharedPreferences منفصلة عن أي تفضيلات أخرى،
     * بحيث يستمر ربط قاعدة البيانات بالمستخدم الصحيح حتى بعد إغلاق
     * التطبيق وإعادة فتحه قبل أن تعيد صفحة JS استدعاء setCurrentUser.
     */
    private val sessionPrefs: SharedPreferences =
        context.getSharedPreferences("debtix_session", Context.MODE_PRIVATE)

    /** معرّف افتراضي يُستخدم فقط إن لم يسجّل أي مستخدم دخوله بعد */
    private val GUEST_USER_ID = "guest"

    private var currentUserId: String
        get() = sessionPrefs.getString("current_uid", GUEST_USER_ID) ?: GUEST_USER_ID
        set(value) {
            sessionPrefs.edit().putString("current_uid", value).commit()
            Unit
        }

    private val restoreChunkBuffer = StringBuilder()
    private val restoreChunkLock = Any()
    private val maxRestoreBytes = 20 * 1024 * 1024

    /** Launches a non-customer Native screen and reports failure synchronously for WebView fallback. */
    private fun launchActivitySafely(intent: Intent): Boolean {
        val launched = AtomicBoolean(false)
        val done = CountDownLatch(1)
        val launch = Runnable {
            try {
                if (context !is android.app.Activity) intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                context.startActivity(intent)
                launched.set(true)
            } catch (error: Throwable) {
                Log.e("NATIVE_ROUTE", "activity-launch-failed", error)
            } finally {
                done.countDown()
            }
        }
        if (android.os.Looper.myLooper() == android.os.Looper.getMainLooper()) {
            launch.run()
        } else {
            android.os.Handler(android.os.Looper.getMainLooper()).post(launch)
            try { done.await(2, TimeUnit.SECONDS) } catch (_: InterruptedException) {
                Thread.currentThread().interrupt()
            }
        }
        return launched.get()
    }

    /** يعيد حالة وجود إشعارات غير مقروءة لشارة الجرس داخل WebView. */
    @JavascriptInterface
    fun hasUnreadNotifications(): Boolean = NotificationBadgeStore.hasUnread(context)

    /** يعيد آخر إشعارات FCM المخزنة محلياً إلى صفحة صندوق الإشعارات. */
    @JavascriptInterface
    fun getNotificationInbox(): String = NotificationBadgeStore.inboxJson(context)
    /** Permanently removes one item from the signed-in user's notification inbox. */
    @JavascriptInterface
    fun deleteNotification(notificationId: String): Boolean = NotificationBadgeStore.delete(context, notificationId)

    /** يصفّر شارة غير المقروء بعد فتح صندوق الإشعارات. */
    @JavascriptInterface
    fun markNotificationsRead() {
        NotificationBadgeStore.markAllRead(context)
    }

    /** Sends a viewed/clicked event using the authenticated Laravel session. */
    @JavascriptInterface
    fun trackDeveloperNotificationEvent(notificationId: String, event: String): Boolean {
        val id = notificationId.toLongOrNull() ?: return false
        if (event != "viewed" && event != "clicked") return false
        val uid = NotificationBadgeStore.activeUserId(context) ?: return false
        LaravelSyncApi(context).reportDeveloperNotificationEvent(uid, id, event)
        return true
    }

    /** Opens the same prefilled WhatsApp message used by the system reminder action. */
    @JavascriptInterface
    fun openWhatsappFromNotification(phone: String, text: String): Boolean =
        DebtNotificationScheduler.openWhatsappFromNotification(context, phone, text)

    /** Returns notification preferences used by the settings toggles. */
    @JavascriptInterface
    fun getNotificationPreferences(): String = NotificationBadgeStore.preferencesJson(context)

    /** Saves only the two supported notification categories. */
    @JavascriptInterface
    fun setNotificationPreference(key: String, enabled: Boolean): Boolean =
        NotificationBadgeStore.setPreference(context, key, enabled)

    /** Daily usage reminder preferences; isolated from Firebase and sync state. */
    @JavascriptInterface
    fun getDailyUsageReminderPreferences(): String = DailyUsageReminder.preferencesJson(context)

    @JavascriptInterface
    fun setDailyUsageReminderEnabled(enabled: Boolean): Boolean =
        DailyUsageReminder.setEnabled(context, enabled)

    @JavascriptInterface
    fun setDailyUsageReminderLanguage(language: String): Boolean =
        DailyUsageReminder.setLanguage(context, language)

    /** Opens the Android-only QR access screen; it contains navigation data only. */
    @JavascriptInterface
    fun openQrAccess(): Boolean = launchActivitySafely(Intent(context, QrAccessActivity::class.java))

    /** Opens Native Reports while keeping reports.html as a reliable WebView fallback. */
    @JavascriptInterface
    fun openNativeReports(): Boolean = launchActivitySafely(Intent(context, NativeReportsActivity::class.java))

    /** Opens the Native invoice list; customer-specific print URLs remain WebView-only. */
    @JavascriptInterface
    fun openNativeInvoices(): Boolean = launchActivitySafely(Intent(context, NativeInvoicesActivity::class.java))

    /** Opens Native customer details while keeping customer.html as a safe fallback. */
    @JavascriptInterface
    fun openNativeCustomerDetails(customerId: Int): Boolean {
        if (customerId < 0) return false
        return launchActivitySafely(Intent(context, NativeCustomerDetailsActivity::class.java).apply {
            // Write both keys for forward compatibility with older activity builds.
            putExtra("customerId", customerId)
            putExtra("id", customerId)
        })
    }

    /** Opens the Native debt form for an existing customer while keeping the WebView form as fallback. */
    @JavascriptInterface
    fun openNativeDebt(customerId: Int, customerName: String): Boolean {
        if (customerId < 0) return false
        return launchActivitySafely(Intent(context, NativeDebtActivity::class.java).apply {
            putExtra("customerId", customerId)
            putExtra("name", customerName)
        })
    }

    /** Opens the Native customer form while keeping the WebView form as a safe fallback. */
    @JavascriptInterface
    fun openNativeAddCustomer(): Boolean {
        return launchActivitySafely(Intent(context, NativeCustomersActivity::class.java).apply {
            putExtra("openAddCustomer", true)
        })
    }

    /** إعدادات خاصة بكل مستخدم (مثل تفعيل البصمة) — مفصولة حسب uid */
    private fun userPrefs(uid: String): SharedPreferences =
        context.getSharedPreferences("debtix_user_$uid", Context.MODE_PRIVATE)


    /**
     * تستدعيها صفحة auth.js فور نجاح تسجيل الدخول عبر Firebase، وتمرّر لها الـ uid.
     * تربط كل عمليات قاعدة البيانات التالية بهذا المستخدم، وتنقل تلقائياً
     * أي بيانات قديمة (من قبل دعم تعدد المستخدمين) إليه إن وُجدت ولم تُنقل من قبل.
     */
    @JavascriptInterface
    fun setCurrentUser(uid: String): Boolean {

        if (uid.isBlank()) return false

        currentUserId = uid
        DebtNotificationScheduler.reschedule(context)
        DailyUsageReminder.rescheduleIfEnabled(context)
        SyncDiagnostics.append(context, "web-auth-uid-set uid=${uid.take(8)} nativeAuthUid=${FirebaseAuth.getInstance().currentUser?.uid?.take(8) ?: "none"}")
        Log.i("AUTO-SYNC", "web-auth-uid-set uid=${uid.take(8)} nativeAuthUid=${FirebaseAuth.getInstance().currentUser?.uid?.take(8) ?: "none"}")
        RealtimeSyncService.start(context)

        val migrationFlagKey = "legacy_migrated"
        val alreadyMigrated = sessionPrefs.getBoolean(migrationFlagKey, false)

        if (!alreadyMigrated) {
            try {
                db.migrateLegacyDataToUser(uid)
            } catch (e: Exception) {
                // لا نمنع تسجيل الدخول إن فشل النقل؛ البيانات القديمة تبقى محفوظة تحت LEGACY_USER_ID
            }
            sessionPrefs.edit().putBoolean(migrationFlagKey, true).apply()
        }
        // Existing rows predate Native Sync and therefore have no outbox
        // events. Backfill them after legacy ownership is assigned; the
        // operation is idempotent through deterministic event IDs.
        runCatching {
            val count = SyncMutationRepository(context) { uid }.backfillExistingData(uid)
            SyncDiagnostics.append(context, "sync-backfill-complete uid=${uid.take(8)} created=$count")
        }.onFailure {
            SyncDiagnostics.append(context, "sync-backfill-failed error=${it::class.java.simpleName}")
        }
        NotificationBadgeStore.startCloudSync(context, uid)

        return true
    }


    /** Receives only the short-lived Firebase Web ID token for Laravel exchange. */
    @JavascriptInterface
    fun setWebFirebaseIdToken(uid: String, idToken: String): Boolean {
        if (uid.isBlank() || idToken.isBlank()) return false
        return try {
            if (FirebaseAuth.getInstance().currentUser?.uid?.let { it != uid } == true) return false
            LaravelSyncApi.storeWebIdToken(context, uid, idToken)
            RealtimeSyncService.start(context)
            true
        } catch (_: Throwable) { false }
    }

    /** Marks an explicit completed Email/Password or Google login for the UI gate. */
    @JavascriptInterface
    fun markRealLoginSuccess(): Boolean {
        RealLoginEventGate.mark()
        return true
    }

    /** Consumes the one-shot explicit login event; auth.currentUser is never used here. */
    @JavascriptInterface
    fun consumeRealLoginSuccess(): Boolean = RealLoginEventGate.consume()

    /** Persists the new-user welcome marker outside file:// WebView storage. */
    @JavascriptInterface
    fun queueNewUserWelcome(uid: String): Boolean {
        if (uid.isBlank()) return false
        val key = "new_user_welcome_pending_$uid"
        val saved = runCatching {
            synchronized(sessionPrefs) {
                sessionPrefs.edit().putBoolean(key, true).commit()
            }
        }.getOrDefault(false)
        if (saved) runCatching { DebtNotificationScheduler.markNewUser(context, uid) }
        return saved
    }

    /** Consumes only this Firebase user's pending welcome marker, once. */
    @JavascriptInterface
    fun consumeNewUserWelcome(uid: String): Boolean {
        if (uid.isBlank()) return false
        val key = "new_user_welcome_pending_$uid"
        return runCatching {
            synchronized(sessionPrefs) {
                if (!sessionPrefs.getBoolean(key, false)) return@synchronized false
                sessionPrefs.edit().remove(key).commit()
                true
            }
        }.getOrDefault(false)
    }

    /** تُستدعى عند تسجيل الخروج لمنع أي استعلام لاحق من الوصول لبيانات هذا المستخدم بالخطأ */
    @JavascriptInterface
    fun clearCurrentUser() {
        RealLoginEventGate.clear()
        NotificationBadgeStore.stopCloudSync()
        DebtNotificationScheduler.cancel(context)
        DailyUsageReminder.cancel(context)
        currentUserId = GUEST_USER_ID
    }

    /**
     * Deletes the account from Laravel first, then clears local data and the
     * authenticated session. Local data is intentionally retained if the
     * remote deletion fails, so a network error cannot cause accidental loss.
     */
    @JavascriptInterface
    fun deleteAccount(): String {
        val uid = currentUserId
        if (uid.isBlank() || uid == GUEST_USER_ID) {
            return JSONObject().put("ok", false).put("error", "AUTH_REQUIRED").toString()
        }
        return try {
            val remote = LaravelSyncApi(context.applicationContext).deleteAccount(uid)
            val deleted = remote.optBoolean("deleted", remote.optBoolean("ok", true))
            if (!deleted) {
                JSONObject().put("ok", false).put("error", "ACCOUNT_DELETE_NOT_CONFIRMED").toString()
            } else {
                val firebaseUser = FirebaseAuth.getInstance().currentUser
                if (firebaseUser != null && firebaseUser.uid != uid) {
                    return JSONObject().put("ok", false).put("error", "FIREBASE_UID_MISMATCH").toString()
                }
                if (firebaseUser == null) {
                    return JSONObject()
                        .put("ok", true)
                        .put("deleted", true)
                        .put("firebaseDeleteRequired", true)
                        .put("uid", uid)
                        .toString()
                }
                com.google.android.gms.tasks.Tasks.await(
                    firebaseUser.delete(),
                    30,
                    java.util.concurrent.TimeUnit.SECONDS,
                )
                db.wipeAllData(uid)
                LaravelSyncApi(context.applicationContext).clearCachedSession()
                clearCurrentUser()
                JSONObject()
                    .put("ok", true)
                    .put("deleted", true)
                    .put("firebaseDeleted", true)
                    .toString()
            }
        } catch (error: Throwable) {
            Log.e("ACCOUNT_DELETE", "remote account deletion failed", error)
            val message = error.message ?: "ACCOUNT_DELETE_FAILED"
            val requiresRecentLogin = message.contains("requires-recent-login", ignoreCase = true) ||
                error::class.java.name.contains("RecentLogin", ignoreCase = true)
            JSONObject()
                .put("ok", false)
                .put("error", if (requiresRecentLogin) "REQUIRES_RECENT_LOGIN" else message)
                .toString()
        }
    }

    @JavascriptInterface
    fun finalizeAccountDeletion(): String {
        val uid = currentUserId
        if (uid.isBlank() || uid == GUEST_USER_ID) {
            return JSONObject().put("ok", false).put("error", "AUTH_REQUIRED").toString()
        }
        return try {
            db.wipeAllData(uid)
            LaravelSyncApi(context.applicationContext).clearCachedSession()
            clearCurrentUser()
            JSONObject().put("ok", true).put("localDeleted", true).put("firebaseDeleted", true).toString()
        } catch (error: Throwable) {
            Log.e("ACCOUNT_DELETE", "local account cleanup failed", error)
            JSONObject().put("ok", false).put("error", error.message ?: "LOCAL_ACCOUNT_DELETE_FAILED").toString()
        }
    }


    @JavascriptInterface
    fun getCurrentUser(): String = currentUserId

    /** يحفظ آخر مسار واجهة صالح لاستعادته بعد إعادة إنشاء Activity. */
    @JavascriptInterface
    fun setLastNavigationPage(route: String): Boolean {
        val normalized = route.trim()
        if (normalized.isBlank() || normalized.contains("..") || normalized.startsWith("/")) return false
        sessionPrefs.edit().putString("last_navigation_page", normalized).apply()
        return true
    }

    /** يعيد آخر مسار واجهة محفوظ، أو قيمة فارغة عند عدم وجوده. */
    @JavascriptInterface
    fun getLastNavigationPage(): String =
        sessionPrefs.getString("last_navigation_page", "") ?: ""

    /** يمسح المسار المحفوظ عند تسجيل الخروج الصريح. */
    @JavascriptInterface
    fun clearLastNavigationPage(): Boolean {
        sessionPrefs.edit().remove("last_navigation_page").apply()
        return true
    }

    /** يعيد حالة استعادة البيانات المؤقتة الحالية للواجهة. */
    @JavascriptInterface
    fun getRestorationState(): String =
        sessionPrefs.getString("restoration_state", "idle") ?: "idle"
    /**
     * True while the native engine is still applying the initial cloud
     * restore. Trade pages use it to postpone saves, so a page opened before
     * the restored rows arrived cannot write an outdated snapshot.
     * Expires after 3 minutes so a crashed restore can never lock the UI.
     */
    @JavascriptInterface
    fun isCloudRestoreInProgress(): Boolean {
        if (sessionPrefs.getString("restoration_state", "idle") != "restoring") return false
        val at = sessionPrefs.getLong("restoration_state_at", 0L)
        return at > 0L && System.currentTimeMillis() - at < 3 * 60_000L
    }


    // ==================== إدارة الأجهزة (Device Management) ====================
    // معرّف ثابت لكل تثبيت/جهاز، يُنشأ مرة واحدة فقط ويُخزَّن Native في
    // نفس SharedPreferences الخاصة بالجلسة (وليس في localStorage القابل
    // للتعديل بسهولة من JavaScript). عمداً لا يوجد أي دالة @JavascriptInterface
    // لتعيين/تغيير هذا المعرّف من جهة الواجهة — فقط قراءة.
    /** يقرأ معرّف الجهاز المخزَّن Native مسبقاً، أو يُنشئ واحداً جديداً
     *  ويخزّنه إن لم يكن موجوداً بعد. دالة عادية (وليست val بـ getter
     *  مخصَّص) عمداً — لتفادي تصادم توقيع JVM مع الدالة أدناه، لأن كوتلن
     *  يولّد أوتوماتيكياً getDeviceId() لأي property بهذا الاسم، وهو
     *  نفس اسم الدالة المصرَّحة @JavascriptInterface تحتها تماماً. */
    private fun resolveDeviceId(): String {
        return DeviceIdentity.resolve(context)
    }

    /** معرّف الجهاز الثابت الحالي — للقراءة فقط من JavaScript */
    @JavascriptInterface
    fun getDeviceId(): String = resolveDeviceId()

    /** اسم/طراز الجهاز لعرضه في شاشة إدارة الأجهزة (لا يؤثر على أي منطق آخر) */
    @JavascriptInterface
    fun getDeviceLabel(): String {
        val manufacturer = Build.MANUFACTURER ?: ""
        val model = Build.MODEL ?: ""
        val label = if (model.startsWith(manufacturer, ignoreCase = true)) {
            model
        } else {
            "$manufacturer $model"
        }
        return label.trim().ifBlank { "جهاز أندرويد" }
    }


    // ==================== الدخول بدون إنترنت (Offline Login) ====================
    // اعتماد Offline Login ليس علماً Boolean بسيطاً، بل بيانات مشفَّرة
    // فعلياً بمفتاح Android Keystore غير قابل للتصدير وبطبقة AES-GCM محلية.
    // القبول عند عدم وجود إنترنت يعتمد على
    // نجاح فك التشفير فعلياً + تطابق device_id المخزَّن داخل المحتوى
    // المشفَّر نفسه مع جهاز التشغيل الحالي — وليس على قراءة قيمة واضحة.
    // لا يُخزَّن هنا أي password ولا Firebase token إطلاقاً، فقط
    // credential_token عشوائي (SecureRandom) لا علاقة له بأي منهما.

    private val offlineCredentialStore by lazy { OfflineCredentialStore(context) }

    /**
     * مفتاح "مرشَّح" منفصل تماماً عن current_uid/sessionPrefs الخاصة
     * بالجلسة النشطة — لا يتأثر بـ clearCurrentUser() ولا Logout إطلاقاً.
     * ليس Boolean، وليس هو الاعتماد نفسه، فقط uid يُقترَح كمرشَّح
     * للبحث عن اعتماد Offline صالح حين لا توجد جلسة نشطة (current_uid
     * == guest). لا يُستخدَم وحده أبداً كإثبات هوية — التحقق الحقيقي
     * دائماً عبر checkOfflineCredential/getOfflineLoginStatus أدناه.
     * يُخزَّن في نفس sessionPrefs (تخزين جهاز، وليس بيانات مستخدم) لكن
     * بمفتاح مختلف تماماً عن current_uid، ويُكتب فقط عند نجاح
     * enableOfflineLogin.
     */
    private val offlineLastUidKey = "offline_last_uid"

    /**
     * التحقق الفعلي الوحيد (مصدر الحقيقة): فك تشفير فعلي + مطابقة uid
     * و device_id المخزَّنين داخل المحتوى المشفَّر نفسه مع القيم الحالية.
     * تُستخدَم داخلياً من enableOfflineLogin (لتفادي إعادة توليد اعتماد
     * صالح أصلاً) ومن getOfflineLoginStatus (الواجهة العامة لـ JS).
     */
    private fun checkOfflineCredential(uid: String): String {

        if (uid.isBlank()) return "none"

        return try {
            val credential = offlineCredentialStore.read(uid)
            val storedUid = credential?.optString("uid", "")
            val storedDeviceId = credential?.optString("device_id", "")
            val storedToken = credential?.optString("credential_token", "")

            if (storedUid.isNullOrBlank() || storedDeviceId.isNullOrBlank() || storedToken.isNullOrBlank()) {
                return "none"
            }

            if (storedUid != uid || storedDeviceId != resolveDeviceId()) {
                return "none"
            }

            "ok"
        } catch (e: Exception) {
            // فشل فك التشفير فعلياً (اعتماد تالف/متلاعب به/نُسخ من جهاز
            // آخر لا يملك نفس مفتاح Keystore) — يُعامَل كخطأ أمني، وليس
            // كـ"لا يوجد اعتماد" العادية.
            "error"
        }
    }

    /**
     * تُستدعى من auth.js فور نجاح تسجيل الدخول عبر Firebase (أونلاين)
     * عند تفعيل المستخدم لخيار "الدخول بدون إنترنت". إن كان يوجد
     * بالفعل اعتماد صالح لنفس uid وهذا الجهاز، لا تُعاد توليده (تحسين
     * كفاءة فقط) — فقط يُحدَّث offline_last_uid. غير ذلك تُنشئ
     * credential_token عشوائياً جديداً وتخزّنه مشفَّراً مع uid و
     * device_id الحالي ووقت الإنشاء. في الحالتين، تُحدَّث offline_last_uid
     * دائماً عند النجاح. تُعيد JSON {"success":true/false,"message":"..."}.
     */
    @JavascriptInterface
    fun enableOfflineLogin(uid: String): String {

        val result = JSONObject()

        if (uid.isBlank()) {
            result.put("success", false)
            result.put("message", "يجب تسجيل الدخول أولاً")
            return result.toString()
        }

        return try {

            if (checkOfflineCredential(uid) != "ok") {

                val tokenBytes = ByteArray(32)
                SecureRandom().nextBytes(tokenBytes)
                val credentialToken = Base64.encodeToString(tokenBytes, Base64.NO_WRAP)

                offlineCredentialStore.write(uid, JSONObject().apply {
                    put("uid", uid)
                    put("device_id", resolveDeviceId())
                    put("credential_token", credentialToken)
                    put("created_at", System.currentTimeMillis())
                })
            }

            // يُكتب فقط هنا، عند نجاح تفعيل/تأكيد Offline Login فعلياً.
            // لا علاقة له بـ current_uid ولا يتأثر بـ clearCurrentUser().
            sessionPrefs.edit().putString(offlineLastUidKey, uid).apply()

            result.put("success", true)
            result.toString()
        } catch (e: Exception) {
            result.put("success", false)
            result.put("message", "تعذر إنشاء اعتماد الدخول بدون إنترنت")
            result.toString()
        }
    }

    /**
     * تتحقق من صلاحية اعتماد Offline Login لهذا uid على هذا الجهاز تحديداً.
     * تُستدعى من MainActivity (قبل تحميل login.html/dashboard.html) ومن auth.js.
     *
     * تُعيد JSON بأحد ثلاث حالات فقط:
     *   {"status":"ok"}    اعتماد صالح لهذا المستخدم وهذا الجهاز
     *   {"status":"none"}  لا يوجد اعتماد محفوظ، أو لا يطابق هذا الجهاز
     *   {"status":"error"} تعذّر فك التشفير (تلف/تلاعب/مفتاح غير صالح)
     */
    @JavascriptInterface
    fun getOfflineLoginStatus(uid: String): String {

        val result = JSONObject()
        result.put("status", checkOfflineCredential(uid))
        return result.toString()
    }

    /**
     * قراءة فقط: تُعيد آخر uid فعَّل Offline Login بنجاح على هذا الجهاز،
     * بغضّ النظر عن current_uid/Logout. ليست إثبات هوية بحد ذاتها —
     * مجرد مرشَّح يجب تمريره لـ getOfflineLoginStatus للتحقق الفعلي قبل
     * السماح بأي دخول. قيمة فارغة تعني عدم وجود مرشَّح على الإطلاق.
     */
    @JavascriptInterface
    fun getOfflineLastUid(): String =
        sessionPrefs.getString(offlineLastUidKey, "") ?: ""

    /**
     * Activates an already-enrolled local account only after its encrypted
     * credential has been validated. Unlike setCurrentUser(), this deliberately
     * does not start cloud/realtime sync or perform legacy-data migration.
     */
    fun activateOfflineSession(uid: String): Boolean {
        if (uid.isBlank() || uid == GUEST_USER_ID || checkOfflineCredential(uid) != "ok") {
            return false
        }
        // Write the DB scope and authorization marker atomically. Sync source
        // files/services are not started or modified by this offline path.
        val activated = sessionPrefs.edit()
            .putString("current_uid", uid)
            .putString("offline_session_uid", uid)
            .commit()
        if (activated) {
            DebtNotificationScheduler.reschedule(context)
            DailyUsageReminder.rescheduleIfEnabled(context)
        }
        return activated
    }

    /** A protected page may trust only a currently activated, still-valid offline session. */
    @JavascriptInterface
    fun isOfflineSessionActive(): Boolean {
        val authorizedUid = sessionPrefs.getString("offline_session_uid", "") ?: ""
        return authorizedUid.isNotBlank() &&
            authorizedUid != GUEST_USER_ID &&
            authorizedUid == currentUserId &&
            checkOfflineCredential(authorizedUid) == "ok"
    }

    /** Reads the per-account biometric setting for the offline candidate. */
    fun isBiometricEnabledForUid(uid: String): Boolean =
        uid.isNotBlank() && uid != GUEST_USER_ID &&
            userPrefs(uid).getBoolean("biometric_enabled", false)

    /** Starts the native offline authorization flow requested by the login page. */
    @JavascriptInterface
    fun startOfflineLoginFromWeb(forceBiometric: Boolean) {
        (context as? MainActivity)?.startOfflineLoginFromWeb(forceBiometric)
    }

    /**
     * تحذف اعتماد Offline Login الخاص بـ uid محدد من هذا الجهاز. لا
     * تُستدعى تلقائياً عند تسجيل الخروج (Logout) — محجوزة فقط لآلية
     * صريحة لاحقة مثل "حذف بيانات الجهاز" إن وُجدت.
     */
    @JavascriptInterface
    fun disableOfflineLogin(uid: String): Boolean {

        if (uid.isBlank()) return false

        return try {
            offlineCredentialStore.clear(uid)
            true
        } catch (e: Exception) {
            false
        }
    }


    // ==================== البصمة (Biometric) ====================
    // معطّلة افتراضياً لكل مستخدم، ولا تُفعَّل إلا من صفحة الإعدادات
    // بعد أن يضغط المستخدم بنفسه على الزر. تعتمد بالكامل على بصمة/وجه
    // الجهاز الأصلية عبر BiometricPrompt، بدون إنشاء أي بصمة خاصة
    // بالتطبيق. حالة التفعيل محفوظة لكل مستخدم على حدة.

    /**
     * نفس منطق BiometricHelper.allowedAuthenticators() بالضبط: تركيبة
     * BIOMETRIC_STRONG | DEVICE_CREDENTIAL غير مدعومة من نظام أندرويد
     * نفسه قبل API 30 (أندرويد 11) وترمي استثناءً إن استُخدمت على
     * أندرويد 10 وما دون — وهذا هو السبب الجذري لفشل التحقق من دعم
     * البصمة على أندرويد 10 تحديداً بينما يعمل بشكل طبيعي على أندرويد
     * 15. يجب إبقاء هذه الدالة متطابقة مع BiometricHelper.kt.
     */
    private fun allowedBiometricAuthenticators(): Int {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            BiometricManager.Authenticators.BIOMETRIC_STRONG or
                BiometricManager.Authenticators.DEVICE_CREDENTIAL
        } else {
            BiometricManager.Authenticators.BIOMETRIC_STRONG
        }
    }


    /** يتحقق فقط (بدون تفعيل) من دعم الجهاز ووجود بصمة/وجه مسجّل */
    @JavascriptInterface
    fun isBiometricAvailable(): Boolean {

        return try {
            BiometricManager.from(context).canAuthenticate(allowedBiometricAuthenticators()) ==
                BiometricManager.BIOMETRIC_SUCCESS
        } catch (e: Exception) {
            false
        }
    }


    @JavascriptInterface
    fun isBiometricEnabled(): Boolean {

        if (currentUserId == GUEST_USER_ID) return false
        return userPrefs(currentUserId).getBoolean("biometric_enabled", false)
    }


    /**
     * تُستدعى من زر التفعيل/الإيقاف في صفحة الإعدادات. تُعيد نص JSON
     * {"success": true/false, "message": "..."} حتى تعرض الواجهة رسالة
     * مناسبة إن تعذّر التفعيل (جهاز غير مدعوم، أو لا بصمة مسجّلة).
     */
    @JavascriptInterface
    fun setBiometricEnabled(enabled: Boolean): String {

        val result = JSONObject()

        if (currentUserId == GUEST_USER_ID) {
            result.put("success", false)
            result.put("message", "يجب تسجيل الدخول أولاً")
            return result.toString()
        }

        if (!enabled) {
            userPrefs(currentUserId).edit().putBoolean("biometric_enabled", false).apply()
            result.put("success", true)
            return result.toString()
        }

        val availabilityCode = try {
            BiometricManager.from(context).canAuthenticate(allowedBiometricAuthenticators())
        } catch (e: Exception) {
            -1
        }

        if (availabilityCode != BiometricManager.BIOMETRIC_SUCCESS) {

            val message = when (availabilityCode) {
                BiometricManager.BIOMETRIC_ERROR_NO_HARDWARE ->
                    "هذا الجهاز لا يدعم المصادقة البيومترية"
                BiometricManager.BIOMETRIC_ERROR_HW_UNAVAILABLE ->
                    "المستشعر البيومتري غير متاح حالياً"
                BiometricManager.BIOMETRIC_ERROR_NONE_ENROLLED ->
                    "لا توجد بصمة أو وجه مسجّل على هذا الجهاز، فعّلها من إعدادات الهاتف أولاً"
                else ->
                    "تعذر التحقق من دعم البصمة على هذا الجهاز"
            }

            result.put("success", false)
            result.put("message", message)
            return result.toString()
        }

        userPrefs(currentUserId).edit().putBoolean("biometric_enabled", true).apply()
        result.put("success", true)
        return result.toString()
    }



    @JavascriptInterface
    fun getCustomers(): String {


        val array = JSONArray()

        val cursor = db.getAllCustomers(currentUserId)


        while(cursor.moveToNext()){


            val obj = JSONObject()


            obj.put(
                "id",
                cursor.getInt(
                    cursor.getColumnIndexOrThrow("id")
                )
            )


            obj.put(
                "name",
                cursor.getString(
                    cursor.getColumnIndexOrThrow("name")
                ) ?: ""
            )


            obj.put(
                "phone",
                cursor.getString(
                    cursor.getColumnIndexOrThrow("phone")
                ) ?: ""
            )


            obj.put(
                "amount",
                cursor.getDouble(
                    cursor.getColumnIndexOrThrow("amount")
                )
            )


            val addressIndex = cursor.getColumnIndex("address")
            obj.put(
                "address",
                if (addressIndex != -1) cursor.getString(addressIndex) ?: "" else ""
            )


            val notesIndex = cursor.getColumnIndex("notes")
            obj.put(
                "notes",
                if (notesIndex != -1) cursor.getString(notesIndex) ?: "" else ""
            )


            array.put(obj)

        }


        cursor.close()


        return array.toString()

    }





    /**
     * Returns customers and their current balance in one bridge call.
     * The legacy getCustomers() API remains unchanged for older web assets.
     */
    @JavascriptInterface
    fun getCustomersWithBalances(): String {
        val array = JSONArray()
        val cursor = db.getAllCustomersWithBalances(currentUserId)
        try {
            val idIndex = cursor.getColumnIndexOrThrow("id")
            val nameIndex = cursor.getColumnIndexOrThrow("name")
            val phoneIndex = cursor.getColumnIndexOrThrow("phone")
            val amountIndex = cursor.getColumnIndexOrThrow("amount")
            val addressIndex = cursor.getColumnIndex("address")
            val notesIndex = cursor.getColumnIndex("notes")
            val balanceIndex = cursor.getColumnIndexOrThrow("balance")

            while (cursor.moveToNext()) {
                array.put(JSONObject().apply {
                    put("id", cursor.getInt(idIndex))
                    put("name", cursor.getString(nameIndex) ?: "")
                    put("phone", cursor.getString(phoneIndex) ?: "")
                    put("amount", cursor.getDouble(amountIndex))
                    put("address", if (addressIndex >= 0) cursor.getString(addressIndex) ?: "" else "")
                    put("notes", if (notesIndex >= 0) cursor.getString(notesIndex) ?: "" else "")
                    put("balance", cursor.getDouble(balanceIndex))
                })
            }
        } finally {
            cursor.close()
        }
        return array.toString()
    }


    @JavascriptInterface
    fun getTotalDebt(): String {

        return db.getTotalDebt(currentUserId).toString()

    }





    @JavascriptInterface
    fun getCustomersCount(): String {

        return db.getCustomersCount(currentUserId).toString()

    }





    private fun parseLocalizedDouble(raw: String): Double {
        val normalized = raw.trim()
            .map { ch ->
                when (ch) {
                    in '٠'..'٩' -> ('0'.code + (ch.code - '٠'.code)).toChar()
                    in '۰'..'۹' -> ('0'.code + (ch.code - '۰'.code)).toChar()
                    else -> ch
                }
            }
            .joinToString("")
            .replace(",", "")
            .replace("،", "")
            .replace("٬", "")
            .replace("٫", ".")
            .replace(" ", "")
            .replace("_", "")
        return normalized.toDoubleOrNull() ?: 0.0
    }

    @JavascriptInterface
    fun addCustomer(
        name:String,
        phone:String,
        amount:String,
        address:String,
        notes:String
    ):Boolean {


        val value = parseLocalizedDouble(amount)
        return try {
            try {
                val saved = syncMutations.addCustomer(name, phone, value, address, notes) != -1L
                if (saved) requestNativeFlushInternal()
                saved
            }
            catch (e: Throwable) {
                Log.e("AUTO-SYNC", "native-customer-add-failed", e)
                Log.e("AUTO-SYNC", "customer-add-aborted: legacy fallback disabled because it bypasses Outbox")
                false
            }
        } catch (e: Throwable) {
            Log.e("AUTO-SYNC", "customer-add-failed", e); false
        }

    }




    @JavascriptInterface
    fun addCustomerReturnId(
        name:String,
        phone:String,
        amount:String,
        address:String,
        notes:String
    ):String {

        val value = parseLocalizedDouble(amount)
        return try {
            try {
                val id = syncMutations.addCustomer(name, phone, value, address, notes).toString()
                requestNativeFlushInternal()
                id
            }
            catch (e: Throwable) {
                Log.e("AUTO-SYNC", "native-customer-add-id-failed", e)
                Log.e("AUTO-SYNC", "customer-add-id-aborted: legacy fallback disabled because it bypasses Outbox")
                "-1"
            }
        } catch (e: Throwable) {
            Log.e("AUTO-SYNC", "customer-add-id-failed", e); "-1"
        }

    }




    @JavascriptInterface
    fun updateCustomer(
        id:String,
        name:String,
        phone:String,
        address:String,
        notes:String
    ):Boolean {

        val customerId = id.toIntOrNull()
            ?: return false

        return try {
            try {
                val saved = syncMutations.updateCustomer(customerId.toLong(), name, phone, address, notes)
                if (saved) requestNativeFlushInternal()
                saved
            }
            catch (e: Throwable) {
                Log.e("AUTO-SYNC", "native-customer-update-failed", e)
                Log.e("AUTO-SYNC", "customer-update-aborted: legacy fallback disabled because it bypasses Outbox")
                false
            }
        } catch (e: Throwable) {
            Log.e("AUTO-SYNC", "customer-update-failed", e); false
        }

    }





    /** Stores one resized image temporarily; addDebt consumes it exactly once. */
    @JavascriptInterface
    fun setPendingDebtAttachment(dataUrl: String): Boolean {
        val normalized = dataUrl.trim()
        pendingDebtAttachmentData = ""
        if (normalized.isBlank()) return true
        if (!normalized.startsWith("data:image/jpeg;base64,") || normalized.length > 1_250_000) return false
        pendingDebtAttachmentData = normalized
        return true
    }

    @JavascriptInterface
    fun addDebt(
        customerId:String,
        amount:String,
        reason:String,
        date:String,
        discount:String = "0",
        time:String = "",
        dueDate:String = "",
        invoiceType:String = "credit",
        // إصلاح: أصناف الفاتورة (JSON اختياري) كانت تُحسَب في debts.js ولا
        // تصل إطلاقاً إلى هنا فتُفقَد. معامل تاسع اختياري (قيمة افتراضية
        // فارغة) حتى لا يكسر أي استدعاء قديم بثمانية معاملات فقط.
        itemsJson:String = "",
        currencyCode:String = "UNSPECIFIED"
    ):Boolean {


        val attachmentData = pendingDebtAttachmentData
        pendingDebtAttachmentData = ""

        val id = customerId.toIntOrNull()
            ?: return false

        val value = parseLocalizedDouble(amount)
        val discountValue = parseLocalizedDouble(discount)
        val timeValue = time.ifBlank { currentTimeFormatted() }
        // invoiceType قادم من زر "آجلة (دين) / نقدية (مدفوعة الآن)" في نموذج
        // إضافة الدين. أي قيمة غير "cash" تُعامَل كـ "credit" افتراضياً.
        val isCash = invoiceType.trim().equals("cash", ignoreCase = true)
        val invoiceTypeValue = if (isCash) "cash" else "credit"

        // تحقق دفاعي على مستوى Android (JavaScript يتحقق من نفس الشروط
        // مسبقاً في debts.js، لكن الجسر يبقى نقطة الدخول الحقيقية والوحيدة
        // لقاعدة البيانات؛ لا نثق فقط بتحقق الواجهة).
        if (value <= 0.0) return false
        if (discountValue < 0.0 || discountValue > value) return false
        if (dueDate.isNotBlank() && date.isNotBlank() && dueDate < date) return false


        // جلب بيانات العميل لإنشاء فاتورة مرتبطة به
        val cursor = db.getCustomer(currentUserId, id)

        var customerName = ""
        var customerPhone = ""
        var customerExists = false

        if (cursor.moveToFirst()) {

            customerExists = true

            customerName = cursor.getString(
                cursor.getColumnIndexOrThrow("name")
            ) ?: ""

            customerPhone = cursor.getString(
                cursor.getColumnIndexOrThrow("phone")
            ) ?: ""

        }

        cursor.close()

        if (!customerExists) {
            Log.e("AndroidBridge", "addDebt failed: customerId=$id not found for current user")
            return false
        }

        // Native-first: business rows + per-record Outbox events in one SQLite transaction.
        return try {
            try {
                try {
                    val saved = syncMutations.addDebtWithInvoice(id.toLong(), value, reason, date, discountValue, timeValue, dueDate, invoiceTypeValue, itemsJson, attachmentData, currencyCode)
                    if (saved) {
                        requestNativeFlushInternal()
                        DebtNotificationScheduler.reschedule(context)
                    }
                    saved
                }
                catch (e: Throwable) {
                    Log.e("AUTO-SYNC", "native-debt-failed", e)
                    Log.e("AUTO-SYNC", "debt-save-aborted: legacy fallback disabled because it bypasses Outbox")
                    false
                }
            } catch (e: Throwable) {
                Log.e("AUTO-SYNC", "debt-failed", e); false
            }
        } catch (e: Exception) {
            Log.e("AndroidBridge", "addDebt native mutation failed", e)
            false
        }

    }

    @JavascriptInterface
    fun is24HourFormat(): Boolean {
        return android.text.format.DateFormat.is24HourFormat(context)
    }


    /** وقت الآن بصيغة نظام الجوال، تُستخدَم كقيمة احتياطية إن لم يُمرَّر وقت صريح من JS. */
    private fun currentTimeFormatted(): String {
        val formatter = android.text.format.DateFormat.getTimeFormat(context)
        return formatter.format(java.util.Date())
    }





    @JavascriptInterface
    fun addPayment(
        customerId:String,
        amount:String,
        reason:String,
        date:String,
        time:String = "",
        currencyCode:String = "UNSPECIFIED"
    ):Boolean {


        val id = customerId.toIntOrNull()
            ?: return false

        val value = parseLocalizedDouble(amount)
        val timeValue = time.ifBlank { currentTimeFormatted() }
        // Defensive validation at the native boundary; JS validation alone is
        // not sufficient because every WebView bridge method is callable directly.
        if (value <= 0.0) return false

        val cursor = db.getCustomer(currentUserId, id)

        var customerName = ""
        var customerPhone = ""
        var customerExists = false

        if (cursor.moveToFirst()) {

            customerExists = true

            customerName = cursor.getString(
                cursor.getColumnIndexOrThrow("name")
            ) ?: ""

            customerPhone = cursor.getString(
                cursor.getColumnIndexOrThrow("phone")
            ) ?: ""

        }

        cursor.close()

        if (!customerExists) return false

        // Native-first: payment + invoice + Outbox are committed together.
        return try {
            try {
                try {
                    val saved = syncMutations.addPaymentWithInvoice(id.toLong(), value, reason, date, timeValue, currencyCode)
                    if (saved) {
                        requestNativeFlushInternal()
                        DebtNotificationScheduler.reschedule(context)
                    }
                    saved
                }
                catch (e: Throwable) {
                    Log.e("AUTO-SYNC", "native-payment-failed", e)
                    Log.e("AUTO-SYNC", "payment-save-aborted: legacy fallback disabled because it bypasses Outbox")
                    false
                }
            } catch (e: Throwable) {
                Log.e("AUTO-SYNC", "payment-failed", e); false
            }
        } catch (e: Exception) {
            Log.e("AndroidBridge", "addPayment failed unexpectedly", e)
            false
        }

    }







    @JavascriptInterface
    fun getDebts(customerId:String):String {


        val array = JSONArray()


        val id = customerId.toIntOrNull()
            ?: return array.toString()


        val cursor = db.getDebts(currentUserId, id)



        while(cursor.moveToNext()){


            val obj = JSONObject()


            obj.put(
                "id",
                cursor.getInt(
                    cursor.getColumnIndexOrThrow("id")
                )
            )


            obj.put(
                "amount",
                cursor.getDouble(
                    cursor.getColumnIndexOrThrow("amount")
                )
            )


            obj.put(
                "reason",
                cursor.getString(
                    cursor.getColumnIndexOrThrow("reason")
                ) ?: ""
            )


            obj.put(
                "date",
                cursor.getString(
                    cursor.getColumnIndexOrThrow("date")
                ) ?: ""
            )


            obj.put("currencyCode", cursor.getColumnIndex("currencyCode").takeIf { it >= 0 }?.let { cursor.getString(it) }.orEmpty().ifBlank { "UNSPECIFIED" })
            obj.put(
                "type",
                "debt"
            )


            array.put(obj)

        }


        cursor.close()


        return array.toString()

    }







    @JavascriptInterface
    fun getPayments(customerId:String):String {


        val array = JSONArray()


        val id = customerId.toIntOrNull()
            ?: return array.toString()


        val cursor = db.getPayments(currentUserId, id)



        while(cursor.moveToNext()){


            val obj = JSONObject()


            obj.put(
                "id",
                cursor.getInt(
                    cursor.getColumnIndexOrThrow("id")
                )
            )


            obj.put(
                "amount",
                cursor.getDouble(
                    cursor.getColumnIndexOrThrow("amount")
                )
            )


            obj.put(
                "reason",
                cursor.getString(
                    cursor.getColumnIndexOrThrow("reason")
                ) ?: ""
            )


            obj.put(
                "date",
                cursor.getString(
                    cursor.getColumnIndexOrThrow("date")
                ) ?: ""
            )


            obj.put("currencyCode", cursor.getColumnIndex("currencyCode").takeIf { it >= 0 }?.let { cursor.getString(it) }.orEmpty().ifBlank { "UNSPECIFIED" })
            obj.put(
                "type",
                "payment"
            )


            array.put(obj)

        }


        cursor.close()


        return array.toString()

    }







    /** Updates one existing debt/payment through the same transactional outbox used by Native screens. */
    @JavascriptInterface
    fun updateTransaction(type: String, id: String, amount: String, reason: String, date: String, time: String, discount: String): Boolean {
        val recordId = id.toLongOrNull() ?: return false
        val value = parseLocalizedDouble(amount)
        val discountValue = parseLocalizedDouble(discount)
        if (value <= 0.0 || discountValue < 0.0 || discountValue > value) return false
        return try {
            val saved = if (type == "debt") syncMutations.updateDebt(recordId, value, reason, date, discountValue, time)
            else if (type == "payment") syncMutations.updatePayment(recordId, value, reason, date, time)
            else false
            if (saved) requestNativeFlushInternal()
            saved
        } catch (error: Throwable) {
            Log.e("AUTO-SYNC", "webview-transaction-update-failed", error)
            false
        }
    }

    /** Soft-deletes one existing debt/payment and its linked invoice through the existing tombstone/outbox path. */
    @JavascriptInterface
    fun deleteTransaction(type: String, id: String): Boolean {
        val recordId = id.toLongOrNull() ?: return false
        return try {
            val deleted = if (type == "debt") syncMutations.deleteDebt(recordId)
            else if (type == "payment") syncMutations.deletePayment(recordId)
            else false
            if (deleted) {
                requestNativeFlushInternal()
                DebtNotificationScheduler.reschedule(context)
            }
            deleted
        } catch (error: Throwable) {
            Log.e("AUTO-SYNC", "webview-transaction-delete-failed", error)
            false
        }
    }

    /** Native + Web commerce store. The Web UI remains responsible for rendering. */
    @JavascriptInterface
    fun getTradeRecords(): String {
        val out = JSONArray()
        db.readableDatabase.rawQuery(
            "SELECT entityType,recordId,payload,createdAt,modifiedAt,deletedAt FROM trade_records WHERE userId=? ORDER BY modifiedAt ASC,id ASC",
            arrayOf(currentUserId)
        ).use { c ->
            while (c.moveToNext()) {
                val o = JSONObject()
                o.put("entityType", c.getString(0)); o.put("recordId", c.getString(1))
                o.put("payload", try { JSONObject(c.getString(2) ?: "{}") } catch (_: Throwable) { JSONObject() })
                o.put("createdAt", c.getLong(3)); o.put("modifiedAt", c.getLong(4))
                if (c.isNull(5)) o.put("deletedAt", JSONObject.NULL) else o.put("deletedAt", c.getLong(5))
                out.put(o)
            }
        }
        return out.toString()
    }
    @JavascriptInterface
    fun replaceTradeRecords(recordsJson: String): Boolean {
        return try { syncMutations.replaceTradeRecords(recordsJson).also { if (it) requestNativeFlushInternal() } }
        catch (e: Throwable) { Log.e("TRADE_NATIVE", "replace-trade-records-failed", e); false }
    }
    @JavascriptInterface
    fun saveTradeSaleBundle(recordsJson: String, saleJson: String): String {
        return try {
            val result = JSONObject(syncMutations.saveTradeSaleBundle(recordsJson, saleJson))
            if (result.optBoolean("success")) requestNativeFlushInternal()
            result.toString()
        } catch (e: Throwable) {
            Log.e("TRADE_NATIVE", "save-trade-sale-bundle-failed", e)
            JSONObject().put("success", false).put("message", "تعذر حفظ فاتورة المبيعات وحساب العميل").toString()
        }
    }
    @JavascriptInterface
    fun saveTradeSaleReturnBundle(recordsJson: String, returnJson: String): String {
        return try {
            val result = JSONObject(syncMutations.saveTradeSaleReturnBundle(recordsJson, returnJson))
            if (result.optBoolean("success")) requestNativeFlushInternal()
            result.toString()
        } catch (e: Throwable) {
            Log.e("TRADE_NATIVE", "save-trade-sale-return-bundle-failed", e)
            JSONObject().put("success", false).put("message", "تعذر حفظ المرتجع وحركة حساب العميل").toString()
        }
    }
    private fun isSupportedCurrencyCode(code: String): Boolean = code in setOf("YER", "SAR", "USD", "EGP", "AED", "SDG", "KWD", "QAR", "OMR", "BHD", "JOD", "IQD", "EUR", "GBP", "TRY")

    @JavascriptInterface
    fun getFinanceEntries(type: String = "all"): String {
        try { syncMutations.reconcilePaymentFinanceLinks(); requestNativeFlushInternal() } catch (_: Throwable) { }
        val out = JSONArray()
        val sql = db.readableDatabase
        val normalized = when (type.lowercase()) { "expense", "saving", "income" -> type.lowercase(); else -> "all" }
        val where = if (normalized == "all") "f.userId=? AND f.deletedAt IS NULL" else "f.userId=? AND f.type=? AND f.deletedAt IS NULL"
        val args = if (normalized == "all") arrayOf(currentUserId) else arrayOf(currentUserId, normalized)
        sql.rawQuery("SELECT f.id,f.syncId,f.type,f.amount,f.currencyCode,f.category,f.description,f.notes,f.goal,f.date,f.time,f.createdAt,f.paymentSyncId,f.customerId,f.customerSyncId,f.debtId,f.debtSyncId,COALESCE(c.name,'') AS customerName,COALESCE(f.sourceType,'') AS sourceType,COALESCE(f.sourceSyncId,'') AS sourceSyncId FROM finance_income f LEFT JOIN customers c ON c.userId=f.userId AND c.id=f.customerId WHERE $where ORDER BY f.date DESC,f.time DESC,f.createdAt DESC,f.id DESC", args).use { c ->
            while (c.moveToNext()) {
                val o = JSONObject()
                o.put("id", c.getLong(0)); o.put("syncId", c.getString(1) ?: ""); o.put("type", c.getString(2) ?: "income"); o.put("amount", c.getDouble(3)); o.put("currencyCode", c.getString(4)?.ifBlank { "UNSPECIFIED" } ?: "UNSPECIFIED")
                o.put("category", c.getString(5) ?: ""); o.put("description", c.getString(6) ?: ""); o.put("notes", c.getString(7) ?: ""); o.put("goal", c.getString(8) ?: "")
                o.put("date", c.getString(9) ?: ""); o.put("time", c.getString(10) ?: ""); o.put("createdAt", c.getLong(11)); o.put("linkedPayment", !c.isNull(12))
                o.put("customerId", if (c.isNull(13)) JSONObject.NULL else c.getLong(13)); o.put("customerSyncId", c.getString(14) ?: "")
                o.put("debtId", if (c.isNull(15)) JSONObject.NULL else c.getLong(15)); o.put("debtSyncId", c.getString(16) ?: ""); o.put("customerName", c.getString(17) ?: "")
                val sourceType = c.getString(18) ?: ""
                o.put("sourceType", sourceType); o.put("sourceSyncId", c.getString(19) ?: ""); o.put("linkedVoucher", sourceType == "trade_voucher")
                out.put(o)
            }
        }
        return out.toString()
    }

    @JavascriptInterface
    fun addFinanceEntry(type: String, amount: String, category: String, description: String, date: String, time: String, notes: String, goal: String, currencyCode: String): Boolean {
        val value = parseLocalizedDouble(amount)
        if (value <= 0.0 || !isSupportedCurrencyCode(currencyCode)) return false
        return try { syncMutations.addFinanceEntry(type, value, category.trim(), description.trim(), date, time, notes.trim(), goal.trim(), currencyCode).also { if (it) requestNativeFlushInternal() } } catch (_: Exception) { false }
    }

    @JavascriptInterface
    fun updateFinanceEntry(id: String, type: String, amount: String, category: String, description: String, date: String, time: String, notes: String, goal: String, currencyCode: String): Boolean {
        val recordId = id.toLongOrNull() ?: return false; val value = parseLocalizedDouble(amount)
        if (value <= 0.0 || !isSupportedCurrencyCode(currencyCode)) return false
        return try { syncMutations.updateFinanceEntry(recordId, type, value, category.trim(), description.trim(), date, time, notes.trim(), goal.trim(), currencyCode).also { if (it) requestNativeFlushInternal() } } catch (_: Exception) { false }
    }

    @JavascriptInterface
    fun deleteFinanceEntry(id: String): Boolean {
        val recordId = id.toLongOrNull() ?: return false
        return try { syncMutations.deleteFinanceEntry(recordId).also { if (it) requestNativeFlushInternal() } } catch (_: Exception) { false }
    }

    @JavascriptInterface
    fun deleteAllFinanceEntries(): Int {
        return try { syncMutations.deleteAllFinanceEntries().also { if (it > 0) requestNativeFlushInternal() } } catch (_: Throwable) { 0 }
    }

    @JavascriptInterface
    fun getTransactions(customerId:String):String {


        val array = JSONArray()


        val id = customerId.toIntOrNull()
            ?: return array.toString()



        val cursor = db.getTransactions(currentUserId, id)



        while(cursor.moveToNext()){


            val obj = JSONObject()



            obj.put(
                "id",
                cursor.getInt(
                    cursor.getColumnIndexOrThrow("id")
                )
            )


            obj.put(
                "amount",
                cursor.getDouble(
                    cursor.getColumnIndexOrThrow("amount")
                )
            )


            obj.put(
                "reason",
                cursor.getString(
                    cursor.getColumnIndexOrThrow("reason")
                ) ?: ""
            )


            obj.put(
                "date",
                cursor.getString(
                    cursor.getColumnIndexOrThrow("date")
                ) ?: ""
            )


            obj.put(
                "type",
                cursor.getString(
                    cursor.getColumnIndexOrThrow("type")
                )
            )

            obj.put("currencyCode", cursor.getColumnIndex("currencyCode").takeIf { it >= 0 }?.let { cursor.getString(it) }.orEmpty().ifBlank { "UNSPECIFIED" })
            val timeIdx = cursor.getColumnIndex("time")
            if (timeIdx != -1 && !cursor.isNull(timeIdx)) {
                obj.put("time", cursor.getString(timeIdx) ?: "")
            }

            val modifiedAtIdx = cursor.getColumnIndex("modifiedAt")
            if (modifiedAtIdx != -1 && !cursor.isNull(modifiedAtIdx)) {
                obj.put("modifiedAt", cursor.getLong(modifiedAtIdx))
            }

            val discountIdx = cursor.getColumnIndex("discount")
            if (discountIdx != -1 && !cursor.isNull(discountIdx)) {
                obj.put("discount", cursor.getDouble(discountIdx))
            }

            val dueDateIdx = cursor.getColumnIndex("dueDate")
            if (dueDateIdx != -1 && !cursor.isNull(dueDateIdx)) {
                val dueDateVal = cursor.getString(dueDateIdx) ?: ""
                if (dueDateVal.isNotBlank()) obj.put("dueDate", dueDateVal)
            }

            val invoiceTypeIdx = cursor.getColumnIndex("invoiceType")
            if (invoiceTypeIdx != -1 && !cursor.isNull(invoiceTypeIdx)) {
                val invoiceTypeVal = cursor.getString(invoiceTypeIdx) ?: ""
                if (invoiceTypeVal.isNotBlank()) obj.put("invoiceType", invoiceTypeVal)
            }

            val invoiceSyncIdIdx = cursor.getColumnIndex("invoiceSyncId")
            if (invoiceSyncIdIdx != -1 && !cursor.isNull(invoiceSyncIdIdx)) {
                cursor.getString(invoiceSyncIdIdx)?.takeIf { it.isNotBlank() }?.let { obj.put("invoiceSyncId", it) }
            }
            val invoiceNumberIdx = cursor.getColumnIndex("invoiceNumber")
            if (invoiceNumberIdx != -1 && !cursor.isNull(invoiceNumberIdx)) obj.put("invoiceNumber", cursor.getInt(invoiceNumberIdx))
            val invoiceYearIdx = cursor.getColumnIndex("invoiceYear")
            if (invoiceYearIdx != -1 && !cursor.isNull(invoiceYearIdx)) obj.put("invoiceYear", cursor.getInt(invoiceYearIdx))
            val paidAmountIdx = cursor.getColumnIndex("paidAmount")
            if (paidAmountIdx != -1 && !cursor.isNull(paidAmountIdx)) obj.put("paidAmount", cursor.getDouble(paidAmountIdx).coerceAtLeast(0.0))
            val itemsIdx = cursor.getColumnIndex("items")
            if (itemsIdx != -1 && !cursor.isNull(itemsIdx)) {
                val itemsRaw = cursor.getString(itemsIdx).orEmpty()
                if (itemsRaw.isNotBlank()) {
                    try {
                        val items = JSONArray(itemsRaw)
                        if (items.length() > 0) obj.put("items", items)
                    } catch (e: Exception) {
                        Log.w("AndroidBridge", "getTransactions: items JSON غير صالح، تم تجاهله")
                    }
                }
            }


            array.put(obj)

        }



        cursor.close()


        return array.toString()

    }







    /**
     * كل عمليات (ديون + مدفوعات) كل عملاء المستخدم الحالي معاً، من نفس
     * جدولي debts و payments مباشرة (المصدر الكامل الموحّد نفسه المستخدم
     * في getTransactions أعلاه لكشف حساب عميل واحد) — تُستخدم في صفحة
     * التقارير حتى لا تختلف أرقامها عن كشف حساب العميل أو عن أي عملية
     * فعلية مسجَّلة في قاعدة البيانات.
     */
    @JavascriptInterface
    fun getAllTransactions(): String {

        val array = JSONArray()

        val cursor = db.getAllTransactions(currentUserId)

        while (cursor.moveToNext()) {

            val obj = JSONObject()

            obj.put("id", cursor.getInt(cursor.getColumnIndexOrThrow("id")))
            obj.put("customerId", cursor.getInt(cursor.getColumnIndexOrThrow("customerId")))

            val nameIdx = cursor.getColumnIndexOrThrow("customerName")
            obj.put("customerName", if (cursor.isNull(nameIdx)) "" else cursor.getString(nameIdx) ?: "")

            obj.put("amount", cursor.getDouble(cursor.getColumnIndexOrThrow("amount")))
            obj.put("reason", cursor.getString(cursor.getColumnIndexOrThrow("reason")) ?: "")
            obj.put("date", cursor.getString(cursor.getColumnIndexOrThrow("date")) ?: "")
            obj.put("type", cursor.getString(cursor.getColumnIndexOrThrow("type")))

            obj.put("currencyCode", cursor.getColumnIndex("currencyCode").takeIf { it >= 0 }?.let { cursor.getString(it) }.orEmpty().ifBlank { "UNSPECIFIED" })
            val timeIdx = cursor.getColumnIndexOrThrow("time")
            if (!cursor.isNull(timeIdx)) obj.put("time", cursor.getString(timeIdx) ?: "")

            val modifiedAtIdx = cursor.getColumnIndex("modifiedAt")
            if (modifiedAtIdx != -1 && !cursor.isNull(modifiedAtIdx)) {
                obj.put("modifiedAt", cursor.getLong(modifiedAtIdx))
            }

            val discountIdx = cursor.getColumnIndexOrThrow("discount")
            if (!cursor.isNull(discountIdx)) obj.put("discount", cursor.getDouble(discountIdx))

            val dueDateIdx = cursor.getColumnIndex("dueDate")
            if (dueDateIdx != -1 && !cursor.isNull(dueDateIdx)) obj.put("dueDate", cursor.getString(dueDateIdx) ?: "")

            array.put(obj)

        }

        cursor.close()

        return array.toString()

    }


    @JavascriptInterface
    fun getCustomer(id:String):String {


        val obj = JSONObject()


        val customerId = id.toIntOrNull()
            ?: return obj.toString()



        val cursor = db.getCustomer(currentUserId, customerId)



        if(cursor.moveToFirst()){


            obj.put(
                "id",
                cursor.getInt(
                    cursor.getColumnIndexOrThrow("id")
                )
            )


            obj.put(
                "name",
                cursor.getString(
                    cursor.getColumnIndexOrThrow("name")
                ) ?: ""
            )


            obj.put(
                "phone",
                cursor.getString(
                    cursor.getColumnIndexOrThrow("phone")
                ) ?: ""
            )


            obj.put(
                "amount",
                cursor.getDouble(
                    cursor.getColumnIndexOrThrow("amount")
                )
            )


            val addressIndex = cursor.getColumnIndex("address")
            obj.put(
                "address",
                if (addressIndex != -1) cursor.getString(addressIndex) ?: "" else ""
            )


            val notesIndex = cursor.getColumnIndex("notes")
            obj.put(
                "notes",
                if (notesIndex != -1) cursor.getString(notesIndex) ?: "" else ""
            )


        }


        cursor.close()


        return obj.toString()

    }





    private fun invoiceCursorToObj(cursor: android.database.Cursor): JSONObject {

        val obj = JSONObject()

        obj.put("id", cursor.getInt(cursor.getColumnIndexOrThrow("id")))
        val syncIdIndex = cursor.getColumnIndex("syncId")
        val invoiceSyncId = if (syncIdIndex >= 0 && !cursor.isNull(syncIdIndex)) cursor.getString(syncIdIndex).orEmpty() else ""
        if (invoiceSyncId.isNotBlank()) obj.put("syncId", invoiceSyncId)
        val transactionIdIndex = cursor.getColumnIndex("transactionId")
        if (transactionIdIndex >= 0 && !cursor.isNull(transactionIdIndex)) {
            obj.put("transactionId", cursor.getLong(transactionIdIndex))
        }
        obj.put("invoiceNumber", cursor.getInt(cursor.getColumnIndexOrThrow("invoiceNumber")))
        obj.put("customerId", cursor.getInt(cursor.getColumnIndexOrThrow("customerId")))
        obj.put("customerName", cursor.getString(cursor.getColumnIndexOrThrow("customerName")) ?: "")
        obj.put("customerPhone", cursor.getString(cursor.getColumnIndexOrThrow("customerPhone")) ?: "")
        obj.put("amount", cursor.getDouble(cursor.getColumnIndexOrThrow("amount")))
        obj.put("date", cursor.getString(cursor.getColumnIndexOrThrow("date")) ?: "")
        val invoiceYearIndex = cursor.getColumnIndex("invoiceYear")
        if (invoiceYearIndex != -1 && !cursor.isNull(invoiceYearIndex)) {
            obj.put("invoiceYear", cursor.getInt(invoiceYearIndex))
        }
        obj.put("status", cursor.getString(cursor.getColumnIndexOrThrow("status")) ?: "")
        obj.put("type", cursor.getString(cursor.getColumnIndexOrThrow("type")) ?: "")
            obj.put("currencyCode", cursor.getColumnIndex("currencyCode").takeIf { it >= 0 }?.let { cursor.getString(it) }.orEmpty().ifBlank { "UNSPECIFIED" })
        obj.put("reason", cursor.getString(cursor.getColumnIndexOrThrow("reason")) ?: "")

        val discountIndex = cursor.getColumnIndex("discount")
        if (discountIndex != -1 && !cursor.isNull(discountIndex)) {
            obj.put("discount", cursor.getDouble(discountIndex))
        }

        if (invoiceSyncId.isNotBlank() && obj.optString("type") == "debt") {
            val paymentTotals = db.readableDatabase.rawQuery(
                "SELECT COALESCE(SUM(amount),0), COALESCE(SUM(CASE WHEN reason LIKE 'سداد أولي لفاتورة بيع %' OR reason LIKE 'سداد فوري (نقدية) - بيع %' THEN amount ELSE 0 END),0) FROM payments WHERE userId=? AND invoiceSyncId=? AND deletedAt IS NULL",
                arrayOf(currentUserId, invoiceSyncId)
            ).use { c -> if (c.moveToFirst()) Pair(c.getDouble(0), c.getDouble(1)) else Pair(0.0, 0.0) }
            val paidAmount = paymentTotals.first.coerceAtLeast(0.0)
            val discount = obj.optDouble("discount", 0.0).coerceAtLeast(0.0)
            val netAmount = (obj.optDouble("amount", 0.0) - discount).coerceAtLeast(0.0)
            obj.put("paidAmount", paidAmount)
            obj.put("initialPaidAmount", paymentTotals.second.coerceAtLeast(0.0))
            obj.put("remainingAmount", (netAmount - paidAmount).coerceAtLeast(0.0))
        }

        val timeIndex = cursor.getColumnIndex("time")
        if (timeIndex != -1 && !cursor.isNull(timeIndex)) {
            obj.put("time", cursor.getString(timeIndex) ?: "")
        }

        val dueDateIndex = cursor.getColumnIndex("dueDate")
        if (dueDateIndex != -1 && !cursor.isNull(dueDateIndex)) {
            val dueDateVal = cursor.getString(dueDateIndex) ?: ""
            if (dueDateVal.isNotBlank()) obj.put("dueDate", dueDateVal)
        }

        val invoiceTypeIndex = cursor.getColumnIndex("invoiceType")
        if (invoiceTypeIndex != -1 && !cursor.isNull(invoiceTypeIndex)) {
            val invoiceTypeVal = cursor.getString(invoiceTypeIndex) ?: ""
            if (invoiceTypeVal.isNotBlank()) obj.put("invoiceType", invoiceTypeVal)
        }

        val sigIndex = cursor.getColumnIndex("custSignature")
        if (sigIndex != -1 && !cursor.isNull(sigIndex)) {
            obj.put("custSignature", cursor.getString(sigIndex))
        }

        // أصناف الفاتورة (اختياري): تُخزَّن كنص JSON خام في العمود، ونحوّلها
        // هنا إلى مصفوفة JSON فعلية قبل إرسالها إلى JavaScript، بدل إرسالها
        // كنص مزدوج الترميز يحتاج JSON.parse إضافي على الطرف الآخر. أي
        // قيمة غير صالحة (بيانات قديمة تالفة مثلاً) تُتجاهَل بأمان.
        val itemsIndex = cursor.getColumnIndex("items")
        if (itemsIndex != -1 && !cursor.isNull(itemsIndex)) {
            val itemsRaw = cursor.getString(itemsIndex) ?: ""
            if (itemsRaw.isNotBlank()) {
                try {
                    obj.put("items", JSONArray(itemsRaw))
                } catch (e: Exception) {
                    Log.w("AndroidBridge", "invoiceCursorToObj: items JSON غير صالح، تم تجاهله")
                }
            }
        }

        return obj

    }





    @JavascriptInterface
    fun getInvoices(): String {

        val array = JSONArray()
        val cursor = db.getInvoices(currentUserId)

        while (cursor.moveToNext()) {
            array.put(invoiceCursorToObj(cursor))
        }

        cursor.close()

        return array.toString()
    }





    @JavascriptInterface
    fun getInvoicesByCustomer(customerId: String): String {

        val array = JSONArray()

        val id = customerId.toIntOrNull()
            ?: return array.toString()

        val cursor = db.getInvoicesForCustomer(currentUserId, id)

        while (cursor.moveToNext()) {
            array.put(invoiceCursorToObj(cursor))
        }

        cursor.close()

        return array.toString()
    }





    @JavascriptInterface
    fun getInvoiceByNumber(number: String): String {

        val cursor = db.getInvoiceByNumber(currentUserId, number.toIntOrNull() ?: 0)

        val result = if (cursor.moveToFirst()) {
            invoiceCursorToObj(cursor)
        } else {
            JSONObject()
        }

        cursor.close()

        return result.toString()
    }





    @JavascriptInterface
    fun getBalance(customerId: String): String {

        val id = customerId.toIntOrNull()
            ?: return "0"

        return db.getCustomerBalance(currentUserId, id).toString()

    }





    @JavascriptInterface
    fun getDebtStatus(customerId: String): String {

        val id = customerId.toIntOrNull()
            ?: return "due"

        val balance = db.getCustomerBalance(currentUserId, id)

        return if (balance <= 0.0) "paid" else "due"

    }





    @JavascriptInterface
    fun saveInvoiceSignature(invoiceId: String, signatureDataUrl: String): Boolean {
        val id = invoiceId.toLongOrNull() ?: return false
        return try {
            val saved = syncMutations.updateInvoiceSignature(id, signatureDataUrl)
            if (saved) requestNativeFlushInternal()
            saved
        } catch (e: Throwable) {
            Log.e("AUTO-SYNC", "invoice-signature-save-failed: no legacy fallback", e)
            false
        }
    }


    /**
     * تُستخدم فقط عند استعادة نسخة احتياطية: تُعيد إدراج فاتورة بنفس
     * رقمها وحالتها وتوقيعها الأصليين (بخلاف addInvoice العادية التي
     * تولّد رقماً جديداً دائماً)، حتى لا تُفقد أرقام الفواتير أو تواقيع
     * العملاء بعد الاستعادة.
     */
    @JavascriptInterface
    fun restoreInvoice(
        customerId: String,
        customerName: String,
        customerPhone: String,
        amount: String,
        date: String,
        status: String,
        invoiceNumber: String,
        type: String,
        reason: String,
        signature: String,
        currencyCode: String = "UNSPECIFIED"
    ): Boolean {

        val custId = customerId.toIntOrNull() ?: return false
        val value = parseLocalizedDouble(amount)
        val number = invoiceNumber.toIntOrNull() ?: return false

        return try {
            val saved = syncMutations.restoreInvoice(
                custId.toLong(), customerName, customerPhone, value, date, status, number, type, reason,
                if (signature.isBlank()) null else signature, currencyCode
            )
            if (saved) requestNativeFlushInternal()
            saved
        } catch (e: Throwable) {
            Log.e("AUTO-SYNC", "restore-invoice-failed", e)
            false
        }
    }


    /**
     * تُستخدم فقط عند استعادة نسخة احتياطية: تُعيد إدراج سجل الدين نفسه في
     * جدول debts كما هو (بما في ذلك الخصم والوقت وتاريخ الاستحقاق ونوع
     * الفاتورة الأصليين)، بخلاف addDebt() العادية التي تُنشئ دائماً فاتورة
     * جديدة (وأحياناً دفعة فورية إن كانت نقدية) كأثر جانبي لعملية إضافة
     * دين جديدة من طرف المستخدم. أثناء الاستعادة تُعاد الفاتورة نفسها عبر
     * restoreInvoice() بشكل منفصل، فإن استُخدمت addDebt() هنا لكان كل
     * دين مستعاد يُنتج فاتورتين (المُستعادة + أخرى وُلِّدت تلقائياً) —
     * وهو بالضبط ما يمنعه هذا المسار المخصص للاستعادة فقط.
     */
    @JavascriptInterface
    fun restoreDebt(
        customerId: String,
        amount: String,
        reason: String,
        date: String,
        discount: String = "0",
        time: String = "",
        dueDate: String = "",
        invoiceType: String = "credit",
        currencyCode: String = "UNSPECIFIED"
    ): Boolean {

        val id = customerId.toIntOrNull() ?: return false
        val value = parseLocalizedDouble(amount)
        val discountValue = parseLocalizedDouble(discount)
        val invoiceTypeValue = if (invoiceType == "cash") "cash" else "credit"

        return try {
            val saved = syncMutations.restoreDebt(id.toLong(), value, reason, date, discountValue, time, dueDate, invoiceTypeValue, currencyCode)
            if (saved) requestNativeFlushInternal()
            saved
        } catch (e: Throwable) {
            Log.e("AUTO-SYNC", "restore-debt-failed", e)
            false
        }
    }


    /**
     * فحص سلامة قاعدة البيانات بعد الاستعادة (item 7): يُشغّل فحص
     * SQLite الداخلي بالإضافة لعدّ صفوف كل جدول لدى المستخدم الحالي،
     * حتى تتأكد الواجهة أن الاستعادة تمّت بدون فقدان بيانات.
     */
    @JavascriptInterface
    fun checkDatabaseIntegrity(): String {

        val result = JSONObject()

        try {
            val report = db.checkIntegrity(currentUserId)
            for ((key, value) in report) {
                result.put(key, value)
            }
        } catch (e: Exception) {
            result.put("integrityOk", false)
            result.put("error", e.message ?: "unknown")
        }

        return result.toString()
    }





    @JavascriptInterface
    fun getPaymentMethods(): String {

        val array = JSONArray()

        val cursor = db.getPaymentMethods(currentUserId)

        while (cursor.moveToNext()) {

            val obj = JSONObject()

            obj.put("id", cursor.getInt(cursor.getColumnIndexOrThrow("id")))
            obj.put("name", cursor.getString(cursor.getColumnIndexOrThrow("name")) ?: "")
            obj.put("icon", cursor.getString(cursor.getColumnIndexOrThrow("icon")) ?: "")
            obj.put("logo", cursor.getString(cursor.getColumnIndexOrThrow("logo")) ?: "")
            obj.put("qr", cursor.getString(cursor.getColumnIndexOrThrow("qr")) ?: "")
            obj.put("scope", cursor.getString(cursor.getColumnIndexOrThrow("scope")) ?: "")
            obj.put(
                "visible",
                cursor.getInt(cursor.getColumnIndexOrThrow("visible")) == 1
            )

            val detailsJson = cursor.getString(cursor.getColumnIndexOrThrow("detailsJson"))

            val details = if (detailsJson.isNullOrEmpty()) {
                JSONArray()
            } else {
                try {
                    JSONArray(detailsJson)
                } catch (e: Exception) {
                    JSONArray()
                }
            }

            obj.put("details", details)

            array.put(obj)

        }

        cursor.close()

        return array.toString()
    }





    @JavascriptInterface
    fun addPaymentMethod(
        name: String,
        icon: String,
        logo: String,
        qr: String,
        scope: String,
        visible: Boolean,
        detailsJson: String
    ): Boolean {

        return try {
            try {
                val saved = syncMutations.addPaymentMethod(name, icon, logo, qr, scope, visible, detailsJson)
                if (saved) requestNativeFlushInternal()
                saved
            }
            catch (e: Throwable) {
                Log.e("AUTO-SYNC", "native-payment-method-failed", e)
                Log.e("AUTO-SYNC", "payment-method-save-aborted: legacy fallback disabled because it bypasses Outbox")
                false
            }
        } catch (e: Throwable) {
            Log.e("AUTO-SYNC", "payment-method-failed", e); false
        }

    }





    @JavascriptInterface
    fun deleteCustomer(id: String): Boolean {

        val customerId = id.toIntOrNull()
            ?: return false

        return try {
            try {
                val deleted = syncMutations.deleteCustomer(customerId.toLong())
                if (deleted) requestNativeFlushInternal()
                deleted
            }
            catch (e: Throwable) {
                Log.e("AUTO-SYNC", "native-customer-delete-failed", e)
                Log.e("AUTO-SYNC", "customer-delete-aborted: legacy fallback disabled because it bypasses tombstone/outbox")
                false
            }
        } catch (e: Throwable) {
            Log.e("AUTO-SYNC", "customer-delete-failed", e); false
        }

    }




    @JavascriptInterface
    fun wipeAllData(): Boolean {

        return try {
            db.wipeAllData(currentUserId)
            DebtNotificationScheduler.cancel(context)
            true
        } catch (e: Exception) {
            false
        }

    }







    @JavascriptInterface
    fun saveSettings(
        storeName: String,
        phone: String,
        currency: String
    ): Boolean {

        return try {
            val saved = syncMutations.saveSettingsBlob(JSONObject().put("storeName", storeName).put("phone", phone).put("currency", currency).toString())
            if (saved) requestNativeFlushInternal()
            saved
        } catch (e: Throwable) {
            Log.e("AUTO-SYNC", "settings-native-failed", e)
            false
        }

    }





 @JavascriptInterface
fun getSettings(): String {

    val obj = JSONObject()

    val cursor = db.getSettings(currentUserId)

    if (cursor.moveToFirst()) {

        val storeName = cursor.getString(
            cursor.getColumnIndexOrThrow("storeName")
        ) ?: ""

        obj.put("shopName", storeName)
        obj.put("storeName", storeName)
        obj.put("phone", cursor.getString(cursor.getColumnIndexOrThrow("phone")) ?: "")
        obj.put("currency", cursor.getString(cursor.getColumnIndexOrThrow("currency")) ?: "")
    }

    cursor.close()

    return obj.toString()
}


/**
 * Returns the current Android UI night mode for the existing WebView theme system.
 * This is read-only and does not change the device's system setting.
 */
@JavascriptInterface
fun getSystemTheme(): String {
    val mode = context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK
    return if (mode == Configuration.UI_MODE_NIGHT_YES) "dark" else "light"
}

/**
 * تُستخدم من app.js (كائن DB) لتخزين/استرجاع كامل إعدادات التطبيق
 * (بيانات النشاط، هوية الفاتورة، إعدادات الطباعة، طرق السداد، المظهر)
 * كنص JSON واحد، معزول حسب المستخدم الحالي ومحفوظ في SQLite بدلاً
 * من localStorage الخاص بـ WebView.
 */
@JavascriptInterface
fun saveAppSettings(json: String): Boolean {

        return try {
            try {
                val saved = syncMutations.saveSettingsBlob(json)
                if (saved) requestNativeFlushInternal()
                saved
            }
            catch (e: Throwable) {
                Log.e("AUTO-SYNC", "native-settings-failed", e)
                Log.e("AUTO-SYNC", "settings-save-aborted: legacy fallback disabled because it bypasses Outbox")
                false
            }
        } catch (e: Throwable) {
            Log.e("AUTO-SYNC", "settings-failed", e); false
        }
}


@JavascriptInterface
fun getAppSettings(): String {
    return try {
        val blob = db.getSettingsBlob(currentUserId)
        val result = try { JSONObject(blob ?: "{}") } catch (_: Throwable) { JSONObject() }
        // Old installations may have storeName in the legacy columns while
        // settingsJson is empty. Expose it without overwriting the full blob.
        if (result.optString("shopName").isBlank() && result.optString("storeName").isBlank()) {
            db.getSettings(currentUserId).use { cursor ->
                if (cursor.moveToFirst()) {
                    val index = cursor.getColumnIndex("storeName")
                    if (index >= 0 && !cursor.isNull(index)) {
                        val legacyName = cursor.getString(index).orEmpty()
                        if (legacyName.isNotBlank()) {
                            result.put("shopName", legacyName)
                            result.put("storeName", legacyName)
                            result.put("shopNameUserConfigured", true)
                        }
                    }
                }
            }
        }
        result.toString()
    } catch (e: Exception) {
        "{}"
    }
}

@JavascriptInterface
fun openAbout(){

    val intent = Intent(
        context,
        AboutActivity::class.java
    )

    context.startActivity(intent)

}


/** رقم إصدار التطبيق الفعلي من PackageManager (يُستخدم في صفحة "حول
  * التطبيق" الجديدة داخل الويب). نفس الأسلوب المستخدم سابقاً في
  * AboutActivity الأصلية، مع قيمة احتياطية إن تعذّر قراءته لأي سبب. */
@JavascriptInterface
fun getAppVersion(): String {
    return try {
        @Suppress("DEPRECATION")
        val pkgInfo = context.packageManager.getPackageInfo(context.packageName, 0)
        pkgInfo.versionName ?: "1.3.5"
    } catch (e: Exception) {
        "1.3.5"
    }
}


/** يفتح رابط سياسة الخصوصية في المتصفح الخارجي (نفس الرابط المستخدم
  * سابقاً في AboutActivity الأصلية). */
@JavascriptInterface
fun openPrivacyPolicy() {
    try {
        val intent = Intent(
            Intent.ACTION_VIEW,
            Uri.parse("https://debtix.mtaltawaf.com/privacy")
        )
        context.startActivity(intent)
    } catch (e: Exception) {
        // لا يوجد متصفح متاح على الجهاز
    }
}

@JavascriptInterface
fun openContact() {
    try {
        val intent = Intent(
            Intent.ACTION_VIEW,
            Uri.parse("https://debtix.mtaltawaf.com/contact")
        )
        context.startActivity(intent)
    } catch (e: Exception) {
        // لا يوجد متصفح متاح على الجهاز
    }
}


/** يفتح صفحة التطبيق في متجر Google Play للتقييم، مع رجوع لصفحة الويب
  * إن لم يكن متجر Play مثبتاً على الجهاز. نفس منطق AboutActivity الأصلية. */
@JavascriptInterface
fun rateApp() {
    val marketUri = Uri.parse("market://details?id=${context.packageName}")
    try {
        val intent = Intent(Intent.ACTION_VIEW, marketUri).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        context.startActivity(intent)
    } catch (e: Exception) {
        try {
            val webIntent = Intent(
                Intent.ACTION_VIEW,
                Uri.parse("https://play.google.com/store/apps/details?id=${context.packageName}")
            ).apply { addFlags(Intent.FLAG_ACTIVITY_NEW_TASK) }
            context.startActivity(webIntent)
        } catch (e2: Exception) {
            Toast.makeText(context, "تعذر فتح متجر Google Play", Toast.LENGTH_SHORT).show()
        }
    }
}




/* =========================================================
   أدوات مشتركة: حفظ / مشاركة / نسخ / طباعة / تواصل
   ========================================================= */

/** يحوّل Data URL (data:mime;base64,....) أو نصاً base64 خاماً إلى بايتات */
private fun decodeDataUrl(data: String): Pair<ByteArray, String>? {

    return try {

        if (data.startsWith("data:")) {

            val commaIndex = data.indexOf(',')
            if (commaIndex == -1) return null

            val header = data.substring(5, commaIndex) // e.g. application/pdf;base64
            val mime = header.substringBefore(";").ifBlank { "application/octet-stream" }
            val base64Part = data.substring(commaIndex + 1)

            Pair(Base64.decode(base64Part, Base64.DEFAULT), mime)

        } else {

            Pair(Base64.decode(data, Base64.DEFAULT), "application/octet-stream")

        }

    } catch (e: Exception) {

        null

    }

}




/**
 * نسخة احتياطية تلقائية داخلية (item 11). تُحفظ في تخزين التطبيق
 * الخاص (context.filesDir) وليس في مساحة تخزين عامة يراها المستخدم،
 * لأنها تُنشأ بصمت بعد كل تعديل وقبل أي عملية حسّاسة (خروج، استعادة،
 * حذف). يُحتفظ فقط بآخر MAX_AUTO_BACKUPS نسخة لكل مستخدم؛ الأقدم
 * تُحذف تلقائياً.
 */
private val MAX_AUTO_BACKUPS = 10

@JavascriptInterface
fun autoBackup(json: String): Boolean {

    return try {

        if (currentUserId == GUEST_USER_ID) return false

        val dir = File(context.filesDir, "auto_backups/$currentUserId")
        if (!dir.exists()) dir.mkdirs()

        val filename = "backup_${System.currentTimeMillis()}.json"
        File(dir, filename).writeText(json)

        // حذف أقدم النسخ إن تجاوز العدد الحد الأقصى
        val files = dir.listFiles()?.sortedByDescending { it.lastModified() } ?: emptyList()
        if (files.size > MAX_AUTO_BACKUPS) {
            files.drop(MAX_AUTO_BACKUPS).forEach { it.delete() }
        }

        true

    } catch (e: Exception) {
        false
    }
}


/** يسرد النسخ الاحتياطية التلقائية المتوفرة للمستخدم الحالي (الأحدث أولاً) */
@JavascriptInterface
fun listAutoBackups(): String {

    val array = JSONArray()

    try {

        val dir = File(context.filesDir, "auto_backups/$currentUserId")
        val files = dir.listFiles()?.sortedByDescending { it.lastModified() } ?: emptyList()

        for (f in files) {
            val obj = JSONObject()
            obj.put("filename", f.name)
            obj.put("modifiedAt", f.lastModified())
            obj.put("sizeBytes", f.length())
            array.put(obj)
        }

    } catch (e: Exception) {
        // نتجاهل ونعيد قائمة فارغة
    }

    return array.toString()
}


/** يُعيد محتوى نسخة احتياطية تلقائية معيّنة (لاستعادتها يدوياً من الواجهة إن رغب المستخدم) */
@JavascriptInterface
fun readAutoBackup(filename: String): String {

    return try {

        // حماية بسيطة من الخروج عن مجلد النسخ الاحتياطية (Path Traversal)
        val safeName = File(filename).name
        val file = File(context.filesDir, "auto_backups/$currentUserId/$safeName")

        if (file.exists()) file.readText() else "{}"

    } catch (e: Exception) {
        "{}"
    }
}


/**
 * نسخ احتياطي إلى Google Drive (item 8). التنفيذ الفعلي (تسجيل الدخول
 * بحساب Google، الرفع، التقدم) يعيش في MainActivity لأنه يحتاج
 * FragmentActivity لعرض شاشات تسجيل الدخول والموافقة. هذه الدالة
 * واجهة فقط تُمرّر الطلب، والنتيجة تصل لاحقاً إلى JS عبر
 * window.onDriveBackupEvent (استدعاء غير متزامن).
 */
@JavascriptInterface
fun driveBackup(json: String, filename: String) {
    (context as? MainActivity)?.driveBackupNow(json, filename)
}


@JavascriptInterface
fun driveListBackups(namePrefix: String) {
    (context as? MainActivity)?.driveListBackupsNow(namePrefix)
}


@JavascriptInterface
fun driveRestore(fileId: String) {
    (context as? MainActivity)?.driveRestoreNow(fileId)
}


/**
 * تسجيل الدخول/إنشاء حساب عبر Google (منفصل تماماً عن Drive أعلاه:
 * هذا يطلب idToken لمصادقة Firebase وليس صلاحية drive.file). التنفيذ
 * الفعلي في MainActivity لنفس سبب Drive (يحتاج FragmentActivity).
 * النتيجة تصل لاحقاً إلى JS عبر window.onGoogleSignInResult.
 */
@JavascriptInterface
fun googleSignIn() {
    (context as? MainActivity)?.googleAuthSignIn()
}


/**
 * إعادة محاولة البصمة من صفحة تسجيل الدخول (وليس عند بدء التطبيق فقط).
 * التنفيذ في MainActivity لنفس سبب Drive/googleSignIn (يحتاج
 * FragmentActivity). النتيجة تصل لـ JS عبر window.onBiometricAuthResult.
 */
@JavascriptInterface
fun authenticateBiometric() {
    (context as? MainActivity)?.authenticateBiometricFromWeb()
}


@JavascriptInterface
fun saveFile(
    data: String,
    filename: String,
    mime: String
): String {

    val result = JSONObject()

    // حماية من Path Traversal: filename يصل من JS، وبدون هذا التعقيم
    // يمكن لقيمة مثل "../../../data/..." أن تكتب خارج مجلد التنزيلات
    // المقصود على أندرويد القديم (SDK < 29) الذي يستخدم مساراً مباشراً
    // على القرص بدل MediaStore. نفس النمط المُستخدَم أصلاً في
    // readAutoBackup() أعلاه في هذا الملف.
    val safeFilename = File(filename).name.ifBlank { "نوريكس-ملف" }

    try {

        val decoded = decodeDataUrl(data)
            ?: return result.put("success", false).toString()

        val bytes = decoded.first
        val resolvedMime = mime.ifBlank { decoded.second }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {

            val resolver = context.contentResolver

            val values = android.content.ContentValues().apply {
                put(android.provider.MediaStore.Downloads.DISPLAY_NAME, safeFilename)
                put(android.provider.MediaStore.Downloads.MIME_TYPE, resolvedMime)
                // كل الملفات التي ينشئها التطبيق (نسخ احتياطية، فواتير PDF/Word،
                // كشوف حساب) تُحفَظ داخل مجلد فرعي خاص باسم التطبيق تحت
                // Downloads، بدل تناثرها بين ملفات المستخدم الأخرى مباشرة.
                put(android.provider.MediaStore.Downloads.RELATIVE_PATH, "Download/NORYX")
                put(android.provider.MediaStore.Downloads.IS_PENDING, 1)
            }

            val uri = resolver.insert(
                android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI,
                values
            ) ?: return result.put("success", false).toString()

            resolver.openOutputStream(uri)?.use { it.write(bytes) }

            values.clear()
            values.put(android.provider.MediaStore.Downloads.IS_PENDING, 0)
            resolver.update(uri, values, null, null)

        } else {

            @Suppress("DEPRECATION")
            val downloadsDir = File(
                Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS),
                "Noryx"
            )

            if (!downloadsDir.exists()) downloadsDir.mkdirs()

            val outFile = File(downloadsDir, safeFilename)

            FileOutputStream(outFile).use { it.write(bytes) }

        }

        result.put("success", true)

    } catch (e: Exception) {

        result.put("success", false)
        result.put("error", e.message ?: "")

    }

    return result.toString()

}


@JavascriptInterface
fun saveImageToGallery(data: String, filename: String): String {
    val result = JSONObject()
    val safeFilename = File(filename).name.ifBlank { "نوريكس-سند.png" }
    try {
        val decoded = decodeDataUrl(data)
            ?: return result.put("success", false).toString()
        val bytes = decoded.first
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val values = android.content.ContentValues().apply {
                put(android.provider.MediaStore.Images.Media.DISPLAY_NAME, safeFilename)
                put(android.provider.MediaStore.Images.Media.MIME_TYPE, "image/png")
                put(android.provider.MediaStore.Images.Media.RELATIVE_PATH, "Pictures/NORYX")
                put(android.provider.MediaStore.Images.Media.IS_PENDING, 1)
            }
            val resolver = context.contentResolver
            val uri = resolver.insert(
                android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI,
                values
            ) ?: return result.put("success", false).toString()
            resolver.openOutputStream(uri)?.use { it.write(bytes) }
            values.clear()
            values.put(android.provider.MediaStore.Images.Media.IS_PENDING, 0)
            resolver.update(uri, values, null, null)
        } else {
            @Suppress("DEPRECATION")
            val picturesDir = File(
                Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES),
                "NORYX"
            )
            if (!picturesDir.exists()) picturesDir.mkdirs()
            val outFile = File(picturesDir, safeFilename)
            FileOutputStream(outFile).use { it.write(bytes) }
            @Suppress("DEPRECATION")
            android.media.MediaScannerConnection.scanFile(context, arrayOf(outFile.absolutePath), arrayOf("image/png"), null)
        }
        result.put("success", true)
    } catch (e: Exception) {
        result.put("success", false)
        result.put("error", e.message ?: "")
    }
    return result.toString()
}


/** Builds the complete reports PDF natively and saves it as one Downloads file. */
@JavascriptInterface
fun generateReportsPdf(payload: String, filename: String): String {
    val result = JSONObject()
    return try {
        val root = JSONObject(payload)
        val customers = root.optJSONArray("customers") ?: JSONArray()
        val transactions = root.optJSONArray("transactions") ?: JSONArray()
        val account = root.optString("businessName").ifBlank { "نوريكس" }
        val address = root.optString("address")
        val phone = root.optString("phone")
        val rtl = root.optString("language", "ar") != "en"
        val createdAt = root.optString("createdAt").ifBlank { java.text.SimpleDateFormat("dd MMMM yyyy", java.util.Locale.forLanguageTag("ar")).format(java.util.Date()) }
        val currency = root.optString("currency")
        val names = mutableMapOf<String, String>()
        for (i in 0 until customers.length()) {
            val c = customers.optJSONObject(i) ?: continue
            names[c.optString("id")] = c.optString("name").ifBlank { c.optString("customerName") }
        }
        data class Row(val name: String, val currencyCode: String, var debt: Double = 0.0, var paid: Double = 0.0)
        val defaultCurrencyCode = normalizeNativeCurrencyCode(root.optString("defaultCurrencyCode", currency))
        val rows = linkedMapOf<String, Row>()
        for (i in 0 until transactions.length()) {
            val t = transactions.optJSONObject(i) ?: continue
            val id = t.optString("customerId")
            val name = t.optString("customerName").ifBlank { names[id] }.orEmpty().ifBlank { "—" }
            val code = normalizeNativeCurrencyCode(t.optString("currencyCode").ifBlank { defaultCurrencyCode })
            val row = rows.getOrPut((id.ifBlank { name }) + "|" + code) { Row(name, code) }
            val amount = t.optDouble("amount", 0.0)
            if (t.optString("type") == "debt") row.debt += amount - t.optDouble("discount", 0.0) else row.paid += amount
        }
        val debtTotals = linkedMapOf<String, Double>()
        val paidTotals = linkedMapOf<String, Double>()
        val dueTotals = linkedMapOf<String, Double>()
        rows.values.forEach { row ->
            debtTotals[row.currencyCode] = (debtTotals[row.currencyCode] ?: 0.0) + row.debt
            paidTotals[row.currencyCode] = (paidTotals[row.currencyCode] ?: 0.0) + row.paid
            val due = (row.debt - row.paid).coerceAtLeast(0.0)
            dueTotals[row.currencyCode] = (dueTotals[row.currencyCode] ?: 0.0) + due
        }
        val pdf = PdfDocument()
        val pageWidth = 595; val pageHeight = 842; val margin = 38f
        val pdfStyle = readInvoicePdfStyle()
        val navy = pdfStyle.primaryColor; val dark = Color.rgb(35, 42, 52); val gray = Color.rgb(225, 229, 235); val light = Color.rgb(248, 249, 251)
        val money = DecimalFormat("#,##0.##", DecimalFormatSymbols(java.util.Locale.US))
        val title = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = navy; textSize = 20f; typeface = Typeface.DEFAULT_BOLD }
        val heading = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = navy; textSize = 11f; typeface = Typeface.DEFAULT_BOLD }
        val text = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = dark; textSize = 9f }
        val cell = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = dark; textSize = 8.5f; textAlign = Paint.Align.CENTER }
        val cellRight = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = dark; textSize = 8.5f; textAlign = Paint.Align.RIGHT }
        val cellHead = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = navy; textSize = 9f; typeface = Typeface.DEFAULT_BOLD; textAlign = Paint.Align.CENTER }
        val cellHeadRight = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = navy; textSize = 9f; typeface = Typeface.DEFAULT_BOLD; textAlign = Paint.Align.RIGHT }
        val small = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.DKGRAY; textSize = 9f }
        val line = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = gray; strokeWidth = 0.7f }
        val fill = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = light }
        fun value(v: Double, code: String) = money.format(v) + " " + nativeCurrencySymbol(code, !rtl)
        fun values(amounts: Map<String, Double>) = amounts.entries.joinToString("، ") { (code, amount) -> value(amount, code) }.ifBlank { value(0.0, defaultCurrencyCode) }
        var pageNo = 1
        var page = pdf.startPage(PdfDocument.PageInfo.Builder(pageWidth, pageHeight, pageNo).create())
        var canvas: Canvas = page.canvas; var y = 42f
        fun header() {
            val center = pageWidth / 2f
            val logoBitmap = try { readInvoiceLogoBitmap() } catch (_: Exception) { null }
            if (pdfStyle.showLogo && logoBitmap != null) {
                val logoWidth = 82f
                val logoHeight = logoWidth * logoBitmap.height.toFloat() / logoBitmap.width.toFloat()
                canvas.drawBitmap(logoBitmap, null, RectF(center - logoWidth / 2f, y - 10f, center + logoWidth / 2f, y - 10f + logoHeight), Paint(Paint.ANTI_ALIAS_FLAG))
                y += logoHeight + 12f
            } else {
                val logo = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = navy; textSize = 18f; typeface = Typeface.DEFAULT_BOLD; textAlign = Paint.Align.CENTER }
                canvas.drawText("نوريكس | Noryx", center, y, logo); y += 25f
            }
            canvas.drawText(if (rtl) "تقرير الوضع المالي" else "Financial Report", center, y, title.apply { textAlign = Paint.Align.CENTER }); y += 18f
            canvas.drawText(account, center, y, text.apply { textAlign = Paint.Align.CENTER }); y += 15f
            if (address.isNotBlank() || phone.isNotBlank()) { canvas.drawText(listOf(address, phone).filter { it.isNotBlank() }.joinToString(" • "), center, y, small.apply { textAlign = Paint.Align.CENTER }); y += 14f }
            canvas.drawText(if (rtl) "تاريخ الإنشاء: $createdAt" else "Created: $createdAt", center, y, small.apply { textAlign = Paint.Align.CENTER }); y += 12f
            canvas.drawLine(margin, y, pageWidth - margin, y, line); y += 22f
        }
        fun tableHeader() {
            canvas.drawRect(margin, y - 14f, pageWidth - margin, y + 9f, fill)
            if (rtl) {
                canvas.drawText("العميل", 535f, y, cellHeadRight)
                canvas.drawText("إجمالي الدين", 445f, y, cellHead)
                canvas.drawText("المدفوع", 350f, y, cellHead)
                canvas.drawText("المتبقي", 255f, y, cellHead)
                canvas.drawText("الحالة", 178f, y, cellHead)
            } else {
                canvas.drawText("Customer", 178f, y, cellHead)
                canvas.drawText("Total debt", 255f, y, cellHead)
                canvas.drawText("Paid", 350f, y, cellHead)
                canvas.drawText("Remaining", 445f, y, cellHead)
                canvas.drawText("Status", 535f, y, cellHead)
            }
            y += 25f
        }
        fun startNextPage() { pdf.finishPage(page); pageNo++; page = pdf.startPage(PdfDocument.PageInfo.Builder(pageWidth, pageHeight, pageNo).create()); canvas = page.canvas; y = 42f; header(); tableHeader() }
        header()
        canvas.drawRect(margin, y - 15f, pageWidth - margin, y + 106f, fill)
        canvas.drawText("البيان", margin + 10f, y, heading)
        y += 22f
        fun summaryRow(label: String, amount: String) {
            canvas.drawText(label, margin + 10f, y, text)
            canvas.drawText(amount, pageWidth - margin - 205f, y, text)
            canvas.drawLine(margin + 10f, y + 7f, pageWidth - margin - 10f, y + 7f, line)
            y += 21f
        }
        summaryRow("إجمالي الديون", values(debtTotals))
        summaryRow("المدفوع", values(paidTotals))
        summaryRow("المتبقي", values(dueTotals))
        summaryRow("عدد العملاء", rows.size.toString())
        y += 18f; canvas.drawText("تفاصيل العملاء", margin, y, heading); y += 16f; tableHeader()
        rows.values.forEach { row ->
            if (y > pageHeight - 70f) startNextPage()
            val remaining = row.debt - row.paid
            canvas.drawLine(margin, y + 7f, pageWidth - margin, y + 7f, line)
            if (rtl) {
                canvas.drawText(row.name.take(22), 535f, y, cellRight)
                canvas.drawText(value(row.debt, row.currencyCode), 445f, y, cell)
                canvas.drawText(value(row.paid, row.currencyCode), 350f, y, cell)
                canvas.drawText(value(remaining.coerceAtLeast(0.0), row.currencyCode), 255f, y, cell)
                canvas.drawText(if (remaining <= 0.0) "مكتمل" else "متبقي", 178f, y, cell)
            } else {
                canvas.drawText(row.name.take(22), 178f, y, cellRight)
                canvas.drawText(value(row.debt, row.currencyCode), 255f, y, cell)
                canvas.drawText(value(row.paid, row.currencyCode), 350f, y, cell)
                canvas.drawText(value(remaining.coerceAtLeast(0.0), row.currencyCode), 445f, y, cell)
                canvas.drawText(if (remaining <= 0.0) "Complete" else "Due", 535f, y, cell)
            }
            y += 23f
        }
        canvas.drawLine(margin, pageHeight - 52f, pageWidth - margin, pageHeight - 52f, line)
        val footer = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.DKGRAY; textSize = 9f; textAlign = Paint.Align.CENTER }
        canvas.drawText(if (rtl) "تم إنشاء هذا التقرير بواسطة نوريكس | Noryx" else "Created by Noryx", pageWidth / 2f, pageHeight - 32f, footer)
        canvas.drawText(if (rtl) "يمكنك تحميل نوريكس من Google Play" else "Download Noryx from Google Play", pageWidth / 2f, pageHeight - 18f, footer)
        pdf.finishPage(page)
        val output = java.io.ByteArrayOutputStream(); pdf.writeTo(output); pdf.close()
        result.put("success", saveBytesToDownloads(output.toByteArray(), filename, "application/pdf")).toString()
    } catch (e: Exception) { result.put("success", false).put("error", e.message ?: "native-pdf-generation-failed").toString() }
}

private fun saveBytesToDownloads(bytes: ByteArray, filename: String, mime: String): Boolean {
    val safeFilename = File(filename).name.ifBlank { "نوريكس-ملف" }
    return try {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            val values = android.content.ContentValues().apply { put(android.provider.MediaStore.Downloads.DISPLAY_NAME, safeFilename); put(android.provider.MediaStore.Downloads.MIME_TYPE, mime); put(android.provider.MediaStore.Downloads.RELATIVE_PATH, "Download/NORYX"); put(android.provider.MediaStore.Downloads.IS_PENDING, 1) }
            val resolver = context.contentResolver; val uri = resolver.insert(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, values) ?: return false
            resolver.openOutputStream(uri)?.use { it.write(bytes) } ?: return false
            values.clear(); values.put(android.provider.MediaStore.Downloads.IS_PENDING, 0); resolver.update(uri, values, null, null)
        } else {
            @Suppress("DEPRECATION") val dir = File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS), "NORYX")
            if (!dir.exists()) dir.mkdirs(); FileOutputStream(File(dir, safeFilename)).use { it.write(bytes) }
        }
        true
    } catch (_: Exception) { false }
}



@JavascriptInterface
fun generateCustomerStatementPdf(payload: String, filename: String): String {
    val result = JSONObject()
    return try {
        val root = JSONObject(payload)
        val customer = root.optString("customerName").ifBlank { "—" }
        val business = root.optString("businessName").ifBlank { "نوريكس" }
        val address = root.optString("address"); val phone = root.optString("phone")
        val rtl = root.optString("language", "ar") != "en"; val currency = root.optString("currency")
        val defaultCurrencyCode = normalizeNativeCurrencyCode(root.optString("defaultCurrencyCode", currency))
        val from = root.optString("fromDate"); val to = root.optString("toDate")
        val txns = root.optJSONArray("transactions") ?: JSONArray()
        val money = DecimalFormat("#,##0.##", DecimalFormatSymbols(java.util.Locale.US))
        data class Op(val date: String, val type: String, val amount: Double, val discount: Double, val reason: String, val currencyCode: String)
        val ops = mutableListOf<Op>()
        for (i in 0 until txns.length()) { val t = txns.optJSONObject(i) ?: continue; ops.add(Op(t.optString("date"), t.optString("type"), t.optDouble("amount", 0.0), t.optDouble("discount", 0.0), t.optString("reason"), normalizeNativeCurrencyCode(t.optString("currencyCode").ifBlank { defaultCurrencyCode }))) }
        val currencyCodes = ops.map { it.currencyCode }.distinct()
        val debts = currencyCodes.associateWith { code -> ops.filter { it.currencyCode == code && it.type == "debt" }.sumOf { it.amount - it.discount } }
        val payments = currencyCodes.associateWith { code -> ops.filter { it.currencyCode == code && it.type == "payment" }.sumOf { it.amount } }
        val remaining = currencyCodes.associateWith { code -> (debts[code] ?: 0.0) - (payments[code] ?: 0.0) }
        val pdf = PdfDocument(); val width = 595; val height = 842; val margin = 38f
        val pdfStyle = readInvoicePdfStyle()
        val navy = pdfStyle.primaryColor; val dark = Color.rgb(35,42,52); val gray = Color.rgb(225,229,235); val light = Color.rgb(248,249,251)
        val title = Paint(Paint.ANTI_ALIAS_FLAG).apply { color=navy; textSize=18f; typeface=Typeface.DEFAULT_BOLD; textAlign=Paint.Align.CENTER }
        val head = Paint(Paint.ANTI_ALIAS_FLAG).apply { color=Color.WHITE; textSize=9f; typeface=Typeface.DEFAULT_BOLD; textAlign=Paint.Align.CENTER }
        val text = Paint(Paint.ANTI_ALIAS_FLAG).apply { color=dark; textSize=9f; textAlign=Paint.Align.CENTER }
        val right = Paint(Paint.ANTI_ALIAS_FLAG).apply { color=dark; textSize=9f; textAlign=Paint.Align.RIGHT }
        val small = Paint(Paint.ANTI_ALIAS_FLAG).apply { color=Color.DKGRAY; textSize=9f; textAlign=Paint.Align.CENTER }
        val line = Paint(Paint.ANTI_ALIAS_FLAG).apply { color=gray; strokeWidth=.7f }; val fill=Paint(Paint.ANTI_ALIAS_FLAG).apply { color=light }; val tableFill=Paint(Paint.ANTI_ALIAS_FLAG).apply { color=navy }; val accentLine=Paint(Paint.ANTI_ALIAS_FLAG).apply { color=Color.rgb(142,240,178); strokeWidth=2.5f }
        fun value(v: Double, code: String = defaultCurrencyCode) = money.format(v) + " " + nativeCurrencySymbol(code, !rtl)
        var pageNo=1; var page=pdf.startPage(PdfDocument.PageInfo.Builder(width,height,pageNo).create()); var canvas=page.canvas; var y=42f
        fun header() {
            val center=width/2f; val bitmap=try { readInvoiceLogoBitmap() } catch(_:Exception){null}
            if(pdfStyle.showLogo && bitmap!=null){ val w=82f; val h=w*bitmap.height/bitmap.width.toFloat(); canvas.drawBitmap(bitmap,null,RectF(center-w/2,y-10,center+w/2,y-10+h),Paint(Paint.ANTI_ALIAS_FLAG)); y+=h+12 } else { canvas.drawText("نوريكس | Noryx",center,y,title); y+=24 }
            canvas.drawText(business,center,y,title); y+=18
            if(address.isNotBlank()||phone.isNotBlank()){
                val businessContact = if (rtl) "العنوان: ${address.ifBlank { "—" }}    الهاتف: ${phone.ifBlank { "—" }}" else "Address: ${address.ifBlank { "—" }}    Phone: ${phone.ifBlank { "—" }}"
                canvas.drawText(businessContact,center,y,small); y+=14
            } else {
                canvas.drawText(if (rtl) "العنوان: —    الهاتف: —" else "Address: —    Phone: —",center,y,small); y+=14
            }
            canvas.drawText(if(rtl) "كشف حساب العميل: $customer" else "Customer statement: $customer",center,y,small); y+=15
            canvas.drawText(if(rtl) "من تاريخ $from إلى تاريخ $to" else "From $from to $to",center,y,small); y+=14
            canvas.drawLine(margin,y,width-margin,y,line); y+=6; canvas.drawLine(margin,y,width-margin,y,accentLine); y+=16
        }
        fun tableHeader(){ canvas.drawRect(margin,y-14,width-margin,y+9,tableFill); if(rtl){ canvas.drawText("التاريخ",520f,y,head); canvas.drawText("العملية",450f,y,head); canvas.drawText("الغرض / الملاحظة",340f,y,head); canvas.drawText("المبلغ",220f,y,head); canvas.drawText("الرصيد",100f,y,head) } else { canvas.drawText("Date",100f,y,head); canvas.drawText("Operation",220f,y,head); canvas.drawText("Purpose / Note",340f,y,head); canvas.drawText("Amount",450f,y,head); canvas.drawText("Balance",520f,y,head) }; y+=25 }
        fun nextPage(){ pdf.finishPage(page); pageNo++; page=pdf.startPage(PdfDocument.PageInfo.Builder(width,height,pageNo).create()); canvas=page.canvas; y=42f; header(); tableHeader() }
        header(); tableHeader(); val running=mutableMapOf<String,Double>()
        ops.forEach { op ->
            if(y>height-90) nextPage(); val net=if(op.type=="debt") op.amount-op.discount else -op.amount; running[op.currencyCode]=(running[op.currencyCode] ?: 0.0)+net
            val operation=if(rtl){if(op.type=="debt") "دين" else "دفع"}else{if(op.type=="debt") "Debt" else "Payment"}
            canvas.drawLine(margin,y+7,width-margin,y+7,line)
            val purpose = op.reason.trim().ifBlank { "—" }.let { if(it.length > 24) it.take(24) + "…" else it }
            if(rtl){ canvas.drawText(op.date,520f,y,text); canvas.drawText(operation,450f,y,text); canvas.drawText(purpose,340f,y,text); canvas.drawText(value(if(op.type=="debt") op.amount-op.discount else op.amount, op.currencyCode),220f,y,text); canvas.drawText(value(running[op.currencyCode] ?: 0.0, op.currencyCode),100f,y,text) }
            else { canvas.drawText(op.date,100f,y,text); canvas.drawText(operation,220f,y,text); canvas.drawText(purpose,340f,y,text); canvas.drawText(value(if(op.type=="debt") op.amount-op.discount else op.amount, op.currencyCode),450f,y,text); canvas.drawText(value(running[op.currencyCode] ?: 0.0, op.currencyCode),520f,y,text) }
            y+=23
        }
        if(y>height-120) nextPage()
        canvas.drawRect(margin,y-14,width-margin,y+45,fill)
        canvas.drawText(if(rtl) "الإجمالي" else "Total",width/2f,y,head); y+=18
        currencyCodes.forEach { code ->
            val summary = if (rtl) "$code — ديون: ${value(debts[code] ?: 0.0, code)} | مدفوع: ${value(payments[code] ?: 0.0, code)} | متبقي: ${value((remaining[code] ?: 0.0), code)}" else "$code — Debt: ${value(debts[code] ?: 0.0, code)} | Paid: ${value(payments[code] ?: 0.0, code)} | Remaining: ${value((remaining[code] ?: 0.0), code)}"
            if (y > height - 90f) nextPage(); canvas.drawText(summary,width/2f,y,small); y += 14f
        }
        canvas.drawLine(margin,height-68f,width-margin,height-68f,line)
        try {
            val matrix = QRCodeWriter().encode("https://debtix.mtaltawaf.com/app", BarcodeFormat.QR_CODE, 42, 42)
            val qrPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.BLACK; style = Paint.Style.FILL }
            val qrLeft = width - margin - 42f; val qrTop = height - 58f
            for (xx in 0 until matrix.width) for (yy in 0 until matrix.height) if (matrix.get(xx, yy)) {
                canvas.drawRect(qrLeft + xx * 1f, qrTop + yy * 1f, qrLeft + xx * 1f + 1f, qrTop + yy * 1f + 1f, qrPaint)
            }
        } catch (_: Throwable) { }
        canvas.drawText(if(rtl) "تم إنشاء هذا الكشف بواسطة نوريكس | Noryx" else "Created by Noryx",(width - 48f)/2f,height-40f,small)
        canvas.drawText(if(rtl) "يمكنك تحميل نوريكس من Google Play" else "Download Noryx from Google Play",(width - 48f)/2f,height-24f,small)
        pdf.finishPage(page); val out=java.io.ByteArrayOutputStream(); pdf.writeTo(out); pdf.close(); result.put("success",saveBytesToDownloads(out.toByteArray(),filename,"application/pdf")).toString()
    } catch(e:Exception){ result.put("success",false).put("error",e.message ?: "customer-pdf-failed").toString() }
}



@JavascriptInterface
fun shareFile(
    data: String,
    filename: String,
    mime: String,
    text: String
): Boolean {

    return try {

        val decoded = decodeDataUrl(data) ?: return false
        val bytes = decoded.first
        val resolvedMime = mime.ifBlank { decoded.second }

        val cacheDir = File(context.cacheDir, "shared")
        if (!cacheDir.exists()) cacheDir.mkdirs()

        // نفس حماية Path Traversal المطبَّقة في saveFile() أعلاه
        val safeFilename = File(filename).name.ifBlank { "نوريكس-ملف" }
        val file = File(cacheDir, safeFilename)
        FileOutputStream(file).use { it.write(bytes) }

        val uri = FileProvider.getUriForFile(
            context,
            context.packageName + ".fileprovider",
            file
        )

        val intent = Intent(Intent.ACTION_SEND).apply {
            type = resolvedMime
            putExtra(Intent.EXTRA_STREAM, uri)
            if (text.isNotBlank()) putExtra(Intent.EXTRA_TEXT, text)
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }

        context.startActivity(Intent.createChooser(intent, "مشاركة").apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        })

        true

    } catch (e: Exception) {

        false

    }

}




@JavascriptInterface
fun shareFile(data: String, filename: String, mime: String): Boolean {

    return shareFile(data, filename, mime, "")

}




@JavascriptInterface
fun copyText(text: String): Boolean {

    return try {

        val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
        clipboard.setPrimaryClip(ClipData.newPlainText("نوريكس", text))
        true

    } catch (e: Exception) {

        false

    }

}




@JavascriptInterface
fun shareLastCrashReport(): Boolean {
    return try {
        CrashDiagnostics.shareLastReport(context)
    } catch (error: Throwable) {
        Log.e("CRASH_DIAGNOSTICS", "share-report-failed", error)
        false
    }
}

@JavascriptInterface
fun shareText(text: String) {

    try {

        val intent = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_TEXT, text)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }

        context.startActivity(Intent.createChooser(intent, "مشاركة").apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        })

    } catch (e: Exception) {

        // تجاهل بأمان

    }

}




/** يفتح تطبيقاً مثبتاً محدداً برسالة نصية، أو يرجع للمتصفح إذا لم يكن مثبتاً */
private fun openAppWithText(
    packageName: String,
    webFallbackUrl: String,
    text: String
) {

    try {

        val intent = Intent(Intent.ACTION_SEND).apply {
            type = "text/plain"
            putExtra(Intent.EXTRA_TEXT, text)
            setPackage(packageName)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }

        context.startActivity(intent)

    } catch (e: Exception) {

        try {

            val webIntent = Intent(
                Intent.ACTION_VIEW,
                Uri.parse(webFallbackUrl)
            ).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }

            context.startActivity(webIntent)

        } catch (e2: Exception) {

            Toast.makeText(context, "تعذر فتح التطبيق", Toast.LENGTH_SHORT).show()

        }

    }

}




@JavascriptInterface
fun openWhatsapp(text: String) {

    openAppWithText(
        "com.whatsapp",
        "https://wa.me/?text=" + Uri.encode(text),
        text
    )

}




@JavascriptInterface
fun openTelegram(text: String) {

    openAppWithText(
        "org.telegram.messenger",
        "https://t.me/share/url?url=&text=" + Uri.encode(text),
        text
    )

}




@JavascriptInterface
fun sendEmail(subject: String, body: String) {

    try {

        val intent = Intent(Intent.ACTION_SENDTO).apply {
            data = Uri.parse("mailto:")
            putExtra(Intent.EXTRA_SUBJECT, subject)
            putExtra(Intent.EXTRA_TEXT, body)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }

        context.startActivity(intent)

    } catch (e: Exception) {

        Toast.makeText(context, "لا يوجد تطبيق بريد متاح", Toast.LENGTH_SHORT).show()

    }

}




    @JavascriptInterface
    fun setNativeGoogleIdToken(idToken: String): Boolean {
        if (idToken.isBlank()) {
            SyncDiagnostics.append(context, "native-google-auth-rejected reason=empty-token")
            return false
        }
        return try {
            SyncDiagnostics.append(context, "native-google-auth-start")
            FirebaseAuth.getInstance().signInWithCredential(
                GoogleAuthProvider.getCredential(idToken, null)
            ).addOnSuccessListener { result ->
                result.user?.uid?.let {
                    currentUserId = it
                    SyncDiagnostics.append(context, "native-google-auth-success uid=${it.take(8)} project=${try { com.google.firebase.FirebaseApp.getInstance().options.projectId ?: "unknown" } catch (_: Throwable) { "unknown" }}")
                }
                RealtimeSyncService.start(context)
            }
                .addOnFailureListener { e -> SyncDiagnostics.append(context, "native-google-auth-failed error=${e::class.java.simpleName}") }
            true
        } catch (e: Exception) {
            SyncDiagnostics.append(context, "native-google-auth-start-failed error=${e::class.java.simpleName}")
            false
        }
    }

    /**
     * يطابق جلسة Firebase Web مع Firebase Native للحسابات التي تستخدم
     * البريد/كلمة المرور. لا تُخزَّن كلمة المرور؛ تُمرَّر إلى Firebase SDK
     * لإتمام تسجيل الدخول ثم تخرج من الذاكرة بعد انتهاء الطلب.
     */
    @JavascriptInterface
    fun getNativeAuthUid(): String = try {
        FirebaseAuth.getInstance().currentUser?.uid ?: ""
    } catch (_: Throwable) { "" }

    @JavascriptInterface
    fun setNativeEmailPassword(email: String, password: String): Boolean {
        if (email.isBlank() || password.isBlank()) {
            SyncDiagnostics.append(context, "native-email-auth-rejected reason=empty-credentials")
            return false
        }
        return try {
            SyncDiagnostics.append(context, "native-email-auth-start")
            FirebaseAuth.getInstance().signInWithEmailAndPassword(email, password)
                .addOnSuccessListener { result ->
                    result.user?.uid?.let {
                        currentUserId = it
                        SyncDiagnostics.append(context, "native-email-auth-success uid=${it.take(8)} project=${try { com.google.firebase.FirebaseApp.getInstance().options.projectId ?: "unknown" } catch (_: Throwable) { "unknown" }}")
                        Log.i("AUTO-SYNC", "native-email-auth-success uid=${it.take(8)} project=${try { com.google.firebase.FirebaseApp.getInstance().options.projectId ?: "unknown" } catch (_: Throwable) { "unknown" }}")
                    }
                    RealtimeSyncService.start(context)
                }
                .addOnFailureListener { e ->
                    SyncDiagnostics.append(context, "native-email-auth-failed error=${e::class.java.simpleName}")
                    Log.e("AUTO-SYNC", "native-email-auth-failed error=${e::class.java.simpleName} code=${e.message?.take(80) ?: "unknown"}")
                }
            true
        } catch (e: Throwable) {
            SyncDiagnostics.append(context, "native-email-auth-start-failed error=${e::class.java.simpleName}")
            Log.e("AUTO-SYNC", "native-email-auth-start-failed error=${e::class.java.simpleName}")
            false
        }
    }

    @JavascriptInterface
    fun setNativeDeviceReady(active: Boolean): Boolean {
        return try {
            context.startService(Intent(context, RealtimeSyncService::class.java).apply {
                action = RealtimeSyncService.ACTION_DEVICE_STATE
                putExtra(RealtimeSyncService.EXTRA_DEVICE_READY, active)
            })
            true
        } catch (_: Exception) { false }
    }

    private fun requestNativeFlushInternal(): Boolean {
        return try {
            DebtNotificationScheduler.onOperationSaved(context, currentUserId)
            RealtimeSyncService.start(context)
            context.startService(Intent(context, RealtimeSyncService::class.java).apply {
                action = RealtimeSyncService.ACTION_FLUSH
            })
            Log.i("AUTO-SYNC", "push-scheduled reason=native-mutation")
            true
        } catch (e: Throwable) {
            Log.e("AUTO-SYNC", "native-mutation-flush-failed error=${e::class.java.simpleName}")
            false
        }
    }

    @JavascriptInterface
    fun getSyncDiagnostics(): String {
        return try {
            SyncDiagnostics.read(context)
        } catch (_: Throwable) {
            "diagnostics-read-failed"
        }
    }

    @JavascriptInterface
    fun clearSyncDiagnostics(): Boolean {
        return try {
            SyncDiagnostics.clear(context)
            true
        } catch (_: Throwable) {
            false
        }
    }

    @JavascriptInterface
    fun flushNativeSync(): Boolean {
        return try {
            SyncDiagnostics.append(context, "manual-flush-request")
            // This method is a wake-up/diagnostic trigger, not an outbox
            // predicate. The previous hasPending/recentEvent gate made the
            // manual button return false whenever the event was already ACKed
            // or when the service had not yet loaded the current session.
            // RealtimeSyncService performs the authoritative pending query.
            val started = requestNativeFlushInternal()
            SyncDiagnostics.append(context, if (started) "manual-flush-started" else "manual-flush-start-failed")
            started
        } catch (e: Throwable) {
            SyncDiagnostics.append(context, "manual-flush-failed error=${e::class.java.simpleName}")
            Log.e("AUTO-SYNC", "native-flush-request-failed error=${e::class.java.simpleName}")
            false
        }
    }

    @JavascriptInterface
    fun enqueueNativeSyncTestEvent(): Boolean {
        return try {
            context.startService(Intent(context, RealtimeSyncService::class.java).apply { action = RealtimeSyncService.ACTION_TEST_EVENT })
            true
        } catch (_: Exception) { false }
    }

    /** Starts the single Native restore path; Firebase UID is checked again in Native. */
    @JavascriptInterface
    fun startRestore(): Boolean = try {
        val uid = FirebaseAuth.getInstance().currentUser?.uid ?: return false
        com.debts.android.sync.NativeSyncEngine(context).requestRestore(uid)
    } catch (_: Throwable) { false }

    /** Returns a compact status payload for existing WebView callers. */
    @JavascriptInterface
    fun getSyncStatus(): String = try {
        val uid = FirebaseAuth.getInstance().currentUser?.uid ?: return "{\"phase\":\"IDLE\"}"
        val s = com.debts.android.sync.SyncStateStore(context).read(uid)
        JSONObject().apply {
            put("uid", s.uid); put("phase", s.phase.name); put("pendingCount", s.pendingCount)
            put("loadedCount", s.loadedCount); put("lastError", s.lastError ?: JSONObject.NULL)
        }.toString()
    } catch (_: Throwable) { "{\"phase\":\"FAILED\",\"lastError\":\"status_unavailable\"}" }

    @JavascriptInterface
    fun retrySync(): Boolean = try { flushNativeSync() } catch (_: Throwable) { false }

    @JavascriptInterface
    fun isNativeSyncEnabled(): Boolean = com.debts.android.sync.NativeSyncSettings.isEnabled(context)

    private data class InvoicePdfStyle(
        val primaryColor: Int,
        val accentColor: Int,
        val showLogo: Boolean
    )

    private fun readInvoicePdfStyle(): InvoicePdfStyle {
        return try {
            val root = JSONObject(db.getSettingsBlob(currentUserId).orEmpty())
            val identity = root.optJSONObject("invoiceIdentity") ?: root.optJSONObject("invoice") ?: root
            val print = root.optJSONObject("printSettings") ?: JSONObject()
            fun color(value: String, fallback: Int): Int = try {
                android.graphics.Color.parseColor(value.ifBlank { return fallback })
            } catch (_: Throwable) { fallback }
            InvoicePdfStyle(
                primaryColor = color(identity.optString("primaryColor", "#0B2A5B"), Color.rgb(11, 42, 91)),
                accentColor = color(identity.optString("accentColor", "#8EF0B2"), Color.rgb(142, 240, 178)),
                showLogo = print.optBoolean("showLogo", true)
            )
        } catch (_: Throwable) {
            InvoicePdfStyle(Color.rgb(11, 42, 91), Color.rgb(142, 240, 178), true)
        }
    }

    private fun readInvoiceLogoBitmap(): android.graphics.Bitmap? {
        return try {
            val jsonText = db.getSettingsBlob(currentUserId).orEmpty()
            val json = JSONObject(jsonText)
            val identity = json.optJSONObject("invoiceIdentity") ?: json.optJSONObject("invoice") ?: json
            val value = sequenceOf(
                identity.optString("logo", ""),
                identity.optString("logoData", ""),
                json.optString("logo", ""),
                json.optString("logoData", "")
            ).firstOrNull { it.isNotBlank() }.orEmpty()
            if (value.isBlank()) return null
            val encoded = value.substringAfter("base64,", value)
            val bytes = Base64.decode(encoded, Base64.DEFAULT)
            BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
        } catch (_: Throwable) { null }
    }

    /** Prints the latest statement PDF produced by generateCustomerStatementPdf. */
    @JavascriptInterface
    fun printCustomerStatementPdf(filename: String): Boolean {
        val activity = context as? android.app.Activity ?: return false
        return try {
            val resolver = context.contentResolver
            val uri = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                val projection = arrayOf(android.provider.MediaStore.Downloads._ID)
                resolver.query(
                    android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI,
                    projection,
                    if (filename.isBlank()) "${android.provider.MediaStore.Downloads.MIME_TYPE}=? AND ${android.provider.MediaStore.Downloads.RELATIVE_PATH}=?" else "${android.provider.MediaStore.Downloads.DISPLAY_NAME}=? AND ${android.provider.MediaStore.Downloads.MIME_TYPE}=? AND ${android.provider.MediaStore.Downloads.RELATIVE_PATH}=?",
                    if (filename.isBlank()) arrayOf("application/pdf", "Download/NORYX/") else arrayOf(filename, "application/pdf", "Download/NORYX/"),
                    "${android.provider.MediaStore.Downloads.DATE_ADDED} DESC"
                )?.use { cursor ->
                    if (cursor.moveToFirst()) Uri.withAppendedPath(android.provider.MediaStore.Downloads.EXTERNAL_CONTENT_URI, cursor.getLong(0).toString()) else null
                }
            } else null
            if (uri == null) return false
            val bytes = resolver.openInputStream(uri)?.use { it.readBytes() } ?: return false
            activity.runOnUiThread {
                try {
                    val printManager = activity.getSystemService(Context.PRINT_SERVICE) as PrintManager
                    val jobName = "نوريكس-كشف-حساب"
                    val adapter = object : android.print.PrintDocumentAdapter() {
                        override fun onLayout(oldAttributes: PrintAttributes?, newAttributes: PrintAttributes?, cancellationSignal: android.os.CancellationSignal?, callback: LayoutResultCallback?, extras: android.os.Bundle?) {
                            if (cancellationSignal?.isCanceled == true) return
                            callback?.onLayoutFinished(android.print.PrintDocumentInfo.Builder(jobName).setContentType(android.print.PrintDocumentInfo.CONTENT_TYPE_DOCUMENT).setPageCount(android.print.PrintDocumentInfo.PAGE_COUNT_UNKNOWN).build(), true)
                        }
                        override fun onWrite(pages: Array<android.print.PageRange>?, destination: android.os.ParcelFileDescriptor?, cancellationSignal: android.os.CancellationSignal?, callback: WriteResultCallback?) {
                            try {
                                if (destination == null) throw IllegalStateException("print destination unavailable")
                                android.os.ParcelFileDescriptor.AutoCloseOutputStream(destination).use { it.write(bytes) }
                                callback?.onWriteFinished(arrayOf(android.print.PageRange.ALL_PAGES))
                            } catch (e: Throwable) { callback?.onWriteFailed(e.message) }
                        }
                    }
                    printManager.print(jobName, adapter, PrintAttributes.Builder().build())
                } catch (e: Throwable) { Toast.makeText(activity, "تعذر بدء الطباعة: ${e.message ?: "خدمة الطباعة غير متاحة"}", Toast.LENGTH_LONG).show() }
            }
            true
        } catch (_: Throwable) { false }
    }

    @JavascriptInterface
    fun getLocalPrinterSettings(): String = printerManager.getSettingsJson()

    @JavascriptInterface
    fun saveLocalPrinterSettings(json: String): Boolean = printerManager.saveSettingsJson(json)

    @JavascriptInterface
    fun getPrinterJobs(): String = printerManager.getJobsJson()

    @JavascriptInterface
    fun getUsbPrinters(): String = printerManager.usbDevicesJson()

    @JavascriptInterface
    fun discoverBluetoothPrinters(): Boolean = printerManager.discoverBluetoothPrinters()

    @JavascriptInterface
    fun discoverWifiPrinters(): Boolean = printerManager.discoverWifiPrinters()

    @JavascriptInterface
    fun testPrinterConnection(printerId: String): String = printerManager.testConnection(printerId)

    @JavascriptInterface
    fun submitPrinterRaster(dataUrl: String, documentName: String, printerId: String, copies: Int): String =
        printerManager.submitRaster(dataUrl, documentName, printerId, copies)

    @JavascriptInterface
    fun printHtmlDocument(html: String, documentName: String): String = printerManager.printHtmlDocument(html, documentName)

    @JavascriptInterface
    fun openBluetoothSettings(): Boolean = try {
        context.startActivity(Intent(android.provider.Settings.ACTION_BLUETOOTH_SETTINGS).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK))
        true
    } catch (_: Throwable) { false }


    /**
     * Imports a validated v3 snapshot in one SQLite transaction. The method
     * deliberately uses direct table inserts so a failure rolls back every
     * table written by this restore operation.
     */
    @JavascriptInterface
    fun restoreSnapshotAtomically(snapshotJson: String): Boolean {
        return try {
            val root = JSONObject(snapshotJson)
            val snapshotUid = root.optString("userId")
            if (snapshotUid.isNotBlank() && snapshotUid != currentUserId) return false
            if (root.optInt("version", 0) < 3) return false
            listOf("customers", "debts", "payments", "invoices", "paymentMethods", "financeEntries", "tradeRecords")
                .forEach { if (!root.has(it) || root.optJSONArray(it) == null) return false }
            if (!root.has("settings") || root.optJSONObject("settings") == null) return false
            val database = db.writableDatabase
            val customerIds = mutableMapOf<String, Long>()
            val debtIds = mutableMapOf<String, Long>()
            val paymentIds = mutableMapOf<String, Long>()
	            database.beginTransaction()
	            try {
	                // A full snapshot is a replacement, not an append operation.
	                // Delete only this user's restored tables, inside the same
	                // transaction, so a failed import restores the prior state.
	                // Pending events belong to the pre-restore local state. If they
	                // survive the replacement, the subsequent requestPush() can
	                // replay old CREATE operations and duplicate restored rows.
	                // Acked history is retained; only unsent/in-flight mutations
	                // are discarded because the snapshot is now authoritative.
	                database.delete(
	                    "sync_outbox",
	                    "uid=? AND state IN ('pending','sending')",
	                    arrayOf(currentUserId)
	                )
	                listOf(
	                    "trade_records", "finance_income", "payments", "debts",
                    "invoices", "payment_methods", "settings", "customers"
                ).forEach { table ->
                    database.delete(table, "userId=?", arrayOf(currentUserId))
                }
                val customers = root.optJSONArray("customers") ?: JSONArray()
                for (i in 0 until customers.length()) {
                    val row = customers.optJSONObject(i) ?: continue
                    val id = insertRestoreRow(database, "customers", row, currentUserId, emptyMap())
                    if (id <= 0) error("customer insert failed")
                    row.opt("id").takeIf { it != JSONObject.NULL }?.toString()?.let { customerIds[it] = id }
                }
                val debts = root.optJSONArray("debts") ?: JSONArray()
                val payments = root.optJSONArray("payments") ?: JSONArray()
                // `txns` is a legacy/unknown collection and is deliberately not
                // treated as an alias for debts or payments: their schemas and
                // relationships are not proven to be interchangeable.
                for (i in 0 until debts.length()) {
                    val row = debts.optJSONObject(i) ?: error("invalid debt row")
                    val oldCustomer = row.opt("customerId").toString()
                    val newCustomer = customerIds[oldCustomer] ?: error("missing customer relation for debt")
                    val id = insertRestoreRow(database, "debts", row, currentUserId, mapOf("customerId" to newCustomer))
                    if (id <= 0) error("debt insert failed")
                    row.opt("id").takeIf { it != JSONObject.NULL }?.toString()?.let { debtIds[it] = id }
                }
                for (i in 0 until payments.length()) {
                    val row = payments.optJSONObject(i) ?: error("invalid payment row")
                    val oldCustomer = row.opt("customerId").toString()
                    val newCustomer = customerIds[oldCustomer] ?: error("missing customer relation for payment")
                    val id = insertRestoreRow(database, "payments", row, currentUserId, mapOf("customerId" to newCustomer))
                    if (id <= 0) error("payment insert failed")
                    row.opt("id").takeIf { it != JSONObject.NULL }?.toString()?.let { paymentIds[it] = id }
                }
                val invoices = root.optJSONArray("invoices") ?: JSONArray()
                for (i in 0 until invoices.length()) {
                    val row = invoices.optJSONObject(i) ?: continue
                    val oldCustomer = row.opt("customerId").toString()
                    val newCustomer = customerIds[oldCustomer] ?: error("missing customer relation for invoice")
                    val overrides = mutableMapOf<String, Any?>("customerId" to newCustomer)
                    insertRestoreRow(database, "invoices", row, currentUserId, overrides)
                }
                val finance = root.optJSONArray("financeEntries") ?: JSONArray()
                for (i in 0 until finance.length()) {
                    val row = finance.optJSONObject(i) ?: continue
                    val overrides = mutableMapOf<String, Any?>()
                    if (row.has("customerId") && row.opt("customerId") != JSONObject.NULL) {
                        val newCustomer = customerIds[row.opt("customerId").toString()]
                            ?: error("missing customer relation for finance entry")
                        overrides["customerId"] = newCustomer
                    }
                    insertRestoreRow(database, "finance_income", row, currentUserId, overrides)
                }
                val methods = root.optJSONArray("paymentMethods") ?: JSONArray()
                for (i in 0 until methods.length()) {
                    val row = methods.optJSONObject(i) ?: continue
                    val overrides = mutableMapOf<String, Any?>("detailsJson" to row.optJSONArray("details")?.toString())
                    insertRestoreRow(database, "payment_methods", row, currentUserId, overrides)
                }
                val settings = root.optJSONObject("settings")
                if (settings != null && settings.length() > 0) insertRestoreRow(database, "settings", settings, currentUserId, emptyMap())
                val trades = root.optJSONArray("tradeRecords") ?: JSONArray()
                for (i in 0 until trades.length()) {
                    val row = trades.optJSONObject(i) ?: continue
                    insertRestoreRow(database, "trade_records", row, currentUserId, emptyMap())
                }
                database.setTransactionSuccessful()
            } finally {
                database.endTransaction()
            }
            true
        } catch (t: Throwable) {
            Log.e("RESTORE", "atomic-restore-failed", t)
            false
        }
    }

    @JavascriptInterface
    fun beginSnapshotRestore(): Boolean = synchronized(restoreChunkLock) {
        restoreChunkBuffer.setLength(0)
        true
    }

    @JavascriptInterface
    fun appendSnapshotRestoreChunk(chunk: String): Boolean = synchronized(restoreChunkLock) {
        if (chunk.isEmpty() || restoreChunkBuffer.length + chunk.length > maxRestoreBytes) return false
        restoreChunkBuffer.append(chunk)
        true
    }

    @JavascriptInterface
    fun finishSnapshotRestore(): Boolean {
        val payload = synchronized(restoreChunkLock) {
            restoreChunkBuffer.toString().also { restoreChunkBuffer.setLength(0) }
        }
        return payload.isNotBlank() && restoreSnapshotAtomically(payload)
    }

    @JavascriptInterface
    fun buildFullRestoreSnapshot(): String {
        return try {
            val uid = NativeAuthSession(context).currentUserId()
            if (uid.isBlank() || uid != currentUserId) return ""
            AutoBackupManager.buildSnapshot(DatabaseHelper(context), uid).toString()
        } catch (t: Throwable) {
            Log.e("BACKUP", "full-restore-snapshot-failed", t)
            ""
        }
    }

    @JavascriptInterface
    fun saveFullRestoreSnapshot(filename: String): String {
        return try {
            val uid = NativeAuthSession(context).currentUserId()
            if (uid.isBlank() || uid != currentUserId) {
                return JSONObject().put("success", false).put("reason", "AUTH_REQUIRED").toString()
            }
            val bytes = AutoBackupManager.buildSnapshot(DatabaseHelper(context), uid)
                .toString().toByteArray(Charsets.UTF_8)
            val dataUrl = "data:application/json;base64," + Base64.encodeToString(bytes, Base64.NO_WRAP)
            saveFile(dataUrl, filename, "application/json")
        } catch (t: Throwable) {
            Log.e("BACKUP", "full-restore-save-failed", t)
            JSONObject().put("success", false).put("reason", "SAVE_FAILED").toString()
        }
    }

    private fun insertRestoreRow(
        database: SQLiteDatabase,
        table: String,
        row: JSONObject,
        uid: String,
        overrides: Map<String, Any?>
    ): Long {
        val columns = database.rawQuery("PRAGMA table_info($table)", null).use { cursor ->
            val index = cursor.getColumnIndexOrThrow("name")
            buildSet { while (cursor.moveToNext()) add(cursor.getString(index)) }
        }
        val values = ContentValues()
        for (name in columns) {
            if (name == "id" || name == "userId" || !row.has(name)) continue
            val value = if (overrides.containsKey(name)) overrides[name] else row.opt(name)
            if (value == null || value == JSONObject.NULL) values.putNull(name)
            else if (value is JSONObject && value.optString("__type") == "blob") {
                values.put(name, Base64.decode(value.optString("data"), Base64.DEFAULT))
            } else when (value) {
                is Boolean -> values.put(name, if (value) 1 else 0)
                is Int -> values.put(name, value)
                is Long -> values.put(name, value)
                is Double -> values.put(name, value)
                is Number -> values.put(name, value.toDouble())
                else -> values.put(name, value.toString())
            }
        }
        values.put("userId", uid)
        return database.insertOrThrow(table, null, values)
    }

    fun onRequestPermissionsResult(requestCode: Int, grantResults: IntArray) {
        printerManager.onRequestPermissionsResult(requestCode, grantResults)
    }

    @JavascriptInterface
    fun printPage() {
        val id = printerManager.printCurrentPage()
        if (id.isBlank()) Toast.makeText(context, "تعذر بدء الطباعة النظامية", Toast.LENGTH_SHORT).show()
    }

}
