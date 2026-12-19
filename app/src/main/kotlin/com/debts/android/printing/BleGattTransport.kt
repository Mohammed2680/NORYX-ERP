package com.debts.android.printing

import android.Manifest
import android.annotation.SuppressLint
import android.bluetooth.BluetoothAdapter
import android.bluetooth.BluetoothDevice
import android.bluetooth.BluetoothGatt
import android.bluetooth.BluetoothGattCallback
import android.bluetooth.BluetoothGattCharacteristic
import android.bluetooth.BluetoothManager
import android.bluetooth.BluetoothProfile
import android.bluetooth.BluetoothStatusCodes
import android.content.Context
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.content.ContextCompat
import java.util.UUID
import java.util.concurrent.CountDownLatch
import java.util.concurrent.TimeUnit
import java.util.concurrent.atomic.AtomicReference

/** Generic BLE GATT writer. Service/characteristic UUIDs and packet behavior are model-specific. */
class BleGattTransport(private val context: Context) {
    @SuppressLint("MissingPermission")
    fun send(profile: PrinterProfile, data: ByteArray, onConnected: () -> Unit, onSending: () -> Unit): TransportSendResult {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && ContextCompat.checkSelfPermission(context, Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED) {
            throw TransportException("يلزم منح إذن Bluetooth للاتصال بالطابعة")
        }
        val serviceUuid = parseUuid(profile.serviceUuid)
        val characteristicUuid = parseUuid(profile.writeCharacteristicUuid)
        val device = try { bluetoothAdapter()?.getRemoteDevice(profile.address) } catch (_: Throwable) { null }
            ?: throw TransportException("عنوان BLE للطابعة غير صالح")
        val connectedLatch = CountDownLatch(1)
        val serviceLatch = CountDownLatch(1)
        val characteristicRef = AtomicReference<BluetoothGattCharacteristic?>(null)
        val failureRef = AtomicReference<String?>(null)
        val currentWriteLatch = AtomicReference<CountDownLatch?>(null)
        val writeStatusRef = AtomicReference<Int>(BluetoothGatt.GATT_SUCCESS)
        val callback = object : BluetoothGattCallback() {
            override fun onConnectionStateChange(gatt: BluetoothGatt, status: Int, newState: Int) {
                if (status != BluetoothGatt.GATT_SUCCESS) {
                    failureRef.set("فشل اتصال BLE: $status")
                    connectedLatch.countDown(); serviceLatch.countDown(); currentWriteLatch.get()?.countDown()
                    return
                }
                if (newState == BluetoothProfile.STATE_CONNECTED) {
                    if (!gatt.discoverServices()) {
                        failureRef.set("تعذر اكتشاف خدمات BLE")
                        serviceLatch.countDown()
                    }
                    connectedLatch.countDown()
                } else if (newState == BluetoothProfile.STATE_DISCONNECTED) {
                    failureRef.compareAndSet(null, "انقطع اتصال BLE")
                    connectedLatch.countDown(); serviceLatch.countDown(); currentWriteLatch.get()?.countDown()
                }
            }

            override fun onServicesDiscovered(gatt: BluetoothGatt, status: Int) {
                if (status != BluetoothGatt.GATT_SUCCESS) failureRef.set("تعذر قراءة خدمات الطابعة BLE")
                else {
                    val characteristic = gatt.getService(serviceUuid)?.getCharacteristic(characteristicUuid)
                    if (characteristic == null || (characteristic.properties and (BluetoothGattCharacteristic.PROPERTY_WRITE or BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE)) == 0) {
                        failureRef.set("خدمة أو خاصية الكتابة غير متوافقة مع الطابعة")
                    } else characteristicRef.set(characteristic)
                }
                serviceLatch.countDown()
            }

            override fun onCharacteristicWrite(gatt: BluetoothGatt, characteristic: BluetoothGattCharacteristic, status: Int) {
                writeStatusRef.set(status)
                currentWriteLatch.getAndSet(null)?.countDown()
            }
        }

        var activeGatt: BluetoothGatt? = null
        var sent = 0
        var connected = false
        return try {
            activeGatt = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) device.connectGatt(context, false, callback, BluetoothDevice.TRANSPORT_LE)
                else device.connectGatt(context, false, callback)
            if (activeGatt == null || !connectedLatch.await(15, TimeUnit.SECONDS)) throw TransportException("انتهت مهلة اتصال BLE")
            failureRef.get()?.let { throw TransportException(it) }
            connected = true
            onConnected()
            if (!serviceLatch.await(12, TimeUnit.SECONDS)) throw TransportException("انتهت مهلة اكتشاف خدمة BLE", true)
            failureRef.get()?.let { throw TransportException(it, true) }
            val characteristic = characteristicRef.get() ?: throw TransportException("لا توجد خاصية كتابة BLE متوافقة", true)
            val supportsResponse = characteristic.properties and BluetoothGattCharacteristic.PROPERTY_WRITE != 0
            val writeType = if (supportsResponse) BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT else BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE
            onSending()
            var offset = 0
            while (offset < data.size) {
                val length = minOf(20, data.size - offset)
                val chunk = data.copyOfRange(offset, offset + length)
                writeStatusRef.set(BluetoothGatt.GATT_SUCCESS)
                if (supportsResponse) currentWriteLatch.set(CountDownLatch(1))
                val gatt = activeGatt ?: throw TransportException("انقطع اتصال BLE", sent > 0)
                val accepted = if (Build.VERSION.SDK_INT >= 33) {
                    gatt.writeCharacteristic(characteristic, chunk, writeType) == BluetoothStatusCodes.SUCCESS
                } else {
                    @Suppress("DEPRECATION")
                    characteristic.value = chunk
                    @Suppress("DEPRECATION")
                    characteristic.writeType = writeType
                    @Suppress("DEPRECATION")
                    gatt.writeCharacteristic(characteristic)
                }
                if (!accepted) throw TransportException("رفضت الطابعة حزمة BLE بعد $sent بايت", sent > 0)
                if (supportsResponse) {
                    if (currentWriteLatch.get()?.await(6, TimeUnit.SECONDS) != true || writeStatusRef.get() != BluetoothGatt.GATT_SUCCESS) {
                        throw TransportException("لم تؤكد الطابعة حزمة BLE بعد $sent بايت", sent > 0)
                    }
                } else Thread.sleep(25)
                sent += length
                offset += length
            }
            TransportSendResult(sent, connected)
        } catch (e: TransportException) { throw e }
        catch (e: Throwable) { throw TransportException(e.message ?: "فشل إرسال BLE", connected || sent > 0) }
        finally { try { activeGatt?.disconnect() } catch (_: Throwable) { }; try { activeGatt?.close() } catch (_: Throwable) { } }
    }

    private fun parseUuid(value: String): UUID = try { UUID.fromString(value) } catch (_: Throwable) { throw TransportException("يلزم إدخال UUID الخاص بخدمة وميزة BLE للطابعة") }

    @Suppress("MissingPermission")
    private fun bluetoothAdapter(): BluetoothAdapter? = (context.getSystemService(Context.BLUETOOTH_SERVICE) as? BluetoothManager)?.adapter ?: BluetoothAdapter.getDefaultAdapter()
}
