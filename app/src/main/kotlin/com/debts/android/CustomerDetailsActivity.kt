package com.debts.android

import android.app.Activity
import android.content.Intent
import android.os.Bundle
import android.widget.Button
import android.widget.TextView
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView


class CustomerDetailsActivity : Activity() {


    private lateinit var db: DatabaseHelper
    private lateinit var debtsRecycler: RecyclerView


    private var customerId = -1
    private var customerName = ""
    private var customerPhone = ""

    private var balance = 0.0



    override fun onCreate(savedInstanceState: Bundle?) {

        super.onCreate(savedInstanceState)

        setContentView(R.layout.activity_customer_details)


        title = "تفاصيل العميل"


        db = DatabaseHelper(this)



        customerId =
            intent.getIntExtra(
                "id",
                -1
            )


        customerName =
            intent.getStringExtra("name")
                ?: "بدون اسم"


        customerPhone =
            intent.getStringExtra("phone")
                ?: "لا يوجد"




        findViewById<TextView>(
            R.id.customerNameDetails
        ).text =
            "👤 $customerName"



        findViewById<TextView>(
            R.id.customerPhoneDetails
        ).text =
            "📞 $customerPhone"





        debtsRecycler =
            findViewById(
                R.id.debtsRecycler
            )


        debtsRecycler.layoutManager =
            LinearLayoutManager(this)




        // فتح الفاتورة وكشف الحساب

        findViewById<Button>(
            R.id.btnInvoice
        ).setOnClickListener {


            val intent =
                Intent(
                    this,
                    InvoiceActivity::class.java
                )


            intent.putExtra(
                "id",
                customerId
            )


            intent.putExtra(
                "name",
                customerName
            )


            intent.putExtra(
                "phone",
                customerPhone
            )


            intent.putExtra(
                "amount",
                balance.toString()
            )


            startActivity(intent)

        }






        // إضافة دين جديد

        findViewById<Button>(
            R.id.btnAddDebt
        ).setOnClickListener {


            val intent =
                Intent(
                    this,
                    AddDebtActivity::class.java
                )


            intent.putExtra(
                "customerId",
                customerId
            )


            intent.putExtra(
                "name",
                customerName
            )


            startActivity(intent)

        }



        findViewById<Button>(R.id.btnAddPayment).setOnClickListener {
            startActivity(Intent(this, NativePaymentActivity::class.java).apply {
                putExtra("customerId", customerId)
                putExtra("name", customerName)
                putExtra("phone", customerPhone)
            })
        }

        loadTransactions()

    }







    private fun loadTransactions(){


        val list =
            ArrayList<DebtItem>()


        balance = 0.0



        if(customerId == -1)
            return




        val cursor =
            db.getTransactions(UserSession.currentUserId(this), customerId)



        cursor.use {


            while(it.moveToNext()){


                val amount =
                    it.getDouble(
                        it.getColumnIndexOrThrow(
                            "amount"
                        )
                    )



                val reason =
                    it.getString(
                        it.getColumnIndexOrThrow(
                            "reason"
                        )
                    ) ?: ""



                val date =
                    it.getString(
                        it.getColumnIndexOrThrow(
                            "date"
                        )
                    ) ?: ""



                val type =
                    it.getString(
                        it.getColumnIndexOrThrow(
                            "type"
                        )
                    )



                if(type == "debt"){

                    balance += amount


                    list.add(

                        DebtItem(
                            amount.toString(),
                            "دين: $reason",
                            date
                        )

                    )


                }else{


                    balance -= amount


                    list.add(

                        DebtItem(
                            "-$amount",
                            "دفعة: $reason",
                            date
                        )

                    )


                }


            }

        }




        debtsRecycler.adapter =
            DebtAdapter(list)






        findViewById<TextView>(
            R.id.customerAmountDetails
        ).text =
            "💰 الرصيد الحالي: $balance ريال"


    }







    override fun onResume(){

        super.onResume()


        if(::db.isInitialized){

            loadTransactions()

        }

    }


}