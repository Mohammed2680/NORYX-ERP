package com.debts.android

internal val NATIVE_CURRENCIES = listOf("YER", "SAR", "USD", "EGP", "AED", "SDG", "KWD", "QAR", "OMR", "BHD", "JOD", "IQD", "EUR", "GBP", "TRY", "ILS", "LBP", "SYP", "LYD", "TND", "DZD", "MAD", "MRU", "SOS", "DJF", "KMF")

internal fun normalizeNativeCurrencyCode(value: String?): String {
    val raw = value?.trim().orEmpty()
    if (raw.isBlank() || raw == "UNSPECIFIED") return "YER"
    return when (raw) {
        "ريال يمني" -> "YER"
        "ريال سعودي" -> "SAR"
        "دولار أمريكي" -> "USD"
        "جنيه مصري" -> "EGP"
        "درهم إماراتي" -> "AED"
        "جنيه سوداني" -> "SDG"
        else -> raw
    }
}

internal fun nativeCurrencySymbol(codeValue: String, english: Boolean = false): String {
    val code = normalizeNativeCurrencyCode(codeValue)
    if (english) return code
    return when (code) {
        "YER" -> "ر.ي"; "SAR" -> "ر.س"; "USD" -> "$"; "EGP" -> "ج.م"
        "AED" -> "د.إ"; "SDG" -> "ج.س"; "KWD" -> "د.ك"; "QAR" -> "ر.ق"
        "OMR" -> "ر.ع"; "BHD" -> "د.ب"; "JOD" -> "د.أ"; "IQD" -> "د.ع"
        "EUR" -> "€"; "GBP" -> "£"; "TRY" -> "₺"; "ILS", "₪" -> "₪"
        "LBP" -> "ل.ل"; "SYP" -> "ل.س"; "LYD" -> "د.ل"; "TND" -> "د.ت"
        "DZD" -> "د.ج"; "MAD" -> "د.م"; "MRU" -> "أ.م"; "SOS" -> "ش.ص"
        "DJF" -> "ف.ج"; "KMF" -> "ف.ق"; else -> code
    }
}

/** Uses Western digits/grouping and amount-first order in both RTL and LTR. */
internal fun formatNativeCurrencyAmount(value: Double, currencyCode: String?, english: Boolean = false): String {
    val amount = java.text.DecimalFormat("#,##0.######", java.text.DecimalFormatSymbols(java.util.Locale.US)).format(value)
    val currency = nativeCurrencySymbol(currencyCode.orEmpty(), english)
    return "$amount $currency"
}

internal fun formatNativeCurrencyBalances(balances: Map<String, Double>): String {
    val lines = balances.entries
        .sortedBy { it.key }
        .map { (code, value) -> formatNativeCurrencyAmount(if (kotlin.math.abs(value) <= 0.0001) 0.0 else value, code) }
    return lines.ifEmpty { listOf(formatNativeCurrencyAmount(0.0, "YER")) }.joinToString("\n")
}
