package com.debts.android

import android.content.Context
import android.provider.Settings
import java.security.MessageDigest
import java.util.UUID

/**
 * Stable, app-scoped logical device identity.
 *
 * The persisted value is retained for upgrades/logout. On a fresh install we
 * derive an opaque ID from Android's app-scoped ANDROID_ID, which normally
 * survives uninstall/reinstall for the same signing key and Android user.
 * No hardware identifiers (IMEI, serial, MAC, or phone number) are used.
 */
object DeviceIdentity {
    private const val PREFS = "debtix_session"
    private const val KEY = "device_id"

    @Synchronized
    fun resolve(context: Context): String {
        val prefs = context.applicationContext.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
        val existing = prefs.getString(KEY, null)?.trim()
        if (!existing.isNullOrEmpty()) return existing

        val androidId = runCatching {
            Settings.Secure.getString(context.contentResolver, Settings.Secure.ANDROID_ID)
        }.getOrNull()?.trim().orEmpty()
        val generated = if (androidId.isNotEmpty() && androidId != "9774d56d682e549c") {
            "android-" + sha256("com.debts.android:$androidId").take(32)
        } else {
            // Fallback is installation-scoped when Android cannot provide a
            // usable scoped identifier; this is safer than guessing identity.
            "install-" + UUID.randomUUID().toString()
        }
        prefs.edit().putString(KEY, generated).commit()
        return generated
    }

    private fun sha256(value: String): String {
        val digest = MessageDigest.getInstance("SHA-256").digest(value.toByteArray(Charsets.UTF_8))
        return digest.joinToString("") { "%02x".format(it) }
    }
}
