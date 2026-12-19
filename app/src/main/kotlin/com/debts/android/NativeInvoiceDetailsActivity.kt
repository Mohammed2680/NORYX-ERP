package com.debts.android

import android.graphics.Paint
import android.graphics.pdf.PdfDocument
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.Base64
import android.view.Gravity
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import java.io.ByteArrayOutputStream
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

/** Read-only Native invoice details with the existing share contract. */
class NativeInvoiceDetailsActivity : AppCompatActivity() {
    private lateinit var shareText: String
    private var invoiceNumberForFile = ""
    private var invoiceDateForFile = ""
    private var displayNumberForFile = ""
    private var displayAmountForFile = ""
    private var displayDiscountForFile = ""
    private var displayDateForFile = ""
    private lateinit var saveSignatureButton: Button
    private val ioExecutor: ExecutorService = Executors.newSingleThreadExecutor()
    private val mainHandler = Handler(Looper.getMainLooper())
    @Volatile private var saveInFlight = false
    private var lifecycleGeneration = 0L

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val dark = NativeTheme.dark(this)
        val invoiceId = intent.getLongExtra("invoiceId", -1L)
        val number = intent.getStringExtra("number").orEmpty()
        val customer = intent.getStringExtra("customer").orEmpty()
        val amount = intent.getStringExtra("amount").orEmpty()
        val currencyCode = intent.getStringExtra("currencyCode").orEmpty()
        val status = intent.getStringExtra("status").orEmpty()
        val date = intent.getStringExtra("date").orEmpty()
        invoiceNumberForFile = number
        invoiceDateForFile = date
        val reason = intent.getStringExtra("reason").orEmpty()
        val type = intent.getStringExtra("type").orEmpty()
        val discount = intent.getStringExtra("discount").orEmpty()
        val dueDate = intent.getStringExtra("dueDate").orEmpty()
        val invoiceType = intent.getStringExtra("invoiceType").orEmpty()
        val signatureSaved = intent.getBooleanExtra("signatureSaved", false)
        val displayNumber = number.toWesternDigitsText()
        val displayAmount = amount.toWesternDoubleOrNull()?.let { formatNativeCurrencyAmount(it, currencyCode) } ?: amount.toWesternDigitsText()
        val displayDiscount = discount.toWesternDoubleOrNull()?.let { if (it == 0.0) "—" else formatNativeCurrencyAmount(it, currencyCode) } ?: discount.toWesternDigitsText()
        val displayDate = formatSystemDateText(date)
        val displayDueDate = if (dueDate.isBlank()) "" else formatSystemDateText(dueDate)
        displayNumberForFile = displayNumber
        displayAmountForFile = displayAmount
        displayDiscountForFile = displayDiscount
        displayDateForFile = displayDate
        shareText = "فاتورة رقم $displayNumber\nالعميل: $customer\nالمبلغ: $displayAmount\nالخصم: $displayDiscount\nالحالة: ${status.toWesternDigitsText()}\nالتاريخ: $displayDate\nالسداد: $displayDueDate\nنوع الفاتورة: $invoiceType\nالنوع: $type\nالبيان: $reason\nالتوقيع: ${if (signatureSaved) "محفوظ" else "غير محفوظ"}"

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(24, 28, 24, 24)
            setBackgroundColor(NativeTheme.background(dark))
        }
        root.addView(TextView(this).apply {
            text = "تفاصيل الفاتورة رقم $displayNumber"
            textSize = 25f
            gravity = Gravity.CENTER
            setTextColor(NativeTheme.primaryText(dark))
        }, LinearLayout.LayoutParams(-1, 70))
        root.addView(TextView(this).apply {
            text = shareText
            textSize = 18f
            setTextColor(NativeTheme.primaryText(dark))
            setPadding(18, 20, 18, 20)
            setBackgroundColor(NativeTheme.surface(dark))
        }, LinearLayout.LayoutParams(-1, -2))
        root.addView(TextView(this).apply {
            text = "حالة التوقيع: ${if (signatureSaved) "محفوظ مسبقاً" else "غير محفوظ"}"
            textSize = 16f
            setTextColor(NativeTheme.secondaryText(dark))
            setPadding(0, 12, 0, 4)
        })
        root.addView(TextView(this).apply {
            text = "توقيع العميل"
            textSize = 18f
            setTextColor(NativeTheme.primaryText(dark))
            setPadding(0, 18, 0, 8)
        })
        val signature = NativeSignatureView(this).apply {
            layoutParams = LinearLayout.LayoutParams(-1, 180)
        }
        root.addView(signature)
        root.addView(Button(this).apply {
            text = "مسح التوقيع"
            setOnClickListener { signature.clear() }
        }, LinearLayout.LayoutParams(-1, 50))
        saveSignatureButton = Button(this).apply {
            text = "حفظ توقيع العميل"
            setOnClickListener {
                val dataUrl = signature.toDataUrl()
                if (invoiceId < 0 || dataUrl == null) {
                    Toast.makeText(this@NativeInvoiceDetailsActivity, "ارسم التوقيع أولاً", Toast.LENGTH_SHORT).show()
                } else if (!saveInFlight) {
                    saveInFlight = true
                    saveSignatureButton.isEnabled = false
                    val generation = lifecycleGeneration
                    ioExecutor.execute {
                        val saved = try {
                            AndroidBridge(this@NativeInvoiceDetailsActivity, null).saveInvoiceSignature(invoiceId.toString(), dataUrl)
                        } catch (_: Throwable) {
                            false
                        }
                        mainHandler.post {
                            saveInFlight = false
                            if (isFinishing || isDestroyed || generation != lifecycleGeneration) return@post
                            saveSignatureButton.isEnabled = true
                            if (saved) {
                                NativeSyncCoordinator(this@NativeInvoiceDetailsActivity).requestFlush()
                                Toast.makeText(this@NativeInvoiceDetailsActivity, "تم حفظ التوقيع وطلب المزامنة", Toast.LENGTH_SHORT).show()
                            } else Toast.makeText(this@NativeInvoiceDetailsActivity, "تعذر حفظ التوقيع", Toast.LENGTH_SHORT).show()
                        }
                    }
                } else {
                    return@setOnClickListener
                }
            }
        }
        root.addView(saveSignatureButton, LinearLayout.LayoutParams(-1, 56))
        root.addView(Button(this).apply {
            text = "حفظ الفاتورة PDF"
            setOnClickListener { savePdf() }
        }, LinearLayout.LayoutParams(-1, 56))
        root.addView(Button(this).apply {
            text = "إرسال عبر واتساب"
            setOnClickListener {
                AndroidBridge(this@NativeInvoiceDetailsActivity, null).openWhatsapp(shareText)
                Toast.makeText(this@NativeInvoiceDetailsActivity, "تم فتح واتساب أو خيارات المشاركة", Toast.LENGTH_SHORT).show()
            }
        }, LinearLayout.LayoutParams(-1, 56))
        root.addView(Button(this).apply {
            text = "مشاركة الفاتورة"
            setOnClickListener {
                NativeExportAdapter(this@NativeInvoiceDetailsActivity).shareText(shareText)
                Toast.makeText(this@NativeInvoiceDetailsActivity, "تم فتح خيارات المشاركة", Toast.LENGTH_SHORT).show()
            }
        }, LinearLayout.LayoutParams(-1, 56))
        setContentView(ScrollView(this).apply { addView(root) })
    }

    private fun savePdf() {
        try {
            val year = invoiceDateForFile.toWesternDigitsText().take(4).toIntOrNull() ?: java.util.Calendar.getInstance().get(java.util.Calendar.YEAR)
            val serial = invoiceNumberForFile.toWesternDigitsText().filter { it.isDigit() }.toIntOrNull() ?: 0
            val filename = "RCV-${year}-${serial.toString().padStart(4, '0')}.pdf"
            val rows = listOf(
                listOf("رقم الفاتورة", displayNumberForFile),
                listOf("المبلغ", displayAmountForFile),
                listOf("الخصم", displayDiscountForFile),
                listOf("الحالة", intent.getStringExtra("status").orEmpty().toWesternDigitsText()),
                listOf("التاريخ", displayDateForFile),
                listOf("البيان", intent.getStringExtra("reason").orEmpty()),
                listOf("نوع الفاتورة", intent.getStringExtra("invoiceType").orEmpty())
            )
            val saved = DebtixPdfRenderer.save(this, "تفاصيل الفاتورة", customer = intent.getStringExtra("customer").orEmpty(), summary = listOf("الحالة" to intent.getStringExtra("status").orEmpty().toWesternDigitsText(), "المبلغ" to displayAmountForFile), table = DebtixPdfRenderer.Table(listOf("البند", "القيمة"), rows), filename = filename)
            Toast.makeText(this, if (saved) "تم حفظ PDF في مجلد Download/NORYX" else "تعذر حفظ PDF", Toast.LENGTH_LONG).show()
        } catch (_: Exception) {
            Toast.makeText(this, "تعذر إنشاء PDF", Toast.LENGTH_SHORT).show()
        }
    }

    override fun onDestroy() {
        lifecycleGeneration++
        ioExecutor.shutdown()
        super.onDestroy()
    }
}
