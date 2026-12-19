package com.debts.android

import android.content.Context
import androidx.test.core.app.ApplicationProvider
import com.debts.android.coreledger.data.ComposeMigrationFlags
import com.debts.android.coreledger.data.CoreLedgerCustomerSummary
import com.debts.android.coreledger.data.CustomerAccountStatus
import com.debts.android.domain.InventoryProfitMath
import com.debts.android.phase3.data.FinanceEntryItem
import com.debts.android.phase3.data.Phase3Calculations
import com.debts.android.phase3.data.Phase3ExportBuilder
import com.debts.android.phase3.data.Phase3Repository
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import java.io.ByteArrayInputStream
import java.util.Calendar
import java.util.TimeZone
import java.util.zip.ZipInputStream

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [35])
class Phase3TradeFinanceExportTest {

    private fun readSheetXml(xlsxBytes: ByteArray): String {
        ZipInputStream(ByteArrayInputStream(xlsxBytes)).use { zis ->
            var entry = zis.nextEntry
            while (entry != null) {
                if (entry.name == "xl/worksheets/sheet1.xml") {
                    return zis.readBytes().toString(Charsets.UTF_8)
                }
                entry = zis.nextEntry
            }
        }
        error("xl/worksheets/sheet1.xml missing in exported .xlsx")
    }

    @Test
    fun `locked 1 missing supplier on purchase is flagged and edited safely`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val uid = "phase3-test-user-1"
        val repo = Phase3Repository(
            context = context,
            userIdProvider = { uid },
            syncFlushCallback = { true }
        )
        try {
            // Save a purchase pointing to a non-existent/deleted supplierId.
            val saved = repo.savePurchase(
                recordId = "pur_missing_sup",
                supplierId = "sup_deleted_999",
                supplierName = "",
                productId = "prd_1",
                productName = "سكر",
                qty = 4.0,
                unitCost = 2500.0,
                currencyCode = "YER",
                date = "2026-12-15",
                notes = "legacy row"
            )
            assertTrue(saved)

            val snap1 = repo.loadSnapshot("YER")
            val pur1 = snap1.purchases.first { it.recordId == "pur_missing_sup" }
            assertTrue(pur1.supplierMissing)
            assertEquals("مورد محذوف / غير موجود", pur1.supplierName)
            assertEquals(1, snap1.parity.missingSupplierPurchases)

            // Re-edit safely preserving the missing supplierId without crashing.
            val edited = repo.savePurchase(
                recordId = "pur_missing_sup",
                supplierId = "sup_deleted_999",
                supplierName = "",
                productId = "prd_1",
                productName = "سكر",
                qty = 5.0,
                unitCost = 2500.0,
                currencyCode = "YER",
                date = "2026-12-16",
                notes = "edited safely"
            )
            assertTrue(edited)

            val snap2 = repo.loadSnapshot("YER")
            val pur2 = snap2.purchases.first { it.recordId == "pur_missing_sup" }
            assertEquals(5.0, pur2.qty, 0.0001)
            assertEquals(12500.0, pur2.total, 0.0001)
            assertTrue(pur2.supplierMissing)
            assertEquals(23, snap2.dbVersion)
        } finally {
            repo.close()
        }
    }

    @Test
    fun `locked 2 payment voucher mirrors automatically into finance_income as read-only`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val uid = "phase3-test-user-2"
        val repo = Phase3Repository(
            context = context,
            userIdProvider = { uid },
            syncFlushCallback = { true }
        )
        try {
            assertTrue(repo.saveSupplier("sup_abc", "مؤسسة النور", "770001122", ""))
            assertTrue(
                repo.saveVoucher(
                    recordId = "vch_mirror_1",
                    supplierId = "sup_abc",
                    supplierName = "مؤسسة النور",
                    amount = 350.0,
                    currencyCode = "SAR",
                    date = "2026-12-18",
                    time = "11:20",
                    description = "دفعة للمورد",
                    voucherType = "payment"
                )
            )

            val snap = repo.loadSnapshot("YER")
            val mirrored = snap.financeEntries.firstOrNull { it.sourceType == "trade_voucher" && it.sourceSyncId == "vch_mirror_1" }
            assertTrue("Expected payment voucher to mirror into finance_income", mirrored != null)
            mirrored!!
            assertTrue(mirrored.linkedVoucher)
            assertTrue(mirrored.isReadOnly)
            assertEquals("expense", mirrored.type)
            assertEquals(350.0, mirrored.amount, 0.0001)
            assertEquals("SAR", mirrored.currencyCode)
            assertEquals(1, snap.parity.mirroredVoucherExpenses)

            // Confirm mirrored voucher expense is protected from direct manual delete/edit.
            assertFalse(repo.deleteFinanceEntry(mirrored.id))
            assertFalse(
                repo.updateFinanceEntry(
                    id = mirrored.id,
                    type = "expense",
                    amount = 999.0,
                    category = "x",
                    description = "tamper",
                    date = "2026-12-18",
                    time = "11:20",
                    notes = "",
                    goal = "",
                    currencyCode = "SAR"
                )
            )
        } finally {
            repo.close()
        }
    }

    @Test
    fun `locked 3 saving stays subtracted from balance per currency`() {
        val entries = listOf(
            FinanceEntryItem(1, "s1", "income", 1000.0, "YER", "راتب", "", "", "", "2026-12-10", "09:00", 1L, false, false, "", "", ""),
            FinanceEntryItem(2, "s2", "expense", 250.0, "YER", "طعام", "", "", "", "2026-12-11", "12:00", 2L, false, false, "", "", ""),
            FinanceEntryItem(3, "s3", "saving", 150.0, "YER", "الحصالة", "", "", "هدف", "2026-12-12", "15:00", 3L, false, false, "", "", ""),
            FinanceEntryItem(4, "s4", "income", 200.0, "USD", "عمل", "", "", "", "2026-12-12", "16:00", 4L, false, false, "", "", ""),
            FinanceEntryItem(5, "s5", "saving", 50.0, "USD", "الحصالة", "", "", "ادخار", "2026-12-12", "17:00", 5L, false, false, "", "", "")
        )
        val summary = Phase3Calculations.summarizeFinance(
            entries = entries,
            defaultCurrencyCode = "YER",
            nowMillis = Calendar.getInstance(TimeZone.getTimeZone("Asia/Riyadh")).apply {
                set(2026, Calendar.DECEMBER, 15, 10, 0, 0)
            }.timeInMillis,
            timeZone = TimeZone.getTimeZone("Asia/Riyadh")
        )
        assertEquals(600.0, summary.totalSummary.balance["YER"]!!, 0.0001)
        assertEquals(150.0, summary.totalSummary.saving["YER"]!!, 0.0001)
        assertEquals(150.0, summary.totalSummary.balance["USD"]!!, 0.0001)
        assertEquals(2, summary.savingGoalsCount)
    }

    @Test
    fun `locked 4 month and day boundaries follow device local timezone`() {
        // 2026-11-30 21:30 UTC == 2026-12-01 00:30 Asia/Riyadh (UTC+3).
        val utcCal = Calendar.getInstance(TimeZone.getTimeZone("UTC")).apply {
            set(2026, Calendar.NOVEMBER, 30, 21, 30, 0)
            set(Calendar.MILLISECOND, 0)
        }
        val instant = utcCal.timeInMillis
        val entries = listOf(
            FinanceEntryItem(1, "nov", "income", 100.0, "SAR", "Nov", "", "", "", "2026-11-30", "23:59", 1L, false, false, "", "", ""),
            FinanceEntryItem(2, "dec", "income", 400.0, "SAR", "Dec", "", "", "", "2026-12-01", "00:15", 2L, false, false, "", "", "")
        )
        val riyadhSummary = Phase3Calculations.summarizeFinance(
            entries = entries,
            defaultCurrencyCode = "SAR",
            nowMillis = instant,
            timeZone = TimeZone.getTimeZone("Asia/Riyadh")
        )
        assertEquals("2026-12", riyadhSummary.localYearMonth)
        assertEquals("2026-12-01", riyadhSummary.localDate)
        assertEquals(400.0, riyadhSummary.monthSummary.income["SAR"]!!, 0.0001)
        assertEquals(400.0, riyadhSummary.todaySummary.income["SAR"]!!, 0.0001)
    }

    @Test
    fun `locked 5 expected profit flags cross-currency mismatch and computes matched currencies`() {
        val rows = listOf(
            Phase3Calculations.RawTradeRow(
                entityType = "products",
                recordId = "p_match",
                payload = JSONObject().put("name", "أرز").put("unit", "كيس").put("sellPrice", 100.0).put("currencyCode", "SAR").put("stock", 10.0),
                createdAt = 1L, modifiedAt = 1L, deletedAt = null
            ),
            Phase3Calculations.RawTradeRow(
                entityType = "purchases",
                recordId = "pur_match",
                payload = JSONObject().put("productId", "p_match").put("qty", 10.0).put("unitCost", 70.0).put("currencyCode", "SAR"),
                createdAt = 1L, modifiedAt = 2L, deletedAt = null
            ),
            Phase3Calculations.RawTradeRow(
                entityType = "products",
                recordId = "p_mismatch",
                payload = JSONObject().put("name", "زيت").put("unit", "علبة").put("sellPrice", 10.0).put("currencyCode", "USD").put("stock", 5.0),
                createdAt = 1L, modifiedAt = 1L, deletedAt = null
            ),
            Phase3Calculations.RawTradeRow(
                entityType = "purchases",
                recordId = "pur_mismatch",
                payload = JSONObject().put("productId", "p_mismatch").put("qty", 5.0).put("unitCost", 3500.0).put("currencyCode", "YER"),
                createdAt = 1L, modifiedAt = 2L, deletedAt = null
            )
        )
        val parsed = Phase3Calculations.parseTradeRows(rows, "YER")
        val matched = parsed.products.first { it.recordId == "p_match" }.profitResult
        val mismatched = parsed.products.first { it.recordId == "p_mismatch" }.profitResult

        assertTrue(matched is InventoryProfitMath.ExpectedProfitResult.Value)
        assertEquals(300.0, (matched as InventoryProfitMath.ExpectedProfitResult.Value).amount, 0.0001)

        assertTrue(mismatched is InventoryProfitMath.ExpectedProfitResult.CurrencyMismatch)
        mismatched as InventoryProfitMath.ExpectedProfitResult.CurrencyMismatch
        assertEquals("USD", mismatched.sellCurrency)
        assertEquals("YER", mismatched.costCurrency)
    }

    @Test
    fun `locked 6 xlsx exports emit rightToLeft for Arabic and omit it for English`() {
        val dummyCustomer = CoreLedgerCustomerSummary(
            customer = NativeCustomer(1, "خالد & سالم", "771234567", 0.0, "", ""),
            balancesByCurrency = mapOf("YER" to 5000.0),
            outstandingByCurrency = mapOf("YER" to 5000.0),
            paymentTotalsByCurrency = mapOf("YER" to 1000.0),
            hasPayments = true,
            hasPartialPayment = true,
            status = CustomerAccountStatus.PARTIAL,
            isLate = false,
            lastTransaction = null,
            lastActivityMs = 0L,
            outstandingSortTotal = 5000.0
        )
        val finEntries = listOf(
            FinanceEntryItem(1, "f1", "income", 1000.0, "YER", "مبيعات", "بيع نقدي", "", "", "2026-12-18", "10:00", 1L, false, false, "", "", ""),
            FinanceEntryItem(2, "f2", "saving", 200.0, "YER", "الحصالة", "إيداع", "", "ادخار", "2026-12-18", "11:00", 2L, false, false, "", "", "")
        )
        val finSummary = Phase3Calculations.summarizeFinance(finEntries, "YER")
        val products = Phase3Calculations.parseTradeRows(
            listOf(
                Phase3Calculations.RawTradeRow(
                    "products", "p1",
                    JSONObject().put("name", "زيت").put("sellPrice", 10.0).put("currencyCode", "USD").put("stock", 3.0).put("costPrice", 3000.0).put("costCurrencyCode", "YER"),
                    1L, 1L, null
                )
            ),
            "YER"
        ).products

        val custArXml = readSheetXml(Phase3ExportBuilder.buildCustomerBalancesXlsx(listOf(dummyCustomer), english = false))
        val custEnXml = readSheetXml(Phase3ExportBuilder.buildCustomerBalancesXlsx(listOf(dummyCustomer), english = true))
        assertTrue(custArXml.contains("""rightToLeft="1""""))
        assertTrue(custArXml.contains("خالد &amp; سالم"))
        assertFalse(custEnXml.contains("""rightToLeft="1""""))

        val finArXml = readSheetXml(Phase3ExportBuilder.buildFinanceLedgerXlsx(finEntries, finSummary, english = false))
        val finEnXml = readSheetXml(Phase3ExportBuilder.buildFinanceLedgerXlsx(finEntries, finSummary, english = true))
        assertTrue(finArXml.contains("""rightToLeft="1""""))
        assertTrue(finArXml.contains("الحصالة"))
        assertFalse(finEnXml.contains("""rightToLeft="1""""))

        val invArXml = readSheetXml(Phase3ExportBuilder.buildInventoryProfitXlsx(products, english = false))
        val invEnXml = readSheetXml(Phase3ExportBuilder.buildInventoryProfitXlsx(products, english = true))
        assertTrue(invArXml.contains("""rightToLeft="1""""))
        assertTrue(invArXml.contains("اختلاف عملة"))
        assertFalse(invEnXml.contains("""rightToLeft="1""""))
        assertTrue(invEnXml.contains("Currency mismatch"))
    }

    @Test
    fun `compose migration flag remains default off after phase 3`() {
        val context = ApplicationProvider.getApplicationContext<Context>()
        assertFalse(ComposeMigrationFlags.isCoreLedgerEnabled(context))
    }
}
