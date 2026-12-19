package com.debts.android

import android.content.Intent
import android.os.Bundle
import android.util.Base64
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import java.io.File

/** Native local backup controls over the existing non-destructive snapshot manager. */
class NativeBackupActivity : AppCompatActivity() {
    private lateinit var status: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val root = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(24, 28, 24, 24) }
        root.addView(TextView(this).apply { text = "النسخ الاحتياطي والاستعادة"; textSize = 25f })
        status = TextView(this).apply { textSize = 15f; setPadding(0, 20, 0, 20) }
        root.addView(status)
        root.addView(Button(this).apply {
            text = "إنشاء نسخة احتياطية محلية"
            setOnClickListener {
                val result = AutoBackupManager.createLocalSnapshot(this@NativeBackupActivity, NativeAuthSession(this@NativeBackupActivity).currentUserId())
                Toast.makeText(this@NativeBackupActivity, if (result != null) "تم إنشاء النسخة الاحتياطية" else "تعذر إنشاء النسخة", Toast.LENGTH_SHORT).show()
                refresh()
            }
        })
        root.addView(Button(this).apply {
            text = "مشاركة آخر نسخة احتياطية"
            setOnClickListener { shareLatestBackup() }
        })
        root.addView(Button(this).apply {
            text = "التحقق من نسخة قبل الاستعادة"
            setOnClickListener { startActivity(Intent(this@NativeBackupActivity, NativeRestoreActivity::class.java)) }
        })
        root.addView(Button(this).apply {
            text = "فحص سلامة البيانات"
            setOnClickListener {
                val report = DatabaseHelper(this@NativeBackupActivity).checkIntegrity(NativeAuthSession(this@NativeBackupActivity).currentUserId())
                val integrity = report["integrityOk"] == true
                val customers = report["customers"]
                val debts = report["debts"]
                val payments = report["payments"]
                val invoices = report["invoices"]
                status.text = "SQLite: ${if (integrity) "سليم" else "يحتاج مراجعة"}\n" +
                    "العملاء: $customers | الديون: $debts\n" +
                    "الدفعات: $payments | الفواتير: $invoices"
            }
        })
        setContentView(root)
        refresh()
    }

    private fun shareLatestBackup() {
        val latest = listOf(File(filesDir, "noryx_backups"), File(filesDir, "debtix_backups"))
            .flatMap { it.listFiles()?.toList().orEmpty() }
            .filter { it.isFile && it.name.endsWith(".json") }
            .maxByOrNull { it.lastModified() }
        if (latest == null) {
            Toast.makeText(this, "لا توجد نسخة احتياطية للمشاركة", Toast.LENGTH_SHORT).show()
            return
        }
        try {
            val data = "data:application/json;base64," + Base64.encodeToString(latest.readBytes(), Base64.NO_WRAP)
            val ok = NativeExportAdapter(this).shareDataUrl(data, latest.name, "application/json", "نسخة احتياطية من Noryx")
            Toast.makeText(this, if (ok) "تم فتح خيارات مشاركة النسخة" else "تعذر مشاركة النسخة", Toast.LENGTH_SHORT).show()
        } catch (_: Exception) {
            Toast.makeText(this, "تعذر قراءة النسخة الاحتياطية", Toast.LENGTH_SHORT).show()
        }
    }

    private fun refresh() {
        val files = listOf(File(filesDir, "noryx_backups"), File(filesDir, "debtix_backups"))
            .flatMap { it.listFiles()?.toList().orEmpty() }
            .filter { it.isFile && it.name.endsWith(".json") }
            .sortedByDescending { it.lastModified() }
        status.text = if (files.isEmpty()) "لا توجد نسخ محلية" else files.joinToString("\n") { "• ${it.name} (${it.length()} bytes)" }
    }
}
