package com.debts.android.coreledger.data

import com.debts.android.NativeCustomer
import com.debts.android.NativeTransaction

enum class CoreLedgerRoute {
    DASHBOARD,
    CUSTOMERS,
    CUSTOMER_DETAIL,
    FINANCE,
    TRADE,
    EXPORTS
}

enum class CustomerFilter(val key: String) {
    ALL("all"),
    DEBTOR("debtor"),
    PAID("paid")
}

enum class CustomerSort(val key: String) {
    RECENT("recent"),
    NAME_ASC("nameAsc"),
    AMOUNT_DESC("amountDesc"),
    AMOUNT_ASC("amountAsc")
}

enum class CustomerAccountStatus {
    LATE,
    DEBTOR,
    PARTIAL,
    CREDIT,
    SETTLED,
    NONE
}

data class CurrencyBalanceEntry(
    val code: String,
    val amount: Double
)

data class CoreLedgerCustomerSummary(
    val customer: NativeCustomer,
    val balancesByCurrency: Map<String, Double>,
    val outstandingByCurrency: Map<String, Double>,
    val paymentTotalsByCurrency: Map<String, Double>,
    val hasPayments: Boolean,
    val hasPartialPayment: Boolean,
    val status: CustomerAccountStatus,
    val isLate: Boolean,
    val lastTransaction: NativeTransaction?,
    val lastActivityMs: Long,
    val outstandingSortTotal: Double
)

data class CoreLedgerDashboardMetrics(
    val currencySlides: List<CurrencyBalanceEntry>,
    val totalCustomers: Int,
    val debtorCustomers: Int,
    val paidOrPartialCustomers: Int,
    val totalOperations: Int,
    val paidByCurrency: Map<String, Double>,
    val recentTransactions: List<NativeTransaction>
)

data class CoreLedgerParitySnapshot(
    val dbVersion: Int,
    val customerCountDb: Int,
    val customerCountUi: Int,
    val pendingOutboxCount: Int,
    val totalPositiveDebtLegacy: Double,
    val totalPositiveDebtByCurrency: Map<String, Double>,
    val balancedMatches: Boolean
)

data class CoreLedgerUiState(
    val isLoading: Boolean = true,
    val route: CoreLedgerRoute = CoreLedgerRoute.DASHBOARD,
    val userId: String = "",
    val storeName: String = "",
    val defaultCurrencyCode: String = "YER",
    val isDark: Boolean = false,
    val isEnglish: Boolean = false,
    val composeFlagEnabled: Boolean = false,
    val searchQuery: String = "",
    val customerFilter: CustomerFilter = CustomerFilter.ALL,
    val customerSort: CustomerSort = CustomerSort.RECENT,
    val allCustomers: List<CoreLedgerCustomerSummary> = emptyList(),
    val filteredCustomers: List<CoreLedgerCustomerSummary> = emptyList(),
    val allTransactions: List<NativeTransaction> = emptyList(),
    val dashboardMetrics: CoreLedgerDashboardMetrics = CoreLedgerDashboardMetrics(
        currencySlides = emptyList(),
        totalCustomers = 0,
        debtorCustomers = 0,
        paidOrPartialCustomers = 0,
        totalOperations = 0,
        paidByCurrency = emptyMap(),
        recentTransactions = emptyList()
    ),
    val selectedCustomerId: Int? = null,
    val selectedCustomer: CoreLedgerCustomerSummary? = null,
    val selectedCustomerTransactions: List<NativeTransaction> = emptyList(),
    val paritySnapshot: CoreLedgerParitySnapshot? = null,
    val message: String? = null,
    val isSyncing: Boolean = false
)
