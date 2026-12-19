package com.debts.android

import android.os.Handler
import android.os.Looper
import android.util.Log
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.Response
import okhttp3.WebSocket
import okhttp3.WebSocketListener
import org.json.JSONObject
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Realtime is only a wake-up transport. Laravel's cursor-based pull remains
 * authoritative, so a dropped WebSocket frame cannot lose application data.
 */
class LaravelRealtimeClient(
    private val api: LaravelSyncApi,
    private val onSyncAvailable: (String, Long) -> Unit,
) {
    private val tag = "DEBTIX-REALTIME"
    private val http = OkHttpClient.Builder()
        .pingInterval(20, TimeUnit.SECONDS)
        .retryOnConnectionFailure(true)
        .build()
    private val main = Handler(Looper.getMainLooper())
    private val stopped = AtomicBoolean(true)
    private var socket: WebSocket? = null
    private var uid: String? = null
    private var socketId: String? = null
    private var reconnectAttempt = 0

    fun start(userId: String) {
        stop()
        uid = userId
        stopped.set(false)
        reconnectAttempt = 0
        connect()
    }

    fun stop() {
        stopped.set(true)
        socket?.close(1000, "session stopped")
        socket = null
        socketId = null
        uid = null
        main.removeCallbacksAndMessages(null)
    }

    private fun connect() {
        val currentUid = uid ?: return
        if (stopped.get()) return
        val request = Request.Builder()
            .url("$WS_URL/app/$APP_KEY?protocol=7&client=android&version=1.0&flash=false")
            .build()
        socket = http.newWebSocket(request, listener(currentUid))
        Log.i(tag, "connecting uid=${currentUid.take(8)}")
    }

    private fun listener(currentUid: String) = object : WebSocketListener() {
        override fun onOpen(webSocket: WebSocket, response: Response) {
            Log.i(tag, "socket-open uid=${currentUid.take(8)}")
        }

        override fun onMessage(webSocket: WebSocket, text: String) {
            runCatching { JSONObject(text) }.onSuccess { message ->
                when (message.optString("event")) {
                    "pusher:connection_established" -> {
                        val data = runCatching { JSONObject(message.optString("data")) }.getOrNull()
                        socketId = data?.optString("socket_id")
                        subscribe(webSocket, currentUid, socketId.orEmpty())
                    }
                    "pusher:ping" -> webSocket.send(JSONObject().put("event", "pusher:pong").toString())
                    "sync.available", "App\\Events\\SyncAvailable" -> {
                        val data = parseData(message)
                        if (data.optString("uid") == currentUid) {
                            onSyncAvailable(currentUid, data.optLong("cursor", 0L))
                        }
                    }
                    "pusher:error" -> {
                        Log.w(tag, "socket-error data=${message.optString("data")}")
                        scheduleReconnect()
                    }
                }
            }.onFailure { Log.w(tag, "invalid-socket-message") }
        }

        override fun onClosing(webSocket: WebSocket, code: Int, reason: String) {
            webSocket.close(code, reason)
        }

        override fun onClosed(webSocket: WebSocket, code: Int, reason: String) {
            if (!stopped.get()) scheduleReconnect()
        }

        override fun onFailure(webSocket: WebSocket, t: Throwable, response: Response?) {
            Log.w(tag, "socket-failed error=${t::class.java.simpleName}")
            if (!stopped.get()) scheduleReconnect()
        }
    }

    private fun subscribe(webSocket: WebSocket, currentUid: String, currentSocketId: String) {
        if (currentSocketId.isBlank()) return
        try {
            val channel = "private-sync.$currentUid"
            val auth = api.authorizeBroadcast(currentUid, currentSocketId, channel)
            webSocket.send(JSONObject()
                .put("event", "pusher:subscribe")
                .put("data", JSONObject()
                    .put("auth", auth.optString("auth"))
                    .put("channel", channel))
                .toString())
            Log.i(tag, "subscribe-requested uid=${currentUid.take(8)}")
        } catch (t: Throwable) {
            Log.w(tag, "subscribe-failed error=${t::class.java.simpleName}")
            scheduleReconnect()
        }
    }

    private fun parseData(message: JSONObject): JSONObject {
        val raw = message.opt("data")
        return when (raw) {
            is JSONObject -> raw
            is String -> runCatching { JSONObject(raw) }.getOrElse { JSONObject() }
            else -> JSONObject()
        }
    }

    private fun scheduleReconnect() {
        if (stopped.get()) return
        val delay = (1000L shl reconnectAttempt.coerceAtMost(5)).coerceAtMost(30_000L)
        reconnectAttempt++
        main.removeCallbacksAndMessages(null)
        main.postDelayed({ if (!stopped.get()) connect() }, delay)
    }

    companion object {
        // Public Reverb app key; the secret is never shipped in the APK.
        private const val APP_KEY = "debtix-QKneggFNhxhXNfqsWfjPa"
        private const val WS_URL = "wss://debts.mtaltawaf.com"
    }
}
