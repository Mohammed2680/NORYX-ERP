package com.debts.android.printing

import org.json.JSONObject
import java.util.UUID

/** Device-local printer configuration. Addresses and printer identifiers are never cloud-synced. */
data class PrinterProfile(
    val id: String = UUID.randomUUID().toString(),
    val name: String,
    val transport: String,
    val protocol: String = "escpos",
    val address: String = "",
    val port: Int = 9100,
    val paperWidthMm: Int = 58,
    val widthDots: Int = 384,
    val serviceUuid: String = "",
    val writeCharacteristicUuid: String = "",
    val usbVendorId: Int = -1,
    val usbProductId: Int = -1,
    val cutAfterPrint: Boolean = false
) {
    fun toJson(): JSONObject = JSONObject()
        .put("id", id)
        .put("name", name)
        .put("transport", transport)
        .put("protocol", protocol)
        .put("address", address)
        .put("port", port)
        .put("paperWidthMm", paperWidthMm)
        .put("widthDots", widthDots)
        .put("serviceUuid", serviceUuid)
        .put("writeCharacteristicUuid", writeCharacteristicUuid)
        .put("usbVendorId", usbVendorId)
        .put("usbProductId", usbProductId)
        .put("cutAfterPrint", cutAfterPrint)

    companion object {
        val TRANSPORTS = setOf("android_print", "bluetooth_spp", "bluetooth_ble", "wifi_tcp", "usb")
        val PROTOCOLS = setOf("android", "escpos", "zpl", "tspl")

        fun fromJson(json: JSONObject): PrinterProfile {
            val widthMm = json.optInt("paperWidthMm", 58).coerceIn(20, 500)
            return PrinterProfile(
                id = json.optString("id").ifBlank { UUID.randomUUID().toString() },
                name = json.optString("name", "NORYX Printer").take(80),
                transport = json.optString("transport", "wifi_tcp"),
                protocol = json.optString("protocol", "escpos"),
                address = json.optString("address").take(255),
                port = json.optInt("port", 9100).coerceIn(1, 65535),
                paperWidthMm = widthMm,
                widthDots = json.optInt("widthDots", if (widthMm <= 58) 384 else 576).coerceIn(128, 2048),
                serviceUuid = json.optString("serviceUuid").take(50),
                writeCharacteristicUuid = json.optString("writeCharacteristicUuid").take(50),
                usbVendorId = json.optInt("usbVendorId", -1),
                usbProductId = json.optInt("usbProductId", -1),
                cutAfterPrint = json.optBoolean("cutAfterPrint", false)
            )
        }
    }
}

data class PrintJobRecord(
    val id: String,
    val documentName: String,
    val printerId: String,
    val state: String,
    val detail: String,
    val createdAt: Long,
    val updatedAt: Long,
    val bytesSent: Int = 0
) {
    fun toJson(): JSONObject = JSONObject()
        .put("id", id)
        .put("documentName", documentName)
        .put("printerId", printerId)
        .put("state", state)
        .put("detail", detail)
        .put("createdAt", createdAt)
        .put("updatedAt", updatedAt)
        .put("bytesSent", bytesSent)
}

object PrinterJobState {
    const val QUEUED = "queued"
    const val CONNECTING = "connecting"
    const val CONNECTED = "connected"
    const val DEVICE_DETECTED = "device_detected"
    const val SENDING = "sending"
    const val SENT_UNCONFIRMED = "sent_unconfirmed"
    const val COMPLETED = "completed"
    const val FAILED = "failed"
    const val CANCELLED = "cancelled"
    const val OUTCOME_UNKNOWN = "outcome_unknown"
}
