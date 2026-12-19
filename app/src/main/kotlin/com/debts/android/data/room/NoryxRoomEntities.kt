package com.debts.android.data.room

import androidx.room.ColumnInfo
import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey

/**
 * Room entities mapped 1:1 to Debts.db (DB_VERSION = 23 + SyncSchema.ensure()).
 *
 * Column names, nullability, defaults, and index definitions match DatabaseHelper.kt
 * and SyncDatabaseExtensions.kt verbatim so existing user data upgrades with zero loss
 * and remains wire-compatible with SyncMutationRepository and noryx.full.v3 backups.
 */
const val LEGACY_USER_ID = "legacy_single_user"

@Entity(
    tableName = "customers",
    indices = [
        Index(value = ["userId"], name = "idx_customers_user"),
        Index(value = ["userId", "syncId"], unique = true, name = "idx_customers_sync")
    ]
)
data class CustomerEntity(
    @PrimaryKey(autoGenerate = true) val id: Long? = null,
    @ColumnInfo(defaultValue = "'$LEGACY_USER_ID'") val userId: String = LEGACY_USER_ID,
    val name: String,
    val phone: String? = null,
    @ColumnInfo(defaultValue = "0") val amount: Double? = 0.0,
    val address: String? = null,
    val notes: String? = null,
    val syncId: String? = null,
    @ColumnInfo(defaultValue = "0") val modifiedAt: Long = 0L,
    @ColumnInfo(defaultValue = "''") val modifiedByDevice: String = "",
    val deletedAt: Long? = null
)

@Entity(
    tableName = "debts",
    indices = [
        Index(value = ["userId", "customerId"], name = "idx_debts_user"),
        Index(value = ["userId", "syncId"], unique = true, name = "idx_debts_sync")
    ]
)
data class DebtEntity(
    @PrimaryKey(autoGenerate = true) val id: Long? = null,
    @ColumnInfo(defaultValue = "'$LEGACY_USER_ID'") val userId: String = LEGACY_USER_ID,
    val customerId: Long? = null,
    val amount: Double? = null,
    val reason: String? = null,
    val date: String? = null,
    val discount: Double? = null,
    val time: String? = null,
    val dueDate: String? = null,
    val invoiceType: String? = null,
    val items: String? = null,
    val attachment: String? = null,
    val currencyCode: String? = null,
    val syncId: String? = null,
    val customerSyncId: String? = null,
    val invoiceSyncId: String? = null,
    @ColumnInfo(defaultValue = "0") val modifiedAt: Long = 0L,
    @ColumnInfo(defaultValue = "''") val modifiedByDevice: String = "",
    val deletedAt: Long? = null
)

@Entity(
    tableName = "payments",
    indices = [
        Index(value = ["userId", "customerId"], name = "idx_payments_user"),
        Index(value = ["userId", "syncId"], unique = true, name = "idx_payments_sync")
    ]
)
data class PaymentEntity(
    @PrimaryKey(autoGenerate = true) val id: Long? = null,
    @ColumnInfo(defaultValue = "'$LEGACY_USER_ID'") val userId: String = LEGACY_USER_ID,
    val customerId: Long? = null,
    val amount: Double? = null,
    val reason: String? = null,
    val date: String? = null,
    val time: String? = null,
    val currencyCode: String? = null,
    val syncId: String? = null,
    val customerSyncId: String? = null,
    val invoiceSyncId: String? = null,
    @ColumnInfo(defaultValue = "0") val modifiedAt: Long = 0L,
    @ColumnInfo(defaultValue = "''") val modifiedByDevice: String = "",
    val deletedAt: Long? = null
)

@Entity(tableName = "settings")
data class SettingsEntity(
    @PrimaryKey(autoGenerate = true) val id: Long? = null,
    @ColumnInfo(defaultValue = "'$LEGACY_USER_ID'") val userId: String = LEGACY_USER_ID,
    val storeName: String? = null,
    val phone: String? = null,
    val currency: String? = null,
    val settingsJson: String? = null,
    val syncId: String? = null,
    @ColumnInfo(defaultValue = "0") val modifiedAt: Long = 0L,
    @ColumnInfo(defaultValue = "''") val modifiedByDevice: String = "",
    val deletedAt: Long? = null
)

@Entity(
    tableName = "invoices",
    indices = [
        Index(value = ["userId", "customerId"], name = "idx_invoices_user"),
        Index(value = ["userId", "syncId"], unique = true, name = "idx_invoices_sync")
    ]
)
data class InvoiceEntity(
    @PrimaryKey(autoGenerate = true) val id: Long? = null,
    @ColumnInfo(defaultValue = "'$LEGACY_USER_ID'") val userId: String = LEGACY_USER_ID,
    val customerName: String? = null,
    val customerPhone: String? = null,
    val amount: Double? = null,
    val date: String? = null,
    val status: String? = null,
    val invoiceNumber: Long? = null,
    val customerId: Long? = null,
    val type: String? = null,
    val reason: String? = null,
    val custSignature: String? = null,
    val discount: Double? = null,
    val time: String? = null,
    val dueDate: String? = null,
    val invoiceType: String? = null,
    val items: String? = null,
    val invoiceYear: Long? = null,
    val currencyCode: String? = null,
    val syncId: String? = null,
    val customerSyncId: String? = null,
    @ColumnInfo(defaultValue = "0") val modifiedAt: Long = 0L,
    @ColumnInfo(defaultValue = "''") val modifiedByDevice: String = "",
    val deletedAt: Long? = null
)

@Entity(
    tableName = "invoice_counter",
    indices = [
        Index(value = ["userId"], unique = true)
    ]
)
data class InvoiceCounterEntity(
    @PrimaryKey(autoGenerate = true) val id: Long? = null,
    val userId: String,
    val lastNumber: Long? = null
)

@Entity(
    tableName = "finance_income",
    indices = [
        Index(value = ["userId", "syncId"], unique = true, name = "idx_finance_income_sync"),
        Index(value = ["userId", "paymentSyncId"], name = "idx_finance_income_payment"),
        Index(value = ["userId", "type", "deletedAt"], name = "idx_finance_income_type"),
        Index(value = ["userId", "sourceType", "sourceSyncId", "deletedAt"], name = "idx_finance_income_source")
    ]
)
data class FinanceEntryEntity(
    @PrimaryKey(autoGenerate = true) val id: Long? = null,
    @ColumnInfo(defaultValue = "'$LEGACY_USER_ID'") val userId: String = LEGACY_USER_ID,
    val syncId: String? = null,
    val customerId: Long? = null,
    val customerSyncId: String? = null,
    val debtId: Long? = null,
    val debtSyncId: String? = null,
    val paymentId: Long? = null,
    val paymentSyncId: String? = null,
    val transactionId: String? = null,
    @ColumnInfo(defaultValue = "0") val amount: Double = 0.0,
    val currencyCode: String? = null,
    @ColumnInfo(defaultValue = "'income'") val type: String = "income",
    @ColumnInfo(defaultValue = "'Debt Payment'") val category: String = "Debt Payment",
    val description: String? = null,
    val notes: String? = null,
    val goal: String? = null,
    val date: String? = null,
    val time: String? = null,
    @ColumnInfo(defaultValue = "0") val createdAt: Long = 0L,
    @ColumnInfo(defaultValue = "0") val modifiedAt: Long = 0L,
    @ColumnInfo(defaultValue = "''") val modifiedByDevice: String = "",
    val deletedAt: Long? = null,
    val supplierSyncId: String? = null,
    val sourceSyncId: String? = null,
    val sourceType: String? = null
)

@Entity(
    tableName = "payment_methods",
    indices = [
        Index(value = ["userId"], name = "idx_paymethods_user"),
        Index(value = ["userId", "syncId"], unique = true, name = "idx_payment_methods_sync")
    ]
)
data class PaymentMethodEntity(
    @PrimaryKey(autoGenerate = true) val id: Long? = null,
    @ColumnInfo(defaultValue = "'$LEGACY_USER_ID'") val userId: String = LEGACY_USER_ID,
    val name: String? = null,
    val icon: String? = null,
    val logo: String? = null,
    val qr: String? = null,
    val scope: String? = null,
    @ColumnInfo(defaultValue = "1") val visible: Long? = 1L,
    val detailsJson: String? = null,
    val syncId: String? = null,
    @ColumnInfo(defaultValue = "0") val modifiedAt: Long = 0L,
    @ColumnInfo(defaultValue = "''") val modifiedByDevice: String = "",
    val deletedAt: Long? = null
)

@Entity(
    tableName = "trade_records",
    indices = [
        Index(value = ["userId", "entityType", "recordId"], unique = true)
    ]
)
data class TradeRecordEntity(
    @PrimaryKey(autoGenerate = true) val id: Long? = null,
    val userId: String,
    val entityType: String,
    val recordId: String,
    @ColumnInfo(defaultValue = "'{}'") val payload: String = "{}",
    @ColumnInfo(defaultValue = "0") val createdAt: Long = 0L,
    @ColumnInfo(defaultValue = "0") val modifiedAt: Long = 0L,
    val deletedAt: Long? = null
)

@Entity(tableName = "sync_outbox")
data class SyncOutboxEntity(
    @PrimaryKey val eventId: String,
    val uid: String,
    val entityType: String,
    val operation: String,
    val recordSyncId: String,
    val aggregateId: String,
    val payloadJson: String,
    val modifiedAt: Long,
    val originDeviceId: String,
    @ColumnInfo(defaultValue = "'{}'") val fieldMetaJson: String = "{}",
    @ColumnInfo(defaultValue = "'pending'") val state: String = "pending",
    @ColumnInfo(defaultValue = "0") val attempts: Long = 0L,
    @ColumnInfo(defaultValue = "0") val nextAttemptAt: Long = 0L,
    @ColumnInfo(defaultValue = "0") val leaseUntil: Long = 0L,
    val lastError: String? = null
)

@Entity(tableName = "sync_received_events")
data class SyncReceivedEventEntity(
    @PrimaryKey val eventId: String,
    val uid: String,
    val receivedAt: Long
)

@Entity(
    tableName = "sync_tombstones",
    primaryKeys = ["uid", "entityType", "recordSyncId"]
)
data class SyncTombstoneEntity(
    val entityType: String,
    val recordSyncId: String,
    val uid: String,
    val deletedAt: Long,
    val modifiedAt: Long,
    val eventId: String
)

@Entity(tableName = "sync_device_cursors")
data class SyncDeviceCursorEntity(
    @PrimaryKey val uid: String,
    @ColumnInfo(defaultValue = "0") val lastModifiedAt: Long = 0L,
    val lastEventId: String? = null
)

@Entity(tableName = "sync_state")
data class SyncStateEntity(
    @PrimaryKey val uid: String,
    @ColumnInfo(defaultValue = "0") val authReady: Long = 0L,
    @ColumnInfo(defaultValue = "0") val deviceReady: Long = 0L,
    @ColumnInfo(defaultValue = "0") val online: Long = 0L,
    @ColumnInfo(defaultValue = "'stopped'") val listenerState: String = "stopped"
)

@Entity(
    tableName = "sync_field_meta",
    primaryKeys = ["uid", "entityType", "recordSyncId", "fieldName"]
)
data class SyncFieldMetaEntity(
    val uid: String,
    val entityType: String,
    val recordSyncId: String,
    val fieldName: String,
    val modifiedAt: Long,
    @ColumnInfo(defaultValue = "''") val originDeviceId: String = ""
)
