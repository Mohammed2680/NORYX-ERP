package com.debts.android

import android.app.Service
import android.content.Context
import android.content.Intent
import android.net.ConnectivityManager
import android.net.Network
import android.os.IBinder
import android.os.Handler
import android.os.Looper
import android.util.Log
import com.google.firebase.FirebaseApp
import com.google.firebase.auth.FirebaseAuth
import java.util.UUID
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import java.util.concurrent.RejectedExecutionException
import java.util.concurrent.atomic.AtomicBoolean

/** Konnash-inspired orchestration only; no Konnash backend or credentials. */
class RealtimeSyncService : Service() {
    private val tag = "AUTO-SYNC"
    private lateinit var db: DatabaseHelper
    private lateinit var outbox: SyncOutboxRepository
    private lateinit var applier: SyncRemoteApplier
    private val auth by lazy { FirebaseAuth.getInstance() }
    private val laravelApi by lazy { LaravelSyncApi(this) }
    private var realtimeClient: LaravelRealtimeClient? = null
    private val executor: ExecutorService = Executors.newSingleThreadExecutor()
    private val executorLock = Any()
    private val serviceDestroyed = AtomicBoolean(false)
    private val coordinator = RealtimeSyncCoordinator()
    private val flushRunning = AtomicBoolean(false)
    private val uiNotifyPending = AtomicBoolean(false)
    private val uiHandler = Handler(Looper.getMainLooper())
    private val sessionPrefs by lazy { getSharedPreferences("debtix_session", MODE_PRIVATE) }
    private var authListener: FirebaseAuth.AuthStateListener? = null
    private val pollRunning = AtomicBoolean(false)
    private val pollHandler = Handler(Looper.getMainLooper())
    private var pollingUid: String? = null
    private val pollRunnable = object : Runnable {
        override fun run() {
            val uid = pollingUid ?: return
            runRemotePoll(uid, initial = false)
        }
    }
    private var networkCallback: ConnectivityManager.NetworkCallback? = null
    private var activeUid: String? = null
    private var online = false
    private var firebaseReady = false
    private var nativeInitialized = false
    private var runtimeHooksInstalled = false
    private val deviceId: String by lazy {
        getSharedPreferences("debtix_session", MODE_PRIVATE).let { p ->
            p.getString("device_id", null) ?: UUID.randomUUID().toString().also { p.edit().putString("device_id", it).apply() }
        }
    }

    override fun onCreate() {
        super.onCreate()
        try {
            db = DatabaseHelper(this)
            db.ensureNewSyncSchema()
            outbox = SyncOutboxRepository(db)
            applier = SyncRemoteApplier(db, outbox, this)
            nativeInitialized = true
        } catch (t: Throwable) {
            Log.e(tag, "native-storage-init-failed error=${t::class.java.simpleName}")
            return
        }
        ensureRuntimeReady()
        Log.i(tag, "service-created deviceId=${deviceId.take(8)} state=${coordinator.debugState()}")
    }

    /**
     * FirebaseApp may be initialized after the service is first started by
     * MainActivity/Device Gate. Retry the complete runtime setup on every
     * subsequent start instead of leaving the service permanently idle.
     */
    private fun ensureRuntimeReady(): Boolean {
        if (!nativeInitialized) return false
        if (!firebaseReady) {
            firebaseReady = try {
                FirebaseApp.initializeApp(this) != null || FirebaseApp.getApps(this).isNotEmpty()
            } catch (t: Throwable) { false }
            if (!firebaseReady) {
                Log.e(tag, "firebase-native-not-ready; waiting-for-next-start")
                return false
            }
            val projectId = try { FirebaseApp.getInstance().options.projectId ?: "unknown" } catch (_: Throwable) { "unknown" }
            Log.i(tag, "firebase-native-ready project=$projectId")
        }
        if (runtimeHooksInstalled) return true

        // A fresh install has no device-gate value yet. It must be allowed to
        // restore immediately; an explicit false written by device management
        // still blocks the session.
        val persistedDeviceReady = getSharedPreferences("debtix_session", MODE_PRIVATE)
            .getBoolean("device_ready", true)
        coordinator.setDeviceReady(persistedDeviceReady)
        Log.i(tag, "device-gate-restored ready=$persistedDeviceReady")

        try {
            registerNetworkCallback()
            val cm = getSystemService(ConnectivityManager::class.java)
            val current = cm.activeNetwork
            val caps = current?.let { cm.getNetworkCapabilities(it) }
            online = caps?.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_INTERNET) == true
            coordinator.setNetworkReady(online)
            Log.i(tag, "network-initial online=$online")
        } catch (e: Throwable) {
            Log.w(tag, "network-initial-failed error=${e::class.java.simpleName}")
        }
        authListener = FirebaseAuth.AuthStateListener { firebaseAuth ->
            val resolvedUid = firebaseAuth.currentUser?.uid
            if (resolvedUid.isNullOrBlank()) {
                Log.i(tag, "auth-pending")
                coordinator.setAuth(null)
                switchSession(null)
                return@AuthStateListener
            }
            Log.i(tag, "auth-ready uid=${resolvedUid.take(8)}")
            coordinator.setAuth(resolvedUid)
            switchSession(resolvedUid)
        }.also { auth.addAuthStateListener(it) }
        runtimeHooksInstalled = true
        return true
    }

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (!nativeInitialized) {
            SyncDiagnostics.append(this, "worker-blocked native-initialized=false")
            return START_STICKY
        }
        if (!com.debts.android.sync.NativeSyncSettings.isEnabled(this)) {
            stopPolling()
            activeUid = null
            return START_NOT_STICKY
        }

        // Persist the gate before attempting Firebase initialization. The
        // service can receive ACTION_DEVICE_STATE during the short window in
        // which FirebaseApp is not ready; losing this flag would permanently
        // block the listener until a later page reload.
        if (intent?.action == ACTION_DEVICE_STATE) {
            val ready = intent.getBooleanExtra(EXTRA_DEVICE_READY, false)
            getSharedPreferences("debtix_session", MODE_PRIVATE)
                .edit().putBoolean("device_ready", ready).apply()
            coordinator.setDeviceReady(ready)
            SyncDiagnostics.append(this, "device-gate ready=$ready")
            Log.i(tag, "device-gate ready=$ready")
        }

        if (!ensureRuntimeReady()) {
            SyncDiagnostics.append(this, "worker-blocked runtime-not-ready")
            return START_STICKY
        }
        SyncDiagnostics.append(this, "worker-loop action=${intent?.action ?: "START"} state=${coordinator.debugState()} auth=${auth.currentUser?.uid?.take(8) ?: "none"}")
        Log.i(tag, "worker-loop action=${intent?.action ?: "START"} state=${coordinator.debugState()} nativeAuthUid=${auth.currentUser?.uid?.take(8) ?: "none"}")

        // Keep the coordinator aligned with persisted state on every start.
        coordinator.setDeviceReady(
            getSharedPreferences("debtix_session", MODE_PRIVATE)
                .getBoolean("device_ready", true)
        )
        when (intent?.action) {
            ACTION_DEVICE_STATE -> refreshSession()
            ACTION_RESTORE -> refreshSession()
            ACTION_FLUSH -> scheduleFlush("explicit-native-trigger")
            ACTION_TEST_EVENT -> enqueueSafeTestEvent()
        }
        if (firebaseReady) refreshSession()
        return START_STICKY
    }

    private fun refreshSession() {
        if (!firebaseReady) return
        switchSession(auth.currentUser?.uid)
    }

    private fun isDeviceReady(): Boolean = getSharedPreferences("debtix_session", MODE_PRIVATE).getBoolean("device_ready", true)

    private fun switchSession(uid: String?) {
        stopPolling()
        stopRealtime()
        activeUid = null
        setRestorationState("idle")
        coordinator.markStopped()
        if (uid.isNullOrBlank() || !coordinator.canRun()) {
            SyncDiagnostics.append(this, "listener-blocked state=${coordinator.debugState()} device=${isDeviceReady()}")
            Log.i(tag, "listener-blocked state=${coordinator.debugState()} devicePref=${isDeviceReady()}")
            return
        }
        if (!coordinator.shouldStart()) {
            Log.i(tag, "listener-already-started state=${coordinator.debugState()}")
            return
        }
        activeUid = uid
        sessionPrefs.edit().putString("sync_uid", uid).apply()
        SyncDiagnostics.append(this, "session-ready uid=${uid.take(8)} transport=laravel")
        Log.i(tag, "session-ready uid=${uid.take(8)} transport=laravel")
        startPolling(uid)
        realtimeClient = LaravelRealtimeClient(laravelApi) { eventUid, cursor ->
            if (eventUid == activeUid && online && coordinator.canRun()) {
                SyncDiagnostics.append(this, "realtime-wakeup uid=${eventUid.take(8)} cursor=$cursor")
                pollHandler.post { runRemotePoll(eventUid, initial = false) }
            }
        }.also { it.start(uid) }
        scheduleFlush("session-start")
    }

    private fun stopRealtime() {
        realtimeClient?.stop()
        realtimeClient = null
    }

    private fun startPolling(uid: String) {
        pollingUid = uid
        pollHandler.removeCallbacks(pollRunnable)
        runRemotePoll(uid, initial = true)
    }

    private fun stopPolling() {
        pollingUid = null
        pollHandler.removeCallbacks(pollRunnable)
    }

    private fun scheduleNextPoll(uid: String) {
        if (serviceDestroyed.get() || pollingUid != uid || activeUid != uid) return
        pollHandler.removeCallbacks(pollRunnable)
        pollHandler.postDelayed(pollRunnable, POLL_INTERVAL_MS)
    }

    private fun runRemotePoll(uid: String, initial: Boolean) {
        if (serviceDestroyed.get() || activeUid != uid || !online || !coordinator.canRun()) return
        if (!pollRunning.compareAndSet(false, true)) return
        if (!executeOnExecutor {
            try {
                runCatching { laravelApi.registerDevice(uid) }
                var cursor = sessionPrefs.getLong("laravel_sync_cursor_$uid", 0L)
                // Each page is applied and its cursor persisted before the next
                // page is requested. A failure or process death therefore never
                // re-downloads already applied pages, and memory stays bounded.
                // The initial restore keeps paging until the server reports no
                // more events, so the UI is told "complete" only when it is.
                var page = 0
                var totalEvents = 0
                var totalChanged = 0
                var restorationRequired = false
                val pageLimit = if (initial) MAX_INITIAL_PULL_PAGES else MAX_PULL_PAGES
                var more: Boolean
                do {
                    val result = laravelApi.pull(uid, cursor, PULL_PAGE_SIZE)
                    val pageEvents = result.events
                    if (page == 0 && initial) {
                        val businessEvents = pageEvents.filter {
                            isRestorableBusinessEntity(it.entityType) && it.operation != "DELETE"
                        }
                        restorationRequired = businessEvents.isNotEmpty() && applier.needsInitialRestore(businessEvents)
                        if (restorationRequired) {
                            setRestorationState("restoring")
                            notifyUi(restorationStarted = true, restoreProgress = 25)
                        }
                    }
                    if (pageEvents.isNotEmpty()) {
                        val notificationEvents = pageEvents.filter { it.entityType == "notification" }
                        if (notificationEvents.isNotEmpty()) {
                            NotificationBadgeStore.mergeCloudEvents(this, notificationEvents)
                        }
                        val notificationIds = notificationEvents.mapTo(HashSet(notificationEvents.size)) { it.eventId }
                        totalChanged += applier.applyBatch(pageEvents.filterNot { notificationIds.contains(it.eventId) })
                        totalEvents += pageEvents.size
                    }
                    val advanced = result.nextSince > cursor
                    cursor = maxOf(cursor, result.nextSince)
                    sessionPrefs.edit().putLong("laravel_sync_cursor_$uid", cursor).apply()
                    more = result.hasMore && advanced
                    page++
                    if (restorationRequired && more) {
                        setRestorationState("restoring")
                        notifyUi(restoreProgress = (25 + page * 5).coerceAtMost(90))
                    }
                } while (more && page < pageLimit && activeUid == uid && !serviceDestroyed.get())
                if (totalEvents > 0) {
                    SyncDiagnostics.append(this, "laravel-pull events=$totalEvents pages=$page changed=$totalChanged cursor=$cursor more=$more")
                    if (totalChanged > 0) notifyUi()
                }
                if (initial && !more) {
                    if (restorationRequired) setRestorationState("idle")
                    notifyUi(initialComplete = true, restorationComplete = restorationRequired, restoreProgress = 100)
                } else if (initial && more) {
                    // The page limit is a safety bound, not completion. Keep the
                    // restore state active and let the next pull resume from the
                    // persisted cursor without claiming 100%.
                    if (restorationRequired) setRestorationState("restoring")
                    notifyUi(initialComplete = false, restoreProgress = (25 + page * 5).coerceAtMost(90))
                }
                if (more) pollHandler.post { if (pollingUid == uid) runRemotePoll(uid, initial = false) }
            } catch (t: Throwable) {
                SyncDiagnostics.append(this, "laravel-pull-failed error=${t::class.java.simpleName}")
                Log.w(tag, "laravel-pull-failed", t)
                if (initial) {
                    setRestorationState("idle")
                    notifyUi(restorationFailed = true)
                }
            } finally {
                pollRunning.set(false)
                scheduleNextPoll(uid)
                // Retry backed-off uploads from the poll cadence as well.
                if (outbox.nextPending(uid, System.currentTimeMillis()) != null) scheduleFlush("poll-retry")
            }
        }) {
            pollRunning.set(false)
        }
    }

    private fun registerNetworkCallback() {
        if (android.os.Build.VERSION.SDK_INT < android.os.Build.VERSION_CODES.N) {
            // registerDefaultNetworkCallback was introduced in API 24.
            // The initial active-network check remains the compatibility path.
            return
        }
        val cm = getSystemService(ConnectivityManager::class.java)
        networkCallback = object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) {
                online = true
                coordinator.setNetworkReady(true)
                Log.i(tag, "network-online")
                refreshSession()
                scheduleFlush("network-available")
            }
            override fun onLost(network: Network) {
                online = false
                coordinator.setNetworkReady(false)
                stopPolling()
                stopRealtime()
                Log.i(tag, "network-offline")
            }
        }.also { cm.registerDefaultNetworkCallback(it) }
    }

    private fun scheduleFlush(reason: String) {
        // A late network callback may arrive after the Service has
        // started shutting down. Never enqueue new work in that state.
        if (serviceDestroyed.get()) {
            SyncDiagnostics.append(this, "push-ignored service-destroyed reason=$reason")
            Log.i(tag, "push-ignored service-destroyed reason=$reason")
            return
        }

        if (!online || activeUid == null || !coordinator.canRun()) {
            activeUid?.let { com.debts.android.sync.SyncWorkScheduler.enqueue(this, it) }
            SyncDiagnostics.append(this, "push-blocked reason=$reason state=${coordinator.debugState()} activeUid=${activeUid?.take(8) ?: "none"} online=$online")
            Log.i(tag, "push-blocked reason=$reason state=${coordinator.debugState()} activeUid=${activeUid?.take(8) ?: "none"} online=$online")
            return
        }
        if (!flushRunning.compareAndSet(false, true)) {
            SyncDiagnostics.append(this, "worker-loop already-running reason=$reason")
            Log.i(tag, "worker-loop already-running reason=$reason")
            return
        }
        SyncDiagnostics.append(this, "push-scheduled reason=$reason")
        Log.i(tag, "push-scheduled reason=$reason")
        if (!executeOnExecutor {
            try { flushLoop() } finally {
                flushRunning.set(false)
                val readyUid = activeUid
                if (readyUid != null && online && coordinator.canRun()
                    && outbox.nextPending(readyUid, System.currentTimeMillis()) != null) {
                    scheduleFlush("worker-finally")
                }
                SyncDiagnostics.append(this@RealtimeSyncService, "next-flush idle")
                Log.i(tag, "next-flush idle")
            }
        }) {
            // The Service may have been destroyed between the lifecycle check
            // above and submission. Do not leave the running guard stuck.
            flushRunning.set(false)
        }

    }

    /**
     * Submits work only while the Service is alive. The lifecycle flag and
     * executor shutdown are serialized so there is no check-then-execute race
     * with onDestroy(). Rejection remains a final defensive guard.
     */
    private fun executeOnExecutor(task: () -> Unit): Boolean {
        synchronized(executorLock) {
            if (serviceDestroyed.get() || executor.isShutdown || executor.isTerminated) {
                return false
            }
            return try {
                executor.execute { task() }
                true
            } catch (_: RejectedExecutionException) {
                false
            }
        }
    }

    /**
     * Uploads pending events in small causal batches instead of one HTTP
     * request per event (the API is rate limited per minute). Permanent
     * validation/size errors are isolated to the single bad event, which is
     * marked rejected so it can never block the queue forever. Temporary
     * failures use exponential backoff and honour Retry-After for 429.
     */
    private fun flushLoop() {
        val uid = activeUid ?: return
        val now0 = System.currentTimeMillis()
        outbox.recoverExpired(now0)
        runCatching { outbox.pruneFinished(now0 - OUTBOX_RETENTION_MS) }
        var requests = 0
        while (online && activeUid == uid && requests < MAX_PUSH_REQUESTS_PER_FLUSH) {
            val candidates = outbox.nextPendingBatch(uid, System.currentTimeMillis(), PUSH_BATCH_SIZE)
            if (candidates.isEmpty()) break
            // Keep each request well below the server body limit: events that
            // carry images are sent in smaller requests (always at least one).
            var batchBytes = 0L
            val batch = candidates.takeWhile { event ->
                batchBytes += event.payloadJson.length + event.fieldMetaJson.length + 512
                batchBytes <= MAX_PUSH_BATCH_BYTES
            }.ifEmpty { candidates.take(1) }
            val lease = System.currentTimeMillis() + LEASE_MS
            val sending = batch.filter { outbox.markSending(it.eventId, lease) }
            if (sending.isEmpty()) continue
            SyncDiagnostics.append(this, "batch-selected size=${sending.size}")
            requests++
            try {
                laravelApi.pushBatch(sending, uid)
                sending.forEach { outbox.markAcked(it.eventId) }
                SyncDiagnostics.append(this, "laravel-success batch=${sending.size} state-after=acked")
            } catch (t: Throwable) {
                val code = (t as? LaravelSyncApi.HttpFailure)?.code ?: 0
                if ((code == 413 || code == 422) && sending.size > 1) {
                    // Whole batch rejected because of one event: isolate it.
                    if (!pushIndividually(uid, sending)) break
                    requests += sending.size
                    continue
                }
                if (code == 413 || code == 422) {
                    outbox.markRejected(sending[0].eventId, "http-$code")
                    SyncDiagnostics.append(this, "laravel-rejected eventId=${sending[0].eventId.take(8)} code=$code")
                    continue
                }
                sending.forEach { scheduleRetry(it, t) }
                SyncDiagnostics.append(this, "laravel-failure batch=${sending.size} code=$code")
                Log.w(tag, "laravel-push-failed", t)
                break
            }
        }
        if (activeUid == uid && online) runRemotePoll(uid, initial = false)
    }
    /** Returns false when a temporary failure means the flush should stop. */
    private fun pushIndividually(uid: String, events: List<SyncEvent>): Boolean {
        for (event in events) {
            try {
                laravelApi.push(event, uid)
                outbox.markAcked(event.eventId)
            } catch (t: Throwable) {
                val code = (t as? LaravelSyncApi.HttpFailure)?.code ?: 0
                if (code == 413 || code == 422) {
                    outbox.markRejected(event.eventId, "http-$code")
                    SyncDiagnostics.append(this, "laravel-rejected eventId=${event.eventId.take(8)} code=$code")
                    continue
                }
                // Release this and every remaining leased event for retry.
                events.dropWhile { it.eventId != event.eventId }.forEach { scheduleRetry(it, t) }
                Log.w(tag, "laravel-push-failed", t)
                return false
            }
        }
        return true
    }
    private fun scheduleRetry(event: SyncEvent, t: Throwable) {
        val failure = t as? LaravelSyncApi.HttpFailure
        val attempts = currentAttempts(event.eventId)
        val backoff = (RETRY_MS shl attempts.coerceIn(0, 8)).coerceAtMost(MAX_RETRY_MS)
        val delay = if (failure?.code == 429) maxOf(failure.retryAfterMs, RATE_LIMIT_RETRY_MS, backoff) else backoff
        val label = if (failure != null) "http-${failure.code}" else t::class.java.simpleName
        outbox.markRetry(event.eventId, 1, System.currentTimeMillis() + delay, label)
    }
    private fun currentAttempts(eventId: String): Int = db.readableDatabase.rawQuery(
        "SELECT attempts FROM sync_outbox WHERE eventId=? LIMIT 1", arrayOf(eventId)
    ).use { c -> if (c.moveToFirst()) c.getInt(0) else 0 }
    private fun enqueueSafeTestEvent() {
        val uid = activeUid ?: return
        val event = SyncEvent(
            eventId = UUID.randomUUID().toString(), uid = uid, entityType = "native_test",
            operation = "CREATE", recordSyncId = UUID.randomUUID().toString(),
            aggregateId = UUID.randomUUID().toString(), payloadJson = "{}",
            modifiedAt = System.currentTimeMillis(), originDeviceId = deviceId
        )
        val sql = db.writableDatabase
        sql.beginTransaction()
        try {
            outbox.enqueue(sql, event)
            sql.setTransactionSuccessful()
        } finally { sql.endTransaction() }
        scheduleFlush("test-event")
    }

    /**
     * Refreshes the active WebView page once per small batch. The initial
     * snapshot has a dedicated immediate completion signal so the dashboard
     * does not keep searching while later records or network callbacks arrive.
     */
    private fun notifyUi(
        initialComplete: Boolean = false,
        restorationStarted: Boolean = false,
        restorationComplete: Boolean = false,
        restorationFailed: Boolean = false,
        restoreProgress: Int? = null
    ) {
        if (initialComplete || restorationStarted || restorationComplete || restorationFailed) {
            uiHandler.post {
                sendUiBroadcast(
                    initialComplete = initialComplete,
                    restorationStarted = restorationStarted,
                    restorationComplete = restorationComplete,
                    restorationFailed = restorationFailed,
                    restoreProgress = restoreProgress
                )
            }
            return
        }
        // Initial restore sends just a few direct milestones so a large event
        // snapshot never makes the visible percentage feel stalled.
        if (restoreProgress != null) {
            uiHandler.post { sendUiBroadcast(initialComplete = false, restoreProgress = restoreProgress) }
            return
        }
        if (!uiNotifyPending.compareAndSet(false, true)) return
        uiHandler.postDelayed({
            uiNotifyPending.set(false)
            sendUiBroadcast(initialComplete = false)
        }, UI_REFRESH_DEBOUNCE_MS)
    }

    private fun sendUiBroadcast(
        initialComplete: Boolean,
        restorationStarted: Boolean = false,
        restorationComplete: Boolean = false,
        restorationFailed: Boolean = false,
        restoreProgress: Int? = null
    ) {
        val intent = Intent(ACTION_REMOTE_APPLIED)
            .setPackage(packageName)
            .putExtra("batched", true)
            .putExtra("initialComplete", initialComplete)
            .putExtra("restorationStarted", restorationStarted)
            .putExtra("restorationComplete", restorationComplete)
            .putExtra("restorationFailed", restorationFailed)
        if (restoreProgress != null) intent.putExtra("restoreProgress", restoreProgress)
        sendBroadcast(intent)
    }

    private fun setRestorationState(state: String) {
        sessionPrefs.edit()
            .putString("restoration_state", state)
            .putLong("restoration_state_at", System.currentTimeMillis())
            .apply()
    }

    private fun isRestorableBusinessEntity(entityType: String): Boolean = when (entityType) {
        "customer", "debt", "payment", "invoice", "payment_method", "settings", "finance_income", "trade_record" -> true
        else -> false
    }

    override fun onDestroy() {
        stopPolling()
        stopRealtime()
        coordinator.markStopped()
        authListener?.let { auth.removeAuthStateListener(it) }
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.N) {
            networkCallback?.let { getSystemService(ConnectivityManager::class.java).unregisterNetworkCallback(it) }
        }
        runtimeHooksInstalled = false
        synchronized(executorLock) {
            // Publish the lifecycle transition before shutting down the
            // executor. This prevents late callbacks from scheduling new work.
            serviceDestroyed.set(true)
            executor.shutdownNow()
        }
        super.onDestroy()
    }

    override fun onBind(intent: Intent?): IBinder? = null

    companion object {
        const val ACTION_FLUSH = "com.debts.android.sync.FLUSH"
        const val ACTION_RESTORE = "com.debts.android.sync.RESTORE"
        const val ACTION_TEST_EVENT = "com.debts.android.sync.TEST_EVENT"
        const val ACTION_DEVICE_STATE = "com.debts.android.sync.DEVICE_STATE"
        const val ACTION_REMOTE_APPLIED = "com.debts.android.sync.REMOTE_APPLIED"
        const val EXTRA_DEVICE_READY = "device_ready"
        const val EXTRA_UID = "uid"
        private const val LEASE_MS = 60_000L
        private const val RETRY_MS = 2_000L
        private const val UI_REFRESH_DEBOUNCE_MS = 120L
        private const val POLL_INTERVAL_MS = 15_000L
        private const val MAX_PULL_PAGES = 50
        private const val MAX_INITIAL_PULL_PAGES = 400
        private const val PULL_PAGE_SIZE = 200
        private const val PUSH_BATCH_SIZE = 50
        private const val MAX_PUSH_BATCH_BYTES = 2_500_000L
        private const val MAX_PUSH_REQUESTS_PER_FLUSH = 40
        private const val MAX_RETRY_MS = 5 * 60_000L
        private const val RATE_LIMIT_RETRY_MS = 30_000L
        private const val OUTBOX_RETENTION_MS = 7L * 24 * 60 * 60_000L
        fun start(context: Context) {
            try {
                context.startService(Intent(context, RealtimeSyncService::class.java))
            } catch (t: Throwable) {
                Log.e("AUTO-SYNC", "service-start-failed error=${t::class.java.simpleName}")
            }
        }
    }
}
