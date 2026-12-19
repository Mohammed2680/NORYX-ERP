package com.debts.android.data.room

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.security.MessageDigest
import kotlin.math.abs

/**
 * Non-destructive Phase 1 upgrade gate and integrity verifier.
 *
 * Copies Debts.db atomically (fsync + rename), validates SQLite integrity,
 * opens the COPY through Room [NoryxDatabase.MIGRATION_23_24], and compares
 * row counts + per-currency balances before and after migration.
 * Never alters the live Debts.db version while DatabaseHelper (v23) is active.
 */
object NoryxMigrationPreflight {

    data class LedgerChecksum(
        val uid: String,
        val customers: Int,
        val debts: Int,
        val payments: Int,
        val invoices: Int,
        val financeEntries: Int,
        val tradeRecords: Int,
        val outboxTotal: Int,
        val tombstonesTotal: Int,
        val debtTotalsByCurrency: Map<String, Double>,
        val paymentTotalsByCurrency: Map<String, Double>
    )

    data class VerificationReport(
        val passed: Boolean,
        val integrityCheckResult: String,
        val backupFile: File?,
        val backupSha256: String?,
        val mismatchedUsers: List<String>,
        val beforeChecksums: Map<String, LedgerChecksum>,
        val afterChecksums: Map<String, LedgerChecksum>,
        val error: String? = null
    )

    /** Creates an fsynced atomic copy of [source] inside [targetDir]. */
    fun createAtomicDbCopy(source: File, targetDir: File, targetName: String): Pair<File, String> {
        if (!targetDir.exists() && !targetDir.mkdirs()) {
            throw IllegalStateException("Unable to create migration snapshot directory: ${targetDir.absolutePath}")
        }
        val target = File(targetDir, targetName)
        val temp = File(targetDir, ".$targetName.tmp")
        val digest = MessageDigest.getInstance("SHA-256")
        FileInputStream(source).use { input ->
            FileOutputStream(temp).use { output ->
                val buffer = ByteArray(16 * 1024)
                while (true) {
                    val read = input.read(buffer)
                    if (read <= 0) break
                    output.write(buffer, 0, read)
                    digest.update(buffer, 0, read)
                }
                output.flush()
                output.fd.sync()
            }
        }
        if (target.exists()) target.delete()
        if (!temp.renameTo(target)) {
            temp.delete()
            throw IllegalStateException("Unable to finalize atomic DB copy: ${target.name}")
        }
        val sha256 = digest.digest().joinToString("") { "%02x".format(it) }
        return target to sha256
    }

    /** Runs PRAGMA integrity_check and computes per-user checksums on a raw SQLite file. */
    fun inspectSqliteFile(dbFile: File): Pair<String, Map<String, LedgerChecksum>> {
        SQLiteDatabase.openDatabase(dbFile.absolutePath, null, SQLiteDatabase.OPEN_READONLY).use { db ->
            val integrity = db.rawQuery("PRAGMA integrity_check", null).use { c ->
                if (c.moveToFirst()) c.getString(0) ?: "unknown" else "empty"
            }
            val checksums = computeChecksums(db)
            return integrity to checksums
        }
    }

    /**
     * Full Phase 1 dry-run verification against a copy of [liveDbFile].
     * Leaves [liveDbFile] completely untouched at its original user_version (23).
     */
    fun verifyUpgradeOnCopy(context: Context, liveDbFile: File): VerificationReport {
        if (!liveDbFile.exists()) {
            return VerificationReport(
                passed = false,
                integrityCheckResult = "missing_db_file",
                backupFile = null,
                backupSha256 = null,
                mismatchedUsers = emptyList(),
                beforeChecksums = emptyMap(),
                afterChecksums = emptyMap(),
                error = "Database file does not exist: ${liveDbFile.absolutePath}"
            )
        }
        val snapshotDir = File(context.applicationContext.filesDir, "noryx_migration_preflight")
        var snapshotFile: File? = null
        var snapshotSha: String? = null
        var verifyCopy: File? = null
        return try {
            val (backup, sha) = createAtomicDbCopy(liveDbFile, snapshotDir, "debts_v23_safety_snapshot.db")
            snapshotFile = backup
            snapshotSha = sha

            val (copy, _) = createAtomicDbCopy(liveDbFile, snapshotDir, "debts_v24_verify_copy.db")
            verifyCopy = copy

            val (integrityBefore, before) = inspectSqliteFile(copy)
            if (integrityBefore.lowercase() != "ok") {
                return VerificationReport(
                    passed = false,
                    integrityCheckResult = integrityBefore,
                    backupFile = backup,
                    backupSha256 = sha,
                    mismatchedUsers = emptyList(),
                    beforeChecksums = before,
                    afterChecksums = emptyMap(),
                    error = "SQLite integrity_check failed before Room migration: $integrityBefore"
                )
            }

            // Open the COPY through Room with strict schema validation + MIGRATION_23_24
            val roomDb = NoryxDatabase.openAtPath(context, copy.absolutePath)
            try {
                // Force open & validation of all 15 tables
                roomDb.openHelper.writableDatabase
            } finally {
                roomDb.close()
            }

            val (integrityAfter, after) = inspectSqliteFile(copy)
            val allUsers = (before.keys + after.keys).toSortedSet()
            val mismatches = allUsers.filter { uid ->
                !checksumsMatch(before[uid], after[uid])
            }

            VerificationReport(
                passed = integrityAfter.lowercase() == "ok" && mismatches.isEmpty(),
                integrityCheckResult = integrityAfter,
                backupFile = backup,
                backupSha256 = sha,
                mismatchedUsers = mismatches,
                beforeChecksums = before,
                afterChecksums = after
            )
        } catch (t: Throwable) {
            VerificationReport(
                passed = false,
                integrityCheckResult = "error",
                backupFile = snapshotFile,
                backupSha256 = snapshotSha,
                mismatchedUsers = emptyList(),
                beforeChecksums = emptyMap(),
                afterChecksums = emptyMap(),
                error = "${t::class.java.simpleName}: ${t.message}"
            )
        } finally {
            verifyCopy?.delete()
        }
    }

    internal fun checksumsMatch(a: LedgerChecksum?, b: LedgerChecksum?): Boolean {
        if (a == null || b == null) return false
        return a.customers == b.customers &&
            a.debts == b.debts &&
            a.payments == b.payments &&
            a.invoices == b.invoices &&
            a.financeEntries == b.financeEntries &&
            a.tradeRecords == b.tradeRecords &&
            a.outboxTotal == b.outboxTotal &&
            a.tombstonesTotal == b.tombstonesTotal &&
            mapsMatch(a.debtTotalsByCurrency, b.debtTotalsByCurrency) &&
            mapsMatch(a.paymentTotalsByCurrency, b.paymentTotalsByCurrency)
    }

    private fun mapsMatch(a: Map<String, Double>, b: Map<String, Double>): Boolean {
        val keys = a.keys + b.keys
        return keys.all { key -> abs((a[key] ?: 0.0) - (b[key] ?: 0.0)) < 0.0001 }
    }

    private fun tableExists(db: SQLiteDatabase, table: String): Boolean {
        db.rawQuery("SELECT 1 FROM sqlite_master WHERE type='table' AND name=? LIMIT 1", arrayOf(table)).use {
            return it.moveToFirst()
        }
    }

    private fun columnExists(db: SQLiteDatabase, table: String, col: String): Boolean {
        if (!tableExists(db, table)) return false
        db.rawQuery("PRAGMA table_info($table)", null).use { c ->
            val idx = c.getColumnIndex("name")
            while (c.moveToNext()) if (idx >= 0 && c.getString(idx) == col) return true
        }
        return false
    }

    private fun computeChecksums(db: SQLiteDatabase): Map<String, LedgerChecksum> {
        val users = linkedSetOf<String>()
        listOf("customers", "debts", "payments", "invoices", "finance_income", "settings", "trade_records").forEach { table ->
            if (columnExists(db, table, "userId")) {
                db.rawQuery("SELECT DISTINCT userId FROM $table WHERE userId IS NOT NULL", null).use { c ->
                    while (c.moveToNext()) c.getString(0)?.let { users += it }
                }
            }
        }
        listOf("sync_outbox", "sync_tombstones").forEach { table ->
            if (columnExists(db, table, "uid")) {
                db.rawQuery("SELECT DISTINCT uid FROM $table WHERE uid IS NOT NULL", null).use { c ->
                    while (c.moveToNext()) c.getString(0)?.let { users += it }
                }
            }
        }

        return users.associateWith { uid ->
            LedgerChecksum(
                uid = uid,
                customers = countActive(db, "customers", "userId", uid),
                debts = countActive(db, "debts", "userId", uid),
                payments = countActive(db, "payments", "userId", uid),
                invoices = countActive(db, "invoices", "userId", uid),
                financeEntries = countActive(db, "finance_income", "userId", uid),
                tradeRecords = countActive(db, "trade_records", "userId", uid),
                outboxTotal = countAll(db, "sync_outbox", "uid", uid),
                tombstonesTotal = countAll(db, "sync_tombstones", "uid", uid),
                debtTotalsByCurrency = sumByCurrency(db, "debts", uid),
                paymentTotalsByCurrency = sumByCurrency(db, "payments", uid)
            )
        }
    }

    private fun countActive(db: SQLiteDatabase, table: String, userCol: String, uid: String): Int {
        if (!tableExists(db, table)) return 0
        val deletedFilter = if (columnExists(db, table, "deletedAt")) " AND (deletedAt IS NULL OR deletedAt = 0)" else ""
        db.rawQuery("SELECT COUNT(*) FROM $table WHERE $userCol = ?$deletedFilter", arrayOf(uid)).use {
            return if (it.moveToFirst()) it.getInt(0) else 0
        }
    }

    private fun countAll(db: SQLiteDatabase, table: String, userCol: String, uid: String): Int {
        if (!tableExists(db, table)) return 0
        db.rawQuery("SELECT COUNT(*) FROM $table WHERE $userCol = ?", arrayOf(uid)).use {
            return if (it.moveToFirst()) it.getInt(0) else 0
        }
    }

    private fun sumByCurrency(db: SQLiteDatabase, table: String, uid: String): Map<String, Double> {
        if (!tableExists(db, table)) return emptyMap()
        val deletedFilter = if (columnExists(db, table, "deletedAt")) " AND (deletedAt IS NULL OR deletedAt = 0)" else ""
        val curExpr = if (columnExists(db, table, "currencyCode")) "COALESCE(NULLIF(TRIM(currencyCode),''), 'UNSPECIFIED')" else "'UNSPECIFIED'"
        val out = linkedMapOf<String, Double>()
        db.rawQuery("SELECT $curExpr, SUM(COALESCE(amount, 0)) FROM $table WHERE userId = ?$deletedFilter GROUP BY 1", arrayOf(uid)).use { c ->
            while (c.moveToNext()) {
                out[c.getString(0) ?: "UNSPECIFIED"] = c.getDouble(1)
            }
        }
        return out
    }
}
