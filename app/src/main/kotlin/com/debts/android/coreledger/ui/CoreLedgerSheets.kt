package com.debts.android.coreledger.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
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
import com.debts.android.NATIVE_CURRENCIES
import com.debts.android.NativeCustomer
import com.debts.android.NativeTransaction
import com.debts.android.coreledger.data.CoreLedgerCustomerSummary
import com.debts.android.coreledger.data.CoreLedgerParitySnapshot
import com.debts.android.nativeCurrencySymbol
import com.debts.android.toWesternDigitsText
import com.debts.android.toWesternDoubleOrNull
import com.debts.android.ui.theme.NoryxThemeTokens
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private fun todayIso(): String = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date()).toWesternDigitsText()
private fun nowTime(): String = SimpleDateFormat("HH:mm", Locale.US).format(Date()).toWesternDigitsText()

@Composable
fun CustomerFormDialog(
    initial: NativeCustomer?,
    english: Boolean,
    onDismiss: () -> Unit,
    onSave: (name: String, phone: String, address: String, notes: String) -> Unit
) {
    var name by remember { mutableStateOf(initial?.name.orEmpty()) }
    var phone by remember { mutableStateOf(initial?.phone.orEmpty()) }
    var address by remember { mutableStateOf(initial?.address.orEmpty()) }
    var notes by remember { mutableStateOf(initial?.notes.orEmpty()) }
    var error by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                text = if (initial == null) {
                    if (english) "New Customer" else "إضافة عميل جديد"
                } else {
                    if (english) "Edit Customer" else "تعديل بيانات العميل"
                },
                style = MaterialTheme.typography.titleLarge
            )
        },
        text = {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it; error = null },
                    label = { Text(if (english) "Name *" else "اسم العميل *") },
                    singleLine = true,
                    isError = error != null,
                    supportingText = error?.let { msg -> { Text(msg) } },
                    modifier = Modifier.fillMaxWidth().testTag("customer_name_input")
                )
                OutlinedTextField(
                    value = phone,
                    onValueChange = { phone = it.toWesternDigitsText() },
                    label = { Text(if (english) "Phone" else "رقم الهاتف") },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                    modifier = Modifier.fillMaxWidth().testTag("customer_phone_input")
                )
                OutlinedTextField(
                    value = address,
                    onValueChange = { address = it },
                    label = { Text(if (english) "Address" else "العنوان") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = notes,
                    onValueChange = { notes = it },
                    label = { Text(if (english) "Notes" else "ملاحظات") },
                    maxLines = 3,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    if (name.trim().isBlank()) {
                        error = if (english) "Please enter a name" else "الرجاء إدخال اسم العميل"
                    } else {
                        onSave(name.trim(), phone.trim(), address.trim(), notes.trim())
                    }
                },
                modifier = Modifier.testTag("customer_save_button")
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
fun DebtFormDialog(
    customerName: String,
    defaultCurrencyCode: String,
    existing: NativeTransaction?,
    english: Boolean,
    onDismiss: () -> Unit,
    onSave: (amount: Double, discount: Double, reason: String, date: String, time: String, dueDate: String, currencyCode: String) -> Unit
) {
    val colors = NoryxThemeTokens.colors
    var amountText by remember { mutableStateOf(existing?.amount?.takeIf { it > 0 }?.toString()?.toWesternDigitsText().orEmpty()) }
    var discountText by remember { mutableStateOf(existing?.discount?.takeIf { it > 0 }?.toString()?.toWesternDigitsText().orEmpty()) }
    var reason by remember { mutableStateOf(existing?.reason.orEmpty()) }
    var date by remember { mutableStateOf(existing?.date?.ifBlank { todayIso() }?.toWesternDigitsText() ?: todayIso()) }
    var dueDate by remember { mutableStateOf(existing?.dueDate.orEmpty().toWesternDigitsText()) }
    var currencyCode by remember { mutableStateOf(existing?.currencyCode?.ifBlank { defaultCurrencyCode } ?: defaultCurrencyCode) }
    var error by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Column {
                Text(
                    text = if (existing == null) {
                        if (english) "Record Debt" else "تسجيل دين جديد"
                    } else {
                        if (english) "Edit Debt" else "تعديل الدين"
                    },
                    style = MaterialTheme.typography.titleLarge
                )
                Text(
                    text = customerName,
                    style = MaterialTheme.typography.bodySmall,
                    color = colors.muted
                )
            }
        },
        text = {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                OutlinedTextField(
                    value = amountText,
                    onValueChange = { amountText = it.toWesternDigitsText(); error = null },
                    label = { Text(if (english) "Amount *" else "المبلغ *") },
                    singleLine = true,
                    isError = error != null,
                    supportingText = error?.let { msg -> { Text(msg) } },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    modifier = Modifier.fillMaxWidth().testTag("debt_amount_input")
                )
                if (existing == null) {
                    Text(
                        text = if (english) "Currency" else "العملة",
                        style = MaterialTheme.typography.labelMedium,
                        color = colors.muted
                    )
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(NATIVE_CURRENCIES.take(10)) { code ->
                            val selected = currencyCode == code
                            FilterChip(
                                selected = selected,
                                onClick = { currencyCode = code },
                                label = { Text("${nativeCurrencySymbol(code, english)} $code") },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = colors.mint,
                                    selectedLabelColor = colors.activeNavContent
                                )
                            )
                        }
                    }
                }
                OutlinedTextField(
                    value = discountText,
                    onValueChange = { discountText = it.toWesternDigitsText() },
                    label = { Text(if (english) "Discount" else "الخصم (اختياري)") },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = reason,
                    onValueChange = { reason = it },
                    label = { Text(if (english) "Description" else "البيان / السبب") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth().testTag("debt_reason_input")
                )
                OutlinedTextField(
                    value = date,
                    onValueChange = { date = it.toWesternDigitsText() },
                    label = { Text(if (english) "Date (YYYY-MM-DD)" else "التاريخ (YYYY-MM-DD)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                if (existing == null) {
                    OutlinedTextField(
                        value = dueDate,
                        onValueChange = { dueDate = it.toWesternDigitsText() },
                        label = { Text(if (english) "Due date (optional)" else "تاريخ الاستحقاق (اختياري)") },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val amount = amountText.toWesternDoubleOrNull()
                    val discount = discountText.toWesternDoubleOrNull() ?: 0.0
                    if (amount == null || amount <= 0.0) {
                        error = if (english) "Enter a valid positive amount" else "أدخل مبلغاً صحيحاً أكبر من الصفر"
                    } else if (discount < 0.0 || discount > amount) {
                        error = if (english) "Discount must be between 0 and amount" else "يجب أن يكون الخصم بين 0 والمبلغ"
                    } else {
                        onSave(
                            amount,
                            discount,
                            reason.trim(),
                            date.trim().ifBlank { todayIso() },
                            existing?.time?.ifBlank { nowTime() } ?: nowTime(),
                            dueDate.trim(),
                            currencyCode
                        )
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = colors.heroStart),
                modifier = Modifier.testTag("debt_save_button")
            ) {
                Text(if (english) "Save Debt" else "حفظ الدين")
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
fun PaymentFormDialog(
    customerName: String,
    defaultCurrencyCode: String,
    existing: NativeTransaction?,
    english: Boolean,
    onDismiss: () -> Unit,
    onSave: (amount: Double, reason: String, date: String, time: String, currencyCode: String) -> Unit
) {
    val colors = NoryxThemeTokens.colors
    var amountText by remember { mutableStateOf(existing?.amount?.takeIf { it > 0 }?.toString()?.toWesternDigitsText().orEmpty()) }
    var reason by remember { mutableStateOf(existing?.reason.orEmpty()) }
    var date by remember { mutableStateOf(existing?.date?.ifBlank { todayIso() }?.toWesternDigitsText() ?: todayIso()) }
    var currencyCode by remember { mutableStateOf(existing?.currencyCode?.ifBlank { defaultCurrencyCode } ?: defaultCurrencyCode) }
    var error by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Column {
                Text(
                    text = if (existing == null) {
                        if (english) "Record Payment" else "تسجيل دفعة جديدة"
                    } else {
                        if (english) "Edit Payment" else "تعديل الدفعة"
                    },
                    style = MaterialTheme.typography.titleLarge
                )
                Text(
                    text = customerName,
                    style = MaterialTheme.typography.bodySmall,
                    color = colors.muted
                )
            }
        },
        text = {
            Column(
                modifier = Modifier.verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                OutlinedTextField(
                    value = amountText,
                    onValueChange = { amountText = it.toWesternDigitsText(); error = null },
                    label = { Text(if (english) "Amount *" else "المبلغ *") },
                    singleLine = true,
                    isError = error != null,
                    supportingText = error?.let { msg -> { Text(msg) } },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
                    modifier = Modifier.fillMaxWidth().testTag("payment_amount_input")
                )
                if (existing == null) {
                    Text(
                        text = if (english) "Currency" else "العملة",
                        style = MaterialTheme.typography.labelMedium,
                        color = colors.muted
                    )
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        items(NATIVE_CURRENCIES.take(10)) { code ->
                            val selected = currencyCode == code
                            FilterChip(
                                selected = selected,
                                onClick = { currencyCode = code },
                                label = { Text("${nativeCurrencySymbol(code, english)} $code") },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = colors.mint,
                                    selectedLabelColor = colors.activeNavContent
                                )
                            )
                        }
                    }
                }
                OutlinedTextField(
                    value = reason,
                    onValueChange = { reason = it },
                    label = { Text(if (english) "Note / Reference" else "البيان / المرجع") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth().testTag("payment_reason_input")
                )
                OutlinedTextField(
                    value = date,
                    onValueChange = { date = it.toWesternDigitsText() },
                    label = { Text(if (english) "Date (YYYY-MM-DD)" else "التاريخ (YYYY-MM-DD)") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    val amount = amountText.toWesternDoubleOrNull()
                    if (amount == null || amount <= 0.0) {
                        error = if (english) "Enter a valid positive amount" else "أدخل مبلغاً صحيحاً أكبر من الصفر"
                    } else {
                        onSave(
                            amount,
                            reason.trim(),
                            date.trim().ifBlank { todayIso() },
                            existing?.time?.ifBlank { nowTime() } ?: nowTime(),
                            currencyCode
                        )
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = colors.positive),
                modifier = Modifier.testTag("payment_save_button")
            ) {
                Text(if (english) "Save Payment" else "حفظ الدفعة")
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
fun PickCustomerDialog(
    customers: List<CoreLedgerCustomerSummary>,
    english: Boolean,
    title: String,
    onDismiss: () -> Unit,
    onSelect: (CoreLedgerCustomerSummary) -> Unit
) {
    val colors = NoryxThemeTokens.colors
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text(title, style = MaterialTheme.typography.titleLarge) },
        text = {
            if (customers.isEmpty()) {
                Text(if (english) "Add a customer first." else "أضف عميلاً أولاً.")
            } else {
                LazyColumn(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(max = 320.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    items(customers, key = { it.customer.id }) { summary ->
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = colors.blueBg,
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { onSelect(summary) }
                        ) {
                            Row(
                                modifier = Modifier.padding(12.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(10.dp)
                            ) {
                                NoryxAvatar(name = summary.customer.name, seedId = summary.customer.id)
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(
                                        text = summary.customer.name,
                                        style = MaterialTheme.typography.titleSmall
                                    )
                                    if (summary.customer.phone.isNotBlank()) {
                                        Text(
                                            text = summary.customer.phone.toWesternDigitsText(),
                                            style = MaterialTheme.typography.bodySmall,
                                            color = colors.muted
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) {
                Text(if (english) "Close" else "إغلاق")
            }
        }
    )
}

@Composable
fun TransactionActionsDialog(
    tx: NativeTransaction,
    english: Boolean,
    onDismiss: () -> Unit,
    onEdit: () -> Unit,
    onDelete: () -> Unit
) {
    val colors = NoryxThemeTokens.colors
    val isDebt = tx.type == "debt"
    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                text = if (isDebt) {
                    if (english) "Debt Options" else "خيارات الدين"
                } else {
                    if (english) "Payment Options" else "خيارات الدفعة"
                },
                style = MaterialTheme.typography.titleLarge
            )
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                NoryxWesternMoneyText(
                    amount = if (isDebt) tx.amount - tx.discount else tx.amount,
                    currencyCode = tx.currencyCode,
                    english = english,
                    color = if (isDebt) colors.danger else colors.positiveText,
                    fontSizeSp = 18f
                )
                if (tx.reason.isNotBlank()) {
                    Text(tx.reason, style = MaterialTheme.typography.bodyMedium)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = onEdit,
                        modifier = Modifier.weight(1f).testTag("tx_edit_button")
                    ) {
                        Text(if (english) "Edit" else "تعديل")
                    }
                    OutlinedButton(
                        onClick = onDelete,
                        border = BorderStroke(1.dp, colors.danger),
                        modifier = Modifier.weight(1f).testTag("tx_delete_button")
                    ) {
                        Text(if (english) "Delete" else "حذف", color = colors.danger)
                    }
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) {
                Text(if (english) "Close" else "إغلاق")
            }
        }
    )
}

@Composable
fun CoexistenceParityDialog(
    parity: CoreLedgerParitySnapshot,
    composeFlagEnabled: Boolean,
    english: Boolean,
    onToggleFlag: (Boolean) -> Unit,
    onSwitchToLegacy: () -> Unit,
    onDismiss: () -> Unit
) {
    val colors = NoryxThemeTokens.colors
    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                text = if (english) "Phase 2 Verification Status" else "حالة التحقق (المرحلة الثانية)",
                style = MaterialTheme.typography.titleLarge
            )
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                ParityRow(if (english) "Live DB Version" else "إصدار قاعدة البيانات الحية", "v${parity.dbVersion}".toWesternDigitsText())
                ParityRow(if (english) "Customers (DB / UI)" else "العملاء (القاعدة / الواجهة)", "${parity.customerCountDb} / ${parity.customerCountUi}".toWesternDigitsText())
                ParityRow(if (english) "Pending Sync Outbox" else "عمليات بانتظار المزامنة", parity.pendingOutboxCount.toString().toWesternDigitsText())
                ParityRow(
                    if (english) "Count Parity" else "مطابقة العدد",
                    if (parity.balancedMatches) (if (english) "Matched" else "مطابق ✓") else (if (english) "Mismatch" else "اختلاف!")
                )
                HorizontalDivider(color = colors.border)
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = if (english) "Core Ledger Compose Flag" else "تفعيل علم واجهة Compose",
                            style = MaterialTheme.typography.labelLarge
                        )
                        Text(
                            text = if (english) "Default off; WebView remains untouched" else "مغلق افتراضياً؛ واجهة WebView كما هي",
                            style = MaterialTheme.typography.bodySmall,
                            color = colors.muted
                        )
                    }
                    Switch(
                        checked = composeFlagEnabled,
                        onCheckedChange = onToggleFlag,
                        modifier = Modifier.testTag("compose_flag_switch")
                    )
                }
                Spacer(modifier = Modifier.height(4.dp))
                OutlinedButton(
                    onClick = onSwitchToLegacy,
                    modifier = Modifier.fillMaxWidth().testTag("parity_switch_legacy_button")
                ) {
                    Text(if (english) "Open Legacy WebView App" else "العودة لتطبيق WebView الحالي")
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) {
                Text(if (english) "Done" else "تم")
            }
        }
    )
}

@Composable
private fun ParityRow(label: String, value: String) {
    val colors = NoryxThemeTokens.colors
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(label, style = MaterialTheme.typography.bodySmall, color = colors.muted)
        Text(value, style = MaterialTheme.typography.labelMedium, fontWeight = FontWeight.Bold)
    }
}
