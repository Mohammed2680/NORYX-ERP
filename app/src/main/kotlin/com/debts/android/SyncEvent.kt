package com.debts.android

import org.json.JSONObject

/** Native-first per-record event shared by SQLite, Laravel, and the applier. */
data class SyncEvent(
    val eventId: String,
    val uid: String,
    val entityType: String,
    val operation: String,
    val recordSyncId: String,
    val aggregateId: String,
    val payloadJson: String,
    val modifiedAt: Long,
    val originDeviceId: String,
    val fieldMetaJson: String = "{}",
    val schemaVersion: Int = 1
) {
    fun toApiJson(): JSONObject = JSONObject()
        .put("eventId", eventId)
        .put("uid", uid)
        .put("entityType", entityType)
        .put("operation", operation)
        .put("recordSyncId", recordSyncId)
        .put("aggregateId", aggregateId)
        .put("payloadJson", payloadJson)
        .put("modifiedAt", modifiedAt)
        .put("originDeviceId", originDeviceId)
        .put("fieldMetaJson", fieldMetaJson)
        .put("schemaVersion", schemaVersion)

    fun safeLogMap(): Map<String, Any> = mapOf(
        "eventId" to eventId.take(8),
        "entityType" to entityType,
        "operation" to operation,
        "recordSyncId" to recordSyncId.take(8),
        "aggregateId" to aggregateId.take(8),
        "modifiedAt" to modifiedAt
    )

    companion object {
        fun fromApiJson(json: JSONObject?): SyncEvent? {
            if (json == null) return null
            return runCatching {
                SyncEvent(
                    eventId = json.getString("eventId"),
                    uid = json.getString("uid"),
                    entityType = json.getString("entityType"),
                    operation = json.getString("operation"),
                    recordSyncId = json.getString("recordSyncId"),
                    aggregateId = json.optString("aggregateId", ""),
                    payloadJson = json.optString("payloadJson", "{}"),
                    modifiedAt = json.getLong("modifiedAt"),
                    originDeviceId = json.getString("originDeviceId"),
                    fieldMetaJson = json.optString("fieldMetaJson", "{}"),
                    schemaVersion = json.optInt("schemaVersion", 1)
                )
            }.getOrNull()
        }
    }
}
