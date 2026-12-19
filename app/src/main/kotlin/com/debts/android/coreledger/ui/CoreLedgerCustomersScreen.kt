package com.debts.android.coreledger.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Scaffold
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.debts.android.coreledger.data.CoreLedgerCustomerSummary
import com.debts.android.coreledger.data.CoreLedgerUiState
import com.debts.android.coreledger.data.CustomerFilter
import com.debts.android.coreledger.data.CustomerSort
import com.debts.android.nativeCurrencySymbol
import com.debts.android.toWesternDigitsText
import com.debts.android.ui.theme.NoryxThemeTokens

@Composable
fun CoreLedgerCustomersScreen(
    state: CoreLedgerUiState,
    formatDate: (String) -> String,
    onSearchChange: (String) -> Unit,
    onFilterChange: (CustomerFilter) -> Unit,
    onSortChange: (CustomerSort) -> Unit,
    onOpenCustomer: (Int) -> Unit,
    onAddCustomer: () -> Unit,
    modifier: Modifier = Modifier
) {
    val colors = NoryxThemeTokens.colors
    val en = state.isEnglish
    var showSortMenu by remember { mutableStateOf(false) }

    Scaffold(
        modifier = modifier.fillMaxSize(),
        containerColor = Color.Transparent,
        floatingActionButton = {
            FloatingActionButton(
                onClick = onAddCustomer,
                containerColor = colors.mint,
                contentColor = colors.activeNavContent,
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier.testTag("add_customer_fab")
            ) {
                Icon(
                    imageVector = Icons.Rounded.Add,
                    contentDescription = if (en) "Add customer" else "إضافة عميل"
                )
            }
        }
    ) { innerPadding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
                .testTag("customers_list"),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 88.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column {
                        Text(
                            text = if (en) "Customers" else "العملاء",
                            style = MaterialTheme.typography.headlineMedium,
                            color = MaterialTheme.colorScheme.onBackground
                        )
                        Text(
                            text = (if (en) "Showing " else "المعروض: ") +
                                state.filteredCustomers.size.toString().toWesternDigitsText() +
                                " / " +
                                state.allCustomers.size.toString().toWesternDigitsText(),
                            style = MaterialTheme.typography.bodySmall,
                            color = colors.muted
                        )
                    }

                    Box {
                        IconButton(
                            onClick = { showSortMenu = true },
                            modifier = Modifier.testTag("sort_customers_button")
                        ) {
                            Icon(
                                imageVector = CoreLedgerIcons.Sort,
                                contentDescription = if (en) "Sort customers" else "ترتيب العملاء",
                                tint = if (colors.isDark) colors.mint else colors.navy
                            )
                        }
                        DropdownMenu(
                            expanded = showSortMenu,
                            onDismissRequest = { showSortMenu = false }
                        ) {
                            val options = listOf(
                                CustomerSort.RECENT to (if (en) "Most recent" else "الأحدث نشاطاً"),
                                CustomerSort.NAME_ASC to (if (en) "Name (A-Z)" else "الاسم (أ-ي)"),
                                CustomerSort.AMOUNT_DESC to (if (en) "Highest debt" else "الأعلى ديناً"),
                                CustomerSort.AMOUNT_ASC to (if (en) "Lowest debt" else "الأقل ديناً")
                            )
                            options.forEach { (sort, label) ->
                                DropdownMenuItem(
                                    text = {
                                        Text(
                                            text = label,
                                            fontWeight = if (state.customerSort == sort) FontWeight.ExtraBold else FontWeight.Normal
                                        )
                                    },
                                    onClick = {
                                        onSortChange(sort)
                                        showSortMenu = false
                                    }
                                )
                            }
                        }
                    }
                }
            }

            item {
                OutlinedTextField(
                    value = state.searchQuery,
                    onValueChange = onSearchChange,
                    placeholder = {
                        Text(
                            text = if (en) "Search by name or phone..." else "ابحث بالاسم أو رقم الهاتف...",
                            color = colors.muted
                        )
                    },
                    leadingIcon = {
                        Icon(
                            imageVector = Icons.Outlined.Search,
                            contentDescription = null,
                            tint = colors.muted
                        )
                    },
                    trailingIcon = {
                        if (state.searchQuery.isNotBlank()) {
                            IconButton(onClick = { onSearchChange("") }) {
                                Icon(
                                    imageVector = Icons.Rounded.Close,
                                    contentDescription = if (en) "Clear search" else "مسح البحث",
                                    tint = colors.muted
                                )
                            }
                        }
                    },
                    singleLine = true,
                    shape = RoundedCornerShape(999.dp),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = colors.inputBg,
                        unfocusedContainerColor = colors.inputBg,
                        focusedBorderColor = colors.positive,
                        unfocusedBorderColor = colors.border
                    ),
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("customers_search_input")
                )
            }

            item {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    val chips = listOf(
                        CustomerFilter.ALL to (if (en) "All" else "الكل"),
                        CustomerFilter.DEBTOR to (if (en) "Debtors" else "مدينون"),
                        CustomerFilter.PAID to (if (en) "Paid" else "سددوا")
                    )
                    items(chips) { (filter, label) ->
                        val selected = state.customerFilter == filter
                        FilterChip(
                            selected = selected,
                            onClick = { onFilterChange(filter) },
                            label = {
                                Text(
                                    text = label,
                                    style = MaterialTheme.typography.labelMedium
                                )
                            },
                            shape = RoundedCornerShape(999.dp),
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = colors.mint,
                                selectedLabelColor = colors.activeNavContent,
                                containerColor = colors.card,
                                labelColor = MaterialTheme.colorScheme.onSurface
                            ),
                            border = FilterChipDefaults.filterChipBorder(
                                enabled = true,
                                selected = selected,
                                borderColor = colors.border,
                                selectedBorderColor = colors.mint
                            ),
                            modifier = Modifier.testTag("filter_chip_${filter.key}")
                        )
                    }
                }
            }

            if (state.filteredCustomers.isEmpty()) {
                item {
                    NoryxEmptyState(
                        title = if (en) "No matching customers" else "لا يوجد عملاء مطابقون",
                        subtitle = if (state.searchQuery.isNotBlank()) {
                            if (en) "Try another name or clear your filter" else "جرّب اسماً آخر أو امسح الفلتر"
                        } else {
                            if (en) "Tap + to add your first customer" else "اضغط على + لإضافة أول عميل"
                        }
                    )
                }
            } else {
                items(state.filteredCustomers, key = { it.customer.id }) { summary ->
                    CustomerLedgerCard(
                        summary = summary,
                        showPaymentSummary = state.customerFilter == CustomerFilter.PAID,
                        english = en,
                        formatDate = formatDate,
                        onClick = { onOpenCustomer(summary.customer.id) }
                    )
                }
            }
        }
    }
}

@Composable
private fun CustomerLedgerCard(
    summary: CoreLedgerCustomerSummary,
    showPaymentSummary: Boolean,
    english: Boolean,
    formatDate: (String) -> String,
    onClick: () -> Unit
) {
    val colors = NoryxThemeTokens.colors
    val c = summary.customer

    Surface(
        shape = RoundedCornerShape(16.dp),
        color = colors.card,
        border = BorderStroke(1.dp, colors.border),
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .testTag("customer_card_${c.id}")
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                NoryxAvatar(name = c.name, seedId = c.id)
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = c.name,
                        style = MaterialTheme.typography.titleMedium,
                        color = MaterialTheme.colorScheme.onSurface,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    val subtitle = buildString {
                        if (c.phone.isNotBlank()) {
                            append(c.phone.toWesternDigitsText())
                        }
                        summary.lastTransaction?.let { last ->
                            if (isNotEmpty()) append(" • ")
                            append(formatDate(last.date).toWesternDigitsText())
                        }
                    }.ifBlank { if (english) "No phone" else "لا يوجد هاتف" }
                    Text(
                        text = subtitle,
                        style = MaterialTheme.typography.bodySmall,
                        color = colors.muted,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
                NoryxStatusBadge(status = summary.status, english = english)
            }

            HorizontalDivider(
                color = colors.border,
                thickness = 1.dp,
                modifier = Modifier.padding(vertical = 10.dp)
            )

            if (showPaymentSummary) {
                val paidEntries = summary.paymentTotalsByCurrency.entries.filter { it.value > 0.0001 }
                if (paidEntries.isEmpty()) {
                    Text(
                        text = if (english) "No payments recorded" else "لا توجد دفعات مسجلة",
                        style = MaterialTheme.typography.bodySmall,
                        color = colors.muted
                    )
                } else {
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        paidEntries.forEach { (code, paidAmount) ->
                            val remain = summary.outstandingByCurrency[code] ?: 0.0
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(colors.positiveBg)
                                    .padding(horizontal = 10.dp, vertical = 8.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column {
                                    Text(
                                        text = (if (english) "Paid (" else "المدفوع (") + nativeCurrencySymbol(code, english) + ")",
                                        style = MaterialTheme.typography.labelSmall,
                                        color = colors.positiveText
                                    )
                                    if (remain > 0.0001) {
                                        Text(
                                            text = if (english) "Partial settlement" else "متبقٍ على العميل",
                                            style = MaterialTheme.typography.labelSmall,
                                            color = colors.muted
                                        )
                                    }
                                }
                                Column(horizontalAlignment = Alignment.End) {
                                    NoryxWesternMoneyText(
                                        amount = paidAmount,
                                        currencyCode = code,
                                        english = english,
                                        color = colors.positiveText,
                                        fontSizeSp = 14f
                                    )
                                    if (remain > 0.0001) {
                                        NoryxWesternMoneyText(
                                            amount = remain,
                                            currencyCode = code,
                                            english = english,
                                            color = colors.danger,
                                            fontSizeSp = 11.5f,
                                            fontWeight = FontWeight.Medium
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            } else {
                val balanceEntries = summary.balancesByCurrency.entries.sortedBy { it.key }
                if (balanceEntries.isEmpty()) {
                    Text(
                        text = if (english) "No transactions recorded" else "لا توجد عمليات مسجلة",
                        style = MaterialTheme.typography.bodySmall,
                        color = colors.muted
                    )
                } else {
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        balanceEntries.forEach { (code, balance) ->
                            val isDebt = balance > 0.0001
                            val isCredit = balance < -0.0001
                            val bg = when {
                                isDebt -> colors.dangerBg
                                isCredit -> colors.blueBg
                                else -> colors.positiveBg
                            }
                            val fg = when {
                                isDebt -> colors.danger
                                isCredit -> MaterialTheme.colorScheme.onPrimaryContainer
                                else -> colors.positiveText
                            }
                            val stateLabel = when {
                                isDebt -> if (english) "Owed" else "عليه"
                                isCredit -> if (english) "Credit" else "له رصيد"
                                else -> if (english) "Settled" else "تم السداد"
                            }
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(bg)
                                    .padding(horizontal = 10.dp, vertical = 8.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = "$stateLabel • ${nativeCurrencySymbol(code, english)}",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = fg
                                )
                                NoryxWesternMoneyText(
                                    amount = kotlin.math.abs(balance),
                                    currencyCode = code,
                                    english = english,
                                    color = fg,
                                    fontSizeSp = 14f
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
