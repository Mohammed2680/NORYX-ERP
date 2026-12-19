package com.debts.android

import android.app.Activity
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.Color
import android.os.Bundle
import android.view.View
import android.widget.Button
import androidx.core.graphics.Insets
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import android.widget.ImageButton
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import com.google.zxing.BarcodeFormat
import com.google.zxing.EncodeHintType
import com.google.zxing.MultiFormatWriter
import java.util.EnumMap

/**
 * Android-only QR access screen. The QR contains navigation data only; it
 * never includes a user id, credentials, token, or application data.
 */
class QrAccessActivity : Activity() {

    companion object {
        private const val QR_SIZE = 900
        private const val QR_SOURCE_PARAMETER = "?source=qr"
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        setContentView(R.layout.activity_qr_access)

        val isDark = (resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES
        applyTheme(isDark)
        applySystemBarInsets()

        val closeButton = findViewById<Button>(R.id.qrCloseButton)
        val closeIcon = findViewById<ImageButton>(R.id.qrCloseIcon)
        closeButton.setOnClickListener { finish() }
        closeIcon.setOnClickListener { finish() }

        val url = getString(R.string.debtix_web_login_url) + QR_SOURCE_PARAMETER
        val qrImage = findViewById<ImageView>(R.id.qrImage)
        qrImage.contentDescription = getString(R.string.qr_access_content_description)
        qrImage.setImageBitmap(createQrBitmap(url))
    }

    private fun createQrBitmap(value: String): Bitmap {
        val hints = EnumMap<EncodeHintType, Any>(EncodeHintType::class.java).apply {
            put(EncodeHintType.MARGIN, 2)
            put(EncodeHintType.CHARACTER_SET, "UTF-8")
            put(EncodeHintType.ERROR_CORRECTION, com.google.zxing.qrcode.decoder.ErrorCorrectionLevel.M)
        }
        val matrix = MultiFormatWriter().encode(value, BarcodeFormat.QR_CODE, QR_SIZE, QR_SIZE, hints)
        return Bitmap.createBitmap(matrix.width, matrix.height, Bitmap.Config.ARGB_8888).also { bitmap ->
            for (x in 0 until matrix.width) {
                for (y in 0 until matrix.height) {
                    bitmap.setPixel(x, y, if (matrix.get(x, y)) Color.BLACK else Color.WHITE)
                }
            }
        }
    }

    private fun applyTheme(isDark: Boolean) {
        val root = findViewById<ScrollView>(R.id.qrScroll)
        val content = findViewById<LinearLayout>(R.id.qrRoot)
        val title = findViewById<TextView>(R.id.qrTitle)
        val description = findViewById<TextView>(R.id.qrDescription)
        val supporting = findViewById<TextView>(R.id.qrSupporting)
        val qrImage = findViewById<ImageView>(R.id.qrImage)
        val closeIcon = findViewById<ImageButton>(R.id.qrCloseIcon)

        val background = if (isDark) Color.rgb(15, 29, 52) else Color.rgb(245, 247, 251)
        val text = if (isDark) Color.WHITE else Color.rgb(11, 42, 91)
        val muted = if (isDark) Color.rgb(205, 214, 228) else Color.rgb(83, 97, 116)
        root.setBackgroundColor(background)
        content.setBackgroundColor(background)
        title.setTextColor(text)
        description.setTextColor(muted)
        supporting.setTextColor(muted)
        closeIcon.setColorFilter(text)
        qrImage.setBackgroundColor(Color.WHITE)
        // The edge-to-edge root background now paints behind both system bars.
        // The icon contrast is controlled through WindowInsetsControllerCompat.
        WindowInsetsControllerCompat(window, root).apply {
            isAppearanceLightStatusBars = !isDark
            isAppearanceLightNavigationBars = !isDark
        }
    }

    /** Applies system bars once to the scroll content; no second WebView-style inset pass. */
    private fun applySystemBarInsets() {
        val root = findViewById<ScrollView>(R.id.qrScroll)
        val content = findViewById<LinearLayout>(R.id.qrRoot)
        val base = (24 * resources.displayMetrics.density).toInt()
        val insetTypes = WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
        ViewCompat.setOnApplyWindowInsetsListener(root) { _, windowInsets ->
            val bars = windowInsets.getInsets(insetTypes)
            content.setPadding(base, base + bars.top, base, base + bars.bottom)
            WindowInsetsCompat.Builder(windowInsets)
                .setInsets(insetTypes, Insets.NONE)
                .build()
        }
        ViewCompat.requestApplyInsets(root)
    }
}
