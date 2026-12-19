package com.debts.android

import android.app.Activity
import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.Toast

class AddCustomerActivity : Activity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        setContentView(R.layout.activity_add_customer)

        val name = findViewById<EditText>(R.id.customerName)
        val phone = findViewById<EditText>(R.id.customerPhone)
        val amount = findViewById<EditText>(R.id.debtAmount)
        val save = findViewById<Button>(R.id.saveCustomer)
        InputProtection.attach(name, InputProtection.Kind.TEXT)
        InputProtection.attach(phone, InputProtection.Kind.PHONE)
        InputProtection.attach(amount, InputProtection.Kind.DECIMAL)

        val database = DatabaseHelper(this)


        save.setOnClickListener {

            val customerName = name.text.toString()
            val customerPhone = phone.text.toString()
            val debtText = amount.text.toString()


            if (customerName.isEmpty() || debtText.isEmpty()) {

                Toast.makeText(
                    this,
                    "أدخل اسم العميل والمبلغ",
                    Toast.LENGTH_SHORT
                ).show()

                return@setOnClickListener
            }


            val debt = debtText.toDoubleOrNull()

            if (debt == null) {

                Toast.makeText(
                    this,
                    "أدخل مبلغاً صحيحاً",
                    Toast.LENGTH_SHORT
                ).show()

                return@setOnClickListener
            }


            val saved = database.addCustomer(
                UserSession.currentUserId(this),
                customerName,
                customerPhone,
                debt
            )


            if (saved) {

                Toast.makeText(
                    this,
                    "تم حفظ العميل",
                    Toast.LENGTH_SHORT
                ).show()

                name.text.clear()
                phone.text.clear()
                amount.text.clear()

            } else {

                Toast.makeText(
                    this,
                    "حدث خطأ أثناء الحفظ",
                    Toast.LENGTH_SHORT
                ).show()
            }
        }
    }
}
