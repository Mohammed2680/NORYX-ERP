package com.debts.android.data.room

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.migration.Migration
import androidx.sqlite.db.SupportSQLiteDatabase
import java.util.UUID

/**
 * Room representation of Debts.db targeting schema version 24.
 *
 * Phase 1 Coexistence Guard:
 * Do NOT open the live "Debts.db" file directly with version 24 while legacy
 * DatabaseHelper (DB_VERSION = 23) is still active in production—bumping user_version
 * to 24 would trigger a downgrade crash inside SQLiteOpenHelper.
 * Use [openVerifiedCopy] during Phase 1 validation and cut over to "Debts.db" only
 * after all WebView/DatabaseHelper writers are replaced.
 */
@Database(
    entities = [
        CustomerEntity::class,
        DebtEntity::class,
        PaymentEntity::class,
        SettingsEntity::class,
        InvoiceEntity::class,
        InvoiceCounterEntity::class,
        FinanceEntryEntity::class,
        PaymentMethodEntity::class,
        TradeRecordEntity::class,
        SyncOutboxEntity::class,
        SyncReceivedEventEntity::class,
        SyncTombstoneEntity::class,
        SyncDeviceCursorEntity::class,
        SyncStateEntity::class,
        SyncFieldMetaEntity::class
    ],
    version = NoryxDatabase.SCHEMA_VERSION,
    exportSchema = true
)
abstract class NoryxDatabase : RoomDatabase() {
    abstract fun customerDao(): CustomerDao
    abstract fun debtDao(): DebtDao
    abstract fun paymentDao(): PaymentDao
    abstract fun invoiceDao(): InvoiceDao
    abstract fun financeEntryDao(): FinanceEntryDao
    abstract fun settingsDao(): SettingsDao
    abstract fun tradeRecordDao(): TradeRecordDao
    abstract fun syncAuditDao(): SyncAuditDao

    companion object {
        const val LIVE_DB_NAME = "Debts.db"
        const val SCHEMA_VERSION = 24

        /**
         * Non-destructive migration from any DatabaseHelper v23 install (including
         * drifted installs where columns or SyncSchema tables were added in onOpen)
         * to the canonical Room v24 schema.
         */
        val MIGRATION_23_24 = object : Migration(23, SCHEMA_VERSION) {
            override fun migrate(db: SupportSQLiteDatabase) {
                normalizeSchemaInPlace(db)
            }
        }

        /**
         * Opens a Room database against an explicit file path (typically a pre-flight
         * snapshot copy in Phase 1). Never drops or recreates user tables.
         */
        fun openAtPath(context: Context, dbFilePath: String): NoryxDatabase {
            return Room.databaseBuilder(
                context.applicationContext,
                NoryxDatabase::class.java,
                dbFilePath
            )
                .addMigrations(MIGRATION_23_24)
                .build()
        }

        /**
         * Idempotently ensures every column, sync table, and index expected by Room v24
         * exists without deleting or overwriting user data.
         */
        internal fun normalizeSchemaInPlace(db: SupportSQLiteDatabase) {
            ensureBaseTables(db)
            ensureAdditiveColumns(db)
            ensureSyncTables(db)
            ensureIndexes(db)
            backfillMissingSyncIds(db)
        }

        private fun hasColumn(db: SupportSQLiteDatabase, table: String, column: String): Boolean {
            db.query("PRAGMA table_info($table)").use { c ->
                val nameIdx = c.getColumnIndex("name")
                while (c.moveToNext()) {
                    if (nameIdx >= 0 && c.getString(nameIdx) == column) return true
                }
            }
            return false
        }

        private fun addColIfMissing(db: SupportSQLiteDatabase, table: String, name: String, definition: String) {
            if (!hasColumn(db, table, name)) {
                db.execSQL("ALTER TABLE $table ADD COLUMN $name $definition")
            }
        }

        private fun ensureBaseTables(db: SupportSQLiteDatabase) {
            db.execSQL(
                """
                CREATE TABLE IF NOT EXISTS customers(
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL DEFAULT '$LEGACY_USER_ID',
                    name TEXT NOT NULL,
                    phone TEXT,
                    amount REAL DEFAULT 0,
                    address TEXT,
                    notes TEXT
                )
                """.trimIndent()
            )
            db.execSQL(
                """
                CREATE TABLE IF NOT EXISTS debts(
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL DEFAULT '$LEGACY_USER_ID',
                    customerId INTEGER,
                    amount REAL,
                    reason TEXT,
                    date TEXT,
                    discount REAL,
                    time TEXT,
                    dueDate TEXT,
                    invoiceType TEXT,
                    items TEXT,
                    attachment TEXT,
                    currencyCode TEXT
                )
                """.trimIndent()
            )
            db.execSQL(
                """
                CREATE TABLE IF NOT EXISTS payments(
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL DEFAULT '$LEGACY_USER_ID',
                    customerId INTEGER,
                    amount REAL,
                    reason TEXT,
                    date TEXT,
                    time TEXT,
                    currencyCode TEXT
                )
                """.trimIndent()
            )
            db.execSQL(
                """
                CREATE TABLE IF NOT EXISTS settings(
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL DEFAULT '$LEGACY_USER_ID',
                    storeName TEXT,
                    phone TEXT,
                    currency TEXT,
                    settingsJson TEXT
                )
                """.trimIndent()
            )
            db.execSQL(
                """
                CREATE TABLE IF NOT EXISTS invoices(
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL DEFAULT '$LEGACY_USER_ID',
                    customerName TEXT,
                    customerPhone TEXT,
                    amount REAL,
                    date TEXT,
                    status TEXT,
                    invoiceNumber INTEGER,
                    customerId INTEGER,
                    type TEXT,
                    reason TEXT,
                    custSignature TEXT,
                    discount REAL,
                    time TEXT,
                    dueDate TEXT,
                    invoiceType TEXT,
                    items TEXT,
                    invoiceYear INTEGER,
                    currencyCode TEXT
                )
                """.trimIndent()
            )
            db.execSQL(
                """
                CREATE TABLE IF NOT EXISTS invoice_counter(
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL UNIQUE,
                    lastNumber INTEGER
                )
                """.trimIndent()
            )
            db.execSQL(
                """
                CREATE TABLE IF NOT EXISTS finance_income(
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL DEFAULT '$LEGACY_USER_ID',
                    syncId TEXT,
                    customerId INTEGER,
                    customerSyncId TEXT,
                    debtId INTEGER,
                    debtSyncId TEXT,
                    paymentId INTEGER,
                    paymentSyncId TEXT,
                    transactionId TEXT,
                    amount REAL NOT NULL DEFAULT 0,
                    currencyCode TEXT,
                    type TEXT NOT NULL DEFAULT 'income',
                    category TEXT NOT NULL DEFAULT 'Debt Payment',
                    description TEXT,
                    notes TEXT,
                    goal TEXT,
                    date TEXT,
                    time TEXT,
                    createdAt INTEGER NOT NULL DEFAULT 0,
                    modifiedAt INTEGER NOT NULL DEFAULT 0,
                    modifiedByDevice TEXT NOT NULL DEFAULT '',
                    deletedAt INTEGER
                )
                """.trimIndent()
            )
            db.execSQL(
                """
                CREATE TABLE IF NOT EXISTS payment_methods(
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL DEFAULT '$LEGACY_USER_ID',
                    name TEXT,
                    icon TEXT,
                    logo TEXT,
                    qr TEXT,
                    scope TEXT,
                    visible INTEGER DEFAULT 1,
                    detailsJson TEXT
                )
                """.trimIndent()
            )
        }

        private fun ensureAdditiveColumns(db: SupportSQLiteDatabase) {
            val cols = listOf(
                Triple("customers", "syncId", "TEXT"),
                Triple("customers", "modifiedAt", "INTEGER NOT NULL DEFAULT 0"),
                Triple("customers", "modifiedByDevice", "TEXT NOT NULL DEFAULT ''"),
                Triple("customers", "deletedAt", "INTEGER"),

                Triple("debts", "discount", "REAL"),
                Triple("debts", "time", "TEXT"),
                Triple("debts", "dueDate", "TEXT"),
                Triple("debts", "invoiceType", "TEXT"),
                Triple("debts", "items", "TEXT"),
                Triple("debts", "attachment", "TEXT"),
                Triple("debts", "currencyCode", "TEXT"),
                Triple("debts", "syncId", "TEXT"),
                Triple("debts", "customerSyncId", "TEXT"),
                Triple("debts", "invoiceSyncId", "TEXT"),
                Triple("debts", "modifiedAt", "INTEGER NOT NULL DEFAULT 0"),
                Triple("debts", "modifiedByDevice", "TEXT NOT NULL DEFAULT ''"),
                Triple("debts", "deletedAt", "INTEGER"),

                Triple("payments", "time", "TEXT"),
                Triple("payments", "currencyCode", "TEXT"),
                Triple("payments", "syncId", "TEXT"),
                Triple("payments", "customerSyncId", "TEXT"),
                Triple("payments", "invoiceSyncId", "TEXT"),
                Triple("payments", "modifiedAt", "INTEGER NOT NULL DEFAULT 0"),
                Triple("payments", "modifiedByDevice", "TEXT NOT NULL DEFAULT ''"),
                Triple("payments", "deletedAt", "INTEGER"),

                Triple("settings", "settingsJson", "TEXT"),
                Triple("settings", "syncId", "TEXT"),
                Triple("settings", "modifiedAt", "INTEGER NOT NULL DEFAULT 0"),
                Triple("settings", "modifiedByDevice", "TEXT NOT NULL DEFAULT ''"),
                Triple("settings", "deletedAt", "INTEGER"),

                Triple("invoices", "discount", "REAL"),
                Triple("invoices", "time", "TEXT"),
                Triple("invoices", "dueDate", "TEXT"),
                Triple("invoices", "invoiceType", "TEXT"),
                Triple("invoices", "items", "TEXT"),
                Triple("invoices", "invoiceYear", "INTEGER"),
                Triple("invoices", "currencyCode", "TEXT"),
                Triple("invoices", "syncId", "TEXT"),
                Triple("invoices", "customerSyncId", "TEXT"),
                Triple("invoices", "modifiedAt", "INTEGER NOT NULL DEFAULT 0"),
                Triple("invoices", "modifiedByDevice", "TEXT NOT NULL DEFAULT ''"),
                Triple("invoices", "deletedAt", "INTEGER"),

                Triple("payment_methods", "syncId", "TEXT"),
                Triple("payment_methods", "modifiedAt", "INTEGER NOT NULL DEFAULT 0"),
                Triple("payment_methods", "modifiedByDevice", "TEXT NOT NULL DEFAULT ''"),
                Triple("payment_methods", "deletedAt", "INTEGER"),

                Triple("finance_income", "type", "TEXT NOT NULL DEFAULT 'income'"),
                Triple("finance_income", "notes", "TEXT"),
                Triple("finance_income", "goal", "TEXT"),
                Triple("finance_income", "currencyCode", "TEXT"),
                Triple("finance_income", "supplierSyncId", "TEXT"),
                Triple("finance_income", "sourceSyncId", "TEXT"),
                Triple("finance_income", "sourceType", "TEXT")
            )
            cols.forEach { (table, name, def) -> addColIfMissing(db, table, name, def) }
        }

        private fun ensureSyncTables(db: SupportSQLiteDatabase) {
            db.execSQL(
                """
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
                """.trimIndent()
            )
            ensureTableWithNonNullPk(
                db = db,
                table = "sync_outbox",
                pkColumn = "eventId",
                createSql = { target ->
                    """
                    CREATE TABLE IF NOT EXISTS $target(
                        eventId TEXT PRIMARY KEY NOT NULL, uid TEXT NOT NULL, entityType TEXT NOT NULL,
                        operation TEXT NOT NULL, recordSyncId TEXT NOT NULL, aggregateId TEXT NOT NULL,
                        payloadJson TEXT NOT NULL, modifiedAt INTEGER NOT NULL, originDeviceId TEXT NOT NULL,
                        fieldMetaJson TEXT NOT NULL DEFAULT '{}', state TEXT NOT NULL DEFAULT 'pending',
                        attempts INTEGER NOT NULL DEFAULT 0, nextAttemptAt INTEGER NOT NULL DEFAULT 0,
                        leaseUntil INTEGER NOT NULL DEFAULT 0, lastError TEXT
                    )
                    """.trimIndent()
                },
                columns = listOf(
                    "eventId", "uid", "entityType", "operation", "recordSyncId", "aggregateId",
                    "payloadJson", "modifiedAt", "originDeviceId", "fieldMetaJson", "state",
                    "attempts", "nextAttemptAt", "leaseUntil", "lastError"
                )
            )
            ensureTableWithNonNullPk(
                db = db,
                table = "sync_received_events",
                pkColumn = "eventId",
                createSql = { target ->
                    """
                    CREATE TABLE IF NOT EXISTS $target(
                        eventId TEXT PRIMARY KEY NOT NULL, uid TEXT NOT NULL, receivedAt INTEGER NOT NULL
                    )
                    """.trimIndent()
                },
                columns = listOf("eventId", "uid", "receivedAt")
            )
            db.execSQL(
                """
                CREATE TABLE IF NOT EXISTS sync_tombstones(
                    entityType TEXT NOT NULL, recordSyncId TEXT NOT NULL, uid TEXT NOT NULL,
                    deletedAt INTEGER NOT NULL, modifiedAt INTEGER NOT NULL, eventId TEXT NOT NULL,
                    PRIMARY KEY(uid, entityType, recordSyncId)
                )
                """.trimIndent()
            )
            ensureTableWithNonNullPk(
                db = db,
                table = "sync_device_cursors",
                pkColumn = "uid",
                createSql = { target ->
                    """
                    CREATE TABLE IF NOT EXISTS $target(
                        uid TEXT PRIMARY KEY NOT NULL, lastModifiedAt INTEGER NOT NULL DEFAULT 0, lastEventId TEXT
                    )
                    """.trimIndent()
                },
                columns = listOf("uid", "lastModifiedAt", "lastEventId")
            )
            ensureTableWithNonNullPk(
                db = db,
                table = "sync_state",
                pkColumn = "uid",
                createSql = { target ->
                    """
                    CREATE TABLE IF NOT EXISTS $target(
                        uid TEXT PRIMARY KEY NOT NULL, authReady INTEGER NOT NULL DEFAULT 0,
                        deviceReady INTEGER NOT NULL DEFAULT 0, online INTEGER NOT NULL DEFAULT 0,
                        listenerState TEXT NOT NULL DEFAULT 'stopped'
                    )
                    """.trimIndent()
                },
                columns = listOf("uid", "authReady", "deviceReady", "online", "listenerState")
            )
            db.execSQL(
                """
                CREATE TABLE IF NOT EXISTS sync_field_meta(
                    uid TEXT NOT NULL, entityType TEXT NOT NULL, recordSyncId TEXT NOT NULL,
                    fieldName TEXT NOT NULL, modifiedAt INTEGER NOT NULL, originDeviceId TEXT NOT NULL DEFAULT '',
                    PRIMARY KEY(uid, entityType, recordSyncId, fieldName)
                )
                """.trimIndent()
            )
        }

        private fun ensureTableWithNonNullPk(
            db: SupportSQLiteDatabase,
            table: String,
            pkColumn: String,
            createSql: (String) -> String,
            columns: List<String>
        ) {
            var exists = false
            var pkNotNull = false
            db.query("PRAGMA table_info($table)").use { c ->
                val nameIdx = c.getColumnIndex("name")
                val notNullIdx = c.getColumnIndex("notnull")
                while (c.moveToNext()) {
                    exists = true
                    if (nameIdx >= 0 && c.getString(nameIdx) == pkColumn) {
                        pkNotNull = notNullIdx >= 0 && c.getInt(notNullIdx) == 1
                    }
                }
            }
            if (!exists) {
                db.execSQL(createSql(table))
                return
            }
            if (pkNotNull) return

            // Refuse to silently discard rows if a legacy table ever contains a NULL PK.
            var nullCount = 0L
            db.query("SELECT COUNT(*) FROM $table WHERE $pkColumn IS NULL").use { c ->
                if (c.moveToFirst()) nullCount = c.getLong(0)
            }
            check(nullCount == 0L) {
                "Migration aborted: table '$table' has $nullCount row(s) with NULL '$pkColumn'"
            }

            val tmpTable = "${table}__v24"
            val colList = columns.joinToString(", ")
            db.execSQL("DROP TABLE IF EXISTS $tmpTable")
            db.execSQL(createSql(tmpTable))
            db.execSQL("INSERT INTO $tmpTable($colList) SELECT $colList FROM $table")
            db.execSQL("DROP TABLE $table")
            db.execSQL("ALTER TABLE $tmpTable RENAME TO $table")
        }

        private fun ensureIndexes(db: SupportSQLiteDatabase) {
            db.execSQL("CREATE INDEX IF NOT EXISTS idx_customers_user ON customers(userId)")
            db.execSQL("CREATE INDEX IF NOT EXISTS idx_debts_user ON debts(userId, customerId)")
            db.execSQL("CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(userId, customerId)")
            db.execSQL("CREATE INDEX IF NOT EXISTS idx_invoices_user ON invoices(userId, customerId)")
            db.execSQL("CREATE INDEX IF NOT EXISTS idx_paymethods_user ON payment_methods(userId)")
            db.execSQL("CREATE UNIQUE INDEX IF NOT EXISTS idx_customers_sync ON customers(userId, syncId)")
            db.execSQL("CREATE UNIQUE INDEX IF NOT EXISTS idx_debts_sync ON debts(userId, syncId)")
            db.execSQL("CREATE UNIQUE INDEX IF NOT EXISTS idx_payments_sync ON payments(userId, syncId)")
            db.execSQL("CREATE UNIQUE INDEX IF NOT EXISTS idx_invoices_sync ON invoices(userId, syncId)")
            db.execSQL("CREATE UNIQUE INDEX IF NOT EXISTS idx_payment_methods_sync ON payment_methods(userId, syncId)")
            db.execSQL("CREATE UNIQUE INDEX IF NOT EXISTS idx_finance_income_sync ON finance_income(userId, syncId)")
            db.execSQL("CREATE INDEX IF NOT EXISTS idx_finance_income_payment ON finance_income(userId, paymentSyncId)")
            db.execSQL("CREATE INDEX IF NOT EXISTS idx_finance_income_type ON finance_income(userId, type, deletedAt)")
            db.execSQL("CREATE INDEX IF NOT EXISTS idx_finance_income_source ON finance_income(userId, sourceType, sourceSyncId, deletedAt)")
            // Matches Room's unique index expectation for invoice_counter(userId) and trade_records(userId, entityType, recordId)
            db.execSQL("CREATE UNIQUE INDEX IF NOT EXISTS index_invoice_counter_userId ON invoice_counter(userId)")
            db.execSQL("CREATE UNIQUE INDEX IF NOT EXISTS index_trade_records_userId_entityType_recordId ON trade_records(userId, entityType, recordId)")
        }

        private fun backfillMissingSyncIds(db: SupportSQLiteDatabase) {
            listOf("customers", "debts", "payments", "invoices", "payment_methods", "settings", "finance_income").forEach { table ->
                val ids = mutableListOf<Long>()
                db.query("SELECT id FROM $table WHERE syncId IS NULL OR syncId = ''").use { c ->
                    while (c.moveToNext()) ids += c.getLong(0)
                }
                ids.forEach { id ->
                    db.execSQL(
                        "UPDATE $table SET syncId = ? WHERE id = ? AND (syncId IS NULL OR syncId = '')",
                        arrayOf(UUID.randomUUID().toString(), id)
                    )
                }
            }
        }
    }
}
