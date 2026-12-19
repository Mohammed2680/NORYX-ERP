package com.debts.android

import android.content.ContentValues
import android.content.Context
import android.database.sqlite.SQLiteDatabase
import androidx.test.core.app.ApplicationProvider
import com.debts.android.data.room.NoryxDatabase
import com.debts.android.data.room.NoryxMigrationPreflight
import com.debts.android.domain.FinanceSummaryPolicy
import com.debts.android.domain.InventoryProfitMath
import com.debts.android.export.NoryxXlsxWriter
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import java.io.ByteArrayInputStream
import java.io.File
import java.util.Calendar
import java.util.TimeZone
import java.util.zip.ZipInputStream

@RunWith(RobolectricTestRunner::class)
@Config(sdk = [35])
class Phase1MigrationTest {

    @Test
    fun `preflight migrates realistic Debts db v23 copy to Room v24 with zero data loss`() = runTest {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val helper = DatabaseHelper(context)
        val sql = helper.writableDatabase
        try {
            // Seed multi-user, multi-currency, legacy, trade, and dirty outbox rows
            val c1 = sql.insertOrThrow("customers", null, ContentValues().apply {
                put("userId", "uid_alpha"); put("name", "محمد أحمد"); put("phone", "771234567")
                put("amount", 0.0); put("syncId", "cust-sync-1")
            })
            sql.insertOrThrow("customers", null, ContentValues().apply {
                put("userId", DatabaseHelper.LEGACY_USER_ID); put("name", "Legacy Customer")
                put("amount", 50.0); put("syncId", "") // intentionally blank to verify backfill
            })
            sql.insertOrThrow("debts", null, ContentValues().apply {
                put("userId", "uid_alpha"); put("customerId", c1); put("amount", 1500.5)
                put("currencyCode", "SAR"); put("date", "2026-12-01"); put("syncId", "debt-sync-1")
            })
            sql.insertOrThrow("debts", null, ContentValues().apply {
                put("userId", "uid_alpha"); put("customerId", c1); put("amount", 200.0)
                put("currencyCode", "USD"); put("date", "2026-12-02"); put("syncId", "debt-sync-2")
            })
            sql.insertOrThrow("payments", null, ContentValues().apply {
                put("userId", "uid_alpha"); put("customerId", c1); put("amount", 500.0)
                put("currencyCode", "SAR"); put("date", "2026-12-03"); put("syncId", "pay-sync-1")
            })
            sql.insertOrThrow("finance_income", null, ContentValues().apply {
                put("userId", "uid_alpha"); put("type", "expense"); put("amount", 120.0)
                put("currencyCode", "SAR"); put("sourceType", "trade_voucher"); put("sourceSyncId", "v1")
                put("date", "2026-12-04"); put("syncId", "fin-sync-1")
            })
            sql.insertOrThrow("trade_records", null, ContentValues().apply {
                put("userId", "uid_alpha"); put("entityType", "sales"); put("recordId", "s-101")
                put("payload", """{"id":"s-101","total":300}""")
            })
            sql.insertOrThrow("sync_outbox", null, ContentValues().apply {
                put("eventId", "evt-pending-1"); put("uid", "uid_alpha"); put("entityType", "debt")
                put("operation", "UPSERT"); put("recordSyncId", "debt-sync-1"); put("aggregateId", "debt-sync-1")
                put("payloadJson", "{}"); put("modifiedAt", 1700000000000L); put("originDeviceId", "dev-1")
                put("state", "pending")
            })
            sql.insertOrThrow("sync_received_events", null, ContentValues().apply {
                put("eventId", "evt-rx-1"); put("uid", "uid_alpha"); put("receivedAt", 1700000000050L)
            })
            sql.insertOrThrow("sync_device_cursors", null, ContentValues().apply {
                put("uid", "uid_alpha"); put("lastModifiedAt", 1700000000050L); put("lastEventId", "evt-rx-1")
            })
            sql.insertOrThrow("sync_state", null, ContentValues().apply {
                put("uid", "uid_alpha"); put("authReady", 1L); put("deviceReady", 1L)
                put("online", 1L); put("listenerState", "connected")
            })
            sql.insertOrThrow("sync_tombstones", null, ContentValues().apply {
                put("entityType", "debt"); put("recordSyncId", "debt-del-9"); put("uid", "uid_alpha")
                put("deletedAt", 1700000000100L); put("modifiedAt", 1700000000100L); put("eventId", "evt-del-9")
            })
        } finally {
            helper.close()
        }

        val liveFile = context.getDatabasePath("Debts.db")
        assertTrue(liveFile.exists())

        val report = NoryxMigrationPreflight.verifyUpgradeOnCopy(context, liveFile)
        assertTrue("Expected preflight pass, got error=${report.error} mismatches=${report.mismatchedUsers}", report.passed)
        assertEquals("ok", report.integrityCheckResult)
        assertNotNull(report.backupFile)
        assertTrue(report.backupSha256?.length == 64)

        // Coexistence guarantee: live Debts.db MUST remain at version 23!
        SQLiteDatabase.openDatabase(liveFile.absolutePath, null, SQLiteDatabase.OPEN_READONLY).use { live ->
            assertEquals(DatabaseHelper.DB_VERSION, live.version)
        }

        // Open a fresh Room copy to verify DAOs, backfilled syncId & preserved sync metadata rows
        val verifyCopy = File(context.filesDir, "verify_daos_copy.db")
        NoryxMigrationPreflight.createAtomicDbCopy(liveFile, context.filesDir, verifyCopy.name)
        val room = NoryxDatabase.openAtPath(context, verifyCopy.absolutePath)
        try {
            assertEquals(1, room.customerDao().countActive("uid_alpha"))
            assertEquals(1, room.customerDao().countActive(DatabaseHelper.LEGACY_USER_ID))
            assertEquals(2, room.debtDao().countActive("uid_alpha"))
            assertEquals(1, room.paymentDao().countActive("uid_alpha"))
            assertEquals(1, room.financeEntryDao().countActive("uid_alpha"))
            assertEquals(1, room.tradeRecordDao().countActive("uid_alpha"))
            assertEquals(1, room.syncAuditDao().observePendingOutboxCount("uid_alpha").first())
            assertEquals(1, room.syncAuditDao().countTombstones("uid_alpha"))

            val legacyCustomer = room.customerDao().observeActive(DatabaseHelper.LEGACY_USER_ID).first().first()
            assertTrue("Blank syncId should be backfilled on upgrade", !legacyCustomer.syncId.isNullOrBlank())

            // Verify PK-rebuilt sync metadata tables preserved their exact rows
            val cursor = room.openHelper.readableDatabase
            cursor.query("SELECT COUNT(*) FROM sync_received_events WHERE eventId='evt-rx-1'").use { c ->
                assertTrue(c.moveToFirst()); assertEquals(1L, c.getLong(0))
            }
            cursor.query("SELECT lastEventId FROM sync_device_cursors WHERE uid='uid_alpha'").use { c ->
                assertTrue(c.moveToFirst()); assertEquals("evt-rx-1", c.getString(0))
            }
            cursor.query("SELECT listenerState FROM sync_state WHERE uid='uid_alpha'").use { c ->
                assertTrue(c.moveToFirst()); assertEquals("connected", c.getString(0))
            }
        } finally {
            room.close()
            verifyCopy.delete()
        }
    }

    @Test
    fun `preflight migrates drifted legacy v23 database missing sync tables and optional columns`() = runTest {
        val context = ApplicationProvider.getApplicationContext<Context>()
        val driftedFile = File(context.filesDir, "drifted_legacy_v23.db")
        driftedFile.delete()
        SQLiteDatabase.openOrCreateDatabase(driftedFile, null).use { db ->
            db.execSQL(
                """
                CREATE TABLE customers(
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL DEFAULT '${DatabaseHelper.LEGACY_USER_ID}',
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
                CREATE TABLE debts(
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL DEFAULT '${DatabaseHelper.LEGACY_USER_ID}',
                    customerId INTEGER,
                    amount REAL,
                    reason TEXT,
                    date TEXT
                )
                """.trimIndent()
            )
            db.execSQL(
                """
                CREATE TABLE payments(
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL DEFAULT '${DatabaseHelper.LEGACY_USER_ID}',
                    customerId INTEGER,
                    amount REAL,
                    reason TEXT,
                    date TEXT
                )
                """.trimIndent()
            )
            val cid = db.insertOrThrow("customers", null, ContentValues().apply {
                put("name", "خالد التميمي"); put("amount", 0.0)
            })
            db.insertOrThrow("debts", null, ContentValues().apply {
                put("customerId", cid); put("amount", 750.0); put("date", "2026-10-01")
            })
            db.insertOrThrow("payments", null, ContentValues().apply {
                put("customerId", cid); put("amount", 250.0); put("date", "2026-10-05")
            })
            db.version = 23
        }

        try {
            val report = NoryxMigrationPreflight.verifyUpgradeOnCopy(context, driftedFile)
            assertTrue("Expected drifted preflight pass, got error=${report.error} mismatches=${report.mismatchedUsers}", report.passed)
            assertEquals("ok", report.integrityCheckResult)
            SQLiteDatabase.openDatabase(driftedFile.absolutePath, null, SQLiteDatabase.OPEN_READONLY).use { live ->
                assertEquals(23, live.version)
            }
        } finally {
            driftedFile.delete()
        }
    }

    @Test
    fun `finance summary policy preserves saving subtraction and uses local timezone`() {
        val riyadh = TimeZone.getTimeZone("Asia/Riyadh") // UTC+3
        // 2026-12-01 00:30:00 in Asia/Riyadh = 2026-11-30 21:30:00 UTC!
        val cal = Calendar.getInstance(riyadh).apply {
            set(2026, Calendar.DECEMBER, 1, 0, 30, 0)
            set(Calendar.MILLISECOND, 0)
        }
        assertEquals("2026-12", FinanceSummaryPolicy.localYearMonth(cal.timeInMillis, riyadh))
        assertEquals("2026-12-01", FinanceSummaryPolicy.localDate(cal.timeInMillis, riyadh))

        val entries = listOf(
            FinanceSummaryPolicy.Entry("income", 1000.0, "SAR", "2026-12-01"),
            FinanceSummaryPolicy.Entry("expense", 300.0, "SAR", "2026-12-10"),
            FinanceSummaryPolicy.Entry("saving", 200.0, "SAR", "2026-12-12"),
            FinanceSummaryPolicy.Entry("income", 100.0, "USD", "2026-11-30")
        )
        val summary = FinanceSummaryPolicy.summarize(entries)
        // Locked Item #3: saving is subtracted from balance
        assertEquals(500.0, summary.balance["SAR"]!!, 0.0001)
        assertEquals(100.0, summary.balance["USD"]!!, 0.0001)

        // Locked Item #4: local month filter includes 2026-12-01 and excludes 2026-11-30
        val decOnly = FinanceSummaryPolicy.filterForLocalMonth(entries, cal.timeInMillis, riyadh)
        assertEquals(3, decOnly.size)
        assertFalse(decOnly.any { it.date == "2026-11-30" })
    }

    @Test
    fun `inventory profit math validates matching currency`() {
        val ok = InventoryProfitMath.expectedProfit(
            stockBalance = 8.0, sellPrice = 120.0, sellCurrencyCode = "SAR",
            averageCost = 80.0, averageCostCurrencyCode = "SAR"
        )
        assertEquals(InventoryProfitMath.ExpectedProfitResult.Value(320.0, "SAR"), ok)

        val mismatch = InventoryProfitMath.expectedProfit(
            stockBalance = 8.0, sellPrice = 120.0, sellCurrencyCode = "YER",
            averageCost = 80.0, averageCostCurrencyCode = "SAR"
        )
        assertEquals(InventoryProfitMath.ExpectedProfitResult.CurrencyMismatch("YER", "SAR"), mismatch)

        val incomplete = InventoryProfitMath.expectedProfit(
            stockBalance = 8.0, sellPrice = 120.0, sellCurrencyCode = "SAR",
            averageCost = null, averageCostCurrencyCode = "SAR"
        )
        assertEquals(InventoryProfitMath.ExpectedProfitResult.IncompleteCost, incomplete)
    }

    @Test
    fun `xlsx writer emits rightToLeft flag for Arabic exports and escapes XML`() {
        val rows = listOf(
            listOf("العميل", "المبلغ"),
            listOf("محمد & علي", 1500.5)
        )
        val rtlBytes = NoryxXlsxWriter.createXlsxBytes(rows, "تقرير", rightToLeft = true)
        val ltrBytes = NoryxXlsxWriter.createXlsxBytes(rows, "Report", rightToLeft = false)

        fun extractSheetXml(bytes: ByteArray): String {
            ZipInputStream(ByteArrayInputStream(bytes)).use { zis ->
                while (true) {
                    val entry = zis.nextEntry ?: break
                    if (entry.name == "xl/worksheets/sheet1.xml") {
                        return zis.readBytes().toString(Charsets.UTF_8)
                    }
                }
            }
            error("Missing sheet1.xml")
        }

        val rtlXml = extractSheetXml(rtlBytes)
        val ltrXml = extractSheetXml(ltrBytes)
        assertTrue(rtlXml.contains("rightToLeft=\"1\""))
        assertTrue(rtlXml.contains("محمد &amp; علي"))
        assertTrue(rtlXml.contains("<v>1500.5</v>"))
        assertFalse(ltrXml.contains("rightToLeft=\"1\""))
    }
}
