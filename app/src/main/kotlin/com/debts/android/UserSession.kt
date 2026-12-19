package com.debts.android

import android.content.Context

/**
 * نقطة وصول موحّدة لمعرّف المستخدم الحالي (Firebase UID) من أي Activity
 * أو كلاس خارج AndroidBridge. تقرأ من نفس ملف SharedPreferences الذي
 * تكتب إليه AndroidBridge.setCurrentUser()، حتى تبقى كل شاشات التطبيق
 * (سواء المبنية بـ WebView أو Activities الأصلية القديمة) متفقة على نفس
 * المستخدم المسجّل دخوله ولا تختلط بيانات مستخدم بآخر.
 */
object UserSession {

    private const val PREFS_NAME = "debtix_session"
    private const val KEY_UID = "current_uid"
    const val GUEST_USER_ID = "guest"

    fun currentUserId(context: Context): String {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        return prefs.getString(KEY_UID, GUEST_USER_ID) ?: GUEST_USER_ID
    }
}
