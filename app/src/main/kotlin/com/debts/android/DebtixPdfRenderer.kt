package com.debts.android

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.util.Base64
import com.google.zxing.BarcodeFormat
import com.google.zxing.MultiFormatWriter
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.text.DecimalFormat
import java.text.DecimalFormatSymbols
import java.util.Locale
import android.graphics.pdf.PdfDocument

/**
 * Single light-only A4 renderer for all Native PDF exports.
 * It reads the existing settings blob and never changes persistence or business data.
 */
object DebtixPdfRenderer {
    private const val WIDTH = 595
    private const val HEIGHT = 842
    private const val MARGIN = 36f
    private const val QR_URL = "https://debtix.mtaltawaf.com/app"
    private val navy = Color.rgb(11, 42, 91)
    private val accent = Color.rgb(142, 240, 178)
    private val ink = Color.rgb(35, 42, 52)
    private val border = Color.rgb(225, 229, 235)
    private val soft = Color.rgb(248, 249, 251)

    data class Table(val columns: List<String>, val rows: List<List<String>>)

    fun save(
        context: Context,
        title: String,
        subtitle: String = "",
        customer: String = "",
        phone: String = "",
        address: String = "",
        notes: String = "",
        summary: List<Pair<String, String>> = emptyList(),
        table: Table = Table(emptyList(), emptyList()),
        filename: String,
        language: String = "ar"
    ): Boolean {
        val rtl = language.lowercase(Locale.US) != "en"
        val identity = readIdentity(context)
        val pdf = PdfDocument()
        var pageNo = 1
        var page = pdf.startPage(PdfDocument.PageInfo.Builder(WIDTH, HEIGHT, pageNo).create())
        var canvas = page.canvas
        val statement = rtl && title.contains("كشف حساب")
        var y = if (statement) drawStatementHeader(canvas, identity, subtitle, customer) else drawHeader(canvas, identity, title, subtitle, customer, phone, address, notes, rtl)
        if (!statement && summary.isNotEmpty()) y = drawSummary(canvas, summary, y, rtl)
        if (table.columns.isNotEmpty()) {
            y = if (statement) drawStatementTableHeader(canvas, y) else drawTableHeader(canvas, table.columns, y, rtl)
            table.rows.forEach { row ->
                val rowHeight = 24f
                if (y + rowHeight > HEIGHT - 88f) {
                    if (statement) drawStatementFooter(canvas) else drawFooter(canvas, pageNo, rtl)
                    pdf.finishPage(page)
                    pageNo++
                    page = pdf.startPage(PdfDocument.PageInfo.Builder(WIDTH, HEIGHT, pageNo).create())
                    canvas = page.canvas
                    y = if (statement) drawStatementHeader(canvas, identity, subtitle, customer) else drawHeader(canvas, identity, title, subtitle, customer, phone, address, notes, rtl)
                    y = if (statement) drawStatementTableHeader(canvas, y) else drawTableHeader(canvas, table.columns, y, rtl)
                }
                if (statement) drawStatementRow(canvas, row, y) else drawRow(canvas, row, y, rtl)
                y += rowHeight
            }
        }
        if (statement) {
            if (y > HEIGHT - 130f) {
                drawStatementFooter(canvas); pdf.finishPage(page); pageNo++
                page = pdf.startPage(PdfDocument.PageInfo.Builder(WIDTH, HEIGHT, pageNo).create()); canvas = page.canvas
                y = drawStatementHeader(canvas, identity, subtitle, customer); y = drawStatementTableHeader(canvas, y)
            }
            drawStatementTotal(canvas, summary, y); drawStatementFooter(canvas); pdf.finishPage(page)
            return try {
                val output = ByteArrayOutputStream(); pdf.writeTo(output); pdf.close()
                NativeExportAdapter(context).saveDataUrl("data:application/pdf;base64," + Base64.encodeToString(output.toByteArray(), Base64.NO_WRAP), filename, "application/pdf")
            } catch (_: Throwable) { try { pdf.close() } catch (_: Throwable) {}; false }
        }
        if (y > HEIGHT - 130f) {
            drawFooter(canvas, pageNo, rtl)
            pdf.finishPage(page)
            pageNo++
            page = pdf.startPage(PdfDocument.PageInfo.Builder(WIDTH, HEIGHT, pageNo).create())
            canvas = page.canvas
            y = drawHeader(canvas, identity, title, subtitle, customer, phone, address, notes, rtl)
        }
        drawFooter(canvas, pageNo, rtl)
        pdf.finishPage(page)
        return try {
            val output = ByteArrayOutputStream()
            pdf.writeTo(output)
            pdf.close()
            NativeExportAdapter(context).saveDataUrl(
                "data:application/pdf;base64," + Base64.encodeToString(output.toByteArray(), Base64.NO_WRAP),
                filename,
                "application/pdf"
            )
        } catch (_: Throwable) {
            try { pdf.close() } catch (_: Throwable) { }
            false
        }
    }

    private data class Identity(val name: String, val address: String, val phone: String, val logo: Bitmap?, val primary: Int, val accent: Int)

    private fun clean(value: String): String {
        val text = value.toWesternDigitsText().trim()
        return if (text in setOf("—", "...", ".")) "" else text
    }

    private fun readIdentity(context: Context): Identity {
        return try {
            val db = DatabaseHelper(context)
            val root = JSONObject(db.getSettingsBlob(NativeAuthSession(context).currentUserId()).orEmpty())
            val identity = root.optJSONObject("invoiceIdentity") ?: root.optJSONObject("invoice") ?: root
            val print = root.optJSONObject("printSettings") ?: JSONObject()
            fun color(value: String, fallback: Int): Int {
                if (value.isBlank()) return fallback
                return try { Color.parseColor(value) } catch (_: Throwable) { fallback }
            }
            val logoValue = sequenceOf(identity.optString("logo"), identity.optString("logoData"), root.optString("logo"), root.optString("logoData"))
                .firstOrNull { it.isNotBlank() }.orEmpty()
            val logo = if (print.optBoolean("showLogo", true) && logoValue.isNotBlank()) {
                try { val bytes = Base64.decode(logoValue.substringAfter("base64,"), Base64.DEFAULT); BitmapFactory.decodeByteArray(bytes, 0, bytes.size) } catch (_: Throwable) { null }
            } else try { context.assets.open("images/logo.png").use { BitmapFactory.decodeStream(it) } } catch (_: Throwable) { null }
            Identity(
                clean(root.optString("shopName", root.optString("storeName", "نوريكس"))).ifBlank { "نوريكس" },
                clean(root.optString("address")), clean(root.optString("phone")), logo,
                color(identity.optString("primaryColor", "#0B2A5B"), navy),
                color(identity.optString("accentColor", "#8EF0B2"), accent)
            )
        } catch (_: Throwable) { Identity("نوريكس", "", "", null, navy, accent) }
    }

    private fun drawStatementHeader(c: Canvas, id: Identity, subtitle: String, customer: String): Float {
        c.drawColor(Color.WHITE)
        val center = WIDTH / 2f
        id.logo?.let { bitmap ->
            val w = 72f; val h = w * bitmap.height / bitmap.width.toFloat()
            c.drawBitmap(bitmap, null, RectF(center - w / 2, 18f, center + w / 2, 18f + h), Paint(Paint.ANTI_ALIAS_FLAG))
        } ?: c.drawText("NORYX", center, 42f, paint(navy, 19f, true, Paint.Align.CENTER))
        c.drawText("تاريخ الإصدار: ${java.text.SimpleDateFormat("yyyy/MM/dd", Locale.US).format(java.util.Date())}", MARGIN, 35f, paint(ink, 8.5f, false, Paint.Align.LEFT))
        c.drawText(id.name, WIDTH - MARGIN, 28f, paint(navy, 12f, true, Paint.Align.RIGHT))
        c.drawText("العنوان: ${id.address.ifBlank { "—" }}", WIDTH - MARGIN, 44f, paint(ink, 8.5f, false, Paint.Align.RIGHT))
        c.drawText("الهاتف: ${id.phone.ifBlank { "—" }}", WIDTH - MARGIN, 60f, paint(ink, 8.5f, false, Paint.Align.RIGHT))
        c.drawLine(MARGIN, 78f, WIDTH - MARGIN, 78f, paint(navy, 1f, false, Paint.Align.LEFT))
        c.drawText("كشف حساب: ${clean(customer).ifBlank { "—" }}", center, 108f, paint(navy, 17f, true, Paint.Align.CENTER))
        c.drawText(clean(subtitle).ifBlank { "من تاريخ — إلى تاريخ —" }, center, 127f, paint(Color.DKGRAY, 9f, false, Paint.Align.CENTER))
        return 153f
    }

    private fun drawStatementTableHeader(c: Canvas, top: Float): Float {
        c.drawRect(MARGIN, top - 15f, WIDTH - MARGIN, top + 10f, paint(navy, 1f, false, Paint.Align.LEFT).also { it.style = Paint.Style.FILL })
        val p = paint(Color.WHITE, 8.5f, true, Paint.Align.CENTER)
        c.drawText("التفاصيل", 110f, top, p); c.drawText("عليه", 245f, top, p); c.drawText("له", 325f, top, p); c.drawText("الرصيد", 430f, top, p); c.drawText("التاريخ", 530f, top, p)
        return top + 27f
    }

    private fun drawStatementRow(c: Canvas, row: List<String>, top: Float) {
        val type = row.getOrNull(1).orEmpty(); val debt = type == "دين"; val payment = !debt && type.isNotBlank()
        val detail = "${row.getOrNull(2).orEmpty().ifBlank { "—" }} · $type".take(30)
        c.drawLine(MARGIN, top + 10f, WIDTH - MARGIN, top + 10f, paint(border, .7f, false, Paint.Align.LEFT))
        c.drawText(detail, 110f, top, paint(ink, 8.2f, false, Paint.Align.CENTER))
        c.drawText(if (debt) row.getOrNull(3).orEmpty() else "—", 245f, top, paint(if (debt) Color.rgb(196, 52, 57) else ink, 8.2f, true, Paint.Align.CENTER))
        c.drawText(if (payment) row.getOrNull(3).orEmpty() else "—", 325f, top, paint(if (payment) Color.rgb(36, 160, 92) else ink, 8.2f, true, Paint.Align.CENTER))
        c.drawText(row.getOrNull(4).orEmpty(), 430f, top, paint(navy, 8.2f, true, Paint.Align.CENTER)); c.drawText(row.getOrNull(0).orEmpty(), 530f, top, paint(ink, 8.2f, false, Paint.Align.CENTER))
    }

    private fun drawStatementTotal(c: Canvas, summary: List<Pair<String, String>>, top: Float) {
        c.drawRect(MARGIN, top - 15f, WIDTH - MARGIN, top + 58f, paint(Color.rgb(232, 248, 237), 1f, false, Paint.Align.LEFT).also { it.style = Paint.Style.FILL })
        c.drawText("الإجمالي", WIDTH - MARGIN - 10f, top + 3f, paint(navy, 10f, true, Paint.Align.RIGHT))
        summary.take(3).forEachIndexed { index, item -> c.drawText("${item.first}: ${item.second}", MARGIN + 10f + index * 174f, top + 27f, paint(ink, 8.2f, index == 2, Paint.Align.LEFT)) }
    }

    private fun drawStatementFooter(c: Canvas) {
        val top = HEIGHT - 46f
        c.drawRect(0f, top, WIDTH.toFloat(), HEIGHT.toFloat(), paint(navy, 1f, false, Paint.Align.LEFT).also { it.style = Paint.Style.FILL })
        c.drawText("شكرًا لتعاملكم معنا، نأمل مراجعة الحساب باستمرار.", WIDTH / 2f, top + 17f, paint(Color.WHITE, 8.2f, false, Paint.Align.CENTER))
        c.drawText("تم إنشاء الكشف من تطبيق NORYX", WIDTH / 2f, top + 33f, paint(Color.rgb(31, 190, 181), 8.2f, true, Paint.Align.CENTER))
    }

    private fun drawHeader(c: Canvas, id: Identity, title: String, subtitle: String, customer: String, phone: String, address: String, notes: String, rtl: Boolean): Float {
        c.drawColor(Color.WHITE)
        val center = WIDTH / 2f
        val bold = paint(id.primary, 17f, true, Paint.Align.CENTER)
        val small = paint(Color.DKGRAY, 9f, false, Paint.Align.CENTER)
        var y = 38f
        id.logo?.let { bitmap ->
            val w = 62f; val h = w * bitmap.height / bitmap.width.toFloat()
            c.drawBitmap(bitmap, null, RectF(center - w / 2, y - 14, center + w / 2, y - 14 + h), Paint(Paint.ANTI_ALIAS_FLAG))
            y += h
        } ?: run { c.drawText("Noryx | نوريكس", center, y, bold); y += 21f }
        c.drawText(id.name, center, y, bold); y += 15f
        if (id.address.isNotBlank()) { c.drawText(if (rtl) "العنوان: ${clean(id.address)}" else "Address: ${clean(id.address)}", center, y, small); y += 13f }
        if (id.phone.isNotBlank()) { c.drawText(if (rtl) "رقم الهاتف: ${clean(id.phone)}" else "Phone: ${clean(id.phone)}", center, y, small); y += 13f }
        c.drawText(clean(title), center, y + 2f, bold); y += 17f
        if (customer.isNotBlank()) { c.drawText(if (rtl) "العميل: ${clean(customer)}" else "Customer: ${clean(customer)}", center, y, small); y += 13f }
        if (phone.isNotBlank()) { c.drawText(if (rtl) "رقم الهاتف: ${clean(phone)}" else "Phone: ${clean(phone)}", center, y, small); y += 13f }
        if (address.isNotBlank()) { c.drawText(if (rtl) "العنوان: ${clean(address)}" else "Address: ${clean(address)}", center, y, small); y += 13f }
        if (notes.isNotBlank()) { c.drawText(if (rtl) "الملاحظة: ${clean(notes)}" else "Note: ${clean(notes)}", center, y, small); y += 13f }
        if (subtitle.isNotBlank()) { c.drawText(clean(subtitle), center, y, small); y += 13f }
        val line = paint(id.accent, 2.5f, false, Paint.Align.LEFT)
        c.drawLine(MARGIN, y + 4f, WIDTH - MARGIN, y + 4f, paint(border, .7f, false, Paint.Align.LEFT))
        c.drawLine(MARGIN, y + 8f, WIDTH - MARGIN, y + 8f, line)
        return y + 25f
    }

    private fun drawSummary(c: Canvas, items: List<Pair<String, String>>, top: Float, rtl: Boolean): Float {
        val h = 28f * items.size + 12f
        c.drawRoundRect(RectF(MARGIN, top, WIDTH - MARGIN, top + h), 6f, 6f, paint(soft, 1f, false, Paint.Align.LEFT).also { it.style = Paint.Style.FILL })
        var y = top + 20f
        val label = paint(ink, 10f, false, if (rtl) Paint.Align.RIGHT else Paint.Align.LEFT)
        val value = paint(navy, 10f, true, if (rtl) Paint.Align.LEFT else Paint.Align.RIGHT)
        items.forEachIndexed { index, item ->
            val left = MARGIN + 12f; val right = WIDTH - MARGIN - 12f
            if (rtl) { c.drawText(clean(item.first), right, y, label); c.drawText(clean(item.second), left, y, value) }
            else { c.drawText(clean(item.first), left, y, label); c.drawText(clean(item.second), right, y, value) }
            if (index < items.lastIndex) c.drawLine(left, y + 8f, right, y + 8f, paint(border, .7f, false, Paint.Align.LEFT))
            y += 28f
        }
        return top + h + 14f
    }

    private fun drawTableHeader(c: Canvas, columns: List<String>, top: Float, rtl: Boolean): Float {
        val width = (WIDTH - 2 * MARGIN) / columns.size.coerceAtLeast(1)
        c.drawRect(MARGIN, top - 15f, WIDTH - MARGIN, top + 10f, paint(navy, 1f, false, Paint.Align.LEFT).also { it.style = Paint.Style.FILL })
        val header = paint(Color.WHITE, 8.5f, true, if (rtl) Paint.Align.RIGHT else Paint.Align.LEFT)
        columns.forEachIndexed { i, text ->
            val x = if (rtl) WIDTH - MARGIN - i * width - 6f else MARGIN + i * width + 6f
            c.drawText(clean(text).take(22), x, top, header)
        }
        return top + 27f
    }

    private fun drawRow(c: Canvas, row: List<String>, top: Float, rtl: Boolean) {
        val width = (WIDTH - 2 * MARGIN) / row.size.coerceAtLeast(1)
        c.drawRect(MARGIN, top - 15f, WIDTH - MARGIN, top + 10f, paint(Color.WHITE, 1f, false, Paint.Align.LEFT).also { it.style = Paint.Style.FILL })
        val text = paint(ink, 8.5f, false, if (rtl) Paint.Align.RIGHT else Paint.Align.LEFT)
        row.forEachIndexed { i, value ->
            val x = if (rtl) WIDTH - MARGIN - i * width - 6f else MARGIN + i * width + 6f
            c.drawText(clean(value.replace("\n", " ")).take(28), x, top, text)
        }
        c.drawLine(MARGIN, top + 10f, WIDTH - MARGIN, top + 10f, paint(border, .7f, false, Paint.Align.LEFT))
    }

    private fun drawFooter(c: Canvas, page: Int, rtl: Boolean) {
        val y = HEIGHT - 62f
        c.drawLine(MARGIN, y - 8f, WIDTH - MARGIN, y - 8f, paint(border, .7f, false, Paint.Align.LEFT))
        val matrix = try { MultiFormatWriter().encode(QR_URL, BarcodeFormat.QR_CODE, 42, 42) } catch (_: Throwable) { null }
        matrix?.let {
            val left = if (rtl) WIDTH - MARGIN - 42f else MARGIN
            val p = paint(Color.BLACK, 1f, false, Paint.Align.LEFT).also { it.style = Paint.Style.FILL }
            for (x in 0 until it.width) for (yy in 0 until it.height) if (it.get(x, yy)) c.drawRect(left + x, y + yy, left + x + 1f, y + yy + 1f, p)
        }
        val center = if (rtl) MARGIN + 195f else WIDTH - MARGIN - 195f
        val footer = paint(Color.DKGRAY, 8.5f, false, Paint.Align.CENTER)
        c.drawText(if (rtl) "حمّل تطبيق نوريكس" else "Download Noryx", center, y + 15f, footer)
        c.drawText(if (rtl) "تم إنشاء هذا بواسطة نوريكس | Noryx" else "Created with Noryx | نوريكس", center, y + 29f, footer)
        c.drawText(if (rtl) "صفحة $page" else "Page $page", center, y + 43f, footer)
    }

    private fun paint(color: Int, size: Float, bold: Boolean, align: Paint.Align) = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        this.color = color; textSize = size; textAlign = align; typeface = if (bold) Typeface.DEFAULT_BOLD else Typeface.DEFAULT
    }
}
