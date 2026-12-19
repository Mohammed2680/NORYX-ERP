package com.debts.android.coreledger.data

import com.debts.android.NativeCustomer
import com.debts.android.NativeTransaction
import com.debts.android.normalizeNativeCurrencyCode
import java.text.Collator
import java.text.SimpleDateFormat
import java.util.Locale
import kotlin.math.abs

/**
 * Pure Kotlin port of the live WebView Core Ledger calculations verified against
 * docs/deobfuscated-js/customers.js and dashboard-currency-carousel.js.
 *
 * All currency math uses isolated per-currency buckets so one currency or customer
 * overpayment never cancels another.
 */
object CoreLedgerCalculations {
    const val EPSILON = 0.0001
    const val CAROUSEL_EPSILON = 0.000001
    // Matches active isCustomerLateMultiCurrency() in customers.js:113 (1 day).
    // Note: legacy unused isCustomerLate() at customers.js:137 uses 864_000_000ms (10 days);
    // flagged explicitly for review before changing behavior.
    const val OVERDUE_FALLBACK_AGE_MS = 86_400_000L

    private val PRIORITY_CURRENCIES = listOf("YER", "SAR", "USD")

    fun effectiveCurrency(raw: String?, defaultCurrencyCode: String): String {
        val trimmed = raw?.trim().orEmpty()
        if (trimmed.isBlank() || trimmed == "UNSPECIFIED") {
            return normalizeNativeCurrencyCode(defaultCurrencyCode)
        }
        return normalizeNativeCurrencyCode(trimmed)
    }

    fun currencyBalances(
        transactions: List<NativeTransaction>,
        defaultCurrencyCode: String
    ): Map<String, Double> {
        val totals = linkedMapOf<String, Double>()
        transactions.forEach { tx ->
            val code = effectiveCurrency(tx.currencyCode, defaultCurrencyCode)
            val delta = when (tx.type) {
                "debt" -> tx.amount - tx.discount
                "payment" -> -tx.amount
                else -> 0.0
            }
            totals[code] = (totals[code] ?: 0.0) + delta
        }
        return totals.mapValues { (_, v) -> if (abs(v) <= EPSILON) 0.0 else v }
    }

    fun outstandingBalances(balances: Map<String, Double>): Map<String, Double> =
        balances.filterValues { it > EPSILON }

    fun paymentTotals(
        transactions: List<NativeTransaction>,
        defaultCurrencyCode: String
    ): Map<String, Double> {
        val totals = linkedMapOf<String, Double>()
        transactions.forEach { tx ->
            if (tx.type != "payment") return@forEach
            val amount = tx.amount.coerceAtLeast(0.0)
            if (amount <= EPSILON) return@forEach
            val code = effectiveCurrency(tx.currencyCode, defaultCurrencyCode)
            totals[code] = (totals[code] ?: 0.0) + amount
        }
        return totals
    }

    fun transactionTimeMs(date: String, time: String): Long {
        val d = date.trim().replace('/', '-')
        if (d.isBlank()) return 0L
        val t = time.trim().take(5).ifBlank { "00:00" }
        val candidates = listOf(
            "yyyy-MM-dd HH:mm" to "$d $t",
            "dd-MM-yyyy HH:mm" to "$d $t",
            "yyyy-MM-dd" to d.take(10),
            "dd-MM-yyyy" to d.take(10)
        )
        for ((pattern, value) in candidates) {
            try {
                val parsed = SimpleDateFormat(pattern, Locale.US).apply {
                    isLenient = false
                }.parse(value)
                if (parsed != null) return parsed.time
            } catch (_: Exception) {
                // try next format
            }
        }
        return 0L
    }

    fun transactionTimeMs(tx: NativeTransaction): Long = transactionTimeMs(tx.date, tx.time)

    fun isCustomerLateMultiCurrency(
        transactions: List<NativeTransaction>,
        defaultCurrencyCode: String,
        nowMs: Long = System.currentTimeMillis()
    ): Boolean {
        val currencies = transactions.map { effectiveCurrency(it.currencyCode, defaultCurrencyCode) }.toSet()
        return currencies.any { code ->
            val scoped = transactions.filter { effectiveCurrency(it.currencyCode, defaultCurrencyCode) == code }
            val debts = scoped
                .filter { it.type == "debt" }
                .sortedWith(compareBy<NativeTransaction>({ transactionTimeMs(it) }, { it.id }))
            var availablePayment = scoped
                .filter { it.type == "payment" }
                .sumOf { it.amount.coerceAtLeast(0.0) }

            debts.any { debt ->
                val initialRemaining = (debt.amount - debt.discount).coerceAtLeast(0.0)
                val applied = minOf(initialRemaining, availablePayment)
                availablePayment -= applied
                val remaining = initialRemaining - applied
                if (remaining <= EPSILON) return@any false
                val dueMs = if (debt.dueDate.isNotBlank()) transactionTimeMs(debt.dueDate, "23:59") else 0L
                val txMs = transactionTimeMs(debt)
                (dueMs > 0L && dueMs < nowMs) || (txMs > 0L && nowMs - txMs >= OVERDUE_FALLBACK_AGE_MS)
            }
        }
    }

    fun summarizeCustomer(
        customer: NativeCustomer,
        transactions: List<NativeTransaction>,
        defaultCurrencyCode: String,
        nowMs: Long = System.currentTimeMillis()
    ): CoreLedgerCustomerSummary {
        val balances = currencyBalances(transactions, defaultCurrencyCode)
        val outstanding = outstandingBalances(balances)
        val payments = paymentTotals(transactions, defaultCurrencyCode)
        val hasPayments = payments.values.any { it > EPSILON }
        val hasPartialPayment = payments.any { (code, paid) ->
            paid > EPSILON && (outstanding[code] ?: 0.0) > EPSILON
        }
        val hasOutstanding = outstanding.isNotEmpty()
        val isLate = hasOutstanding && isCustomerLateMultiCurrency(transactions, defaultCurrencyCode, nowMs)
        val lastTx = transactions.maxWithOrNull(compareBy<NativeTransaction>({ transactionTimeMs(it) }, { it.id }))
        val status = when {
            isLate -> CustomerAccountStatus.LATE
            hasPartialPayment -> CustomerAccountStatus.PARTIAL
            hasOutstanding -> CustomerAccountStatus.DEBTOR
            !hasPayments && balances.isEmpty() -> CustomerAccountStatus.NONE
            balances.values.any { it < -EPSILON } -> CustomerAccountStatus.CREDIT
            else -> CustomerAccountStatus.SETTLED
        }
        return CoreLedgerCustomerSummary(
            customer = customer,
            balancesByCurrency = balances,
            outstandingByCurrency = outstanding,
            paymentTotalsByCurrency = payments,
            hasPayments = hasPayments,
            hasPartialPayment = hasPartialPayment,
            status = status,
            isLate = isLate,
            lastTransaction = lastTx,
            lastActivityMs = lastTx?.let { transactionTimeMs(it) } ?: 0L,
            outstandingSortTotal = outstanding.values.sumOf { it.coerceAtLeast(0.0) }
        )
    }

    fun filterAndSortCustomers(
        items: List<CoreLedgerCustomerSummary>,
        query: String,
        filter: CustomerFilter,
        sort: CustomerSort
    ): List<CoreLedgerCustomerSummary> {
        val q = query.trim().lowercase(Locale.ROOT)
        val filtered = items.filter { item ->
            val matchesQuery = q.isEmpty() ||
                item.customer.name.lowercase(Locale.ROOT).contains(q) ||
                item.customer.phone.contains(q)
            val matchesFilter = when (filter) {
                CustomerFilter.ALL -> true
                CustomerFilter.DEBTOR -> item.outstandingByCurrency.isNotEmpty()
                CustomerFilter.PAID -> item.hasPayments
            }
            matchesQuery && matchesFilter
        }
        return when (sort) {
            CustomerSort.RECENT -> filtered.sortedWith(
                compareByDescending<CoreLedgerCustomerSummary> { it.lastActivityMs }
                    .thenByDescending { it.customer.id }
            )
            CustomerSort.NAME_ASC -> {
                val collator = Collator.getInstance(Locale.forLanguageTag("ar"))
                filtered.sortedWith { a, b -> collator.compare(a.customer.name, b.customer.name) }
            }
            CustomerSort.AMOUNT_DESC -> filtered.sortedWith(
                compareByDescending<CoreLedgerCustomerSummary> { it.outstandingSortTotal }
                    .thenByDescending { it.customer.id }
            )
            CustomerSort.AMOUNT_ASC -> filtered.sortedWith(
                compareBy<CoreLedgerCustomerSummary> { it.outstandingSortTotal }
                    .thenByDescending { it.customer.id }
            )
        }
    }

    /** Matches dashboard-currency-carousel.js ordering: YER, SAR, USD, then earliest tx, then alpha. */
    fun orderCurrencySlides(
        receivableByCurrency: Map<String, Double>,
        transactions: List<NativeTransaction>,
        defaultCurrencyCode: String
    ): List<CurrencyBalanceEntry> {
        val firstSeen = linkedMapOf<String, Int>()
        transactions
            .sortedWith(compareBy<NativeTransaction>({ "${it.date} ${it.time}" }, { it.id }))
            .forEachIndexed { idx, tx ->
                val code = effectiveCurrency(tx.currencyCode, defaultCurrencyCode)
                if (!firstSeen.containsKey(code)) firstSeen[code] = idx
            }

        return receivableByCurrency.entries
            .filter { it.value > CAROUSEL_EPSILON }
            .sortedWith { a, b ->
                val pa = PRIORITY_CURRENCIES.indexOf(a.key).let { if (it == -1) 99 else it }
                val pb = PRIORITY_CURRENCIES.indexOf(b.key).let { if (it == -1) 99 else it }
                if (pa != pb) {
                    pa - pb
                } else {
                    val fa = firstSeen[a.key] ?: Int.MAX_VALUE
                    val fb = firstSeen[b.key] ?: Int.MAX_VALUE
                    if (fa != fb) fa - fb else a.key.compareTo(b.key)
                }
            }
            .map { CurrencyBalanceEntry(it.key, it.value) }
    }

    fun buildDashboardMetrics(
        summaries: List<CoreLedgerCustomerSummary>,
        transactions: List<NativeTransaction>,
        defaultCurrencyCode: String
    ): CoreLedgerDashboardMetrics {
        val receivableByCurrency = linkedMapOf<String, Double>()
        val paidByCurrency = linkedMapOf<String, Double>()

        summaries.forEach { summary ->
            // Each customer's positive balance only — overpayment never cancels another customer's debt.
            summary.outstandingByCurrency.forEach { (code, value) ->
                if (value > EPSILON) {
                    receivableByCurrency[code] = (receivableByCurrency[code] ?: 0.0) + value
                }
            }
            summary.paymentTotalsByCurrency.forEach { (code, value) ->
                if (value > EPSILON) {
                    paidByCurrency[code] = (paidByCurrency[code] ?: 0.0) + value
                }
            }
        }

        val slides = orderCurrencySlides(receivableByCurrency, transactions, defaultCurrencyCode)
        val recent = transactions
            .sortedWith(compareByDescending<NativeTransaction> { transactionTimeMs(it) }.thenByDescending { it.id })
            .take(12)

        return CoreLedgerDashboardMetrics(
            currencySlides = slides,
            totalCustomers = summaries.size,
            debtorCustomers = summaries.count { it.outstandingByCurrency.isNotEmpty() },
            paidOrPartialCustomers = summaries.count { it.hasPayments },
            totalOperations = transactions.size,
            paidByCurrency = paidByCurrency,
            recentTransactions = recent
        )
    }

    fun formatStatementText(
        customer: NativeCustomer,
        summary: CoreLedgerCustomerSummary,
        transactions: List<NativeTransaction>,
        english: Boolean,
        formatMoney: (Double, String) -> String,
        formatDate: (String) -> String
    ): String = buildString {
        if (english) {
            appendLine("Account Statement")
            appendLine("Customer: ${customer.name}")
            if (customer.phone.isNotBlank()) appendLine("Phone: ${customer.phone}")
            appendLine("Current Balance:")
        } else {
            appendLine("كشف حساب العميل")
            appendLine("العميل: ${customer.name}")
            if (customer.phone.isNotBlank()) appendLine("الهاتف: ${customer.phone}")
            appendLine("الرصيد الحالي:")
        }
        if (summary.balancesByCurrency.isEmpty()) {
            appendLine("0")
        } else {
            summary.balancesByCurrency.entries.sortedBy { it.key }.forEach { (code, amount) ->
                appendLine(formatMoney(amount, code))
            }
        }
        appendLine()
        transactions.forEach { tx ->
            val sign = if (tx.type == "debt") "+ " else "- "
            val net = if (tx.type == "debt") (tx.amount - tx.discount) else tx.amount
            val fallbackReason = if (english) "No description" else "بدون وصف"
            appendLine("$sign${formatMoney(net, tx.currencyCode)} — ${tx.reason.ifBlank { fallbackReason }} — ${formatDate(tx.date)}")
        }
    }
}
