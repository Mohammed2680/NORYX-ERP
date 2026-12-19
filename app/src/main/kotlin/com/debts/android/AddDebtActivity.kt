package com.debts.android

import android.app.Activity
import android.os.Bundle
import android.util.Log
import android.widget.Button
import android.widget.EditText
import android.widget.Toast
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/** Native debt entry using the existing atomic database and sync-aware path. */
class AddDebtActivity : Activity() {
    private lateinit var syncMutations: SyncMutationRepository

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_add_debt)
        title = "إضافة دين"
        syncMutations = SyncMutationRepository(this) { UserSession.currentUserId(this) }

        val customerId = intent.getIntExtra("customerId", -1)
        val customerName = intent.getStringExtra("name") ?: "العميل"
        val amountInput = findViewById<EditText>(R.id.debtAmount)
        val reasonInput = findViewById<EditText>(R.id.debtReason)
        val saveButton = findViewById<Button>(R.id.saveDebt)
        InputProtection.attach(amountInput, InputProtection.Kind.DECIMAL)
        InputProtection.attach(reasonInput, InputProtection.Kind.TEXT)

        saveButton.setOnClickListener {
            val amountText = amountInput.text.toString().trim()
            val reason = reasonInput.text.toString().trim()
            val amount = amountText.toWesternDoubleOrNull()
            if (amount == null || amount <= 0.0) {
                Toast.makeText(this, "أدخل مبلغًا صحيحًا للدين", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }
            if (customerId == -1) {
                Toast.makeText(this, "بيانات العميل غير موجودة", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            val date = SimpleDateFormat("yyyy/MM/dd", Locale.US).format(Date())
            val time = SimpleDateFormat("HH:mm", Locale.US).format(Date())
            saveButton.isEnabled = false
            val saved = try { syncMutations.addDebtWithInvoice(
                customerId = customerId.toLong(),
                amount = amount,
                reason = reason,
                date = date,
                discount = 0.0,
                time = time,
                dueDate = "",
                invoiceType = "credit",
                itemsJson = "[]"
            ) } catch (error: Throwable) {
                Log.e("AUTO-SYNC", "legacy-add-debt-failed", error)
                false
            }
            if (saved) {
                try {
                    NativeSyncCoordinator(this).requestFlush()
                } catch (error: Throwable) {
                    Log.e("AUTO-SYNC", "legacy-add-debt-flush-failed-after-save", error)
                }
                Toast.makeText(this, "تم إضافة الدين للعميل: $customerName", Toast.LENGTH_SHORT).show()
                finish()
            } else {
                saveButton.isEnabled = true
                Toast.makeText(this, "حدث خطأ أثناء الحفظ", Toast.LENGTH_SHORT).show()
            }
        }
    }
}
