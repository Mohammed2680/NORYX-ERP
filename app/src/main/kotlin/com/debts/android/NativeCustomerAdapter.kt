package com.debts.android

import android.content.Intent
import android.graphics.Color
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.LinearLayout
import android.widget.TextView
import androidx.core.content.ContextCompat
import androidx.recyclerview.widget.RecyclerView

class NativeCustomerAdapter(
    private val onEdit: (NativeCustomer) -> Unit,
    private val onDelete: (NativeCustomer) -> Unit
) : RecyclerView.Adapter<NativeCustomerAdapter.CustomerViewHolder>() {
    private var items: List<NativeCustomer> = emptyList()

    fun submitItems(newItems: List<NativeCustomer>) {
        items = newItems
        notifyDataSetChanged()
    }

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): CustomerViewHolder {
        val context = parent.context
        val card = LinearLayout(context).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(22, 18, 22, 18)
            background = ContextCompat.getDrawable(context, R.drawable.card_white)
        }
        return CustomerViewHolder(card)
    }

    override fun onBindViewHolder(holder: CustomerViewHolder, position: Int) {
        holder.bind(items[position])
    }

    override fun getItemCount(): Int = items.size

    inner class CustomerViewHolder(private val card: LinearLayout) : RecyclerView.ViewHolder(card) {
        private val name = TextView(card.context).apply {
            textSize = 18f
            setTextColor(Color.rgb(11, 42, 91))
            setTypeface(typeface, android.graphics.Typeface.BOLD)
        }
        private val detail = TextView(card.context).apply {
            textSize = 14f
            setTextColor(Color.DKGRAY)
        }
        private val actions = LinearLayout(card.context).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }

        init {
            card.addView(name)
            card.addView(detail)
            actions.addView(actionButton("دين جديد"))
            actions.addView(actionButton("دفعة"))
            actions.addView(actionButton("تعديل"))
            card.addView(actions)
            card.layoutParams = RecyclerView.LayoutParams(-1, -2).apply {
                setMargins(0, 12, 0, 0)
            }
        }

        private fun actionButton(label: String): Button = Button(card.context).apply {
            text = label
            layoutParams = LinearLayout.LayoutParams(0, 52, 1f)
        }

        fun bind(customer: NativeCustomer) {
            name.text = customer.name
            detail.text = "${customer.phone}\n${customer.address}"
            card.setOnClickListener {
                card.context.startActivity(Intent(card.context, NativeCustomerDetailsActivity::class.java).apply {
                    putExtra("id", customer.id)
                    putExtra("name", customer.name)
                    putExtra("phone", customer.phone)
                    putExtra("amount", customer.amount.toString())
                })
            }
            (actions.getChildAt(0) as Button).setOnClickListener {
                card.context.startActivity(Intent(card.context, NativeDebtActivity::class.java).apply {
                    putExtra("customerId", customer.id)
                    putExtra("name", customer.name)
                })
            }
            (actions.getChildAt(1) as Button).setOnClickListener {
                card.context.startActivity(Intent(card.context, NativePaymentActivity::class.java).apply {
                    putExtra("customerId", customer.id)
                    putExtra("name", customer.name)
                    putExtra("phone", customer.phone)
                })
            }
            (actions.getChildAt(2) as Button).setOnClickListener { onEdit(customer) }
            card.setOnLongClickListener {
                onDelete(customer)
                true
            }
        }
    }
}
