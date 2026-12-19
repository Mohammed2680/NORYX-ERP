package com.debts.android

import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.recyclerview.widget.RecyclerView


data class DebtItem(
    val amount: String,
    val reason: String,
    val date: String
)



class DebtAdapter(
    private val debts: List<DebtItem>
) : RecyclerView.Adapter<DebtAdapter.DebtViewHolder>() {



    class DebtViewHolder(view: View) :
        RecyclerView.ViewHolder(view) {


        val amount =
            view.findViewById<TextView>(
                R.id.debtAmountItem
            )


        val reason =
            view.findViewById<TextView>(
                R.id.debtReasonItem
            )


        val date =
            view.findViewById<TextView>(
                R.id.debtDateItem
            )

    }




    override fun onCreateViewHolder(
        parent: ViewGroup,
        viewType: Int
    ): DebtViewHolder {


        val view =
            LayoutInflater.from(
                parent.context
            ).inflate(
                R.layout.debt_item,
                parent,
                false
            )


        return DebtViewHolder(view)

    }





    override fun onBindViewHolder(
        holder: DebtViewHolder,
        position: Int
    ) {


        val debt =
            debts[position]


        holder.amount.text =
            "💰 ${debt.amount} ريال"


        holder.reason.text =
            "📝 ${debt.reason}"


        holder.date.text =
            "📅 ${debt.date}"


    }





    override fun getItemCount(): Int {

        return debts.size

    }


}