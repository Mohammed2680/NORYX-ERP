package com.debts.android

import android.os.Build
import androidx.biometric.BiometricManager
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity

/**
 * طبقة رفيعة فوق مكتبة AndroidX Biometric.
 *
 * تعتمد بالكامل على بصمة/وجه الجهاز نفسه (المسجّلة أصلاً في إعدادات
 * أندرويد) عبر BiometricPrompt، ولا تُنشئ أو تخزّن أي بصمة خاصة
 * بالتطبيق. لا تُستخدم إلا بعد أن يُفعّلها المستخدم صراحة من صفحة
 * الإعدادات.
 */
object BiometricHelper {

    /**
     * السبب الجذري لعطل البصمة على أندرويد 10 تحديداً:
     *
     * توثيق أندرويد الرسمي يذكر صراحة أن تركيبة المصادقات
     * BIOMETRIC_STRONG | DEVICE_CREDENTIAL (وكذلك DEVICE_CREDENTIAL
     * وحدها) غير مدعومة إطلاقاً على أندرويد 10 (API 29) وما دون —
     * تدعمها المنصة فقط من أندرويد 11 (API 30) فصاعداً. استدعاء
     * canAuthenticate() أو setAllowedAuthenticators() بهذه التركيبة
     * على API 28/29 يرمي IllegalArgumentException، وهو ما كان يُلتقط
     * لاحقاً كخطأ عام ("تعذر التحقق من دعم البصمة على هذا الجهاز")
     * بدل أن يُميَّز كحالة جهاز مدعوم فعلياً.
     *
     * الإصلاح الصحيح (وليس حلاً خاصاً بإصدار واحد): اختيار مجموعة
     * المصادقات المسموحة ديناميكياً حسب مستوى API الفعلي للجهاز، بحيث
     * تعمل نفس الشيفرة بشكل صحيح على كل إصدارات أندرويد المدعومة.
     */
    fun allowedAuthenticators(): Int {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            BiometricManager.Authenticators.BIOMETRIC_STRONG or
                BiometricManager.Authenticators.DEVICE_CREDENTIAL
        } else {
            // قبل API 30: لا يمكن دمج DEVICE_CREDENTIAL مع BIOMETRIC_STRONG.
            // نعتمد على البصمة/الوجه القوي فقط، مع زر إلغاء بدل بديل قفل
            // الجهاز (مطلوب من المكتبة عند عدم تضمين DEVICE_CREDENTIAL).
            BiometricManager.Authenticators.BIOMETRIC_STRONG
        }
    }

    /**
     * نتائج التحقق من إمكانية استخدام البصمة، لعرض رسالة مناسبة
     * للمستخدم بدل تفعيل الخيار بصمت مع فشله لاحقاً.
     */
    enum class Availability {
        AVAILABLE,
        NO_HARDWARE,
        HARDWARE_UNAVAILABLE,
        NONE_ENROLLED,
        UNKNOWN
    }

    fun checkAvailability(activity: FragmentActivity): Availability {

        return try {

            val manager = BiometricManager.from(activity)

            when (manager.canAuthenticate(allowedAuthenticators())) {

                BiometricManager.BIOMETRIC_SUCCESS ->
                    Availability.AVAILABLE

                BiometricManager.BIOMETRIC_ERROR_NO_HARDWARE ->
                    Availability.NO_HARDWARE

                BiometricManager.BIOMETRIC_ERROR_HW_UNAVAILABLE ->
                    Availability.HARDWARE_UNAVAILABLE

                BiometricManager.BIOMETRIC_ERROR_NONE_ENROLLED ->
                    Availability.NONE_ENROLLED

                else -> Availability.UNKNOWN
            }

        } catch (e: Exception) {
            // دفاع إضافي: لا نسمح لأي استثناء غير متوقع (اختلاف تصنيع/OEM،
            // إلخ) بإسقاط التطبيق؛ نُبلغ الحالة كـ"غير معروفة" بدل ذلك.
            Availability.UNKNOWN
        }
    }

    fun availabilityMessage(result: Availability): String {
        return when (result) {
            Availability.AVAILABLE -> ""
            Availability.NO_HARDWARE -> "هذا الجهاز لا يدعم المصادقة البيومترية"
            Availability.HARDWARE_UNAVAILABLE -> "المستشعر البيومتري غير متاح حالياً، حاول لاحقاً"
            Availability.NONE_ENROLLED -> "لا توجد بصمة أو وجه مسجّل على هذا الجهاز، فعّلها من إعدادات الهاتف أولاً"
            Availability.UNKNOWN -> "تعذر التحقق من دعم البصمة على هذا الجهاز"
        }
    }

    /**
     * يعرض نافذة BiometricPrompt الأصلية لأندرويد. onSuccess/onFailure
     * تُستدعى دائماً على الخيط الرئيسي (UI thread).
     */
    fun authenticate(
        activity: FragmentActivity,
        title: String = "تسجيل الدخول بالبصمة",
        subtitle: String = "استخدم بصمتك أو وجهك لتسجيل الدخول إلى نوريكس",
        onSuccess: () -> Unit,
        onFailure: (reason: String, errorCode: Int) -> Unit
    ) {

        val executor = ContextCompat.getMainExecutor(activity)

        val callback = object : BiometricPrompt.AuthenticationCallback() {

            override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                super.onAuthenticationSucceeded(result)
                onSuccess()
            }

            override fun onAuthenticationError(errorCode: Int, errString: CharSequence) {
                super.onAuthenticationError(errorCode, errString)
                onFailure(errString.toString(), errorCode)
            }

            override fun onAuthenticationFailed() {
                super.onAuthenticationFailed()
                // لا نستدعي onFailure هنا مباشرة؛ هذا يعني محاولة بصمة خاطئة
                // واحدة فقط، والنافذة تبقى مفتوحة للمحاولة مرة أخرى.
                // onFailure ستُستدعى فعلياً من onAuthenticationError إن ألغى
                // المستخدم العملية أو استنفد المحاولات.
            }
        }

        val prompt = BiometricPrompt(activity, executor, callback)

        val builder = BiometricPrompt.PromptInfo.Builder()
            .setTitle(title)
            .setSubtitle(subtitle)
            .setAllowedAuthenticators(allowedAuthenticators())

        // BiometricPrompt يتطلب زر إلغاء صريح كلما لم يكن DEVICE_CREDENTIAL
        // ضمن المصادقات المسموحة (حالة كل الأجهزة قبل API 30 هنا)، وإلا
        // يرمي استثناءً عند البناء.
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R) {
            builder.setNegativeButtonText("إلغاء")
        }

        prompt.authenticate(builder.build())
    }
}
