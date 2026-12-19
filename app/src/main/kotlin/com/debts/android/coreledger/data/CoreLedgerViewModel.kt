package com.debts.android.coreledger.data

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

class CoreLedgerViewModel(application: Application) : AndroidViewModel(application) {
    private val repository = CoreLedgerRepository(application)
    private val _uiState = MutableStateFlow(
        CoreLedgerUiState(
            composeFlagEnabled = ComposeMigrationFlags.isCoreLedgerEnabled(application)
        )
    )
    val uiState: StateFlow<CoreLedgerUiState> = _uiState.asStateFlow()

    init {
        refresh()
    }

    fun refresh() {
        viewModelScope.launch(Dispatchers.IO) {
            val snap = repository.loadSnapshot()
            _uiState.update { current ->
                val filtered = CoreLedgerCalculations.filterAndSortCustomers(
                    items = snap.summaries,
                    query = current.searchQuery,
                    filter = current.customerFilter,
                    sort = current.customerSort
                )
                val selectedId = current.selectedCustomerId
                val selectedCustomer = selectedId?.let { id -> snap.summaries.firstOrNull { it.customer.id == id } }
                val selectedTx = if (selectedCustomer != null) {
                    snap.transactions
                        .filter { it.customerId == selectedCustomer.customer.id }
                        .sortedWith(
                            compareByDescending<com.debts.android.NativeTransaction> {
                                CoreLedgerCalculations.transactionTimeMs(it)
                            }.thenByDescending { it.id }
                        )
                } else {
                    emptyList()
                }
                current.copy(
                    isLoading = false,
                    userId = snap.userId,
                    storeName = snap.storeName,
                    defaultCurrencyCode = snap.defaultCurrencyCode,
                    isDark = snap.isDark,
                    isEnglish = snap.isEnglish,
                    composeFlagEnabled = ComposeMigrationFlags.isCoreLedgerEnabled(getApplication()),
                    allCustomers = snap.summaries,
                    filteredCustomers = filtered,
                    allTransactions = snap.transactions,
                    dashboardMetrics = snap.dashboardMetrics,
                    selectedCustomer = selectedCustomer,
                    selectedCustomerTransactions = selectedTx,
                    paritySnapshot = snap.paritySnapshot,
                    route = if (current.route == CoreLedgerRoute.CUSTOMER_DETAIL && selectedCustomer == null) {
                        CoreLedgerRoute.CUSTOMERS
                    } else {
                        current.route
                    }
                )
            }
        }
    }

    fun navigateTo(route: CoreLedgerRoute) {
        _uiState.update { it.copy(route = route) }
    }

    fun openCustomer(customerId: Int) {
        _uiState.update { current ->
            val customer = current.allCustomers.firstOrNull { it.customer.id == customerId }
            val tx = current.allTransactions
                .filter { it.customerId == customerId }
                .sortedWith(
                    compareByDescending<com.debts.android.NativeTransaction> {
                        CoreLedgerCalculations.transactionTimeMs(it)
                    }.thenByDescending { it.id }
                )
            current.copy(
                route = CoreLedgerRoute.CUSTOMER_DETAIL,
                selectedCustomerId = customerId,
                selectedCustomer = customer,
                selectedCustomerTransactions = tx
            )
        }
    }

    fun navigateBack(): Boolean {
        val current = _uiState.value.route
        return when (current) {
            CoreLedgerRoute.CUSTOMER_DETAIL -> {
                _uiState.update {
                    it.copy(
                        route = CoreLedgerRoute.CUSTOMERS,
                        selectedCustomerId = null,
                        selectedCustomer = null,
                        selectedCustomerTransactions = emptyList()
                    )
                }
                true
            }
            CoreLedgerRoute.CUSTOMERS,
            CoreLedgerRoute.FINANCE,
            CoreLedgerRoute.TRADE,
            CoreLedgerRoute.EXPORTS -> {
                _uiState.update { it.copy(route = CoreLedgerRoute.DASHBOARD) }
                true
            }
            CoreLedgerRoute.DASHBOARD -> false
        }
    }

    fun updateSearch(query: String) {
        _uiState.update { current ->
            current.copy(
                searchQuery = query,
                filteredCustomers = CoreLedgerCalculations.filterAndSortCustomers(
                    items = current.allCustomers,
                    query = query,
                    filter = current.customerFilter,
                    sort = current.customerSort
                )
            )
        }
    }

    fun updateFilter(filter: CustomerFilter) {
        _uiState.update { current ->
            current.copy(
                customerFilter = filter,
                filteredCustomers = CoreLedgerCalculations.filterAndSortCustomers(
                    items = current.allCustomers,
                    query = current.searchQuery,
                    filter = filter,
                    sort = current.customerSort
                )
            )
        }
    }

    fun updateSort(sort: CustomerSort) {
        _uiState.update { current ->
            current.copy(
                customerSort = sort,
                filteredCustomers = CoreLedgerCalculations.filterAndSortCustomers(
                    items = current.allCustomers,
                    query = current.searchQuery,
                    filter = current.customerFilter,
                    sort = sort
                )
            )
        }
    }

    fun setComposeFlagEnabled(enabled: Boolean) {
        ComposeMigrationFlags.setCoreLedgerEnabled(getApplication(), enabled)
        _uiState.update {
            it.copy(
                composeFlagEnabled = enabled,
                message = if (it.isEnglish) {
                    if (enabled) "Compose Core Ledger flag enabled" else "Compose Core Ledger flag disabled"
                } else {
                    if (enabled) "تم تفعيل خيار الواجهة الجديدة (Compose)" else "تم إيقاف خيار الواجهة الجديدة والعودة للافتراضي"
                }
            )
        }
    }

    fun toggleTheme() {
        viewModelScope.launch(Dispatchers.IO) {
            val dark = repository.toggleTheme()
            _uiState.update { it.copy(isDark = dark) }
        }
    }

    fun requestSync() {
        viewModelScope.launch(Dispatchers.IO) {
            _uiState.update { it.copy(isSyncing = true) }
            val started = repository.requestSyncFlush()
            _uiState.update {
                it.copy(
                    isSyncing = false,
                    message = if (it.isEnglish) {
                        if (started) "Sync flush requested" else "Unable to start sync"
                    } else {
                        if (started) "تم طلب المزامنة" else "تعذر طلب المزامنة"
                    }
                )
            }
            refresh()
        }
    }

    fun addCustomer(name: String, phone: String, address: String, notes: String) {
        performMutation(
            action = { repository.addCustomer(name, phone, address, notes) },
            okAr = "تمت إضافة العميل وحُفظ في المزامنة",
            failAr = "تعذر إضافة العميل",
            okEn = "Customer added and queued for sync",
            failEn = "Failed to add customer"
        )
    }

    fun updateCustomer(id: Int, name: String, phone: String, address: String, notes: String) {
        performMutation(
            action = { repository.updateCustomer(id, name, phone, address, notes) },
            okAr = "تم تحديث بيانات العميل",
            failAr = "تعذر تحديث بيانات العميل",
            okEn = "Customer updated",
            failEn = "Failed to update customer"
        )
    }

    fun deleteCustomer(id: Int) {
        performMutation(
            action = { repository.deleteCustomer(id) },
            okAr = "تم حذف العميل (مع تسجيل الحذف للمزامنة)",
            failAr = "تعذر حذف العميل",
            okEn = "Customer deleted (tombstoned for sync)",
            failEn = "Failed to delete customer",
            afterSuccess = {
                _uiState.update {
                    it.copy(
                        route = CoreLedgerRoute.CUSTOMERS,
                        selectedCustomerId = null,
                        selectedCustomer = null,
                        selectedCustomerTransactions = emptyList()
                    )
                }
            }
        )
    }

    fun addDebt(
        customerId: Int,
        amount: Double,
        discount: Double,
        reason: String,
        date: String,
        time: String,
        dueDate: String,
        invoiceType: String,
        currencyCode: String
    ) {
        performMutation(
            action = { repository.addDebt(customerId, amount, discount, reason, date, time, dueDate, invoiceType, currencyCode) },
            okAr = "تم تسجيل الدين وإضافته للمزامنة",
            failAr = "تعذر تسجيل الدين",
            okEn = "Debt recorded and queued for sync",
            failEn = "Failed to record debt"
        )
    }

    fun addPayment(
        customerId: Int,
        amount: Double,
        reason: String,
        date: String,
        time: String,
        currencyCode: String
    ) {
        performMutation(
            action = { repository.addPayment(customerId, amount, reason, date, time, currencyCode) },
            okAr = "تم تسجيل الدفعة وإضافتها للمزامنة",
            failAr = "تعذر تسجيل الدفعة",
            okEn = "Payment recorded and queued for sync",
            failEn = "Failed to record payment"
        )
    }

    fun updateDebt(id: Int, amount: Double, discount: Double, reason: String, date: String, time: String) {
        performMutation(
            action = { repository.updateDebt(id, amount, discount, reason, date, time) },
            okAr = "تم تعديل الدين",
            failAr = "تعذر تعديل الدين",
            okEn = "Debt updated",
            failEn = "Failed to update debt"
        )
    }

    fun updatePayment(id: Int, amount: Double, reason: String, date: String, time: String) {
        performMutation(
            action = { repository.updatePayment(id, amount, reason, date, time) },
            okAr = "تم تعديل الدفعة",
            failAr = "تعذر تعديل الدفعة",
            okEn = "Payment updated",
            failEn = "Failed to update payment"
        )
    }

    fun deleteDebt(id: Int) {
        performMutation(
            action = { repository.deleteDebt(id) },
            okAr = "تم حذف الدين",
            failAr = "تعذر حذف الدين",
            okEn = "Debt deleted",
            failEn = "Failed to delete debt"
        )
    }

    fun deletePayment(id: Int) {
        performMutation(
            action = { repository.deletePayment(id) },
            okAr = "تم حذف الدفعة",
            failAr = "تعذر حذف الدفعة",
            okEn = "Payment deleted",
            failEn = "Failed to delete payment"
        )
    }

    fun clearMessage() {
        _uiState.update { it.copy(message = null) }
    }

    private fun performMutation(
        action: () -> Boolean,
        okAr: String,
        failAr: String,
        okEn: String,
        failEn: String,
        afterSuccess: (() -> Unit)? = null
    ) {
        viewModelScope.launch(Dispatchers.IO) {
            val ok = try {
                action()
            } catch (_: Throwable) {
                false
            }
            if (ok) afterSuccess?.invoke()
            _uiState.update { current ->
                current.copy(
                    message = if (current.isEnglish) {
                        if (ok) okEn else failEn
                    } else {
                        if (ok) okAr else failAr
                    }
                )
            }
            refresh()
        }
    }

    override fun onCleared() {
        repository.close()
        super.onCleared()
    }
}
