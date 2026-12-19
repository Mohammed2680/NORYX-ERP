package com.debts.android.phase3.ui

import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.debts.android.coreledger.ui.CoreLedgerIcons
import com.debts.android.phase3.data.FinanceEntryItem
import com.debts.android.phase3.data.PHASE3_SUPPORTED_CURRENCIES
import com.debts.android.phase3.data.TradeProductItem
import com.debts.android.phase3.data.TradePurchaseItem
import com.debts.android.phase3.data.TradeSupplierItem
import com.debts.android.phase3.data.TradeVoucherItem
import com.debts.android.toWesternDigitsText
import com.debts.android.ui.theme.NoryxThemeTokens
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private fun localTodayIso(): String =
    SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date()).toWesternDigitsText()

private fun localNowTime(): String =
    SimpleDateFormat("HH:mm", Locale.US).format(Date()).toWesternDigitsText()

internal fun parseWesternDecimal(raw: String): Double? =
    raw.toWesternDigitsText()
        .replace(",", "")
        .trim()
        .takeIf { it.isNotEmpty() }
        ?.toDoubleOrNull()
        ?.takeIf { it.isFinite() }

@Composable
private fun CurrencyChipRow(
    selected: String,
    onSelect: (String) -> Unit,
    tagPrefix: String
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(6.dp)
    ) {
        PHASE3_SUPPORTED_CURRENCIES.forEach { code ->
            FilterChip(
                selected = selected == code,
                onClick = { onSelect(code) },
                label = { Text(code, style = MaterialTheme.typography.labelSmall) },
                modifier = Modifier.testTag("${tagPrefix}_$code")
            )
        }
    }
}

@Composable
fun FinanceEntryFormDialog(
    initial: FinanceEntryItem?,
    defaultCurrencyCode: String,
    english: Boolean,
    onDismiss: () -> Unit,
    onSave: (
        type: String,
        amount: Double,
        category: String,
        description: String,
        date: String,
        time: String,
        notes: String,
        goal: String,
        currencyCode: String
    ) -> Unit,
    onDelete: (() -> Unit)? = null
) {
    val colors = NoryxThemeTokens.colors
    var type by remember { mutableStateOf(initial?.type ?: "expense") }
    var amountText by remember { mutableStateOf(initial?.amount?.toString()?.toWesternDigitsText() ?: "") }
    var currency by remember { mutableStateOf(initial?.currencyCode ?: defaultCurrencyCode) }
    var category by remember { mutableStateOf(initial?.category ?: "") }
    var description by remember { mutableStateOf(initial?.description ?: "") }
    var notes by remember { mutableStateOf(initial?.notes ?: "") }
    var goal by remember { mutableStateOf(initial?.goal ?: "") }
    var date by remember { mutableStateOf(initial?.date?.ifBlank { localTodayIso() } ?: localTodayIso()) }
    var time by remember { mutableStateOf(initial?.time?.ifBlank { localNowTime() } ?: localNowTime()) }
    var errorText by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                if (initial == null) {
                    if (english) "New Finance Entry" else "عملية مالية جديدة"
                } else {
                    if (english) "Edit Finance Entry" else "تعديل العملية المالية"
                }
            )
        },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    listOf(
                        "income" to if (english) "Income" else "دخل",
                        "expense" to if (english) "Expense" else "مصروف",
                        "saving" to if (english) "Saving" else "الحصالة"
                    ).forEach { (key, label) ->
                        FilterChip(
                            selected = type == key,
                            onClick = { type = key },
                            label = { Text(label, style = MaterialTheme.typography.labelSmall) },
                            modifier = Modifier.testTag("finance_type_$key")
                        )
                    }
                }

                if (type == "saving") {
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = colors.blueBg,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = if (english) {
                                "Savings stay subtracted from your balance (Locked M0 #3)."
                            } else {
                                "يبقى مبلغ الحصالة مخصوماً من صافي الرصيد كما يعمل حالياً."
                            },
                            style = MaterialTheme.typography.bodySmall,
                            color = colors.navy,
                            modifier = Modifier.padding(10.dp)
                        )
                    }
                }

                OutlinedTextField(
                    value = amountText,
                    onValueChange = { amountText = it.toWesternDigitsText() },
                    label = { Text(if (english) "Amount" else "المبلغ") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    singleLine = true,
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("finance_amount_input")
                )

                CurrencyChipRow(
                    selected = currency,
                    onSelect = { currency = it },
                    tagPrefix = "finance_cur"
                )

                OutlinedTextField(
                    value = category,
                    onValueChange = { category = it },
                    label = { Text(if (english) "Category" else "التصنيف") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

                OutlinedTextField(
                    value = description,
                    onValueChange = { description = it },
                    label = { Text(if (english) "Description" else "البيان") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )

                if (type == "saving") {
                    OutlinedTextField(
                        value = goal,
                        onValueChange = { goal = it },
                        label = { Text(if (english) "Saving Goal" else "هدف الحصالة") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    OutlinedTextField(
                        value = date,
                        onValueChange = { date = it.toWesternDigitsText() },
                        label = { Text(if (english) "Date" else "التاريخ") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = time,
                        onValueChange = { time = it.toWesternDigitsText() },
                        label = { Text(if (english) "Time" else "الوقت") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                }

                OutlinedTextField(
                    value = notes,
                    onValueChange = { notes = it },
                    label = { Text(if (english) "Notes" else "ملاحظات") },
                    maxLines = 2,
                    modifier = Modifier.fillMaxWidth()
                )

                errorText?.let {
                    Text(it, color = colors.danger, style = MaterialTheme.typography.bodySmall)
                }

                if (initial != null && onDelete != null) {
                    TextButton(
                        onClick = onDelete,
                        modifier = Modifier.testTag("finance_delete_button")
                    ) {
                        Icon(
                            imageVector = CoreLedgerIcons.Delete,
                            contentDescription = if (english) "Delete" else "حذف",
                            tint = colors.danger
                        )
                        Spacer(Modifier.height(0.dp))
                        Text(
                            text = if (english) "Delete Entry" else "حذف العملية",
                            color = colors.danger,
                            modifier = Modifier.padding(start = 4.dp)
                        )
                    }
                }
            }
        },
        confirmButton = {
            TextButton(
                onClick = {
                    val amount = parseWesternDecimal(amountText)
                    if (amount == null || amount <= 0.0) {
                        errorText = if (english) "Enter a valid positive amount" else "أدخل مبلغاً صحيحاً أكبر من صفر"
                        return@TextButton
                    }
                    onSave(type, amount, category, description, date, time, notes, goal, currency)
                },
                modifier = Modifier.testTag("finance_save_button")
            ) {
                Text(if (english) "Save" else "حفظ")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text(if (english) "Cancel" else "إلغاء")
            }
        }
    )
}

@Composable
fun TradeProductFormDialog(
    initial: TradeProductItem?,
    defaultCurrencyCode: String,
    english: Boolean,
    onDismiss: () -> Unit,
    onSave: (
        name: String,
        unit: String,
        stock: Double,
        sellPrice: Double,
        sellCurrencyCode: String,
        costPrice: Double?,
        costCurrencyCode: String?
    ) -> Unit,
    onDelete: (() -> Unit)? = null
) {
    val colors = NoryxThemeTokens.colors
    var name by remember { mutableStateOf(initial?.name ?: "") }
    var unit by remember { mutableStateOf(initial?.unit ?: if (english) "Unit" else "وحدة") }
    var stockText by remember { mutableStateOf(initial?.stockBalance?.toString()?.toWesternDigitsText() ?: "0") }
    var sellPriceText by remember { mutableStateOf(initial?.sellPrice?.toString()?.toWesternDigitsText() ?: "") }
    var sellCurrency by remember { mutableStateOf(initial?.sellCurrencyCode ?: defaultCurrencyCode) }
    var costPriceText by remember { mutableStateOf(initial?.averageCost?.toString()?.toWesternDigitsText() ?: "") }
    var costCurrency by remember { mutableStateOf(initial?.averageCostCurrencyCode ?: sellCurrency) }
    var errorText by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                if (initial == null) {
                    if (english) "New Product" else "صنف جديد"
                } else {
                    if (english) "Edit Product" else "تعديل الصنف"
                }
            )
        },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it },
                    label = { Text(if (english) "Product Name" else "اسم الصنف") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth().testTag("product_name_input")
                )
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = unit,
                        onValueChange = { unit = it },
                        label = { Text(if (english) "Unit" else "الوحدة") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = stockText,
                        onValueChange = { stockText = it.toWesternDigitsText() },
                        label = { Text(if (english) "Stock" else "الرصيد") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                }
                OutlinedTextField(
                    value = sellPriceText,
                    onValueChange = { sellPriceText = it.toWesternDigitsText() },
                    label = { Text(if (english) "Sell Price" else "سعر البيع") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth().testTag("product_sell_input")
                )
                Text(
                    if (english) "Sell Currency" else "عملة البيع",
                    style = MaterialTheme.typography.labelSmall,
                    color = colors.muted
                )
                CurrencyChipRow(selected = sellCurrency, onSelect = { sellCurrency = it }, tagPrefix = "prod_sell_cur")
                OutlinedTextField(
                    value = costPriceText,
                    onValueChange = { costPriceText = it.toWesternDigitsText() },
                    label = { Text(if (english) "Cost Price (optional)" else "التكلفة (اختياري)") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                if (costPriceText.isNotBlank()) {
                    Text(
                        if (english) "Cost Currency" else "عملة التكلفة",
                        style = MaterialTheme.typography.labelSmall,
                        color = colors.muted
                    )
                    CurrencyChipRow(selected = costCurrency, onSelect = { costCurrency = it }, tagPrefix = "prod_cost_cur")
                }
                errorText?.let { Text(it, color = colors.danger, style = MaterialTheme.typography.bodySmall) }
                if (initial != null && onDelete != null) {
                    TextButton(onClick = onDelete, modifier = Modifier.testTag("product_delete_button")) {
                        Icon(CoreLedgerIcons.Delete, contentDescription = null, tint = colors.danger)
                        Text(if (english) "Delete Product" else "حذف الصنف", color = colors.danger, modifier = Modifier.padding(start = 4.dp))
                    }
                }
            }
        },
        confirmButton = {
            TextButton(
                onClick = {
                    val sell = parseWesternDecimal(sellPriceText)
                    val stock = parseWesternDecimal(stockText) ?: 0.0
                    val cost = parseWesternDecimal(costPriceText)
                    if (name.trim().isEmpty() || sell == null || sell < 0.0) {
                        errorText = if (english) "Enter product name and valid sell price" else "أدخل اسم الصنف وسعر بيع صحيح"
                        return@TextButton
                    }
                    onSave(name, unit, stock, sell, sellCurrency, cost, if (cost != null) costCurrency else null)
                },
                modifier = Modifier.testTag("product_save_button")
            ) {
                Text(if (english) "Save" else "حفظ")
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text(if (english) "Cancel" else "إلغاء") }
        }
    )
}

@Composable
fun TradeSupplierFormDialog(
    initial: TradeSupplierItem?,
    english: Boolean,
    onDismiss: () -> Unit,
    onSave: (name: String, phone: String, notes: String) -> Unit,
    onDelete: (() -> Unit)? = null
) {
    val colors = NoryxThemeTokens.colors
    var name by remember { mutableStateOf(initial?.name ?: "") }
    var phone by remember { mutableStateOf(initial?.phone ?: "") }
    var notes by remember { mutableStateOf(initial?.notes ?: "") }
    var errorText by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                if (initial == null) {
                    if (english) "New Supplier" else "مورد جديد"
                } else {
                    if (english) "Edit Supplier" else "تعديل المورد"
                }
            )
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it },
                    label = { Text(if (english) "Supplier Name" else "اسم المورد") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth().testTag("supplier_name_input")
                )
                OutlinedTextField(
                    value = phone,
                    onValueChange = { phone = it.toWesternDigitsText() },
                    label = { Text(if (english) "Phone" else "رقم الهاتف") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = notes,
                    onValueChange = { notes = it },
                    label = { Text(if (english) "Notes" else "ملاحظات") },
                    maxLines = 2,
                    modifier = Modifier.fillMaxWidth()
                )
                errorText?.let { Text(it, color = colors.danger, style = MaterialTheme.typography.bodySmall) }
                if (initial != null && onDelete != null) {
                    TextButton(onClick = onDelete, modifier = Modifier.testTag("supplier_delete_button")) {
                        Icon(CoreLedgerIcons.Delete, contentDescription = null, tint = colors.danger)
                        Text(if (english) "Delete Supplier" else "حذف المورد", color = colors.danger, modifier = Modifier.padding(start = 4.dp))
                    }
                }
            }
        },
        confirmButton = {
            TextButton(
                onClick = {
                    if (name.trim().isEmpty()) {
                        errorText = if (english) "Enter supplier name" else "أدخل اسم المورد"
                        return@TextButton
                    }
                    onSave(name, phone, notes)
                },
                modifier = Modifier.testTag("supplier_save_button")
            ) { Text(if (english) "Save" else "حفظ") }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text(if (english) "Cancel" else "إلغاء") }
        }
    )
}

@Composable
fun TradePurchaseFormDialog(
    initial: TradePurchaseItem?,
    suppliers: List<TradeSupplierItem>,
    products: List<TradeProductItem>,
    defaultCurrencyCode: String,
    english: Boolean,
    onDismiss: () -> Unit,
    onSave: (
        supplierId: String,
        supplierName: String,
        productId: String,
        productName: String,
        qty: Double,
        unitCost: Double,
        currencyCode: String,
        date: String,
        notes: String
    ) -> Unit,
    onDelete: (() -> Unit)? = null
) {
    val colors = NoryxThemeTokens.colors
    var supplierId by remember { mutableStateOf(initial?.supplierId ?: suppliers.firstOrNull()?.recordId.orEmpty()) }
    var supplierName by remember { mutableStateOf(initial?.supplierName ?: suppliers.firstOrNull()?.name.orEmpty()) }
    var productId by remember { mutableStateOf(initial?.productId ?: products.firstOrNull()?.recordId.orEmpty()) }
    var productName by remember { mutableStateOf(initial?.productName ?: products.firstOrNull()?.name.orEmpty()) }
    var qtyText by remember { mutableStateOf(initial?.qty?.toString()?.toWesternDigitsText() ?: "1") }
    var unitCostText by remember { mutableStateOf(initial?.unitCost?.toString()?.toWesternDigitsText() ?: "") }
    var currency by remember { mutableStateOf(initial?.currencyCode ?: defaultCurrencyCode) }
    var date by remember { mutableStateOf(initial?.date?.ifBlank { localTodayIso() } ?: localTodayIso()) }
    var notes by remember { mutableStateOf(initial?.notes ?: "") }
    var errorText by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                if (initial == null) {
                    if (english) "New Purchase" else "فاتورة شراء جديدة"
                } else {
                    if (english) "Edit Purchase" else "تعديل فاتورة الشراء"
                }
            )
        },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                // Locked M0 Decision #1: warn & safely edit purchases whose supplier is missing/deleted.
                if (initial?.supplierMissing == true) {
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = colors.warningBg,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(10.dp),
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(CoreLedgerIcons.Warning, contentDescription = null, tint = colors.warning)
                            Text(
                                text = if (english) {
                                    "Original supplier is missing or deleted. You can safely keep this record or pick a new supplier below."
                                } else {
                                    "المورد الأصلي محذوف أو غير موجود. يمكنك حفظ التعديل بأمان أو إعادة اختيار مورد نشط أدناه."
                                },
                                style = MaterialTheme.typography.bodySmall,
                                color = colors.warning
                            )
                        }
                    }
                }

                Text(if (english) "Supplier" else "المورد", style = MaterialTheme.typography.labelSmall, color = colors.muted)
                Row(
                    modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    suppliers.forEach { sup ->
                        FilterChip(
                            selected = supplierId == sup.recordId,
                            onClick = {
                                supplierId = sup.recordId
                                supplierName = sup.name
                            },
                            label = { Text(sup.name, style = MaterialTheme.typography.labelSmall) }
                        )
                    }
                    FilterChip(
                        selected = supplierId.isBlank(),
                        onClick = {
                            supplierId = ""
                            supplierName = if (english) "No Supplier" else "بدون مورد"
                        },
                        label = { Text(if (english) "None" else "بدون", style = MaterialTheme.typography.labelSmall) }
                    )
                }

                if (products.isNotEmpty()) {
                    Text(if (english) "Product" else "الصنف", style = MaterialTheme.typography.labelSmall, color = colors.muted)
                    Row(
                        modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        products.forEach { prd ->
                            FilterChip(
                                selected = productId == prd.recordId,
                                onClick = {
                                    productId = prd.recordId
                                    productName = prd.name
                                },
                                label = { Text(prd.name, style = MaterialTheme.typography.labelSmall) }
                            )
                        }
                    }
                }

                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = qtyText,
                        onValueChange = { qtyText = it.toWesternDigitsText() },
                        label = { Text(if (english) "Qty" else "الكمية") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        singleLine = true,
                        modifier = Modifier.weight(1f).testTag("purchase_qty_input")
                    )
                    OutlinedTextField(
                        value = unitCostText,
                        onValueChange = { unitCostText = it.toWesternDigitsText() },
                        label = { Text(if (english) "Unit Cost" else "تكلفة الوحدة") },
                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                        singleLine = true,
                        modifier = Modifier.weight(1f).testTag("purchase_cost_input")
                    )
                }

                CurrencyChipRow(selected = currency, onSelect = { currency = it }, tagPrefix = "purchase_cur")

                OutlinedTextField(
                    value = date,
                    onValueChange = { date = it.toWesternDigitsText() },
                    label = { Text(if (english) "Date" else "التاريخ") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = notes,
                    onValueChange = { notes = it },
                    label = { Text(if (english) "Notes" else "ملاحظات") },
                    maxLines = 2,
                    modifier = Modifier.fillMaxWidth()
                )
                errorText?.let { Text(it, color = colors.danger, style = MaterialTheme.typography.bodySmall) }
                if (initial != null && onDelete != null) {
                    TextButton(onClick = onDelete, modifier = Modifier.testTag("purchase_delete_button")) {
                        Icon(CoreLedgerIcons.Delete, contentDescription = null, tint = colors.danger)
                        Text(if (english) "Delete Purchase" else "حذف الفاتورة", color = colors.danger, modifier = Modifier.padding(start = 4.dp))
                    }
                }
            }
        },
        confirmButton = {
            TextButton(
                onClick = {
                    val qty = parseWesternDecimal(qtyText)
                    val unitCost = parseWesternDecimal(unitCostText)
                    if (qty == null || qty <= 0.0 || unitCost == null || unitCost < 0.0) {
                        errorText = if (english) "Enter valid qty and unit cost" else "أدخل كمية وتكلفة صحيحة"
                        return@TextButton
                    }
                    onSave(supplierId, supplierName, productId, productName, qty, unitCost, currency, date, notes)
                },
                modifier = Modifier.testTag("purchase_save_button")
            ) { Text(if (english) "Save" else "حفظ") }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text(if (english) "Cancel" else "إلغاء") }
        }
    )
}

@Composable
fun TradeVoucherFormDialog(
    initial: TradeVoucherItem?,
    suppliers: List<TradeSupplierItem>,
    defaultCurrencyCode: String,
    english: Boolean,
    onDismiss: () -> Unit,
    onSave: (
        supplierId: String,
        supplierName: String,
        amount: Double,
        currencyCode: String,
        date: String,
        time: String,
        description: String,
        voucherType: String
    ) -> Unit,
    onDelete: (() -> Unit)? = null
) {
    val colors = NoryxThemeTokens.colors
    var supplierId by remember { mutableStateOf(initial?.supplierId ?: suppliers.firstOrNull()?.recordId.orEmpty()) }
    var supplierName by remember { mutableStateOf(initial?.supplierName ?: suppliers.firstOrNull()?.name.orEmpty()) }
    var amountText by remember { mutableStateOf(initial?.amount?.toString()?.toWesternDigitsText() ?: "") }
    var currency by remember { mutableStateOf(initial?.currencyCode ?: defaultCurrencyCode) }
    var date by remember { mutableStateOf(initial?.date?.ifBlank { localTodayIso() } ?: localTodayIso()) }
    var time by remember { mutableStateOf(initial?.time?.ifBlank { localNowTime() } ?: localNowTime()) }
    var description by remember { mutableStateOf(initial?.description ?: "") }
    var voucherType by remember { mutableStateOf(initial?.voucherType ?: "payment") }
    var errorText by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                if (initial == null) {
                    if (english) "New Supplier Voucher" else "سند مورد جديد"
                } else {
                    if (english) "Edit Voucher" else "تعديل السند"
                }
            )
        },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = colors.blueBg,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = if (english) {
                            "Payment vouchers are automatically mirrored to Finance as read-only expenses."
                        } else {
                            "يتم عكس سندات الصرف تلقائياً كمصروفات للقراءة فقط في قسم المالية."
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = colors.navy,
                        modifier = Modifier.padding(10.dp)
                    )
                }

                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    FilterChip(
                        selected = voucherType == "payment",
                        onClick = { voucherType = "payment" },
                        label = { Text(if (english) "Payment" else "صرف", style = MaterialTheme.typography.labelSmall) }
                    )
                    FilterChip(
                        selected = voucherType == "receipt",
                        onClick = { voucherType = "receipt" },
                        label = { Text(if (english) "Receipt" else "قبض", style = MaterialTheme.typography.labelSmall) }
                    )
                }

                if (suppliers.isNotEmpty()) {
                    Row(
                        modifier = Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        suppliers.forEach { sup ->
                            FilterChip(
                                selected = supplierId == sup.recordId,
                                onClick = {
                                    supplierId = sup.recordId
                                    supplierName = sup.name
                                },
                                label = { Text(sup.name, style = MaterialTheme.typography.labelSmall) }
                            )
                        }
                    }
                }

                OutlinedTextField(
                    value = supplierName,
                    onValueChange = { supplierName = it },
                    label = { Text(if (english) "Party / Supplier" else "الطرف / المورد") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = amountText,
                    onValueChange = { amountText = it.toWesternDigitsText() },
                    label = { Text(if (english) "Amount" else "المبلغ") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth().testTag("voucher_amount_input")
                )
                CurrencyChipRow(selected = currency, onSelect = { currency = it }, tagPrefix = "voucher_cur")
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = date,
                        onValueChange = { date = it.toWesternDigitsText() },
                        label = { Text(if (english) "Date" else "التاريخ") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                    OutlinedTextField(
                        value = time,
                        onValueChange = { time = it.toWesternDigitsText() },
                        label = { Text(if (english) "Time" else "الوقت") },
                        singleLine = true,
                        modifier = Modifier.weight(1f)
                    )
                }
                OutlinedTextField(
                    value = description,
                    onValueChange = { description = it },
                    label = { Text(if (english) "Description / Note" else "البيان / الملاحظة") },
                    maxLines = 2,
                    modifier = Modifier.fillMaxWidth()
                )
                errorText?.let { Text(it, color = colors.danger, style = MaterialTheme.typography.bodySmall) }
                if (initial != null && onDelete != null) {
                    TextButton(onClick = onDelete, modifier = Modifier.testTag("voucher_delete_button")) {
                        Icon(CoreLedgerIcons.Delete, contentDescription = null, tint = colors.danger)
                        Text(if (english) "Delete Voucher" else "حذف السند", color = colors.danger, modifier = Modifier.padding(start = 4.dp))
                    }
                }
            }
        },
        confirmButton = {
            TextButton(
                onClick = {
                    val amount = parseWesternDecimal(amountText)
                    if (amount == null || amount <= 0.0) {
                        errorText = if (english) "Enter a valid positive amount" else "أدخل مبلغاً صحيحاً أكبر من صفر"
                        return@TextButton
                    }
                    onSave(supplierId, supplierName, amount, currency, date, time, description, voucherType)
                },
                modifier = Modifier.testTag("voucher_save_button")
            ) { Text(if (english) "Save" else "حفظ") }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) { Text(if (english) "Cancel" else "إلغاء") }
        }
    )
}

@Composable
fun Phase3ConfirmDeleteDialog(
    title: String,
    body: String,
    english: Boolean,
    onConfirm: () -> Unit,
    onDismiss: () -> Unit
) {
    val colors = NoryxThemeTokens.colors
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(title, fontWeight = FontWeight.Bold) },
        text = { Text(body) },
        confirmButton = {
            TextButton(onClick = onConfirm, modifier = Modifier.testTag("phase3_confirm_delete_button")) {
                Text(if (english) "Confirm" else "تأكيد", color = colors.danger)
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text(if (english) "Cancel" else "إلغاء")
            }
        }
    )
}
