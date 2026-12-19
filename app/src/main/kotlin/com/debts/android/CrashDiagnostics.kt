package com.debts.android

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.widget.Toast
import java.io.PrintWriter
import java.io.StringWriter
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/** Stores a sanitized crash report locally and exposes an explicit user-controlled share action. */
object CrashDiagnostics {
    private const val PREFS = "debtix_crash_diagnostics"
    private const val REPORT_KEY = "last_report"
    const val REPORT_RECIPIENT = "mtaltawaf23@gmail.com"

    fun record(context: Context, thread: Thread, throwable: Throwable) {
        val stack = StringWriter().also { writer -> throwable.printStackTrace(PrintWriter(writer)) }.toString()
        val report = buildString {
            appendLine("Noryx crash report")
            appendLine("وقت التعطل: ${SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.US).format(Date())}")
            appendLine("إصدار Android: ${Build.VERSION.RELEASE} (SDK ${Build.VERSION.SDK_INT})")
            appendLine("الجهاز: ${Build.MANUFACTURER} ${Build.MODEL}")
            appendLine("الخيط: ${thread.name}")
            appendLine("آخر شاشة مسجلة: ${context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("last_screen", "غير محددة")}")
            appendLine()
            appendLine("الاستثناء:")
            append(stack.take(12000))
        }
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString(REPORT_KEY, report).commit()
    }

    fun markScreen(context: Context, screen: String) {
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("last_screen", screen.take(120)).apply()
    }

    fun hasReport(context: Context): Boolean =
        !context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(REPORT_KEY, null).isNullOrBlank()

    fun shareLastReport(context: Context): Boolean {
        val report = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString(REPORT_KEY, null)
        if (report.isNullOrBlank()) {
            Toast.makeText(context, "لا يوجد تقرير تعطل محفوظ", Toast.LENGTH_SHORT).show()
            return false
        }
        val emailIntent = Intent(Intent.ACTION_SENDTO).apply {
            data = Uri.parse("mailto:$REPORT_RECIPIENT")
            putExtra(Intent.EXTRA_SUBJECT, "تقرير تعطل Noryx")
            putExtra(Intent.EXTRA_TEXT, report)
        }
        return try {
            context.startActivity(Intent.createChooser(emailIntent, "إرسال تقرير التعطل"))
            true
        } catch (_: Exception) {
            val shareIntent = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                putExtra(Intent.EXTRA_EMAIL, arrayOf(REPORT_RECIPIENT))
                putExtra(Intent.EXTRA_SUBJECT, "تقرير تعطل Noryx")
                putExtra(Intent.EXTRA_TEXT, report)
            }
            try {
                context.startActivity(Intent.createChooser(shareIntent, "مشاركة تقرير التعطل"))
                true
            } catch (_: Exception) {
                Toast.makeText(context, "لا يوجد تطبيق بريد أو مشاركة متاح", Toast.LENGTH_LONG).show()
                false
            }
        }
    }
}
