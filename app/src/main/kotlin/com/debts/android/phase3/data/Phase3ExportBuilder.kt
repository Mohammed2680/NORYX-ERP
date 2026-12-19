package com.debts.android.phase3.data

import com.debts.android.coreledger.data.CoreLedgerCustomerSummary
import com.debts.android.domain.InventoryProfitMath
import com.debts.android.export.NoryxXlsxWriter

/**
 * Pure Kotlin builders for RTL-aware OOXML (.xlsx) exports (Locked M0 Decision #6).
 * Arabic exports automatically emit <sheetView workbookViewId="0" rightToLeft="1"/>.
 */
object Phase3ExportBuilder {

    fun buildCustomerBalancesXlsx(
        customers: List<CoreLedgerCustomerSummary>,
        english: Boolean
    ): ByteArray {
        val header = if (english) {
            listOf("Customer", "Phone", "Currency", "Balance", "Total Paid", "Status")
        } else {
            listOf("العميل", "الهاتف", "العملة", "الرصيد", "إجمالي السداد", "الحالة")
        }
        val rows = mutableListOf<List<Any?>>(header)
        customers.forEach { summary ->
            if (summary.balancesByCurrency.isEmpty()) {
                rows += listOf(
                    summary.customer.name,
                    summary.customer.phone,
                    "-",
                    0.0,
                    0.0,
                    statusLabel(summary.status.name, english)
                )
            } else {
                summary.balancesByCurrency.entries.sortedBy { it.key }.forEach { (code, bal) ->
                    val paid = summary.paymentTotalsByCurrency[code] ?: 0.0
                    rows += listOf(
                        summary.customer.name,
                        summary.customer.phone,
                        code,
                        bal,
                        paid,
                        statusLabel(summary.status.name, english)
                    )
                }
            }
        }
        return NoryxXlsxWriter.createXlsxBytes(
            rows = rows,
            sheetName = if (english) "Customers" else "العملاء",
            rightToLeft = !english
        )
    }

    fun buildFinanceLedgerXlsx(
        entries: List<FinanceEntryItem>,
        summary: FinanceDashboardSummary?,
        english: Boolean
    ): ByteArray {
        val header = if (english) {
            listOf("Date", "Time", "Type", "Category", "Description", "Currency", "Amount", "Source", "Goal")
        } else {
            listOf("التاريخ", "الوقت", "النوع", "التصنيف", "البيان", "العملة", "المبلغ", "المصدر", "الهدف")
        }
        val rows = mutableListOf<List<Any?>>(header)
        entries.forEach { item ->
            val typeLabel = when (item.type) {
                "income" -> if (english) "Income" else "دخل"
                "expense" -> if (english) "Expense" else "مصروف"
                "saving" -> if (english) "Saving" else "الحصالة"
                else -> item.type
            }
            val sourceLabel = when {
                item.linkedVoucher -> if (english) "Supplier Voucher" else "سند صرف مورد"
                item.linkedPayment -> if (english) "Debt Payment" else "سداد دين"
                else -> if (english) "Manual" else "يدوي"
            }
            rows += listOf(
                item.date,
                item.time,
                typeLabel,
                item.category,
                item.description,
                item.currencyCode,
                item.amount,
                sourceLabel,
                item.goal
            )
        }
        // Append summary rows documenting Locked Item #3 (income - expense - saving).
        if (summary != null) {
            rows.add(emptyList())
            rows += listOf(
                if (english) "Summary (Balance = Income - Expense - Saving)" else "الملخص (الرصيد = الدخل - المصروفات - الحصالة)"
            )
            summary.totalSummary.balance.entries.sortedBy { it.key }.forEach { (code, bal) ->
                rows += listOf(
                    if (english) "Balance" else "الرصيد الصافي",
                    code,
                    bal
                )
            }
        }
        return NoryxXlsxWriter.createXlsxBytes(
            rows = rows,
            sheetName = if (english) "Finance" else "المالية",
            rightToLeft = !english
        )
    }

    fun buildInventoryProfitXlsx(
        products: List<TradeProductItem>,
        english: Boolean
    ): ByteArray {
        val header = if (english) {
            listOf("Product", "Unit", "Stock", "Sell Price", "Sell Currency", "Avg Cost", "Cost Currency", "Expected Profit", "Check")
        } else {
            listOf("الصنف", "الوحدة", "الرصيد", "سعر البيع", "عملة البيع", "متوسط التكلفة", "عملة التكلفة", "الربح المتوقع", "التحقق")
        }
        val rows = mutableListOf<List<Any?>>(header)
        products.forEach { product ->
            val (profitCell: Any?, checkText: String) = when (val result = product.profitResult) {
                is InventoryProfitMath.ExpectedProfitResult.Value ->
                    result.amount to if (english) "OK" else "مطابق"
                is InventoryProfitMath.ExpectedProfitResult.CurrencyMismatch ->
                    "" to if (english) {
                        "Currency mismatch (${result.sellCurrency} vs ${result.costCurrency})"
                    } else {
                        "اختلاف عملة (${result.sellCurrency} مقابل ${result.costCurrency})"
                    }
                InventoryProfitMath.ExpectedProfitResult.IncompleteCost ->
                    "" to if (english) "Incomplete cost" else "تكلفة غير مكتملة"
            }
            rows += listOf(
                product.name,
                product.unit,
                product.stockBalance,
                product.sellPrice,
                product.sellCurrencyCode,
                product.averageCost ?: "",
                product.averageCostCurrencyCode ?: "",
                profitCell,
                checkText
            )
        }
        return NoryxXlsxWriter.createXlsxBytes(
            rows = rows,
            sheetName = if (english) "Inventory" else "المخزون",
            rightToLeft = !english
        )
    }

    private fun statusLabel(raw: String, english: Boolean): String = when (raw) {
        "LATE" -> if (english) "Overdue" else "متأخر"
        "PARTIAL" -> if (english) "Partial" else "سداد جزئي"
        "DEBTOR" -> if (english) "Debtor" else "مدين"
        "CREDIT" -> if (english) "Credit" else "له رصيد"
        "SETTLED" -> if (english) "Settled" else "تم السداد"
        else -> if (english) "No ops" else "لا توجد عمليات"
    }
}
