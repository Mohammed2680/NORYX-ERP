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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.debts.android.coreledger.data.CoreLedgerUiState
import com.debts.android.coreledger.data.CustomerFilter
import com.debts.android.toWesternDigitsText
import com.debts.android.ui.theme.NoryxThemeTokens

@Composable
fun CoreLedgerDashboardScreen(
    state: CoreLedgerUiState,
    formatDate: (String) -> String,
    onOpenCustomers: (CustomerFilter) -> Unit,
    onOpenCustomer: (Int) -> Unit,
    onAddCustomer: () -> Unit,
    onQuickAddDebt: () -> Unit,
    onQuickAddPayment: () -> Unit,
    onToggleTheme: () -> Unit,
    onRequestSync: () -> Unit,
    onOpenParitySheet: () -> Unit,
    onSwitchToLegacy: () -> Unit,
    modifier: Modifier = Modifier
) {
    val colors = NoryxThemeTokens.colors
    val en = state.isEnglish
    val metrics = state.dashboardMetrics

    LazyColumn(
        modifier = modifier
            .fillMaxSize()
            .testTag("dashboard_list"),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = if (en) "Welcome back" else "مرحباً بعودتك",
                        style = MaterialTheme.typography.bodySmall,
                        color = colors.muted
                    )
                    Text(
                        text = state.storeName.ifBlank { if (en) "NORYX" else "نوريكس" },
                        style = MaterialTheme.typography.headlineSmall,
                        color = MaterialTheme.colorScheme.onBackground,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }

                IconButton(
                    onClick = onRequestSync,
                    modifier = Modifier.testTag("dashboard_sync_button")
                ) {
                    Icon(
                        imageVector = CoreLedgerIcons.Sync,
                        contentDescription = if (en) "Sync now" else "مزامنة الآن",
                        tint = if (colors.isDark) colors.mint else colors.navy,
                        modifier = Modifier.size(22.dp)
                    )
                }
                IconButton(
                    onClick = onToggleTheme,
                    modifier = Modifier.testTag("dashboard_theme_button")
                ) {
                    Icon(
                        imageVector = if (state.isDark) CoreLedgerIcons.LightMode else CoreLedgerIcons.DarkMode,
                        contentDescription = if (en) "Toggle theme" else "تبديل المظهر",
                        tint = if (colors.isDark) colors.mint else colors.navy,
                        modifier = Modifier.size(22.dp)
                    )
                }
                IconButton(
                    onClick = onSwitchToLegacy,
                    modifier = Modifier.testTag("dashboard_legacy_button")
                ) {
                    Icon(
                        imageVector = CoreLedgerIcons.SwapHoriz,
                        contentDescription = if (en) "Return to WebView" else "العودة للواجهة السابقة",
                        tint = if (colors.isDark) colors.mint else colors.navy,
                        modifier = Modifier.size(22.dp)
                    )
                }
            }
        }

        state.paritySnapshot?.let { parity ->
            item {
                NoryxCoexistenceBanner(
                    dbVersion = parity.dbVersion,
                    pendingOutboxCount = parity.pendingOutboxCount,
                    balancedMatches = parity.balancedMatches,
                    english = en,
                    onClick = onOpenParitySheet
                )
            }
        }

        item {
            NoryxHeroCurrencyCarousel(
                slides = metrics.currencySlides,
                totalCustomers = metrics.totalCustomers,
                debtorCustomers = metrics.debtorCustomers,
                english = en,
                onBadgeClick = { onOpenCustomers(CustomerFilter.DEBTOR) }
            )
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                DashboardStatCard(
                    label = if (en) "Customers" else "عدد العملاء",
                    value = metrics.totalCustomers.toString().toWesternDigitsText(),
                    icon = CoreLedgerIcons.Group,
                    iconBg = colors.blueBg,
                    iconTint = if (colors.isDark) colors.mint else colors.navy,
                    onClick = { onOpenCustomers(CustomerFilter.ALL) },
                    modifier = Modifier.weight(1f)
                )
                DashboardStatCard(
                    label = if (en) "Operations" else "عدد العمليات",
                    value = metrics.totalOperations.toString().toWesternDigitsText(),
                    icon = CoreLedgerIcons.ReceiptLong,
                    iconBg = colors.warningBg,
                    iconTint = colors.warning,
                    onClick = { onOpenCustomers(CustomerFilter.ALL) },
                    modifier = Modifier.weight(1f)
                )
            }
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                DashboardStatCard(
                    label = if (en) "Paid / Partial" else "سداد / جزئي",
                    value = metrics.paidOrPartialCustomers.toString().toWesternDigitsText(),
                    icon = CoreLedgerIcons.Verified,
                    iconBg = colors.positiveBg,
                    iconTint = colors.positiveText,
                    onClick = { onOpenCustomers(CustomerFilter.PAID) },
                    modifier = Modifier.weight(1f)
                )
                DashboardStatCard(
                    label = if (en) "Debtors" else "المدينون",
                    value = metrics.debtorCustomers.toString().toWesternDigitsText(),
                    icon = CoreLedgerIcons.AddCard,
                    iconBg = colors.dangerBg,
                    iconTint = colors.danger,
                    onClick = { onOpenCustomers(CustomerFilter.DEBTOR) },
                    modifier = Modifier.weight(1f)
                )
            }
        }

        item {
            Spacer(modifier = Modifier.height(2.dp))
            Text(
                text = if (en) "Quick Actions" else "إجراءات سريعة",
                style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.onBackground
            )
            Spacer(modifier = Modifier.height(8.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                QuickActionTile(
                    label = if (en) "Add Debt" else "تسجيل دين",
                    icon = CoreLedgerIcons.AddCard,
                    container = colors.heroStart,
                    iconTint = colors.mint,
                    onClick = onQuickAddDebt,
                    testTag = "quick_add_debt_button",
                    modifier = Modifier.weight(1f)
                )
                QuickActionTile(
                    label = if (en) "Payment" else "تسجيل دفعة",
                    icon = CoreLedgerIcons.Payments,
                    container = colors.mint,
                    iconTint = colors.activeNavContent,
                    onClick = onQuickAddPayment,
                    testTag = "quick_add_payment_button",
                    modifier = Modifier.weight(1f)
                )
                QuickActionTile(
                    label = if (en) "New Client" else "عميل جديد",
                    icon = CoreLedgerIcons.PersonAdd,
                    container = colors.blueBg,
                    iconTint = if (colors.isDark) Color.White else colors.navy,
                    onClick = onAddCustomer,
                    testTag = "quick_add_customer_button",
                    modifier = Modifier.weight(1f)
                )
            }
        }

        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 6.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = if (en) "Recent Activity" else "آخر العمليات",
                    style = MaterialTheme.typography.titleMedium,
                    color = MaterialTheme.colorScheme.onBackground
                )
                Text(
                    text = if (en) "View all" else "عرض الكل",
                    style = MaterialTheme.typography.labelLarge,
                    color = if (colors.isDark) colors.mint else colors.navy,
                    modifier = Modifier
                        .clip(RoundedCornerShape(8.dp))
                        .clickable { onOpenCustomers(CustomerFilter.ALL) }
                        .padding(horizontal = 8.dp, vertical = 6.dp)
                )
            }
        }

        if (metrics.recentTransactions.isEmpty()) {
            item {
                NoryxEmptyState(
                    title = if (en) "No transactions yet" else "لا توجد عمليات بعد",
                    subtitle = if (en) {
                        "Add a customer and record your first debt or payment"
                    } else {
                        "أضف عميلاً وسجّل أول دين أو دفعة"
                    }
                )
            }
        } else {
            items(metrics.recentTransactions, key = { "${it.type}_${it.id}" }) { tx ->
                NoryxTransactionRowCard(
                    tx = tx,
                    english = en,
                    showCustomerName = true,
                    formattedDate = formatDate(tx.date),
                    onClick = { onOpenCustomer(tx.customerId) }
                )
            }
        }

        item { Spacer(modifier = Modifier.height(16.dp)) }
    }
}

@Composable
private fun DashboardStatCard(
    label: String,
    value: String,
    icon: ImageVector,
    iconBg: Color,
    iconTint: Color,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val colors = NoryxThemeTokens.colors
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = colors.card,
        border = BorderStroke(1.dp, colors.border),
        modifier = modifier.clickable(onClick = onClick)
    ) {
        Column(modifier = Modifier.padding(14.dp)) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(38.dp)
                    .clip(RoundedCornerShape(11.dp))
                    .background(iconBg)
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = iconTint,
                    modifier = Modifier.size(20.dp)
                )
            }
            Spacer(modifier = Modifier.height(10.dp))
            Text(
                text = value,
                style = MaterialTheme.typography.headlineSmall,
                color = MaterialTheme.colorScheme.onSurface,
                fontWeight = FontWeight.ExtraBold
            )
            Text(
                text = label,
                style = MaterialTheme.typography.bodySmall,
                color = colors.muted,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
private fun QuickActionTile(
    label: String,
    icon: ImageVector,
    container: Color,
    iconTint: Color,
    onClick: () -> Unit,
    testTag: String,
    modifier: Modifier = Modifier
) {
    val colors = NoryxThemeTokens.colors
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = colors.card,
        border = BorderStroke(1.dp, colors.border),
        modifier = modifier
            .clickable(onClick = onClick)
            .testTag(testTag)
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 8.dp, vertical = 14.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(44.dp)
                    .clip(CircleShape)
                    .background(container)
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = label,
                    tint = iconTint,
                    modifier = Modifier.size(22.dp)
                )
            }
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = label,
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onSurface,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}
