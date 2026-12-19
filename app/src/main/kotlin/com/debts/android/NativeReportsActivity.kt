package com.debts.android

import android.graphics.Color
import android.graphics.Paint
import android.graphics.pdf.PdfDocument
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.Base64
import android.view.Gravity
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import java.io.ByteArrayOutputStream
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Locale
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

/** Native reports foundation; calculations use the existing transaction contract. */
class NativeReportsActivity : AppCompatActivity() {
    private lateinit var body: LinearLayout
    private val dateFormat = SimpleDateFormat("yyyy/MM/dd", Locale.US)
    private var lastReportText = ""
    private var currentRange = "monthly"
    private var isDark = false
    private val reportExecutor: ExecutorService = Executors.newSingleThreadExecutor()
    private val mainHandler = Handler(Looper.getMainLooper())
    private var renderGeneration = 0L

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        isDark = NativeTheme.dark(this)
        setContentView(buildContent())
        render("monthly")
    }

    override fun onResume() {
        super.onResume()
        if (::body.isInitialized) isDark = NativeTheme.dark(this)
    }

    override fun onDestroy() {
        renderGeneration++
        reportExecutor.shutdownNow()
        super.onDestroy()
    }

    private fun buildContent(): LinearLayout = LinearLayout(this).apply {
        orientation = LinearLayout.VERTICAL
        setPadding(24, 28, 24, 24)
        setBackgroundColor(NativeTheme.background(isDark))
        val title = TextView(this@NativeReportsActivity).apply {
            text = "التقارير"
            gravity = Gravity.CENTER
            textSize = 28f
            setTextColor(NativeTheme.primaryText(isDark))
        }
        addView(title, LinearLayout.LayoutParams(-1, 64))
        val filters = LinearLayout(this@NativeReportsActivity).apply { orientation = LinearLayout.HORIZONTAL }
        listOf("daily" to "يومي", "weekly" to "أسبوعي", "monthly" to "شهري", "yearly" to "سنوي").forEach { (key, label) ->
            val button = android.widget.Button(this@NativeReportsActivity).apply {
                text = label
                setOnClickListener { render(key) }
                layoutParams = LinearLayout.LayoutParams(0, 54, 1f)
            }
            filters.addView(button)
        }
        addView(filters)
        addView(android.widget.Button(this@NativeReportsActivity).apply {
            text = "حفظ التقرير PDF"
            setOnClickListener { savePdf() }
        }, LinearLayout.LayoutParams(-1, 54))
        addView(android.widget.Button(this@NativeReportsActivity).apply {
            text = "مشاركة التقرير"
            setOnClickListener {
                if (lastReportText.isBlank()) render("monthly")
                NativeExportAdapter(this@NativeReportsActivity).shareText(lastReportText)
            }
        }, LinearLayout.LayoutParams(-1, 54))
        addView(android.widget.Button(this@NativeReportsActivity).apply {
            text = "إرسال التقرير عبر واتساب"
            setOnClickListener {
                if (lastReportText.isBlank()) render("monthly")
                AndroidBridge(this@NativeReportsActivity, null).openWhatsapp(lastReportText)
            }
        }, LinearLayout.LayoutParams(-1, 54))
        body = LinearLayout(this@NativeReportsActivity).apply { orientation = LinearLayout.VERTICAL }
        addView(body, LinearLayout.LayoutParams(-1, 0, 1f))
    }

    private fun render(range: String) {
        if (!::body.isInitialized || isFinishing || isDestroyed) return
        currentRange = range
        val start = Calendar.getInstance()
        when (range) {
            "daily" -> start.set(Calendar.HOUR_OF_DAY, 0)
            "weekly" -> start.add(Calendar.DAY_OF_YEAR, -7)
            "monthly" -> start.set(Calendar.DAY_OF_MONTH, 1)
            "yearly" -> { start.set(Calendar.MONTH, 0); start.set(Calendar.DAY_OF_MONTH, 1) }
        }
        val startText = dateFormat.format(start.time)
        // The old implementation used only a lower bound (date >= startText).
        // Keep that behavior exactly while still binding an explicit upper bound.
        val endText = "9999/12/31"
        val startDisplay = formatSystemDateText(startText)
        val uid = NativeAuthSession(this).currentUserId()
        val generation = ++renderGeneration
        reportExecutor.execute {
            val repository = NativeDataRepository(applicationContext)
            val summary = try {
                repository.reportSummary(uid, startText, endText)
            } finally {
                repository.close()
            }
            mainHandler.post {
                if (isFinishing || isDestroyed || generation != renderGeneration || range != currentRange) return@post
                val debtText = formatNativeCurrencyBalances(summary.debtByCurrency)
                val paymentText = formatNativeCurrencyBalances(summary.paymentByCurrency)
                val remainingByCurrency = (summary.debtByCurrency.keys + summary.paymentByCurrency.keys)
                    .associateWith { code -> (summary.debtByCurrency[code] ?: 0.0) - (summary.paymentByCurrency[code] ?: 0.0) }
                val remainingText = formatNativeCurrencyBalances(remainingByCurrency)
                lastReportText = "تقرير نوريكس ($range)\nالفترة منذ: $startDisplay\nإجمالي الديون: $debtText\nإجمالي المدفوعات: $paymentText\nالمتبقي: $remainingText\nعدد عمليات الدين: ${summary.debtCount.toString().toWesternDigitsText()}\nعدد عمليات السداد: ${summary.paymentCount.toString().toWesternDigitsText()}"
                body.removeAllViews()
                metric("إجمالي الديون", debtText)
                metric("إجمالي المدفوعات", paymentText)
                metric("المتبقي", remainingText)
                metric("عدد عمليات الدين", summary.debtCount.toString().toWesternDigitsText())
                metric("عدد عمليات السداد", summary.paymentCount.toString().toWesternDigitsText())
            }
        }
    }

    private fun savePdf() {
        if (lastReportText.isBlank()) render("monthly")
        try {
            val lines = lastReportText.lines()
            val rows = lines.drop(2).filter { it.contains(":") }.map { line ->
                val split = line.split(":", limit = 2)
                listOf(split[0], split.getOrElse(1) { "" }.trim())
            }
            val saved = DebtixPdfRenderer.save(
                this,
                title = "التقارير",
                subtitle = "الفترة: $currentRange",
                summary = rows.take(4).map { it[0] to it[1] },
                table = DebtixPdfRenderer.Table(listOf("البيان", "القيمة"), rows),
                filename = "debtix-report-${System.currentTimeMillis()}.pdf"
            )
            android.widget.Toast.makeText(this, if (saved) "تم حفظ التقرير PDF في Download/NORYX" else "تعذر حفظ التقرير", android.widget.Toast.LENGTH_LONG).show()
        } catch (_: Exception) {
            android.widget.Toast.makeText(this, "تعذر إنشاء التقرير PDF", android.widget.Toast.LENGTH_SHORT).show()
        }
    }

    private fun metric(label: String, value: String) {
        body.addView(TextView(this).apply {
            text = "$label\n$value"
            textSize = 19f
            setTextColor(Color.WHITE)
            setPadding(22, 18, 22, 18)
            setBackgroundColor(NativeTheme.accent(isDark))
            val params = LinearLayout.LayoutParams(-1, LinearLayout.LayoutParams.WRAP_CONTENT)
            params.setMargins(0, 10, 0, 0)
            layoutParams = params
        })
    }
}
