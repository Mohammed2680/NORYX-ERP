package com.debts.android

import android.app.Activity
import android.graphics.Color
import android.os.Bundle
import android.text.InputType
import android.util.Log
import android.view.Gravity
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/** Native debt entry backed by the existing atomic DatabaseHelper contract. */
class NativeDebtActivity : Activity() {
    private lateinit var repository: NativeDataRepository

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        repository = NativeDataRepository(this)

        val customerId = intent.getIntExtra("customerId", -1)
        val customerName = intent.getStringExtra("name").orEmpty()
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(24, 28, 24, 24)
            setBackgroundColor(Color.rgb(244, 247, 253))
        }
        root.addView(TextView(this).apply {
            text = "دين جديد${if (customerName.isBlank()) "" else "\n$customerName"}"
            textSize = 25f
            gravity = Gravity.CENTER
            setTextColor(Color.rgb(11, 42, 91))
        }, LinearLayout.LayoutParams(-1, 90))

        val amount = EditText(this).apply {
            hint = "مبلغ الدين"
            inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_FLAG_DECIMAL
        }
        val reason = EditText(this).apply {
            hint = "سبب الدين"
            setSingleLine(true)
        }
        val discount = EditText(this).apply {
            hint = "الخصم (اختياري)"
            inputType = InputType.TYPE_CLASS_NUMBER or InputType.TYPE_NUMBER_FLAG_DECIMAL
        }
        InputProtection.attach(amount, InputProtection.Kind.DECIMAL)
        InputProtection.attach(reason, InputProtection.Kind.TEXT)
        InputProtection.attach(discount, InputProtection.Kind.DECIMAL)
        root.addView(amount, LinearLayout.LayoutParams(-1, 60))
        root.addView(reason, LinearLayout.LayoutParams(-1, 60))
        root.addView(discount, LinearLayout.LayoutParams(-1, 60))

        val shareReceipt = Button(this).apply { text = "مشاركة إيصال الدين"; isEnabled = false }
        root.addView(Button(this).apply {
            text = "حفظ الدين"
            setOnClickListener {
                val value = amount.text.toString().toWesternDoubleOrNull()
                val discountValue = discount.text.toString().toWesternDoubleOrNull() ?: 0.0
                if (customerId < 0 || value == null || value <= 0.0 || discountValue < 0.0 || discountValue > value) {
                    Toast.makeText(this@NativeDebtActivity, "أدخل مبلغاً صحيحاً والخصم ضمن المبلغ", Toast.LENGTH_SHORT).show()
                    return@setOnClickListener
                }
                val uid = NativeAuthSession(this@NativeDebtActivity).currentUserId()
                val currencyCode = normalizeNativeCurrencyCode(repository.settings(uid)?.currency)
                val date = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
                isEnabled = false
                val ok = try {
                    repository.addDebt(uid, customerId, value, reason.text.toString().trim(), date, discountValue, currencyCode = currencyCode)
                } catch (error: Throwable) {
                    Log.e("AUTO-SYNC", "native-debt-ui-save-failed", error)
                    false
                }
                if (ok) {
                    try {
                        NativeSyncCoordinator(this@NativeDebtActivity).requestFlush()
                    } catch (error: Throwable) {
                        Log.e("AUTO-SYNC", "native-debt-flush-failed-after-save", error)
                    }
                    val net = value - discountValue
                    val displayDiscount = if (discountValue == 0.0) "—" else formatNativeCurrencyAmount(discountValue, currencyCode)
                    val receipt = "إيصال دين\nالعميل: $customerName\nالمبلغ: ${formatNativeCurrencyAmount(value, currencyCode)}\nالخصم: $displayDiscount\nالصافي: ${formatNativeCurrencyAmount(net, currencyCode)}\nالسبب: ${reason.text.toString().trim()}\nالتاريخ: ${formatSystemDateText(date)}"
                    shareReceipt.isEnabled = true
                    shareReceipt.setOnClickListener { NativeExportAdapter(this@NativeDebtActivity).shareText(receipt) }
                    Toast.makeText(this@NativeDebtActivity, "تم حفظ الدين ويمكن مشاركة الإيصال", Toast.LENGTH_SHORT).show()
                } else {
                    isEnabled = true
                    Toast.makeText(this@NativeDebtActivity, "تعذر حفظ الدين", Toast.LENGTH_SHORT).show()
                }
            }
        }, LinearLayout.LayoutParams(-1, 58))
        root.addView(shareReceipt, LinearLayout.LayoutParams(-1, 58))
        setContentView(root)
    }
}
