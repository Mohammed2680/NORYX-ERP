package com.debts.android

import android.app.Activity
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.Toast
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

/** Native payment entry backed by the existing atomic payment/invoice path. */
class NativePaymentActivity : Activity() {
    private lateinit var repository: NativeDataRepository
    private lateinit var saveButton: Button
    private val ioExecutor: ExecutorService = Executors.newSingleThreadExecutor()
    private val mainHandler = Handler(Looper.getMainLooper())
    @Volatile private var saveInFlight = false
    @Volatile private var destroyed = false
    private var lifecycleGeneration = 0L

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        title = "إضافة دفعة"
        repository = NativeDataRepository(this)

        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(24, 30, 24, 24)
        }
        val amount = EditText(this).apply { hint = "مبلغ الدفعة"; inputType = 2 }
        val reason = EditText(this).apply { hint = "سبب الدفعة" }
        InputProtection.attach(amount, InputProtection.Kind.DECIMAL)
        InputProtection.attach(reason, InputProtection.Kind.TEXT)
        saveButton = Button(this).apply { text = "حفظ الدفعة" }
        val shareReceipt = Button(this).apply { text = "مشاركة إيصال الدفعة"; isEnabled = false }
        root.addView(amount, LinearLayout.LayoutParams(-1, 58))
        root.addView(reason, LinearLayout.LayoutParams(-1, 58))
        root.addView(saveButton, LinearLayout.LayoutParams(-1, 58))
        root.addView(shareReceipt, LinearLayout.LayoutParams(-1, 58))
        setContentView(root)

        val customerId = intent.getIntExtra("customerId", -1)
        val customerName = intent.getStringExtra("name").orEmpty()
        val customerPhone = intent.getStringExtra("phone").orEmpty()
        saveButton.setOnClickListener {
            val value = amount.text.toString().trim().toWesternDoubleOrNull()
            if (customerId < 0 || value == null || value <= 0.0) {
                Toast.makeText(this, "أدخل بيانات صحيحة", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }
            if (saveInFlight) return@setOnClickListener
            saveInFlight = true
            saveButton.isEnabled = false
            val uid = UserSession.currentUserId(this)
            val currencyCode = normalizeNativeCurrencyCode(repository.settings(uid)?.currency)
            val reasonValue = reason.text.toString().trim()
            val now = Date()
            val date = SimpleDateFormat("yyyy/MM/dd", Locale.US).format(now)
            val time = SimpleDateFormat("HH:mm", Locale.US).format(now)
            val generation = lifecycleGeneration
            ioExecutor.execute {
                val ok = try {
                    repository.addPaymentWithInvoice(
                        userId = uid,
                        customerId = customerId,
                        amount = value,
                        reason = reasonValue,
                        date = date,
                        time = time,
                        customerName = customerName,
                        customerPhone = customerPhone,
                        currencyCode = currencyCode
                    )
                } catch (_: Throwable) {
                    false
                }
                if (destroyed) repository.close()
                mainHandler.post {
                    saveInFlight = false
                    if (isFinishing || isDestroyed || generation != lifecycleGeneration) return@post
                    saveButton.isEnabled = true
                    if (ok) {
                        NativeSyncCoordinator(this).requestFlush()
                        val receipt = "إيصال دفعة\nالعميل: $customerName\nالهاتف: $customerPhone\nالمبلغ: ${formatNativeCurrencyAmount(value, currencyCode)}\nالسبب: $reasonValue\nالتاريخ: ${formatSystemDateText(date)}\nالوقت: ${formatSystemTimeText(time)}"
                        shareReceipt.isEnabled = true
                        shareReceipt.setOnClickListener { NativeExportAdapter(this).shareText(receipt) }
                        Toast.makeText(this, "تم حفظ الدفعة ويمكن مشاركة الإيصال", Toast.LENGTH_SHORT).show()
                    } else {
                        Toast.makeText(this, "تعذر حفظ الدفعة", Toast.LENGTH_SHORT).show()
                    }
                }
            }
        }
    }

    override fun onDestroy() {
        destroyed = true
        lifecycleGeneration++
        ioExecutor.shutdown()
        if (!saveInFlight) repository.close()
        super.onDestroy()
    }
}
