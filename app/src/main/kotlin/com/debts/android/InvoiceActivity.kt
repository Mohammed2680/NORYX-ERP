package com.debts.android

import android.app.Activity
import android.content.Intent
import android.graphics.Canvas
import android.graphics.Paint
import android.graphics.pdf.PdfDocument
import android.os.Bundle
import android.util.Base64
import android.widget.Button
import android.widget.TextView
import android.widget.Toast
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale


class InvoiceActivity : Activity() {


    private lateinit var db: DatabaseHelper
    private lateinit var invoiceRecycler: RecyclerView


    override fun onCreate(savedInstanceState: Bundle?) {

        super.onCreate(savedInstanceState)

        setContentView(R.layout.activity_invoice)

        title = "الفاتورة"


        db = DatabaseHelper(this)



        val customerId =
            intent.getIntExtra(
                "id",
                -1
            )


        val name =
            intent.getStringExtra("name")
                ?: "بدون اسم"


        val phone =
            intent.getStringExtra("phone")
                ?: "لا يوجد"

        var customerAddress = ""
        var customerNotes = ""
        if (customerId >= 0) {
            try {
                val customerCursor = db.getCustomer(NativeAuthSession(this).currentUserId(), customerId)
                customerCursor.use {
                    if (it.moveToFirst()) {
                        customerAddress = it.getString(it.getColumnIndexOrThrow("address")) ?: ""
                        customerNotes = it.getString(it.getColumnIndexOrThrow("notes")) ?: ""
                    }
                }
            } catch (_: Throwable) { }
        }



        findViewById<TextView>(
            R.id.customerNameInvoice
        ).text =
            "👤 $name"



        findViewById<TextView>(
            R.id.customerPhoneInvoice
        ).text =
            "📞 $phone"





        findViewById<TextView>(
            R.id.invoiceNumber
        ).text =
            "#—"




        val date =
            SimpleDateFormat(
                "yyyy/MM/dd HH:mm",
                Locale.getDefault()
            ).format(Date())


        findViewById<TextView>(
            R.id.invoiceDate
        ).text =
            "التاريخ: $date"



        findViewById<TextView>(
            R.id.debtStatus
        ).text =
            "الحالة: غير مسدد"





        invoiceRecycler =
            findViewById(
                R.id.invoiceItemsRecycler
            )


        invoiceRecycler.layoutManager =
            LinearLayoutManager(this)



        val items =
            ArrayList<InvoiceItem>()


        var totalDebt = 0.0
        var totalPayment = 0.0





        if(customerId != -1){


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
                        )
                        ?: ""



                    val type =
                        it.getString(
                            it.getColumnIndexOrThrow(
                                "type"
                            )
                        )



                    if(type == "debt"){


                        totalDebt += amount


                        items.add(

                            InvoiceItem(
                                "دين - $reason",
                                "1",
                                amount.toString()
                            )

                        )


                    }else{


                        totalPayment += amount


                        items.add(

                            InvoiceItem(
                                "دفعة - $reason",
                                "1",
                                "-$amount"
                            )

                        )

                    }


                }

            }


        }




        val balance =
            totalDebt - totalPayment





        if(items.isEmpty()){


            Toast.makeText(
                this,
                "لا توجد عمليات لهذا العميل",
                Toast.LENGTH_SHORT
            ).show()


            items.add(

                InvoiceItem(
                    "لا توجد بيانات",
                    "0",
                    "0"
                )

            )

        }





        invoiceRecycler.adapter =
            InvoiceAdapter(items)







        findViewById<TextView>(
            R.id.previousBalance
        ).text =
            "الرصيد السابق: 0 ر.ي"



        findViewById<TextView>(
            R.id.invoiceTotal
        ).text =
            "إجمالي الديون: $totalDebt ريال"



        findViewById<TextView>(
            R.id.invoiceDiscount
        ).text =
            "الخصم: 0 ر.ي"



        findViewById<TextView>(
            R.id.paidAmount
        ).text =
            "المدفوع: $totalPayment ريال"



        findViewById<TextView>(
            R.id.remainingAmount
        ).text =
            "المتبقي: $balance ريال"



        findViewById<TextView>(
            R.id.currentBalance
        ).text =
            "الرصيد الحالي: $balance ريال"





        findViewById<TextView>(
            R.id.invoiceNotes
        ).text =
            "شكراً لتعاملكم معنا"

        val summary = "فاتورة نوريكس\nالعميل: $name\nالهاتف: $phone\nالتاريخ: $date\nإجمالي الديون: $totalDebt\nالمدفوع: $totalPayment\nالمتبقي: $balance"
        findViewById<Button>(R.id.btnShare).setOnClickListener {
            NativeExportAdapter(this).shareText(summary)
        }
        findViewById<Button>(R.id.btnWhatsapp).setOnClickListener {
            val intent = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                putExtra(Intent.EXTRA_TEXT, summary)
                setPackage("com.whatsapp")
            }
            try { startActivity(intent) } catch (_: Exception) { NativeExportAdapter(this).shareText(summary) }
        }
        findViewById<Button>(R.id.btnPdf).setOnClickListener { savePdf(name, phone, date, items, totalDebt, totalPayment, balance) }
        findViewById<Button>(R.id.btnPrint).setOnClickListener { savePdf(name, phone, date, items, totalDebt, totalPayment, balance); Toast.makeText(this, "تم تجهيز الفاتورة للطباعة من ملف PDF", Toast.LENGTH_LONG).show() }

    }

    private fun savePdf(name: String, phone: String, date: String, items: List<InvoiceItem>, totalDebt: Double, totalPayment: Double, balance: Double) {
        try {
            val rows = items.map { listOf(it.description, it.quantity, it.amount) }
            val customerId = intent.getIntExtra("id", -1)
            var address = ""
            var notes = ""
            if (customerId >= 0) {
                try {
                    val cursor = db.getCustomer(NativeAuthSession(this).currentUserId(), customerId)
                    cursor.use {
                        if (it.moveToFirst()) {
                            address = it.getString(it.getColumnIndexOrThrow("address")) ?: ""
                            notes = it.getString(it.getColumnIndexOrThrow("notes")) ?: ""
                        }
                    }
                } catch (_: Throwable) { }
            }
            val saved = DebtixPdfRenderer.save(this, "فاتورة العميل", subtitle = date, customer = name, phone = phone, address = address, notes = notes,
                summary = listOf("إجمالي الديون" to totalDebt.toString(), "المدفوع" to totalPayment.toString(), "المتبقي" to balance.toString()),
                table = DebtixPdfRenderer.Table(listOf("البيان", "الكمية", "المبلغ"), rows), filename = "debtix-statement.pdf")
            if (!saved) {
                Toast.makeText(this, "تعذر حفظ PDF", Toast.LENGTH_SHORT).show()
            } else Toast.makeText(this, "تم حفظ PDF في مجلد Download/NORYX", Toast.LENGTH_SHORT).show()
        } catch (_: Exception) { Toast.makeText(this, "تعذر إنشاء PDF", Toast.LENGTH_SHORT).show() }
    }

}
