package com.debts.android

import android.app.AlertDialog
import android.graphics.Color
import android.os.Bundle
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import java.util.concurrent.Executors

/** Native device-management screen backed by the authenticated Laravel API. */
class NativeDevicesActivity : AppCompatActivity() {
    private lateinit var list: LinearLayout
    private val laravelApi by lazy { LaravelSyncApi(this) }
    private val executor = Executors.newSingleThreadExecutor()
    private var isDark = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        isDark = NativeTheme.dark(this)
        list = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(24, 28, 24, 24)
            setBackgroundColor(NativeTheme.background(isDark))
        }
        setContentView(list)
        loadDevices()
    }

    override fun onResume() {
        super.onResume()
        if (::list.isInitialized) {
            isDark = NativeTheme.dark(this)
            loadDevices()
        }
    }

    override fun onDestroy() {
        executor.shutdownNow()
        super.onDestroy()
    }

    private fun loadDevices() {
        val uid = NativeAuthSession(this).currentUserId()
        list.removeAllViews()
        list.setBackgroundColor(NativeTheme.background(isDark))
        list.addView(TextView(this).apply {
            text = "إدارة الأجهزة"
            textSize = 26f
            setTextColor(NativeTheme.primaryText(isDark))
        })
        list.addView(android.widget.Button(this).apply {
            text = "تحديث قائمة الأجهزة"
            setOnClickListener { loadDevices() }
        })
        executor.execute {
            try {
                val devices = laravelApi.listDevices(uid)
                runOnUiThread {
                    for (i in 0 until devices.length()) {
                        val doc = devices.optJSONObject(i) ?: continue
                        val deviceId = doc.optString("device_id", doc.optString("deviceId"))
                        val name = doc.optString("device_name", doc.optString("deviceName", "جهاز أندرويد"))
                        val status = doc.optString("status", "active")
                    val row = TextView(this).apply {
                        text = "$name\nالحالة: $status\nالمعرّف: $deviceId"
                        textSize = 16f
                        setPadding(18, 18, 18, 18)
                        setTextColor(NativeTheme.primaryText(isDark))
                        setBackgroundColor(if (isDark) Color.rgb(17, 29, 50) else Color.WHITE)
                        setOnClickListener {
                            val next = if (status == "disabled") "active" else "disabled"
                            val action = if (next == "disabled") "تعطيل" else "تفعيل"
                            AlertDialog.Builder(this@NativeDevicesActivity)
                                .setTitle("تأكيد تغيير حالة الجهاز")
                                .setMessage("هل تريد $action الجهاز $name؟")
                                .setNegativeButton("إلغاء", null)
                                .setPositiveButton("تأكيد") { _, _ ->
                                    executor.execute {
                                        try {
                                            laravelApi.updateDeviceStatus(uid, deviceId, next)
                                            runOnUiThread { loadDevices() }
                                        } catch (_: Throwable) {
                                            runOnUiThread { Toast.makeText(this@NativeDevicesActivity, "تعذر تغيير حالة الجهاز", Toast.LENGTH_SHORT).show() }
                                        }
                                    }
                                }
                                .show()
                        }
                    }
                    list.addView(row, LinearLayout.LayoutParams(-1, -2))
                    }
                }
            } catch (_: Throwable) {
                runOnUiThread { Toast.makeText(this, "تعذر تحميل الأجهزة", Toast.LENGTH_SHORT).show() }
            }
        }
    }
}
