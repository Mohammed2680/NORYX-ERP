package com.debts.android

import android.content.Context
import android.database.Cursor

/**
 * Stable Native-facing data contract for the staged migration.
 *
 * This class deliberately delegates to the existing DatabaseHelper. It does
 * not create a new database, change keys, clear data, or bypass the existing
 * transaction and sync-aware write paths.
 */
class NativeDataRepository(context: Context) {
    private val appContext = context.applicationContext
    private val database = DatabaseHelper(appContext)

    fun migrateLegacyDataToUser(userId: String): Boolean =
        database.migrateLegacyDataToUser(userId)

    fun customers(userId: String, query: String = "", filter: String = "ALL"): List<NativeCustomer> =
        database.getCustomersWithBalances(userId, query, filter).use { cursor -> cursor.mapCustomers() }

    fun customer(userId: String, customerId: Int): NativeCustomer? =
        database.getCustomer(userId, customerId).use { cursor ->
            if (!cursor.moveToFirst()) null else cursor.toCustomer()
        }

    fun addCustomer(
        userId: String,
        name: String,
        phone: String,
        amount: Double,
        address: String = "",
        notes: String = ""
    ): Boolean = database.addCustomer(userId, name, phone, amount, address, notes)

    fun updateCustomer(
        userId: String,
        id: Int,
        name: String,
        phone: String,
        address: String = "",
        notes: String = ""
    ): Boolean = database.updateCustomer(userId, id, name, phone, address, notes)

    fun deleteCustomer(userId: String, id: Int): Boolean =
        database.deleteCustomer(userId, id)

    fun transactions(userId: String, customerId: Int): List<NativeTransaction> =
        database.getTransactions(userId, customerId).use { cursor -> cursor.mapTransactions(defaultCurrencyCode(userId)) }

    fun allTransactions(userId: String): List<NativeTransaction> =
        database.getAllTransactions(userId).use { cursor -> cursor.mapTransactions(defaultCurrencyCode(userId)) }

    private fun defaultCurrencyCode(userId: String): String =
        normalizeNativeCurrencyCode(settings(userId)?.currency)

    fun reportSummary(userId: String, fromDate: String, toDate: String): NativeReportSummary {
        val defaultCode = defaultCurrencyCode(userId)
        val transactions = allTransactions(userId).filter {
            val normalizedDate = it.date.replace('-', '/')
            normalizedDate >= fromDate && normalizedDate <= toDate
        }
        val debts = linkedMapOf<String, Double>()
        val payments = linkedMapOf<String, Double>()
        transactions.forEach { transaction ->
            val code = transaction.currencyCode.ifBlank { defaultCode }
            if (transaction.type == "debt") {
                debts[code] = (debts[code] ?: 0.0) + transaction.amount - transaction.discount
            } else if (transaction.type == "payment") {
                payments[code] = (payments[code] ?: 0.0) + transaction.amount
            }
        }
        return NativeReportSummary(
            debtByCurrency = debts,
            paymentByCurrency = payments,
            debtCount = transactions.count { it.type == "debt" },
            paymentCount = transactions.count { it.type == "payment" },
        )
    }

    fun addDebt(
        userId: String,
        customerId: Int,
        amount: Double,
        reason: String,
        date: String,
        discount: Double = 0.0,
        time: String = "",
        dueDate: String = "",
        invoiceType: String = "credit",
        currencyCode: String = "UNSPECIFIED"
    ): Boolean = SyncMutationRepository(appContext) { userId }.use {
        it.addDebtWithInvoice(
            customerId.toLong(), amount, reason, date, discount, time, dueDate, invoiceType, "[]", currencyCode = currencyCode
        )
    }

    fun addPaymentWithInvoice(
        userId: String,
        customerId: Int,
        amount: Double,
        reason: String,
        date: String,
        time: String,
        customerName: String,
        customerPhone: String,
        currencyCode: String = "UNSPECIFIED"
    ): Boolean = SyncMutationRepository(appContext) { userId }.use {
        it.addPaymentWithInvoice(
            customerId.toLong(), amount, reason, date, time, currencyCode
        )
    }

    fun totalDebt(userId: String): Double = database.getTotalDebt(userId)

    fun updateDebt(id: Long, amount: Double, reason: String, date: String, discount: Double): Boolean =
        SyncMutationRepository(appContext) { UserSession.currentUserId(appContext) }.use {
            it.updateDebt(id, amount, reason, date, discount)
        }

    fun updatePayment(id: Long, amount: Double, reason: String, date: String): Boolean =
        SyncMutationRepository(appContext) { UserSession.currentUserId(appContext) }.use {
            it.updatePayment(id, amount, reason, date)
        }

    fun deleteDebt(id: Long): Boolean =
        SyncMutationRepository(appContext) { UserSession.currentUserId(appContext) }.use {
            it.deleteDebt(id)
        }

    fun deletePayment(id: Long): Boolean =
        SyncMutationRepository(appContext) { UserSession.currentUserId(appContext) }.use {
            it.deletePayment(id)
        }

    fun customersCount(userId: String): Int = database.getCustomersCount(userId)

    fun settings(userId: String): NativeSettings? =
        database.getSettings(userId).use { cursor ->
            if (!cursor.moveToFirst()) null else NativeSettings(
                storeName = cursor.string("storeName"),
                phone = cursor.string("phone"),
                currency = cursor.string("currency"),
                settingsJson = cursor.string("settingsJson")
            )
        }

    fun settingsJson(userId: String): String? = database.getSettingsBlob(userId)

    fun saveSettingsJson(userId: String, json: String): Boolean =
        database.saveSettingsBlob(userId, json)

    fun checkIntegrity(userId: String): Map<String, Any> = database.checkIntegrity(userId)

    fun close() = database.close()
}

data class NativeCustomer(
    val id: Int,
    val name: String,
    val phone: String,
    val amount: Double,
    val address: String,
    val notes: String,
    val balance: Double = 0.0
)

data class NativeTransaction(
    val id: Int,
    val customerId: Int,
    val customerName: String,
    val amount: Double,
    val reason: String,
    val date: String,
    val time: String,
    val discount: Double,
    val dueDate: String,
    val invoiceType: String,
    val type: String,
    val currencyCode: String = "YER"
)

data class NativeSettings(
    val storeName: String,
    val phone: String,
    val currency: String,
    val settingsJson: String
)

data class NativeReportSummary(
    val debtByCurrency: Map<String, Double> = emptyMap(),
    val paymentByCurrency: Map<String, Double> = emptyMap(),
    val debtCount: Int = 0,
    val paymentCount: Int = 0
)

private fun Cursor.mapCustomers(): List<NativeCustomer> {
    val result = ArrayList<NativeCustomer>(count.coerceAtLeast(0))
    while (moveToNext()) result += toCustomer()
    return result
}

private fun Cursor.toCustomer(): NativeCustomer = NativeCustomer(
    id = int("id"),
    name = string("name"),
    phone = string("phone"),
    amount = double("amount"),
    address = string("address"),
    notes = string("notes"),
    balance = double("balance")
)

private fun Cursor.mapTransactions(defaultCurrencyCode: String): List<NativeTransaction> {
    val result = ArrayList<NativeTransaction>(count.coerceAtLeast(0))
    while (moveToNext()) result += NativeTransaction(
        id = int("id"),
        customerId = int("customerId"),
        customerName = string("customerName"),
        amount = double("amount"),
        reason = string("reason"),
        date = string("date"),
        time = string("time"),
        discount = double("discount"),
        dueDate = string("dueDate"),
        invoiceType = string("invoiceType"),
        type = string("type"),
        currencyCode = string("currencyCode").let { if (it.isBlank() || it == "UNSPECIFIED") defaultCurrencyCode else normalizeNativeCurrencyCode(it) }
    )
    return result
}

private fun Cursor.index(column: String): Int = getColumnIndex(column)

private fun Cursor.string(column: String): String {
    val i = index(column)
    return if (i >= 0 && !isNull(i)) getString(i) else ""
}

private fun Cursor.int(column: String): Int {
    val i = index(column)
    return if (i >= 0 && !isNull(i)) getInt(i) else 0
}

private fun Cursor.double(column: String): Double {
    val i = index(column)
    return if (i >= 0 && !isNull(i)) getDouble(i) else 0.0
}
