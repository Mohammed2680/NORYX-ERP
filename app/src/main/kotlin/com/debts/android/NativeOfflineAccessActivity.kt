package com.debts.android

import android.app.AlertDialog
import android.os.Bundle
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import org.json.JSONObject

/** Native controls for the existing encrypted offline credential flow. */
class NativeOfflineAccessActivity : AppCompatActivity() {
    private lateinit var status: TextView
    private lateinit var bridge: AndroidBridge
    private val uid by lazy { NativeAuthSession(this).currentUserId() }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        bridge = AndroidBridge(this, null)
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(24, 28, 24, 24)
        }
        status = TextView(this).apply { textSize = 17f }
        val enable = Button(this).apply {
            text = "تفعيل الدخول بدون إنترنت"
            setOnClickListener {
                val result = JSONObject(bridge.enableOfflineLogin(uid))
                Toast.makeText(this@NativeOfflineAccessActivity, result.optString("message", "تم الحفظ"), Toast.LENGTH_SHORT).show()
                refresh()
            }
        }
        val disable = Button(this).apply {
            text = "حذف اعتماد هذا الجهاز"
            setOnClickListener {
                AlertDialog.Builder(this@NativeOfflineAccessActivity)
                    .setTitle("تأكيد حذف اعتماد الدخول")
                    .setMessage("سيتم تعطيل الدخول بدون إنترنت على هذا الجهاز. هل تريد المتابعة؟")
                    .setNegativeButton("إلغاء", null)
                    .setPositiveButton("حذف") { _, _ ->
                        bridge.disableOfflineLogin(uid)
                        Toast.makeText(this@NativeOfflineAccessActivity, "تم حذف اعتماد هذا الجهاز", Toast.LENGTH_SHORT).show()
                        refresh()
                    }
                    .show()
            }
        }
        root.addView(status); root.addView(enable); root.addView(disable)
        setContentView(root)
        refresh()
    }

    private fun refresh() {
        status.text = "حالة الدخول بدون إنترنت: ${JSONObject(bridge.getOfflineLoginStatus(uid)).optString("status", "none")}"
    }
}
