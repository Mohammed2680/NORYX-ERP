package com.debts.android

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import com.debts.android.coreledger.data.ComposeMigrationFlags
import com.debts.android.coreledger.data.CoreLedgerCalculations
import com.debts.android.coreledger.data.CoreLedgerRepository
import com.debts.android.coreledger.data.CustomerAccountStatus
import com.debts.android.coreledger.data.CustomerFilter
import com.debts.android.coreledger.data.CustomerSort
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [35])
class Phase2CoreLedgerTest {

    private fun tx(
        id: Int,
        customerId: Int,
        type: String,
        amount: Double,
        currency: String,
        date: String,
        discount: Double = 0.0,
        dueDate: String = "",
        time: String = "10:00"
    ) = NativeTransaction(
        id = id,
        customerId = customerId,
        customerName = "Customer $customerId",
        amount = amount,
        reason = "op-$id",
        date = date,
        time = time,
        discount = discount,
        dueDate = dueDate,
        invoiceType = if (type == "debt") "credit" else "",
        type = type,
        currencyCode = currency
    )

    @Test
    fun `multi-currency balances isolate currencies and never cancel across customers`() {
        val c1 = NativeCustomer(1, "أحمد", "771000001", 0.0, "", "")
        val c2 = NativeCustomer(2, "سالم", "771000002", 0.0, "", "")
        val txs = listOf(
            // Customer 1 owes 1000 YER (1200 - 200 discount) and overpaid 50 USD
            tx(1, 1, "debt", 1200.0, "YER", "2026-12-10", discount = 200.0),
            tx(2, 1, "payment", 50.0, "USD", "2026-12-11"),
            // Customer 2 owes 200 USD (must NOT be reduced by Customer 1's USD credit)
            tx(3, 2, "debt", 200.0, "USD", "2026-12-12")
        )
        val nowMs = CoreLedgerCalculations.transactionTimeMs("2026-12-12", "12:00")
        val s1 = CoreLedgerCalculations.summarizeCustomer(c1, txs.filter { it.customerId == 1 }, "YER", nowMs)
        val s2 = CoreLedgerCalculations.summarizeCustomer(c2, txs.filter { it.customerId == 2 }, "YER", nowMs)

        assertEquals(1000.0, s1.balancesByCurrency["YER"]!!, 0.0001)
        assertEquals(-50.0, s1.balancesByCurrency["USD"]!!, 0.0001)
        assertEquals(1000.0, s1.outstandingByCurrency["YER"]!!, 0.0001)
        assertFalse(s1.outstandingByCurrency.containsKey("USD"))

        val metrics = CoreLedgerCalculations.buildDashboardMetrics(listOf(s1, s2), txs, "YER")
        val slides = metrics.currencySlides.associate { it.code to it.amount }
        assertEquals(1000.0, slides["YER"]!!, 0.0001)
        assertEquals(200.0, slides["USD"]!!, 0.0001)
        // Priority order: YER, SAR, USD
        assertEquals(listOf("YER", "USD"), metrics.currencySlides.map { it.code })
    }

    @Test
    fun `currency carousel prioritizes YER SAR USD then earliest transaction then alpha`() {
        val txs = listOf(
            tx(1, 1, "debt", 100.0, "EUR", "2026-12-01"),
            tx(2, 1, "debt", 100.0, "AED", "2026-12-02"),
            tx(3, 1, "debt", 100.0, "USD", "2026-12-03"),
            tx(4, 1, "debt", 100.0, "SAR", "2026-12-04"),
            tx(5, 1, "debt", 100.0, "YER", "2026-12-05")
        )
        val ordered = CoreLedgerCalculations.orderCurrencySlides(
            receivableByCurrency = mapOf("EUR" to 10.0, "AED" to 10.0, "USD" to 10.0, "SAR" to 10.0, "YER" to 10.0),
            transactions = txs,
            defaultCurrencyCode = "YER"
        )
        assertEquals(listOf("YER", "SAR", "USD", "EUR", "AED"), ordered.map { it.code })
    }

    @Test
    fun `status badges and filters match customers js parity including partial payments and FIFO overdue`() {
        val nowMs = CoreLedgerCalculations.transactionTimeMs("2026-12-19", "12:00")
        val lateCust = NativeCustomer(1, "متأخر", "", 0.0, "", "")
        val partialCust = NativeCustomer(2, "جزئي", "", 0.0, "", "")
        val settledCust = NativeCustomer(3, "مسدد", "", 0.0, "", "")
        val emptyCust = NativeCustomer(4, "جديد", "", 0.0, "", "")

        val lateTx = listOf(tx(1, 1, "debt", 500.0, "SAR", "2026-12-01", dueDate = "2026-12-05"))
        val partialTx = listOf(
            tx(2, 2, "debt", 500.0, "SAR", "2026-12-19", time = "09:00", dueDate = "2026-12-30"),
            tx(3, 2, "payment", 200.0, "SAR", "2026-12-19", time = "10:00")
        )
        val settledTx = listOf(
            tx(4, 3, "debt", 300.0, "SAR", "2026-12-10"),
            tx(5, 3, "payment", 300.0, "SAR", "2026-12-11")
        )

        val summaries = listOf(
            CoreLedgerCalculations.summarizeCustomer(lateCust, lateTx, "SAR", nowMs),
            CoreLedgerCalculations.summarizeCustomer(partialCust, partialTx, "SAR", nowMs),
            CoreLedgerCalculations.summarizeCustomer(settledCust, settledTx, "SAR", nowMs),
            CoreLedgerCalculations.summarizeCustomer(emptyCust, emptyList(), "SAR", nowMs)
        )

        assertEquals(CustomerAccountStatus.LATE, summaries[0].status)
        assertEquals(CustomerAccountStatus.PARTIAL, summaries[1].status)
        assertEquals(CustomerAccountStatus.SETTLED, summaries[2].status)
        assertEquals(CustomerAccountStatus.NONE, summaries[3].status)

        // DEBTOR filter includes both LATE and PARTIAL (both have outstanding > 0)
        val debtors = CoreLedgerCalculations.filterAndSortCustomers(summaries, "", CustomerFilter.DEBTOR, CustomerSort.AMOUNT_DESC)
        assertEquals(listOf(1, 2), debtors.map { it.customer.id })

        // PAID filter matches customers.js:165 (hasPayments: PARTIAL and SETTLED)
        val paid = CoreLedgerCalculations.filterAndSortCustomers(summaries, "", CustomerFilter.PAID, CustomerSort.RECENT)
        assertEquals(setOf(2, 3), paid.map { it.customer.id }.toSet())
    }

    @Test
    fun `western digit normalization parses Arabic-Indic and Persian decimal inputs`() {
        assertEquals("1234.50", "١٢٣٤.٥٠".toWesternDigitsText())
        assertEquals(1234.5, "١٢٣٤٫٥٠".toWesternDoubleOrNull()!!, 0.0001)
        assertEquals(9876.25, "۹۸۷۶.۲۵".toWesternDoubleOrNull()!!, 0.0001)
    }

    @Test
    fun `compose migration flag defaults to false and persists changes`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        assertFalse(ComposeMigrationFlags.isCoreLedgerEnabled(context))
        ComposeMigrationFlags.setCoreLedgerEnabled(context, true)
        assertTrue(ComposeMigrationFlags.isCoreLedgerEnabled(context))
        ComposeMigrationFlags.setCoreLedgerEnabled(context, false)
        assertFalse(ComposeMigrationFlags.isCoreLedgerEnabled(context))
    }

    @Test
    fun `core ledger repository routes writes through SyncMutationRepository outbox and keeps Debts db at v23`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        var flushCalls = 0
        val repo = CoreLedgerRepository(
            context = context,
            userIdProvider = { "uid_phase2_test" },
            syncFlushCallback = { flushCalls++; true }
        )
        try {
            assertTrue(repo.addCustomer("محمد خالد", "771234567", "صنعاء", "عميل تحقق"))
            val snap1 = repo.loadSnapshot()
            assertEquals(DatabaseHelper.DB_VERSION, snap1.paritySnapshot.dbVersion)
            assertEquals(1, snap1.customers.size)
            assertTrue("Expected outbox event for customer add", snap1.paritySnapshot.pendingOutboxCount >= 1)

            val cid = snap1.customers.first().id
            assertTrue(repo.addDebt(cid, 1000.0, 100.0, "فاتورة تجريبية", "2026-12-19", "10:30", "2026-12-25", "credit", "SAR"))
            assertTrue(repo.addPayment(cid, 400.0, "دفعة أولى", "2026-12-19", "11:00", "SAR"))

            val snap2 = repo.loadSnapshot()
            val summary = snap2.summaries.first()
            assertEquals(500.0, summary.balancesByCurrency["SAR"]!!, 0.0001)
            assertEquals(CustomerAccountStatus.PARTIAL, summary.status)
            assertEquals(23, snap2.paritySnapshot.dbVersion)
            assertTrue(snap2.paritySnapshot.balancedMatches)
            assertTrue("Expected outbox events for customer+debt+payment", snap2.paritySnapshot.pendingOutboxCount >= 3)

            // Deleting customer creates tombstone & hides it without dropping DB version
            assertTrue(repo.deleteCustomer(cid))
            val snap3 = repo.loadSnapshot()
            assertEquals(0, snap3.customers.size)
            assertEquals(0, snap3.paritySnapshot.customerCountDb)
            assertEquals(23, snap3.paritySnapshot.dbVersion)
        } finally {
            repo.close()
        }
    }
}
