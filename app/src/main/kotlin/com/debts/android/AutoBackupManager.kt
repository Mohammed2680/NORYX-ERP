package com.debts.android

import android.content.Context
import android.database.Cursor
import android.util.Base64
import android.util.Log
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.io.FileOutputStream
import java.nio.charset.StandardCharsets
import java.security.MessageDigest
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Creates non-destructive, user-scoped snapshots for the periodic backup job.
 * The local copy is written atomically: a temporary file is fsynced/closed and
 * renamed only after the complete JSON has been written.
 */
object AutoBackupManager {
    private const val TAG = "DebtixAutoBackup"
    private const val KEEP_LOCAL_COPIES = 5
    private val stampFormat = SimpleDateFormat("yyyyMMdd-HHmmss", Locale.US)

    data class LocalResult(val file: File, val sha256: String, val bytes: Long)

    fun createLocalSnapshot(context: Context, uid: String): LocalResult? {
        if (uid.isBlank()) return null
        return try {
            val db = DatabaseHelper(context.applicationContext)
            val json = try {
                buildSnapshot(db, uid)
            } finally {
                db.close()
            }
            val bytes = json.toString().toByteArray(StandardCharsets.UTF_8)
            val dir = File(context.applicationContext.filesDir, "noryx_backups")
            if (!dir.exists() && !dir.mkdirs()) throw IllegalStateException("تعذر إنشاء مجلد النسخ المحلي")
            val safeUid = uid.take(8).replace(Regex("[^A-Za-z0-9_-]"), "_")
            val name = "noryx-cloud-backup-auto-$safeUid-${stampFormat.format(Date())}.json"
            val target = File(dir, name)
            val temp = File(dir, ".$name.tmp")
            FileOutputStream(temp).use { out ->
                out.write(bytes)
                out.flush()
                out.fd.sync()
            }
            if (!temp.renameTo(target)) {
                temp.delete()
                throw IllegalStateException("تعذر تثبيت النسخة المحلية")
            }
            prune(dir)
            val hash = sha256(bytes)
            Log.i(TAG, "local-success uid=${uid.take(8)} file=${target.name} bytes=${bytes.size} sha256=${hash.take(12)}")
            LocalResult(target, hash, bytes.size.toLong())
        } catch (e: Exception) {
            Log.e(TAG, "local-failed uid=${uid.take(8)} error=${e::class.java.simpleName}", e)
            null
        }
    }

    fun buildSnapshot(db: DatabaseHelper, uid: String): JSONObject {
        val sqlDb = db.readableDatabase
        sqlDb.beginTransactionNonExclusive()
        try {
            val snapshot = JSONObject()
                .put("schema", "noryx.full.v3")
                .put("version", 3)
                .put("exportedAt", SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US).format(Date()))
                .put("userId", uid)
            snapshot.put("customers", rows(sqlDb, "customers", uid))
            snapshot.put("debts", rows(sqlDb, "debts", uid))
            snapshot.put("payments", rows(sqlDb, "payments", uid))
            snapshot.put("invoices", rows(sqlDb, "invoices", uid))
            snapshot.put("financeEntries", rows(sqlDb, "finance_income", uid))
            snapshot.put("settings", rows(sqlDb, "settings", uid).optJSONObject(0) ?: JSONObject())
            snapshot.put("paymentMethods", rows(sqlDb, "payment_methods", uid))
            snapshot.put("tradeRecords", rows(sqlDb, "trade_records", uid))
            // Keep the legacy alias present for v3 readers that require it.
            if (snapshot.optJSONArray("invoices")?.length() == 0) snapshot.put("txns", JSONArray())
            sqlDb.setTransactionSuccessful()
            return snapshot
        } finally {
            sqlDb.endTransaction()
        }
    }

    private fun rows(db: android.database.sqlite.SQLiteDatabase, table: String, uid: String): JSONArray {
        val out = JSONArray()
        val cursor = db.rawQuery("SELECT * FROM $table WHERE userId=? AND (deletedAt IS NULL OR deletedAt=0)", arrayOf(uid))
        cursor.use { c ->
            val names = c.columnNames
            while (c.moveToNext()) {
                val row = JSONObject()
                names.forEachIndexed { index, name ->
                    if (c.isNull(index)) row.put(name, JSONObject.NULL)
                    else when (c.getType(index)) {
                        Cursor.FIELD_TYPE_INTEGER -> row.put(name, c.getLong(index))
                        Cursor.FIELD_TYPE_FLOAT -> row.put(name, c.getDouble(index))
                        Cursor.FIELD_TYPE_BLOB -> {
                            val encoded = Base64.encodeToString(c.getBlob(index), Base64.NO_WRAP)
                            row.put(name, JSONObject().put("__type", "blob").put("encoding", "base64").put("data", encoded))
                        }
                        else -> row.put(name, c.getString(index))
                    }
                }
                out.put(row)
            }
        }
        return out
    }

    private fun prune(dir: File) {
        dir.listFiles { file -> file.isFile && file.name.startsWith("noryx-cloud-backup-auto-") && file.name.endsWith(".json") }
            ?.sortedByDescending { it.lastModified() }
            ?.drop(KEEP_LOCAL_COPIES)
            ?.forEach { it.delete() }
    }

    private fun sha256(bytes: ByteArray): String = MessageDigest.getInstance("SHA-256")
        .digest(bytes).joinToString("") { "%02x".format(it) }
}
