package com.debts.android

import android.content.ContentValues
import android.database.Cursor
import android.database.sqlite.SQLiteDatabase
import android.content.Context
import org.json.JSONObject
import java.util.UUID

/** Native-first mutations. Existing JS signatures can delegate here without knowing sync internals. */
class SyncMutationRepository(context: Context, private val uidProvider: () -> String) : java.io.Closeable {
    private val appContext = context.applicationContext
    private val db = DatabaseHelper(context)
    private val outbox = SyncOutboxRepository(db)
    private val deviceId = DeviceIdentity.resolve(context)

    init { db.ensureNewSyncSchema() }

    override fun close() {
        db.close()
    }

    /**
     * Converts records that predate the Native sync engine into durable
     * CREATE/DELETE events. Stable event IDs make this safe to retry after a
     * crash or after the user opens the account on another device.
     */
    fun backfillExistingData(userId: String): Int {
        if (userId.isBlank()) return 0
        val sql = db.writableDatabase
        val device = DeviceIdentity.resolve(appContext)
        val sources = listOf(
            "customers" to "customer",
            "debts" to "debt",
            "invoices" to "invoice",
            "payments" to "payment",
            "payment_methods" to "payment_method",
            "finance_income" to "finance_income",
            "settings" to "settings",
            "trade_records" to "trade_record"
        )
        var created = 0
        sql.beginTransaction()
        try {
            sources.forEach { (table, entityType) ->
                sql.rawQuery("SELECT * FROM $table WHERE userId=?", arrayOf(userId)).use { cursor ->
                    val syncIndex = cursor.getColumnIndex("syncId")
                    val tradeEntityIndex = cursor.getColumnIndex("entityType")
                    val tradeRecordIndex = cursor.getColumnIndex("recordId")
                    val modifiedIndex = cursor.getColumnIndex("modifiedAt")
                    val deletedIndex = cursor.getColumnIndex("deletedAt")
                    while (cursor.moveToNext()) {
                        val syncId = if (entityType == "trade_record" && tradeEntityIndex >= 0 && tradeRecordIndex >= 0) {
                            "${cursor.getString(tradeEntityIndex)}:${cursor.getString(tradeRecordIndex)}"
                        } else if (syncIndex >= 0 && !cursor.isNull(syncIndex)) cursor.getString(syncIndex) else ""
                        if (syncId.isBlank()) continue
                        val deleted = deletedIndex >= 0 && !cursor.isNull(deletedIndex)
                        val modified = if (modifiedIndex >= 0 && !cursor.isNull(modifiedIndex)) {
                            cursor.getLong(modifiedIndex).coerceAtLeast(1L)
                        } else 1L
                        val operation = if (deleted) "DELETE" else "CREATE"
                        val payload = if (deleted) {
                            if (entityType == "trade_record") JSONObject().apply {
                                put("tradeEntityType", cursor.getString(tradeEntityIndex))
                                put("recordId", cursor.getString(tradeRecordIndex))
                            } else JSONObject()
                        } else payloadFromCursor(cursor, entityType)
                        val eventId = UUID.nameUUIDFromBytes(
                            "debtix-backfill-v1|$userId|$entityType|$syncId|$operation|$modified".toByteArray()
                        ).toString()
                        val aggregateId = when (entityType) {
                            "debt", "invoice", "payment", "finance_income" ->
                                payload.optString("invoiceSyncId", payload.optString("paymentSyncId", syncId)).ifBlank { syncId }
                            else -> syncId
                        }
                        val modifiedByDeviceIndex = cursor.getColumnIndex("modifiedByDevice")
                        val modifiedByDevice = if (modifiedByDeviceIndex >= 0 && !cursor.isNull(modifiedByDeviceIndex)) {
                            cursor.getString(modifiedByDeviceIndex).ifBlank { device }
                        } else {
                            device
                        }
                        if (outbox.enqueue(sql, SyncEvent(
                                eventId, userId, entityType, operation, syncId, aggregateId,
                                payload.toString(), modified,
                                modifiedByDevice
                            ))) created++
                    }
                }
            }
            sql.setTransactionSuccessful()
        } finally {
            sql.endTransaction()
        }
        return created
    }

    private fun payloadFromCursor(cursor: Cursor, entityType: String): JSONObject {
        val allowed = when (entityType) {
            "customer" -> setOf("name", "phone", "amount", "address", "notes")
            "debt" -> setOf("customerSyncId", "invoiceSyncId", "amount", "reason", "date", "discount", "time", "dueDate", "invoiceType", "items", "attachment", "currencyCode")
            "payment" -> setOf("customerSyncId", "invoiceSyncId", "amount", "reason", "date", "time", "currencyCode")
            "invoice" -> setOf("customerSyncId", "customerName", "customerPhone", "amount", "date", "invoiceYear", "status", "invoiceNumber", "type", "reason", "custSignature", "discount", "time", "dueDate", "invoiceType", "items", "currencyCode")
            "payment_method" -> setOf("name", "icon", "logo", "qr", "scope", "visible", "detailsJson")
            "settings" -> setOf("storeName", "phone", "currency", "settingsJson")
            "finance_income" -> setOf("type", "customerSyncId", "debtSyncId", "paymentSyncId", "transactionId", "supplierSyncId", "sourceSyncId", "sourceType", "amount", "category", "description", "notes", "goal", "date", "time", "currencyCode")
            else -> emptySet()
        }
        if (entityType == "trade_record") {
            val entityIndex = cursor.getColumnIndex("entityType")
            val recordIndex = cursor.getColumnIndex("recordId")
            val payloadIndex = cursor.getColumnIndex("payload")
            return JSONObject().apply {
                put("tradeEntityType", cursor.getString(entityIndex))
                put("recordId", cursor.getString(recordIndex))
                put("data", if (payloadIndex >= 0 && !cursor.isNull(payloadIndex)) {
                    runCatching { JSONObject(cursor.getString(payloadIndex)) }.getOrElse { JSONObject() }
                } else JSONObject())
            }
        }
        val result = JSONObject()
        cursor.columnNames.forEach { column ->
            if (!allowed.contains(column)) return@forEach
            val index = cursor.getColumnIndex(column)
            if (cursor.isNull(index)) return@forEach
            when (cursor.getType(index)) {
                Cursor.FIELD_TYPE_INTEGER -> result.put(column, cursor.getLong(index))
                Cursor.FIELD_TYPE_FLOAT -> result.put(column, cursor.getDouble(index))
                Cursor.FIELD_TYPE_STRING -> result.put(column, cursor.getString(index))
            }
        }
        return result
    }

    /**
     * Merges the Web commerce snapshot into SQLite record by record.
     *
     * Root-cause fix for cloud restore: the previous implementation deleted
     * every local trade row, re-inserted only the WebView snapshot and sent a
     * DELETE for every row missing from it. A WebView page opened before the
     * cloud restore finished therefore erased the restored rows locally and in
     * the cloud, and every save re-sent every unchanged record.
     *
     * Now:
     *  - rows are never hard-deleted and absence from a snapshot never means
     *    deletion (the Web UI deletes through an explicit deletedAt);
     *  - a snapshot row older than the stored row is ignored (stale page);
     *  - only rows whose content or deleted-state really changed produce one
     *    outbox event, and older pending events of the same row are superseded.
     */
    fun replaceTradeRecords(recordsJson: String): Boolean {
        val uid = uidProvider(); if (uid.isBlank()) return false
        val sql = db.writableDatabase; val now = System.currentTimeMillis()
        val incoming = org.json.JSONArray(recordsJson)
        sql.beginTransaction()
        return try {
            var changed = 0
            for (i in 0 until incoming.length()) {
                val r = incoming.optJSONObject(i) ?: continue
                if (mergeTradeRecord(sql, uid, r, now)) {
                    changed++
                    if (r.optString("entityType") == "vouchers") {
                        syncTradeVoucherExpense(sql, uid, r.optString("recordId"), now)
                    }
                }
            }
            sql.setTransactionSuccessful()
            android.util.Log.i("TRADE_NATIVE", "trade-merge incoming=${incoming.length()} changed=$changed")
            true
        } catch (e: Throwable) {
            android.util.Log.e("TRADE_NATIVE", "trade-merge-failed", e); false
        } finally { sql.endTransaction() }
    }

    private fun tradeSaleSyncId(uid: String, saleId: String, kind: String): String =
        UUID.nameUUIDFromBytes("$uid:noryx-trade-sale:$saleId:$kind".toByteArray(Charsets.UTF_8)).toString()

    /**
     * Atomically persists a sales invoice, all linked stock movements, the
     * customer invoice/debt, and its one initial payment. The sale id is the
     * stable idempotency key, so retries update rather than duplicate ledger rows.
     */
    fun saveTradeSaleBundle(recordsJson: String, saleJson: String): String {
        val uid = uidProvider()
        if (uid.isBlank()) return JSONObject().put("success", false).put("message", "المستخدم غير متاح").toString()
        val rows = try { org.json.JSONArray(recordsJson) } catch (_: Throwable) { return JSONObject().put("success", false).put("message", "بيانات الفاتورة غير صالحة").toString() }
        val saleMeta = try { JSONObject(saleJson) } catch (_: Throwable) { return JSONObject().put("success", false).put("message", "بيانات الفاتورة غير صالحة").toString() }
        val saleId = saleMeta.optString("id").trim()
        if (saleId.isBlank()) return JSONObject().put("success", false).put("message", "معرّف الفاتورة مفقود").toString()
        val sql = db.writableDatabase
        val now = System.currentTimeMillis()
        sql.beginTransaction()
        return try {
            val action = saleMeta.optString("action", "upsert")
            val result = if (action == "delete") {
                deleteTradeSaleLedger(sql, uid, saleMeta.optString("customerInvoiceSyncId"), saleId, now)
                JSONObject().put("success", true).put("customerInvoiceSyncId", "")
            } else {
                val accounting = upsertTradeSaleLedger(sql, uid, saleMeta, now)
                for (i in 0 until rows.length()) {
                    val row = rows.optJSONObject(i) ?: continue
                    if (row.optString("entityType") == "sales" && row.optString("recordId") == saleId) {
                        val payload = row.optJSONObject("payload") ?: JSONObject()
                        val invoiceSyncId = accounting.optString("customerInvoiceSyncId")
                        val invoiceNumber = accounting.optInt("invoiceNumber", 0)
                        if (invoiceSyncId.isNotBlank()) payload.put("customerInvoiceSyncId", invoiceSyncId) else payload.remove("customerInvoiceSyncId")
                        if (invoiceNumber > 0) payload.put("customerInvoiceNumber", invoiceNumber) else payload.remove("customerInvoiceNumber")
                        row.put("payload", payload)
                    }
                }
                accounting.put("success", true)
                accounting
            }
            var changed = 0
            for (i in 0 until rows.length()) {
                val row = rows.optJSONObject(i) ?: continue
                if (mergeTradeRecord(sql, uid, row, now)) changed++
            }
            sql.setTransactionSuccessful()
            android.util.Log.i("TRADE_NATIVE", "sale-bundle action=$action id=$saleId rows=${rows.length()} changed=$changed")
            result.toString()
        } catch (e: Throwable) {
            android.util.Log.e("TRADE_NATIVE", "sale-bundle-failed id=$saleId", e)
            JSONObject().put("success", false).put("message", "تعذر حفظ الفاتورة وربط حساب العميل").toString()
        } finally {
            sql.endTransaction()
        }
    }

    /** Atomically saves a sales return, its stock reversal, and customer refund payment. */
    fun saveTradeSaleReturnBundle(recordsJson: String, returnJson: String): String {
        val uid = uidProvider()
        if (uid.isBlank()) return JSONObject().put("success", false).put("message", "المستخدم غير متاح").toString()
        val rows = try { org.json.JSONArray(recordsJson) } catch (_: Throwable) { return JSONObject().put("success", false).put("message", "بيانات المرتجع غير صالحة").toString() }
        val meta = try { JSONObject(returnJson) } catch (_: Throwable) { return JSONObject().put("success", false).put("message", "بيانات المرتجع غير صالحة").toString() }
        val returnId = meta.optString("id").trim()
        val action = meta.optString("action", "create").trim().lowercase()
        val returnKind = meta.optString("returnKind").trim()
        val customerId = meta.optString("customerId").toLongOrNull() ?: 0L
        val amount = meta.optDouble("amount", 0.0).coerceAtLeast(0.0)
        if (returnId.isBlank()) return JSONObject().put("success", false).put("message", "معرّف المرتجع مفقود").toString()
        if (action !in setOf("create", "update", "delete")) return JSONObject().put("success", false).put("message", "إجراء المرتجع غير صالح").toString()
        if (returnKind !in setOf("sale", "purchase")) return JSONObject().put("success", false).put("message", "نوع المرتجع غير صالح").toString()
        val sql = db.writableDatabase
        val now = System.currentTimeMillis()
        sql.beginTransaction()
        return try {
            var oldPayload: JSONObject? = null
            sql.rawQuery("SELECT payload FROM trade_records WHERE userId=? AND entityType='returns' AND recordId=? AND deletedAt IS NULL LIMIT 1", arrayOf(uid, returnId)).use { c ->
                if (c.moveToFirst()) oldPayload = try { JSONObject(c.getString(0) ?: "{}") } catch (_: Throwable) { JSONObject() }
            }
            if (action == "create" && oldPayload != null) throw IllegalStateException("معرّف المرتجع مستخدم مسبقاً؛ لم تُحفظ العملية")
            if (action != "create" && oldPayload == null) throw IllegalStateException("تعذر إثبات سجل المرتجع الأصلي؛ لم يتم تعديله أو حذفه")

            val oldCustomerId = oldPayload?.optString("customerId")?.toLongOrNull() ?: 0L
            val oldPaymentSyncId = oldPayload?.optString("customerPaymentSyncId")?.trim().orEmpty()
            val oldInvoiceSyncId = oldPayload?.optString("customerInvoiceSyncId")?.trim().orEmpty()
            val oldHasAnyLedgerId = oldPaymentSyncId.isNotBlank() || oldInvoiceSyncId.isNotBlank()
            val oldHasExactLedgerIds = oldPaymentSyncId.isNotBlank() && oldInvoiceSyncId.isNotBlank()
            if (oldPayload != null && (action == "update" || action == "delete")) {
                val old = oldPayload!!
                if (old.optBoolean("supplierLedgerSynced") || old.optString("supplierPaymentSyncId").isNotBlank() || old.optString("supplierReturnSyncId").isNotBlank()) {
                    throw IllegalStateException("يوجد رابط مالي قديم للمورد لا تتوفر له معاملة ذرية؛ لم يتم تغيير المرتجع")
                }
                if (old.optString("returnKind") != returnKind || old.optString("originalSourceType") != meta.optString("originalSourceType") || old.optString("originalId") != meta.optString("originalId") || old.optString("originalItemId") != meta.optString("originalItemId")) {
                    throw IllegalStateException("لا يمكن تغيير العملية الأصلية المرتبطة بالمرتجع")
                }
                if (oldCustomerId != customerId) throw IllegalStateException("لا يمكن تغيير العميل المرتبط بالمرتجع")
                if (oldHasAnyLedgerId && !oldHasExactLedgerIds) throw IllegalStateException("معرّفات قيد العميل غير مكتملة؛ لم يتم تعديل المرتجع أو حذفه")
                val hasExplicitNoLedger = old.has("customerLedgerSynced") && !old.optBoolean("customerLedgerSynced")
                if ((oldCustomerId > 0L || old.optBoolean("customerLedgerSynced")) && !oldHasExactLedgerIds && !hasExplicitNoLedger) {
                    throw IllegalStateException("تعذر إثبات رابط قيد العميل القديم؛ لم يتم تعديل المرتجع أو حذفه لحماية الرصيد")
                }
                if (old.optBoolean("customerLedgerSynced") && !oldHasExactLedgerIds) throw IllegalStateException("رابط قيد العميل القديم غير معروف بدقة؛ العملية مرفوضة لحماية الرصيد")

                val movementIds = mutableListOf<String>()
                sql.rawQuery("SELECT recordId,payload FROM trade_records WHERE userId=? AND entityType='movements' AND deletedAt IS NULL", arrayOf(uid)).use { c ->
                    while (c.moveToNext()) {
                        val payload = try { JSONObject(c.getString(1) ?: "{}") } catch (_: Throwable) { JSONObject() }
                        if (payload.optString("returnId") == returnId) movementIds += c.getString(0)
                    }
                }
                val companyIds = mutableListOf<String>()
                sql.rawQuery("SELECT recordId,payload FROM trade_records WHERE userId=? AND entityType='companyMovements' AND deletedAt IS NULL", arrayOf(uid)).use { c ->
                    while (c.moveToNext()) {
                        val payload = try { JSONObject(c.getString(1) ?: "{}") } catch (_: Throwable) { JSONObject() }
                        if (payload.optString("returnId") == returnId || payload.optString("sourceId") == returnId) companyIds += c.getString(0)
                    }
                }
                if (movementIds.isEmpty() || companyIds.isEmpty()) throw IllegalStateException("تعذر إثبات حركة المخزون وحركة الشركة المرتبطتين بالمرتجع؛ العملية مرفوضة لحماية السجلات")
                fun inputRow(entity: String, id: String): JSONObject? {
                    for (i in 0 until rows.length()) {
                        val row = rows.optJSONObject(i) ?: continue
                        if (row.optString("entityType") == entity && row.optString("recordId") == id) return row
                    }
                    return null
                }
                fun isDeleted(row: JSONObject): Boolean {
                    val payload = row.optJSONObject("payload") ?: JSONObject()
                    return positiveLong(row, "deletedAt") != null || positiveLong(payload, "deletedAt") != null
                }
                val parentRow = inputRow("returns", returnId) ?: throw IllegalStateException("سجل المرتجع غير مرفق بالعملية؛ لم يتم التغيير")
                if (isDeleted(parentRow) != (action == "delete")) throw IllegalStateException("حالة سجل المرتجع غير متوافقة مع الإجراء المطلوب")
                (movementIds.map { "movements" to it } + companyIds.map { "companyMovements" to it }).forEach { (entity, childId) ->
                    val row = inputRow(entity, childId) ?: throw IllegalStateException("أحد السجلات المرتبطة غير مرفق؛ لم يتم التغيير")
                    if (isDeleted(row) != (action == "delete")) throw IllegalStateException("حالة سجل مرتبط غير متوافقة؛ لم يتم التغيير")
                }
            }

            var paymentSyncId = if (action == "update") oldPaymentSyncId else ""
            var invoiceSyncId = if (action == "update") oldInvoiceSyncId else ""
            var invoiceNumber = oldPayload?.optInt("customerInvoiceNumber", 0) ?: 0
            val shouldHaveCustomerLedger = action != "delete" && returnKind == "sale" && customerId > 0L && amount > 0.0
            if (action == "update" && oldHasExactLedgerIds && !shouldHaveCustomerLedger) {
                throw IllegalStateException("التعديل المقترح لا يحتفظ بقيد العميل المرتبط؛ لم يتم تغيير المرتجع لحماية الرصيد")
            }
            if (action == "delete" && (oldHasAnyLedgerId || oldPayload?.optBoolean("customerLedgerSynced") == true)) {
                if (!oldHasExactLedgerIds) throw IllegalStateException("تعذر تحديد قيد العميل المرتبط بدقة؛ لم يتم حذف المرتجع")
                deleteTradeSaleReturnLedger(sql, uid, oldPaymentSyncId, oldInvoiceSyncId, oldCustomerId, now)
            } else if (shouldHaveCustomerLedger) {
                val customer = sql.rawQuery("SELECT syncId,name,phone FROM customers WHERE id=? AND userId=? AND deletedAt IS NULL LIMIT 1", arrayOf(customerId.toString(), uid)).use { c ->
                    if (c.moveToFirst()) Triple(c.getString(0) ?: "", c.getString(1) ?: "", c.getString(2) ?: "") else null
                } ?: throw IllegalStateException("العميل غير موجود")
                val (customerSyncId, customerName, customerPhone) = customer
                if (paymentSyncId.isBlank()) paymentSyncId = tradeSaleSyncId(uid, returnId, "return-payment")
                if (invoiceSyncId.isBlank()) invoiceSyncId = tradeSaleSyncId(uid, returnId, "return-invoice")
                if (action == "update" && oldHasExactLedgerIds) {
                    val paymentExists = sql.rawQuery("SELECT 1 FROM payments WHERE userId=? AND syncId=? AND deletedAt IS NULL LIMIT 1", arrayOf(uid, paymentSyncId)).use { it.moveToFirst() }
                    val invoiceExists = sql.rawQuery("SELECT 1 FROM invoices WHERE userId=? AND syncId=? AND deletedAt IS NULL LIMIT 1", arrayOf(uid, invoiceSyncId)).use { it.moveToFirst() }
                    if (!paymentExists || !invoiceExists) throw IllegalStateException("قيد العميل أو فاتورته المرتبطة غير موجودة؛ لم يتم تعديل المرتجع")
                }
                val currencyCode = meta.optString("currencyCode", "UNSPECIFIED").ifBlank { "UNSPECIFIED" }
                val date = meta.optString("date")
                val time = meta.optString("time").ifBlank { java.text.SimpleDateFormat("HH:mm", java.util.Locale.US).format(java.util.Date()) }
                val reason = "مرتجع مبيعات - ${meta.optString("productName", "")}".trim()
                var paymentLocalId: Long? = null
                sql.rawQuery("SELECT id FROM payments WHERE userId=? AND syncId=? AND deletedAt IS NULL LIMIT 1", arrayOf(uid, paymentSyncId)).use { c -> if (c.moveToFirst()) paymentLocalId = c.getLong(0) }
                val paymentValues = ContentValues().apply {
                    put("userId", uid); put("syncId", paymentSyncId); put("customerId", customerId); put("customerSyncId", customerSyncId)
                    put("invoiceSyncId", invoiceSyncId); put("amount", amount); put("reason", reason); put("date", date); put("time", time)
                    put("currencyCode", currencyCode); put("modifiedAt", now); put("modifiedByDevice", deviceId)
                }
                val paymentId = if (paymentLocalId == null) sql.insertOrThrow("payments", null, paymentValues)
                else { sql.update("payments", paymentValues, "id=? AND userId=?", arrayOf(paymentLocalId.toString(), uid)); paymentLocalId!! }
                val financeExists = sql.rawQuery("SELECT 1 FROM finance_income WHERE userId=? AND paymentSyncId=? AND deletedAt IS NULL LIMIT 1", arrayOf(uid, paymentSyncId)).use { it.moveToFirst() }
                if (financeExists) updateFinanceIncome(sql, uid, paymentSyncId, amount, reason, date, time, now, currencyCode)
                else insertFinanceIncome(sql, uid, customerId, customerSyncId, paymentId, paymentSyncId, invoiceSyncId, amount, reason, date, time, now, currencyCode)
                sql.rawQuery("SELECT invoiceNumber FROM invoices WHERE userId=? AND syncId=? AND deletedAt IS NULL ORDER BY id DESC LIMIT 1", arrayOf(uid, invoiceSyncId)).use { c -> if (c.moveToFirst()) invoiceNumber = c.getInt(0) }
                if (invoiceNumber <= 0) invoiceNumber = db.getNextInvoiceNumber(uid)
                val invoiceValues = ContentValues().apply {
                    put("userId", uid); put("syncId", invoiceSyncId); put("customerId", customerId); put("customerSyncId", customerSyncId)
                    put("customerName", customerName); put("customerPhone", customerPhone); put("amount", amount); put("date", date)
                    put("invoiceYear", date.take(4).toIntOrNull()); put("status", "مدفوعة"); put("invoiceNumber", invoiceNumber); put("type", "payment")
                    put("reason", reason); put("time", time); put("invoiceType", "credit"); put("currencyCode", currencyCode)
                    put("modifiedAt", now); put("modifiedByDevice", deviceId)
                }
                val invoiceExists = sql.rawQuery("SELECT 1 FROM invoices WHERE userId=? AND syncId=? AND deletedAt IS NULL LIMIT 1", arrayOf(uid, invoiceSyncId)).use { it.moveToFirst() }
                if (invoiceExists) sql.update("invoices", invoiceValues, "userId=? AND syncId=? AND deletedAt IS NULL", arrayOf(uid, invoiceSyncId))
                else sql.insertOrThrow("invoices", null, invoiceValues)
                sql.execSQL("UPDATE invoice_counter SET lastNumber=MAX(lastNumber, ?) WHERE userId=?", arrayOf(invoiceNumber, uid))
                val paymentPayload = JSONObject().apply { put("customerSyncId", customerSyncId); put("invoiceSyncId", invoiceSyncId); put("amount", amount); put("reason", reason); put("date", date); put("time", time); put("currencyCode", currencyCode) }
                val invoicePayload = JSONObject().apply { put("customerSyncId", customerSyncId); put("customerName", customerName); put("customerPhone", customerPhone); put("amount", amount); put("date", date); put("invoiceYear", date.take(4).toIntOrNull()); put("status", "مدفوعة"); put("invoiceNumber", invoiceNumber); put("type", "payment"); put("reason", reason); put("time", time); put("invoiceType", "credit"); put("currencyCode", currencyCode) }
                outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "payment", if (paymentLocalId == null) "CREATE" else "UPDATE", paymentSyncId, invoiceSyncId, paymentPayload.toString(), now, deviceId))
                outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "invoice", if (invoiceExists) "UPDATE" else "CREATE", invoiceSyncId, invoiceSyncId, invoicePayload.toString(), now, deviceId))
            }
            for (i in 0 until rows.length()) {
                val row = rows.optJSONObject(i) ?: continue
                if (row.optString("entityType") == "returns" && row.optString("recordId") == returnId) {
                    val payload = row.optJSONObject("payload") ?: JSONObject()
                    if (shouldHaveCustomerLedger) {
                        payload.put("customerLedgerSynced", true); payload.put("customerPaymentSyncId", paymentSyncId); payload.put("customerInvoiceSyncId", invoiceSyncId)
                        if (invoiceNumber > 0) payload.put("customerInvoiceNumber", invoiceNumber)
                    } else if (action != "delete" && returnKind == "sale" && customerId > 0L) {
                        payload.put("customerLedgerSynced", false); payload.remove("customerPaymentSyncId"); payload.remove("customerInvoiceSyncId")
                    }
                    row.put("payload", payload)
                }
                mergeTradeRecord(sql, uid, row, now)
            }
            sql.setTransactionSuccessful()
            JSONObject().put("success", true).put("customerPaymentSyncId", paymentSyncId).put("customerInvoiceSyncId", invoiceSyncId).put("invoiceNumber", invoiceNumber).toString()
        } catch (e: Throwable) {
            android.util.Log.e("TRADE_NATIVE", "sale-return-bundle-failed action=$action id=$returnId", e)
            val message = e.message?.takeIf { it.isNotBlank() } ?: "تعذر حفظ المرتجع وحركة حساب العميل"
            JSONObject().put("success", false).put("message", message).toString()
        } finally { sql.endTransaction() }
    }

    private fun upsertTradeSaleLedger(sql: SQLiteDatabase, uid: String, sale: JSONObject, now: Long): JSONObject {
        val saleId = sale.optString("id")
        val customerId = sale.optString("customerId").toLongOrNull() ?: 0L
        val total = sale.optDouble("total", 0.0).coerceAtLeast(0.0)
        val requestedPaid = sale.optDouble("paid", sale.optDouble("paidAmount", 0.0)).coerceIn(0.0, total)
        val date = sale.optString("date")
        val time = sale.optString("time", "").ifBlank { java.text.SimpleDateFormat("HH:mm", java.util.Locale.US).format(java.util.Date()) }
        val currencyCode = sale.optString("currencyCode", "UNSPECIFIED").ifBlank { "UNSPECIFIED" }
        val previousInvoiceSyncId = sale.optString("customerInvoiceSyncId").trim()
        if (customerId <= 0L || total <= 0.0) {
            if (previousInvoiceSyncId.isNotBlank()) deleteTradeSaleLedger(sql, uid, previousInvoiceSyncId, saleId, now)
            return JSONObject().put("customerInvoiceSyncId", "").put("invoiceNumber", 0)
        }
        val customer = sql.rawQuery("SELECT syncId,name,phone FROM customers WHERE id=? AND userId=? AND deletedAt IS NULL LIMIT 1", arrayOf(customerId.toString(), uid)).use { c ->
            if (c.moveToFirst()) Triple(c.getString(0) ?: "", c.getString(1) ?: "", c.getString(2) ?: "") else null
        } ?: throw IllegalStateException("العميل غير موجود")
        val (customerSyncId, customerName, customerPhone) = customer
        val invoiceSyncId = previousInvoiceSyncId.ifBlank { tradeSaleSyncId(uid, saleId, "invoice") }
        val initialReasonPattern = "سداد أولي لفاتورة بيع %"
        val legacyCashReasonPattern = "سداد فوري (نقدية) - بيع %"
        val linkedPayments = sql.rawQuery(
            "SELECT COALESCE(SUM(amount),0), COALESCE(SUM(CASE WHEN reason LIKE ? OR reason LIKE ? THEN 0 ELSE amount END),0) FROM payments WHERE userId=? AND invoiceSyncId=? AND deletedAt IS NULL",
            arrayOf(initialReasonPattern, legacyCashReasonPattern, uid, invoiceSyncId)
        ).use { c -> if (c.moveToFirst()) Pair(c.getDouble(0), c.getDouble(1)) else Pair(0.0, 0.0) }
        val paid = requestedPaid
        val externalPaid = linkedPayments.second
        if (externalPaid > total + 0.000001 || requestedPaid + 0.000001 < externalPaid) {
            throw IllegalStateException("لا يمكن أن يقل المدفوع عن الدفعات الأخرى المرتبطة بالفاتورة أو عن إجماليها")
        }
        val initialPaid = (requestedPaid - externalPaid).coerceAtLeast(0.0)
        val stableDebtSyncId = tradeSaleSyncId(uid, saleId, "debt")
        val stablePaymentSyncId = tradeSaleSyncId(uid, saleId, "initial-payment")
        var debtLocalId: Long? = null
        var debtSyncId = stableDebtSyncId
        sql.rawQuery("SELECT id,syncId FROM debts WHERE userId=? AND invoiceSyncId=? AND deletedAt IS NULL ORDER BY id DESC LIMIT 1", arrayOf(uid, invoiceSyncId)).use { c ->
            if (c.moveToFirst()) { debtLocalId = c.getLong(0); debtSyncId = c.getString(1) ?: stableDebtSyncId }
        }
        var invoiceLocalId: Long? = null
        var invoiceNumber = sale.optString("customerInvoiceNumber").toIntOrNull() ?: 0
        sql.rawQuery("SELECT id,invoiceNumber FROM invoices WHERE userId=? AND syncId=? AND deletedAt IS NULL ORDER BY id DESC LIMIT 1", arrayOf(uid, invoiceSyncId)).use { c ->
            if (c.moveToFirst()) { invoiceLocalId = c.getLong(0); if (invoiceNumber <= 0) invoiceNumber = c.getInt(1) }
        }
        if (invoiceNumber <= 0) invoiceNumber = db.getNextInvoiceNumber(uid)
        val normalizedInvoiceType = if (paid >= total - 0.000001) "cash" else "credit"
        val status = when { paid >= total - 0.000001 -> "مدفوعة"; paid > 0.0 -> "مدفوعة جزئياً"; else -> "مستحق" }
        val items = sale.optJSONArray("items") ?: org.json.JSONArray()
        val invoiceItems = org.json.JSONArray()
        for (i in 0 until items.length()) {
            val source = items.optJSONObject(i) ?: continue
            val item = JSONObject(source.toString())
            val itemId = item.optString("itemId", item.optString("lineId", item.optString("id", "")))
            val itemName = item.optString("productName", item.optString("name", ""))
            val qty = item.optDouble("qty", item.optDouble("quantity", 0.0))
            val unitPrice = item.optDouble("unitPrice", 0.0)
            val lineTotal = item.optDouble("total", qty * unitPrice)
            item.put("itemId", itemId); item.put("saleItemId", itemId); item.put("saleId", saleId); item.put("sourceSaleId", saleId)
            item.put("name", itemName); item.put("quantity", qty); item.put("qty", qty); item.put("unitPrice", unitPrice)
            item.put("amount", lineTotal); item.put("total", lineTotal)
            invoiceItems.put(item)
        }
        val itemsJson = invoiceItems.toString()
        val reason = "بيع ${if (invoiceItems.length() == 1) invoiceItems.optJSONObject(0)?.optString("name", "") ?: "" else "عدة أصناف"}".trim()
        val debtValues = ContentValues().apply {
            put("userId", uid); put("syncId", debtSyncId); put("customerId", customerId); put("customerSyncId", customerSyncId)
            put("invoiceSyncId", invoiceSyncId); put("amount", total); put("reason", reason); put("date", date); put("discount", 0.0)
            put("time", time); put("dueDate", ""); put("invoiceType", normalizedInvoiceType); put("items", itemsJson); put("currencyCode", currencyCode)
            put("modifiedAt", now); put("modifiedByDevice", deviceId)
        }
        val debtOp = if (debtLocalId == null) { sql.insertOrThrow("debts", null, debtValues); "CREATE" }
        else { sql.update("debts", debtValues, "id=? AND userId=?", arrayOf(debtLocalId.toString(), uid)); "UPDATE" }
        val invoiceValues = ContentValues().apply {
            put("userId", uid); put("syncId", invoiceSyncId); put("customerId", customerId); put("customerSyncId", customerSyncId)
            put("customerName", customerName); put("customerPhone", customerPhone); put("amount", total); put("date", date)
            put("invoiceYear", date.take(4).toIntOrNull()); put("status", status); put("invoiceNumber", invoiceNumber); put("type", "debt")
            put("reason", reason); put("discount", 0.0); put("time", time); put("dueDate", ""); put("invoiceType", normalizedInvoiceType)
            put("items", itemsJson); put("currencyCode", currencyCode); put("modifiedAt", now); put("modifiedByDevice", deviceId)
        }
        val invoiceOp = if (invoiceLocalId == null) { sql.insertOrThrow("invoices", null, invoiceValues); "CREATE" }
        else { sql.update("invoices", invoiceValues, "id=? AND userId=?", arrayOf(invoiceLocalId.toString(), uid)); "UPDATE" }
        sql.execSQL("UPDATE invoice_counter SET lastNumber=MAX(lastNumber, ?) WHERE userId=?", arrayOf(invoiceNumber, uid))
        val aggregateId = tradeSaleSyncId(uid, saleId, "aggregate")
        val debtPayload = JSONObject().apply {
            put("customerSyncId", customerSyncId); put("invoiceSyncId", invoiceSyncId); put("amount", total); put("reason", reason); put("date", date)
            put("discount", 0.0); put("time", time); put("dueDate", ""); put("invoiceType", normalizedInvoiceType); put("items", itemsJson); put("currencyCode", currencyCode)
        }
        val invoicePayload = JSONObject().apply {
            put("customerSyncId", customerSyncId); put("customerName", customerName); put("customerPhone", customerPhone); put("amount", total)
            put("date", date); put("invoiceYear", date.take(4).toIntOrNull()); put("status", status); put("invoiceNumber", invoiceNumber); put("type", "debt")
            put("reason", reason); put("discount", 0.0); put("time", time); put("dueDate", ""); put("invoiceType", normalizedInvoiceType)
            put("items", itemsJson); put("currencyCode", currencyCode)
        }
        outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "debt", debtOp, debtSyncId, aggregateId, debtPayload.toString(), now, deviceId))
        outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "invoice", invoiceOp, invoiceSyncId, aggregateId, invoicePayload.toString(), now, deviceId))
        upsertTradeSaleInitialPayment(sql, uid, customerId, customerSyncId, invoiceSyncId, stablePaymentSyncId, saleId, initialPaid, date, time, currencyCode, now)
        return JSONObject().put("customerInvoiceSyncId", invoiceSyncId).put("invoiceNumber", invoiceNumber)
    }

    private fun upsertTradeSaleInitialPayment(
        sql: SQLiteDatabase, uid: String, customerId: Long, customerSyncId: String, invoiceSyncId: String,
        stablePaymentSyncId: String, saleId: String, amount: Double, date: String, time: String,
        currencyCode: String, now: Long
    ) {
        val sourceReason = "سداد أولي لفاتورة بيع #$saleId"
        var paymentLocalId: Long? = null
        var paymentSyncId = stablePaymentSyncId
        sql.rawQuery(
            "SELECT id,syncId FROM payments WHERE userId=? AND invoiceSyncId=? AND deletedAt IS NULL AND (reason LIKE 'سداد أولي لفاتورة بيع %' OR reason LIKE 'سداد فوري (نقدية) - بيع %') ORDER BY id ASC LIMIT 1",
            arrayOf(uid, invoiceSyncId)
        ).use { c -> if (c.moveToFirst()) { paymentLocalId = c.getLong(0); paymentSyncId = c.getString(1) ?: stablePaymentSyncId } }
        if (amount <= 0.0) {
            if (paymentLocalId != null) softDeleteTradeSalePayment(sql, uid, paymentLocalId!!, paymentSyncId, invoiceSyncId, now)
            return
        }
        val paymentValues = ContentValues().apply {
            put("userId", uid); put("syncId", paymentSyncId); put("customerId", customerId); put("customerSyncId", customerSyncId)
            put("invoiceSyncId", invoiceSyncId); put("amount", amount); put("reason", sourceReason); put("date", date); put("time", time)
            put("currencyCode", currencyCode); put("modifiedAt", now); put("modifiedByDevice", deviceId)
        }
        val paymentId = if (paymentLocalId == null) sql.insertOrThrow("payments", null, paymentValues)
        else { sql.update("payments", paymentValues, "id=? AND userId=?", arrayOf(paymentLocalId.toString(), uid)); paymentLocalId!! }
        val financeExists = sql.rawQuery("SELECT 1 FROM finance_income WHERE userId=? AND paymentSyncId=? AND deletedAt IS NULL LIMIT 1", arrayOf(uid, paymentSyncId)).use { it.moveToFirst() }
        if (financeExists) updateFinanceIncome(sql, uid, paymentSyncId, amount, sourceReason, date, time, now, currencyCode)
        else insertFinanceIncome(sql, uid, customerId, customerSyncId, paymentId, paymentSyncId, invoiceSyncId, amount, sourceReason, date, time, now, currencyCode)
        val payload = JSONObject().apply {
            put("customerSyncId", customerSyncId); put("invoiceSyncId", invoiceSyncId); put("amount", amount); put("reason", sourceReason)
            put("date", date); put("time", time); put("currencyCode", currencyCode)
        }
        val op = if (paymentLocalId == null) "CREATE" else "UPDATE"
        outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "payment", op, paymentSyncId, invoiceSyncId, payload.toString(), now, deviceId))
    }

    private fun softDeleteTradeSalePayment(sql: SQLiteDatabase, uid: String, paymentId: Long, paymentSyncId: String, invoiceSyncId: String, now: Long) {
        val values = ContentValues().apply { put("deletedAt", now); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
        sql.update("payments", values, "id=? AND userId=? AND deletedAt IS NULL", arrayOf(paymentId.toString(), uid))
        val eventId = UUID.randomUUID().toString()
        val tombstone = ContentValues().apply { put("entityType", "payment"); put("recordSyncId", paymentSyncId); put("uid", uid); put("deletedAt", now); put("modifiedAt", now); put("eventId", eventId) }
        sql.insertWithOnConflict("sync_tombstones", null, tombstone, SQLiteDatabase.CONFLICT_REPLACE)
        outbox.enqueue(sql, SyncEvent(eventId, uid, "payment", "DELETE", paymentSyncId, invoiceSyncId, "{}", now, deviceId))
        deleteFinanceIncome(sql, uid, paymentSyncId, now)
    }

    private fun deleteTradeSaleReturnLedger(sql: SQLiteDatabase, uid: String, paymentSyncId: String, invoiceSyncId: String, expectedCustomerId: Long, now: Long) {
        if (paymentSyncId.isBlank() || invoiceSyncId.isBlank()) throw IllegalStateException("معرّفات قيد العميل غير مكتملة")
        val payment = sql.rawQuery("SELECT id,syncId,invoiceSyncId,customerId FROM payments WHERE userId=? AND syncId=? AND deletedAt IS NULL", arrayOf(uid, paymentSyncId)).use { c ->
            if (!c.moveToFirst()) null else {
                val value = Triple(c.getLong(0), c.getString(1) ?: "", c.getString(2) ?: "")
                val actualCustomerId = c.getLong(3)
                if (expectedCustomerId > 0L && actualCustomerId != expectedCustomerId) throw IllegalStateException("قيد الدفع لا يتبع العميل المرتبط بالمرتجع")
                if (c.moveToNext()) throw IllegalStateException("يوجد أكثر من قيد دفع للمعرّف المرتبط بالمرتجع")
                value
            }
        } ?: throw IllegalStateException("قيد دفع العميل المرتبط بالمرتجع غير موجود")
        if (payment.second != paymentSyncId || payment.third != invoiceSyncId) throw IllegalStateException("رابط دفعة العميل لا يطابق فاتورة المرتجع")
        val invoiceCustomer = sql.rawQuery("SELECT customerId FROM invoices WHERE userId=? AND syncId=? AND deletedAt IS NULL", arrayOf(uid, invoiceSyncId)).use { c ->
            if (!c.moveToFirst()) null else {
                val value = c.getLong(0)
                if (c.moveToNext()) throw IllegalStateException("يوجد أكثر من فاتورة للمعرّف المرتبط بالمرتجع")
                value
            }
        } ?: throw IllegalStateException("فاتورة العميل المرتبطة بالمرتجع غير موجودة")
        if (expectedCustomerId > 0L && invoiceCustomer != expectedCustomerId) throw IllegalStateException("فاتورة المرتجع لا تتبع العميل المرتبط به")
        softDeleteTradeSalePayment(sql, uid, payment.first, paymentSyncId, invoiceSyncId, now)
        val values = ContentValues().apply { put("deletedAt", now); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
        val deleted = sql.update("invoices", values, "userId=? AND syncId=? AND deletedAt IS NULL", arrayOf(uid, invoiceSyncId))
        if (deleted != 1) throw IllegalStateException("تعذر حذف فاتورة العميل المرتبطة بدقة")
        val eventId = UUID.randomUUID().toString()
        val tombstone = ContentValues().apply { put("entityType", "invoice"); put("recordSyncId", invoiceSyncId); put("uid", uid); put("deletedAt", now); put("modifiedAt", now); put("eventId", eventId) }
        sql.insertWithOnConflict("sync_tombstones", null, tombstone, SQLiteDatabase.CONFLICT_REPLACE)
        outbox.enqueue(sql, SyncEvent(eventId, uid, "invoice", "DELETE", invoiceSyncId, invoiceSyncId, "{}", now, deviceId))
    }

    private fun deleteTradeSaleLedger(sql: SQLiteDatabase, uid: String, invoiceSyncId: String, saleId: String, now: Long) {
        val hasActiveReturn = sql.rawQuery(
            "SELECT payload FROM trade_records WHERE userId=? AND entityType='returns' AND deletedAt IS NULL",
            arrayOf(uid)
        ).use { c ->
            var found = false
            while (c.moveToNext() && !found) {
                val payload = try { JSONObject(c.getString(0) ?: "{}") } catch (_: Throwable) { JSONObject() }
                found = payload.optString("returnKind") == "sale" && payload.optString("originalId") == saleId
            }
            found
        }
        if (hasActiveReturn) throw IllegalStateException("لا يمكن حذف فاتورة البيع لوجود مرتجع مرتبط بها")
        if (invoiceSyncId.isBlank()) return
        val externalPaymentCount = sql.rawQuery(
            "SELECT COUNT(*) FROM payments WHERE userId=? AND invoiceSyncId=? AND deletedAt IS NULL AND reason NOT LIKE 'سداد أولي لفاتورة بيع %' AND reason NOT LIKE 'سداد فوري (نقدية) - بيع %'",
            arrayOf(uid, invoiceSyncId)
        ).use { c -> if (c.moveToFirst()) c.getInt(0) else 0 }
        if (externalPaymentCount > 0) throw IllegalStateException("لا يمكن حذف فاتورة البيع لوجود دفعات أخرى مرتبطة بحساب العميل")
        val debt = sql.rawQuery("SELECT id,syncId FROM debts WHERE userId=? AND invoiceSyncId=? AND deletedAt IS NULL ORDER BY id DESC LIMIT 1", arrayOf(uid, invoiceSyncId)).use { c -> if (c.moveToFirst()) Pair(c.getLong(0), c.getString(1) ?: "") else null }
        val tombstoneValues = ContentValues().apply { put("deletedAt", now); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
        if (debt != null) {
            sql.update("debts", tombstoneValues, "id=? AND userId=? AND deletedAt IS NULL", arrayOf(debt.first.toString(), uid))
            val eventId = UUID.randomUUID().toString()
            val tombstone = ContentValues().apply { put("entityType", "debt"); put("recordSyncId", debt.second); put("uid", uid); put("deletedAt", now); put("modifiedAt", now); put("eventId", eventId) }
            sql.insertWithOnConflict("sync_tombstones", null, tombstone, SQLiteDatabase.CONFLICT_REPLACE)
            outbox.enqueue(sql, SyncEvent(eventId, uid, "debt", "DELETE", debt.second, debt.second, "{}", now, deviceId))
        }
        sql.update("invoices", tombstoneValues, "userId=? AND syncId=? AND deletedAt IS NULL", arrayOf(uid, invoiceSyncId))
        val invoiceEventId = UUID.randomUUID().toString()
        val invoiceTombstone = ContentValues().apply { put("entityType", "invoice"); put("recordSyncId", invoiceSyncId); put("uid", uid); put("deletedAt", now); put("modifiedAt", now); put("eventId", invoiceEventId) }
        sql.insertWithOnConflict("sync_tombstones", null, invoiceTombstone, SQLiteDatabase.CONFLICT_REPLACE)
        outbox.enqueue(sql, SyncEvent(invoiceEventId, uid, "invoice", "DELETE", invoiceSyncId, debt?.second ?: invoiceSyncId, "{}", now, deviceId))
        val payments = mutableListOf<Pair<Long, String>>()
        sql.rawQuery(
            "SELECT id,syncId FROM payments WHERE userId=? AND invoiceSyncId=? AND deletedAt IS NULL AND (reason LIKE 'سداد أولي لفاتورة بيع %' OR reason LIKE 'سداد فوري (نقدية) - بيع %')",
            arrayOf(uid, invoiceSyncId)
        ).use { c -> while (c.moveToNext()) payments += Pair(c.getLong(0), c.getString(1) ?: "") }
        payments.forEach { (id, syncId) -> softDeleteTradeSalePayment(sql, uid, id, syncId, invoiceSyncId, now) }
        android.util.Log.i("TRADE_NATIVE", "sale-ledger-deleted id=$saleId invoice=$invoiceSyncId")
    }

    private fun mergeTradeRecord(sql: SQLiteDatabase, uid: String, r: JSONObject, now: Long): Boolean {
        val entity = r.optString("entityType"); val recordId = r.optString("recordId")
        if (entity.isBlank() || recordId.isBlank()) return false
        val payload = r.optJSONObject("payload") ?: JSONObject()
        val incomingDeleted: Long? = positiveLong(r, "deletedAt") ?: positiveLong(payload, "deletedAt")
        val incomingModified = positiveLong(r, "modifiedAt") ?: positiveLong(payload, "modifiedAt") ?: now
        val createdAt = positiveLong(r, "createdAt") ?: positiveLong(payload, "createdAt") ?: now
        var exists = false; var existingPayload = "{}"; var existingModified = 0L; var existingDeleted: Long? = null
        sql.rawQuery(
            "SELECT payload,modifiedAt,deletedAt FROM trade_records WHERE userId=? AND entityType=? AND recordId=? LIMIT 1",
            arrayOf(uid, entity, recordId)
        ).use { c ->
            if (c.moveToFirst()) {
                exists = true
                existingPayload = if (c.isNull(0)) "{}" else c.getString(0)
                existingModified = if (c.isNull(1)) 0L else c.getLong(1)
                existingDeleted = if (c.isNull(2)) null else c.getLong(2)
            }
        }
        val effectiveModified = maxOf(incomingModified, incomingDeleted ?: 0L)
        if (exists) {
            val sameDeletedState = (existingDeleted != null) == (incomingDeleted != null)
            if (sameDeletedState && canonicalJson(existingPayload) == canonicalJson(payload.toString())) return false
            // A WebView snapshot loaded before newer data arrived (for example
            // during cloud restore) must never overwrite or resurrect a newer row.
            if (effectiveModified < existingModified) return false
            if (existingDeleted != null && incomingDeleted == null && incomingModified <= existingModified) return false
        }
        val values = ContentValues().apply {
            put("userId", uid); put("entityType", entity); put("recordId", recordId)
            put("payload", payload.toString()); put("modifiedAt", effectiveModified)
            if (incomingDeleted != null) put("deletedAt", incomingDeleted) else putNull("deletedAt")
        }
        if (exists) {
            sql.update("trade_records", values, "userId=? AND entityType=? AND recordId=?", arrayOf(uid, entity, recordId))
        } else {
            values.put("createdAt", createdAt)
            sql.insertOrThrow("trade_records", null, values)
        }
        val key = "$entity:$recordId"
        val op = if (incomingDeleted != null) "DELETE" else if (exists) "UPDATE" else "CREATE"
        // Trade events carry the complete record, so an unsent older event of
        // the same row is fully replaced by this one.
        sql.update(
            "sync_outbox",
            ContentValues().apply { put("state", "superseded"); put("leaseUntil", 0L) },
            "uid=? AND entityType='trade_record' AND recordSyncId=? AND state='pending'",
            arrayOf(uid, key)
        )
        val eventPayload = JSONObject().apply { put("tradeEntityType", entity); put("recordId", recordId); put("data", payload) }
        outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "trade_record", op, key, key, eventPayload.toString(), effectiveModified, deviceId))
        return true
    }

    /**
     * Mirrors a locally changed payment voucher into finance_income in the
     * same SQLite transaction as its trade_record mutation. The deterministic
     * syncId and source pair make retries and multi-device edits idempotent.
     */
    private fun syncTradeVoucherExpense(sql: SQLiteDatabase, uid: String, voucherId: String, now: Long) {
        if (voucherId.isBlank()) return
        val stored = sql.rawQuery(
            "SELECT payload,deletedAt FROM trade_records WHERE userId=? AND entityType='vouchers' AND recordId=? LIMIT 1",
            arrayOf(uid, voucherId)
        ).use { c ->
            if (!c.moveToFirst()) null else Pair(c.getString(0) ?: "{}", if (c.isNull(1)) null else c.getLong(1))
        } ?: return

        val voucher = try { JSONObject(stored.first) } catch (_: Throwable) { JSONObject() }
        val isPayment = stored.second == null && voucher.optString("type") == "payment" && voucher.optDouble("amount", 0.0) > 0.0
        val sourceType = "trade_voucher"
        val sourceSyncId = voucherId
        if (!isPayment) {
            deleteTradeVoucherExpenses(sql, uid, sourceType, sourceSyncId, now)
            return
        }

        val amount = voucher.optDouble("amount", 0.0)
        val currencyCode = voucher.optString("currencyCode", "UNSPECIFIED").ifBlank { "UNSPECIFIED" }
        val number = voucher.optString("number").trim()
        val note = voucher.optString("note").trim()
        val party = voucher.optString("party").ifBlank { voucher.optString("account") }.trim()
        val description = when {
            note.isNotBlank() -> note
            party.isNotBlank() -> "صرف إلى $party"
            number.isNotBlank() -> "سند صرف رقم $number"
            else -> "سند صرف"
        }
        val financeSyncId = UUID.nameUUIDFromBytes(
            "$uid:noryx-trade-voucher-expense:$voucherId".toByteArray(Charsets.UTF_8)
        ).toString()
        val values = ContentValues().apply {
            put("userId", uid); put("syncId", financeSyncId); put("type", "expense")
            put("amount", amount); put("currencyCode", currencyCode); put("category", "سند صرف")
            put("description", description); put("notes", note); put("goal", "")
            put("date", voucher.optString("date")); put("time", voucher.optString("time"))
            put("sourceType", sourceType); put("sourceSyncId", sourceSyncId)
            put("modifiedAt", now); put("modifiedByDevice", deviceId); putNull("deletedAt")
        }
        val localRow = sql.rawQuery(
            "SELECT id,deletedAt FROM finance_income WHERE userId=? AND syncId=? LIMIT 1",
            arrayOf(uid, financeSyncId)
        ).use { c -> if (c.moveToFirst()) Pair(c.getLong(0), if (c.isNull(1)) null else c.getLong(1)) else null }
        if (localRow == null) {
            values.put("createdAt", now)
            sql.insertOrThrow("finance_income", null, values)
        } else {
            sql.update("finance_income", values, "id=? AND userId=?", arrayOf(localRow.first.toString(), uid))
            if (localRow.second != null) {
                sql.delete("sync_tombstones", "uid=? AND entityType='finance_income' AND recordSyncId=?", arrayOf(uid, financeSyncId))
                sql.update(
                    "sync_outbox",
                    ContentValues().apply { put("state", "superseded"); put("leaseUntil", 0L) },
                    "uid=? AND entityType='finance_income' AND recordSyncId=? AND state='pending'",
                    arrayOf(uid, financeSyncId)
                )
            }
        }
        val payload = JSONObject().apply {
            put("type", "expense"); put("amount", amount); put("currencyCode", currencyCode)
            put("category", "سند صرف"); put("description", description); put("notes", note); put("goal", "")
            put("date", voucher.optString("date")); put("time", voucher.optString("time"))
            put("sourceType", sourceType); put("sourceSyncId", sourceSyncId)
        }
        outbox.enqueue(
            sql,
            SyncEvent(UUID.randomUUID().toString(), uid, "finance_income", if (localRow == null) "CREATE" else "UPDATE", financeSyncId, financeSyncId, payload.toString(), now, deviceId)
        )
    }

    private fun deleteTradeVoucherExpenses(sql: SQLiteDatabase, uid: String, sourceType: String, sourceSyncId: String, now: Long) {
        val linked = mutableListOf<Pair<Long, String>>()
        sql.rawQuery(
            "SELECT id,syncId FROM finance_income WHERE userId=? AND sourceType=? AND sourceSyncId=? AND deletedAt IS NULL",
            arrayOf(uid, sourceType, sourceSyncId)
        ).use { c -> while (c.moveToNext()) linked += Pair(c.getLong(0), c.getString(1) ?: "") }
        linked.forEach { (id, syncId) ->
            if (syncId.isBlank()) return@forEach
            val values = ContentValues().apply { put("deletedAt", now); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
            if (sql.update("finance_income", values, "id=? AND userId=? AND deletedAt IS NULL", arrayOf(id.toString(), uid)) != 1) return@forEach
            val eventId = UUID.randomUUID().toString()
            val tombstone = ContentValues().apply {
                put("entityType", "finance_income"); put("recordSyncId", syncId); put("uid", uid)
                put("deletedAt", now); put("modifiedAt", now); put("eventId", eventId)
            }
            sql.insertWithOnConflict("sync_tombstones", null, tombstone, SQLiteDatabase.CONFLICT_REPLACE)
            sql.update(
                "sync_outbox",
                ContentValues().apply { put("state", "superseded"); put("leaseUntil", 0L) },
                "uid=? AND entityType='finance_income' AND recordSyncId=? AND state='pending'",
                arrayOf(uid, syncId)
            )
            outbox.enqueue(sql, SyncEvent(eventId, uid, "finance_income", "DELETE", syncId, syncId, "{}", now, deviceId))
        }
    }

    private fun positiveLong(o: JSONObject, name: String): Long? {
        if (!o.has(name) || o.isNull(name)) return null
        val v = o.optLong(name, 0L)
        return if (v > 0L) v else null
    }

    /** Key-order independent JSON text used only to detect real content changes. */
    private fun canonicalJson(text: String): String = try {
        canonicalValue(org.json.JSONTokener(text).nextValue())
    } catch (_: Throwable) { text }

    private fun canonicalValue(v: Any?): String = when (v) {
        null, JSONObject.NULL -> "null"
        is JSONObject -> v.keys().asSequence().toList().sorted()
            .joinToString(",", "{", "}") { JSONObject.quote(it) + ":" + canonicalValue(v.opt(it)) }
        is org.json.JSONArray -> (0 until v.length()).joinToString(",", "[", "]") { canonicalValue(v.opt(it)) }
        is String -> JSONObject.quote(v)
        is Number -> {
            val d = v.toDouble()
            if (!d.isInfinite() && !d.isNaN() && d == Math.floor(d) && Math.abs(d) < 1e15) d.toLong().toString() else d.toString()
        }
        else -> v.toString()
    }

    fun addCustomer(name: String, phone: String, amount: Double, address: String, notes: String): Long {
        val uid = uidProvider(); val now = System.currentTimeMillis(); val syncId = UUID.randomUUID().toString()
        val eventId = UUID.randomUUID().toString(); val payload = JSONObject().apply {
            put("name", name); put("phone", phone); put("amount", amount); put("address", address); put("notes", notes)
        }
        val sql = db.writableDatabase; sql.beginTransaction()
        return try {
            val v = ContentValues().apply { put("userId", uid); put("syncId", syncId); put("name", name); put("phone", phone); put("amount", amount); put("address", address); put("notes", notes); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
            val id = sql.insertOrThrow("customers", null, v)
            outbox.enqueue(sql, SyncEvent(eventId, uid, "customer", "CREATE", syncId, syncId, payload.toString(), now, deviceId))
            sql.setTransactionSuccessful(); id
        } finally { sql.endTransaction() }
    }

    fun updateCustomer(id: Long, name: String, phone: String, address: String, notes: String): Boolean {
        val uid = uidProvider(); val sql = db.writableDatabase
        val existing = sql.rawQuery(
            "SELECT syncId,name,phone,address,notes FROM customers WHERE id=? AND userId=? AND deletedAt IS NULL",
            arrayOf(id.toString(), uid)
        ).use { c ->
            if (!c.moveToFirst()) null else mapOf(
                "syncId" to c.getString(0),
                "name" to (c.getString(1) ?: ""),
                "phone" to (c.getString(2) ?: ""),
                "address" to (c.getString(3) ?: ""),
                "notes" to (c.getString(4) ?: "")
            )
        } ?: return false
        val syncId = existing.getValue("syncId")
        val incoming = mapOf("name" to name, "phone" to phone, "address" to address, "notes" to notes)
        val changed = incoming.filter { (field, value) -> existing[field] != value }
        if (changed.isEmpty()) return true
        val now = System.currentTimeMillis()
        val payload = JSONObject().apply { changed.forEach { (field, value) -> put(field, value) } }
        val fieldMeta = JSONObject().apply { changed.keys.forEach { put(it, now) } }
        sql.beginTransaction()
        return try {
            val v = ContentValues().apply { put("name", name); put("phone", phone); put("address", address); put("notes", notes); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
            if (sql.update("customers", v, "id=? AND userId=? AND deletedAt IS NULL", arrayOf(id.toString(), uid)) != 1) return false
            changed.keys.forEach { field ->
                val meta = ContentValues().apply { put("uid", uid); put("entityType", "customer"); put("recordSyncId", syncId); put("fieldName", field); put("modifiedAt", now); put("originDeviceId", deviceId) }
                sql.insertWithOnConflict("sync_field_meta", null, meta, SQLiteDatabase.CONFLICT_REPLACE)
            }
            outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "customer", "UPDATE", syncId, syncId, payload.toString(), now, deviceId, fieldMeta.toString()))
            sql.setTransactionSuccessful(); true
        } finally { sql.endTransaction() }
    }

    fun deleteCustomer(id: Long): Boolean {
        val uid = uidProvider(); val sql = db.writableDatabase
        val syncId = sql.rawQuery("SELECT syncId FROM customers WHERE id=? AND userId=?", arrayOf(id.toString(), uid)).use { if (it.moveToFirst()) it.getString(0) else null } ?: return false
        val now = System.currentTimeMillis(); sql.beginTransaction()
        return try {
            val v = ContentValues().apply { put("deletedAt", now); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
            if (sql.update("customers", v, "id=? AND userId=?", arrayOf(id.toString(), uid)) != 1) return false
            val t = ContentValues().apply { put("entityType", "customer"); put("recordSyncId", syncId); put("uid", uid); put("deletedAt", now); put("modifiedAt", now); put("eventId", UUID.randomUUID().toString()) }
            sql.insertWithOnConflict("sync_tombstones", null, t, SQLiteDatabase.CONFLICT_REPLACE)
            val eventId = t.getAsString("eventId")
            outbox.enqueue(sql, SyncEvent(eventId, uid, "customer", "DELETE", syncId, syncId, "{}", now, deviceId))
            sql.setTransactionSuccessful(); true
        } finally { sql.endTransaction() }
    }

    fun addDebtWithInvoice(customerId: Long, amount: Double, reason: String, date: String, discount: Double, time: String, dueDate: String, invoiceType: String, itemsJson: String, attachmentData: String = "", currencyCode: String = "UNSPECIFIED"): Boolean {
        val uid = uidProvider(); val sql = db.writableDatabase
        val normalizedInvoiceType = if (invoiceType.trim().equals("cash", ignoreCase = true)) "cash" else "credit"
        val customer = sql.rawQuery("SELECT syncId,name,phone FROM customers WHERE id=? AND userId=?", arrayOf(customerId.toString(), uid)).use { c -> if (c.moveToFirst()) Triple(c.getString(0), c.getString(1), c.getString(2) ?: "") else null } ?: return false
        val (customerSyncId, customerName, customerPhone) = customer
        val debtSyncId = UUID.randomUUID().toString(); val invoiceSyncId = UUID.randomUUID().toString(); val aggregateId = UUID.randomUUID().toString(); val now = System.currentTimeMillis(); val sqlDb = db.writableDatabase
        sqlDb.beginTransaction()
        return try {
            val debt = ContentValues().apply {
                put("userId", uid); put("syncId", debtSyncId); put("customerId", customerId)
                put("customerSyncId", customerSyncId); put("invoiceSyncId", invoiceSyncId)
                put("amount", amount); put("reason", reason); put("date", date); put("discount", discount)
                put("time", time); put("dueDate", dueDate); put("invoiceType", normalizedInvoiceType); put("items", itemsJson); put("currencyCode", currencyCode)
                if (attachmentData.isNotBlank()) put("attachment", attachmentData)
                put("modifiedAt", now); put("modifiedByDevice", deviceId)
            }
            sqlDb.insertOrThrow("debts", null, debt)
            val number = db.getNextInvoiceNumber(uid)
            val invoice = ContentValues().apply { put("userId", uid); put("syncId", invoiceSyncId); put("customerId", customerId); put("customerSyncId", customerSyncId); put("customerName", customerName); put("customerPhone", customerPhone); put("amount", amount); put("date", date); put("invoiceYear", date.take(4).toIntOrNull()); put("status", if (normalizedInvoiceType == "cash") "مدفوعة" else "مستحق"); put("invoiceNumber", number); put("type", "debt"); put("reason", reason); put("discount", discount); put("time", time); put("dueDate", dueDate); put("invoiceType", normalizedInvoiceType); put("items", itemsJson); put("currencyCode", currencyCode); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
            sqlDb.insertOrThrow("invoices", null, invoice)
            val debtPayload = JSONObject().apply {
                put("customerSyncId", customerSyncId); put("invoiceSyncId", invoiceSyncId)
                put("amount", amount); put("reason", reason); put("date", date); put("discount", discount)
                put("time", time); put("dueDate", dueDate); put("invoiceType", normalizedInvoiceType); put("items", itemsJson); put("currencyCode", currencyCode)
                if (attachmentData.isNotBlank()) put("attachment", attachmentData)
            }
            val invoicePayload = JSONObject().apply { put("customerSyncId", customerSyncId); put("customerName", customerName); put("customerPhone", customerPhone); put("amount", amount); put("date", date); put("invoiceYear", date.take(4).toIntOrNull()); put("status", if (normalizedInvoiceType == "cash") "مدفوعة" else "مستحق"); put("invoiceNumber", number); put("type", "debt"); put("reason", reason); put("discount", discount); put("time", time); put("dueDate", dueDate); put("invoiceType", normalizedInvoiceType); put("items", itemsJson); put("currencyCode", currencyCode) }
            outbox.enqueue(sqlDb, SyncEvent(UUID.randomUUID().toString(), uid, "debt", "CREATE", debtSyncId, aggregateId, debtPayload.toString(), now, deviceId))
            outbox.enqueue(sqlDb, SyncEvent(UUID.randomUUID().toString(), uid, "invoice", "CREATE", invoiceSyncId, aggregateId, invoicePayload.toString(), now, deviceId))
            if (normalizedInvoiceType == "cash" && amount - discount > 0) {
                val paymentSyncId = UUID.randomUUID().toString(); val net = amount - discount
                val payment = ContentValues().apply { put("userId", uid); put("syncId", paymentSyncId); put("customerId", customerId); put("customerSyncId", customerSyncId); put("invoiceSyncId", invoiceSyncId); put("amount", net); put("reason", "سداد فوري (نقدية) - $reason"); put("date", date); put("time", time); put("currencyCode", currencyCode); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
                val paymentId = sqlDb.insertOrThrow("payments", null, payment)
                insertFinanceIncome(sqlDb, uid, customerId, customerSyncId, paymentId, paymentSyncId, invoiceSyncId, net, "سداد فوري (نقدية) - $reason", date, time, now, currencyCode)
                val paymentPayload = JSONObject().apply { put("customerSyncId", customerSyncId); put("invoiceSyncId", invoiceSyncId); put("amount", net); put("reason", "سداد فوري (نقدية) - $reason"); put("date", date); put("time", time); put("currencyCode", currencyCode) }
                outbox.enqueue(sqlDb, SyncEvent(UUID.randomUUID().toString(), uid, "payment", "CREATE", paymentSyncId, aggregateId, paymentPayload.toString(), now, deviceId))
            }
            sqlDb.setTransactionSuccessful(); true
        } finally { sqlDb.endTransaction() }
    }

    /** Restore-only mutation: insert the debt and emit its CREATE event. */
    fun restoreDebt(customerId: Long, amount: Double, reason: String, date: String, discount: Double, time: String, dueDate: String, invoiceType: String, currencyCode: String = "UNSPECIFIED"): Boolean {
        val uid = uidProvider()
        val normalizedInvoiceType = if (invoiceType.trim().equals("cash", ignoreCase = true)) "cash" else "credit"
        val sql = db.writableDatabase
        val customerSyncId = sql.rawQuery(
            "SELECT syncId FROM customers WHERE id=? AND userId=? AND deletedAt IS NULL LIMIT 1",
            arrayOf(customerId.toString(), uid)
        ).use { c -> if (c.moveToFirst()) c.getString(0) ?: "" else null } ?: return false
        val debtSyncId = UUID.randomUUID().toString()
        val now = System.currentTimeMillis()
        val payload = JSONObject().apply {
            put("customerSyncId", customerSyncId); put("amount", amount); put("reason", reason); put("date", date)
            put("discount", discount); put("time", time); put("dueDate", dueDate); put("invoiceType", normalizedInvoiceType); put("items", "[]"); put("currencyCode", currencyCode)
        }
        sql.beginTransaction()
        return try {
            val values = ContentValues().apply {
                put("userId", uid); put("syncId", debtSyncId); put("customerId", customerId); put("customerSyncId", customerSyncId)
                put("amount", amount); put("reason", reason); put("date", date); put("discount", discount); put("time", time)
                put("dueDate", dueDate); put("invoiceType", normalizedInvoiceType); put("items", "[]"); put("currencyCode", currencyCode)
                put("modifiedAt", now); put("modifiedByDevice", deviceId)
            }
            sql.insertOrThrow("debts", null, values)
            outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "debt", "CREATE", debtSyncId, debtSyncId, payload.toString(), now, deviceId))
            sql.setTransactionSuccessful()
            true
        } finally { sql.endTransaction() }
    }

    /** Restore-only mutation: restore the original invoice and emit an event. */
    fun restoreInvoice(customerId: Long, customerName: String, customerPhone: String, amount: Double, date: String, status: String, invoiceNumber: Int, type: String, reason: String, signature: String?, currencyCode: String = "UNSPECIFIED"): Boolean {
        val uid = uidProvider(); val sql = db.writableDatabase; val now = System.currentTimeMillis()
        val customerSyncId = sql.rawQuery(
            "SELECT syncId FROM customers WHERE id=? AND userId=? AND deletedAt IS NULL LIMIT 1",
            arrayOf(customerId.toString(), uid)
        ).use { c -> if (c.moveToFirst()) c.getString(0) ?: "" else null } ?: return false
        sql.beginTransaction()
        return try {
            val linked = if (type == "payment") {
                sql.rawQuery(
                    "SELECT id,syncId FROM invoices WHERE userId=? AND customerId=? AND amount=? AND date=? AND type=? AND reason=? AND currencyCode=? AND deletedAt IS NULL ORDER BY id DESC LIMIT 1",
                    arrayOf(uid, customerId.toString(), amount.toString(), date, type, reason, currencyCode)
                ).use { c -> if (c.moveToFirst()) Pair(c.getLong(0), c.getString(1) ?: "") else null }
            } else {
                sql.rawQuery(
                    "SELECT id,syncId FROM invoices WHERE userId=? AND customerId=? AND invoiceNumber=? AND amount=? AND date=? AND type=? AND currencyCode=? AND deletedAt IS NULL ORDER BY id DESC LIMIT 1",
                    arrayOf(uid, customerId.toString(), invoiceNumber.toString(), amount.toString(), date, type, currencyCode)
                ).use { c -> if (c.moveToFirst()) Pair(c.getLong(0), c.getString(1) ?: "") else null }
            }
            val invoiceSyncId = linked?.second?.ifBlank { UUID.randomUUID().toString() } ?: UUID.randomUUID().toString()
            val values = ContentValues().apply {
                put("userId", uid); put("syncId", invoiceSyncId); put("customerId", customerId); put("customerSyncId", customerSyncId)
                put("customerName", customerName); put("customerPhone", customerPhone); put("amount", amount); put("date", date)
                put("status", status); put("invoiceNumber", invoiceNumber); put("type", type); put("reason", reason); put("currencyCode", currencyCode)
                put("modifiedAt", now); put("modifiedByDevice", deviceId)
                if (signature.isNullOrBlank()) putNull("custSignature") else put("custSignature", signature)
            }
            if (linked != null) sql.update("invoices", values, "id=? AND userId=?", arrayOf(linked.first.toString(), uid))
            else sql.insertOrThrow("invoices", null, values)

            val table = if (type == "payment") "payments" else "debts"
            val linkedOperation = sql.rawQuery(
                "SELECT id,syncId FROM $table WHERE userId=? AND customerId=? AND amount=? AND date=? AND reason=? AND currencyCode=? AND deletedAt IS NULL AND (invoiceSyncId IS NULL OR invoiceSyncId='') ORDER BY id DESC LIMIT 1",
                arrayOf(uid, customerId.toString(), amount.toString(), date, reason, currencyCode)
            ).use { c -> if (c.moveToFirst()) Pair(c.getLong(0), c.getString(1) ?: "") else null }
            if (linkedOperation != null) {
                val linkValues = ContentValues().apply { put("invoiceSyncId", invoiceSyncId); put("customerSyncId", customerSyncId); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
                sql.update(table, linkValues, "id=? AND userId=?", arrayOf(linkedOperation.first.toString(), uid))
                if (table == "debts") {
                    val linkPayload = JSONObject().apply { put("customerSyncId", customerSyncId); put("invoiceSyncId", invoiceSyncId) }
                    outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "debt", "UPDATE", linkedOperation.second, linkedOperation.second, linkPayload.toString(), now, deviceId))
                }
            }
            val invoicePayload = JSONObject().apply {
                put("customerSyncId", customerSyncId); put("customerName", customerName); put("customerPhone", customerPhone)
                put("amount", amount); put("date", date); put("invoiceYear", date.take(4).toIntOrNull()); put("status", status)
                put("invoiceNumber", invoiceNumber); put("type", type); put("reason", reason); put("currencyCode", currencyCode)
                if (!signature.isNullOrBlank()) put("custSignature", signature)
            }
            outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "invoice", if (linked == null) "CREATE" else "UPDATE", invoiceSyncId, invoiceSyncId, invoicePayload.toString(), now, deviceId))
            sql.execSQL("UPDATE invoice_counter SET lastNumber = MAX(lastNumber, ?) WHERE userId=?", arrayOf<Any>(invoiceNumber, uid))
            sql.setTransactionSuccessful()
            true
        } finally { sql.endTransaction() }
    }

    fun addPaymentWithInvoice(customerId: Long, amount: Double, reason: String, date: String, time: String, currencyCode: String = "UNSPECIFIED"): Boolean {
        val uid = uidProvider(); val sql = db.writableDatabase
        val customer = sql.rawQuery("SELECT syncId,name,phone FROM customers WHERE id=? AND userId=?", arrayOf(customerId.toString(), uid)).use { c -> if (c.moveToFirst()) Triple(c.getString(0), c.getString(1), c.getString(2) ?: "") else null } ?: return false
        val (customerSyncId, customerName, customerPhone) = customer
        val paymentSyncId = UUID.randomUUID().toString(); val invoiceSyncId = UUID.randomUUID().toString(); val aggregateId = UUID.randomUUID().toString(); val now = System.currentTimeMillis()
        sql.beginTransaction()
        return try {
            val payment = ContentValues().apply { put("userId", uid); put("syncId", paymentSyncId); put("customerId", customerId); put("customerSyncId", customerSyncId); put("invoiceSyncId", invoiceSyncId); put("amount", amount); put("reason", reason); put("date", date); put("time", time); put("currencyCode", currencyCode); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
            val paymentId = sql.insertOrThrow("payments", null, payment)
            insertFinanceIncome(sql, uid, customerId, customerSyncId, paymentId, paymentSyncId, invoiceSyncId, amount, reason, date, time, now, currencyCode)
            val invoiceNumber = db.getNextInvoiceNumber(uid)
            val invoice = ContentValues().apply { put("userId", uid); put("syncId", invoiceSyncId); put("customerId", customerId); put("customerSyncId", customerSyncId); put("customerName", customerName); put("customerPhone", customerPhone); put("amount", amount); put("date", date); put("invoiceYear", date.take(4).toIntOrNull()); put("status", "مدفوعة"); put("invoiceNumber", invoiceNumber); put("type", "payment"); put("reason", reason); put("time", time); put("invoiceType", "credit"); put("currencyCode", currencyCode); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
            sql.insertOrThrow("invoices", null, invoice)
            val p = JSONObject().apply { put("customerSyncId", customerSyncId); put("invoiceSyncId", invoiceSyncId); put("amount", amount); put("reason", reason); put("date", date); put("time", time); put("currencyCode", currencyCode) }
            val i = JSONObject().apply { put("customerSyncId", customerSyncId); put("customerName", customerName); put("customerPhone", customerPhone); put("amount", amount); put("date", date); put("invoiceYear", date.take(4).toIntOrNull()); put("status", "مدفوعة"); put("invoiceNumber", invoiceNumber); put("type", "payment"); put("reason", reason); put("time", time); put("invoiceType", "credit"); put("currencyCode", currencyCode) }
            outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "payment", "CREATE", paymentSyncId, aggregateId, p.toString(), now, deviceId))
            outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "invoice", "CREATE", invoiceSyncId, aggregateId, i.toString(), now, deviceId))
            sql.setTransactionSuccessful(); true
        } finally { sql.endTransaction() }
    }

    private fun insertFinanceIncome(sql: SQLiteDatabase, uid: String, customerId: Long, customerSyncId: String, paymentId: Long, paymentSyncId: String, invoiceSyncId: String, amount: Double, description: String, date: String, time: String, now: Long, currencyCode: String = "UNSPECIFIED") {
        val financeSyncId = UUID.randomUUID().toString()
        var debtId: Long? = null
        var debtSyncId: String? = null
        sql.rawQuery("SELECT d.id,d.syncId FROM debts d WHERE d.userId=? AND d.customerId=? AND d.deletedAt IS NULL AND (d.invoiceSyncId=? OR ?='') ORDER BY d.id ASC LIMIT 1", arrayOf(uid, customerId.toString(), invoiceSyncId, invoiceSyncId)).use { c ->
            if (c.moveToFirst()) {
                debtId = c.getLong(0); debtSyncId = c.getString(1)
            }
        }
        val values = ContentValues().apply {
            put("userId", uid); put("syncId", financeSyncId); put("customerId", customerId); put("customerSyncId", customerSyncId)
            if (debtId != null) put("debtId", debtId); if (!debtSyncId.isNullOrBlank()) put("debtSyncId", debtSyncId)
            put("paymentId", paymentId); put("paymentSyncId", paymentSyncId); put("transactionId", paymentSyncId)
            put("amount", amount); put("currencyCode", currencyCode); put("category", "Debt Payment"); put("description", description); put("date", date); put("time", time)
            put("createdAt", now); put("modifiedAt", now); put("modifiedByDevice", deviceId)
        }
        sql.insertOrThrow("finance_income", null, values)
        val payload = JSONObject().apply {
            put("customerSyncId", customerSyncId); if (!debtSyncId.isNullOrBlank()) put("debtSyncId", debtSyncId)
            put("paymentSyncId", paymentSyncId); put("transactionId", paymentSyncId); put("amount", amount)
            put("category", "Debt Payment"); put("description", description); put("date", date); put("time", time)
        }
        outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "finance_income", "CREATE", financeSyncId, paymentSyncId, payload.toString(), now, deviceId))
    }

    /** Repairs legacy/local payment rows created before Finance linking was enabled. Idempotent by paymentSyncId. */
    fun reconcilePaymentFinanceLinks() {
        val uid = uidProvider(); val sql = db.writableDatabase; val now = System.currentTimeMillis()
        sql.beginTransaction()
        try {
            sql.rawQuery("SELECT p.id,p.syncId,p.customerId,p.customerSyncId,p.amount,p.reason,p.date,p.time FROM payments p LEFT JOIN finance_income f ON f.userId=p.userId AND (f.paymentSyncId=p.syncId OR f.transactionId=p.syncId) WHERE p.userId=? AND p.deletedAt IS NULL AND p.syncId IS NOT NULL AND p.syncId!='' AND f.id IS NULL", arrayOf(uid)).use { c ->
                while (c.moveToNext()) {
                    val paymentId = c.getLong(0); val paymentSyncId = c.getString(1); val customerId = c.getLong(2); val customerSyncId = c.getString(3) ?: ""
                    val amount = c.getDouble(4); val reason = c.getString(5) ?: "سداد دين"; val date = c.getString(6) ?: ""; val time = c.getString(7) ?: ""
                    val financeSyncId = UUID.randomUUID().toString(); var debtId: Long? = null; var debtSyncId: String? = null
                    val invoiceSyncId = sql.rawQuery("SELECT invoiceSyncId FROM payments WHERE userId=? AND syncId=? LIMIT 1", arrayOf(uid, paymentSyncId)).use { p -> if (p.moveToFirst()) p.getString(0) ?: "" else "" }
                    sql.rawQuery("SELECT id,syncId FROM debts WHERE userId=? AND customerId=? AND invoiceSyncId=? AND deletedAt IS NULL LIMIT 1", arrayOf(uid, customerId.toString(), invoiceSyncId)).use { d -> if (d.moveToFirst()) { debtId=d.getLong(0); debtSyncId=d.getString(1) } }
                    val v = ContentValues().apply { put("userId",uid); put("syncId",financeSyncId); put("type","income"); put("customerId",customerId); put("customerSyncId",customerSyncId); put("paymentId",paymentId); put("paymentSyncId",paymentSyncId); put("transactionId",paymentSyncId); if(debtId!=null)put("debtId",debtId); if(!debtSyncId.isNullOrBlank())put("debtSyncId",debtSyncId); put("amount",amount); put("category","Debt Payment"); put("description",reason); put("date",date); put("time",time); put("createdAt",now); put("modifiedAt",now); put("modifiedByDevice",deviceId) }
                    sql.insertOrThrow("finance_income",null,v)
                    val payload=JSONObject().apply{put("type","income");put("customerSyncId",customerSyncId);put("paymentSyncId",paymentSyncId);put("transactionId",paymentSyncId);put("amount",amount);put("category","Debt Payment");put("description",reason);put("date",date);put("time",time);if(!debtSyncId.isNullOrBlank())put("debtSyncId",debtSyncId)}
                    outbox.enqueue(sql,SyncEvent(UUID.randomUUID().toString(),uid,"finance_income","CREATE",financeSyncId,paymentSyncId,payload.toString(),now,deviceId))
                }
            }
            sql.setTransactionSuccessful()
        } finally { sql.endTransaction() }
    }

    private fun updateFinanceIncome(sql: SQLiteDatabase, uid: String, paymentSyncId: String, amount: Double, description: String, date: String, time: String, now: Long, currencyCode: String = "UNSPECIFIED") {
        val financeSyncId = sql.rawQuery("SELECT syncId FROM finance_income WHERE userId=? AND paymentSyncId=? AND deletedAt IS NULL LIMIT 1", arrayOf(uid, paymentSyncId)).use { if (it.moveToFirst()) it.getString(0) else null } ?: return
        val values = ContentValues().apply { put("amount", amount); put("currencyCode", currencyCode); put("description", description); put("date", date); put("time", time); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
        sql.update("finance_income", values, "userId=? AND syncId=? AND deletedAt IS NULL", arrayOf(uid, financeSyncId))
        val payload = JSONObject().apply { put("amount", amount); put("currencyCode", currencyCode); put("description", description); put("date", date); put("time", time); put("transactionId", paymentSyncId) }
        outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "finance_income", "UPDATE", financeSyncId, paymentSyncId, payload.toString(), now, deviceId))
    }

    private fun deleteFinanceIncome(sql: SQLiteDatabase, uid: String, paymentSyncId: String, now: Long) {
        val financeSyncId = sql.rawQuery("SELECT syncId FROM finance_income WHERE userId=? AND paymentSyncId=? AND deletedAt IS NULL LIMIT 1", arrayOf(uid, paymentSyncId)).use { if (it.moveToFirst()) it.getString(0) else null } ?: return
        val values = ContentValues().apply { put("deletedAt", now); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
        sql.update("finance_income", values, "userId=? AND syncId=? AND deletedAt IS NULL", arrayOf(uid, financeSyncId))
        val eventId = UUID.randomUUID().toString()
        val tombstone = ContentValues().apply { put("entityType", "finance_income"); put("recordSyncId", financeSyncId); put("uid", uid); put("deletedAt", now); put("modifiedAt", now); put("eventId", eventId) }
        sql.insertWithOnConflict("sync_tombstones", null, tombstone, SQLiteDatabase.CONFLICT_REPLACE)
        outbox.enqueue(sql, SyncEvent(eventId, uid, "finance_income", "DELETE", financeSyncId, paymentSyncId, "{}", now, deviceId))
    }

    private fun updateLinkedCashPaymentForDebt(sql: SQLiteDatabase, uid: String, invoiceSyncId: String, debtAmount: Double, discount: Double, reason: String, date: String, time: String, now: Long) {
        if (invoiceSyncId.isBlank()) return
        val paymentSyncId = sql.rawQuery("SELECT syncId FROM payments WHERE userId=? AND invoiceSyncId=? AND deletedAt IS NULL ORDER BY id DESC LIMIT 1", arrayOf(uid, invoiceSyncId)).use { c -> if (c.moveToFirst()) c.getString(0) else null } ?: return
        val net = (debtAmount - discount).coerceAtLeast(0.0)
        if (net <= 0.0) return
        val description = "سداد فوري (نقدية) - $reason".trim(' ', '-')
        val values = ContentValues().apply { put("amount", net); put("reason", description); put("date", date); put("time", time); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
        sql.update("payments", values, "userId=? AND syncId=? AND deletedAt IS NULL", arrayOf(uid, paymentSyncId))
        val payload = JSONObject().apply { put("amount", net); put("reason", description); put("date", date); put("time", time); put("customerSyncId", ""); put("invoiceSyncId", invoiceSyncId) }
        outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "payment", "UPDATE", paymentSyncId, invoiceSyncId, payload.toString(), now, deviceId))
        updateFinanceIncome(sql, uid, paymentSyncId, net, description, date, time, now)
    }

    private fun deleteLinkedCashPaymentForDebt(sql: SQLiteDatabase, uid: String, invoiceSyncId: String, now: Long) {
        if (invoiceSyncId.isBlank()) return
        val paymentSyncId = sql.rawQuery("SELECT syncId FROM payments WHERE userId=? AND invoiceSyncId=? AND deletedAt IS NULL ORDER BY id DESC LIMIT 1", arrayOf(uid, invoiceSyncId)).use { c -> if (c.moveToFirst()) c.getString(0) else null } ?: return
        val values = ContentValues().apply { put("deletedAt", now); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
        sql.update("payments", values, "userId=? AND syncId=? AND deletedAt IS NULL", arrayOf(uid, paymentSyncId))
        val eventId = UUID.randomUUID().toString()
        val tombstone = ContentValues().apply { put("entityType", "payment"); put("recordSyncId", paymentSyncId); put("uid", uid); put("deletedAt", now); put("modifiedAt", now); put("eventId", eventId) }
        sql.insertWithOnConflict("sync_tombstones", null, tombstone, SQLiteDatabase.CONFLICT_REPLACE)
        outbox.enqueue(sql, SyncEvent(eventId, uid, "payment", "DELETE", paymentSyncId, invoiceSyncId, "{}", now, deviceId))
        deleteFinanceIncome(sql, uid, paymentSyncId, now)
    }

    fun addFinanceEntry(type: String, amount: Double, category: String, description: String, date: String, time: String, notes: String, goal: String, currencyCode: String = "UNSPECIFIED"): Boolean {
        val uid = uidProvider(); val sql = db.writableDatabase; val syncId = UUID.randomUUID().toString(); val now = System.currentTimeMillis()
        val normalizedType = when (type.lowercase()) { "expense", "saving" -> type.lowercase(); else -> "income" }
        sql.beginTransaction()
        return try {
            val values = ContentValues().apply {
                put("userId", uid); put("syncId", syncId); put("type", normalizedType); put("amount", amount)
                put("currencyCode", currencyCode); put("category", category); put("description", description); put("notes", notes); put("goal", goal)
                put("date", date); put("time", time); put("createdAt", now); put("modifiedAt", now); put("modifiedByDevice", deviceId)
            }
            sql.insertOrThrow("finance_income", null, values)
            val payload = JSONObject().apply {
                put("type", normalizedType); put("amount", amount); put("currencyCode", currencyCode); put("category", category); put("description", description)
                put("notes", notes); put("goal", goal); put("date", date); put("time", time); put("currencyCode", currencyCode)
            }
            outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "finance_income", "CREATE", syncId, syncId, payload.toString(), now, deviceId))
            sql.setTransactionSuccessful(); true
        } finally { sql.endTransaction() }
    }

    fun updateFinanceEntry(id: Long, type: String, amount: Double, category: String, description: String, date: String, time: String, notes: String, goal: String, currencyCode: String = "UNSPECIFIED"): Boolean {
        val uid = uidProvider(); val sql = db.writableDatabase
        val link = sql.rawQuery("SELECT syncId,sourceType FROM finance_income WHERE id=? AND userId=? AND deletedAt IS NULL", arrayOf(id.toString(), uid)).use { if (it.moveToFirst()) Pair(it.getString(0), it.getString(1) ?: "") else null } ?: return false
        if (link.second == "trade_voucher") return false
        val syncId = link.first
        val now = System.currentTimeMillis(); val normalizedType = when (type.lowercase()) { "expense", "saving" -> type.lowercase(); else -> "income" }
        sql.beginTransaction()
        return try {
            val values = ContentValues().apply { put("type", normalizedType); put("amount", amount); put("currencyCode", currencyCode); put("category", category); put("description", description); put("date", date); put("time", time); put("notes", notes); put("goal", goal); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
            if (sql.update("finance_income", values, "id=? AND userId=? AND deletedAt IS NULL", arrayOf(id.toString(), uid)) != 1) return false
            val payload = JSONObject().apply { put("type", normalizedType); put("amount", amount); put("currencyCode", currencyCode); put("category", category); put("description", description); put("date", date); put("time", time); put("notes", notes); put("goal", goal) }
            outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "finance_income", "UPDATE", syncId, syncId, payload.toString(), now, deviceId))
            sql.setTransactionSuccessful(); true
        } finally { sql.endTransaction() }
    }

    fun deleteFinanceEntry(id: Long): Boolean {
        val uid = uidProvider(); val sql = db.writableDatabase
        val link = sql.rawQuery("SELECT syncId,sourceType FROM finance_income WHERE id=? AND userId=? AND deletedAt IS NULL", arrayOf(id.toString(), uid)).use { if (it.moveToFirst()) Pair(it.getString(0), it.getString(1) ?: "") else null } ?: return false
        if (link.second == "trade_voucher") return false
        val syncId = link.first
        val now = System.currentTimeMillis(); val eventId = UUID.randomUUID().toString()
        sql.beginTransaction()
        return try {
            val values = ContentValues().apply { put("deletedAt", now); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
            if (sql.update("finance_income", values, "id=? AND userId=? AND deletedAt IS NULL", arrayOf(id.toString(), uid)) != 1) return false
            val tombstone = ContentValues().apply { put("entityType", "finance_income"); put("recordSyncId", syncId); put("uid", uid); put("deletedAt", now); put("modifiedAt", now); put("eventId", eventId) }
            sql.insertWithOnConflict("sync_tombstones", null, tombstone, SQLiteDatabase.CONFLICT_REPLACE)
            outbox.enqueue(sql, SyncEvent(eventId, uid, "finance_income", "DELETE", syncId, syncId, "{}", now, deviceId))
            sql.setTransactionSuccessful(); true
        } finally { sql.endTransaction() }
    }

    fun deleteAllFinanceEntries(): Int {
        val uid = uidProvider(); val sql = db.writableDatabase; val now = System.currentTimeMillis()
        val rows = mutableListOf<String>()
        sql.rawQuery("SELECT syncId FROM finance_income WHERE userId=? AND deletedAt IS NULL AND COALESCE(sourceType,'')!='trade_voucher'", arrayOf(uid)).use { c -> while (c.moveToNext()) rows += c.getString(0) }
        if (rows.isEmpty()) return 0
        sql.beginTransaction()
        return try {
            var count = 0
            rows.forEach { syncId ->
                val eventId = UUID.randomUUID().toString()
                val values = ContentValues().apply { put("deletedAt", now); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
                if (sql.update("finance_income", values, "userId=? AND syncId=? AND deletedAt IS NULL", arrayOf(uid, syncId)) == 1) {
                    val tombstone = ContentValues().apply { put("entityType", "finance_income"); put("recordSyncId", syncId); put("uid", uid); put("deletedAt", now); put("modifiedAt", now); put("eventId", eventId) }
                    sql.insertWithOnConflict("sync_tombstones", null, tombstone, SQLiteDatabase.CONFLICT_REPLACE)
                    outbox.enqueue(sql, SyncEvent(eventId, uid, "finance_income", "DELETE", syncId, syncId, "{}", now, deviceId))
                    count++
                }
            }
            sql.setTransactionSuccessful(); count
        } finally { sql.endTransaction() }
    }

    fun updateDebt(id: Long, amount: Double, reason: String, date: String, discount: Double, time: String = ""): Boolean = updateTransaction("debt", id, amount, reason, date, discount, time)

    fun updatePayment(id: Long, amount: Double, reason: String, date: String, time: String = ""): Boolean = updateTransaction("payment", id, amount, reason, date, 0.0, time)

    private fun updateTransaction(entityType: String, id: Long, amount: Double, reason: String, date: String, discount: Double, time: String): Boolean {
        val uid = uidProvider(); val sql = db.writableDatabase
        val table = if (entityType == "debt") "debts" else "payments"
        val link = sql.rawQuery("SELECT syncId, invoiceSyncId FROM $table WHERE id=? AND userId=? AND deletedAt IS NULL", arrayOf(id.toString(), uid)).use { if (it.moveToFirst()) Pair(it.getString(0), it.getString(1).orEmpty()) else null } ?: return false
        val syncId = link.first
        val invoiceSyncId = link.second
        val now = System.currentTimeMillis()
        val payload = JSONObject().apply { put("amount", amount); put("reason", reason); put("date", date); put("time", time); if (entityType == "debt") { put("discount", discount); put("invoiceSyncId", invoiceSyncId) } }
        sql.beginTransaction()
        return try {
            val values = ContentValues().apply { put("amount", amount); put("reason", reason); put("date", date); put("time", time); if (entityType == "debt") put("discount", discount); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
            if (sql.update(table, values, "id=? AND userId=? AND deletedAt IS NULL", arrayOf(id.toString(), uid)) != 1) return false
            outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, entityType, "UPDATE", syncId, syncId, payload.toString(), now, deviceId))
            if (invoiceSyncId.isNotBlank()) {
                val invoiceValues = ContentValues().apply { put("amount", amount); put("reason", reason); put("date", date); put("time", time); if (entityType == "debt") put("discount", discount); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
                sql.update("invoices", invoiceValues, "syncId=? AND userId=? AND deletedAt IS NULL", arrayOf(invoiceSyncId, uid))
                val invoicePayload = JSONObject().apply { put("amount", amount); put("reason", reason); put("date", date); put("time", time); if (entityType == "debt") put("discount", discount); put("type", entityType) }
                outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "invoice", "UPDATE", invoiceSyncId, syncId, invoicePayload.toString(), now, deviceId))
            }
            if (entityType == "payment") {
                updateFinanceIncome(sql, uid, syncId, amount, reason, date, time, now)
            } else {
                updateLinkedCashPaymentForDebt(sql, uid, invoiceSyncId, amount, discount, reason, date, time, now)
            }
            sql.setTransactionSuccessful(); true
        } finally { sql.endTransaction() }
    }

    fun deleteDebt(id: Long): Boolean = deleteTransaction("debt", id)

    fun deletePayment(id: Long): Boolean = deleteTransaction("payment", id)

    private fun deleteTransaction(entityType: String, id: Long): Boolean {
        val uid = uidProvider(); val table = if (entityType == "debt") "debts" else "payments"; val sql = db.writableDatabase
        val link = sql.rawQuery("SELECT syncId, invoiceSyncId FROM $table WHERE id=? AND userId=? AND deletedAt IS NULL", arrayOf(id.toString(), uid)).use { if (it.moveToFirst()) Pair(it.getString(0), it.getString(1).orEmpty()) else null } ?: return false
        val syncId = link.first
        val invoiceSyncId = link.second
        val now = System.currentTimeMillis(); val eventId = UUID.randomUUID().toString()
        sql.beginTransaction()
        return try {
            val values = ContentValues().apply { put("deletedAt", now); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
            if (sql.update(table, values, "id=? AND userId=? AND deletedAt IS NULL", arrayOf(id.toString(), uid)) != 1) return false
            val tombstone = ContentValues().apply { put("entityType", entityType); put("recordSyncId", syncId); put("uid", uid); put("deletedAt", now); put("modifiedAt", now); put("eventId", eventId) }
            sql.insertWithOnConflict("sync_tombstones", null, tombstone, SQLiteDatabase.CONFLICT_REPLACE)
            outbox.enqueue(sql, SyncEvent(eventId, uid, entityType, "DELETE", syncId, syncId, "{}", now, deviceId))
            if (invoiceSyncId.isNotBlank()) {
                sql.update("invoices", values, "syncId=? AND userId=? AND deletedAt IS NULL", arrayOf(invoiceSyncId, uid))
                val invoiceEventId = UUID.randomUUID().toString()
                val invoiceTombstone = ContentValues().apply { put("entityType", "invoice"); put("recordSyncId", invoiceSyncId); put("uid", uid); put("deletedAt", now); put("modifiedAt", now); put("eventId", invoiceEventId) }
                sql.insertWithOnConflict("sync_tombstones", null, invoiceTombstone, SQLiteDatabase.CONFLICT_REPLACE)
                outbox.enqueue(sql, SyncEvent(invoiceEventId, uid, "invoice", "DELETE", invoiceSyncId, syncId, "{}", now, deviceId))
            }
            if (entityType == "payment") {
                deleteFinanceIncome(sql, uid, syncId, now)
            } else {
                deleteLinkedCashPaymentForDebt(sql, uid, invoiceSyncId, now)
            }
            sql.setTransactionSuccessful(); true
        } finally { sql.endTransaction() }
    }

    fun saveSettingsBlob(json: String): Boolean {
        val uid = uidProvider(); val sql = db.writableDatabase; val now = System.currentTimeMillis(); val syncId = sql.rawQuery("SELECT syncId FROM settings WHERE userId=? LIMIT 1", arrayOf(uid)).use { if (it.moveToFirst()) it.getString(0) else UUID.randomUUID().toString() }
        val protectedJson = preserveExistingShopNameIfNeeded(sql, uid, json)
        sql.beginTransaction()
        return try {
            val v = ContentValues().apply {
                put("userId", uid)
                put("syncId", syncId)
                put("settingsJson", protectedJson)
                // إبقاء العمود القديم متوافقاً مع JSON لمسارات القراءة القديمة.
                val settings = JSONObject(protectedJson)
                val activityName = settings.optString("shopName").ifBlank { settings.optString("storeName") }
                if (activityName.isNotBlank()) put("storeName", activityName)
                put("modifiedAt", now)
                put("modifiedByDevice", deviceId)
            }
            val changed = if (sql.update("settings", v, "userId=?", arrayOf(uid)) > 0) true else sql.insert("settings", null, v) != -1L
            if (!changed) return false
            outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "settings", "UPDATE", syncId, syncId, JSONObject().put("settingsJson", protectedJson).toString(), now, deviceId))
            sql.setTransactionSuccessful(); true
        } finally { sql.endTransaction() }
    }

    /**
     * Prevents an early page read under guest/empty settings from replacing a
     * previously configured activity name with the default "ديوني". A change
     * explicitly made in the settings UI carries shopNameUserConfigured=true
     * and is therefore always accepted.
     */
    private fun preserveExistingShopNameIfNeeded(sql: SQLiteDatabase, uid: String, incomingJson: String): String {
        return try {
            val incoming = JSONObject(incomingJson)
            val existingRaw = sql.rawQuery("SELECT settingsJson, storeName FROM settings WHERE userId=? LIMIT 1", arrayOf(uid)).use { c ->
                if (!c.moveToFirst()) null else {
                    val jsonIndex = c.getColumnIndex("settingsJson")
                    val storeIndex = c.getColumnIndex("storeName")
                    val blob = if (jsonIndex >= 0 && !c.isNull(jsonIndex)) c.getString(jsonIndex) else ""
                    val legacy = if (storeIndex >= 0 && !c.isNull(storeIndex)) c.getString(storeIndex) else ""
                    Pair(blob, legacy)
                }
            } ?: return incomingJson
            val existing = try { JSONObject(existingRaw.first) } catch (_: Throwable) { JSONObject() }
            val oldName = existing.optString("shopName").ifBlank { existing.optString("storeName") }.ifBlank { existingRaw.second }
            val incomingName = incoming.optString("shopName").ifBlank { incoming.optString("storeName") }
            val explicitChange = incoming.optBoolean("shopNameUserConfigured", false)
            val oldIsMeaningful = oldName.isNotBlank() && !oldName.equals("ديوني", true) && !oldName.equals("Debtix", true)
            val incomingIsDefault = incomingName.isBlank() || incomingName.equals("ديوني", true) || incomingName.equals("Debtix", true)
            if (oldIsMeaningful && incomingIsDefault && !explicitChange) {
                incoming.put("shopName", oldName)
                incoming.put("storeName", oldName)
                incoming.put("shopNameUserConfigured", true)
            }
            incoming.toString()
        } catch (_: Throwable) { incomingJson }
    }

    fun updateInvoiceSignature(invoiceId: Long, signature: String?): Boolean {
        val uid = uidProvider(); val sql = db.writableDatabase
        val syncId = sql.rawQuery(
            "SELECT syncId FROM invoices WHERE id=? AND userId=? AND deletedAt IS NULL LIMIT 1",
            arrayOf(invoiceId.toString(), uid)
        ).use { c -> if (c.moveToFirst()) c.getString(0) else null } ?: return false
        val now = System.currentTimeMillis()
        sql.beginTransaction()
        return try {
            val values = ContentValues().apply {
                if (signature.isNullOrBlank()) putNull("custSignature") else put("custSignature", signature)
                put("modifiedAt", now); put("modifiedByDevice", deviceId)
            }
            if (sql.update("invoices", values, "id=? AND userId=? AND deletedAt IS NULL", arrayOf(invoiceId.toString(), uid)) != 1) return false
            val payload = JSONObject().apply { put("custSignature", signature ?: "") }
            outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "invoice", "UPDATE", syncId, syncId, payload.toString(), now, deviceId))
            sql.setTransactionSuccessful(); true
        } finally { sql.endTransaction() }
    }

    fun addPaymentMethod(name: String, icon: String, logo: String, qr: String, scope: String, visible: Boolean, detailsJson: String): Boolean {
        val uid = uidProvider(); val syncId = UUID.randomUUID().toString(); val now = System.currentTimeMillis(); val sql = db.writableDatabase
        sql.beginTransaction()
        return try {
            val v = ContentValues().apply { put("userId", uid); put("syncId", syncId); put("name", name); put("icon", icon); put("logo", logo); put("qr", qr); put("scope", scope); put("visible", if (visible) 1 else 0); put("detailsJson", detailsJson); put("modifiedAt", now); put("modifiedByDevice", deviceId) }
            if (sql.insert("payment_methods", null, v) == -1L) return false
            val payload = JSONObject().apply { put("name", name); put("icon", icon); put("logo", logo); put("qr", qr); put("scope", scope); put("visible", visible); put("detailsJson", detailsJson) }
            outbox.enqueue(sql, SyncEvent(UUID.randomUUID().toString(), uid, "payment_method", "CREATE", syncId, syncId, payload.toString(), now, deviceId))
            sql.setTransactionSuccessful(); true
        } finally { sql.endTransaction() }
    }
}
