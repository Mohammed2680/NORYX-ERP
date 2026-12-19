package com.debts.android

import android.content.Context
import com.google.android.gms.tasks.Tasks
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.messaging.FirebaseMessaging
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.TimeUnit

/**
 * Transport for the Native sync engine. Firebase remains the authentication
 * authority; this class exchanges the Firebase ID token for a short-lived
 * Laravel Sanctum session and never sends a Firebase Admin credential.
 */
class LaravelSyncApi(context: Context) {
    private val appContext = context.applicationContext
    private val auth = FirebaseAuth.getInstance()
    private val prefs = appContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun push(event: SyncEvent, uid: String): PushResult {
        val body = JSONObject().put("events", JSONArray().put(event.toApiJson())).toString()
        val response = request("POST", "/sync/push", uid, body)
        return PushResult(
            accepted = response.optInt("accepted", 0),
            duplicates = response.optInt("duplicates", 0)
        )
    }

    /**
     * Sends several outbox events in one request. The server validates the
     * whole array in one transaction, so callers fall back to single pushes
     * when a batch is rejected with 413/422 to isolate the bad event.
     */
    fun pushBatch(events: List<SyncEvent>, uid: String): PushResult {
        if (events.isEmpty()) return PushResult(0, 0)
        val array = JSONArray(); events.forEach { array.put(it.toApiJson()) }
        val body = JSONObject().put("events", array).toString()
        val response = request("POST", "/sync/push", uid, body)
        return PushResult(
            accepted = response.optInt("accepted", 0),
            duplicates = response.optInt("duplicates", 0)
        )
    }
    fun pull(uid: String, since: Long, limit: Int = 200): PullResult {
        val response = request("GET", "/sync/pull?since=$since&limit=$limit", uid, null)
        val eventsJson = response.optJSONArray("events") ?: JSONArray()
        val events = ArrayList<SyncEvent>(eventsJson.length())
        for (i in 0 until eventsJson.length()) {
            SyncEvent.fromApiJson(eventsJson.optJSONObject(i))?.let { event ->
                if (event.uid == uid) events += event
            }
        }
        return PullResult(
            events = events,
            nextSince = response.optLong("nextSince", since),
            hasMore = response.optBoolean("hasMore", false)
        )
    }

    fun listDevices(uid: String): JSONArray = request("GET", "/devices", uid, null)
        .optJSONArray("devices") ?: JSONArray()

    fun updateDeviceStatus(uid: String, deviceId: String, status: String): JSONObject =
        request("PATCH", "/devices/${java.net.URLEncoder.encode(deviceId, "UTF-8")}", uid,
            JSONObject().put("status", status).toString())
            .optJSONObject("device") ?: JSONObject()

    /**
     * Registers the current Android installation with the real FCM token.
     * A device is not sent to Laravel when Firebase has not produced a token;
     * this prevents an apparently registered device that cannot receive FCM.
     */
    fun registerDevice(uid: String) {
        val fcmToken = runCatching {
            Tasks.await(FirebaseMessaging.getInstance().token, 30, TimeUnit.SECONDS)
                .orEmpty()
        }.getOrNull().orEmpty()

        if (fcmToken.isBlank()) {
            SyncDiagnostics.append(appContext, "fcm-device-registration-skipped reason=token-unavailable uid=${uid.take(8)}")
            return
        }

        request("POST", "/devices", uid, JSONObject()
            .put("deviceId", DeviceIdentity.resolve(appContext))
            .put("deviceName", android.os.Build.MODEL ?: "جهاز أندرويد")
            .put("platform", "android")
            .put("appVersion", runCatching {
                appContext.packageManager.getPackageInfo(appContext.packageName, 0).versionName
            }.getOrNull() ?: "1.3.4")
            .put("fcmToken", fcmToken)
            .toString())
    }

    /** Reports a unique developer-notification interaction to the Laravel API. */
    fun reportDeveloperNotificationEvent(uid: String, notificationId: Long, event: String) {
        if (uid.isBlank() || notificationId <= 0L || event !in setOf("viewed", "clicked")) return
        Thread {
            try {
                request("POST", "/developer-notification-events", uid, JSONObject()
                    .put("notification_id", notificationId)
                    .put("event", event)
                    .put("device_id", DeviceIdentity.resolve(appContext))
                    .toString())
            } catch (error: Throwable) {
                SyncDiagnostics.append(appContext, "notification-event-failed event=$event id=$notificationId reason=${error.javaClass.simpleName}")
            }
        }.start()
    }

    /** Permanently deletes the authenticated Laravel account and cloud data. */
    fun deleteAccount(uid: String): JSONObject = request("DELETE", "/account", uid, null)

    fun clearCachedSession() {
        prefs.edit()
            .remove(KEY_TOKEN)
            .remove(KEY_UID)
            .remove(KEY_WEB_ID_TOKEN)
            .remove(KEY_WEB_UID)
            .apply()
    }

    fun accessToken(uid: String): String = synchronized(prefs) {
        prefs.getString(KEY_TOKEN, null)
            ?.takeIf { prefs.getString(KEY_UID, null) == uid }
            ?: authenticate(uid)
    }

    fun authorizeBroadcast(uid: String, socketId: String, channelName: String): JSONObject {
        val body = JSONObject()
            .put("socket_id", socketId)
            .put("channel_name", channelName)
            .toString()
        return try {
            execute("POST", "/broadcasting/auth", uid, body, accessToken(uid))
        } catch (e: HttpFailure) {
            if (e.code != 401) throw e
            prefs.edit().remove(KEY_TOKEN).remove(KEY_UID).apply()
            execute("POST", "/broadcasting/auth", uid, body, authenticate(uid))
        }
    }

    private fun request(method: String, path: String, uid: String, body: String?): JSONObject {
        val cached = prefs.getString(KEY_TOKEN, null)
            ?.takeIf { prefs.getString(KEY_UID, null) == uid }
        return try {
            execute(method, path, uid, body, cached ?: authenticate(uid))
        } catch (e: HttpFailure) {
            if (e.code != 401) throw e
            prefs.edit().remove(KEY_TOKEN).remove(KEY_UID).apply()
            execute(method, path, uid, body, authenticate(uid))
        }
    }

    private fun authenticate(uid: String): String {
        val webToken = prefs.getString(KEY_WEB_ID_TOKEN, null)
            ?.takeIf { prefs.getString(KEY_WEB_UID, null) == uid }
        val idToken = webToken ?: run {
            val user = auth.currentUser ?: throw SyncApiException("Firebase user is not signed in")
            if (user.uid != uid) throw SyncApiException("Firebase UID mismatch")
            Tasks.await(user.getIdToken(false), 30, TimeUnit.SECONDS).token
                ?: throw SyncApiException("Firebase ID token is unavailable")
        }
        val response = execute("POST", "/auth/firebase", uid,
            JSONObject()
                .put("idToken", idToken)
                .put("deviceId", DeviceIdentity.resolve(appContext))
                .toString(), null)
        val token = response.optString("token").takeIf { it.isNotBlank() }
            ?: throw SyncApiException("Laravel token is missing")
        prefs.edit().putString(KEY_TOKEN, token).putString(KEY_UID, uid).apply()
        return token
    }

    private fun execute(method: String, path: String, uid: String, body: String?, token: String?): JSONObject {
            val connection = (URL(BASE_URL + path).openConnection() as HttpURLConnection).apply {
            requestMethod = method
            connectTimeout = CONNECT_TIMEOUT_MS
            readTimeout = READ_TIMEOUT_MS
            useCaches = false
            doInput = true
            setRequestProperty("Accept", "application/json")
            setRequestProperty("X-Debtix-UID", uid)
            if (!token.isNullOrBlank()) setRequestProperty("Authorization", "Bearer $token")
            if (body != null) {
                doOutput = true
                setRequestProperty("Content-Type", "application/json; charset=utf-8")
            }
        }
        try {
            if (body != null) connection.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
            val code = connection.responseCode
            val stream = if (code in 200..299) connection.inputStream else connection.errorStream
            val text = stream?.use { input ->
                BufferedReader(InputStreamReader(input, Charsets.UTF_8)).use { it.readText() }
            }.orEmpty()
            if (code !in 200..299) {
                val retryAfterSec = connection.getHeaderField("Retry-After")?.trim()?.toLongOrNull() ?: 0L
                throw HttpFailure(code, text.take(300), retryAfterSec * 1000L)
            }
            return if (text.isBlank()) JSONObject() else JSONObject(text)
        } finally {
            connection.disconnect()
        }
    }

    data class PushResult(val accepted: Int, val duplicates: Int)
    data class PullResult(val events: List<SyncEvent>, val nextSince: Long, val hasMore: Boolean)
    class SyncApiException(message: String) : Exception(message)
    /** HTTP status failure; exposed so the sync engine can tell permanent from temporary errors. */
    class HttpFailure(val code: Int, message: String, val retryAfterMs: Long = 0L) : Exception("HTTP $code ${message}")

    companion object {
        // XOR obfuscation only: this hides the REST URL literal from casual string scans;
        // it is not a security boundary and must never be used for credentials.
        private const val API_URL_XOR_KEY = 0x5A
        private val API_URL_XOR = intArrayOf(
            50, 46, 46, 42, 41, 96, 117, 117, 62, 63, 56, 46, 41, 116, 55, 46,
            59, 54, 46, 59, 45, 59, 60, 116, 57, 53, 55, 117, 59, 42, 51
        )
        private val BASE_URL: String by lazy(LazyThreadSafetyMode.PUBLICATION) {
            buildString(API_URL_XOR.size) {
                API_URL_XOR.forEach { encoded -> append((encoded xor API_URL_XOR_KEY).toChar()) }
            }
        }
        private const val PREFS = "debtix_laravel_sync"
        private const val KEY_TOKEN = "sanctum_token"
        private const val KEY_UID = "sanctum_uid"
        private const val KEY_WEB_ID_TOKEN = "web_firebase_id_token"
        private const val KEY_WEB_UID = "web_firebase_uid"
        private const val CONNECT_TIMEOUT_MS = 15_000
        private const val READ_TIMEOUT_MS = 60_000

        fun storeWebIdToken(context: Context, uid: String, idToken: String) {
            if (uid.isBlank() || idToken.isBlank()) return
            context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .edit()
                .putString(KEY_WEB_ID_TOKEN, idToken)
                .putString(KEY_WEB_UID, uid)
                .apply()
        }
    }
}
