package com.debts.android.phase3.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.debts.android.coreledger.ui.CoreLedgerIcons
import com.debts.android.coreledger.ui.NoryxEmptyState
import com.debts.android.coreledger.ui.NoryxWesternMoneyText
import com.debts.android.phase3.data.FinanceDashboardSummary
import com.debts.android.phase3.data.FinanceEntryItem
import com.debts.android.phase3.data.FinanceFilter
import com.debts.android.phase3.data.Phase3UiState
import com.debts.android.toWesternDigitsText
import com.debts.android.ui.theme.NoryxThemeTokens

@Composable
fun FinanceComposeScreen(
    state: Phase3UiState,
    english: Boolean,
    onFilterChange: (FinanceFilter) -> Unit,
    onAddClick: () -> Unit,
    onEntryClick: (FinanceEntryItem) -> Unit,
    onClearManualClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val colors = NoryxThemeTokens.colors
    val summary = state.financeSummary

    Box(modifier = modifier.fillMaxSize()) {
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 92.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column {
                        Text(
                            text = if (english) "Finance" else "المالية والمصروفات",
                            style = MaterialTheme.typography.headlineSmall,
                            fontWeight = FontWeight.ExtraBold,
                            color = MaterialTheme.colorScheme.onBackground
                        )
                        if (summary != null) {
                            Text(
                                text = if (english) {
                                    "Local TZ: ${summary.localYearMonth} • Today ${summary.localDate}"
                                } else {
                                    "التوقيت المحلي: ${summary.localYearMonth} • اليوم ${summary.localDate}"
                                }.toWesternDigitsText(),
                                style = MaterialTheme.typography.labelSmall,
                                color = colors.muted
                            )
                        }
                    }
                    if (state.financeEntries.any { !it.isReadOnly }) {
                        TextButton(
                            onClick = onClearManualClick,
                            modifier = Modifier.testTag("finance_clear_manual_button")
                        ) {
                            Text(
                                text = if (english) "Clear manual" else "مسح اليدوي",
                                color = colors.danger,
                                style = MaterialTheme.typography.labelSmall
                            )
                        }
                    }
                }
            }

            if (summary != null) {
                item {
                    FinanceHeroCard(summary = summary, english = english)
                }
                item {
                    FinanceLocalPeriodStrip(summary = summary, english = english)
                }
            }

            item {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    listOf(
                        FinanceFilter.ALL to if (english) "All" else "الكل",
                        FinanceFilter.INCOME to if (english) "Income" else "الدخل",
                        FinanceFilter.EXPENSE to if (english) "Expense" else "المصروفات",
                        FinanceFilter.SAVING to if (english) "Saving" else "الحصالة"
                    ).forEach { (filter, label) ->
                        FilterChip(
                            selected = state.financeFilter == filter,
                            onClick = { onFilterChange(filter) },
                            label = { Text(label) },
                            modifier = Modifier.testTag("finance_filter_${filter.key}")
                        )
                    }
                }
            }

            if (state.filteredFinanceEntries.isEmpty()) {
                item {
                    NoryxEmptyState(
                        title = if (english) "No finance entries yet" else "لا توجد عمليات مالية بعد",
                        subtitle = if (english) {
                            "Tap + to add income, expense, or saving."
                        } else {
                            "اضغط + لإضافة دخل أو مصروف أو إيداع في الحصالة."
                        }
                    )
                }
            } else {
                items(state.filteredFinanceEntries, key = { it.id }) { entry ->
                    FinanceEntryCard(
                        entry = entry,
                        english = english,
                        onClick = { onEntryClick(entry) }
                    )
                }
            }
        }

        FloatingActionButton(
            onClick = onAddClick,
            containerColor = colors.mint,
            contentColor = colors.activeNavContent,
            modifier = Modifier
                .align(Alignment.BottomEnd)
                .padding(16.dp)
                .testTag("finance_add_fab")
        ) {
            Icon(
                imageVector = Icons.Rounded.Add,
                contentDescription = if (english) "Add finance entry" else "إضافة عملية مالية"
            )
        }
    }
}

@Composable
private fun FinanceHeroCard(
    summary: FinanceDashboardSummary,
    english: Boolean
) {
    val colors = NoryxThemeTokens.colors
    val currencies = summary.totalSummary.balance.keys.sorted()

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(20.dp))
            .background(Brush.linearGradient(listOf(colors.heroStart, colors.heroEnd)))
            .padding(18.dp)
            .testTag("finance_hero_card")
    ) {
        Text(
            text = if (english) {
                "Net Balance (Income − Expense − Saving)"
            } else {
                "صافي الرصيد (الدخل − المصروفات − الحصالة)"
            },
            style = MaterialTheme.typography.labelMedium,
            color = Color.White.copy(alpha = 0.85f)
        )
        Spacer(Modifier.height(8.dp))
        if (currencies.isEmpty()) {
            Text(
                text = "0",
                style = MaterialTheme.typography.headlineMedium,
                color = Color.White,
                fontWeight = FontWeight.Bold
            )
        } else {
            currencies.forEach { code ->
                val balance = summary.totalSummary.balance[code] ?: 0.0
                val income = summary.totalSummary.income[code] ?: 0.0
                val expense = summary.totalSummary.expense[code] ?: 0.0
                val saving = summary.totalSummary.saving[code] ?: 0.0

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 4.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = code,
                            style = MaterialTheme.typography.labelMedium,
                            color = colors.mint
                        )
                        NoryxWesternMoneyText(
                            amount = balance,
                            currencyCode = code,
                            english = english,
                            color = Color.White,
                            fontSizeSp = 22f,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    Spacer(Modifier.height(4.dp))
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        MiniMetricPill(
                            label = if (english) "In" else "دخل",
                            amount = income,
                            code = code,
                            english = english,
                            modifier = Modifier.weight(1f)
                        )
                        MiniMetricPill(
                            label = if (english) "Out" else "مصروف",
                            amount = expense,
                            code = code,
                            english = english,
                            modifier = Modifier.weight(1f)
                        )
                        MiniMetricPill(
                            label = if (english) "Save" else "حصالة",
                            amount = saving,
                            code = code,
                            english = english,
                            modifier = Modifier.weight(1f)
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun MiniMetricPill(
    label: String,
    amount: Double,
    code: String,
    english: Boolean,
    modifier: Modifier = Modifier
) {
    Surface(
        shape = RoundedCornerShape(10.dp),
        color = Color.White.copy(alpha = 0.12f),
        modifier = modifier
    ) {
        Column(modifier = Modifier.padding(horizontal = 8.dp, vertical = 6.dp)) {
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = Color.White.copy(alpha = 0.72f)
            )
            NoryxWesternMoneyText(
                amount = amount,
                currencyCode = code,
                english = english,
                color = Color.White,
                fontSizeSp = 12f,
                fontWeight = FontWeight.SemiBold
            )
        }
    }
}

@Composable
private fun FinanceLocalPeriodStrip(
    summary: FinanceDashboardSummary,
    english: Boolean
) {
    val colors = NoryxThemeTokens.colors
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Surface(
            shape = RoundedCornerShape(14.dp),
            color = colors.card,
            border = BorderStroke(1.dp, colors.border),
            modifier = Modifier.weight(1f)
        ) {
            Column(modifier = Modifier.padding(12.dp)) {
                Text(
                    text = if (english) "This Month (${summary.localYearMonth})" else "هذا الشهر (${summary.localYearMonth})",
                    style = MaterialTheme.typography.labelSmall,
                    color = colors.muted
                )
                val firstCur = summary.monthSummary.balance.keys.sorted().firstOrNull()
                if (firstCur != null) {
                    NoryxWesternMoneyText(
                        amount = summary.monthSummary.balance[firstCur] ?: 0.0,
                        currencyCode = firstCur,
                        english = english,
                        color = MaterialTheme.colorScheme.onSurface,
                        fontSizeSp = 14f
                    )
                } else {
                    Text("0", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                }
            }
        }
        Surface(
            shape = RoundedCornerShape(14.dp),
            color = colors.card,
            border = BorderStroke(1.dp, colors.border),
            modifier = Modifier.weight(1f)
        ) {
            Column(modifier = Modifier.padding(12.dp)) {
                Text(
                    text = if (english) "Today (${summary.localDate})" else "اليوم (${summary.localDate})",
                    style = MaterialTheme.typography.labelSmall,
                    color = colors.muted
                )
                val firstCur = summary.todaySummary.balance.keys.sorted().firstOrNull()
                if (firstCur != null) {
                    NoryxWesternMoneyText(
                        amount = summary.todaySummary.balance[firstCur] ?: 0.0,
                        currencyCode = firstCur,
                        english = english,
                        color = MaterialTheme.colorScheme.onSurface,
                        fontSizeSp = 14f
                    )
                } else {
                    Text("0", style = MaterialTheme.typography.titleSmall, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

@Composable
private fun FinanceEntryCard(
    entry: FinanceEntryItem,
    english: Boolean,
    onClick: () -> Unit
) {
    val colors = NoryxThemeTokens.colors
    val (accent, bg, icon) = when (entry.type) {
        "income" -> Triple(colors.positiveText, colors.positiveBg, CoreLedgerIcons.ArrowDownward)
        "saving" -> Triple(colors.navy, colors.blueBg, CoreLedgerIcons.Wallet)
        else -> Triple(colors.danger, colors.dangerBg, CoreLedgerIcons.ArrowUpward)
    }
    val typeLabel = when (entry.type) {
        "income" -> if (english) "Income" else "دخل"
        "saving" -> if (english) "Saving" else "الحصالة"
        else -> if (english) "Expense" else "مصروف"
    }

    Surface(
        shape = RoundedCornerShape(16.dp),
        color = colors.card,
        border = BorderStroke(1.dp, colors.border),
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .testTag("finance_entry_${entry.id}")
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(40.dp)
                    .clip(CircleShape)
                    .background(bg)
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = typeLabel,
                    tint = if (colors.isDark && accent == colors.navy) colors.mint else accent,
                    modifier = Modifier.size(20.dp)
                )
            }
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = entry.description.ifBlank { entry.category.ifBlank { typeLabel } },
                    style = MaterialTheme.typography.titleSmall,
                    color = MaterialTheme.colorScheme.onSurface,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Text(
                        text = buildString {
                            append(typeLabel)
                            if (entry.date.isNotBlank()) {
                                append(" • ")
                                append(entry.date.toWesternDigitsText())
                            }
                            if (entry.goal.isNotBlank()) {
                                append(" • ")
                                append(entry.goal)
                            }
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = colors.muted,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    if (entry.isReadOnly) {
                        Icon(
                            imageVector = CoreLedgerIcons.Lock,
                            contentDescription = if (english) "Linked read-only" else "مرتبط للقراءة فقط",
                            tint = colors.warning,
                            modifier = Modifier.size(14.dp)
                        )
                    }
                }
                if (entry.isReadOnly) {
                    Text(
                        text = when {
                            entry.linkedVoucher -> if (english) "Auto-mirrored supplier voucher (read-only)" else "سند صرف مورد تلقائي (للقراءة فقط)"
                            entry.linkedPayment -> if (english) "Linked debt payment (read-only)" else "مرتبط بسداد دين (للقراءة فقط)"
                            else -> ""
                        },
                        style = MaterialTheme.typography.labelSmall,
                        color = colors.warning
                    )
                }
            }
            Spacer(Modifier.width(4.dp))
            NoryxWesternMoneyText(
                amount = entry.amount,
                currencyCode = entry.currencyCode,
                english = english,
                color = if (colors.isDark && accent == colors.navy) colors.mint else accent,
                fontSizeSp = 14f,
                fontWeight = FontWeight.Bold
            )
        }
    }
}
