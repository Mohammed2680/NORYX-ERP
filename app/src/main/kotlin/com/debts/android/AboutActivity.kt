package com.debts.android

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.widget.Button
import android.widget.ImageView
import android.widget.TextView

class AboutActivity : Activity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // لا يوجد ViewBinding مفعّل في المشروع (نفس نمط MainActivity)
        // لذلك نستخدم findViewById مباشرة
        setContentView(R.layout.activity_about)

        val backButton = findViewById<Button>(R.id.backButton)
        val appLogo = findViewById<ImageView>(R.id.appLogo)
        val versionText = findViewById<TextView>(R.id.versionText)
        val privacyButton = findViewById<Button>(R.id.privacyButton)
        val contactButton = findViewById<Button>(R.id.contactButton)
        val rateButton = findViewById<Button>(R.id.rateButton)

        // تحميل شعار التطبيق بشكل صريح (بالإضافة إلى android:src في XML)
        appLogo.setImageResource(R.drawable.logo_circle2)

        // عرض رقم الإصدار الفعلي من PackageManager بدلاً من نص ثابت فقط
        try {
            @Suppress("DEPRECATION")
            val versionName = packageManager.getPackageInfo(packageName, 0).versionName
            versionText.text = "الإصدار: ${versionName ?: "1.3.5"}"
        } catch (e: Exception) {
            versionText.text = "الإصدار: 1.3.5"
        }

        // زر الرجوع
        backButton.setOnClickListener {
            finish()
        }

        // زر سياسة الخصوصية (عدّل الرابط حسب رابطك الفعلي)
        privacyButton.setOnClickListener {
            openUrlSafely("https://debtix.mtaltawaf.com/privacy")
        }

        // زر التواصل مع المطور
contactButton.setOnClickListener {
    try {
        val intent = Intent(
            Intent.ACTION_VIEW,
            Uri.parse("https://debtix.mtaltawaf.com/contact")
        )
        startActivity(intent)
    } catch (e: Exception) {
        // لا يوجد متصفح متاح على الجهاز
    }
}

        // زر تقييم التطبيق (يفتح صفحة التطبيق في متجر Google Play)
        rateButton.setOnClickListener {
            openUrlSafely("market://details?id=$packageName") {
                openUrlSafely("https://debtix.mtaltawaf.com/app")
            }
        }
    }

    /**
     * يفتح رابطاً في المتصفح/التطبيق المناسب بأمان.
     * إذا فشل الفتح (مثلاً لا يوجد متجر Play مثبت) ينفّذ onFailure إن وُجد.
     */
    private fun openUrlSafely(url: String, onFailure: (() -> Unit)? = null) {
        try {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)))
        } catch (e: Exception) {
            onFailure?.invoke()
        }
    }
}
