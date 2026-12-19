package com.debts.android

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import com.debts.android.coreledger.data.ComposeMigrationFlags
import com.debts.android.coreledger.data.CoreLedgerRepository
import com.debts.android.phase3.data.Phase3Repository
import com.debts.android.phase4.Phase4ParityQaRunner
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [35])
class Phase4ParityQaTest {

    @Test
    fun `all rollout flags default off and emergency rollback resets everything synchronously`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val initial = ComposeMigrationFlags.snapshot(context)
        assertFalse(initial.coreLedgerEnabled)
        assertFalse(initial.financeEnabled)
        assertFalse(initial.tradeEnabled)
        assertFalse(initial.exportsEnabled)
        assertFalse(initial.anyEnabled)

        ComposeMigrationFlags.setModuleEnabled(context, ComposeMigrationFlags.RolloutModule.CORE_LEDGER, true)
        ComposeMigrationFlags.setModuleEnabled(context, ComposeMigrationFlags.RolloutModule.FINANCE, true)
        ComposeMigrationFlags.setModuleEnabled(context, ComposeMigrationFlags.RolloutModule.TRADE, true)
        ComposeMigrationFlags.setModuleEnabled(context, ComposeMigrationFlags.RolloutModule.EXPORTS, true)

        val enabled = ComposeMigrationFlags.snapshot(context)
        assertTrue(enabled.coreLedgerEnabled)
        assertTrue(enabled.financeEnabled)
        assertTrue(enabled.tradeEnabled)
        assertTrue(enabled.exportsEnabled)
        assertTrue(enabled.anyEnabled)

        ComposeMigrationFlags.rollbackAllToLegacy(context, reason = "unit_test_rollback", rollbackAtMs = 12345L)
        val afterRollback = ComposeMigrationFlags.snapshot(context)
        assertFalse(afterRollback.coreLedgerEnabled)
        assertFalse(afterRollback.financeEnabled)
        assertFalse(afterRollback.tradeEnabled)
        assertFalse(afterRollback.exportsEnabled)
        assertFalse(afterRollback.anyEnabled)
        assertEquals(12345L, afterRollback.lastRollbackMs)
        assertEquals("unit_test_rollback", afterRollback.lastRollbackReason)
    }

    @Test
    fun `sync mutation repository closes cleanly via Closeable`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val uid = "phase4-closeable-user"
        val inserted = SyncMutationRepository(context) { uid }.use { repo ->
            repo.addCustomer("عميل اختبار", "770000111", 0.0, "صنعاء", "closeable test")
        }
        assertTrue(inserted > 0L)
    }

    @Test
    fun `full parity QA runner passes critical checks and preserves live DB v23`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val uid = "phase4-qa-user"
        val ledgerRepo = CoreLedgerRepository(context, userIdProvider = { uid }, syncFlushCallback = { true })
        val phase3Repo = Phase3Repository(context, userIdProvider = { uid }, syncFlushCallback = { true })
        try {
            assertTrue(ledgerRepo.addCustomer("أحمد QA", "771112223", "", ""))
            val customerId = ledgerRepo.loadSnapshot().customers.first().id
            assertTrue(ledgerRepo.addDebt(customerId, 5000.0, 500.0, "فاتورة", "2026-12-18", "10:00", "", "credit", "YER"))
            assertTrue(ledgerRepo.addPayment(customerId, 1000.0, "دفعة", "2026-12-18", "11:00", "YER"))

            assertTrue(phase3Repo.addFinanceEntry("income", 2000.0, "مبيعات", "دخل", "2026-12-18", "09:00", "", "", "YER"))
            assertTrue(phase3Repo.addFinanceEntry("expense", 400.0, "مصروف", "إيجار", "2026-12-18", "09:30", "", "", "YER"))
            assertTrue(phase3Repo.addFinanceEntry("saving", 300.0, "الحصالة", "ادخار", "2026-12-18", "09:45", "", "هدف", "YER"))

            assertTrue(phase3Repo.saveSupplier("sup_qa", "مورد QA", "772223334", ""))
            assertTrue(phase3Repo.saveProduct("prd_ok", "أرز QA", "كيس", 5.0, 100.0, "SAR", 70.0, "SAR"))
            assertTrue(phase3Repo.saveProduct("prd_cross", "زيت QA", "علبة", 4.0, 12.0, "USD", 3200.0, "YER"))
            assertTrue(
                phase3Repo.savePurchase(
                    recordId = "pur_missing_qa",
                    supplierId = "sup_deleted_qa",
                    supplierName = "",
                    productId = "prd_ok",
                    productName = "أرز QA",
                    qty = 2.0,
                    unitCost = 70.0,
                    currencyCode = "SAR",
                    date = "2026-12-18",
                    notes = ""
                )
            )
            assertTrue(
                phase3Repo.saveVoucher(
                    recordId = "vch_qa",
                    supplierId = "sup_qa",
                    supplierName = "مورد QA",
                    amount = 250.0,
                    currencyCode = "SAR",
                    date = "2026-12-18",
                    time = "12:00",
                    description = "سند صرف QA",
                    voucherType = "payment"
                )
            )

            val runner = Phase4ParityQaRunner(context, userIdProvider = { uid })
            val report = runner.runAll(defaultCurrencyCode = "YER", recordInFlags = true)

            assertTrue("Expected no FAIL checks, got: ${report.checks}", report.allCriticalPassed)
            assertEquals(23, report.dbVersion)
            assertNotNull(report.backupSha256)

            val byId = report.checks.associateBy { it.id }
            assertEquals(Phase4ParityQaRunner.CheckStatus.PASS, byId["db_v23_preflight"]?.status)
            assertEquals(Phase4ParityQaRunner.CheckStatus.PASS, byId["core_ledger_counts"]?.status)
            assertEquals(Phase4ParityQaRunner.CheckStatus.PASS, byId["finance_policy"]?.status)
            assertEquals(Phase4ParityQaRunner.CheckStatus.WARN, byId["trade_integrity"]?.status)
            assertEquals(Phase4ParityQaRunner.CheckStatus.PASS, byId["xlsx_rtl_export"]?.status)
            assertEquals(Phase4ParityQaRunner.CheckStatus.PASS, byId["sync_outbox_health"]?.status)
            assertEquals(Phase4ParityQaRunner.CheckStatus.PASS, byId["backup_v3_roundtrip"]?.status)

            val flags = ComposeMigrationFlags.snapshot(context)
            assertTrue(flags.qaPassed)
            assertFalse(flags.anyEnabled) // QA never auto-enables rollout flags!

            // Confirm live Debts.db remains v23.
            val dbCheck = DatabaseHelper(context)
            try {
                assertEquals(23, dbCheck.readableDatabase.version)
            } finally {
                dbCheck.close()
            }
        } finally {
            phase3Repo.close()
            ledgerRepo.close()
        }
    }

    @Test
    fun `auto backup manager writes valid noryx full v3 file and closes database`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val uid = "phase4-backup-user"
        val repo = CoreLedgerRepository(context, userIdProvider = { uid }, syncFlushCallback = { true })
        try {
            assertTrue(repo.addCustomer("خالد نسخة", "775556667", "", ""))
        } finally {
            repo.close()
        }

        val result = AutoBackupManager.createLocalSnapshot(context, uid)
        assertNotNull(result)
        val json = JSONObject(result!!.file.readText(Charsets.UTF_8))
        assertEquals("noryx.full.v3", json.optString("schema"))
        assertEquals(3, json.optInt("version"))
        assertEquals(uid, json.optString("userId"))
        assertTrue(json.optJSONArray("customers")!!.length() >= 1)
        assertNotNull(json.optJSONArray("debts"))
        assertNotNull(json.optJSONArray("payments"))
        assertNotNull(json.optJSONArray("invoices"))
        assertNotNull(json.optJSONArray("financeEntries"))
        assertNotNull(json.optJSONArray("paymentMethods"))
        assertNotNull(json.optJSONArray("tradeRecords"))
        assertNotNull(json.optJSONObject("settings"))
    }
}
