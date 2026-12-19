package com.debts.android.phase3.data

import android.app.Application
import android.net.Uri
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.debts.android.coreledger.data.CoreLedgerCustomerSummary
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.io.File

class Phase3ViewModel(application: Application) : AndroidViewModel(application) {
    private val repository = Phase3Repository(application)
    private val _uiState = MutableStateFlow(Phase3UiState())
    val uiState: StateFlow<Phase3UiState> = _uiState.asStateFlow()

    @Volatile
    private var lastCurrencyCode: String = "YER"

    init {
        refresh(lastCurrencyCode)
    }

    fun refresh(defaultCurrencyCode: String = lastCurrencyCode) {
        lastCurrencyCode = defaultCurrencyCode.ifBlank { "YER" }
        viewModelScope.launch(Dispatchers.IO) {
            val snap = repository.loadSnapshot(lastCurrencyCode)
            _uiState.update { current ->
                current.copy(
                    isLoading = false,
                    userId = snap.userId,
                    defaultCurrencyCode = lastCurrencyCode,
                    financeEntries = snap.financeEntries,
                    filteredFinanceEntries = Phase3Calculations.filterFinanceEntries(
                        snap.financeEntries,
                        current.financeFilter
                    ),
                    financeSummary = snap.financeSummary,
                    products = snap.products,
                    suppliers = snap.suppliers,
                    purchases = snap.purchases,
                    vouchers = snap.vouchers,
                    parity = snap.parity
                )
            }
        }
    }

    fun setFinanceFilter(filter: FinanceFilter) {
        _uiState.update { current ->
            current.copy(
                financeFilter = filter,
                filteredFinanceEntries = Phase3Calculations.filterFinanceEntries(current.financeEntries, filter)
            )
        }
    }

    fun setTradeTab(tab: TradeTab) {
        _uiState.update { it.copy(tradeTab = tab) }
    }

    fun clearMessage() {
        _uiState.update { it.copy(message = null) }
    }

    fun addFinanceEntry(
        type: String,
        amount: Double,
        category: String,
        description: String,
        date: String,
        time: String,
        notes: String,
        goal: String,
        currencyCode: String,
        english: Boolean
    ) {
        runMutation(
            action = { repository.addFinanceEntry(type, amount, category, description, date, time, notes, goal, currencyCode) },
            okMsg = if (english) "Finance entry saved and queued for sync" else "تم حفظ العملية المالية وإضافتها للمزامنة",
            failMsg = if (english) "Unable to save finance entry" else "تعذر حفظ العملية المالية"
        )
    }

    fun updateFinanceEntry(
        id: Long,
        type: String,
        amount: Double,
        category: String,
        description: String,
        date: String,
        time: String,
        notes: String,
        goal: String,
        currencyCode: String,
        english: Boolean
    ) {
        runMutation(
            action = { repository.updateFinanceEntry(id, type, amount, category, description, date, time, notes, goal, currencyCode) },
            okMsg = if (english) "Finance entry updated" else "تم تعديل العملية المالية",
            failMsg = if (english) "Linked entries are read-only or update failed" else "السجلات المرتبطة للقراءة فقط أو تعذر التعديل"
        )
    }

    fun deleteFinanceEntry(id: Long, english: Boolean) {
        runMutation(
            action = { repository.deleteFinanceEntry(id) },
            okMsg = if (english) "Finance entry deleted (tombstoned)" else "تم حذف العملية المالية وتسجيلها للمزامنة",
            failMsg = if (english) "Unable to delete finance entry" else "تعذر حذف العملية المالية"
        )
    }

    fun deleteAllManualFinanceEntries(english: Boolean) {
        viewModelScope.launch(Dispatchers.IO) {
            val count = try {
                repository.deleteAllManualFinanceEntries()
            } catch (_: Throwable) {
                0
            }
            _uiState.update {
                it.copy(
                    message = if (english) {
                        if (count > 0) "Deleted $count manual entries (linked entries kept)" else "No manual entries to delete"
                    } else {
                        if (count > 0) "تم حذف $count عملية يدوية (مع إبقاء السجلات المرتبطة)" else "لا توجد عمليات يدوية للحذف"
                    }
                )
            }
            refresh(lastCurrencyCode)
        }
    }

    fun saveProduct(
        recordId: String?,
        name: String,
        unit: String,
        stock: Double,
        sellPrice: Double,
        sellCurrencyCode: String,
        costPrice: Double?,
        costCurrencyCode: String?,
        english: Boolean
    ) {
        runMutation(
            action = { repository.saveProduct(recordId, name, unit, stock, sellPrice, sellCurrencyCode, costPrice, costCurrencyCode) },
            okMsg = if (english) "Product saved" else "تم حفظ الصنف",
            failMsg = if (english) "Unable to save product" else "تعذر حفظ الصنف"
        )
    }

    fun saveSupplier(
        recordId: String?,
        name: String,
        phone: String,
        notes: String,
        english: Boolean
    ) {
        runMutation(
            action = { repository.saveSupplier(recordId, name, phone, notes) },
            okMsg = if (english) "Supplier saved" else "تم حفظ المورد",
            failMsg = if (english) "Unable to save supplier" else "تعذر حفظ المورد"
        )
    }

    fun savePurchase(
        recordId: String?,
        supplierId: String,
        supplierName: String,
        productId: String,
        productName: String,
        qty: Double,
        unitCost: Double,
        currencyCode: String,
        date: String,
        notes: String,
        english: Boolean
    ) {
        runMutation(
            action = { repository.savePurchase(recordId, supplierId, supplierName, productId, productName, qty, unitCost, currencyCode, date, notes) },
            okMsg = if (english) "Purchase saved safely" else "تم حفظ فاتورة الشراء بأمان",
            failMsg = if (english) "Unable to save purchase" else "تعذر حفظ فاتورة الشراء"
        )
    }

    fun saveVoucher(
        recordId: String?,
        supplierId: String,
        supplierName: String,
        amount: Double,
        currencyCode: String,
        date: String,
        time: String,
        description: String,
        voucherType: String,
        english: Boolean
    ) {
        runMutation(
            action = { repository.saveVoucher(recordId, supplierId, supplierName, amount, currencyCode, date, time, description, voucherType) },
            okMsg = if (english) "Voucher saved (mirrored to Finance automatically)" else "تم حفظ السند وانعكاسه في المالية تلقائياً",
            failMsg = if (english) "Unable to save voucher" else "تعذر حفظ السند"
        )
    }

    fun deleteTradeRecord(entityType: String, recordId: String, english: Boolean) {
        runMutation(
            action = { repository.softDeleteTradeRecord(entityType, recordId) },
            okMsg = if (english) "Record deleted and queued for sync" else "تم حذف السجل وإضافته للمزامنة",
            failMsg = if (english) "Unable to delete record" else "تعذر حذف السجل"
        )
    }

    fun exportCustomerBalances(
        customers: List<CoreLedgerCustomerSummary>,
        english: Boolean,
        onReady: (File, Uri, String) -> Unit
    ) {
        viewModelScope.launch(Dispatchers.IO) {
            val result = runCatching {
                val bytes = Phase3ExportBuilder.buildCustomerBalancesXlsx(customers, english)
                val name = if (english) "noryx_customers_ltr.xlsx" else "noryx_customers_rtl.xlsx"
                repository.writeExportAndGetUri(name, bytes)
            }
            handleExportResult(result, english, onReady)
        }
    }

    fun exportFinanceLedger(
        english: Boolean,
        onReady: (File, Uri, String) -> Unit
    ) {
        val current = _uiState.value
        viewModelScope.launch(Dispatchers.IO) {
            val result = runCatching {
                val bytes = Phase3ExportBuilder.buildFinanceLedgerXlsx(
                    current.financeEntries,
                    current.financeSummary,
                    english
                )
                val name = if (english) "noryx_finance_ltr.xlsx" else "noryx_finance_rtl.xlsx"
                repository.writeExportAndGetUri(name, bytes)
            }
            handleExportResult(result, english, onReady)
        }
    }

    fun exportInventoryProfit(
        english: Boolean,
        onReady: (File, Uri, String) -> Unit
    ) {
        val current = _uiState.value
        viewModelScope.launch(Dispatchers.IO) {
            val result = runCatching {
                val bytes = Phase3ExportBuilder.buildInventoryProfitXlsx(current.products, english)
                val name = if (english) "noryx_inventory_ltr.xlsx" else "noryx_inventory_rtl.xlsx"
                repository.writeExportAndGetUri(name, bytes)
            }
            handleExportResult(result, english, onReady)
        }
    }

    private fun handleExportResult(
        result: Result<Pair<File, Uri>>,
        english: Boolean,
        onReady: (File, Uri, String) -> Unit
    ) {
        result.onSuccess { (file, uri) ->
            val msg = if (english) {
                "Excel ready (${file.name}, LTR)"
            } else {
                "تم تجهيز ملف Excel (${file.name}، RTL)"
            }
            _uiState.update { it.copy(message = msg) }
            onReady(file, uri, if (english) "Share NORYX Export" else "مشاركة تصدير NORYX")
        }.onFailure {
            _uiState.update {
                it.copy(message = if (english) "Failed to generate Excel export" else "تعذر إنشاء ملف Excel")
            }
        }
    }

    private fun runMutation(action: () -> Boolean, okMsg: String, failMsg: String) {
        viewModelScope.launch(Dispatchers.IO) {
            val ok = try {
                action()
            } catch (_: Throwable) {
                false
            }
            _uiState.update { it.copy(message = if (ok) okMsg else failMsg) }
            refresh(lastCurrencyCode)
        }
    }

    override fun onCleared() {
        repository.close()
        super.onCleared()
    }
}
