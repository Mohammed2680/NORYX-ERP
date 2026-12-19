package com.debts.android.coreledger.data

import android.content.Context
import com.debts.android.DatabaseHelper
import com.debts.android.NativeAuthSession
import com.debts.android.NativeCustomer
import com.debts.android.NativeDataRepository
import com.debts.android.NativeSyncCoordinator
import com.debts.android.NativeTransaction
import com.debts.android.SyncMutationRepository
import com.debts.android.normalizeNativeCurrencyCode
import org.json.JSONObject

/**
 * Coexistence repository for Phase 2 Core Ledger Compose screens.
 *
 * - Reads from the live Debts.db v23 via DatabaseHelper / NativeDataRepository (no version bump).
 * - Routes EVERY mutation through SyncMutationRepository so Outbox events, tombstones,
 *   syncIds, and Laravel sync mirroring behave identically to AndroidBridge.kt.
 */
class CoreLedgerRepository(
    context: Context,
    private val userIdProvider: (() -> String)? = null,
    private val syncFlushCallback: (() -> Boolean)? = null
) {
    private val appContext = context.applicationContext
    private val db = DatabaseHelper(appContext)
    private val reader = NativeDataRepository(appContext)
    private val auth: NativeAuthSession by lazy { NativeAuthSession(appContext) }
    private val syncCoordinator: NativeSyncCoordinator by lazy { NativeSyncCoordinator(appContext) }

    fun currentUserId(): String = userIdProvider?.invoke() ?: auth.currentUserId()

    private fun triggerSyncFlush(): Boolean =
        syncFlushCallback?.invoke() ?: syncCoordinator.requestFlush()

    data class LoadedSnapshot(
        val userId: String,
        val storeName: String,
        val defaultCurrencyCode: String,
        val isDark: Boolean,
        val isEnglish: Boolean,
        val customers: List<NativeCustomer>,
        val transactions: List<NativeTransaction>,
        val summaries: List<CoreLedgerCustomerSummary>,
        val dashboardMetrics: CoreLedgerDashboardMetrics,
        val paritySnapshot: CoreLedgerParitySnapshot
    )

    fun loadSnapshot(): LoadedSnapshot {
        val uid = currentUserId()
        val settings = reader.settings(uid)
        val rawJson = reader.settingsJson(uid).orEmpty()
        val json = try {
            if (rawJson.isBlank()) JSONObject() else JSONObject(rawJson)
        } catch (_: Exception) {
            JSONObject()
        }
        val isDark = json.optString("theme", "light") == "dark"
        val isEnglish = json.optString("lang", json.optString("language", "ar")).startsWith("en", ignoreCase = true)
        val defaultCurrency = normalizeNativeCurrencyCode(settings?.currency ?: json.optString("currency", "YER"))
        val storeName = settings?.storeName?.takeIf { it.isNotBlank() }
            ?: json.optString("storeName", "")

        val customers = reader.customers(uid)
        val transactions = reader.allTransactions(uid)
        val txByCustomer = transactions.groupBy { it.customerId }
        val summaries = customers.map { customer ->
            CoreLedgerCalculations.summarizeCustomer(
                customer = customer,
                transactions = txByCustomer[customer.id].orEmpty(),
                defaultCurrencyCode = defaultCurrency
            )
        }
        val metrics = CoreLedgerCalculations.buildDashboardMetrics(summaries, transactions, defaultCurrency)

        val dbCount = db.getCustomersCount(uid)
        val dbTotalDebt = db.getTotalDebt(uid)
        val pendingOutbox = readPendingOutboxCount(uid)
        val currencyTotals = metrics.currencySlides.associate { it.code to it.amount }
        val parity = CoreLedgerParitySnapshot(
            dbVersion = db.readableDatabase.version,
            customerCountDb = dbCount,
            customerCountUi = customers.size,
            pendingOutboxCount = pendingOutbox,
            totalPositiveDebtLegacy = dbTotalDebt,
            totalPositiveDebtByCurrency = currencyTotals,
            balancedMatches = dbCount == customers.size
        )

        return LoadedSnapshot(
            userId = uid,
            storeName = storeName,
            defaultCurrencyCode = defaultCurrency,
            isDark = isDark,
            isEnglish = isEnglish,
            customers = customers,
            transactions = transactions,
            summaries = summaries,
            dashboardMetrics = metrics,
            paritySnapshot = parity
        )
    }

    private fun readPendingOutboxCount(uid: String): Int = try {
        db.readableDatabase.rawQuery(
            "SELECT COUNT(*) FROM sync_outbox WHERE uid=? AND state IN ('pending','sending')",
            arrayOf(uid)
        ).use { c -> if (c.moveToFirst()) c.getInt(0) else 0 }
    } catch (_: Exception) {
        0
    }

    private inline fun <T> withMutations(uid: String, block: (SyncMutationRepository) -> T): T =
        SyncMutationRepository(appContext) { uid }.use(block)

    fun addCustomer(name: String, phone: String, address: String, notes: String): Boolean {
        val uid = currentUserId()
        val id = withMutations(uid) { it.addCustomer(name.trim(), phone.trim(), 0.0, address.trim(), notes.trim()) }
        val ok = id != -1L
        if (ok) triggerSyncFlush()
        return ok
    }

    fun updateCustomer(id: Int, name: String, phone: String, address: String, notes: String): Boolean {
        val uid = currentUserId()
        val ok = withMutations(uid) { it.updateCustomer(id.toLong(), name.trim(), phone.trim(), address.trim(), notes.trim()) }
        if (ok) triggerSyncFlush()
        return ok
    }

    fun deleteCustomer(id: Int): Boolean {
        val uid = currentUserId()
        val ok = withMutations(uid) { it.deleteCustomer(id.toLong()) }
        if (ok) triggerSyncFlush()
        return ok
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
    ): Boolean {
        val uid = currentUserId()
        val ok = withMutations(uid) {
            it.addDebtWithInvoice(
                customerId = customerId.toLong(),
                amount = amount,
                reason = reason.trim(),
                date = date.trim(),
                discount = discount,
                time = time.trim(),
                dueDate = dueDate.trim(),
                invoiceType = invoiceType,
                itemsJson = "[]",
                currencyCode = normalizeNativeCurrencyCode(currencyCode)
            )
        }
        if (ok) triggerSyncFlush()
        return ok
    }

    fun addPayment(
        customerId: Int,
        amount: Double,
        reason: String,
        date: String,
        time: String,
        currencyCode: String
    ): Boolean {
        val uid = currentUserId()
        val ok = withMutations(uid) {
            it.addPaymentWithInvoice(
                customerId = customerId.toLong(),
                amount = amount,
                reason = reason.trim(),
                date = date.trim(),
                time = time.trim(),
                currencyCode = normalizeNativeCurrencyCode(currencyCode)
            )
        }
        if (ok) triggerSyncFlush()
        return ok
    }

    fun updateDebt(id: Int, amount: Double, discount: Double, reason: String, date: String, time: String): Boolean {
        val uid = currentUserId()
        val ok = withMutations(uid) { it.updateDebt(id.toLong(), amount, reason.trim(), date.trim(), discount, time.trim()) }
        if (ok) triggerSyncFlush()
        return ok
    }

    fun updatePayment(id: Int, amount: Double, reason: String, date: String, time: String): Boolean {
        val uid = currentUserId()
        val ok = withMutations(uid) { it.updatePayment(id.toLong(), amount, reason.trim(), date.trim(), time.trim()) }
        if (ok) triggerSyncFlush()
        return ok
    }

    fun deleteDebt(id: Int): Boolean {
        val uid = currentUserId()
        val ok = withMutations(uid) { it.deleteDebt(id.toLong()) }
        if (ok) triggerSyncFlush()
        return ok
    }

    fun deletePayment(id: Int): Boolean {
        val uid = currentUserId()
        val ok = withMutations(uid) { it.deletePayment(id.toLong()) }
        if (ok) triggerSyncFlush()
        return ok
    }

    fun toggleTheme(): Boolean {
        val uid = currentUserId()
        val existing = reader.settingsJson(uid).orEmpty()
        val json = try {
            if (existing.isBlank()) JSONObject() else JSONObject(existing)
        } catch (_: Exception) {
            JSONObject()
        }
        val nextDark = json.optString("theme", "light") != "dark"
        json.put("theme", if (nextDark) "dark" else "light")
        reader.saveSettingsJson(uid, json.toString())
        syncCoordinator.requestFlush()
        return nextDark
    }

    fun requestSyncFlush(): Boolean = syncCoordinator.requestFlush()

    fun close() {
        reader.close()
        db.close()
    }
}
