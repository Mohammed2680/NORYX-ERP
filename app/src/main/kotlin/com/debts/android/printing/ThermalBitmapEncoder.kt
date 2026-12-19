package com.debts.android.printing

import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Color
import android.util.Base64
import java.io.ByteArrayOutputStream
import java.nio.charset.Charset

/** Converts the WebView-rendered document bitmap to printer-native raster commands. */
object ThermalBitmapEncoder {
    private const val MAX_IMAGE_BYTES = 12 * 1024 * 1024
    private const val MAX_PIXELS = 12_000_000
    private val ascii: Charset = Charsets.US_ASCII

    fun encodeDataUrl(dataUrl: String, profile: PrinterProfile, copies: Int = 1): ByteArray {
        require(profile.widthDots in 128..2048) { "عرض الطباعة غير صالح" }
        val encoded = dataUrl.substringAfter(',', dataUrl).trim()
        require(encoded.isNotEmpty() && encoded.length <= MAX_IMAGE_BYTES * 2) { "صورة المستند فارغة أو كبيرة" }
        val sourceBytes = Base64.decode(encoded, Base64.DEFAULT)
        require(sourceBytes.size <= MAX_IMAGE_BYTES) { "حجم صورة المستند أكبر من الحد المسموح" }
        val decoded = BitmapFactory.decodeByteArray(sourceBytes, 0, sourceBytes.size)
            ?: throw IllegalArgumentException("تعذر قراءة صورة المستند")
        try {
            val height = (decoded.height.toDouble() * profile.widthDots / decoded.width).toInt().coerceAtLeast(1)
            require(profile.widthDots.toLong() * height <= MAX_PIXELS) { "المستند طويل جدًا للطباعة الحرارية" }
            val bitmap = if (decoded.width == profile.widthDots) decoded else Bitmap.createScaledBitmap(decoded, profile.widthDots, height, true)
            try {
                val raster = toMonochrome(bitmap)
                val count = copies.coerceIn(1, 5)
                return when (profile.protocol) {
                    "escpos" -> encodeEscPos(raster, profile.widthDots, bitmap.height, count, profile.cutAfterPrint)
                    "zpl" -> encodeZpl(raster, profile.widthDots, bitmap.height, count)
                    "tspl" -> encodeTspl(raster, profile.widthDots, bitmap.height, profile.paperWidthMm, count)
                    else -> throw IllegalArgumentException("البروتوكول غير مدعوم للطباعة الحرارية")
                }
            } finally {
                if (bitmap !== decoded) bitmap.recycle()
            }
        } finally { decoded.recycle() }
    }

    private fun toMonochrome(bitmap: Bitmap): ByteArray {
        val width = bitmap.width
        val height = bitmap.height
        val rowBytes = (width + 7) / 8
        val out = ByteArray(rowBytes * height)
        val row = IntArray(width)
        for (y in 0 until height) {
            bitmap.getPixels(row, 0, width, 0, y, width, 1)
            val base = y * rowBytes
            for (x in 0 until width) {
                val pixel = row[x]
                val luminance = (Color.red(pixel) * 299 + Color.green(pixel) * 587 + Color.blue(pixel) * 114) / 1000
                if (luminance < 188) out[base + x / 8] = (out[base + x / 8].toInt() or (0x80 shr (x % 8))).toByte()
            }
        }
        return out
    }

    private fun encodeEscPos(raster: ByteArray, width: Int, height: Int, copies: Int, cut: Boolean): ByteArray {
        val bytesPerRow = (width + 7) / 8
        val out = ByteArrayOutputStream()
        repeat(copies) {
            out.write(byteArrayOf(0x1B, 0x40, 0x1B, 0x61, 0x01))
            var y = 0
            while (y < height) {
                val rows = minOf(256, height - y)
                out.write(byteArrayOf(0x1D, 0x76, 0x30, 0x00, bytesPerRow.toByte(), (bytesPerRow shr 8).toByte(), rows.toByte(), (rows shr 8).toByte()))
                out.write(raster, y * bytesPerRow, rows * bytesPerRow)
                y += rows
            }
            out.write(byteArrayOf(0x0A, 0x0A))
            if (cut) out.write(byteArrayOf(0x1D, 0x56, 0x00))
        }
        return out.toByteArray()
    }

    private fun encodeZpl(raster: ByteArray, width: Int, height: Int, copies: Int): ByteArray {
        val bytesPerRow = (width + 7) / 8
        val hex = StringBuilder(raster.size * 2)
        for (value in raster) hex.append(String.format("%02X", value.toInt() and 0xFF))
        return "^XA\n^PW$width\n^LL$height\n^FO0,0^GFA,${raster.size},${raster.size},$bytesPerRow,$hex^FS\n^PQ$copies\n^XZ\n".toByteArray(ascii)
    }

    private fun encodeTspl(raster: ByteArray, width: Int, height: Int, widthMm: Int, copies: Int): ByteArray {
        val bytesPerRow = (width + 7) / 8
        val heightMm = (height * widthMm.toDouble() / width).coerceAtLeast(1.0)
        val header = "SIZE ${widthMm} mm,${"%.1f".format(java.util.Locale.US, heightMm)} mm\nGAP 0,0\nCLS\nBITMAP 0,0,$bytesPerRow,$height,0,".toByteArray(ascii)
        val footer = "\nPRINT $copies\n".toByteArray(ascii)
        return ByteArrayOutputStream(header.size + raster.size + footer.size).apply { write(header); write(raster); write(footer) }.toByteArray()
    }
}
