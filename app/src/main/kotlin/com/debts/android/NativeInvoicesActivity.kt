package com.debts.android

import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.util.Log
import android.text.Editable
import android.text.TextWatcher
import android.view.Gravity
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

/** Native invoice list backed by the existing invoices table and user isolation. */
class NativeInvoicesActivity : AppCompatActivity() {
    private lateinit var body: RecyclerView
    private lateinit var search: EditText
    private lateinit var emptyState: TextView
    private lateinit var invoiceAdapter: NativeInvoiceListAdapter
    private val ioExecutor: ExecutorService = Executors.newSingleThreadExecutor()
    private val mainHandler = Handler(Looper.getMainLooper())
    private var loadGeneration = 0L
    private var isDirty = true
    private var dark = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        CrashDiagnostics.markScreen(this, "NativeInvoicesActivity")
        dark = NativeTheme.dark(this)
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(24, 28, 24, 24)
            setBackgroundColor(NativeTheme.background(dark))
        }
        root.addView(TextView(this).apply {
            text = "الفواتير"
            textSize = 27f
            gravity = Gravity.CENTER
            setTextColor(NativeTheme.primaryText(dark))
        }, LinearLayout.LayoutParams(-1, 64))
        search = EditText(this).apply {
            hint = "بحث برقم الفاتورة أو العميل أو الحالة..."
            setSingleLine(true)
            setTextColor(NativeTheme.primaryText(dark))
            setHintTextColor(NativeTheme.secondaryText(dark))
        }
        InputProtection.attach(search, InputProtection.Kind.TEXT)
        root.addView(search, LinearLayout.LayoutParams(-1, 58))
        emptyState = TextView(this).apply {
            textSize = 18f
            gravity = Gravity.CENTER
            setTextColor(NativeTheme.secondaryText(dark))
            setPadding(0, 30, 0, 0)
        }
        invoiceAdapter = NativeInvoiceListAdapter({ dark }, ::openInvoice)
        body = RecyclerView(this).apply {
            layoutManager = LinearLayoutManager(this@NativeInvoicesActivity)
            adapter = invoiceAdapter
        }
        root.addView(emptyState, LinearLayout.LayoutParams(-1, -2))
        root.addView(body, LinearLayout.LayoutParams(-1, 0, 1f))
        search.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) { scheduleLoad() }
            override fun afterTextChanged(s: Editable?) = Unit
        })
        setContentView(root)
        loadInvoices(immediate = true)
    }

    private fun scheduleLoad() {
        mainHandler.removeCallbacksAndMessages("invoice-search")
        mainHandler.postAtTime({ loadInvoices(immediate = true) }, "invoice-search", SystemClock.uptimeMillis() + 250L)
    }

    private fun loadInvoices(immediate: Boolean = false) {
        if (!::body.isInitialized) return
        val generation = ++loadGeneration
        val query = search.text.toString().trim()
        val uid = NativeAuthSession(this).currentUserId()
        isDirty = false
        ioExecutor.execute {
            val rows = try {
                val result = ArrayList<NativeInvoiceRow>()
                val database = DatabaseHelper(applicationContext)
                try {
                    database.searchInvoices(uid, query).use { cursor ->
                        while (cursor.moveToNext()) result += NativeInvoiceRow(
                            cursor.longOrDash("id"), cursor.stringOrDash("invoiceNumber"), cursor.stringOrDash("customerName"),
                            cursor.stringOrDash("amount"), cursor.stringOrDash("currencyCode"), cursor.stringOrDash("date"), cursor.stringOrDash("status"),
                            cursor.stringOrDash("reason"), cursor.stringOrDash("type"), cursor.stringOrDash("discount"),
                            cursor.stringOrDash("dueDate"), cursor.stringOrDash("invoiceType"), cursor.stringOrDash("custSignature") != "—"
                        )
                    }
                } finally {
                    database.close()
                }
                result
            } catch (error: Throwable) {
                Log.e("NATIVE_INVOICES", "invoice-list-read-failed", error)
                emptyList()
            }
            mainHandler.post {
                if (isFinishing || isDestroyed || generation != loadGeneration) return@post
                invoiceAdapter.submitItems(rows)
                emptyState.text = if (rows.isEmpty()) {
                    if (query.isBlank()) "لا توجد فواتير بعد\nستظهر الفواتير هنا بعد تسجيل دين أو دفعة." else "لا توجد فواتير مطابقة للبحث"
                } else ""
            }
        }
    }

    private fun openInvoice(row: NativeInvoiceRow) {
        isDirty = true
        startActivity(Intent(this, NativeInvoiceDetailsActivity::class.java).apply {
            putExtra("invoiceId", row.id); putExtra("number", row.number); putExtra("customer", row.customer); putExtra("amount", row.amount)
            putExtra("currencyCode", row.currencyCode)
            putExtra("date", row.date); putExtra("status", row.status); putExtra("reason", row.reason); putExtra("type", row.type)
            putExtra("discount", row.discount); putExtra("dueDate", row.dueDate); putExtra("invoiceType", row.invoiceType); putExtra("signatureSaved", row.signatureSaved)
        })
    }

    override fun onResume() {
        super.onResume()
        if (::search.isInitialized) {
            CrashDiagnostics.markScreen(this, "NativeInvoicesActivity")
            dark = NativeTheme.dark(this)
            if (isDirty) loadInvoices(immediate = true)
        }
    }

    override fun onDestroy() {
        loadGeneration++
        mainHandler.removeCallbacksAndMessages("invoice-search")
        ioExecutor.shutdownNow()
        super.onDestroy()
    }
}

private fun android.database.Cursor.longOrDash(column: String): Long {
    val i = getColumnIndex(column)
    return if (i >= 0 && !isNull(i)) getLong(i) else -1L
}

private fun android.database.Cursor.stringOrDash(column: String): String {
    val i = getColumnIndex(column)
    return if (i >= 0 && !isNull(i)) getString(i) else "—"
}
