package com.debts.android

import android.content.Context

/** Reuses the existing secure file-save and FileProvider share implementations. */
class NativeExportAdapter(context: Context) {
    private val bridge = AndroidBridge(context.applicationContext, null)

    fun saveDataUrl(dataUrl: String, filename: String, mime: String): Boolean {
        return try {
            val result = org.json.JSONObject(bridge.saveFile(dataUrl, filename, mime))
            result.optBoolean("success", false)
        } catch (_: Exception) {
            false
        }
    }

    fun shareDataUrl(dataUrl: String, filename: String, mime: String, text: String = ""): Boolean =
        bridge.shareFile(dataUrl, filename, mime, text)

    fun shareText(text: String) = bridge.shareText(text)
}
