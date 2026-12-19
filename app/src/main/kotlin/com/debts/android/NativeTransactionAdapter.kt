package com.debts.android

import android.graphics.Color
import android.view.Gravity
import android.view.ViewGroup
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView

class NativeTransactionAdapter(
    private val onEdit: (NativeTransaction) -> Unit,
    private val onDelete: (NativeTransaction) -> Unit
) : RecyclerView.Adapter<NativeTransactionAdapter.TransactionViewHolder>() {
    private var items: List<NativeTransaction> = emptyList()

    fun submitItems(newItems: List<NativeTransaction>) {
        items = newItems
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): TransactionViewHolder {
        val row = LinearLayout(parent.context).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding(14, 10, 8, 10)
            gravity = Gravity.CENTER_VERTICAL
            setBackgroundColor(Color.WHITE)
            layoutDirection = android.view.View.LAYOUT_DIRECTION_RTL
        }
        return TransactionViewHolder(row)
    }

    override fun onBindViewHolder(holder: TransactionViewHolder, position: Int) {
        holder.bind(items[position])
    }

    override fun getItemCount(): Int = items.size

    inner class TransactionViewHolder(private val row: LinearLayout) : RecyclerView.ViewHolder(row) {
        private val details = TextView(row.context).apply {
            textSize = 16f
            setTextColor(Color.rgb(11, 42, 91))
            setPadding(4, 4, 8, 4)
        }
        private val menuButton = Button(row.context).apply {
            text = "⋮"
            textSize = 24f
            contentDescription = "خيارات العملية"
            setTextColor(Color.rgb(11, 42, 91))
            setPadding(0, 0, 0, 2)
            minWidth = 52
            minimumWidth = 52
        }

        init {
            row.addView(details, LinearLayout.LayoutParams(0, -2, 1f))
            row.addView(menuButton, LinearLayout.LayoutParams(58, 58))
        }

        fun bind(tx: NativeTransaction) {
            val sign = if (tx.type == "debt") "+" else "−"
            val date = (row.context as android.content.Context).formatSystemDateText(tx.date)
            val time = (row.context as android.content.Context).formatSystemTimeText(tx.time)
            details.text = "$sign ${formatNativeCurrencyAmount(tx.amount, tx.currencyCode)} — ${tx.reason.ifBlank { "بدون وصف" }}\n$date $time"
            menuButton.setOnClickListener { anchor ->
                android.widget.PopupMenu(row.context, anchor).apply {
                    menu.add("تعديل").setOnMenuItemClickListener { onEdit(tx); true }
                    menu.add("حذف").setOnMenuItemClickListener { onDelete(tx); true }
                }.show()
            }
        }
    }
}
