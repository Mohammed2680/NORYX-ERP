package com.debts.android

import android.app.Activity
import android.os.Bundle
import android.view.View
import android.widget.Button
import android.widget.CheckBox
import android.widget.EditText
import android.widget.TextView
import android.widget.Toast
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.lifecycle.lifecycleScope
import com.google.android.libraries.identity.googleid.GetGoogleIdOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.google.android.libraries.identity.googleid.GoogleIdTokenParsingException
import kotlinx.coroutines.launch
import androidx.appcompat.app.AppCompatActivity
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.GoogleAuthProvider
import com.google.firebase.auth.UserProfileChangeRequest
import org.json.JSONObject

/**
 * Isolated Native login screen for staged migration.
 * It is not the launcher yet; the existing WebView flow remains untouched
 * until this screen passes the same authentication and session tests.
 */
class NativeLoginActivity : AppCompatActivity() {
    private val googleWebClientId =
        "97332781212-34d23t185nccaq2bmcjh6kmagndtf2op.apps.googleusercontent.com"

    private lateinit var auth: FirebaseAuth
    private lateinit var email: EditText
    private lateinit var password: EditText
    private lateinit var shopName: EditText
    private lateinit var submit: Button
    private lateinit var google: Button
    private lateinit var status: TextView
    private lateinit var remember: CheckBox
    private lateinit var credentialManager: CredentialManager
    private var signupMode = false

    private fun beginGoogleSignIn() {
        lifecycleScope.launch {
            try {
                val googleIdOption = GetGoogleIdOption.Builder()
                    .setServerClientId(googleWebClientId)
                    .setFilterByAuthorizedAccounts(false)
                    .setAutoSelectEnabled(false)
                    .build()
                val request = GetCredentialRequest.Builder()
                    .addCredentialOption(googleIdOption)
                    .build()
                val result = credentialManager.getCredential(this@NativeLoginActivity, request)
                val credential = result.credential
                if (credential is CustomCredential &&
                    credential.type == GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL
                ) {
                    val googleCredential = try {
                        GoogleIdTokenCredential.createFrom(credential.data)
                    } catch (_: GoogleIdTokenParsingException) {
                        status.text = "تعذر قراءة بيانات حساب Google"
                        google.isEnabled = true
                        return@launch
                    }
                    val firebaseCredential = GoogleAuthProvider.getCredential(googleCredential.idToken, null)
                    auth.signInWithCredential(firebaseCredential).addOnCompleteListener(this@NativeLoginActivity) { authResult ->
                        google.isEnabled = true
                        if (!authResult.isSuccessful) {
                            status.text = authResult.exception?.localizedMessage ?: "تعذر تسجيل الدخول عبر Google"
                            return@addOnCompleteListener
                        }
                        completeNativeLogin()
                    }
                } else {
                    status.text = "لم يتم اختيار حساب Google صالح"
                    google.isEnabled = true
                }
            } catch (error: Exception) {
                google.isEnabled = true
                status.text = error.localizedMessage ?: "تعذر تسجيل الدخول عبر Google"
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_native_login)

        auth = FirebaseAuth.getInstance()
        credentialManager = CredentialManager.create(this)
        email = findViewById(R.id.nativeEmail)
        password = findViewById(R.id.nativePassword)
        shopName = findViewById(R.id.nativeShopName)
        submit = findViewById(R.id.nativeSubmit)
        google = findViewById(R.id.nativeGoogle)
        status = findViewById(R.id.nativeAuthStatus)
        remember = findViewById(R.id.nativeRemember)
        findViewById<TextView>(R.id.nativeForgotPassword).setOnClickListener { sendPasswordReset() }

        findViewById<TextView>(R.id.nativeLoginTab).setOnClickListener { setMode(false) }
        findViewById<TextView>(R.id.nativeSignupTab).setOnClickListener { setMode(true) }
        submit.setOnClickListener { submitAuth() }
        google.setOnClickListener {
            google.isEnabled = false
            status.text = "جارٍ فتح حساب Google..."
            beginGoogleSignIn()
        }

        setMode(false)
    }

    private fun setMode(signup: Boolean) {
        signupMode = signup
        findViewById<TextView>(R.id.nativeShopLabel).visibility = if (signup) View.VISIBLE else View.GONE
        shopName.visibility = if (signup) View.VISIBLE else View.GONE
        submit.text = if (signup) "إنشاء حساب" else "تسجيل الدخول"
        status.text = ""
    }

    private fun sendPasswordReset() {
        val emailValue = email.text.toString().trim()
        if (emailValue.isBlank()) {
            status.text = "أدخل بريدك الإلكتروني أولاً"
            return
        }
        status.text = "جارٍ إرسال رابط إعادة التعيين..."
        auth.sendPasswordResetEmail(emailValue).addOnCompleteListener(this) { result ->
            status.text = if (result.isSuccessful) {
                "تم إرسال رابط إعادة تعيين كلمة المرور"
            } else {
                result.exception?.localizedMessage ?: "تعذر إرسال الرابط"
            }
        }
    }

    private fun submitAuth() {
        val emailValue = email.text.toString().trim()
        val passwordValue = password.text.toString()
        if (emailValue.isBlank() || passwordValue.isBlank()) {
            status.text = "أدخل البريد الإلكتروني وكلمة المرور"
            return
        }
        if (signupMode && passwordValue.length < 6) {
            status.text = "يجب أن تكون كلمة المرور 6 أحرف على الأقل"
            return
        }

        submit.isEnabled = false
        status.text = "جارٍ التحقق..."
        val task = if (signupMode) {
            auth.createUserWithEmailAndPassword(emailValue, passwordValue)
        } else {
            auth.signInWithEmailAndPassword(emailValue, passwordValue)
        }

        task.addOnCompleteListener(this) { result ->
            submit.isEnabled = true
            if (!result.isSuccessful) {
                status.text = result.exception?.localizedMessage ?: "تعذر إتمام العملية"
                return@addOnCompleteListener
            }

            val activityName = if (signupMode) shopName.text.toString().trim() else ""
            if (activityName.isNotBlank()) {
                auth.currentUser?.updateProfile(
                    UserProfileChangeRequest.Builder()
                        .setDisplayName(activityName)
                        .build()
                )?.addOnCompleteListener {
                    completeNativeLogin(activityName)
                } ?: completeNativeLogin(activityName)
            } else {
                completeNativeLogin()
            }
        }
    }

    private fun completeNativeLogin(activityName: String = "") {
        val uid = auth.currentUser?.uid.orEmpty()
        if (uid.isBlank()) {
            status.text = "تعذر تثبيت جلسة المستخدم"
            return
        }
        val bridge = AndroidBridge(this, null)
        bridge.setCurrentUser(uid)
        if (activityName.isNotBlank()) {
            bridge.saveAppSettings(
                JSONObject()
                    .put("shopName", activityName)
                    .put("storeName", activityName)
                    .put("shopNameUserConfigured", true)
                    .toString()
            )
        }
        NativeDataRepository(this).migrateLegacyDataToUser(uid)
        NativeSyncCoordinator(this).start()
        status.setTextColor(getColor(R.color.accent))
        status.text = "تم تسجيل الدخول بنجاح"
        Toast.makeText(this, "مرحبًا بك في نوريكس", Toast.LENGTH_SHORT).show()
        startActivity(android.content.Intent(this, NativeDashboardActivity::class.java))
        finish()
    }
}
