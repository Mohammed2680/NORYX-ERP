package com.debts.android.printing

import android.Manifest
import android.annotation.SuppressLint
import android.app.PendingIntent
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.hardware.usb.UsbConstants
import android.hardware.usb.UsbDevice
import android.hardware.usb.UsbManager
import android.os.Build
import androidx.core.content.ContextCompat
import java.io.IOException
import java.net.InetSocketAddress
import java.net.Socket
import java.util.UUID
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicBoolean

class TransportException(message: String, val outcomeMayBeUnknown: Boolean = false) : IOException(message)

data class TransportSendResult(val bytesSent: Int, val connectionEstablished: Boolean)

/** Raw transports for printers which explicitly support the selected protocol. */
class RawPrinterTransport(private val context: Context) {
    fun send(profile: PrinterProfile, bytes: ByteArray, onConnected: () -> Unit, onSending: () -> Unit): TransportSendResult = when (profile.transport) {
        "wifi_tcp" -> sendTcp(profile, bytes, onConnected, onSending)
        "bluetooth_spp" -> sendBluetoothSpp(profile, bytes, onConnected, onSending)
        "usb" -> sendUsb(profile, bytes, onConnected, onSending)
        else -> throw TransportException("وسيلة الاتصال غير مدعومة لهذا الطراز")
    }

    fun testConnection(profile: PrinterProfile): Boolean = when (profile.transport) {
        "wifi_tcp" -> Socket().use { socket -> socket.connect(InetSocketAddress(profile.address, profile.port), 4000); true }
        "bluetooth_spp" -> {
            requireBluetoothConnectPermission()
            val adapter = bluetoothAdapter() ?: throw TransportException("Bluetooth غير متاح على هذا الجهاز")
            val socket = adapter.getRemoteDevice(profile.address).createRfcommSocketToServiceRecord(SPP_UUID)
            try { socket.connect(); true } finally { try { socket.close() } catch (_: Throwable) { } }
        }
        "usb" -> findUsbDevice(profile) != null
        else -> false
    }

    private fun sendTcp(profile: PrinterProfile, bytes: ByteArray, onConnected: () -> Unit, onSending: () -> Unit): TransportSendResult {
        val socket = Socket()
        var connected = false
        return try {
            socket.connect(InetSocketAddress(profile.address, profile.port), 6000)
            connected = true
            onConnected()
            socket.tcpNoDelay = true
            onSending()
            socket.getOutputStream().use { output -> output.write(bytes); output.flush() }
            TransportSendResult(bytes.size, true)
        } catch (e: Throwable) {
            throw TransportException(e.message ?: "فشل إرسال بيانات الطباعة عبر الشبكة", connected)
        } finally { try { socket.close() } catch (_: Throwable) { } }
    }

    @SuppressLint("MissingPermission")
    private fun sendBluetoothSpp(profile: PrinterProfile, bytes: ByteArray, onConnected: () -> Unit, onSending: () -> Unit): TransportSendResult {
        requireBluetoothConnectPermission()
        val adapter = bluetoothAdapter() ?: throw TransportException("Bluetooth غير متاح على هذا الجهاز")
        val socket = try { adapter.getRemoteDevice(profile.address).createRfcommSocketToServiceRecord(SPP_UUID) }
        catch (e: Throwable) { throw TransportException(e.message ?: "عنوان Bluetooth غير صالح") }
        var connected = false
        return try {
            socket.connect()
            connected = true
            onConnected()
            onSending()
            socket.outputStream.use { output -> output.write(bytes); output.flush() }
            TransportSendResult(bytes.size, true)
        } catch (e: Throwable) {
            throw TransportException(e.message ?: "فشل إرسال بيانات الطباعة عبر Bluetooth", connected)
        } finally { try { socket.close() } catch (_: Throwable) { } }
    }

    private fun sendUsb(profile: PrinterProfile, bytes: ByteArray, onConnected: () -> Unit, onSending: () -> Unit): TransportSendResult {
        val manager = context.getSystemService(Context.USB_SERVICE) as UsbManager
        val device = findUsbDevice(profile) ?: throw TransportException("الطابعة أو جهاز USB المحدد غير متصل")
        if (!manager.hasPermission(device) && !requestUsbPermission(manager, device)) throw TransportException("لم يُمنح إذن USB للطابعة")
        val endpointPair = findBulkOut(device) ?: throw TransportException("واجهة USB لا تحتوي منفذ إرسال متوافقًا")
        val (usbInterface, endpoint) = endpointPair
        val connection = manager.openDevice(device) ?: throw TransportException("تعذر فتح اتصال USB بالطابعة")
        var claimed = false
        var sent = 0
        return try {
            claimed = connection.claimInterface(usbInterface, true)
            if (!claimed) throw TransportException("تعذر حجز واجهة USB للطابعة")
            onConnected()
            onSending()
            val chunkSize = minOf(16 * 1024, maxOf(endpoint.maxPacketSize, 64) * 16)
            while (sent < bytes.size) {
                val length = minOf(chunkSize, bytes.size - sent)
                val n = connection.bulkTransfer(endpoint, bytes, sent, length, 8000)
                if (n <= 0) throw TransportException("توقف إرسال USB بعد $sent بايت", sent > 0)
                sent += n
            }
            TransportSendResult(sent, true)
        } catch (e: TransportException) { throw e }
        catch (e: Throwable) { throw TransportException(e.message ?: "فشل إرسال بيانات الطباعة عبر USB", sent > 0) }
        finally {
            if (claimed) try { connection.releaseInterface(usbInterface) } catch (_: Throwable) { }
            try { connection.close() } catch (_: Throwable) { }
        }
    }

    private fun requestUsbPermission(manager: UsbManager, device: UsbDevice): Boolean {
        val latch = CountDownLatch(1)
        val granted = AtomicBoolean(false)
        val action = "${context.packageName}.PRINTER_USB_PERMISSION"
        val receiver = object : BroadcastReceiver() {
            override fun onReceive(context: Context?, intent: Intent?) {
                granted.set(intent?.getBooleanExtra(UsbManager.EXTRA_PERMISSION_GRANTED, false) == true)
                latch.countDown()
            }
        }
        ContextCompat.registerReceiver(context, receiver, IntentFilter(action), ContextCompat.RECEIVER_NOT_EXPORTED)
        try {
            val pending = PendingIntent.getBroadcast(
                context,
                device.deviceId,
                Intent(action).setPackage(context.packageName),
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            manager.requestPermission(device, pending)
            if (!latch.await(30, TimeUnit.SECONDS)) throw TransportException("انتهت مهلة إذن USB")
            return granted.get()
        } finally { try { context.unregisterReceiver(receiver) } catch (_: Throwable) { } }
    }

    fun usbDevices(): List<UsbDevice> {
        val manager = context.getSystemService(Context.USB_SERVICE) as UsbManager
        return manager.deviceList.values.filter { findBulkOut(it) != null }
    }

    private fun findUsbDevice(profile: PrinterProfile): UsbDevice? = usbDevices().firstOrNull { device ->
        (profile.usbVendorId < 0 || device.vendorId == profile.usbVendorId) &&
            (profile.usbProductId < 0 || device.productId == profile.usbProductId)
    }

    private fun findBulkOut(device: UsbDevice): Pair<android.hardware.usb.UsbInterface, android.hardware.usb.UsbEndpoint>? {
        for (i in 0 until device.interfaceCount) {
            val intf = device.getInterface(i)
            for (e in 0 until intf.endpointCount) {
                val endpoint = intf.getEndpoint(e)
                if (endpoint.direction == UsbConstants.USB_DIR_OUT && endpoint.type == UsbConstants.USB_ENDPOINT_XFER_BULK) return intf to endpoint
            }
        }
        return null
    }

    @SuppressLint("MissingPermission")
    private fun bluetoothAdapter(): BluetoothAdapter? = (context.getSystemService(Context.BLUETOOTH_SERVICE) as? BluetoothManager)?.adapter ?: BluetoothAdapter.getDefaultAdapter()

    private fun requireBluetoothConnectPermission() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && ContextCompat.checkSelfPermission(context, Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED) {
            throw TransportException("يلزم منح إذن Bluetooth للاتصال بالطابعة")
        }
    }

    companion object { private val SPP_UUID: UUID = UUID.fromString("00001101-0000-1000-8000-00805F9B34FB") }
}
