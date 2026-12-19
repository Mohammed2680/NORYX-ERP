package com.debts.android.phase3.ui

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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.debts.android.coreledger.ui.CoreLedgerIcons
import com.debts.android.phase3.data.Phase3ParitySummary
import com.debts.android.phase3.data.Phase3UiState
import com.debts.android.toWesternDigitsText
import com.debts.android.ui.theme.NoryxThemeTokens

@Composable
fun ExportsComposeScreen(
    state: Phase3UiState,
    customerCount: Int,
    english: Boolean,
    onExportCustomers: () -> Unit,
    onExportFinance: () -> Unit,
    onExportInventory: () -> Unit,
    onOpenRolloutQa: () -> Unit = {},
    modifier: Modifier = Modifier
) {
    val colors = NoryxThemeTokens.colors
    val directionBadge = if (english) "LTR OOXML" else "RTL • rightToLeft=\"1\""

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 32.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Column {
                Text(
                    text = if (english) "Exports & Parity" else "التصدير والتحقق",
                    style = MaterialTheme.typography.headlineSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = MaterialTheme.colorScheme.onBackground
                )
                Text(
                    text = if (english) {
                        "Arabic .xlsx files automatically set rightToLeft=\"1\" (Locked M0 #6)."
                    } else {
                        "ملفات Excel العربية تُفعّل اتجاه اليمين لليسار (rightToLeft=\"1\") تلقائياً."
                    },
                    style = MaterialTheme.typography.bodySmall,
                    color = colors.muted
                )
            }
        }

        state.parity?.let { parity ->
            item {
                ParityStatusCard(parity = parity, customerCount = customerCount, english = english)
            }
        }

        item {
            Button(
                onClick = onOpenRolloutQa,
                colors = ButtonDefaults.buttonColors(
                    containerColor = colors.mint,
                    contentColor = colors.activeNavContent
                ),
                shape = RoundedCornerShape(14.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp)
                    .testTag("open_phase4_rollout_qa_button")
            ) {
                Icon(
                    imageVector = CoreLedgerIcons.VerifiedUser,
                    contentDescription = null,
                    modifier = Modifier.size(18.dp)
                )
                Spacer(Modifier.width(8.dp))
                Text(
                    text = if (english) "Run Parity QA & Rollout Controls" else "فحص التطابق وبوابات الإطلاق",
                    fontWeight = FontWeight.Bold
                )
            }
        }

        item {
            ExportActionCard(
                title = if (english) "Customer Balances (.xlsx)" else "أرصدة العملاء (.xlsx)",
                subtitle = if (english) {
                    "$customerCount customers • multi-currency balances & status"
                } else {
                    "$customerCount عميل • الأرصدة متعددة العملات والحالة"
                }.toWesternDigitsText(),
                badge = directionBadge,
                buttonLabel = if (english) "Export Excel" else "تصدير Excel",
                tag = "export_customers_xlsx_button",
                onClick = onExportCustomers
            )
        }

        item {
            ExportActionCard(
                title = if (english) "Finance Ledger (.xlsx)" else "سجل المالية (.xlsx)",
                subtitle = if (english) {
                    "${state.financeEntries.size} entries • Balance = Income − Expense − Saving"
                } else {
                    "${state.financeEntries.size} عملية • الصافي = الدخل − المصروفات − الحصالة"
                }.toWesternDigitsText(),
                badge = directionBadge,
                buttonLabel = if (english) "Export Excel" else "تصدير Excel",
                tag = "export_finance_xlsx_button",
                onClick = onExportFinance
            )
        }

        item {
            val warnings = state.parity?.crossCurrencyProfitWarnings ?: 0
            ExportActionCard(
                title = if (english) "Inventory & Profit (.xlsx)" else "المخزون والأرباح (.xlsx)",
                subtitle = if (english) {
                    "${state.products.size} products • $warnings currency mismatch flags"
                } else {
                    "${state.products.size} أصناف • $warnings تنبيه اختلاف عملة"
                }.toWesternDigitsText(),
                badge = directionBadge,
                buttonLabel = if (english) "Export Excel" else "تصدير Excel",
                tag = "export_inventory_xlsx_button",
                onClick = onExportInventory
            )
        }

        item {
            Surface(
                shape = RoundedCornerShape(14.dp),
                color = colors.blueBg,
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier.padding(12.dp),
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = CoreLedgerIcons.VerifiedUser,
                        contentDescription = null,
                        tint = colors.navy,
                        modifier = Modifier.size(20.dp)
                    )
                    Text(
                        text = if (english) {
                            "Files are shared via FileProvider with zero storage permissions. Legacy WebView/JS and noryx.full.v3 backup remain untouched."
                        } else {
                            "تتم مشاركة الملفات عبر FileProvider بدون أذونات تخزين، مع بقاء الواجهة القديمة والنسخ الاحتياطي noryx.full.v3 دون تغيير."
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = colors.navy
                    )
                }
            }
        }
    }
}

@Composable
private fun ParityStatusCard(
    parity: Phase3ParitySummary,
    customerCount: Int,
    english: Boolean
) {
    val colors = NoryxThemeTokens.colors
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(18.dp))
            .background(Brush.linearGradient(listOf(colors.heroStart, colors.heroEnd)))
            .padding(16.dp)
            .testTag("phase3_parity_card"),
        verticalArrangement = Arrangement.spacedBy(10.dp)
    ) {
        Text(
            text = if (english) "Phase 3 Coexistence Parity" else "ملخص التطابق للمرحلة الثالثة",
            style = MaterialTheme.typography.titleMedium,
            color = Color.White,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = "Debts.db v${parity.dbVersion} • " +
                (if (english) "Customers: $customerCount" else "العملاء: $customerCount") +
                " • " +
                (if (english) "Finance: ${parity.financeCount}" else "المالية: ${parity.financeCount}"),
            style = MaterialTheme.typography.bodySmall,
            color = Color.White.copy(alpha = 0.85f)
        )
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            ParityStatBox(
                label = if (english) "Currency Alerts" else "اختلاف عملة",
                value = parity.crossCurrencyProfitWarnings.toString().toWesternDigitsText(),
                highlight = parity.crossCurrencyProfitWarnings > 0,
                modifier = Modifier.weight(1f)
            )
            ParityStatBox(
                label = if (english) "Missing Sup." else "مورد مفقود",
                value = parity.missingSupplierPurchases.toString().toWesternDigitsText(),
                highlight = parity.missingSupplierPurchases > 0,
                modifier = Modifier.weight(1f)
            )
            ParityStatBox(
                label = if (english) "Mirrored Vch." else "سندات معكوسة",
                value = parity.mirroredVoucherExpenses.toString().toWesternDigitsText(),
                highlight = false,
                modifier = Modifier.weight(1f)
            )
        }
    }
}

@Composable
private fun ParityStatBox(
    label: String,
    value: String,
    highlight: Boolean,
    modifier: Modifier = Modifier
) {
    val colors = NoryxThemeTokens.colors
    Surface(
        shape = RoundedCornerShape(12.dp),
        color = if (highlight) colors.warning.copy(alpha = 0.25f) else Color.White.copy(alpha = 0.14f),
        modifier = modifier
    ) {
        Column(modifier = Modifier.padding(10.dp)) {
            Text(
                text = value,
                style = MaterialTheme.typography.titleMedium,
                fontWeight = FontWeight.ExtraBold,
                color = if (highlight) colors.mint else Color.White
            )
            Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = Color.White.copy(alpha = 0.8f)
            )
        }
    }
}

@Composable
private fun ExportActionCard(
    title: String,
    subtitle: String,
    badge: String,
    buttonLabel: String,
    tag: String,
    onClick: () -> Unit
) {
    val colors = NoryxThemeTokens.colors
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = colors.card,
        border = BorderStroke(1.dp, colors.border),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = title,
                    style = MaterialTheme.typography.titleSmall,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.weight(1f)
                )
                Surface(
                    shape = RoundedCornerShape(999.dp),
                    color = colors.positiveBg
                ) {
                    Text(
                        text = badge,
                        style = MaterialTheme.typography.labelSmall,
                        color = colors.positiveText,
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                    )
                }
            }
            Text(
                text = subtitle,
                style = MaterialTheme.typography.bodySmall,
                color = colors.muted
            )
            Button(
                onClick = onClick,
                colors = ButtonDefaults.buttonColors(
                    containerColor = colors.navy,
                    contentColor = Color.White
                ),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp)
                    .testTag(tag)
            ) {
                Icon(
                    imageVector = CoreLedgerIcons.Download,
                    contentDescription = buttonLabel,
                    modifier = Modifier.size(18.dp)
                )
                Spacer(Modifier.width(8.dp))
                Text(buttonLabel)
            }
        }
    }
}
