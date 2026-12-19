package com.debts.android

import android.graphics.Color
import android.os.Bundle
import android.view.Gravity
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import java.io.File

/** Stage acceptance screen; read-only and safe for testing before Native launcher promotion. */
class NativeVerificationActivity : AppCompatActivity() {
    private lateinit var report: TextView
    private lateinit var repository: NativeDataRepository
    private var reportText = ""

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        repository = NativeDataRepository(this)
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(24, 28, 24, 24)
            setBackgroundColor(Color.rgb(244, 247, 253))
        }
        root.addView(TextView(this).apply {
            text = "تحقق Stage 22"
            textSize = 26f
            gravity = Gravity.CENTER
            setTextColor(Color.rgb(11, 42, 91))
        }, LinearLayout.LayoutParams(-1, 64))
        report = TextView(this).apply {
            textSize = 15f
            setTextColor(Color.rgb(11, 42, 91))
            setPadding(16, 16, 16, 16)
        }
        root.addView(report, LinearLayout.LayoutParams(-1, 0, 1f))
        root.addView(Button(this).apply {
            text = "تحديث تقرير التحقق"
            setOnClickListener { refresh() }
        }, LinearLayout.LayoutParams(-1, 56))
        root.addView(Button(this).apply {
            text = "مشاركة تقرير التحقق"
            setOnClickListener {
                if (reportText.isBlank()) refresh()
                NativeExportAdapter(this@NativeVerificationActivity).shareText(reportText)
                Toast.makeText(this@NativeVerificationActivity, "تم فتح خيارات المشاركة", Toast.LENGTH_SHORT).show()
            }
        }, LinearLayout.LayoutParams(-1, 56))
        root.addView(Button(this).apply {
            text = "طلب مزامنة الآن"
            setOnClickListener {
                val ok = NativeSyncCoordinator(this@NativeVerificationActivity).requestFlush()
                report.text = report.text.toString() + "\n\nطلب المزامنة: ${if (ok) "تم" else "تعذر الطلب"}"
            }
        }, LinearLayout.LayoutParams(-1, 56))
        setContentView(ScrollView(this).apply { addView(root) })
        refresh()
    }

    private fun refresh() {
        val uid = NativeAuthSession(this).currentUserId()
        val integrity = repository.checkIntegrity(uid)
        val backups = File(filesDir, "debtix_backups").listFiles()?.filter { it.isFile }?.sortedByDescending { it.lastModified() }.orEmpty()
        val lines = SyncDiagnostics.read(this).lines().takeLast(8).joinToString("\n")
        reportText = buildString {
            append("تقرير قبول Stage 22\n")
            append("الوضع الحالي: ").append(if (NativeTheme.dark(this@NativeVerificationActivity)) "ليلي" else "نهاري").append("\n")
            append("المستخدم الحالي: ").append(uid.take(12)).append("\n")
            append("سلامة قاعدة البيانات: ").append(if (integrity["integrityOk"] == true) "سليمة" else "تحتاج مراجعة").append("\n")
            append("العملاء: ").append(integrity["customers"] ?: 0).append(" | الديون: ").append(integrity["debts"] ?: 0).append("\n")
            append("الدفعات: ").append(integrity["payments"] ?: 0).append(" | الفواتير: ").append(integrity["invoices"] ?: 0).append("\n")
            append("النسخ المحلية: ").append(backups.size).append("\n")
            if (backups.isNotEmpty()) append("آخر نسخة: ").append(backups.first().name).append("\n")
            append("\nآخر سجلات المزامنة:\n").append(lines.ifBlank { "لا توجد سجلات بعد" })
        }
        report.text = reportText
    }
}
