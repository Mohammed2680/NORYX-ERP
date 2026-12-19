package com.debts.android

import android.app.Activity
import android.os.Bundle
import android.widget.LinearLayout
import android.widget.TextView

class DebtsActivity : Activity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_debts)

        val container =
            findViewById<LinearLayout>(R.id.customersContainer)

        val database = DatabaseHelper(this)

        val cursor = database.getAllCustomers(UserSession.currentUserId(this))

        if (cursor.count == 0) {

            val tv = TextView(this)
            tv.text = "لا يوجد عملاء"
            tv.textSize = 18f

            container.addView(tv)

        } else {

            while (cursor.moveToNext()) {

                val name =
                    cursor.getString(1)

                val phone =
                    cursor.getString(2)

                val amount =
                    cursor.getString(3)

                val tv = TextView(this)

                tv.text =
                    "👤 $name\n📞 $phone\n💰 $amount ريال"

                tv.textSize = 18f
                tv.setPadding(20,20,20,20)

                container.addView(tv)
            }
        }

        cursor.close()
    }
}