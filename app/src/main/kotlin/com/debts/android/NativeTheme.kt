package com.debts.android

import android.content.Context
import android.graphics.Color
import org.json.JSONObject

/** Shared palette for staged Native screens; reads the existing app settings blob. */
object NativeTheme {
    fun dark(context: Context): Boolean = try {
        val raw = AndroidBridge(context.applicationContext, null).getAppSettings()
        JSONObject(raw).optString("theme", "light") == "dark"
    } catch (_: Exception) { false }

    fun background(isDark: Boolean) = if (isDark) Color.rgb(11, 20, 38) else Color.rgb(244, 247, 253)
    fun surface(isDark: Boolean) = if (isDark) Color.rgb(17, 26, 46) else Color.WHITE
    fun primaryText(isDark: Boolean) = if (isDark) Color.WHITE else Color.rgb(11, 42, 91)
    fun secondaryText(isDark: Boolean) = if (isDark) Color.rgb(217, 228, 245) else Color.DKGRAY
    fun accent(isDark: Boolean) = if (isDark) Color.rgb(27, 58, 91) else Color.rgb(11, 42, 91)
}
