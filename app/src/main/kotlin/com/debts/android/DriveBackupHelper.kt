package com.debts.android

import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import org.json.JSONArray
import org.json.JSONObject

/**
 * تكامل مباشر مع Google Drive REST API v3 عبر HttpURLConnection، بدل
 * الاعتماد على مكتبة google-api-client الثقيلة (تجنّباً لتضخيم حجم
 * التطبيق وتعقيد الاعتماديات). يتطلب Bearer access token صالحاً بنطاق
 * DriveScopes.DRIVE_FILE (تُنشئه/تقرأه فقط ملفات أنشأها هذا التطبيق
 * نفسه — أقل صلاحية ممكنة، ولا يرى بقية ملفات المستخدم في Drive).
 *
 * كل الدوال هنا Blocking (I/O متزامن)؛ يجب استدعاؤها من خيط خلفي وليس
 * الخيط الرئيسي (UI thread).
 */
object DriveBackupHelper {

    private const val FILES_ENDPOINT = "https://www.googleapis.com/drive/v3/files"
    private const val UPLOAD_ENDPOINT = "https://www.googleapis.com/upload/drive/v3/files"

    data class DriveFile(val id: String, val name: String, val modifiedTime: String)

    /** يبحث عن ملف بنفس الاسم (لم يُحذف) أنشأه هذا التطبيق سابقاً، لتحديثه بدل تكراره */
    fun findExistingBackup(accessToken: String, filename: String): DriveFile? {

        val query = URLEncoder.encode(
            "name='$filename' and trashed=false",
            "UTF-8"
        )

        val url = URL("$FILES_ENDPOINT?q=$query&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc&pageSize=1")

        val conn = url.openConnection() as HttpURLConnection
        conn.requestMethod = "GET"
        conn.setRequestProperty("Authorization", "Bearer $accessToken")

        val response = readResponse(conn)
        conn.disconnect()

        val files = JSONObject(response).optJSONArray("files") ?: JSONArray()
        if (files.length() == 0) return null

        val first = files.getJSONObject(0)
        return DriveFile(
            first.getString("id"),
            first.getString("name"),
            first.optString("modifiedTime", "")
        )
    }


    /** يسرد كل النسخ الاحتياطية (الأحدث أولاً)، لعرضها للمستخدم عند الاستعادة */
    fun listBackups(accessToken: String, namePrefix: String): List<DriveFile> {

        val query = URLEncoder.encode(
            "name contains '$namePrefix' and trashed=false",
            "UTF-8"
        )

        val url = URL("$FILES_ENDPOINT?q=$query&fields=files(id,name,modifiedTime)&orderBy=modifiedTime desc&pageSize=20")

        val conn = url.openConnection() as HttpURLConnection
        conn.requestMethod = "GET"
        conn.setRequestProperty("Authorization", "Bearer $accessToken")

        val response = readResponse(conn)
        conn.disconnect()

        val files = JSONObject(response).optJSONArray("files") ?: JSONArray()
        val list = mutableListOf<DriveFile>()

        for (i in 0 until files.length()) {
            val f = files.getJSONObject(i)
            list.add(DriveFile(f.getString("id"), f.getString("name"), f.optString("modifiedTime", "")))
        }

        return list
    }


    /**
     * يرفع نسخة احتياطية JSON. إن وُجد ملف بنفس الاسم مسبقاً يُحدَّث
     * (PATCH) بدل إنشاء نسخة مكررة؛ وإلا يُنشأ ملف جديد (POST).
     */
    fun uploadBackup(accessToken: String, filename: String, jsonContent: String): Boolean {
        val existing = try { findExistingBackup(accessToken, filename) } catch (e: Exception) { null }
        return uploadContent(accessToken, filename, jsonContent, existing)
    }

    /*
     * The old implementation intentionally remains represented by uploadBackup,
     * but the actual multipart code is centralized in uploadContent so the
     * automatic path cannot accidentally PATCH the manual backup file.
     */
    private fun legacyUploadBackupRemoved(accessToken: String, filename: String, jsonContent: String): Boolean {
        val existing = try {
            findExistingBackup(accessToken, filename)
        } catch (e: Exception) {
            null
        }

        val bytes = jsonContent.toByteArray(Charsets.UTF_8)

        val boundary = "debtix_backup_${System.currentTimeMillis()}"

        val metadata = JSONObject().apply {
            put("name", filename)
            put("mimeType", "application/json")
        }

        val url = if (existing != null) {
            URL("$UPLOAD_ENDPOINT/${existing.id}?uploadType=multipart")
        } else {
            URL("$UPLOAD_ENDPOINT?uploadType=multipart")
        }

        val conn = url.openConnection() as HttpURLConnection
        // ملاحظة مهمة: HttpURLConnection في Java/Android يرفض "PATCH" كطريقة
        // HTTP صراحة (setRequestMethod تتحقق من قائمة ثابتة لا تتضمنها)
        // ويرمي ProtocolException: "Invalid HTTP method: PATCH" فوراً. كانت
        // هذه هي السبب الفعلي وراء فشل كل محاولة تحديث لنسخة احتياطية
        // موجودة مسبقاً بنفس الاسم (أي كل رفعة بعد الأولى). الحل الموثّق من
        // Google لهذه المشكلة بالذات: إرسال POST فعلياً مع ترويسة
        // X-HTTP-Method-Override: PATCH، والتي تعاملها Google APIs كطلب
        // PATCH حقيقي دون الحاجة لطريقة HTTP غير مدعومة من العميل.
        conn.requestMethod = "POST"
        if (existing != null) {
            conn.setRequestProperty("X-HTTP-Method-Override", "PATCH")
        }
        conn.doOutput = true
        conn.setRequestProperty("Authorization", "Bearer $accessToken")
        conn.setRequestProperty("Content-Type", "multipart/related; boundary=$boundary")

        val body = buildString {
            append("--$boundary\r\n")
            append("Content-Type: application/json; charset=UTF-8\r\n\r\n")
            append(metadata.toString())
            append("\r\n--$boundary\r\n")
            append("Content-Type: application/json\r\n\r\n")
        }

        val closing = "\r\n--$boundary--"

        conn.outputStream.use { out: OutputStream ->
            out.write(body.toByteArray(Charsets.UTF_8))
            out.write(bytes)
            out.write(closing.toByteArray(Charsets.UTF_8))
        }

        val success = conn.responseCode in 200..299
        conn.disconnect()

        return success
    }


    /** يرفع نسخة تلقائية جديدة دون تحديث النسخة اليدوية السابقة. */
    fun uploadNewBackup(accessToken: String, filename: String, jsonContent: String): Boolean {
        return uploadContent(accessToken, filename, jsonContent, null)
    }

    private fun uploadContent(accessToken: String, filename: String, jsonContent: String, existing: DriveFile?): Boolean {
        val bytes = jsonContent.toByteArray(Charsets.UTF_8)
        val boundary = "debtix_backup_${System.currentTimeMillis()}"
        val metadata = JSONObject().apply {
            put("name", filename)
            put("mimeType", "application/json")
        }
        val url = if (existing != null) URL("$UPLOAD_ENDPOINT/${existing.id}?uploadType=multipart")
                  else URL("$UPLOAD_ENDPOINT?uploadType=multipart")
        val conn = url.openConnection() as HttpURLConnection
        conn.requestMethod = "POST"
        if (existing != null) conn.setRequestProperty("X-HTTP-Method-Override", "PATCH")
        conn.doOutput = true
        conn.setRequestProperty("Authorization", "Bearer $accessToken")
        conn.setRequestProperty("Content-Type", "multipart/related; boundary=$boundary")
        val body = buildString {
            append("--$boundary\r\n")
            append("Content-Type: application/json; charset=UTF-8\r\n\r\n")
            append(metadata.toString())
            append("\r\n--$boundary\r\n")
            append("Content-Type: application/json\r\n\r\n")
        }
        conn.outputStream.use { out ->
            out.write(body.toByteArray(Charsets.UTF_8))
            out.write(bytes)
            out.write("\r\n--$boundary--".toByteArray(Charsets.UTF_8))
        }
        val success = conn.responseCode in 200..299
        conn.disconnect()
        return success
    }

    /** يحتفظ بآخر عدد محدد من النسخ التلقائية ذات البادئة، دون لمس النسخة اليدوية. */
    fun pruneAutoBackups(accessToken: String, prefix: String, keep: Int = 5): Int {
        val files = listBackups(accessToken, prefix)
            .filter { it.name.startsWith(prefix) }
        var deleted = 0
        files.drop(keep).forEach { file ->
            val conn = (URL("$FILES_ENDPOINT/${file.id}").openConnection() as HttpURLConnection)
            conn.requestMethod = "DELETE"
            conn.setRequestProperty("Authorization", "Bearer $accessToken")
            if (conn.responseCode in 200..299) deleted++
            conn.disconnect()
        }
        return deleted
    }

    /** يُنزّل محتوى ملف نسخة احتياطية معيّن بمعرّفه (fileId) */
    fun downloadBackup(accessToken: String, fileId: String): String? {

        val url = URL("$FILES_ENDPOINT/$fileId?alt=media")

        val conn = url.openConnection() as HttpURLConnection
        conn.requestMethod = "GET"
        conn.setRequestProperty("Authorization", "Bearer $accessToken")

        if (conn.responseCode !in 200..299) {
            conn.disconnect()
            return null
        }

        val content = conn.inputStream.bufferedReader(Charsets.UTF_8).use { it.readText() }
        conn.disconnect()

        return content
    }


    private fun readResponse(conn: HttpURLConnection): String {

        val stream = if (conn.responseCode in 200..299) conn.inputStream else conn.errorStream
        val reader = BufferedReader(InputStreamReader(stream, Charsets.UTF_8))
        val text = reader.readText()
        reader.close()
        return text
    }
}
