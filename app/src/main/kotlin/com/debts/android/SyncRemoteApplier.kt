package com.debts.android

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import org.json.JSONObject
import java.util.HashMap
import java.util.HashSet

/** Applies one per-record event atomically. Payload fields are allow-listed per entity. */
class SyncRemoteApplier(
    private val db: DatabaseHelper,
    private val outbox: SyncOutboxRepository,
    private val context: Context
) {
    /**
     * Applies one event through the same transaction-aware batch path.
     */
    fun apply(event: SyncEvent) {
        applyBatch(listOf(event))
    }

    /**
     * Applies a Firestore snapshot in one SQLite transaction. The initial
     * sign-in snapshot can contain many events; committing once avoids a
     * disk transaction and UI notification for every individual record.
     */
    fun applyBatch(events: List<SyncEvent>): Int {
        if (events.isEmpty()) return 0

        val sql = db.writableDatabase
        var changedCount = 0
        val freshRestore = isFreshRestore(sql, events.first().uid)
        val customerIds = HashMap<String, Long>()
        val batchEventIds = HashSet<String>()
        // Customer rows are prerequisites for business rows. Ordering them
        // first avoids repeated relation-repair work on a fresh device while
        // retaining the existing last-write-wins checks for every event.
        val orderedEvents = events.sortedWith(compareBy<SyncEvent>({ if (it.entityType == "customer") 0 else 1 }, { it.modifiedAt }, { it.eventId }))
        sql.beginTransaction()
        try {
            orderedEvents.forEach { event ->
                if (!batchEventIds.add(event.eventId)) return@forEach
                // An empty reinstall has no prior event or tombstone to check;
                // keep the original guards for existing installations.
                if (!freshRestore && hasReceived(sql, event.uid, event.eventId)) return@forEach

                // Test events verify transport only; they must never create business rows.
                if (event.entityType == "native_test") {
                    markReceived(sql, event.uid, event.eventId)
                    return@forEach
                }

                val tombstone = if (freshRestore) null else sql.rawQuery(
                    "SELECT modifiedAt FROM sync_tombstones WHERE uid=? AND entityType=? AND recordSyncId=?",
                    arrayOf(event.uid, event.entityType, event.recordSyncId)
                ).use { cursor -> if (cursor.moveToFirst()) cursor.getLong(0) else null }
                if (tombstone != null && tombstone >= event.modifiedAt) {
                    markReceived(sql, event.uid, event.eventId)
                    return@forEach
                }

                if (event.operation == "DELETE") {
                    applyDelete(sql, event)
                } else {
                    applyUpsert(sql, event, customerIds)
                }
                markReceived(sql, event.uid, event.eventId)
                changedCount += 1
            }
            sql.setTransactionSuccessful()
        } finally {
            sql.endTransaction()
        }
        return changedCount
    }

    /**
     * Compares the real initial cloud records with user-scoped local rows.
     * This is deliberately based on sync IDs and not on current_uid, a flag,
     * localStorage, or a timer, so partial local databases are detected too.
     */
    fun needsInitialRestore(events: List<SyncEvent>): Boolean {
        val sql = db.readableDatabase
        val activeEvents = events.filter { it.operation != "DELETE" }
        if (activeEvents.isEmpty()) return false
        val uid = activeEvents.first().uid

        // settings and payment_methods predate the per-record syncId schema.
        // Compare their expected cardinality from the cloud event set instead
        // of querying a column they do not have.
        val legacyKeyed = activeEvents.filter { it.entityType == "settings" || it.entityType == "payment_method" }
        val expectedSettings = if (legacyKeyed.any { it.entityType == "settings" }) 1 else 0
        val expectedMethods = legacyKeyed.filter { it.entityType == "payment_method" }.map { it.recordSyncId }.toSet().size
        if (expectedSettings > 0) {
            val settingsPresent = sql.rawQuery("SELECT 1 FROM settings WHERE userId=? LIMIT 1", arrayOf(uid)).use { it.moveToFirst() }
            if (!settingsPresent) return true
        }
        if (expectedMethods > 0) {
            val methodCount = sql.rawQuery("SELECT COUNT(*) FROM payment_methods WHERE userId=?", arrayOf(uid)).use {
                if (it.moveToFirst()) it.getInt(0) else 0
            }
            if (methodCount < expectedMethods) return true
        }

        // The previous implementation issued one SELECT per cloud event.
        // Build one local sync-id set per involved table instead. This keeps
        // the same deletedAt/userId semantics while changing N reads into a
        // small fixed number of reads for large first-time restores.
        val tableByType = linkedMapOf<String, String>()
        activeEvents
            .asSequence()
            .filter { it.entityType != "settings" && it.entityType != "payment_method" && it.entityType != "trade_record" }
            .forEach { event ->
                try {
                    if (!tableByType.containsKey(event.entityType)) {
                        tableByType[event.entityType] = tableFor(event.entityType)
                    }
                } catch (_: Exception) {}
            }
        val localSyncIdsByType = HashMap<String, Set<String>>(tableByType.size)
        tableByType.forEach { (entityType, table) ->
            val ids = HashSet<String>()
            sql.rawQuery(
                "SELECT syncId FROM $table WHERE userId=? AND deletedAt IS NULL",
                arrayOf(uid)
            ).use { cursor ->
                while (cursor.moveToNext()) {
                    if (!cursor.isNull(0)) ids.add(cursor.getString(0))
                }
            }
            localSyncIdsByType[entityType] = ids
        }

        val expectedTradeKeys = activeEvents.filter { it.entityType == "trade_record" }
            .map { it.recordSyncId }
            .toSet()
        if (expectedTradeKeys.isNotEmpty()) {
            val localTradeKeys = HashSet<String>()
            sql.rawQuery("SELECT entityType,recordId FROM trade_records WHERE userId=? AND deletedAt IS NULL", arrayOf(uid)).use { cursor ->
                while (cursor.moveToNext()) localTradeKeys.add("${cursor.getString(0)}:${cursor.getString(1)}")
            }
            if (expectedTradeKeys.any { !localTradeKeys.contains(it) }) return true
        }

        return activeEvents
            .asSequence()
            .filter { it.entityType != "settings" && it.entityType != "payment_method" && it.entityType != "trade_record" }
            .any { event ->
                val localIds = localSyncIdsByType[event.entityType] ?: return@any false
                !localIds.contains(event.recordSyncId)
            }
    }

    private fun isFreshRestore(sql: SQLiteDatabase, uid: String): Boolean {
        return sql.rawQuery(
            """
            SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM sync_received_events WHERE uid=? LIMIT 1)
              AND NOT EXISTS (SELECT 1 FROM sync_tombstones WHERE uid=? LIMIT 1)
              AND NOT EXISTS (SELECT 1 FROM customers WHERE userId=? LIMIT 1)
              AND NOT EXISTS (SELECT 1 FROM debts WHERE userId=? LIMIT 1)
              AND NOT EXISTS (SELECT 1 FROM payments WHERE userId=? LIMIT 1)
              AND NOT EXISTS (SELECT 1 FROM invoices WHERE userId=? LIMIT 1)
              AND NOT EXISTS (SELECT 1 FROM finance_income WHERE userId=? LIMIT 1)
              AND NOT EXISTS (SELECT 1 FROM trade_records WHERE userId=? LIMIT 1)
              AND NOT EXISTS (SELECT 1 FROM settings WHERE userId=? LIMIT 1)
            LIMIT 1
            """.trimIndent(),
            arrayOf(uid, uid, uid, uid, uid, uid, uid, uid, uid)
        ).use { it.moveToFirst() }
    }

    private fun hasReceived(sql: SQLiteDatabase, uid: String, eventId: String): Boolean =
        sql.rawQuery(
            "SELECT 1 FROM sync_received_events WHERE uid=? AND eventId=? LIMIT 1",
            arrayOf(uid, eventId)
        ).use { it.moveToFirst() }

    private fun markReceived(sql: SQLiteDatabase, uid: String, eventId: String) {
        val values = ContentValues().apply {
            put("uid", uid)
            put("eventId", eventId)
            put("receivedAt", System.currentTimeMillis())
        }
        sql.insertWithOnConflict(
            "sync_received_events",
            null,
            values,
            SQLiteDatabase.CONFLICT_IGNORE
        )
    }

    private fun applyDelete(sql: SQLiteDatabase, event: SyncEvent) {
        if (event.entityType == "trade_record") { applyTradeDelete(sql, event); return }
        val table = tableFor(event.entityType)
        val localModifiedAt = sql.rawQuery(
            "SELECT modifiedAt FROM $table WHERE userId=? AND syncId=? LIMIT 1",
            arrayOf(event.uid, event.recordSyncId)
        ).use { c -> if (c.moveToFirst() && !c.isNull(0)) c.getLong(0) else null }
        // Never let an older remote delete erase a newer local edit.
        if (localModifiedAt != null && localModifiedAt > event.modifiedAt) return
        val values = ContentValues().apply { put("deletedAt", event.modifiedAt); put("modifiedAt", event.modifiedAt); put("modifiedByDevice", event.originDeviceId) }
        sql.update(table, values, "userId=? AND syncId=? AND (modifiedAt IS NULL OR modifiedAt<=?)", arrayOf(event.uid, event.recordSyncId, event.modifiedAt.toString()))
        val t = ContentValues().apply {
            put("entityType", event.entityType); put("recordSyncId", event.recordSyncId); put("uid", event.uid)
            put("deletedAt", event.modifiedAt); put("modifiedAt", event.modifiedAt); put("eventId", event.eventId)
        }
        sql.insertWithOnConflict("sync_tombstones", null, t, SQLiteDatabase.CONFLICT_REPLACE)
        if (event.entityType == "payment") {
            val fv=ContentValues().apply{put("deletedAt",event.modifiedAt);put("modifiedAt",event.modifiedAt);put("modifiedByDevice",event.originDeviceId)}
            sql.update("finance_income",fv,"userId=? AND paymentSyncId=? AND deletedAt IS NULL",arrayOf(event.uid,event.recordSyncId))
        }
    }

    private fun applyUpsert(sql: SQLiteDatabase, event: SyncEvent, customerIds: MutableMap<String, Long>) {
        if (event.entityType == "trade_record") { applyTradeUpsert(sql, event); return }
        if (event.entityType == "customer" && event.fieldMetaJson.isNotBlank() && event.fieldMetaJson != "{}") {
            applyCustomerFieldMerge(sql, event)
            return
        }
        val table = tableFor(event.entityType)
        val payload = JSONObject(event.payloadJson)
        val targetSyncId = if (event.entityType == "finance_income") {
            val paymentSyncId = payload.optString("paymentSyncId", payload.optString("transactionId", ""))
            if (paymentSyncId.isNotBlank()) {
                sql.rawQuery("SELECT syncId FROM finance_income WHERE userId=? AND (paymentSyncId=? OR transactionId=?) LIMIT 1", arrayOf(event.uid, paymentSyncId, paymentSyncId)).use { c -> if (c.moveToFirst()) c.getString(0) else event.recordSyncId }
            } else event.recordSyncId
        } else event.recordSyncId
        val values = ContentValues().apply {
            put("userId", event.uid)
            put("syncId", targetSyncId)
            put("modifiedAt", event.modifiedAt)
            put("modifiedByDevice", event.originDeviceId)
            putNull("deletedAt")
            allowedColumns(event.entityType).forEach { column ->
                if (payload.has(column) && !payload.isNull(column)) {
                    if (event.entityType == "settings" && column == "settingsJson") {
                        putJson(this, column, preserveShopNameInRemoteJson(sql, event.uid, payload.getString(column)))
                    } else {
                        putJson(this, column, payload.get(column))
                    }
                }
            }
        }

        // Business tables use the device-local integer customerId for reads,
        // while events carry the stable cross-device customerSyncId. Resolve
        // it whenever the customer already arrived on this device.
        if (event.entityType in setOf("debt", "payment", "invoice", "finance_income")) {
            val customerSyncId = payload.optString("customerSyncId", "")
            if (customerSyncId.isNotBlank()) {
                val cachedId = customerIds["${event.uid}:$customerSyncId"]
                if (cachedId != null) {
                    values.put("customerId", cachedId)
                } else {
                    sql.rawQuery(
                        "SELECT id FROM customers WHERE userId=? AND syncId=? LIMIT 1",
                        arrayOf(event.uid, customerSyncId)
                    ).use { c ->
                        if (c.moveToFirst()) {
                            val localId = c.getLong(0)
                            customerIds["${event.uid}:$customerSyncId"] = localId
                            values.put("customerId", localId)
                        }
                    }
                }
            }
        }

        // Last-write-wins by server event timestamp, but never overwrite a newer local row.
        val updated = sql.update(table, values, "userId=? AND syncId=? AND (modifiedAt IS NULL OR modifiedAt<=?)", arrayOf(event.uid, targetSyncId, event.modifiedAt.toString()))
        if (updated == 0) {
            val exists = sql.rawQuery("SELECT 1 FROM $table WHERE userId=? AND syncId=? LIMIT 1", arrayOf(event.uid, targetSyncId)).use { it.moveToFirst() }
            if (!exists) sql.insertOrThrow(table, null, values)
        }
            if (event.entityType == "customer") repairCustomerRelations(sql, event.uid, event.recordSyncId)
            if (event.entityType == "payment") {
            ensurePaymentFinanceLink(sql, event)
            val p = JSONObject(event.payloadJson)
            val fv=ContentValues().apply{put("amount",p.optDouble("amount",0.0));put("description",p.optString("reason","سداد دين"));put("date",p.optString("date",""));put("time",p.optString("time",""));if(p.has("currencyCode")&&!p.isNull("currencyCode"))put("currencyCode",p.optString("currencyCode"));put("modifiedAt",event.modifiedAt);put("modifiedByDevice",event.originDeviceId)}
            sql.update("finance_income",fv,"userId=? AND paymentSyncId=? AND deletedAt IS NULL",arrayOf(event.uid,event.recordSyncId))
        }

    }

    private fun applyTradeUpsert(sql: SQLiteDatabase, event: SyncEvent) {
        val p = JSONObject(event.payloadJson); val entity = p.optString("tradeEntityType"); val recordId = p.optString("recordId")
        if (entity.isBlank() || recordId.isBlank()) return
        val data = p.optJSONObject("data") ?: JSONObject()
        val values = ContentValues().apply { put("userId", event.uid); put("entityType", entity); put("recordId", recordId); put("payload", data.toString()); put("createdAt", event.modifiedAt); put("modifiedAt", event.modifiedAt); putNull("deletedAt") }
        val updated = sql.update("trade_records", values, "userId=? AND entityType=? AND recordId=? AND (modifiedAt IS NULL OR modifiedAt<=?)", arrayOf(event.uid, entity, recordId, event.modifiedAt.toString()))
        if (updated == 0) {
            val exists = sql.rawQuery("SELECT 1 FROM trade_records WHERE userId=? AND entityType=? AND recordId=?", arrayOf(event.uid, entity, recordId)).use { it.moveToFirst() }
            if (!exists) sql.insertOrThrow("trade_records", null, values)
        }
    }

    private fun applyTradeDelete(sql: SQLiteDatabase, event: SyncEvent) {
        val p = JSONObject(event.payloadJson); val entity = p.optString("tradeEntityType"); val recordId = p.optString("recordId")
        if (entity.isBlank() || recordId.isBlank()) return
        val values = ContentValues().apply { put("deletedAt", event.modifiedAt); put("modifiedAt", event.modifiedAt) }
        sql.update("trade_records", values, "userId=? AND entityType=? AND recordId=? AND (modifiedAt IS NULL OR modifiedAt<=?)", arrayOf(event.uid, entity, recordId, event.modifiedAt.toString()))
        val tombstone = ContentValues().apply { put("entityType", event.entityType); put("recordSyncId", event.recordSyncId); put("uid", event.uid); put("deletedAt", event.modifiedAt); put("modifiedAt", event.modifiedAt); put("eventId", event.eventId) }
        sql.insertWithOnConflict("sync_tombstones", null, tombstone, SQLiteDatabase.CONFLICT_REPLACE)
    }

    private fun applyCustomerFieldMerge(sql: SQLiteDatabase, event: SyncEvent) {
        val payload = JSONObject(event.payloadJson)
        val fieldMeta = JSONObject(event.fieldMetaJson)
        val allowed = allowedColumns("customer")
        val values = ContentValues().apply {
            put("userId", event.uid)
            put("syncId", event.recordSyncId)
            put("deletedAt", null as Long?)
        }
        val appliedFields = mutableListOf<Pair<String, Long>>()
        allowed.forEach { field ->
            if (!payload.has(field) || payload.isNull(field)) return@forEach
            val incomingAt = fieldMeta.optLong(field, event.modifiedAt)
            val localAt = sql.rawQuery(
                "SELECT modifiedAt FROM sync_field_meta WHERE uid=? AND entityType=? AND recordSyncId=? AND fieldName=? LIMIT 1",
                arrayOf(event.uid, "customer", event.recordSyncId, field)
            ).use { c -> if (c.moveToFirst()) c.getLong(0) else null }
            if (localAt == null || incomingAt >= localAt) {
                putJson(values, field, payload.get(field))
                appliedFields += field to incomingAt
            }
        }
        if (appliedFields.isEmpty()) return
        val currentModified = sql.rawQuery(
            "SELECT modifiedAt FROM customers WHERE userId=? AND syncId=? LIMIT 1",
            arrayOf(event.uid, event.recordSyncId)
        ).use { c -> if (c.moveToFirst() && !c.isNull(0)) c.getLong(0) else 0L }
        values.put("modifiedAt", maxOf(currentModified, event.modifiedAt))
        values.put("modifiedByDevice", event.originDeviceId)
        val updated = sql.update("customers", values, "userId=? AND syncId=?", arrayOf(event.uid, event.recordSyncId))
        if (updated == 0) {
            if (!values.containsKey("name")) values.put("name", payload.optString("name", ""))
            if (!values.containsKey("phone")) values.put("phone", payload.optString("phone", ""))
            if (!values.containsKey("address")) values.put("address", payload.optString("address", ""))
            if (!values.containsKey("notes")) values.put("notes", payload.optString("notes", ""))
            sql.insertOrThrow("customers", null, values)
        }
        appliedFields.forEach { (field, modifiedAt) ->
            val meta = ContentValues().apply {
                put("uid", event.uid); put("entityType", "customer"); put("recordSyncId", event.recordSyncId)
                put("fieldName", field); put("modifiedAt", modifiedAt); put("originDeviceId", event.originDeviceId)
            }
            sql.insertWithOnConflict("sync_field_meta", null, meta, SQLiteDatabase.CONFLICT_REPLACE)
        }
    }

    /** Repairs rows that arrived before their customer event. */
    private fun ensurePaymentFinanceLink(sql: SQLiteDatabase, event: SyncEvent) {
        data class PaymentRow(val id: Long, val customerId: Long, val customerSyncId: String, val invoiceSyncId: String, val amount: Double, val reason: String, val date: String, val time: String, val currencyCode: String)
        val payment = sql.rawQuery("SELECT id,customerId,customerSyncId,invoiceSyncId,amount,reason,date,time,currencyCode FROM payments WHERE userId=? AND syncId=? AND deletedAt IS NULL LIMIT 1", arrayOf(event.uid, event.recordSyncId)).use { c ->
            if (!c.moveToFirst()) null else PaymentRow(c.getLong(0), c.getLong(1), c.getString(2) ?: "", c.getString(3) ?: "", c.getDouble(4), c.getString(5) ?: "سداد دين", c.getString(6) ?: "", c.getString(7) ?: "", c.getString(8) ?: "")
        } ?: return
        // A soft-deleted linked row is deliberate; do not resurrect it when a payment event arrives later.
        val exists = sql.rawQuery("SELECT 1 FROM finance_income WHERE userId=? AND (paymentSyncId=? OR transactionId=?) LIMIT 1", arrayOf(event.uid, event.recordSyncId, event.recordSyncId)).use { it.moveToFirst() }
        if (exists) return
        val financeSyncId = java.util.UUID.randomUUID().toString()
        val debt = sql.rawQuery("SELECT id,syncId FROM debts WHERE userId=? AND customerId=? AND invoiceSyncId=? AND deletedAt IS NULL LIMIT 1", arrayOf(event.uid, payment.customerId.toString(), payment.invoiceSyncId)).use { c -> if (c.moveToFirst()) Pair(c.getLong(0), c.getString(1)) else null }
        val v = ContentValues().apply {
            put("userId", event.uid); put("syncId", financeSyncId); put("type", "income"); put("customerId", payment.customerId); put("customerSyncId", payment.customerSyncId)
            put("paymentId", payment.id); put("paymentSyncId", event.recordSyncId); put("transactionId", event.recordSyncId)
            if (debt != null) { put("debtId", debt.first); put("debtSyncId", debt.second) }
            put("amount", payment.amount); put("currencyCode", payment.currencyCode); put("category", "Debt Payment"); put("description", payment.reason); put("date", payment.date); put("time", payment.time)
            put("createdAt", event.modifiedAt); put("modifiedAt", event.modifiedAt); put("modifiedByDevice", event.originDeviceId)
        }
        sql.insertOrThrow("finance_income", null, v)
    }

    private fun repairCustomerRelations(sql: SQLiteDatabase, uid: String, customerSyncId: String) {
        val customerId = sql.rawQuery(
            "SELECT id FROM customers WHERE userId=? AND syncId=? LIMIT 1",
            arrayOf(uid, customerSyncId)
        ).use { c -> if (c.moveToFirst()) c.getLong(0) else null } ?: return
        val args = arrayOf(customerId.toString(), uid, customerSyncId)
        sql.execSQL("UPDATE debts SET customerId=? WHERE (customerId IS NULL OR customerId=0) AND userId=? AND customerSyncId=?", args)
        sql.execSQL("UPDATE payments SET customerId=? WHERE (customerId IS NULL OR customerId=0) AND userId=? AND customerSyncId=?", args)
        sql.execSQL("UPDATE invoices SET customerId=? WHERE (customerId IS NULL OR customerId=0) AND userId=? AND customerSyncId=?", args)
        sql.execSQL("UPDATE finance_income SET customerId=? WHERE (customerId IS NULL OR customerId=0) AND userId=? AND customerSyncId=?", args)
    }

    private fun preserveShopNameInRemoteJson(sql: SQLiteDatabase, uid: String, incomingJson: String): String {
        return try {
            val incoming = JSONObject(incomingJson)
            val existingJson = sql.rawQuery("SELECT settingsJson, storeName FROM settings WHERE userId=? LIMIT 1", arrayOf(uid)).use { c ->
                if (!c.moveToFirst()) "" else {
                    val jsonIndex = c.getColumnIndex("settingsJson")
                    val storeIndex = c.getColumnIndex("storeName")
                    val blob = if (jsonIndex >= 0 && !c.isNull(jsonIndex)) c.getString(jsonIndex) else ""
                    val legacy = if (storeIndex >= 0 && !c.isNull(storeIndex)) c.getString(storeIndex) else ""
                    if (blob.isNotBlank()) blob else legacy
                }
            }
            val existing = try { JSONObject(existingJson) } catch (_: Throwable) { JSONObject() }
            val oldName = existing.optString("shopName").ifBlank { existing.optString("storeName") }.ifBlank { existingJson }
            val incomingName = incoming.optString("shopName").ifBlank { incoming.optString("storeName") }
            val explicitChange = incoming.optBoolean("shopNameUserConfigured", false)
            val oldIsMeaningful = oldName.isNotBlank() && !oldName.equals("ديوني", true) && !oldName.equals("Debtix", true) && !oldName.startsWith("{")
            val incomingIsDefault = incomingName.isBlank() || incomingName.equals("ديوني", true) || incomingName.equals("Debtix", true)
            if (oldIsMeaningful && incomingIsDefault && !explicitChange) {
                incoming.put("shopName", oldName)
                incoming.put("storeName", oldName)
                incoming.put("shopNameUserConfigured", true)
            }
            incoming.toString()
        } catch (_: Throwable) { incomingJson }
    }

    private fun putJson(values: ContentValues, key: String, value: Any) {
        when (value) {
            is Int -> values.put(key, value)
            is Long -> values.put(key, value)
            is Double -> values.put(key, value)
            is Float -> values.put(key, value)
            is Boolean -> values.put(key, if (value) 1 else 0)
            else -> values.put(key, value.toString())
        }
    }

    private fun tableFor(entityType: String): String = when (entityType) {
        "customer" -> "customers"
        "debt" -> "debts"
        "payment" -> "payments"
        "invoice" -> "invoices"
        "payment_method" -> "payment_methods"
        "settings" -> "settings"
        "finance_income" -> "finance_income"
        "trade_record" -> "trade_records"
        else -> throw IllegalArgumentException("unsupported entity")
    }

    private fun allowedColumns(entityType: String): Set<String> = when (entityType) {
        "customer" -> setOf("name", "phone", "amount", "address", "notes")
        "debt" -> setOf("customerSyncId", "invoiceSyncId", "amount", "reason", "date", "discount", "time", "dueDate", "invoiceType", "items", "attachment", "currencyCode")
        "payment" -> setOf("customerSyncId", "invoiceSyncId", "amount", "reason", "date", "time", "currencyCode")
        "invoice" -> setOf("customerSyncId", "customerName", "customerPhone", "amount", "date", "invoiceYear", "status", "invoiceNumber", "type", "reason", "custSignature", "discount", "time", "dueDate", "invoiceType", "items", "currencyCode")
        "payment_method" -> setOf("name", "icon", "logo", "qr", "scope", "visible", "detailsJson")
        "settings" -> setOf("storeName", "phone", "currency", "settingsJson")
        "finance_income" -> setOf("type", "customerSyncId", "debtSyncId", "paymentSyncId", "transactionId", "supplierSyncId", "sourceSyncId", "sourceType", "amount", "category", "description", "notes", "goal", "date", "time", "currencyCode")
        "trade_record" -> emptySet()
        else -> emptySet()
    }
}
