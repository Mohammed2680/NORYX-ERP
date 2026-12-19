package com.debts.android

import android.text.Editable
import android.text.InputFilter
import android.text.TextWatcher
import android.view.View
import android.view.ViewGroup
import android.widget.EditText
import android.widget.TextView
import java.util.Locale

/** Shared Native input policy: western digits, type-safe filtering and language-aware direction. */
object InputProtection {
    enum class Kind { TEXT, INTEGER, DECIMAL, PHONE, DATE }
    @Volatile private var appLanguage = Locale.getDefault().language

    fun setLanguage(language: String) {
        appLanguage = if (language.lowercase(Locale.US).startsWith("en")) "en" else "ar"
    }

    fun western(value: CharSequence?): String = value?.toString()
        .orEmpty()
        .replace('٠', '0').replace('١', '1').replace('٢', '2').replace('٣', '3').replace('٤', '4')
        .replace('٥', '5').replace('٦', '6').replace('٧', '7').replace('٨', '8').replace('٩', '9')
        .replace('۰', '0').replace('۱', '1').replace('۲', '2').replace('۳', '3').replace('۴', '4')
        .replace('۵', '5').replace('۶', '6').replace('۷', '7').replace('۸', '8').replace('۹', '9')

    fun sanitize(value: CharSequence?, kind: Kind): String {
        val normalized = western(value).replace(Regex("\\s+"), "")
        if (kind == Kind.TEXT) return normalized
        if (kind == Kind.DATE) {
            val digits = normalized.filter { it in '0'..'9' }.take(8)
            return when {
                digits.length > 4 -> digits.substring(0, 2) + "/" + digits.substring(2, 4) + "/" + digits.substring(4)
                digits.length > 2 -> digits.substring(0, 2) + "/" + digits.substring(2)
                else -> digits
            }
        }
        var result = normalized.filter { it in '0'..'9' || (it == '.' && kind == Kind.DECIMAL) }
        if (kind != Kind.DECIMAL) result = result.substringBefore('.')
        if (kind == Kind.DECIMAL) {
            val first = result.indexOf('.')
            if (first >= 0) result = result.substring(0, first + 1) + result.substring(first + 1).replace(".", "")
        }
        return result
    }

    fun attach(editText: EditText, kind: Kind = Kind.TEXT) {
        editText.tag = "debtix-input-${kind.name.lowercase(Locale.US)}"
        var updating = false
        editText.filters = arrayOf(InputFilter { source, _, _, _, _, _ -> sanitize(source, kind) })
        editText.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) = Unit
            override fun afterTextChanged(s: Editable?) {
                if (updating) return
                val next = sanitize(s, kind)
                if (s?.toString() != next) {
                    updating = true
                    editText.setText(next)
                    editText.setSelection(next.length)
                    updating = false
                }
                applyDirection(editText, kind)
            }
        })
        applyDirection(editText, kind)
    }

    fun applyDirection(view: TextView, kind: Kind = Kind.TEXT) {
        if (kind != Kind.TEXT) {
            view.textDirection = View.TEXT_DIRECTION_LTR
            view.textAlignment = View.TEXT_ALIGNMENT_VIEW_START
            return
        }
        view.textDirection = if (appLanguage == "en") View.TEXT_DIRECTION_LTR else View.TEXT_DIRECTION_RTL
        view.textAlignment = View.TEXT_ALIGNMENT_VIEW_START
    }

    fun attachAll(root: View) {
        if (root is EditText) attach(root, infer(root))
        if (root is ViewGroup) for (i in 0 until root.childCount) attachAll(root.getChildAt(i))
    }

    private fun infer(editText: EditText): Kind {
        val tag = editText.tag?.toString().orEmpty()
        val hint = editText.hint?.toString().orEmpty().lowercase(Locale.US)
        return when {
            tag.contains("date") || hint.contains("تاريخ") || hint.contains("dd/mm/yyyy") -> Kind.DATE
            tag.contains("phone") || hint.contains("هاتف") || hint.contains("جوال") || hint.contains("phone") -> Kind.PHONE
            tag.contains("decimal") || editText.inputType and android.text.InputType.TYPE_NUMBER_FLAG_DECIMAL != 0 -> Kind.DECIMAL
            editText.inputType and android.text.InputType.TYPE_CLASS_NUMBER != 0 -> Kind.INTEGER
            else -> Kind.TEXT
        }
    }
}
