package com.debts.android

import android.app.Dialog
import android.content.Intent
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.text.Editable
import android.text.TextWatcher
import android.view.Gravity
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.LinearLayout
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import android.widget.TextView
import android.widget.Toast
import android.text.InputType
import android.view.WindowManager
import androidx.appcompat.app.AlertDialog
import androidx.appcompat.app.AppCompatActivity
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

/** Native customers screen for the staged migration. */
class NativeCustomersActivity : AppCompatActivity() {
    private lateinit var repository: NativeDataRepository
    private lateinit var list: RecyclerView
    private lateinit var total: TextView
    private lateinit var search: EditText
    private lateinit var adapter: NativeCustomerAdapter
    private val dbExecutor: ExecutorService = Executors.newSingleThreadExecutor()
    private val mainHandler = Handler(Looper.getMainLooper())
    private var loadGeneration = 0L
    private var cachedTotalDebtText: String? = null
    private var cachedTotalUid: String? = null
    private var filter = Filter.ALL

    private enum class Filter { ALL, DEBTOR, PAID }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        repository = NativeDataRepository(this)
        setContentView(buildContent())
        loadCustomers(immediate = true, forceReload = true)
        if (intent.getBooleanExtra("openAddCustomer", false)) showCustomerDialog()
    }

    private fun buildContent(): View {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(Color.rgb(244, 247, 253))
            setPadding(24, 28, 24, 24)
        }
        search = EditText(this).apply {
            hint = "بحث في العملاء..."
            setSingleLine(true)
            setPadding(24, 0, 24, 0)
        }
        InputProtection.attach(search, InputProtection.Kind.TEXT)
        root.addView(search, LinearLayout.LayoutParams(-1, 56))

        total = TextView(this).apply {
            setTextColor(Color.WHITE)
            textSize = 18f
            gravity = Gravity.CENTER_VERTICAL
            setPadding(24, 12, 24, 12)
            setBackgroundColor(Color.rgb(11, 42, 91))
        }
        val totalParams = LinearLayout.LayoutParams(-1, LinearLayout.LayoutParams.WRAP_CONTENT)
        totalParams.setMargins(0, 18, 0, 14)
        root.addView(total, totalParams)

        val filters = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        filters.addView(filterButton("الكل", Filter.ALL))
        filters.addView(filterButton("مدينون", Filter.DEBTOR))
        filters.addView(filterButton("المسدّدون", Filter.PAID))
        root.addView(filters, LinearLayout.LayoutParams(-1, 48))

        val add = Button(this).apply {
            text = "إضافة عميل"
            setOnClickListener { showCustomerDialog() }
        }
        root.addView(add, LinearLayout.LayoutParams(-1, 54))

        list = RecyclerView(this).apply {
            layoutManager = LinearLayoutManager(this@NativeCustomersActivity)
            adapter = NativeCustomerAdapter(::editCustomer, ::confirmDeleteCustomer)
        }
        root.addView(list, LinearLayout.LayoutParams(-1, 0, 1f))

        search.addTextChangedListener(object : TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) = Unit
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) = loadCustomers()
            override fun afterTextChanged(s: Editable?) = Unit
        })
        return root
    }

    private fun filterButton(label: String, value: Filter): Button = Button(this).apply {
        text = label
        setOnClickListener { filter = value; loadCustomers() }
        layoutParams = LinearLayout.LayoutParams(0, -1, 1f)
    }

    private fun loadCustomers(immediate: Boolean = false, forceReload: Boolean = false) {
        if (!::list.isInitialized) return
        val generation = ++loadGeneration
        val delay = if (immediate) 0L else 250L
        mainHandler.removeCallbacksAndMessages("customer-load")
        mainHandler.postAtTime({
            val uid = NativeAuthSession(this).currentUserId()
            val query = search.text.toString().trim()
            val selectedFilter = filter.name
            val shouldReloadTotal = forceReload || cachedTotalUid != uid || cachedTotalDebtText == null
            val totalBeforeLoad = cachedTotalDebtText
            dbExecutor.execute {
                val customers = repository.customers(uid, query, selectedFilter)
                val totalDebtText = if (shouldReloadTotal) formatNativeCurrencyBalances(outstandingByCurrency(repository.allTransactions(uid)))
                else totalBeforeLoad ?: formatNativeCurrencyBalances(emptyMap())
                mainHandler.post {
                    if (isFinishing || isDestroyed || generation != loadGeneration) return@post
                    if (shouldReloadTotal) {
                        cachedTotalUid = uid
                        cachedTotalDebtText = totalDebtText
                    }
                    total.text = "إجمالي المبالغ المستحقة:\n$totalDebtText"
                    adapter.submitItems(customers)
                }
            }
        }, "customer-load", SystemClock.uptimeMillis() + delay)
    }

    private fun editCustomer(customer: NativeCustomer) = showCustomerDialog(customer)

    private fun outstandingByCurrency(transactions: List<NativeTransaction>): Map<String, Double> {
        val totals = linkedMapOf<String, Double>()
        transactions.groupBy { it.customerId }.values.forEach { customerTransactions ->
            val balance = linkedMapOf<String, Double>()
            customerTransactions.forEach { tx ->
                val code = normalizeNativeCurrencyCode(tx.currencyCode)
                if (tx.type == "debt") balance[code] = (balance[code] ?: 0.0) + tx.amount - tx.discount
                else if (tx.type == "payment") balance[code] = (balance[code] ?: 0.0) - tx.amount
            }
            balance.forEach { (code, amount) ->
                if (amount > 0.0001) totals[code] = (totals[code] ?: 0.0) + amount
            }
        }
        return totals
    }

    private fun confirmDeleteCustomer(customer: NativeCustomer) {
        AlertDialog.Builder(this)
            .setTitle("حذف العميل؟")
            .setMessage("سيتم حذف العميل وسجلاته من العرض المحلي. لا يمكن التراجع عن هذا الإجراء.")
            .setNegativeButton("إلغاء", null)
            .setPositiveButton("حذف") { _, _ ->
                val uid = NativeAuthSession(this).currentUserId()
                dbExecutor.execute {
                    val deleted = repository.deleteCustomer(uid, customer.id)
                    mainHandler.post {
                        if (isFinishing || isDestroyed) return@post
                        if (deleted) {
                            NativeSyncCoordinator(this).requestFlush()
                            loadCustomers(immediate = true, forceReload = true)
                            Toast.makeText(this, "تم حذف العميل وطلب المزامنة", Toast.LENGTH_SHORT).show()
                        } else Toast.makeText(this, "تعذر حذف العميل", Toast.LENGTH_SHORT).show()
                    }
                }
            }.show()
    }

    private fun showCustomerDialog(existing: NativeCustomer? = null) {
        val dark = NativeTheme.dark(this)
        val dialogPrimary = if (dark) NativeTheme.accent(true) else Color.rgb(105, 84, 218)
        val dialogCancel = if (dark) Color.rgb(35, 48, 72) else Color.rgb(108, 118, 128)
        val dialog = Dialog(this)
        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(18, 14, 18, 12)
            setBackgroundColor(NativeTheme.surface(dark))
            layoutDirection = android.view.View.LAYOUT_DIRECTION_RTL
        }
        content.addView(TextView(this).apply {
            text = if (existing == null) "إضافة عميل جديد" else "تعديل بيانات العميل"
            textSize = 20f
            gravity = Gravity.CENTER
            setTextColor(NativeTheme.primaryText(dark))
            setPadding(0, 0, 0, 8)
        })
        val name = customerField("اسم العميل", existing?.name.orEmpty(), dark)
        val phone = customerField("رقم الهاتف (اختياري)", existing?.phone.orEmpty(), dark, InputType.TYPE_CLASS_PHONE)
        val address = customerField("العنوان (اختياري)", existing?.address.orEmpty(), dark)
        val notes = customerField("ملاحظات (اختياري)", existing?.notes.orEmpty(), dark, minLines = 2)
        content.addView(name); content.addView(phone)
        val detailsGroup = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            visibility = if (existing?.address.orEmpty().isNotBlank() || existing?.notes.orEmpty().isNotBlank()) View.VISIBLE else View.GONE
        }
        detailsGroup.addView(address); detailsGroup.addView(notes)
        val detailsToggle = TextView(this).apply {
            text = if (detailsGroup.visibility == View.VISIBLE) "إخفاء البيانات الإضافية" else "بيانات إضافية (اختياري)"
            textSize = 13f
            gravity = Gravity.CENTER
            setTextColor(if (dark) Color.rgb(170, 205, 255) else Color.rgb(86, 75, 175))
            setPadding(0, 2, 0, 2)
            setOnClickListener {
                detailsGroup.visibility = if (detailsGroup.visibility == View.VISIBLE) View.GONE else View.VISIBLE
                text = if (detailsGroup.visibility == View.VISIBLE) "إخفاء البيانات الإضافية" else "بيانات إضافية (اختياري)"
            }
        }
        content.addView(detailsToggle, LinearLayout.LayoutParams(-1, 30))
        content.addView(detailsGroup)
        val buttons = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER
            setPadding(0, 8, 0, 0)
        }
        val cancel = Button(this).apply {
            text = "إلغاء"
            isAllCaps = false
            setTextColor(Color.WHITE)
            setBackgroundColor(dialogCancel)
            setOnClickListener { dialog.dismiss() }
        }
        val save = Button(this).apply {
            text = "حفظ"
            isAllCaps = false
            setTextColor(Color.WHITE)
            setBackgroundColor(dialogPrimary)
            setOnClickListener { button ->
                val nameValue = name.text.toString().trim()
                if (nameValue.isBlank()) {
                    name.error = "اسم العميل مطلوب"
                    name.requestFocus()
                    return@setOnClickListener
                }
                val uid = NativeAuthSession(this@NativeCustomersActivity).currentUserId()
                button.isEnabled = false
                dbExecutor.execute {
                    val saved = if (existing == null) {
                        repository.addCustomer(uid, nameValue, phone.text.toString().trim(), 0.0, address.text.toString().trim(), notes.text.toString().trim())
                    } else {
                        repository.updateCustomer(uid, existing.id, nameValue, phone.text.toString().trim(), address.text.toString().trim(), notes.text.toString().trim())
                    }
                    mainHandler.post {
                        if (isFinishing || isDestroyed) return@post
                        button.isEnabled = true
                        if (saved) {
                            NativeSyncCoordinator(this@NativeCustomersActivity).requestFlush()
                            loadCustomers(immediate = true, forceReload = true)
                            dialog.dismiss()
                            Toast.makeText(this@NativeCustomersActivity, if (existing == null) "تمت إضافة العميل" else "تم تحديث بيانات العميل", Toast.LENGTH_SHORT).show()
                        } else Toast.makeText(this@NativeCustomersActivity, "تعذر حفظ بيانات العميل", Toast.LENGTH_SHORT).show()
                    }
                }
            }
        }
        buttons.addView(save, LinearLayout.LayoutParams(0, 46, 1f).apply { setMargins(5, 0, 5, 0) })
        buttons.addView(cancel, LinearLayout.LayoutParams(0, 46, 1f).apply { setMargins(5, 0, 5, 0) })
        content.addView(buttons)
        dialog.setContentView(content)
        dialog.window?.setBackgroundDrawableResource(android.R.color.transparent)
        // Required for this dialog's resize behavior on pre-edge-to-edge devices.
        @Suppress("DEPRECATION")
        dialog.window?.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE)
        dialog.show()
        dialog.window?.setLayout((resources.displayMetrics.widthPixels * 0.90f).toInt(), WindowManager.LayoutParams.WRAP_CONTENT)
    }

    private fun customerField(hintText: String, value: String, dark: Boolean, inputType: Int = InputType.TYPE_CLASS_TEXT, minLines: Int = 1): EditText {
        return EditText(this).apply {
            hint = hintText
            setText(value)
            textSize = 16f
            setTextColor(if (dark) Color.WHITE else Color.rgb(55, 65, 81))
            setHintTextColor(if (dark) NativeTheme.secondaryText(true) else Color.rgb(107, 114, 128))
            this.inputType = inputType or if (minLines > 1) InputType.TYPE_TEXT_FLAG_MULTI_LINE else 0
            InputProtection.attach(this, when {
                inputType and InputType.TYPE_CLASS_PHONE != 0 -> InputProtection.Kind.PHONE
                inputType and InputType.TYPE_CLASS_NUMBER != 0 -> InputProtection.Kind.DECIMAL
                else -> InputProtection.Kind.TEXT
            })
            this.minLines = minLines
            gravity = Gravity.RIGHT or if (minLines > 1) Gravity.TOP else Gravity.CENTER_VERTICAL
            layoutDirection = android.view.View.LAYOUT_DIRECTION_RTL
            background = GradientDrawable().apply {
                setColor(if (dark) NativeTheme.background(true) else Color.rgb(248, 249, 252))
                setStroke(1, if (dark) NativeTheme.secondaryText(true) else Color.rgb(210, 216, 226))
                cornerRadius = 12f
            }
            setPadding(18, 0, 18, if (minLines > 1) 12 else 0)
            layoutParams = LinearLayout.LayoutParams(-1, if (minLines > 1) 68 else 48).apply { setMargins(0, 0, 0, 6) }
        }
    }

    override fun onDestroy() {
        loadGeneration++
        mainHandler.removeCallbacksAndMessages("customer-load")
        dbExecutor.shutdownNow()
        repository.close()
        super.onDestroy()
    }
}
