package com.debts.android

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Path
import android.util.AttributeSet
import android.view.MotionEvent
import android.view.View
import android.util.Base64
import java.io.ByteArrayOutputStream

/** Lightweight signature pad compatible with the existing custSignature data-url field. */
class NativeSignatureView @JvmOverloads constructor(
    context: Context,
    attrs: AttributeSet? = null
) : View(context, attrs) {
    private val drawing = Path()
    private val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = Color.rgb(20, 30, 45)
        style = Paint.Style.STROKE
        strokeWidth = 5f
        strokeCap = Paint.Cap.ROUND
        strokeJoin = Paint.Join.ROUND
    }
    private var hasInk = false

    init { setBackgroundColor(Color.WHITE) }

    override fun onDraw(canvas: Canvas) {
        super.onDraw(canvas)
        canvas.drawPath(drawing, paint)
    }

    override fun onTouchEvent(event: MotionEvent): Boolean {
        when (event.actionMasked) {
            MotionEvent.ACTION_DOWN -> { drawing.moveTo(event.x, event.y); hasInk = true; invalidate(); return true }
            MotionEvent.ACTION_MOVE -> { drawing.lineTo(event.x, event.y); invalidate(); return true }
            MotionEvent.ACTION_UP -> { invalidate(); return true }
        }
        return true
    }

    fun clear() { drawing.reset(); hasInk = false; invalidate() }

    // Snapshot compression is intentionally synchronous because the existing
    // caller expects an immediate data URL after the save-button tap.
    @SuppressLint("WrongThread")
    fun toDataUrl(): String? {
        if (!hasInk || width <= 0 || height <= 0) return null
        val bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        canvas.drawColor(Color.WHITE)
        canvas.drawPath(drawing, paint)
        val out = ByteArrayOutputStream()
        bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)
        bitmap.recycle()
        return "data:image/png;base64," + Base64.encodeToString(out.toByteArray(), Base64.NO_WRAP)
    }
}
