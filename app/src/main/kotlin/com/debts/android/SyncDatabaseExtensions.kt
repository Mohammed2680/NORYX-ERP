package com.debts.android

import android.content.ContentValues
import android.database.sqlite.SQLiteDatabase
import java.util.UUID

/** Non-destructive schema and transaction helpers for the new sync engine. */
object SyncSchema {
    const val VERSION = 1

    fun ensure(db: SQLiteDatabase) {
        val alter = listOf(
            "customers" to "syncId TEXT",
            "customers" to "modifiedAt INTEGER NOT NULL DEFAULT 0",
            "customers" to "modifiedByDevice TEXT NOT NULL DEFAULT ''",
            "customers" to "deletedAt INTEGER",
            "debts" to "syncId TEXT",
            "debts" to "customerSyncId TEXT",
            "debts" to "invoiceSyncId TEXT",
            "debts" to "modifiedAt INTEGER NOT NULL DEFAULT 0",
            "debts" to "modifiedByDevice TEXT NOT NULL DEFAULT ''",
            "debts" to "deletedAt INTEGER",
            "debts" to "currencyCode TEXT",
            "payments" to "syncId TEXT",
            "payments" to "customerSyncId TEXT",
            "payments" to "invoiceSyncId TEXT",
            "payments" to "modifiedAt INTEGER NOT NULL DEFAULT 0",
            "payments" to "modifiedByDevice TEXT NOT NULL DEFAULT ''",
            "payments" to "deletedAt INTEGER",
            "payments" to "currencyCode TEXT",
            "invoices" to "syncId TEXT",
            "invoices" to "customerSyncId TEXT",
            "invoices" to "modifiedAt INTEGER NOT NULL DEFAULT 0",
            "invoices" to "modifiedByDevice TEXT NOT NULL DEFAULT ''",
            "invoices" to "deletedAt INTEGER",
            "invoices" to "currencyCode TEXT",
            "settings" to "syncId TEXT",
            "settings" to "modifiedAt INTEGER NOT NULL DEFAULT 0",
            "settings" to "modifiedByDevice TEXT NOT NULL DEFAULT ''",
            "settings" to "deletedAt INTEGER",
            "payment_methods" to "syncId TEXT",
            "payment_methods" to "modifiedAt INTEGER NOT NULL DEFAULT 0",
            "payment_methods" to "modifiedByDevice TEXT NOT NULL DEFAULT ''",
            "payment_methods" to "deletedAt INTEGER",
            "finance_income" to "type TEXT NOT NULL DEFAULT 'income'",
            "finance_income" to "notes TEXT",
            "finance_income" to "goal TEXT",
            "finance_income" to "currencyCode TEXT",
            "finance_income" to "supplierSyncId TEXT",
            "finance_income" to "sourceSyncId TEXT",
            "finance_income" to "sourceType TEXT"
        )
        alter.forEach { (table, definition) ->
            val column = definition.substringBefore(' ')
            if (!hasColumn(db, table, column)) db.execSQL("ALTER TABLE $table ADD COLUMN $definition")
        }
        db.execSQL("""
            CREATE TABLE IF NOT EXISTS trade_records(
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                userId TEXT NOT NULL,
                entityType TEXT NOT NULL,
                recordId TEXT NOT NULL,
                payload TEXT NOT NULL DEFAULT '{}',
                createdAt INTEGER NOT NULL DEFAULT 0,
                modifiedAt INTEGER NOT NULL DEFAULT 0,
                deletedAt INTEGER,
                UNIQUE(userId, entityType, recordId)
            )
        """.trimIndent())
        db.execSQL("CREATE UNIQUE INDEX IF NOT EXISTS idx_customers_sync ON customers(userId,syncId)")
        db.execSQL("CREATE UNIQUE INDEX IF NOT EXISTS idx_debts_sync ON debts(userId,syncId)")
        db.execSQL("CREATE UNIQUE INDEX IF NOT EXISTS idx_payments_sync ON payments(userId,syncId)")
        db.execSQL("CREATE UNIQUE INDEX IF NOT EXISTS idx_invoices_sync ON invoices(userId,syncId)")
        db.execSQL("CREATE UNIQUE INDEX IF NOT EXISTS idx_payment_methods_sync ON payment_methods(userId,syncId)")
        db.execSQL("CREATE UNIQUE INDEX IF NOT EXISTS idx_finance_income_sync ON finance_income(userId,syncId)")
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_finance_income_type ON finance_income(userId,type,deletedAt)")
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_finance_income_source ON finance_income(userId,sourceType,sourceSyncId,deletedAt)")
        db.execSQL("""
            CREATE TABLE IF NOT EXISTS sync_outbox(
                eventId TEXT PRIMARY KEY, uid TEXT NOT NULL, entityType TEXT NOT NULL,
                operation TEXT NOT NULL, recordSyncId TEXT NOT NULL, aggregateId TEXT NOT NULL,
                payloadJson TEXT NOT NULL, modifiedAt INTEGER NOT NULL, originDeviceId TEXT NOT NULL,
                fieldMetaJson TEXT NOT NULL DEFAULT '{}', state TEXT NOT NULL DEFAULT 'pending',
                attempts INTEGER NOT NULL DEFAULT 0, nextAttemptAt INTEGER NOT NULL DEFAULT 0,
                leaseUntil INTEGER NOT NULL DEFAULT 0, lastError TEXT
            )
        """.trimIndent())
        db.execSQL("""
            CREATE TABLE IF NOT EXISTS sync_received_events(
                eventId TEXT PRIMARY KEY, uid TEXT NOT NULL, receivedAt INTEGER NOT NULL
            )
        """.trimIndent())
        db.execSQL("""
            CREATE TABLE IF NOT EXISTS sync_tombstones(
                entityType TEXT NOT NULL, recordSyncId TEXT NOT NULL, uid TEXT NOT NULL,
                deletedAt INTEGER NOT NULL, modifiedAt INTEGER NOT NULL, eventId TEXT NOT NULL,
                PRIMARY KEY(uid, entityType, recordSyncId)
            )
        """.trimIndent())
        db.execSQL("""
            CREATE TABLE IF NOT EXISTS sync_device_cursors(
                uid TEXT PRIMARY KEY, lastModifiedAt INTEGER NOT NULL DEFAULT 0, lastEventId TEXT
            )
        """.trimIndent())
        db.execSQL("""
            CREATE TABLE IF NOT EXISTS sync_state(
                uid TEXT PRIMARY KEY, authReady INTEGER NOT NULL DEFAULT 0,
                deviceReady INTEGER NOT NULL DEFAULT 0, online INTEGER NOT NULL DEFAULT 0,
                listenerState TEXT NOT NULL DEFAULT 'stopped'
            )
        """.trimIndent())
        db.execSQL("""
            CREATE TABLE IF NOT EXISTS sync_field_meta(
                uid TEXT NOT NULL, entityType TEXT NOT NULL, recordSyncId TEXT NOT NULL,
                fieldName TEXT NOT NULL, modifiedAt INTEGER NOT NULL, originDeviceId TEXT NOT NULL DEFAULT '',
                PRIMARY KEY(uid, entityType, recordSyncId, fieldName)
            )
        """.trimIndent())
        backfillStableIds(db)
    }

    private fun hasColumn(db: SQLiteDatabase, table: String, column: String): Boolean {
        db.rawQuery("PRAGMA table_info($table)", null).use { c ->
            val nameIndex = c.getColumnIndex("name")
            while (c.moveToNext()) if (nameIndex >= 0 && c.getString(nameIndex) == column) return true
        }
        return false
    }

    private fun backfillStableIds(db: SQLiteDatabase) {
        listOf("customers", "debts", "payments", "invoices", "payment_methods", "settings", "finance_income").forEach { table ->
            db.rawQuery("SELECT id FROM $table WHERE syncId IS NULL OR syncId=''", null).use { c ->
                val ids = mutableListOf<Long>()
                while (c.moveToNext()) ids += c.getLong(0)
                ids.forEach { id ->
                    val v = ContentValues().apply { put("syncId", UUID.randomUUID().toString()) }
                    db.update(table, v, "id=? AND (syncId IS NULL OR syncId='')", arrayOf(id.toString()))
                }
            }
        }
    }
}

fun DatabaseHelper.ensureNewSyncSchema() = SyncSchema.ensure(writableDatabase)
