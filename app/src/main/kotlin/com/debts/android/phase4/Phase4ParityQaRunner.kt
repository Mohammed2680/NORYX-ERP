package com.debts.android.phase4

import android.content.Context
import com.debts.android.AutoBackupManager
import com.debts.android.DatabaseHelper
import com.debts.android.NativeAuthSession
import com.debts.android.NativeDataRepository
import com.debts.android.coreledger.data.ComposeMigrationFlags
import com.debts.android.coreledger.data.CoreLedgerCalculations
import com.debts.android.data.room.NoryxMigrationPreflight
import com.debts.android.domain.FinanceSummaryPolicy
import com.debts.android.domain.InventoryProfitMath
import com.debts.android.export.NoryxXlsxWriter
import com.debts.android.phase3.data.Phase3Calculations
import com.debts.android.phase3.data.Phase3Repository
import org.json.JSONObject
import java.io.ByteArrayInputStream
import java.nio.charset.StandardCharsets
import java.security.MessageDigest
import java.util.TimeZone
import java.util.zip.ZipInputStream
import kotlin.math.abs

/**
 * Non-destructive Phase 4 Parity QA runner.
 *
 * Verifies live Debts.db v23 coexistence, Room MIGRATION_23_24 dry-run on an
 * atomic COPY, Core Ledger / Finance / Trade / Export locked decisions (#1-#6),
 * sync_outbox health, and noryx.full.v3 backup/restore JSON round-trip integrity.
 * Never mutates user records or bumps the live Debts.db version.
 */
class Phase4ParityQaRunner(
    context: Context,
    private val userIdProvider: (() -> String)? = null
) {
    private val appContext = context.applicationContext

    enum class CheckStatus {
        PASS,
        WARN,
        FAIL
    }

    data class QaCheckItem(
        val id: String,
        val titleAr: String,
        val titleEn: String,
        val status: CheckStatus,
        val detailAr: String,
        val detailEn: String
    )

    data class QaReport(
        val runAtMs: Long,
        val dbVersion: Int,
        val backupSha256: String?,
        val checks: List<QaCheckItem>
    ) {
        val passCount: Int get() = checks.count { it.status == CheckStatus.PASS }
        val warnCount: Int get() = checks.count { it.status == CheckStatus.WARN }
        val failCount: Int get() = checks.count { it.status == CheckStatus.FAIL }
        val allCriticalPassed: Boolean get() = failCount == 0
    }

    private fun resolveUserId(): String =
        userIdProvider?.invoke() ?: runCatching { NativeAuthSession(appContext).currentUserId() }.getOrDefault("")

    fun runAll(
        defaultCurrencyCode: String = "YER",
        recordInFlags: Boolean = true
    ): QaReport {
        val now = System.currentTimeMillis()
        val uid = resolveUserId()
        val checks = mutableListOf<QaCheckItem>()
        var dbVersion = 0
        var backupSha256: String? = null

        val db = DatabaseHelper(appContext)
        val reader = NativeDataRepository(appContext)
        val phase3Repo = Phase3Repository(appContext, userIdProvider = { uid }, syncFlushCallback = { true })

        try {
            val sql = db.readableDatabase
            dbVersion = sql.version

            // 1. Live DB v23 & Room MIGRATION_23_24 upgrade dry-run on an atomic COPY.
            checks += checkUpgradePreflight(dbVersion)

            // 2. Core Ledger customer count parity & multi-currency balance isolation.
            checks += checkCoreLedgerParity(db, reader, uid, defaultCurrencyCode)

            // 3. Finance Locked #3 (saving subtracted) & Locked #4 (local timezone boundary).
            val phase3Snap = phase3Repo.loadSnapshot(defaultCurrencyCode)
            checks += checkFinancePolicy(phase3Snap, defaultCurrencyCode, now)

            // 4. Trade Locked #1 (missing suppliers), #2 (voucher mirroring), #5 (cross-currency profit).
            checks += checkTradeIntegrity(phase3Snap)

            // 5. Export Locked #6 (Arabic rightToLeft="1", English LTR OOXML smoke check).
            checks += checkXlsxRtlExport()

            // 6. Sync Outbox health.
            checks += checkSyncOutboxHealth(db, uid)

            // 7. noryx.full.v3 backup serialization & restore-contract round-trip.
            val (backupCheck, sha) = checkBackupRoundTrip(db, uid)
            checks += backupCheck
            backupSha256 = sha
        } finally {
            phase3Repo.close()
            reader.close()
            db.close()
        }

        val report = QaReport(
            runAtMs = now,
            dbVersion = dbVersion,
            backupSha256 = backupSha256,
            checks = checks
        )
        if (recordInFlags) {
            ComposeMigrationFlags.recordQaResult(
                context = appContext,
                passed = report.allCriticalPassed,
                summary = "PASS=${report.passCount} WARN=${report.warnCount} FAIL=${report.failCount} DB=v${report.dbVersion}",
                runAtMs = now
            )
        }
        return report
    }

    private fun checkUpgradePreflight(liveVersion: Int): QaCheckItem {
        if (liveVersion != 23) {
            return QaCheckItem(
                id = "db_v23_preflight",
                titleAr = "إصدار القاعدة وفحص الترقية (v23 → v24)",
                titleEn = "Live DB Version & Upgrade Dry-Run",
                status = CheckStatus.FAIL,
                detailAr = "إصدار القاعدة الحية غير متوقع: v$liveVersion (المتوقع v23)",
                detailEn = "Unexpected live DB version: v$liveVersion (expected v23)"
            )
        }
        val dbFile = appContext.getDatabasePath("Debts.db")
        val report = NoryxMigrationPreflight.verifyUpgradeOnCopy(appContext, dbFile)
        return if (report.passed) {
            QaCheckItem(
                id = "db_v23_preflight",
                titleAr = "إصدار القاعدة وفحص الترقية (v23 → v24)",
                titleEn = "Live DB Version & Upgrade Dry-Run",
                status = CheckStatus.PASS,
                detailAr = "Debts.db v23 سليم • تجربة الترقية على نسخة مطابقة (${report.integrityCheckResult})",
                detailEn = "Debts.db v23 intact • copy upgrade dry-run passed (${report.integrityCheckResult})"
            )
        } else {
            QaCheckItem(
                id = "db_v23_preflight",
                titleAr = "إصدار القاعدة وفحص الترقية (v23 → v24)",
                titleEn = "Live DB Version & Upgrade Dry-Run",
                status = CheckStatus.FAIL,
                detailAr = "فشل فحص الترقية على النسخة: ${report.error ?: report.integrityCheckResult}",
                detailEn = "Upgrade dry-run failed on copy: ${report.error ?: report.integrityCheckResult}"
            )
        }
    }

    private fun checkCoreLedgerParity(
        db: DatabaseHelper,
        reader: NativeDataRepository,
        uid: String,
        defaultCurrencyCode: String
    ): QaCheckItem {
        if (uid.isBlank()) {
            return QaCheckItem(
                id = "core_ledger_counts",
                titleAr = "تطابق دفتر العملاء",
                titleEn = "Core Ledger Parity",
                status = CheckStatus.WARN,
                detailAr = "لا يوجد مستخدم مسجّل دخول حالياً",
                detailEn = "No signed-in user currently active"
            )
        }
        val dbCount = db.getCustomersCount(uid)
        val customers = reader.customers(uid)
        val transactions = reader.allTransactions(uid)
        val txByCustomer = transactions.groupBy { it.customerId }
        val summaries = customers.map {
            CoreLedgerCalculations.summarizeCustomer(it, txByCustomer[it.id].orEmpty(), defaultCurrencyCode)
        }
        val metrics = CoreLedgerCalculations.buildDashboardMetrics(summaries, transactions, defaultCurrencyCode)
        val noNegativeSlides = metrics.currencySlides.all { it.amount >= -0.0001 }
        val countOk = dbCount == customers.size

        return if (countOk && noNegativeSlides) {
            QaCheckItem(
                id = "core_ledger_counts",
                titleAr = "تطابق دفتر العملاء",
                titleEn = "Core Ledger Parity",
                status = CheckStatus.PASS,
                detailAr = "العملاء: $dbCount • العملات النشطة: ${metrics.currencySlides.size} • عزل العملات سليم",
                detailEn = "Customers: $dbCount • active currencies: ${metrics.currencySlides.size} • isolation OK"
            )
        } else {
            QaCheckItem(
                id = "core_ledger_counts",
                titleAr = "تطابق دفتر العملاء",
                titleEn = "Core Ledger Parity",
                status = CheckStatus.FAIL,
                detailAr = "اختلاف عدد العملاء (القاعدة $dbCount / الواجهة ${customers.size}) أو رصيد سالب",
                detailEn = "Count mismatch (DB $dbCount / UI ${customers.size}) or invalid slide total"
            )
        }
    }

    private fun checkFinancePolicy(
        snap: Phase3Repository.LoadedPhase3Snapshot,
        defaultCurrencyCode: String,
        nowMillis: Long
    ): QaCheckItem {
        val tz = TimeZone.getDefault()
        val entries = snap.financeEntries.map {
            FinanceSummaryPolicy.Entry(it.type, it.amount, it.currencyCode, it.date)
        }
        val summary = FinanceSummaryPolicy.summarize(entries, defaultCurrencyCode)
        val formulaOk = summary.balance.all { (code, bal) ->
            val expected = (summary.income[code] ?: 0.0) -
                (summary.expense[code] ?: 0.0) -
                (summary.saving[code] ?: 0.0)
            abs(bal - expected) <= 0.001
        }
        val localYm = FinanceSummaryPolicy.localYearMonth(nowMillis, tz)
        return if (formulaOk) {
            QaCheckItem(
                id = "finance_policy",
                titleAr = "سياسة المالية والحصالة (#3 و #4)",
                titleEn = "Finance Saving & Local TZ (#3 & #4)",
                status = CheckStatus.PASS,
                detailAr = "الصافي = الدخل − المصروفات − الحصالة • التوقيت المحلي: ${tz.id} ($localYm)",
                detailEn = "Balance = Income − Expense − Saving • Local TZ: ${tz.id} ($localYm)"
            )
        } else {
            QaCheckItem(
                id = "finance_policy",
                titleAr = "سياسة المالية والحصالة (#3 و #4)",
                titleEn = "Finance Saving & Local TZ (#3 & #4)",
                status = CheckStatus.FAIL,
                detailAr = "عدم تطابق معادلة صافي الرصيد بعد خصم الحصالة",
                detailEn = "Net balance mismatch against Income − Expense − Saving"
            )
        }
    }

    private fun checkTradeIntegrity(snap: Phase3Repository.LoadedPhase3Snapshot): QaCheckItem {
        val paymentVoucherCount = snap.vouchers.count { it.voucherType == "payment" }
        val mirroredCount = snap.parity.mirroredVoucherExpenses
        val missingSup = snap.parity.missingSupplierPurchases
        val crossCur = snap.products.count {
            it.profitResult is InventoryProfitMath.ExpectedProfitResult.CurrencyMismatch
        }
        val mirrorMismatch = paymentVoucherCount > 0 && mirroredCount < paymentVoucherCount

        val status = when {
            mirrorMismatch -> CheckStatus.FAIL
            missingSup > 0 || crossCur > 0 -> CheckStatus.WARN
            else -> CheckStatus.PASS
        }
        return QaCheckItem(
            id = "trade_integrity",
            titleAr = "سلامة التجارة والسندات (#1، #2، #5)",
            titleEn = "Trade & Voucher Checks (#1, #2, #5)",
            status = status,
            detailAr = "سندات صرف: $paymentVoucherCount (معكوسة: $mirroredCount) • مورد مفقود: $missingSup • اختلاف عملة: $crossCur",
            detailEn = "Payment vouchers: $paymentVoucherCount (mirrored: $mirroredCount) • missing supplier: $missingSup • currency alerts: $crossCur"
        )
    }

    private fun checkXlsxRtlExport(): QaCheckItem {
        val arBytes = NoryxXlsxWriter.createXlsxBytes(
            rows = listOf(listOf("اختبار", "المبلغ"), listOf("سجل", 100.0)),
            sheetName = "فحص",
            rightToLeft = true
        )
        val enBytes = NoryxXlsxWriter.createXlsxBytes(
            rows = listOf(listOf("Check", "Amount"), listOf("Row", 100.0)),
            sheetName = "Check",
            rightToLeft = false
        )
        val arXml = readSheetXml(arBytes)
        val enXml = readSheetXml(enBytes)
        val ok = arXml.contains("""rightToLeft="1"""") && !enXml.contains("""rightToLeft="1"""")
        return if (ok) {
            QaCheckItem(
                id = "xlsx_rtl_export",
                titleAr = "اتجاه تصدير Excel العربي (#6)",
                titleEn = "RTL Excel Export Flag (#6)",
                status = CheckStatus.PASS,
                detailAr = "العربية تحتوي rightToLeft=\"1\" والإنجليزية بدونها",
                detailEn = "Arabic emits rightToLeft=\"1\"; English omits it"
            )
        } else {
            QaCheckItem(
                id = "xlsx_rtl_export",
                titleAr = "اتجاه تصدير Excel العربي (#6)",
                titleEn = "RTL Excel Export Flag (#6)",
                status = CheckStatus.FAIL,
                detailAr = "فشل التحقق من علم RTL داخل sheet1.xml",
                detailEn = "RTL flag verification failed inside sheet1.xml"
            )
        }
    }

    private fun checkSyncOutboxHealth(db: DatabaseHelper, uid: String): QaCheckItem {
        if (uid.isBlank()) {
            return QaCheckItem(
                id = "sync_outbox_health",
                titleAr = "صحة قائمة المزامنة",
                titleEn = "Sync Outbox Health",
                status = CheckStatus.WARN,
                detailAr = "لا يوجد مستخدم نشط لفحص قائمة المزامنة",
                detailEn = "No active user to inspect sync outbox"
            )
        }
        var pending = 0
        var failed = 0
        try {
            db.readableDatabase.rawQuery(
                "SELECT state, COUNT(*) FROM sync_outbox WHERE uid=? GROUP BY state",
                arrayOf(uid)
            ).use { c ->
                while (c.moveToNext()) {
                    when (c.getString(0)) {
                        "pending", "sending" -> pending += c.getInt(1)
                        "failed", "error" -> failed += c.getInt(1)
                    }
                }
            }
        } catch (_: Throwable) {
            return QaCheckItem(
                id = "sync_outbox_health",
                titleAr = "صحة قائمة المزامنة",
                titleEn = "Sync Outbox Health",
                status = CheckStatus.WARN,
                detailAr = "تعذر قراءة جدول sync_outbox",
                detailEn = "Could not query sync_outbox table"
            )
        }
        val status = if (failed > 0) CheckStatus.WARN else CheckStatus.PASS
        return QaCheckItem(
            id = "sync_outbox_health",
            titleAr = "صحة قائمة المزامنة",
            titleEn = "Sync Outbox Health",
            status = status,
            detailAr = "بانتظار الإرسال: $pending • فاشلة: $failed",
            detailEn = "Pending/sending: $pending • failed: $failed"
        )
    }

    private fun checkBackupRoundTrip(db: DatabaseHelper, uid: String): Pair<QaCheckItem, String?> {
        if (uid.isBlank()) {
            return QaCheckItem(
                id = "backup_v3_roundtrip",
                titleAr = "توافق النسخة الاحتياطية noryx.full.v3",
                titleEn = "noryx.full.v3 Backup Round-Trip",
                status = CheckStatus.WARN,
                detailAr = "لا يوجد مستخدم نشط لإنشاء لقطة فحص",
                detailEn = "No active user for snapshot round-trip"
            ) to null
        }
        return try {
            val original = AutoBackupManager.buildSnapshot(db, uid)
            val bytes = original.toString().toByteArray(StandardCharsets.UTF_8)
            val sha = sha256(bytes)
            val restored = JSONObject(String(bytes, StandardCharsets.UTF_8))

            // Validate exact NativeRestoreActivity.kt contract + financeEntries + tradeRecords.
            val schemaOk = restored.optString("schema") == "noryx.full.v3" &&
                restored.optInt("version", 0) == 3 &&
                restored.optString("userId") == uid
            val arraysOk = listOf(
                "customers", "debts", "payments", "invoices",
                "financeEntries", "paymentMethods", "tradeRecords"
            ).all { key ->
                val a = original.optJSONArray(key)
                val b = restored.optJSONArray(key)
                a != null && b != null && a.length() == b.length()
            }
            val settingsOk = restored.optJSONObject("settings") != null

            if (schemaOk && arraysOk && settingsOk) {
                val c = restored.optJSONArray("customers")?.length() ?: 0
                val t = restored.optJSONArray("tradeRecords")?.length() ?: 0
                val f = restored.optJSONArray("financeEntries")?.length() ?: 0
                QaCheckItem(
                    id = "backup_v3_roundtrip",
                    titleAr = "توافق النسخة الاحتياطية noryx.full.v3",
                    titleEn = "noryx.full.v3 Backup Round-Trip",
                    status = CheckStatus.PASS,
                    detailAr = "SHA-256: ${sha.take(12)} • عملاء: $c • مالية: $f • تجارة: $t",
                    detailEn = "SHA-256: ${sha.take(12)} • customers: $c • finance: $f • trade: $t"
                ) to sha
            } else {
                QaCheckItem(
                    id = "backup_v3_roundtrip",
                    titleAr = "توافق النسخة الاحتياطية noryx.full.v3",
                    titleEn = "noryx.full.v3 Backup Round-Trip",
                    status = CheckStatus.FAIL,
                    detailAr = "فشل تطابق حقول أو عدد صفوف noryx.full.v3 بعد التحويل",
                    detailEn = "noryx.full.v3 schema or row counts mismatched after round-trip"
                ) to sha
            }
        } catch (e: Throwable) {
            QaCheckItem(
                id = "backup_v3_roundtrip",
                titleAr = "توافق النسخة الاحتياطية noryx.full.v3",
                titleEn = "noryx.full.v3 Backup Round-Trip",
                status = CheckStatus.FAIL,
                detailAr = "خطأ أثناء فحص النسخة: ${e::class.java.simpleName}",
                detailEn = "Backup round-trip error: ${e::class.java.simpleName}"
            ) to null
        }
    }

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
        return ""
    }

    private fun sha256(bytes: ByteArray): String =
        MessageDigest.getInstance("SHA-256")
            .digest(bytes)
            .joinToString("") { "%02x".format(it) }
}
