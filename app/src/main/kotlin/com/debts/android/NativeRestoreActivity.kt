package com.debts.android

import android.os.Bundle
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import org.json.JSONObject
import java.io.File
import java.security.MessageDigest

/**
 * Safe restore checkpoint: validates a local snapshot before mutation.
 * Actual replacement is intentionally not performed until all table-level
 * restore contracts are verified against the current schema.
 */
class NativeRestoreActivity : AppCompatActivity() {
    private lateinit var status: TextView
    private var lastValidation = ""

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val root = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(24, 28, 24, 24) }
        root.addView(TextView(this).apply { text = "التحقق من النسخ الاحتياطية"; textSize = 25f })
        status = TextView(this).apply { textSize = 15f; setPadding(0, 20, 0, 20) }
        root.addView(status)
        root.addView(Button(this).apply {
            text = "فحص أحدث نسخة قبل الاستعادة"
            setOnClickListener { validateLatest() }
        })
        root.addView(Button(this).apply {
            text = "مشاركة نتيجة التحقق"
            setOnClickListener {
                if (lastValidation.isBlank()) validateLatest()
                if (lastValidation.isNotBlank()) {
                    NativeExportAdapter(this@NativeRestoreActivity).shareText(lastValidation)
                    Toast.makeText(this@NativeRestoreActivity, "تم فتح خيارات المشاركة", Toast.LENGTH_SHORT).show()
                }
            }
        })
        setContentView(root)
        validateLatest()
    }

    private fun validateLatest() {
        val uid = NativeAuthSession(this).currentUserId()
        val files = listOf(File(filesDir, "noryx_backups"), File(filesDir, "debtix_backups"))
            .flatMap { it.listFiles()?.toList().orEmpty() }
            .filter { it.isFile && it.name.endsWith(".json") }
        val file = files.maxByOrNull { it.lastModified() }
        if (file == null) {
            lastValidation = "نتيجة تحقق Noryx\nلا توجد نسخة احتياطية محلية"
            status.text = "لا توجد نسخة احتياطية محلية"
            return
        }
        try {
            val json = JSONObject(file.readText())
            val sameUser = json.optString("userId") == uid
            val hasCustomers = json.optJSONArray("customers") != null
            val hasDebts = json.optJSONArray("debts") != null
            val hasPayments = json.optJSONArray("payments") != null
            val hasInvoices = json.optJSONArray("invoices") != null
            val hasPaymentMethods = json.optJSONArray("paymentMethods") != null
            val hasSettings = json.optJSONObject("settings") != null
            val version = json.optInt("version", 0)
            val valid = version >= 3 && sameUser && hasCustomers && hasDebts && hasPayments && hasInvoices && hasPaymentMethods && hasSettings
            val checksum = sha256(file.readBytes()).take(16)
            lastValidation = if (valid) {
                "نتيجة تحقق Noryx\nالنسخة صالحة للتحقق المتقدم\n${file.name}\nالإصدار: $version | SHA-256: $checksum\nهوية المستخدم: مطابقة\nالجداول الأساسية والإعدادات: موجودة\nلم يتم تعديل أي بيانات"
            } else {
                "نتيجة تحقق Noryx\nالنسخة تحتاج مراجعة ولا يمكن استعادتها بأمان\n${file.name}"
            }
            status.text = lastValidation
            Toast.makeText(this, if (valid) "تم التحقق بأمان" else "فشل التحقق", Toast.LENGTH_SHORT).show()
        } catch (_: Exception) {
            lastValidation = "نتيجة تحقق Noryx\nملف النسخة غير صالح أو تالف"
            status.text = lastValidation
        }
    }

    private fun sha256(bytes: ByteArray): String = MessageDigest.getInstance("SHA-256")
        .digest(bytes).joinToString("") { "%02x".format(it) }
}
