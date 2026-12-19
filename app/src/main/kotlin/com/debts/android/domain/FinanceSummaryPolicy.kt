package com.debts.android.domain

import java.util.Calendar
import java.util.Locale
import java.util.TimeZone

/**
 * Pure Kotlin finance calculation & month-boundary policy (minSdk 24 compatible).
 *
 * Locked M0 decisions:
 * - Item #3: "saving" ("الحصالة") remains SUBTRACTED from balance by currency,
 *   matching legacy finance.js line 62 verbatim.
 * - Item #4: All month/day boundaries use the device's LOCAL TimeZone instead of
 *   mixing UTC toISOString() with local Date().
 */
object FinanceSummaryPolicy {

    data class Entry(
        val type: String,
        val amount: Double,
        val currencyCode: String?,
        val date: String?
    )

    data class CurrencySummary(
        val income: Map<String, Double>,
        val expense: Map<String, Double>,
        val saving: Map<String, Double>,
        val balance: Map<String, Double>
    )

    /** Returns "yyyy-MM" in the given local TimeZone (defaults to device local). */
    fun localYearMonth(nowMillis: Long = System.currentTimeMillis(), timeZone: TimeZone = TimeZone.getDefault()): String {
        val cal = Calendar.getInstance(timeZone).apply { timeInMillis = nowMillis }
        val year = cal.get(Calendar.YEAR)
        val month = cal.get(Calendar.MONTH) + 1
        return String.format(Locale.US, "%04d-%02d", year, month)
    }

    /** Returns "yyyy-MM-dd" in the given local TimeZone (defaults to device local). */
    fun localDate(nowMillis: Long = System.currentTimeMillis(), timeZone: TimeZone = TimeZone.getDefault()): String {
        val cal = Calendar.getInstance(timeZone).apply { timeInMillis = nowMillis }
        val year = cal.get(Calendar.YEAR)
        val month = cal.get(Calendar.MONTH) + 1
        val day = cal.get(Calendar.DAY_OF_MONTH)
        return String.format(Locale.US, "%04d-%02d-%02d", year, month, day)
    }

    fun normalizeCurrency(raw: String?, fallback: String = "UNSPECIFIED"): String =
        raw?.trim()?.uppercase(Locale.US)?.takeIf { it.isNotEmpty() } ?: fallback

    /**
     * Computes per-currency totals for all entries.
     * Locked Item #3: balance = income - expense - saving.
     */
    fun summarize(entries: List<Entry>, defaultCurrency: String = "UNSPECIFIED"): CurrencySummary {
        val income = linkedMapOf<String, Double>()
        val expense = linkedMapOf<String, Double>()
        val saving = linkedMapOf<String, Double>()
        val balance = linkedMapOf<String, Double>()

        entries.forEach { entry ->
            val code = normalizeCurrency(entry.currencyCode, defaultCurrency)
            val amt = if (entry.amount.isFinite()) entry.amount else 0.0
            when (entry.type) {
                "income" -> {
                    income[code] = (income[code] ?: 0.0) + amt
                    balance[code] = (balance[code] ?: 0.0) + amt
                }
                "expense" -> {
                    expense[code] = (expense[code] ?: 0.0) + amt
                    balance[code] = (balance[code] ?: 0.0) - amt
                }
                "saving" -> {
                    saving[code] = (saving[code] ?: 0.0) + amt
                    // Locked Item #3: keep current behavior (subtracted from balance)
                    balance[code] = (balance[code] ?: 0.0) - amt
                }
            }
        }
        return CurrencySummary(income, expense, saving, balance)
    }

    /**
     * Filters entries belonging to the current local device month (Locked Item #4).
     */
    fun filterForLocalMonth(
        entries: List<Entry>,
        nowMillis: Long = System.currentTimeMillis(),
        timeZone: TimeZone = TimeZone.getDefault()
    ): List<Entry> {
        val targetMonth = localYearMonth(nowMillis, timeZone)
        return entries.filter { it.date.orEmpty().take(7) == targetMonth }
    }
}
