package com.debts.android.coreledger.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.outlined.Delete
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Share
import androidx.compose.material.icons.rounded.MoreVert
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.debts.android.NativeCustomer
import com.debts.android.NativeTransaction
import com.debts.android.coreledger.data.CoreLedgerCustomerSummary
import com.debts.android.nativeCurrencySymbol
import com.debts.android.toWesternDigitsText
import com.debts.android.ui.theme.NoryxThemeTokens
import kotlin.math.abs

@Composable
fun CoreLedgerCustomerDetailScreen(
    summary: CoreLedgerCustomerSummary,
    transactions: List<NativeTransaction>,
    english: Boolean,
    formatDate: (String) -> String,
    onBack: () -> Unit,
    onAddDebt: () -> Unit,
    onAddPayment: () -> Unit,
    onEditCustomer: (NativeCustomer) -> Unit,
    onDeleteCustomer: (NativeCustomer) -> Unit,
    onShareStatement: () -> Unit,
    onSendWhatsApp: () -> Unit,
    onTransactionClick: (NativeTransaction) -> Unit,
    modifier: Modifier = Modifier
) {
    val colors = NoryxThemeTokens.colors
    val c = summary.customer
    var showMenu by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .testTag("customer_detail_list"),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                IconButton(
                    onClick = onBack,
                    modifier = Modifier.testTag("detail_back_button")
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
                        contentDescription = if (english) "Back" else "رجوع",
                        tint = if (colors.isDark) colors.mint else colors.navy
                    )
                }
                Text(
                    text = if (english) "Account Details" else "تفاصيل الحساب",
                    style = MaterialTheme.typography.titleLarge,
                    color = MaterialTheme.colorScheme.onBackground,
                    modifier = Modifier.weight(1f),
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Box {
                    IconButton(
                        onClick = { showMenu = true },
                        modifier = Modifier.testTag("detail_more_button")
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.MoreVert,
                            contentDescription = if (english) "More options" else "خيارات",
                            tint = if (colors.isDark) colors.mint else colors.navy
                        )
                    }
                    DropdownMenu(
                        expanded = showMenu,
                        onDismissRequest = { showMenu = false }
                    ) {
                        DropdownMenuItem(
                            text = { Text(if (english) "Edit customer" else "تعديل بيانات العميل") },
                            leadingIcon = { Icon(Icons.Outlined.Edit, contentDescription = null) },
                            onClick = {
                                showMenu = false
                                onEditCustomer(c)
                            }
                        )
                        DropdownMenuItem(
                            text = {
                                Text(
                                    text = if (english) "Delete customer" else "حذف العميل",
                                    color = colors.danger
                                )
                            },
                            leadingIcon = {
                                Icon(Icons.Outlined.Delete, contentDescription = null, tint = colors.danger)
                            },
                            onClick = {
                                showMenu = false
                                onDeleteCustomer(c)
                            }
                        )
                    }
                }
            }
        }

        item {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(22.dp))
                    .background(Brush.linearGradient(listOf(colors.heroStart, colors.heroEnd)))
                    .padding(18.dp)
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        NoryxAvatar(name = c.name, seedId = c.id)
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = c.name,
                                style = MaterialTheme.typography.headlineSmall,
                                color = Color.White,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            if (c.phone.isNotBlank()) {
                                Text(
                                    text = c.phone.toWesternDigitsText(),
                                    style = MaterialTheme.typography.bodySmall,
                                    color = Color.White.copy(alpha = 0.8f)
                                )
                            }
                            if (c.address.isNotBlank()) {
                                Text(
                                    text = c.address,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = Color.White.copy(alpha = 0.65f),
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                        NoryxStatusBadge(status = summary.status, english = english)
                    }

                    if (summary.balancesByCurrency.isEmpty()) {
                        Text(
                            text = if (english) "Balance: 0" else "الرصيد الحالي: لا توجد عمليات",
                            style = MaterialTheme.typography.titleMedium,
                            color = colors.mint
                        )
                    } else {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            summary.balancesByCurrency.entries.sortedBy { it.key }.forEach { (code, balance) ->
                                val stateLabel = when {
                                    balance > 0.0001 -> if (english) "Amount owed" else "مستحق على العميل"
                                    balance < -0.0001 -> if (english) "Credit balance" else "رصيد لصالح العميل"
                                    else -> if (english) "Settled" else "تم السداد"
                                }
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(Color.White.copy(alpha = 0.12f))
                                        .padding(horizontal = 12.dp, vertical = 10.dp),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = "$stateLabel • ${nativeCurrencySymbol(code, english)}",
                                        style = MaterialTheme.typography.labelMedium,
                                        color = Color.White.copy(alpha = 0.86f)
                                    )
                                    NoryxWesternMoneyText(
                                        amount = abs(balance),
                                        currencyCode = code,
                                        english = english,
                                        color = if (balance > 0.0001) colors.mint else Color.White,
                                        fontSizeSp = 17f,
                                        fontWeight = FontWeight.Bold
                                    )
                                }
                            }
                        }
                    }

                    if (c.notes.isNotBlank()) {
                        Text(
                            text = (if (english) "Notes: " else "ملاحظات: ") + c.notes,
                            style = MaterialTheme.typography.bodySmall,
                            color = Color.White.copy(alpha = 0.78f)
                        )
                    }
                }
            }
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Button(
                    onClick = onAddDebt,
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = colors.heroStart,
                        contentColor = Color.White
                    ),
                    modifier = Modifier
                        .weight(1f)
                        .height(50.dp)
                        .testTag("detail_add_debt_button")
                ) {
                    Icon(CoreLedgerIcons.AddCard, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(if (english) "New Debt" else "دين جديد")
                }
                Button(
                    onClick = onAddPayment,
                    shape = RoundedCornerShape(14.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = colors.positive,
                        contentColor = Color.White
                    ),
                    modifier = Modifier
                        .weight(1f)
                        .height(50.dp)
                        .testTag("detail_add_payment_button")
                ) {
                    Icon(CoreLedgerIcons.Payments, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(if (english) "Payment" else "تسجيل دفعة")
                }
            }
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                OutlinedButton(
                    onClick = onShareStatement,
                    shape = RoundedCornerShape(14.dp),
                    border = BorderStroke(1.dp, colors.border),
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp)
                        .testTag("detail_share_statement_button")
                ) {
                    Icon(Icons.Outlined.Share, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(if (english) "Share" else "مشاركة الكشف", maxLines = 1)
                }
                OutlinedButton(
                    onClick = onSendWhatsApp,
                    shape = RoundedCornerShape(14.dp),
                    border = BorderStroke(1.dp, colors.border),
                    modifier = Modifier
                        .weight(1f)
                        .height(48.dp)
                        .testTag("detail_whatsapp_button")
                ) {
                    Icon(CoreLedgerIcons.Chat, contentDescription = null, modifier = Modifier.size(18.dp))
                    Spacer(modifier = Modifier.width(6.dp))
                    Text(if (english) "WhatsApp" else "واتساب", maxLines = 1)
                }
            }
        }

        item {
            Surface(
                shape = RoundedCornerShape(12.dp),
                color = colors.blueBg,
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = if (english) "Transaction History" else "سجل المعاملات",
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.onPrimaryContainer
                    )
                    Text(
                        text = transactions.size.toString().toWesternDigitsText() +
                            if (english) " items" else " عملية",
                        style = MaterialTheme.typography.labelSmall,
                        color = colors.muted
                    )
                }
            }
        }

        if (transactions.isEmpty()) {
            item {
                NoryxEmptyState(
                    title = if (english) "No transactions yet" else "لا توجد معاملات بعد",
                    subtitle = if (english) {
                        "Use the buttons above to add a debt or payment"
                    } else {
                        "استخدم الأزرار أعلاه لإضافة دين أو دفعة"
                    }
                )
            }
        } else {
            items(transactions, key = { "${it.type}_${it.id}" }) { tx ->
                NoryxTransactionRowCard(
                    tx = tx,
                    english = english,
                    showCustomerName = false,
                    formattedDate = formatDate(tx.date),
                    onClick = { onTransactionClick(tx) },
                    modifier = Modifier.testTag("tx_card_${tx.type}_${tx.id}")
                )
            }
        }

        item { Spacer(modifier = Modifier.height(16.dp)) }
    }
}
