package com.debts.android

import android.content.Context
import android.text.format.DateFormat
import android.text.method.PasswordTransformationMethod
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/** Converts both Arabic-Indic digit sets to Western digits without changing non-digit text. */
fun String.toWesternDigitsText(): String = buildString(length) {
    for (ch in this@toWesternDigitsText) {
        append(
            when (ch) {
                in '٠'..'٩' -> ('0'.code + (ch.code - '٠'.code)).toChar()
                in '۰'..'۹' -> ('0'.code + (ch.code - '۰'.code)).toChar()
                else -> ch
            }
        )
    }
}

fun String.toWesternDoubleOrNull(): Double? = toWesternDigitsText().replace('٫', '.').replace('٬', ',').replace(",", "").trim().toDoubleOrNull()

private fun parseSystemDate(value: String): Date? {
    val text = value.trim()
    if (text.isBlank()) return null
    return try {
        val pattern = when {
        text.matches(Regex("\\d{2}/\\d{2}/\\d{4}")) -> "dd/MM/yyyy"
        text.getOrNull(4) == '/' -> "yyyy/MM/dd"
        else -> "yyyy-MM-dd"
    }
        SimpleDateFormat(pattern, Locale.US).apply { isLenient = false }.parse(text.take(10))
    } catch (_: Exception) {
        null
    }
}

fun Context.formatSystemDateText(value: String): String {
    val date = parseSystemDate(value) ?: return value.toWesternDigitsText()
    return SimpleDateFormat("dd/MM/yyyy", Locale.US).format(date).toWesternDigitsText()
}

fun Context.formatSystemTimeText(value: String): String {
    val text = value.trim()
    if (text.isBlank()) return ""
    val date = try {
        SimpleDateFormat("HH:mm", Locale.US).apply { isLenient = false }.parse(text.toWesternDigitsText().take(5))
    } catch (_: Exception) {
        null
    } ?: return text.toWesternDigitsText()
    return DateFormat.getTimeFormat(this).format(date).toWesternDigitsText()
}

/** Normalizes only visible native text; database values and non-text views are untouched. */
fun normalizeWesternDigitsInView(root: View?) {
    if (root == null) return
    if (root is TextView && root.transformationMethod !is PasswordTransformationMethod) {
        val current = root.text?.toString().orEmpty()
        val normalized = current.toWesternDigitsText()
        if (normalized != current) root.text = normalized
    }
    if (root is ViewGroup) {
        for (index in 0 until root.childCount) {
            normalizeWesternDigitsInView(root.getChildAt(index))
        }
    }
}
