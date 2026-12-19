package com.debts.android.phase3.data

import com.debts.android.domain.FinanceSummaryPolicy
import com.debts.android.domain.InventoryProfitMath

val PHASE3_SUPPORTED_CURRENCIES = listOf(
    "YER", "SAR", "USD", "EGP", "AED", "SDG", "KWD", "QAR", "OMR", "BHD", "JOD", "IQD", "EUR", "GBP", "TRY"
)

enum class FinanceFilter(val key: String) {
    ALL("all"),
    INCOME("income"),
    EXPENSE("expense"),
    SAVING("saving")
}

data class FinanceEntryItem(
    val id: Long,
    val syncId: String,
    val type: String, // "income" | "expense" | "saving"
    val amount: Double,
    val currencyCode: String,
    val category: String,
    val description: String,
    val notes: String,
    val goal: String,
    val date: String,
    val time: String,
    val createdAt: Long,
    val linkedPayment: Boolean,
    val linkedVoucher: Boolean,
    val sourceType: String,
    val sourceSyncId: String,
    val customerName: String
) {
    val isReadOnly: Boolean get() = linkedPayment || linkedVoucher
}

data class FinanceDashboardSummary(
    val totalSummary: FinanceSummaryPolicy.CurrencySummary,
    val monthSummary: FinanceSummaryPolicy.CurrencySummary,
    val todaySummary: FinanceSummaryPolicy.CurrencySummary,
    val localYearMonth: String,
    val localDate: String,
    val incomeCount: Int,
    val expenseCount: Int,
    val savingCount: Int,
    val savingGoalsCount: Int,
    val topExpenseCategory: String?
)

enum class TradeTab(val key: String) {
    PRODUCTS("products"),
    PURCHASES("purchases"),
    SUPPLIERS("suppliers"),
    VOUCHERS("vouchers")
}

data class TradeProductItem(
    val recordId: String,
    val name: String,
    val unit: String,
    val stockBalance: Double,
    val sellPrice: Double,
    val sellCurrencyCode: String,
    val averageCost: Double?,
    val averageCostCurrencyCode: String?,
    val costIncomplete: Boolean,
    val profitResult: InventoryProfitMath.ExpectedProfitResult,
    val modifiedAt: Long
)

data class TradeSupplierItem(
    val recordId: String,
    val name: String,
    val phone: String,
    val notes: String,
    val modifiedAt: Long
)

data class TradePurchaseItem(
    val recordId: String,
    val supplierId: String,
    val supplierName: String,
    val supplierMissing: Boolean,
    val productId: String,
    val productName: String,
    val qty: Double,
    val unitCost: Double,
    val total: Double,
    val currencyCode: String,
    val date: String,
    val notes: String,
    val modifiedAt: Long
)

data class TradeVoucherItem(
    val recordId: String,
    val supplierId: String,
    val supplierName: String,
    val amount: Double,
    val currencyCode: String,
    val date: String,
    val time: String,
    val description: String,
    val voucherType: String,
    val modifiedAt: Long
)

data class Phase3ParitySummary(
    val dbVersion: Int,
    val financeCount: Int,
    val productCount: Int,
    val supplierCount: Int,
    val purchaseCount: Int,
    val voucherCount: Int,
    val crossCurrencyProfitWarnings: Int,
    val missingSupplierPurchases: Int,
    val mirroredVoucherExpenses: Int
)

data class Phase3UiState(
    val isLoading: Boolean = true,
    val userId: String = "",
    val defaultCurrencyCode: String = "YER",
    val financeFilter: FinanceFilter = FinanceFilter.ALL,
    val financeEntries: List<FinanceEntryItem> = emptyList(),
    val filteredFinanceEntries: List<FinanceEntryItem> = emptyList(),
    val financeSummary: FinanceDashboardSummary? = null,
    val tradeTab: TradeTab = TradeTab.PRODUCTS,
    val products: List<TradeProductItem> = emptyList(),
    val suppliers: List<TradeSupplierItem> = emptyList(),
    val purchases: List<TradePurchaseItem> = emptyList(),
    val vouchers: List<TradeVoucherItem> = emptyList(),
    val parity: Phase3ParitySummary? = null,
    val message: String? = null
)
