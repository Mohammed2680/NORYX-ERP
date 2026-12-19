package com.debts.android.printing

import android.Manifest
import android.app.Activity
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothManager
import android.bluetooth.le.ScanCallback
import android.bluetooth.le.ScanResult
import android.bluetooth.le.ScanSettings
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.nsd.NsdManager
import android.net.nsd.NsdServiceInfo
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.print.PrintAttributes
import android.print.PrintJob
import android.view.View
import android.view.ViewGroup
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import java.util.concurrent.atomic.AtomicBoolean

/** Single entry point for print routing, job state, discovery and printer-local settings. */
class NoryxPrintManager(context: Context, private val sourceWebView: WebView?) {
    private data class PendingRasterRequest(val dataUrl: String, val documentName: String, val printerId: String, val copies: Int)
    private val appContext = context.applicationContext
    private val activity = context as? Activity
    private val settingsStore = LocalPrinterSettingsStore(appContext)
    private val rawTransport = RawPrinterTransport(appContext)
    private val bleTransport = BleGattTransport(appContext)
    private val executor: ExecutorService = Executors.newFixedThreadPool(2)
    private val main = Handler(Looper.getMainLooper())
    private val discoveryDevices = LinkedHashMap<String, JSONObject>()
    private val wifiDevices = LinkedHashMap<String, JSONObject>()
    private val nsdManager by lazy { appContext.getSystemService(Context.NSD_SERVICE) as? NsdManager }
    private var classicReceiver: BroadcastReceiver? = null
    private var bleScanCallback: ScanCallback? = null
    private var wifiDiscoveryListener: NsdManager.DiscoveryListener? = null
    private var wifiDiscoveryTimeout: Runnable? = null
    private var pendingBluetoothDiscovery = false
    private var pendingRasterRequest: PendingRasterRequest? = null
    private var pendingConnectionTestId: String? = null
    private val discoveryFinished = AtomicBoolean(true)
    private val wifiDiscoveryFinished = AtomicBoolean(true)

    fun getSettingsJson(): String = settingsStore.readSettings().toString()
    fun saveSettingsJson(json: String): Boolean = settingsStore.saveSettings(json)
    fun getJobsJson(): String = settingsStore.jobsJson()

    fun usbDevicesJson(): String {
        val out = JSONArray()
        rawTransport.usbDevices().forEach { device ->
            out.put(JSONObject()
                .put("id", "usb_${device.vendorId}_${device.productId}")
                .put("name", "USB ${device.vendorId.toString(16).uppercase()}-${device.productId.toString(16).uppercase()}")
                .put("transport", "usb")
                .put("protocol", "escpos")
                .put("vendorId", device.vendorId)
                .put("productId", device.productId)
                .put("address", ""))
        }
        return out.toString()
    }

    fun discoverBluetoothPrinters(): Boolean {
        val required = bluetoothDiscoveryPermissions()
        val missing = required.filter { ContextCompat.checkSelfPermission(appContext, it) != PackageManager.PERMISSION_GRANTED }
        if (missing.isNotEmpty()) {
            val host = activity
            if (host == null) { emit("print-discovery", JSONObject().put("state", "failed").put("detail", "لا يمكن طلب إذن Bluetooth من هذه الشاشة")); return false }
            pendingBluetoothDiscovery = true
            host.runOnUiThread { ActivityCompat.requestPermissions(host, missing.toTypedArray(), REQUEST_BLUETOOTH_PERMISSIONS) }
            emit("print-discovery", JSONObject().put("state", "permission_required"))
            return true
        }
        beginBluetoothDiscovery()
        return true
    }

    /** Best-effort mDNS discovery for raw ESC/POS printers; unsupported services fall back to Android Print Framework. */
    fun discoverWifiPrinters(): Boolean {
        val manager = nsdManager ?: run {
            emit("print-wifi-discovery", JSONObject().put("state", "failed").put("devices", JSONArray()))
            return false
        }
        if (!wifiDiscoveryFinished.compareAndSet(true, false)) return true
        synchronized(wifiDevices) { wifiDevices.clear() }
        emit("print-wifi-discovery", JSONObject().put("state", "searching"))
        val listener = object : NsdManager.DiscoveryListener {
            override fun onDiscoveryStarted(serviceType: String) = Unit
            override fun onServiceFound(serviceInfo: NsdServiceInfo) {
                if (!serviceInfo.serviceType.contains("pdl-datastream", ignoreCase = true)) return
                try {
                    @Suppress("DEPRECATION")
                    manager.resolveService(serviceInfo, object : NsdManager.ResolveListener {
                        override fun onResolveFailed(info: NsdServiceInfo, errorCode: Int) = Unit
                        override fun onServiceResolved(info: NsdServiceInfo) {
                            val host = info.host?.hostAddress.orEmpty()
                            if (host.isBlank() || info.port != RAW_PRINTER_PORT) return
                            val device = JSONObject()
                                .put("id", "wifi_${host}_${info.port}")
                                .put("name", info.serviceName.take(80))
                                .put("transport", "wifi_tcp")
                                .put("protocol", "escpos")
                                .put("address", host)
                                .put("port", info.port)
                                .put("paperWidthMm", 58)
                                .put("widthDots", 384)
                            synchronized(wifiDevices) { wifiDevices["$host:${info.port}"] = device }
                            emit("print-wifi-device", device)
                        }
                    })
                } catch (_: Throwable) { }
            }
            override fun onServiceLost(serviceInfo: NsdServiceInfo) = Unit
            override fun onDiscoveryStopped(serviceType: String) = finishWifiDiscovery(null)
            override fun onStartDiscoveryFailed(serviceType: String, errorCode: Int) = finishWifiDiscovery("تعذر بدء اكتشاف Wi-Fi ($errorCode)")
            override fun onStopDiscoveryFailed(serviceType: String, errorCode: Int) = finishWifiDiscovery("تعذر إيقاف اكتشاف Wi-Fi ($errorCode)")
        }
        wifiDiscoveryListener = listener
        try {
            manager.discoverServices(RAW_MDNS_SERVICE, NsdManager.PROTOCOL_DNS_SD, listener)
            val timeout = Runnable { finishWifiDiscovery(null) }
            wifiDiscoveryTimeout = timeout
            main.postDelayed(timeout, WIFI_DISCOVERY_TIMEOUT_MS)
            return true
        } catch (error: Throwable) {
            finishWifiDiscovery(error.message ?: "تعذر اكتشاف طابعات Wi-Fi")
            return false
        }
    }

    private fun finishWifiDiscovery(detail: String?) {
        if (!wifiDiscoveryFinished.compareAndSet(false, true)) return
        wifiDiscoveryTimeout?.let(main::removeCallbacks)
        wifiDiscoveryTimeout = null
        val listener = wifiDiscoveryListener
        wifiDiscoveryListener = null
        if (listener != null && detail == null) runCatching { nsdManager?.stopServiceDiscovery(listener) }
        val devices = JSONArray()
        synchronized(wifiDevices) { wifiDevices.values.forEach { devices.put(it) } }
        emit("print-wifi-discovery", JSONObject()
            .put("state", if (detail == null) "complete" else "failed")
            .put("detail", detail ?: "")
            .put("devices", devices))
    }

    fun onRequestPermissionsResult(requestCode: Int, grantResults: IntArray) {
        if (requestCode != REQUEST_BLUETOOTH_PERMISSIONS) return
        val wasPending = pendingBluetoothDiscovery
        pendingBluetoothDiscovery = false
        val raster = pendingRasterRequest
        pendingRasterRequest = null
        val testId = pendingConnectionTestId
        pendingConnectionTestId = null
        val granted = grantResults.isNotEmpty() && grantResults.all { it == PackageManager.PERMISSION_GRANTED }
        if (granted) {
            if (wasPending) beginBluetoothDiscovery()
            raster?.let { submitRaster(it.dataUrl, it.documentName, it.printerId, it.copies) }
            testId?.let { testConnection(it) }
        } else {
            if (wasPending) emit("print-discovery", JSONObject().put("state", "failed").put("detail", "لم يتم منح إذن Bluetooth"))
            if (raster != null) emit("print-error", JSONObject().put("detail", "لم يتم منح إذن Bluetooth؛ لم تُرسل بيانات الطباعة"))
            if (testId != null) emit("print-error", JSONObject().put("detail", "لم يتم منح إذن Bluetooth؛ لم يبدأ اختبار الاتصال"))
        }
    }

    @Suppress("MissingPermission")
    private fun beginBluetoothDiscovery() {
        val adapter = bluetoothAdapter()
        if (adapter == null) { emit("print-discovery", JSONObject().put("state", "failed").put("detail", "Bluetooth غير متاح")); return }
        if (!adapter.isEnabled) {
            emit("print-discovery", JSONObject().put("state", "failed").put("detail", "فعّل Bluetooth من إعدادات الجهاز ثم أعد البحث"))
            return
        }
        if (!discoveryFinished.compareAndSet(true, false)) return
        synchronized(discoveryDevices) { discoveryDevices.clear() }
        emit("print-discovery", JSONObject().put("state", "searching"))
        val filter = IntentFilter().apply {
            addAction(BluetoothDevice.ACTION_FOUND)
            addAction(BluetoothAdapter.ACTION_DISCOVERY_FINISHED)
        }
        val receiver = object : BroadcastReceiver() {
            override fun onReceive(context: Context?, intent: Intent?) {
                when (intent?.action) {
                    BluetoothDevice.ACTION_FOUND -> {
                        @Suppress("DEPRECATION")
                        val device = intent.getParcelableExtra<BluetoothDevice>(BluetoothDevice.EXTRA_DEVICE) ?: return
                        addBluetoothDevice(device, "bluetooth_spp")
                    }
                    BluetoothAdapter.ACTION_DISCOVERY_FINISHED -> if (bleScanCallback == null) finishBluetoothDiscovery()
                }
            }
        }
        classicReceiver = receiver
        ContextCompat.registerReceiver(appContext, receiver, filter, ContextCompat.RECEIVER_NOT_EXPORTED)
        try {
            if (adapter.isDiscovering) adapter.cancelDiscovery()
            adapter.startDiscovery()
            startBleScan(adapter)
            main.postDelayed({ finishBluetoothDiscovery() }, DISCOVERY_TIMEOUT_MS)
        } catch (e: Throwable) {
            finishBluetoothDiscovery("تعذر بدء البحث: ${e.message ?: "Bluetooth"}")
        }
    }

    @Suppress("MissingPermission")
    private fun startBleScan(adapter: BluetoothAdapter) {
        try {
            val scanner = adapter.bluetoothLeScanner ?: return
            val callback = object : ScanCallback() {
                override fun onScanResult(callbackType: Int, result: ScanResult?) {
                    result?.device?.let { addBluetoothDevice(it, "bluetooth_ble") }
                }
                override fun onScanFailed(errorCode: Int) { emit("print-discovery", JSONObject().put("state", "scan_warning").put("detail", "BLE scan error $errorCode")) }
            }
            bleScanCallback = callback
            scanner.startScan(null, ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build(), callback)
        } catch (_: Throwable) { bleScanCallback = null }
    }

    @Suppress("MissingPermission")
    private fun addBluetoothDevice(device: BluetoothDevice, transport: String) {
        val address = try { device.address.orEmpty() } catch (_: Throwable) { return }
        if (address.isBlank()) return
        val name = try { device.name.orEmpty().ifBlank { "Bluetooth $address" } } catch (_: Throwable) { "Bluetooth $address" }
        val result = JSONObject()
            .put("id", "${transport}_$address")
            .put("name", name.take(80))
            .put("transport", transport)
            .put("protocol", "escpos")
            .put("address", address)
            .put("port", 9100)
            .put("paperWidthMm", 58)
            .put("widthDots", 384)
        synchronized(discoveryDevices) { discoveryDevices["$transport:$address"] = result }
        emit("print-discovery-device", result)
    }

    @Suppress("MissingPermission")
    private fun finishBluetoothDiscovery(detail: String? = null) {
        if (!discoveryFinished.compareAndSet(false, true)) return
        try { bluetoothAdapter()?.cancelDiscovery() } catch (_: Throwable) { }
        try {
            val scanner = bluetoothAdapter()?.bluetoothLeScanner
            bleScanCallback?.let { scanner?.stopScan(it) }
        } catch (_: Throwable) { }
        bleScanCallback = null
        classicReceiver?.let { try { appContext.unregisterReceiver(it) } catch (_: Throwable) { } }
        classicReceiver = null
        val list = JSONArray()
        synchronized(discoveryDevices) { discoveryDevices.values.forEach { list.put(it) } }
        emit("print-discovery", JSONObject().put("state", if (detail == null) "complete" else "failed").put("detail", detail ?: "").put("devices", list))
    }

    fun testConnection(printerId: String): String {
        val profile = settingsStore.profile(printerId) ?: return ""
        if (profile.transport == "bluetooth_spp" || profile.transport == "bluetooth_ble") {
            val missing = bluetoothConnectPermissions().filter { ContextCompat.checkSelfPermission(appContext, it) != PackageManager.PERMISSION_GRANTED }
            if (missing.isNotEmpty()) {
                val host = activity ?: run { emit("print-error", JSONObject().put("detail", "لا يمكن طلب إذن Bluetooth من هذه الشاشة")); return "" }
                if (pendingConnectionTestId != null || pendingRasterRequest != null || pendingBluetoothDiscovery) {
                    emit("print-error", JSONObject().put("detail", "أكمل طلب Bluetooth الجاري أولاً")); return ""
                }
                pendingConnectionTestId = printerId
                emit("print-permission", JSONObject().put("state", "permission_required"))
                host.runOnUiThread { ActivityCompat.requestPermissions(host, missing.toTypedArray(), REQUEST_BLUETOOTH_PERMISSIONS) }
                return ""
            }
        }
        val job = settingsStore.createJob("اختبار اتصال", profile.id)
        executor.execute {
            settingsStore.updateJob(job.id, PrinterJobState.CONNECTING, "جارٍ اختبار الاتصال")?.let { emitJob(it) }
            try {
                if (profile.transport == "android_print") {
                    settingsStore.updateJob(job.id, PrinterJobState.CONNECTED, "Android Print Framework متاح؛ لم يتم الاتصال بطابعة مادية ولم تُطبع ورقة")?.let { emitJob(it) }
                    return@execute
                }
                if (profile.transport == "bluetooth_ble") {
                    throw TransportException("اختبار BLE يحتاج UUID الموديل؛ اختبره بإرسال مستند تجريبي بعد حفظ UUID")
                }
                val connected = rawTransport.testConnection(profile)
                val state = when {
                    !connected -> PrinterJobState.FAILED
                    profile.transport == "usb" -> PrinterJobState.DEVICE_DETECTED
                    else -> PrinterJobState.CONNECTED
                }
                val detail = when {
                    !connected -> "تعذر الاتصال أو اكتشاف الجهاز"
                    profile.transport == "usb" -> "تم اكتشاف جهاز USB فقط؛ لم يُفتح الاتصال أو تُرسل بيانات"
                    else -> "نجح الاتصال فقط؛ لم تُرسل ورقة"
                }
                val result = settingsStore.updateJob(job.id, state, detail)
                result?.let { emitJob(it) }
            } catch (e: Throwable) {
                val result = settingsStore.updateJob(job.id, PrinterJobState.FAILED, e.message ?: "فشل اختبار الاتصال")
                result?.let { emitJob(it) }
            }
        }
        return job.id
    }

    fun submitRaster(dataUrl: String, documentName: String, printerId: String, copies: Int): String {
        val profile = settingsStore.profile(printerId) ?: run {
            emit("print-error", JSONObject().put("detail", "اختر طابعة محفوظة أولاً")); return ""
        }
        if (profile.transport == "bluetooth_spp" || profile.transport == "bluetooth_ble") {
            val missing = bluetoothConnectPermissions().filter { ContextCompat.checkSelfPermission(appContext, it) != PackageManager.PERMISSION_GRANTED }
            if (missing.isNotEmpty()) {
                val host = activity
                if (host == null) { emit("print-error", JSONObject().put("detail", "لا يمكن طلب إذن Bluetooth من هذه الشاشة")); return "" }
                if (pendingRasterRequest != null || pendingConnectionTestId != null || pendingBluetoothDiscovery) { emit("print-error", JSONObject().put("detail", "أكمل طلب إذن Bluetooth الجاري أولاً")); return "" }
                pendingRasterRequest = PendingRasterRequest(dataUrl, documentName, printerId, copies)
                emit("print-permission", JSONObject().put("state", "permission_required"))
                host.runOnUiThread { ActivityCompat.requestPermissions(host, missing.toTypedArray(), REQUEST_BLUETOOTH_PERMISSIONS) }
                return ""
            }
        }
        val job = settingsStore.createJob(documentName.ifBlank { "NORYX" }, profile.id)
        executor.execute {
            var sent = 0
            var connected = false
            try {
                settingsStore.updateJob(job.id, PrinterJobState.CONNECTING, "جارٍ تجهيز المستند")?.let { emitJob(it) }
                val bytes = ThermalBitmapEncoder.encodeDataUrl(dataUrl, profile, copies.coerceIn(1, 5))
                val result = if (profile.transport == "bluetooth_ble") {
                    bleTransport.send(profile, bytes,
                        onConnected = { connected = true; settingsStore.updateJob(job.id, PrinterJobState.CONNECTED, "اتصلت الطابعة عبر BLE")?.let { emitJob(it) } },
                        onSending = { settingsStore.updateJob(job.id, PrinterJobState.SENDING, "جارٍ إرسال بيانات المستند")?.let { emitJob(it) } })
                } else rawTransport.send(profile, bytes,
                    onConnected = { connected = true; settingsStore.updateJob(job.id, PrinterJobState.CONNECTED, "تم الاتصال بالطابعة")?.let { emitJob(it) } },
                    onSending = { settingsStore.updateJob(job.id, PrinterJobState.SENDING, "جارٍ إرسال بيانات المستند")?.let { emitJob(it) } })
                sent = result.bytesSent
                settingsStore.updateJob(job.id, PrinterJobState.SENT_UNCONFIRMED,
                    "اكتمل إرسال $sent بايت؛ الطابعة لم تؤكد خروج الورقة", sent)?.let { emitJob(it) }
            } catch (e: Throwable) {
                val uncertain = (e as? TransportException)?.outcomeMayBeUnknown == true || connected || sent > 0
                val state = if (uncertain) PrinterJobState.OUTCOME_UNKNOWN else PrinterJobState.FAILED
                settingsStore.updateJob(job.id, state, e.message ?: "فشل الإرسال", sent)?.let { emitJob(it) }
            }
        }
        return job.id
    }

    fun printCurrentPage(): String {
        val view = sourceWebView ?: return ""
        val title = "NORYX"
        return startFrameworkPrint(title) { printManager ->
            @Suppress("DEPRECATION")
            view.createPrintDocumentAdapter(title)
        }
    }

    fun printHtmlDocument(html: String, documentName: String): String {
        val host = activity ?: return ""
        val safeHtml = stripScripts(html).take(MAX_HTML_CHARS)
        val job = settingsStore.createJob(documentName.ifBlank { "NORYX" }, ANDROID_FRAMEWORK_ID)
        emitJob(job)
        host.runOnUiThread {
            try {
                val root = host.findViewById<ViewGroup>(android.R.id.content)
                val renderView = WebView(host).apply {
                    setBackgroundColor(Color.WHITE)
                    settings.javaScriptEnabled = false
                    settings.domStorageEnabled = false
                    alpha = 0.01f
                    isClickable = false
                    isFocusable = false
                    importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_NO
                }
                val params = FrameLayout.LayoutParams(1, 1)
                root.addView(renderView, params)
                renderView.webViewClient = object : WebViewClient() {
                    override fun onPageFinished(view: WebView, url: String) {
                        try {
                            val printManager = host.getSystemService(Context.PRINT_SERVICE) as android.print.PrintManager
                            val adapter = view.createPrintDocumentAdapter(documentName.ifBlank { "NORYX" })
                            val printJob = printManager.print(documentName.ifBlank { "NORYX" }, adapter, printAttributesForDocument(html))
                            settingsStore.updateJob(job.id, PrinterJobState.QUEUED, "أُرسلت المهمة إلى Android Print Framework")?.let { emitJob(it) }
                            monitorPrintJob(job.id, printJob, renderView)
                        } catch (e: Throwable) {
                            renderView.destroy()
                            root.removeView(renderView)
                            settingsStore.updateJob(job.id, PrinterJobState.FAILED, e.message ?: "تعذر بدء الطباعة")?.let { emitJob(it) }
                        }
                    }
                }
                renderView.loadDataWithBaseURL("file:///android_asset/", safeHtml, "text/html", "UTF-8", null)
            } catch (e: Throwable) {
                settingsStore.updateJob(job.id, PrinterJobState.FAILED, e.message ?: "تعذر تجهيز المستند")?.let { emitJob(it) }
            }
        }
        return job.id
    }

    private fun printAttributesForDocument(html: String): PrintAttributes {
        val builder = PrintAttributes.Builder()
        val isFixedSizeVoucher = Regex("""<article\b[^>]*class=["'][^"']*\bv-sheet\b""", RegexOption.IGNORE_CASE)
            .containsMatchIn(html)
        if (isFixedSizeVoucher) builder.setMediaSize(PrintAttributes.MediaSize.ISO_A4.asLandscape())
        return builder.build()
    }

    private fun startFrameworkPrint(jobName: String, adapterFactory: (android.print.PrintManager) -> android.print.PrintDocumentAdapter): String {
        val host = activity ?: return ""
        val job = settingsStore.createJob(jobName, ANDROID_FRAMEWORK_ID)
        settingsStore.updateJob(job.id, PrinterJobState.QUEUED, "بانتظار واجهة الطباعة في Android")?.let { emitJob(it) }
        host.runOnUiThread {
            try {
                val manager = host.getSystemService(Context.PRINT_SERVICE) as android.print.PrintManager
                val printJob = manager.print(jobName, adapterFactory(manager), PrintAttributes.Builder().build())
                monitorPrintJob(job.id, printJob, null)
            } catch (e: Throwable) {
                settingsStore.updateJob(job.id, PrinterJobState.FAILED, e.message ?: "تعذر بدء الطباعة")?.let { emitJob(it) }
            }
        }
        return job.id
    }

    private fun monitorPrintJob(id: String, printJob: PrintJob, renderView: WebView?, startedAt: Long = System.currentTimeMillis()) {
        main.postDelayed({
            val state = when {
                printJob.isCompleted -> PrinterJobState.COMPLETED
                printJob.isFailed -> PrinterJobState.FAILED
                printJob.isCancelled -> PrinterJobState.CANCELLED
                printJob.isBlocked -> PrinterJobState.CONNECTED
                printJob.isStarted -> PrinterJobState.SENDING
                else -> PrinterJobState.QUEUED
            }
            val detail = when (state) {
                PrinterJobState.COMPLETED -> "أكد Android Print Framework اكتمال المهمة"
                PrinterJobState.FAILED -> "فشلت مهمة الطباعة لدى خدمة Android Print Framework"
                PrinterJobState.CANCELLED -> "ألغى المستخدم مهمة الطباعة"
                PrinterJobState.CONNECTED -> "المهمة متوقفة مؤقتًا لدى خدمة الطباعة"
                PrinterJobState.SENDING -> "جارٍ تنفيذ المهمة لدى خدمة الطباعة"
                else -> "في قائمة انتظار Android Print Framework"
            }
            settingsStore.updateJob(id, state, detail)?.let { emitJob(it) }
            if (state == PrinterJobState.COMPLETED || state == PrinterJobState.FAILED || state == PrinterJobState.CANCELLED) {
                renderView?.let { view -> main.postDelayed({ (view.parent as? ViewGroup)?.removeView(view); view.destroy() }, 1500) }
            } else if (System.currentTimeMillis() - startedAt > FRAMEWORK_TIMEOUT_MS) {
                settingsStore.updateJob(id, PrinterJobState.OUTCOME_UNKNOWN, "لم يصل تأكيد نهائي من خدمة الطباعة")?.let { emitJob(it) }
                renderView?.let { view -> (view.parent as? ViewGroup)?.removeView(view); view.destroy() }
            } else monitorPrintJob(id, printJob, renderView, startedAt)
        }, FRAMEWORK_POLL_MS)
    }

    private fun stripScripts(html: String): String = html
        .replace(Regex("(?is)<script\\b[^>]*>.*?</script>"), "")
        .replace(Regex("(?is)<script\\b[^>]*/\\s*>"), "")
        .replace(Regex("(?is)\\son[a-z]+\\s*=\\s*(\"[^\"]*\"|'[^']*')"), "")

    private fun emitJob(job: PrintJobRecord) = emit("print-job", job.toJson())

    private fun emit(eventName: String, payload: JSONObject) {
        val view = sourceWebView ?: return
        val encoded = JSONObject.quote(payload.toString())
        main.post { try { view.evaluateJavascript("window.dispatchEvent(new CustomEvent('noryx:$eventName',{detail:JSON.parse($encoded)}));", null) } catch (_: Throwable) { } }
    }

    @Suppress("MissingPermission")
    private fun bluetoothAdapter(): BluetoothAdapter? = (appContext.getSystemService(Context.BLUETOOTH_SERVICE) as? BluetoothManager)?.adapter ?: BluetoothAdapter.getDefaultAdapter()

    private fun bluetoothDiscoveryPermissions(): List<String> = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        listOf(Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_CONNECT)
    } else listOf(Manifest.permission.ACCESS_FINE_LOCATION)

    private fun bluetoothConnectPermissions(): List<String> = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        listOf(Manifest.permission.BLUETOOTH_CONNECT)
    } else emptyList()

    companion object {
        const val REQUEST_BLUETOOTH_PERMISSIONS = 8317
        const val ANDROID_FRAMEWORK_ID = "android_print_framework"
        private const val RAW_MDNS_SERVICE = "_pdl-datastream._tcp."
        private const val RAW_PRINTER_PORT = 9100
        private const val DISCOVERY_TIMEOUT_MS = 14_000L
        private const val WIFI_DISCOVERY_TIMEOUT_MS = 12_000L
        private const val FRAMEWORK_POLL_MS = 900L
        private const val FRAMEWORK_TIMEOUT_MS = 10 * 60 * 1000L
        private const val MAX_HTML_CHARS = 2_000_000
    }
}
