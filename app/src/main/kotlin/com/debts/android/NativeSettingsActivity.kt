package com.debts.android

import android.os.Bundle
import android.widget.Button
import android.widget.CheckBox
import android.widget.EditText
import android.widget.LinearLayout
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.UserProfileChangeRequest
import org.json.JSONObject

/** Native settings foundation using the existing per-user settings blob. */
class NativeSettingsActivity : AppCompatActivity() {
    private lateinit var displayName: EditText
    private lateinit var accountEmail: EditText
    private lateinit var store: EditText
    private lateinit var phone: EditText
    private lateinit var currency: EditText
    private lateinit var darkMode: CheckBox
    private lateinit var repository: NativeDataRepository
    private var isDark = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        repository = NativeDataRepository(this)
        isDark = NativeTheme.dark(this)
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(24, 28, 24, 24)
            setBackgroundColor(NativeTheme.background(isDark))
        }
        displayName = field("اسم الحساب")
        accountEmail = field("البريد الإلكتروني").apply { isEnabled = false }
        store = field("اسم المتجر")
        phone = field("رقم الهاتف")
        currency = field("العملة")
        darkMode = CheckBox(this).apply {
            text = "تفعيل الوضع الليلي"
            setTextColor(NativeTheme.primaryText(isDark))
        }
        root.addView(displayName); root.addView(accountEmail); root.addView(store); root.addView(phone); root.addView(currency); root.addView(darkMode)
        root.addView(Button(this).apply {
            text = "حفظ الإعدادات"
            setOnClickListener { save() }
        })
        root.addView(Button(this).apply {
            text = "إرسال رابط إعادة تعيين كلمة المرور"
            setOnClickListener {
                val email = FirebaseAuth.getInstance().currentUser?.email.orEmpty()
                if (email.isBlank()) {
                    Toast.makeText(this@NativeSettingsActivity, "لا يوجد بريد إلكتروني للحساب", Toast.LENGTH_SHORT).show()
                } else {
                    FirebaseAuth.getInstance().sendPasswordResetEmail(email).addOnCompleteListener { result ->
                        Toast.makeText(this@NativeSettingsActivity, if (result.isSuccessful) "تم إرسال رابط إعادة التعيين إلى البريد" else "تعذر إرسال رابط إعادة التعيين", Toast.LENGTH_LONG).show()
                    }
                }
            }
        })
        setContentView(root)
        load()
    }

    override fun onResume() {
        super.onResume()
        if (::repository.isInitialized) {
            isDark = NativeTheme.dark(this)
            load()
        }
    }

    private fun field(hintText: String) = EditText(this).apply {
        hint = hintText
        setSingleLine(true)
        InputProtection.attach(this, if (hintText.contains("هاتف")) InputProtection.Kind.PHONE else InputProtection.Kind.TEXT)
        setTextColor(NativeTheme.primaryText(isDark))
        setHintTextColor(if (isDark) android.graphics.Color.LTGRAY else android.graphics.Color.GRAY)
        layoutParams = LinearLayout.LayoutParams(-1, 58)
    }

    private fun load() {
        val current = repository.settings(NativeAuthSession(this).currentUserId())
        val user = FirebaseAuth.getInstance().currentUser
        displayName.setText(user?.displayName.orEmpty())
        accountEmail.setText(user?.email.orEmpty())
        store.setText(current?.storeName.orEmpty())
        phone.setText(current?.phone.orEmpty())
        currency.setText(current?.currency.orEmpty())
        darkMode.isChecked = try { JSONObject(repository.settingsJson(NativeAuthSession(this).currentUserId()).orEmpty()).optString("theme", "light") == "dark" } catch (_: Exception) { false }
    }

    private fun save() {
        val uid = NativeAuthSession(this).currentUserId()
        val user = FirebaseAuth.getInstance().currentUser
        val nameValue = displayName.text.toString().trim()
        if (user != null && nameValue.isNotBlank()) {
            user.updateProfile(UserProfileChangeRequest.Builder().setDisplayName(nameValue).build())
        }
        val existing = repository.settingsJson(uid).orEmpty()
        val json = try { if (existing.isBlank()) JSONObject() else JSONObject(existing) } catch (_: Exception) { JSONObject() }
        json.put("storeName", store.text.toString().trim())
        json.put("phone", phone.text.toString().trim())
        json.put("currency", currency.text.toString().trim())
        json.put("theme", if (darkMode.isChecked) "dark" else "light")
        if (repository.saveSettingsJson(uid, json.toString())) {
            NativeSyncCoordinator(this).requestFlush()
            Toast.makeText(this, "تم حفظ الإعدادات وسيُطبّق المظهر عند فتح الشاشة التالية", Toast.LENGTH_SHORT).show()
        } else {
            Toast.makeText(this, "تعذر حفظ الإعدادات", Toast.LENGTH_SHORT).show()
        }
    }
}
