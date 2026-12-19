package com.debts.android

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView


data class InvoiceItem(
    val description: String,
    val quantity: String,
    val amount: String
)


class InvoiceAdapter(
    private val items: List<InvoiceItem>
) : RecyclerView.Adapter<InvoiceAdapter.InvoiceViewHolder>() {


    class InvoiceViewHolder(view: View) :
        RecyclerView.ViewHolder(view) {

        val description: TextView =
            view.findViewById(R.id.itemDescription)

        val quantity: TextView =
            view.findViewById(R.id.itemQuantity)

        val amount: TextView =
            view.findViewById(R.id.itemAmount)

    }



    override fun onCreateViewHolder(
        parent: ViewGroup,
        viewType: Int
    ): InvoiceViewHolder {


        val view = LayoutInflater.from(parent.context)
            .inflate(
                R.layout.invoice_item,
                parent,
                false
            )


        return InvoiceViewHolder(view)
    }



    override fun onBindViewHolder(
        holder: InvoiceViewHolder,
        position: Int
    ) {

        val item = items[position]


        holder.description.text =
            item.description


        holder.quantity.text =
            item.quantity


        holder.amount.text =
            "${item.amount} ريال"

    }



    override fun getItemCount(): Int {
        return items.size
    }

}