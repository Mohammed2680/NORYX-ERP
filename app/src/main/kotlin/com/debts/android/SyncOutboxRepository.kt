package com.debts.android

import android.content.ContentValues
import android.database.sqlite.SQLiteDatabase
import android.util.Log

class SyncOutboxRepository(private val db: DatabaseHelper) {
    private val tag = "AUTO-SYNC"

    fun enqueue(dbh: SQLiteDatabase, event: SyncEvent): Boolean {
        val values = ContentValues().apply {
            put("eventId", event.eventId)
            put("uid", event.uid)
            put("entityType", event.entityType)
            put("operation", event.operation)
            put("recordSyncId", event.recordSyncId)
            put("aggregateId", event.aggregateId)
            put("payloadJson", event.payloadJson)
            put("modifiedAt", event.modifiedAt)
            put("originDeviceId", event.originDeviceId)
            put("fieldMetaJson", event.fieldMetaJson)
            put("state", "pending")
        }
        val inserted = dbh.insertWithOnConflict("sync_outbox", null, values, SQLiteDatabase.CONFLICT_IGNORE) != -1L
        Log.i(tag, "outbox-enqueue eventId=${event.eventId.take(8)} result=$inserted")
        return inserted
    }

    fun recoverExpired(now: Long): Int {
        val values = ContentValues().apply { put("state", "pending"); put("leaseUntil", 0L) }
        val count = db.writableDatabase.update("sync_outbox", values, "state='sending' AND leaseUntil<=?", arrayOf(now.toString()))
        if (count > 0) Log.i(tag, "recovery count=$count")
        return count
    }

    fun nextPending(uid: String, now: Long): SyncEvent? = db.readableDatabase.rawQuery(
        "SELECT * FROM sync_outbox WHERE uid=? AND state='pending' AND nextAttemptAt<=? ORDER BY modifiedAt ASC, rowid ASC LIMIT 1",
        arrayOf(uid, now.toString())
    ).use { c ->
        if (!c.moveToFirst()) return null
        eventFromCursor(c)
    }
    /** Oldest pending events in causal order, used for batched upload. */
    fun nextPendingBatch(uid: String, now: Long, limit: Int): List<SyncEvent> = db.readableDatabase.rawQuery(
        "SELECT * FROM sync_outbox WHERE uid=? AND state='pending' AND nextAttemptAt<=? ORDER BY modifiedAt ASC, rowid ASC LIMIT ?",
        arrayOf(uid, now.toString(), limit.toString())
    ).use { c ->
        val list = ArrayList<SyncEvent>()
        while (c.moveToNext()) list += eventFromCursor(c)
        list
    }
    /** Earliest time a pending event becomes due, or null when nothing is pending. */
    fun nextPendingDueAt(uid: String): Long? = db.readableDatabase.rawQuery(
        "SELECT MIN(nextAttemptAt) FROM sync_outbox WHERE uid=? AND state='pending'", arrayOf(uid)
    ).use { c -> if (c.moveToFirst() && !c.isNull(0)) c.getLong(0) else null }
    /** Permanently rejected by the server (validation/size); kept for diagnostics, never retried. */
    fun markRejected(eventId: String, error: String) {
        val values = ContentValues().apply { put("state", "rejected"); put("leaseUntil", 0L); put("lastError", error.take(120)) }
        db.writableDatabase.update("sync_outbox", values, "eventId=?", arrayOf(eventId))
        Log.w(tag, "mark-rejected eventId=${eventId.take(8)}")
    }
    /** Removes delivered/superseded rows so the outbox does not grow forever. */
    fun pruneFinished(olderThan: Long): Int = db.writableDatabase.delete(
        "sync_outbox", "state IN ('acked','superseded') AND modifiedAt<?", arrayOf(olderThan.toString())
    )
    private fun eventFromCursor(c: android.database.Cursor): SyncEvent =
        SyncEvent(
            eventId = c.getString(c.getColumnIndexOrThrow("eventId")),
            uid = c.getString(c.getColumnIndexOrThrow("uid")),
            entityType = c.getString(c.getColumnIndexOrThrow("entityType")),
            operation = c.getString(c.getColumnIndexOrThrow("operation")),
            recordSyncId = c.getString(c.getColumnIndexOrThrow("recordSyncId")),
            aggregateId = c.getString(c.getColumnIndexOrThrow("aggregateId")),
            payloadJson = c.getString(c.getColumnIndexOrThrow("payloadJson")),
            modifiedAt = c.getLong(c.getColumnIndexOrThrow("modifiedAt")),
            originDeviceId = c.getString(c.getColumnIndexOrThrow("originDeviceId")),
            fieldMetaJson = c.getString(c.getColumnIndexOrThrow("fieldMetaJson"))
        )

    fun markSending(eventId: String, leaseUntil: Long): Boolean {
        val values = ContentValues().apply { put("state", "sending"); put("leaseUntil", leaseUntil) }
        val result = db.writableDatabase.update("sync_outbox", values, "eventId=? AND state='pending'", arrayOf(eventId)) == 1
        Log.i(tag, "state=sending eventId=${eventId.take(8)} result=$result")
        return result
    }

    fun markAcked(eventId: String) {
        val values = ContentValues().apply { put("state", "acked"); put("leaseUntil", 0L); putNull("lastError") }
        db.writableDatabase.update("sync_outbox", values, "eventId=?", arrayOf(eventId))
        Log.i(tag, "mark-acked eventId=${eventId.take(8)}")
    }

    fun markRetry(eventId: String, attempts: Int, nextAt: Long, error: String) {
        val sql = db.writableDatabase
        val previousAttempts = sql.rawQuery(
            "SELECT attempts FROM sync_outbox WHERE eventId=? LIMIT 1",
            arrayOf(eventId)
        ).use { c -> if (c.moveToFirst()) c.getInt(0) else 0 }
        val nextAttempts = maxOf(previousAttempts + 1, attempts)
        val values = ContentValues().apply {
            put("state", "pending"); put("attempts", nextAttempts); put("nextAttemptAt", nextAt)
            put("leaseUntil", 0L); put("lastError", error.take(120))
        }
        sql.update("sync_outbox", values, "eventId=?", arrayOf(eventId))
        Log.w(tag, "retry eventId=${eventId.take(8)} attempts=$nextAttempts")
    }

    fun hasPending(uid: String): Boolean = db.readableDatabase.rawQuery(
        "SELECT 1 FROM sync_outbox WHERE uid=? AND state IN ('pending','sending') LIMIT 1",
        arrayOf(uid)
    ).use { it.moveToFirst() }

    // Used only by the JS compatibility bridge. It prevents a race where a
    // native event is already ACKed before requestPush() runs, while still
    // allowing the legacy snapshot fallback when the native mutation failed
    // and created no event at all.
    fun hasRecentEvent(uid: String, since: Long): Boolean = db.readableDatabase.rawQuery(
        "SELECT 1 FROM sync_outbox WHERE uid=? AND modifiedAt>=? LIMIT 1",
        arrayOf(uid, since.toString())
    ).use { it.moveToFirst() }

    fun hasReceived(uid: String, eventId: String): Boolean = db.readableDatabase.rawQuery(
        "SELECT 1 FROM sync_received_events WHERE uid=? AND eventId=? LIMIT 1", arrayOf(uid, eventId)
    ).use { it.moveToFirst() }

    fun markReceived(uid: String, eventId: String) {
        val values = ContentValues().apply { put("uid", uid); put("eventId", eventId); put("receivedAt", System.currentTimeMillis()) }
        db.writableDatabase.insertWithOnConflict("sync_received_events", null, values, SQLiteDatabase.CONFLICT_IGNORE)
    }
}
