package com.debts.android.phase3.data

import android.content.Context
import android.net.Uri
import androidx.core.content.FileProvider
import com.debts.android.DatabaseHelper
import com.debts.android.NativeAuthSession
import com.debts.android.NativeSyncCoordinator
import com.debts.android.SyncMutationRepository
import com.debts.android.normalizeNativeCurrencyCode
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.UUID

/**
 * Coexistence repository for Phase 3 (Finance, Trade & RTL XLSX Exports).
 *
 * - Reads directly from live Debts.db v23 (never bumps schema version).
 * - Routes ALL finance and trade mutations through SyncMutationRepository so
 *   outbox events, tombstones, and voucher->expense mirroring stay identical to
 *   AndroidBridge.kt.
 * - Locked M0 Decision #1: purchases referencing a missing/deleted supplier are
 *   preserved and edited safely without crashing.
 * - Locked M0 Decision #2: never calls any dead Android.addSupplierFinanceEntry;
 *   relies strictly on SyncMutationRepository.replaceTradeRecords -> syncTradeVoucherExpense.
 */
class Phase3Repository(
    context: Context,
    private val userIdProvider: (() -> String)? = null,
    private val syncFlushCallback: (() -> Boolean)? = null
) {
    private val appContext = context.applicationContext
    private val db = DatabaseHelper(appContext)
    private val auth: NativeAuthSession by lazy { NativeAuthSession(appContext) }
    private val syncCoordinator: NativeSyncCoordinator by lazy { NativeSyncCoordinator(appContext) }

    fun currentUserId(): String = userIdProvider?.invoke() ?: auth.currentUserId()

    private fun triggerSyncFlush(): Boolean =
        syncFlushCallback?.invoke() ?: syncCoordinator.requestFlush()

    private inline fun <T> withMutations(uid: String, block: (SyncMutationRepository) -> T): T =
        SyncMutationRepository(appContext) { uid }.use(block)

    data class LoadedPhase3Snapshot(
        val userId: String,
        val dbVersion: Int,
        val financeEntries: List<FinanceEntryItem>,
        val financeSummary: FinanceDashboardSummary,
        val products: List<TradeProductItem>,
        val suppliers: List<TradeSupplierItem>,
        val purchases: List<TradePurchaseItem>,
        val vouchers: List<TradeVoucherItem>,
        val parity: Phase3ParitySummary
    )

    fun loadSnapshot(defaultCurrencyCode: String): LoadedPhase3Snapshot {
        val uid = currentUserId()
        val fallbackCur = normalizeNativeCurrencyCode(defaultCurrencyCode)
        val sql = db.readableDatabase

        // Match AndroidBridge.kt:1444 finance_income query exactly.
        val financeEntries = mutableListOf<FinanceEntryItem>()
        if (uid.isNotBlank()) {
            sql.rawQuery(
                "SELECT f.id,f.syncId,f.type,f.amount,f.currencyCode,f.category,f.description,f.notes,f.goal,f.date,f.time,f.createdAt,f.paymentSyncId,COALESCE(c.name,'') AS customerName,COALESCE(f.sourceType,'') AS sourceType,COALESCE(f.sourceSyncId,'') AS sourceSyncId " +
                    "FROM finance_income f LEFT JOIN customers c ON c.userId=f.userId AND c.id=f.customerId " +
                    "WHERE f.userId=? AND f.deletedAt IS NULL " +
                    "ORDER BY f.date DESC,f.time DESC,f.createdAt DESC,f.id DESC",
                arrayOf(uid)
            ).use { c ->
                while (c.moveToNext()) {
                    val sourceType = c.getString(14) ?: ""
                    financeEntries += FinanceEntryItem(
                        id = c.getLong(0),
                        syncId = c.getString(1) ?: "",
                        type = c.getString(2) ?: "income",
                        amount = c.getDouble(3),
                        currencyCode = c.getString(4)?.takeIf { it.isNotBlank() } ?: fallbackCur,
                        category = c.getString(5) ?: "",
                        description = c.getString(6) ?: "",
                        notes = c.getString(7) ?: "",
                        goal = c.getString(8) ?: "",
                        date = c.getString(9) ?: "",
                        time = c.getString(10) ?: "",
                        createdAt = c.getLong(11),
                        linkedPayment = !c.isNull(12),
                        linkedVoucher = sourceType == "trade_voucher",
                        sourceType = sourceType,
                        sourceSyncId = c.getString(15) ?: "",
                        customerName = c.getString(13) ?: ""
                    )
                }
            }
        }

        // Match AndroidBridge.kt:1393 trade_records query exactly.
        val rawTradeRows = mutableListOf<Phase3Calculations.RawTradeRow>()
        if (uid.isNotBlank()) {
            sql.rawQuery(
                "SELECT entityType,recordId,payload,createdAt,modifiedAt,deletedAt FROM trade_records WHERE userId=? ORDER BY modifiedAt ASC,id ASC",
                arrayOf(uid)
            ).use { c ->
                while (c.moveToNext()) {
                    val payload = try {
                        JSONObject(c.getString(2) ?: "{}")
                    } catch (_: Throwable) {
                        JSONObject()
                    }
                    rawTradeRows += Phase3Calculations.RawTradeRow(
                        entityType = c.getString(0) ?: "",
                        recordId = c.getString(1) ?: "",
                        payload = payload,
                        createdAt = c.getLong(3),
                        modifiedAt = c.getLong(4),
                        deletedAt = if (c.isNull(5)) null else c.getLong(5)
                    )
                }
            }
        }

        val parsedTrade = Phase3Calculations.parseTradeRows(rawTradeRows, fallbackCur)
        val financeSummary = Phase3Calculations.summarizeFinance(financeEntries, fallbackCur)
        val crossCurrencyWarnings = parsedTrade.products.count {
            it.profitResult is com.debts.android.domain.InventoryProfitMath.ExpectedProfitResult.CurrencyMismatch
        }
        val missingSupplierPurchases = parsedTrade.purchases.count { it.supplierMissing }
        val mirroredVoucherExpenses = financeEntries.count { it.linkedVoucher }

        val parity = Phase3ParitySummary(
            dbVersion = sql.version,
            financeCount = financeEntries.size,
            productCount = parsedTrade.products.size,
            supplierCount = parsedTrade.suppliers.size,
            purchaseCount = parsedTrade.purchases.size,
            voucherCount = parsedTrade.vouchers.size,
            crossCurrencyProfitWarnings = crossCurrencyWarnings,
            missingSupplierPurchases = missingSupplierPurchases,
            mirroredVoucherExpenses = mirroredVoucherExpenses
        )

        return LoadedPhase3Snapshot(
            userId = uid,
            dbVersion = sql.version,
            financeEntries = financeEntries,
            financeSummary = financeSummary,
            products = parsedTrade.products,
            suppliers = parsedTrade.suppliers,
            purchases = parsedTrade.purchases,
            vouchers = parsedTrade.vouchers,
            parity = parity
        )
    }

    // ---- Finance Mutations (routed strictly via SyncMutationRepository) ----

    fun addFinanceEntry(
        type: String,
        amount: Double,
        category: String,
        description: String,
        date: String,
        time: String,
        notes: String,
        goal: String,
        currencyCode: String
    ): Boolean {
        val code = normalizeNativeCurrencyCode(currencyCode)
        if (!amount.isFinite() || amount <= 0.0 || code !in PHASE3_SUPPORTED_CURRENCIES) return false
        val uid = currentUserId()
        if (uid.isBlank()) return false
        val ok = withMutations(uid) {
            it.addFinanceEntry(
                type = type,
                amount = amount,
                category = category.trim(),
                description = description.trim(),
                date = date.trim(),
                time = time.trim(),
                notes = notes.trim(),
                goal = goal.trim(),
                currencyCode = code
            )
        }
        if (ok) triggerSyncFlush()
        return ok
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
        currencyCode: String
    ): Boolean {
        val code = normalizeNativeCurrencyCode(currencyCode)
        if (!amount.isFinite() || amount <= 0.0 || code !in PHASE3_SUPPORTED_CURRENCIES) return false
        val uid = currentUserId()
        if (uid.isBlank()) return false
        val ok = withMutations(uid) {
            it.updateFinanceEntry(
                id = id,
                type = type,
                amount = amount,
                category = category.trim(),
                description = description.trim(),
                date = date.trim(),
                time = time.trim(),
                notes = notes.trim(),
                goal = goal.trim(),
                currencyCode = code
            )
        }
        if (ok) triggerSyncFlush()
        return ok
    }

    fun deleteFinanceEntry(id: Long): Boolean {
        val uid = currentUserId()
        if (uid.isBlank()) return false
        val ok = withMutations(uid) { it.deleteFinanceEntry(id) }
        if (ok) triggerSyncFlush()
        return ok
    }

    fun deleteAllManualFinanceEntries(): Int {
        val uid = currentUserId()
        if (uid.isBlank()) return 0
        val count = withMutations(uid) { it.deleteAllFinanceEntries() }
        if (count > 0) triggerSyncFlush()
        return count
    }

    // ---- Trade Mutations (routed strictly via SyncMutationRepository.replaceTradeRecords) ----

    fun saveProduct(
        recordId: String?,
        name: String,
        unit: String,
        stock: Double,
        sellPrice: Double,
        sellCurrencyCode: String,
        costPrice: Double?,
        costCurrencyCode: String?
    ): Boolean {
        val trimmedName = name.trim()
        val code = normalizeNativeCurrencyCode(sellCurrencyCode)
        if (trimmedName.isEmpty() || !sellPrice.isFinite() || sellPrice < 0.0 || code !in PHASE3_SUPPORTED_CURRENCIES) {
            return false
        }
        val id = recordId?.takeIf { it.isNotBlank() } ?: "prd_${UUID.randomUUID()}"
        val payload = readExistingTradePayload("products", id).apply {
            put("id", id)
            put("name", trimmedName)
            put("unit", unit.trim().ifBlank { "وحدة" })
            put("stock", if (stock.isFinite()) stock else 0.0)
            put("sellPrice", sellPrice)
            put("currencyCode", code)
            put("sellCurrencyCode", code)
            if (costPrice != null && costPrice.isFinite() && costPrice >= 0.0) {
                put("costPrice", costPrice)
                if (!costCurrencyCode.isNullOrBlank()) {
                    put("costCurrencyCode", normalizeNativeCurrencyCode(costCurrencyCode))
                }
            }
        }
        return upsertTradeRecord("products", id, payload)
    }

    fun saveSupplier(
        recordId: String?,
        name: String,
        phone: String,
        notes: String
    ): Boolean {
        val trimmedName = name.trim()
        if (trimmedName.isEmpty()) return false
        val id = recordId?.takeIf { it.isNotBlank() } ?: "sup_${UUID.randomUUID()}"
        val payload = readExistingTradePayload("suppliers", id).apply {
            put("id", id)
            put("name", trimmedName)
            put("phone", phone.trim())
            put("notes", notes.trim())
        }
        return upsertTradeRecord("suppliers", id, payload)
    }

    /**
     * Locked M0 Decision #1: allows editing/creating purchases even when the
     * referenced supplierId is missing or deleted, without crashing.
     */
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
        notes: String
    ): Boolean {
        val code = normalizeNativeCurrencyCode(currencyCode)
        if (!qty.isFinite() || qty <= 0.0 || !unitCost.isFinite() || unitCost < 0.0 || code !in PHASE3_SUPPORTED_CURRENCIES) {
            return false
        }
        val id = recordId?.takeIf { it.isNotBlank() } ?: "pur_${UUID.randomUUID()}"
        val total = qty * unitCost
        val payload = readExistingTradePayload("purchases", id).apply {
            put("id", id)
            put("supplierId", supplierId.trim())
            if (supplierName.isNotBlank()) put("supplierName", supplierName.trim())
            put("productId", productId.trim())
            if (productName.isNotBlank()) put("productName", productName.trim())
            put("qty", qty)
            put("unitCost", unitCost)
            put("total", total)
            put("currencyCode", code)
            put("date", date.trim())
            put("notes", notes.trim())
        }
        return upsertTradeRecord("purchases", id, payload)
    }

    /**
     * Locked M0 Decision #2: writes only the voucher via SyncMutationRepository.replaceTradeRecords.
     * For type == "payment", SyncMutationRepository.syncTradeVoucherExpense mirrors it
     * atomically into finance_income with sourceType = "trade_voucher".
     */
    fun saveVoucher(
        recordId: String?,
        supplierId: String,
        supplierName: String,
        amount: Double,
        currencyCode: String,
        date: String,
        time: String,
        description: String,
        voucherType: String = "payment"
    ): Boolean {
        val code = normalizeNativeCurrencyCode(currencyCode)
        if (!amount.isFinite() || amount <= 0.0 || code !in PHASE3_SUPPORTED_CURRENCIES) return false
        val id = recordId?.takeIf { it.isNotBlank() } ?: "vch_${UUID.randomUUID()}"
        val normalizedType = if (voucherType == "receipt") "receipt" else "payment"
        val cleanDesc = description.trim()
        val cleanParty = supplierName.trim()
        val payload = readExistingTradePayload("vouchers", id).apply {
            put("id", id)
            put("type", normalizedType)
            put("supplierId", supplierId.trim())
            put("supplierName", cleanParty)
            put("party", cleanParty)
            put("amount", amount)
            put("currencyCode", code)
            put("date", date.trim())
            put("time", time.trim())
            put("note", cleanDesc)
            put("description", cleanDesc)
            if (!has("number")) put("number", id.takeLast(6).uppercase())
        }
        return upsertTradeRecord("vouchers", id, payload)
    }

    fun softDeleteTradeRecord(entityType: String, recordId: String): Boolean {
        val uid = currentUserId()
        if (uid.isBlank() || entityType.isBlank() || recordId.isBlank()) return false
        val now = System.currentTimeMillis()
        val payload = readExistingTradePayload(entityType, recordId).apply {
            put("deletedAt", now)
            put("modifiedAt", now)
        }
        val row = JSONObject().apply {
            put("entityType", entityType)
            put("recordId", recordId)
            put("payload", payload)
            put("modifiedAt", now)
            put("deletedAt", now)
        }
        val ok = withMutations(uid) { it.replaceTradeRecords(JSONArray().put(row).toString()) }
        if (ok) triggerSyncFlush()
        return ok
    }

    private fun upsertTradeRecord(entityType: String, recordId: String, payload: JSONObject): Boolean {
        val uid = currentUserId()
        if (uid.isBlank()) return false
        val now = System.currentTimeMillis()
        payload.put("modifiedAt", now)
        payload.remove("deletedAt")
        val row = JSONObject().apply {
            put("entityType", entityType)
            put("recordId", recordId)
            put("payload", payload)
            put("modifiedAt", now)
            put("deletedAt", JSONObject.NULL)
        }
        val ok = withMutations(uid) { it.replaceTradeRecords(JSONArray().put(row).toString()) }
        if (ok) triggerSyncFlush()
        return ok
    }

    private fun readExistingTradePayload(entityType: String, recordId: String): JSONObject {
        val uid = currentUserId()
        if (uid.isBlank()) return JSONObject()
        return try {
            db.readableDatabase.rawQuery(
                "SELECT payload FROM trade_records WHERE userId=? AND entityType=? AND recordId=? LIMIT 1",
                arrayOf(uid, entityType, recordId)
            ).use { c ->
                if (c.moveToFirst()) JSONObject(c.getString(0) ?: "{}") else JSONObject()
            }
        } catch (_: Throwable) {
            JSONObject()
        }
    }

    /**
     * Writes an OOXML .xlsx export under cacheDir/shared/ and returns a shareable FileProvider URI.
     * Requires zero runtime storage permissions.
     */
    fun writeExportAndGetUri(fileName: String, bytes: ByteArray): Pair<File, Uri> {
        val safeName = fileName.replace(Regex("[^a-zA-Z0-9._-]"), "_")
        val sharedDir = File(appContext.cacheDir, "shared").apply { mkdirs() }
        val file = File(sharedDir, safeName)
        file.writeBytes(bytes)
        val uri = FileProvider.getUriForFile(appContext, "com.debts.android.fileprovider", file)
        return file to uri
    }

    fun close() {
        db.close()
    }
}
