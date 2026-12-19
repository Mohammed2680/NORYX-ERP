package com.debts.android

import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity

/** Native payment-method foundation over the existing payment_methods schema. */
class NativePaymentMethodsActivity : AppCompatActivity() {
    private lateinit var list: LinearLayout
    private lateinit var name: EditText
    private lateinit var qr: EditText
    private lateinit var details: EditText
    private val db by lazy { DatabaseHelper(this) }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val root = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(24, 28, 24, 24) }
        root.addView(TextView(this).apply { text = "طرق الدفع"; textSize = 26f })
        name = EditText(this).apply { hint = "اسم طريقة الدفع"; setSingleLine(true) }
        qr = EditText(this).apply { hint = "رابط أو نص QR (اختياري)"; setSingleLine(true) }
        details = EditText(this).apply { hint = "تفاصيل طريقة الدفع (اختياري)"; setSingleLine(true) }
        InputProtection.attach(name, InputProtection.Kind.TEXT)
        InputProtection.attach(qr, InputProtection.Kind.TEXT)
        InputProtection.attach(details, InputProtection.Kind.TEXT)
        root.addView(name); root.addView(qr); root.addView(details)
        root.addView(Button(this).apply {
            text = "إضافة طريقة دفع"
            setOnClickListener {
                val value = name.text.toString().trim()
                if (value.isBlank()) return@setOnClickListener
                val detailsJson = org.json.JSONArray().put(org.json.JSONObject().put("text", details.text.toString().trim())).toString()
                val ok = AndroidBridge(this@NativePaymentMethodsActivity, null)
                    .addPaymentMethod(value, "cash", "", qr.text.toString().trim(), "global", true, detailsJson)
                if (ok) { name.text.clear(); qr.text.clear(); details.text.clear(); load() }
                Toast.makeText(this@NativePaymentMethodsActivity, if (ok) "تم الحفظ" else "تعذر الحفظ", Toast.LENGTH_SHORT).show()
            }
        })
        list = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        root.addView(list)
        setContentView(root)
        load()
    }

    private fun load() {
        list.removeAllViews()
        val c = db.readableDatabase.rawQuery("SELECT name,visible,qr,detailsJson FROM payment_methods WHERE userId=? AND deletedAt IS NULL ORDER BY id ASC", arrayOf(UserSession.currentUserId(this)))
        c.use {
            while (it.moveToNext()) {
                val methodName = it.getString(0)
                val visible = it.getInt(1) == 1
                val qrText = it.getString(2).orEmpty()
                val detailsJson = it.getString(3).orEmpty()
                val summary = "طريقة الدفع: $methodName\nالحالة: ${if (visible) "ظاهرة" else "مخفية"}" + if (qrText.isNotBlank()) "\nQR: $qrText" else ""
                val row = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(12, 14, 12, 14) }
                row.addView(TextView(this).apply { text = summary; textSize = 17f })
                row.addView(Button(this).apply {
                    text = "مشاركة بيانات الطريقة"
                    setOnClickListener {
                        NativeExportAdapter(this@NativePaymentMethodsActivity).shareText("$summary\nالتفاصيل: $detailsJson")
                    }
                })
                list.addView(row)
            }
        }
    }
}
