package com.debts.android.printing

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

/** Preferences are intentionally kept out of the account settings blob and cloud backup. */
class LocalPrinterSettingsStore(context: Context) {
    private val prefs = context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    @Synchronized
    fun readSettings(): JSONObject {
        return try { JSONObject(prefs.getString(KEY_SETTINGS, "{}") ?: "{}") }
        catch (_: Throwable) { JSONObject() }
    }

    @Synchronized
    fun saveSettings(input: String): Boolean {
        return try {
            val raw = JSONObject(input)
            val list = raw.optJSONArray("printers") ?: JSONArray()
            if (list.length() > MAX_PRINTERS) return false
            val cleanPrinters = JSONArray()
            val ids = HashSet<String>()
            for (i in 0 until list.length()) {
                val item = list.optJSONObject(i) ?: continue
                val profile = PrinterProfile.fromJson(item)
                if (profile.name.isBlank() || profile.transport !in PrinterProfile.TRANSPORTS || profile.protocol !in PrinterProfile.PROTOCOLS) return false
                if (profile.transport == "wifi_tcp" && !validHost(profile.address)) return false
                if (profile.transport == "bluetooth_spp" && !MAC.matches(profile.address)) return false
                if (profile.transport == "bluetooth_ble") {
                    if (!MAC.matches(profile.address) || !validUuid(profile.serviceUuid) || !validUuid(profile.writeCharacteristicUuid)) return false
                }
                if (profile.transport == "usb" && profile.usbVendorId < 0 && profile.usbProductId < 0) return false
                if (!ids.add(profile.id)) return false
                cleanPrinters.put(profile.toJson())
            }
            val defaultId = raw.optString("defaultPrinterId").takeIf { ids.contains(it) }.orEmpty()
            val mode = raw.optString("mode", "preview").takeIf { it == "direct" || it == "preview" } ?: "preview"
            val enabled = if (raw.has("enabled")) raw.optBoolean("enabled", false) else mode == "direct"
            val defaultProfile = (0 until cleanPrinters.length()).asSequence()
                .mapNotNull { cleanPrinters.optJSONObject(it) }
                .firstOrNull { it.optString("id") == defaultId }
            val inferredConnection = when (defaultProfile?.optString("transport")) {
                "wifi_tcp" -> "wifi"
                "usb" -> "usb"
                else -> "bluetooth"
            }
            val connectionType = raw.optString("connectionType").takeIf { it in setOf("bluetooth", "wifi", "usb") } ?: inferredConnection
            val paperSize = raw.optString("paperSize").lowercase().takeIf { it in setOf("58", "80", "a4") }
                ?: if (raw.optInt("paperWidthMm", 80) >= 80) "80" else "58"
            val clean = JSONObject()
                .put("printers", cleanPrinters)
                .put("defaultPrinterId", defaultId)
                .put("enabled", enabled)
                .put("connectionType", connectionType)
                .put("paperSize", paperSize)
                .put("mode", if (enabled) "direct" else "preview")
                .put("copies", raw.optInt("copies", 1).coerceIn(1, 5))
                .put("paperWidthMm", raw.optInt("paperWidthMm", 80).coerceIn(20, 500))
                .put("paperHeightMm", raw.optInt("paperHeightMm", 200).coerceIn(20, 1000))
                .put("orientation", raw.optString("orientation", "portrait").takeIf { it == "portrait" || it == "landscape" } ?: "portrait")
            prefs.edit().putString(KEY_SETTINGS, clean.toString()).commit()
        } catch (_: Throwable) { false }
    }

    fun profiles(): List<PrinterProfile> {
        val array = readSettings().optJSONArray("printers") ?: return emptyList()
        return (0 until array.length()).mapNotNull { i ->
            try { PrinterProfile.fromJson(array.getJSONObject(i)) } catch (_: Throwable) { null }
        }
    }

    fun profile(id: String): PrinterProfile? = profiles().firstOrNull { it.id == id }

    fun defaultProfile(): PrinterProfile? {
        val settings = readSettings()
        return profile(settings.optString("defaultPrinterId"))
    }

    @Synchronized
    fun createJob(documentName: String, printerId: String): PrintJobRecord {
        val now = System.currentTimeMillis()
        val record = PrintJobRecord(UUID.randomUUID().toString(), documentName.take(120), printerId, PrinterJobState.QUEUED, "", now, now)
        val jobs = readJobs().apply { put(record.toJson()) }
        while (jobs.length() > MAX_JOBS) jobs.remove(0)
        prefs.edit().putString(KEY_JOBS, jobs.toString()).commit()
        return record
    }

    @Synchronized
    fun updateJob(id: String, state: String, detail: String, bytesSent: Int = 0): PrintJobRecord? {
        val jobs = readJobs()
        for (i in 0 until jobs.length()) {
            val old = jobs.optJSONObject(i) ?: continue
            if (old.optString("id") != id) continue
            val next = PrintJobRecord(
                id = id,
                documentName = old.optString("documentName"),
                printerId = old.optString("printerId"),
                state = state,
                detail = detail.take(500),
                createdAt = old.optLong("createdAt"),
                updatedAt = System.currentTimeMillis(),
                bytesSent = bytesSent.coerceAtLeast(old.optInt("bytesSent"))
            )
            jobs.put(i, next.toJson())
            prefs.edit().putString(KEY_JOBS, jobs.toString()).commit()
            return next
        }
        return null
    }

    fun jobsJson(): String = readJobs().toString()

    private fun readJobs(): JSONArray = try { JSONArray(prefs.getString(KEY_JOBS, "[]") ?: "[]") } catch (_: Throwable) { JSONArray() }

    private fun validHost(value: String): Boolean = value.isNotBlank() && value.length <= 253 && !value.any { it.isWhitespace() || it == '\n' || it == '\r' }
    private fun validUuid(value: String): Boolean = try { UUID.fromString(value); true } catch (_: Throwable) { false }

    companion object {
        const val PREFS_NAME = "noryx_printer_local"
        private const val KEY_SETTINGS = "settings_json"
        private const val KEY_JOBS = "jobs_json"
        private const val MAX_PRINTERS = 25
        private const val MAX_JOBS = 100
        private val MAC = Regex("(?i)^[0-9a-f]{2}(:[0-9a-f]{2}){5}$")
    }
}
