package com.debts.android

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.widget.*
import androidx.core.content.ContextCompat


class CustomersActivity : Activity() {


    private lateinit var db: DatabaseHelper

    private lateinit var container: LinearLayout



    override fun onCreate(savedInstanceState: Bundle?) {

        super.onCreate(savedInstanceState)

        setContentView(R.layout.activity_customers)


        title = "العملاء"



        db = DatabaseHelper(this)


        container =
            findViewById(
                R.id.customersContainer
            )


        loadCustomers()

    }





    private fun loadCustomers() {


        container.removeAllViews()


        val cursor =
            db.getAllCustomers(UserSession.currentUserId(this))



        cursor.use {


            while(it.moveToNext()){


                val id =
                    it.getInt(
                        it.getColumnIndexOrThrow("id")
                    )



                val name =
                    it.getString(
                        it.getColumnIndexOrThrow("name")
                    ) ?: ""



                val phone =
                    it.getString(
                        it.getColumnIndexOrThrow("phone")
                    ) ?: ""



                val amount =
                    it.getDouble(
                        it.getColumnIndexOrThrow("amount")
                    )





                val card =
                    LinearLayout(this)



                card.orientation =
                    LinearLayout.VERTICAL



                card.setPadding(
                    30,
                    30,
                    30,
                    30
                )



                card.background =
                    ContextCompat.getDrawable(
                        this,
                        R.drawable.card_white
                    )







                val info =
                    TextView(this)



                info.text =
                    """
                    👤 $name
                    
                    📞 $phone
                    
                    💰 $amount ريال
                    """.trimIndent()



                info.textSize =
                    18f



                info.setTextColor(
                    Color.DKGRAY
                )





                // فتح تفاصيل العميل

                info.setOnClickListener {


                    val intent =
                        Intent(
                            this,
                            NativeCustomerDetailsActivity::class.java
                        )


                    intent.putExtra(
                        "id",
                        id
                    )


                    intent.putExtra(
                        "name",
                        name
                    )


                    intent.putExtra(
                        "phone",
                        phone
                    )


                    intent.putExtra(
                        "amount",
                        amount.toString()
                    )


                    startActivity(intent)

                }







                val buttons =
                    LinearLayout(this)



                buttons.orientation =
                    LinearLayout.HORIZONTAL







                // زر الاتصال

                val call =
                    Button(this)



                call.text =
                    "📞 اتصال"



                call.setOnClickListener {


                    if(phone.isNotEmpty()){


                        val intent =
                            Intent(
                                Intent.ACTION_DIAL,
                                Uri.parse(
                                    "tel:$phone"
                                )
                            )


                        startActivity(intent)



                    }else{


                        Toast.makeText(
                            this,
                            "لا يوجد رقم هاتف",
                            Toast.LENGTH_SHORT
                        ).show()

                    }


                }







                // زر الفاتورة

                val invoice =
                    Button(this)



                invoice.text =
                    "🧾 فاتورة"



                invoice.setOnClickListener {


                    val intent =
                        Intent(
                            this,
                            InvoiceActivity::class.java
                        )


                    intent.putExtra(
                        "id",
                        id
                    )


                    intent.putExtra(
                        "name",
                        name
                    )


                    intent.putExtra(
                        "phone",
                        phone
                    )


                    intent.putExtra(
                        "amount",
                        amount.toString()
                    )


                    startActivity(intent)


                }








                // زر الحذف

                val delete =
                    Button(this)



                delete.text =
                    "🗑 حذف"




                delete.setOnClickListener {



                    val result =
                        db.deleteCustomer(UserSession.currentUserId(this), id)



                    if(result){


                        Toast.makeText(
                            this,
                            "تم حذف العميل",
                            Toast.LENGTH_SHORT
                        ).show()



                        loadCustomers()



                    }else{


                        Toast.makeText(
                            this,
                            "تعذر حذف العميل",
                            Toast.LENGTH_SHORT
                        ).show()


                    }


                }






                buttons.addView(call)

                buttons.addView(invoice)

                buttons.addView(delete)





                card.addView(info)

                card.addView(buttons)







                val params =
                    LinearLayout.LayoutParams(
                        LinearLayout.LayoutParams.MATCH_PARENT,
                        LinearLayout.LayoutParams.WRAP_CONTENT
                    )



                params.setMargins(
                    0,
                    0,
                    0,
                    20
                )



                card.layoutParams =
                    params





                container.addView(card)


            }

        }


    }







    override fun onResume() {


        super.onResume()



        if(::db.isInitialized){


            loadCustomers()


        }


    }



}