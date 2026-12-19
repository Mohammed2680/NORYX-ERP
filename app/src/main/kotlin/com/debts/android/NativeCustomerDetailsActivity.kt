package com.debts.android

import android.app.AlertDialog
import android.content.Intent
import android.graphics.Color
import android.graphics.BitmapFactory
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.pdf.PdfDocument
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.Base64
import android.view.Gravity
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.PopupMenu
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import android.widget.TextView
import android.widget.Toast
import android.text.InputType
import androidx.appcompat.app.AppCompatActivity
import java.io.ByteArrayOutputStream
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors
import org.json.JSONObject

/** Native customer details and transaction history over the existing repository. */
class NativeCustomerDetailsActivity : AppCompatActivity() {
    private lateinit var repository: NativeDataRepository
    private lateinit var body: LinearLayout
    private var customerId: Int = -1
    private var customerName: String = ""
    private var customerPhone: String = ""
    private var customerAddress: String = ""
    private var customerNotes: String = ""
    private lateinit var transactionList: RecyclerView
    private lateinit var transactionAdapter: NativeTransactionAdapter
    private val ioExecutor: ExecutorService = Executors.newSingleThreadExecutor()
    private val mainHandler = Handler(Looper.getMainLooper())
    private var renderGeneration = 0L
    private var isDirty = true
    private var statementText = ""

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        repository = NativeDataRepository(this)
        // Accept the corrected contract and the legacy key for rollback compatibility.
        customerId = intent.getIntExtra("customerId", intent.getIntExtra("id", -1))
        customerName = intent.getStringExtra("name").orEmpty()
        customerPhone = intent.getStringExtra("phone").orEmpty()
        loadCustomerIdentity()
        setContentView(buildContent())
        render()
    }

    private fun loadCustomerIdentity() {
        if (customerId < 0) return
        try {
            val cursor = DatabaseHelper(this).getCustomer(NativeAuthSession(this).currentUserId(), customerId)
            cursor.use {
                if (it.moveToFirst()) {
                    customerName = it.getString(it.getColumnIndexOrThrow("name")) ?: customerName
                    customerPhone = it.getString(it.getColumnIndexOrThrow("phone")) ?: customerPhone
                    customerAddress = it.getString(it.getColumnIndexOrThrow("address")) ?: ""
                    customerNotes = it.getString(it.getColumnIndexOrThrow("notes")) ?: ""
                }
            }
        } catch (_: Throwable) { }
    }

    private fun buildContent(): LinearLayout {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(24, 28, 24, 24)
            setBackgroundColor(Color.rgb(244, 247, 253))
        }
        root.addView(TextView(this).apply {
            text = customerName
            textSize = 27f
            gravity = Gravity.CENTER
            setTextColor(Color.rgb(11, 42, 91))
        }, LinearLayout.LayoutParams(-1, 60))
        root.addView(TextView(this).apply {
            text = customerPhone
            textSize = 15f
            gravity = Gravity.CENTER
            setTextColor(Color.DKGRAY)
        }, LinearLayout.LayoutParams(-1, 36))

        val actions = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        actions.addView(Button(this).apply {
            text = "دين جديد"
            setOnClickListener {
                this@NativeCustomerDetailsActivity.isDirty = true
                startActivity(Intent(this@NativeCustomerDetailsActivity, NativeDebtActivity::class.java).apply {
                    putExtra("customerId", customerId)
                    putExtra("name", customerName)
                })
            }
        }, LinearLayout.LayoutParams(0, 54, 1f))
        actions.addView(Button(this).apply {
            text = "دفعة"
            setOnClickListener {
                this@NativeCustomerDetailsActivity.isDirty = true
                startActivity(Intent(this@NativeCustomerDetailsActivity, NativePaymentActivity::class.java).apply {
                    putExtra("customerId", customerId)
                    putExtra("name", customerName)
                    putExtra("phone", customerPhone)
                })
            }
        }, LinearLayout.LayoutParams(0, 54, 1f))
        root.addView(actions)

        body = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        root.addView(body, LinearLayout.LayoutParams(-1, 0, 1f))
        return root
    }

    private fun render() {
        if (customerId < 0 || !::body.isInitialized) return
        val uid = NativeAuthSession(this).currentUserId()
        val generation = ++renderGeneration
        isDirty = false
        ioExecutor.execute {
            val transactions = repository.transactions(uid, customerId)
            val balanceByCurrency = transactions.groupBy { normalizeNativeCurrencyCode(it.currencyCode) }.mapValues { (_, items) -> items.sumOf { if (it.type == "debt") it.amount - it.discount else -it.amount } }
            val displayBalance = formatNativeCurrencyBalances(balanceByCurrency)
            val statement = buildString {
                append("كشف حساب العميل\nالعميل: $customerName\nالهاتف: $customerPhone\nالرصيد الحالي: $displayBalance\n\n")
                transactions.forEach { tx ->
                    val displayDate = formatSystemDateText(tx.date)
                    append(if (tx.type == "debt") "+ " else "− ").append(formatNativeCurrencyAmount(tx.amount, tx.currencyCode)).append(" — ").append(tx.reason.ifBlank { "بدون وصف" }).append(" — ").append(displayDate).append("\n")
                }
            }
            mainHandler.post {
                if (isFinishing || isDestroyed || generation != renderGeneration) return@post
                statementText = statement
                body.removeAllViews()
                body.addView(TextView(this).apply {
                    text = "الرصيد الحالي: $displayBalance"
                    textSize = 21f
                    setTextColor(Color.WHITE)
                    setPadding(22, 20, 22, 20)
                    setBackgroundColor(Color.rgb(11, 42, 91))
                }, LinearLayout.LayoutParams(-1, LinearLayout.LayoutParams.WRAP_CONTENT))
                body.addView(Button(this).apply {
                    text = "مشاركة كشف الحساب"
                    setOnClickListener {
                        NativeExportAdapter(this@NativeCustomerDetailsActivity).shareText(statementText)
                        Toast.makeText(this@NativeCustomerDetailsActivity, "تم فتح خيارات المشاركة", Toast.LENGTH_SHORT).show()
                    }
                }, LinearLayout.LayoutParams(-1, 56))
                body.addView(Button(this).apply {
                    text = "إرسال كشف الحساب عبر واتساب"
                    setOnClickListener { AndroidBridge(this@NativeCustomerDetailsActivity, null).openWhatsapp(statementText) }
                }, LinearLayout.LayoutParams(-1, 56))
                body.addView(Button(this).apply {
                    text = "حفظ كشف الحساب PDF"
                    setOnClickListener { saveStatementPdf(transactions) }
                }, LinearLayout.LayoutParams(-1, 56))
                body.addView(TextView(this).apply {
                    text = if (transactions.isEmpty()) "لا توجد معاملات بعد" else "سجل المعاملات"
                    textSize = 20f
                    setTextColor(Color.rgb(11, 42, 91))
                    setPadding(0, 20, 0, 10)
                })
                transactionAdapter = NativeTransactionAdapter(::editTransaction, ::confirmDelete)
                transactionAdapter.submitItems(transactions)
                transactionList = RecyclerView(this).apply {
                    layoutManager = LinearLayoutManager(this@NativeCustomerDetailsActivity)
                    adapter = transactionAdapter
                }
                body.addView(transactionList, LinearLayout.LayoutParams(-1, 0, 1f))
            }
        }
    }

    private fun editTransaction(tx: NativeTransaction) {
        val fields = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(32, 8, 32, 0) }
        val currency = TextView(this).apply { text = "العملة: ${nativeCurrencySymbol(tx.currencyCode)}"; setTextColor(Color.DKGRAY); setPadding(8, 8, 8, 8) }
        val amount = EditText(this).apply { hint = "المبلغ"; setText(tx.amount.toString()); inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_FLAG_DECIMAL }
        val reason = EditText(this).apply { hint = "السبب"; setText(tx.reason) }
        val date = EditText(this).apply { hint = "DD/MM/YYYY"; setText(formatSystemDateText(tx.date)); inputType = InputType.TYPE_CLASS_NUMBER }
        val discount = EditText(this).apply { hint = "الخصم"; setText(if (tx.discount == 0.0) "" else tx.discount.toString()); inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_FLAG_DECIMAL; visibility = if (tx.type == "debt") android.view.View.VISIBLE else android.view.View.GONE }
        InputProtection.attach(amount, InputProtection.Kind.DECIMAL)
        InputProtection.attach(reason, InputProtection.Kind.TEXT)
        InputProtection.attach(date, InputProtection.Kind.DATE)
        InputProtection.attach(discount, InputProtection.Kind.DECIMAL)
        fields.addView(amount); fields.addView(reason); fields.addView(date); fields.addView(discount)
        AlertDialog.Builder(this).setTitle(if (tx.type == "debt") "تعديل الدين" else "تعديل السداد").setView(fields)
            .setNegativeButton("إلغاء", null)
            .setPositiveButton("حفظ") { _, _ ->
                val value = amount.text.toString().toWesternDoubleOrNull()
                val newDiscount = discount.text.toString().toWesternDoubleOrNull() ?: 0.0
                if (value == null || value <= 0.0 || newDiscount < 0.0 || newDiscount > value || date.text.toString().trim().isBlank()) {
                    Toast.makeText(this, "بيانات التعديل غير صحيحة", Toast.LENGTH_SHORT).show()
                    return@setPositiveButton
                }
                val newReason = reason.text.toString().trim()
                val newDate = date.text.toString().trim()
                val storageDate = try {
                    val parser = java.text.SimpleDateFormat("dd/MM/yyyy", java.util.Locale.US).apply { isLenient = false }
                    val parsed = parser.parse(newDate)
                        ?: throw IllegalArgumentException("Invalid date")
                    java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(parsed)
                } catch (_: Exception) {
                    Toast.makeText(this, "صيغة التاريخ غير صحيحة", Toast.LENGTH_SHORT).show()
                    return@setPositiveButton
                }
                ioExecutor.execute {
                    val ok = if (tx.type == "debt") repository.updateDebt(tx.id.toLong(), value, newReason, storageDate, newDiscount)
                    else repository.updatePayment(tx.id.toLong(), value, newReason, storageDate)
                    mainHandler.post {
                        if (isFinishing || isDestroyed) return@post
                        if (ok) { NativeSyncCoordinator(this).requestFlush(); isDirty = true; Toast.makeText(this, "تم التعديل وطلب المزامنة", Toast.LENGTH_SHORT).show(); render() }
                        else Toast.makeText(this, "تعذر تعديل العملية", Toast.LENGTH_SHORT).show()
                    }
                }
            }.show()
    }

    private fun confirmDelete(tx: NativeTransaction) {
        AlertDialog.Builder(this)
            .setTitle("تأكيد الحذف")
            .setMessage("سيتم حذف هذه العملية من صفحة العميل وطلب مزامنة الحذف على الأجهزة الأخرى. هل تريد المتابعة؟")
            .setNegativeButton("إلغاء", null)
            .setPositiveButton("حذف") { _, _ ->
                ioExecutor.execute {
                    val ok = if (tx.type == "debt") repository.deleteDebt(tx.id.toLong()) else repository.deletePayment(tx.id.toLong())
                    mainHandler.post {
                        if (isFinishing || isDestroyed) return@post
                        if (ok) { NativeSyncCoordinator(this).requestFlush(); isDirty = true; Toast.makeText(this, "تم الحذف وطلب المزامنة", Toast.LENGTH_SHORT).show(); render() }
                        else Toast.makeText(this, "تعذر حذف العملية", Toast.LENGTH_SHORT).show()
                    }
                }
            }.show()
    }

    private fun saveStatementPdf(transactions: List<NativeTransaction>) {
        try {
            val codes = transactions.map { normalizeNativeCurrencyCode(it.currencyCode) }.distinct()
            val debts = codes.associateWith { code -> transactions.filter { normalizeNativeCurrencyCode(it.currencyCode) == code && it.type == "debt" }.sumOf { it.amount - it.discount } }
            val paid = codes.associateWith { code -> transactions.filter { normalizeNativeCurrencyCode(it.currencyCode) == code && it.type != "debt" }.sumOf { it.amount } }
            val remaining = codes.associateWith { code -> (debts[code] ?: 0.0) - (paid[code] ?: 0.0) }
            val running = linkedMapOf<String, Double>()
            val rows = transactions.map { tx ->
                val code = normalizeNativeCurrencyCode(tx.currencyCode)
                val delta = if (tx.type == "debt") tx.amount - tx.discount else -tx.amount
                running[code] = (running[code] ?: 0.0) + delta
                listOf(
                    formatSystemDateText(tx.date),
                    if (tx.type == "debt") "دين" else "دفع",
                    tx.reason.ifBlank { "—" },
                    formatNativeCurrencyAmount(if (tx.type == "debt") tx.amount - tx.discount else tx.amount, code),
                    formatNativeCurrencyAmount(running[code] ?: 0.0, code)
                )
            }
            val saved = DebtixPdfRenderer.save(
                this,
                title = "كشف حساب العميل",
                customer = customerName,
                phone = customerPhone,
                address = customerAddress,
                notes = customerNotes,
                summary = listOf("إجمالي الدين" to formatNativeCurrencyBalances(debts), "إجمالي المدفوع" to formatNativeCurrencyBalances(paid), "الرصيد الحالي" to formatNativeCurrencyBalances(remaining)),
                table = DebtixPdfRenderer.Table(listOf("التاريخ", "العملية", "البيان", "المبلغ", "الرصيد"), rows),
                filename = "debtix-customer-statement-${System.currentTimeMillis()}.pdf"
            )
            Toast.makeText(this, if (saved) "تم حفظ كشف الحساب PDF في Download/NORYX" else "تعذر حفظ الكشف", Toast.LENGTH_LONG).show()
        } catch (_: Exception) {
            Toast.makeText(this, "تعذر إنشاء كشف الحساب PDF", Toast.LENGTH_SHORT).show()
        }
    }

    private fun readInvoiceLogo(): android.graphics.Bitmap? {
        return try {
            val uid = NativeAuthSession(this).currentUserId()
            val jsonText = DatabaseHelper(this).getSettingsBlob(uid).orEmpty()
            val json = JSONObject(jsonText)
            val identity = json.optJSONObject("invoiceIdentity") ?: json
            val value = identity.optString("logo", "").ifBlank { json.optString("logo", "") }
            if (value.isBlank()) return null
            val encoded = value.substringAfter("base64,", value)
            val bytes = Base64.decode(encoded, Base64.DEFAULT)
            BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
        } catch (_: Exception) { null }
    }

    override fun onResume() {
        super.onResume()
        if (::body.isInitialized && isDirty) render()
    }

    override fun onDestroy() {
        renderGeneration++
        ioExecutor.shutdownNow()
        repository.close()
        super.onDestroy()
    }
}
