package com.debts.android.data.room

import androidx.room.Dao
import androidx.room.Query
import kotlinx.coroutines.flow.Flow

/**
 * Reactive read-only DAOs for Phase 1 coexistence.
 *
 * Writes continue to route through SyncMutationRepository / DatabaseHelper until
 * the Compose cutover gates pass, guaranteeing a single authoritative writer for
 * sync_outbox and business rows.
 */
@Dao
interface CustomerDao {
    @Query("SELECT * FROM customers WHERE userId = :uid AND (deletedAt IS NULL OR deletedAt = 0) ORDER BY name COLLATE NOCASE ASC")
    fun observeActive(uid: String): Flow<List<CustomerEntity>>

    @Query("SELECT COUNT(*) FROM customers WHERE userId = :uid AND (deletedAt IS NULL OR deletedAt = 0)")
    suspend fun countActive(uid: String): Int

    @Query("SELECT * FROM customers WHERE userId = :uid AND id = :id LIMIT 1")
    suspend fun getById(uid: String, id: Long): CustomerEntity?
}

@Dao
interface DebtDao {
    @Query("SELECT * FROM debts WHERE userId = :uid AND (deletedAt IS NULL OR deletedAt = 0) ORDER BY date DESC, id DESC")
    fun observeActive(uid: String): Flow<List<DebtEntity>>

    @Query("SELECT * FROM debts WHERE userId = :uid AND customerId = :customerId AND (deletedAt IS NULL OR deletedAt = 0) ORDER BY date DESC, id DESC")
    fun observeByCustomer(uid: String, customerId: Long): Flow<List<DebtEntity>>

    @Query("SELECT COUNT(*) FROM debts WHERE userId = :uid AND (deletedAt IS NULL OR deletedAt = 0)")
    suspend fun countActive(uid: String): Int

    @Query("SELECT * FROM debts WHERE userId = :uid AND (deletedAt IS NULL OR deletedAt = 0)")
    suspend fun getAllActive(uid: String): List<DebtEntity>
}

@Dao
interface PaymentDao {
    @Query("SELECT * FROM payments WHERE userId = :uid AND (deletedAt IS NULL OR deletedAt = 0) ORDER BY date DESC, id DESC")
    fun observeActive(uid: String): Flow<List<PaymentEntity>>

    @Query("SELECT * FROM payments WHERE userId = :uid AND customerId = :customerId AND (deletedAt IS NULL OR deletedAt = 0) ORDER BY date DESC, id DESC")
    fun observeByCustomer(uid: String, customerId: Long): Flow<List<PaymentEntity>>

    @Query("SELECT COUNT(*) FROM payments WHERE userId = :uid AND (deletedAt IS NULL OR deletedAt = 0)")
    suspend fun countActive(uid: String): Int

    @Query("SELECT * FROM payments WHERE userId = :uid AND (deletedAt IS NULL OR deletedAt = 0)")
    suspend fun getAllActive(uid: String): List<PaymentEntity>
}

@Dao
interface InvoiceDao {
    @Query("SELECT * FROM invoices WHERE userId = :uid AND (deletedAt IS NULL OR deletedAt = 0) ORDER BY date DESC, id DESC")
    fun observeActive(uid: String): Flow<List<InvoiceEntity>>

    @Query("SELECT COUNT(*) FROM invoices WHERE userId = :uid AND (deletedAt IS NULL OR deletedAt = 0)")
    suspend fun countActive(uid: String): Int
}

@Dao
interface FinanceEntryDao {
    @Query("SELECT * FROM finance_income WHERE userId = :uid AND (deletedAt IS NULL OR deletedAt = 0) ORDER BY date DESC, id DESC")
    fun observeActive(uid: String): Flow<List<FinanceEntryEntity>>

    @Query("SELECT * FROM finance_income WHERE userId = :uid AND type = :type AND (deletedAt IS NULL OR deletedAt = 0) ORDER BY date DESC, id DESC")
    fun observeByType(uid: String, type: String): Flow<List<FinanceEntryEntity>>

    @Query("SELECT COUNT(*) FROM finance_income WHERE userId = :uid AND (deletedAt IS NULL OR deletedAt = 0)")
    suspend fun countActive(uid: String): Int
}

@Dao
interface SettingsDao {
    @Query("SELECT * FROM settings WHERE userId = :uid AND (deletedAt IS NULL OR deletedAt = 0) LIMIT 1")
    fun observeSettings(uid: String): Flow<SettingsEntity?>

    @Query("SELECT * FROM payment_methods WHERE userId = :uid AND (deletedAt IS NULL OR deletedAt = 0) ORDER BY id ASC")
    fun observePaymentMethods(uid: String): Flow<List<PaymentMethodEntity>>

    @Query("SELECT * FROM invoice_counter WHERE userId = :uid LIMIT 1")
    suspend fun getInvoiceCounter(uid: String): InvoiceCounterEntity?
}

@Dao
interface TradeRecordDao {
    @Query("SELECT * FROM trade_records WHERE userId = :uid AND entityType = :entityType AND (deletedAt IS NULL OR deletedAt = 0) ORDER BY modifiedAt DESC")
    fun observeByEntityType(uid: String, entityType: String): Flow<List<TradeRecordEntity>>

    @Query("SELECT COUNT(*) FROM trade_records WHERE userId = :uid AND (deletedAt IS NULL OR deletedAt = 0)")
    suspend fun countActive(uid: String): Int
}

@Dao
interface SyncAuditDao {
    @Query("SELECT COUNT(*) FROM sync_outbox WHERE uid = :uid AND state IN ('pending', 'sending')")
    fun observePendingOutboxCount(uid: String): Flow<Int>

    @Query("SELECT COUNT(*) FROM sync_outbox WHERE uid = :uid")
    suspend fun countOutbox(uid: String): Int

    @Query("SELECT COUNT(*) FROM sync_tombstones WHERE uid = :uid")
    suspend fun countTombstones(uid: String): Int

    @Query("SELECT * FROM sync_device_cursors WHERE uid = :uid LIMIT 1")
    suspend fun getCursor(uid: String): SyncDeviceCursorEntity?

    @Query("SELECT * FROM sync_state WHERE uid = :uid LIMIT 1")
    fun observeState(uid: String): Flow<SyncStateEntity?>

    @Query("SELECT DISTINCT userId FROM customers UNION SELECT DISTINCT userId FROM debts UNION SELECT DISTINCT userId FROM payments UNION SELECT DISTINCT userId FROM finance_income UNION SELECT DISTINCT userId FROM settings")
    suspend fun getAllUserIds(): List<String>
}
