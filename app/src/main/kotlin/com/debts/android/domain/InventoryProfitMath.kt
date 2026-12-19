package com.debts.android.domain

import java.util.Locale

/**
 * Pure Kotlin expected-profit guard for inventory summaries.
 *
 * Locked M0 decision #5: validate matching currencies before computing
 * expectedProfit = stockBalance * (sellPrice - averageCost).
 * Mismatched currencies are flagged explicitly instead of miscalculated.
 */
object InventoryProfitMath {

    sealed interface ExpectedProfitResult {
        data class Value(val amount: Double, val currencyCode: String) : ExpectedProfitResult
        data class CurrencyMismatch(val sellCurrency: String, val costCurrency: String) : ExpectedProfitResult
        data object IncompleteCost : ExpectedProfitResult
    }

    private fun normalize(code: String?): String =
        code?.trim()?.uppercase(Locale.US).orEmpty()

    fun expectedProfit(
        stockBalance: Double,
        sellPrice: Double,
        sellCurrencyCode: String?,
        averageCost: Double?,
        averageCostCurrencyCode: String?,
        costIncomplete: Boolean = false
    ): ExpectedProfitResult {
        if (costIncomplete || averageCost == null || !averageCost.isFinite() || !sellPrice.isFinite() || !stockBalance.isFinite()) {
            return ExpectedProfitResult.IncompleteCost
        }
        val sellCur = normalize(sellCurrencyCode)
        val costCur = normalize(averageCostCurrencyCode)
        if (sellCur.isNotEmpty() && costCur.isNotEmpty() && sellCur != costCur && costCur != "UNSPECIFIED" && sellCur != "UNSPECIFIED") {
            return ExpectedProfitResult.CurrencyMismatch(sellCurrency = sellCur, costCurrency = costCur)
        }
        val effectiveCurrency = sellCur.takeIf { it.isNotEmpty() && it != "UNSPECIFIED" }
            ?: costCur.takeIf { it.isNotEmpty() }
            ?: "UNSPECIFIED"
        return ExpectedProfitResult.Value(
            amount = stockBalance * (sellPrice - averageCost),
            currencyCode = effectiveCurrency
        )
    }
}
