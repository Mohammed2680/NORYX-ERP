package com.debts.android

import android.content.Intent
import android.view.Gravity
import android.view.ViewGroup
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView

class NativeInvoiceListAdapter(
    private val dark: () -> Boolean,
    private val onOpen: (NativeInvoiceRow) -> Unit
) : RecyclerView.Adapter<NativeInvoiceListAdapter.InvoiceViewHolder>() {
    private var items: List<NativeInvoiceRow> = emptyList()

    fun submitItems(newItems: List<NativeInvoiceRow>) {
        items = newItems
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): InvoiceViewHolder {
        val card = LinearLayout(parent.context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(18, 16, 18, 12)
            layoutDirection = android.view.View.LAYOUT_DIRECTION_RTL
        }
        return InvoiceViewHolder(card)
    }

    override fun onBindViewHolder(holder: InvoiceViewHolder, position: Int) = holder.bind(items[position])
    override fun getItemCount(): Int = items.size

    inner class InvoiceViewHolder(private val card: LinearLayout) : RecyclerView.ViewHolder(card) {
        private val summary = TextView(card.context).apply { textSize = 16f }
        private val openButton = Button(card.context).apply { text = "عرض ومشاركة التفاصيل" }

        init {
            card.addView(summary)
            card.addView(openButton, LinearLayout.LayoutParams(-1, 50))
        }

        fun bind(row: NativeInvoiceRow) {
            val context = card.context
            summary.setTextColor(NativeTheme.primaryText(dark()))
            card.setBackgroundColor(NativeTheme.surface(dark()))
            val amount = row.amount.toWesternDoubleOrNull()?.let { formatNativeCurrencyAmount(it, row.currencyCode) } ?: row.amount.toWesternDigitsText()
            summary.text = "فاتورة رقم ${row.number.toWesternDigitsText()} — ${row.customer}\nالمبلغ: $amount | الحالة: ${row.status.toWesternDigitsText()}\n${context.formatSystemDateText(row.date)}"
            card.setOnClickListener { onOpen(row) }
            openButton.setOnClickListener { onOpen(row) }
        }
    }
}

data class NativeInvoiceRow(
    val id: Long,
    val number: String,
    val customer: String,
    val amount: String,
    val currencyCode: String,
    val date: String,
    val status: String,
    val reason: String,
    val type: String,
    val discount: String,
    val dueDate: String,
    val invoiceType: String,
    val signatureSaved: Boolean
)
