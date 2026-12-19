package com.debts.android

import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.appcompat.app.AppCompatActivity

/** Native dashboard foundation; it uses the same local data source as WebView. */
class NativeDashboardActivity : AppCompatActivity() {
    private lateinit var repository: NativeDataRepository
    private lateinit var summary: LinearLayout
    private lateinit var syncStatus: TextView

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        repository = NativeDataRepository(this)
        setContentView(buildContent())
    }

    private fun buildContent(): View {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(24, 30, 24, 24)
            setBackgroundColor(Color.rgb(244, 247, 253))
        }
        val title = TextView(this).apply {
            text = "نوريكس"
            textSize = 30f
            gravity = Gravity.CENTER
            setTextColor(Color.rgb(11, 42, 91))
            setTypeface(typeface, android.graphics.Typeface.BOLD)
        }
        root.addView(title, LinearLayout.LayoutParams(-1, 64))

        syncStatus = TextView(this).apply {
            text = "المزامنة جاهزة"
            textSize = 15f
            gravity = Gravity.CENTER
            setTextColor(Color.rgb(11, 42, 91))
            setPadding(8, 8, 8, 8)
        }
        root.addView(syncStatus, LinearLayout.LayoutParams(-1, 48))
        summary = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        root.addView(summary, LinearLayout.LayoutParams(-1, 0, 1f))

        val customers = Button(this).apply {
            text = "العملاء والديون"
            setOnClickListener { startActivity(Intent(this@NativeDashboardActivity, NativeCustomersActivity::class.java)) }
        }
        root.addView(customers, LinearLayout.LayoutParams(-1, 56))
        root.addView(navButton("معاينة الدفتر الجديد (Compose)") { com.debts.android.coreledger.ui.CoreLedgerComposeActivity::class.java }, LinearLayout.LayoutParams(-1, 56))

        root.addView(navButton("التقارير") { NativeReportsActivity::class.java }, LinearLayout.LayoutParams(-1, 56))
        root.addView(navButton("الإعدادات والنسخ الاحتياطي") { NativeSettingsActivity::class.java }, LinearLayout.LayoutParams(-1, 56))
        root.addView(navButton("إدارة الأجهزة") { NativeDevicesActivity::class.java }, LinearLayout.LayoutParams(-1, 56))
        root.addView(navButton("طرق الدفع") { NativePaymentMethodsActivity::class.java }, LinearLayout.LayoutParams(-1, 56))
        root.addView(navButton("الدخول بدون إنترنت") { NativeOfflineAccessActivity::class.java }, LinearLayout.LayoutParams(-1, 56))
        root.addView(navButton("تحقق Stage 17") { NativeVerificationActivity::class.java }, LinearLayout.LayoutParams(-1, 56))
        root.addView(navButton("الفواتير") { NativeInvoicesActivity::class.java }, LinearLayout.LayoutParams(-1, 56))

        val syncNow = Button(this).apply {
            text = "مزامنة الآن"
            setOnClickListener {
                val started = NativeSyncCoordinator(this@NativeDashboardActivity).requestFlush()
                syncStatus.text = if (started) "تم طلب المزامنة — ستتم معالجة العمليات المحلية" else "تعذر طلب المزامنة"
            }
        }
        root.addView(syncNow, LinearLayout.LayoutParams(-1, 56))

        val logout = Button(this).apply {
            text = "تسجيل الخروج"
            setOnClickListener {
                FirebaseLogout.logout(this@NativeDashboardActivity)
                finish()
            }
        }
        root.addView(logout, LinearLayout.LayoutParams(-1, 56))
        return root
    }

    override fun onResume() {
        super.onResume()
        val uid = NativeAuthSession(this).currentUserId()
        summary.removeAllViews()
        val transactions = repository.allTransactions(uid)
        val receivableByCurrency = linkedMapOf<String, Double>()
        val paidByCurrency = linkedMapOf<String, Double>()
        transactions.groupBy { it.customerId }.values.forEach { customerTransactions ->
            val customerBalance = linkedMapOf<String, Double>()
            customerTransactions.forEach { tx ->
                val code = normalizeNativeCurrencyCode(tx.currencyCode)
                if (tx.type == "debt") customerBalance[code] = (customerBalance[code] ?: 0.0) + tx.amount - tx.discount
                else if (tx.type == "payment") {
                    customerBalance[code] = (customerBalance[code] ?: 0.0) - tx.amount
                    paidByCurrency[code] = (paidByCurrency[code] ?: 0.0) + tx.amount
                }
            }
            customerBalance.forEach { (code, balance) -> if (balance > 0.0001) receivableByCurrency[code] = (receivableByCurrency[code] ?: 0.0) + balance }
        }
        summary.addView(metric("عدد العملاء", repository.customersCount(uid).toString().toWesternDigitsText()))
        summary.addView(metric("إجمالي المستحقات", formatNativeCurrencyBalances(receivableByCurrency)))
        summary.addView(metric("إجمالي المدفوعات", formatNativeCurrencyBalances(paidByCurrency)))
        summary.addView(metric("عدد العمليات", transactions.size.toString().toWesternDigitsText()))
    }

    private fun navButton(label: String, destination: () -> Class<*>): Button = Button(this).apply {
        text = label
        setOnClickListener { startActivity(Intent(this@NativeDashboardActivity, destination())) }
    }

    private fun metric(label: String, value: String): View = TextView(this).apply {
        text = "$label\n$value"
        textSize = 20f
        setTextColor(Color.WHITE)
        setPadding(24, 20, 24, 20)
        setBackgroundColor(Color.rgb(11, 42, 91))
        val params = LinearLayout.LayoutParams(-1, LinearLayout.LayoutParams.WRAP_CONTENT)
        params.setMargins(0, 0, 0, 14)
        layoutParams = params
    }
}

private object FirebaseLogout {
    fun logout(activity: AppCompatActivity) {
        com.google.firebase.auth.FirebaseAuth.getInstance().signOut()
        AndroidBridge(activity, null).clearCurrentUser()
        NativeSyncCoordinator(activity).stop()
    }
}
