package com.debts.android.phase4

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.debts.android.coreledger.data.ComposeMigrationFlags
import com.debts.android.coreledger.ui.CoreLedgerIcons
import com.debts.android.toWesternDigitsText
import com.debts.android.ui.theme.NoryxThemeTokens

@Composable
fun Phase4RolloutDialog(
    uiState: Phase4RolloutUiState,
    english: Boolean,
    onRunQa: () -> Unit,
    onToggleModule: (ComposeMigrationFlags.RolloutModule, Boolean) -> Unit,
    onRollbackAll: () -> Unit,
    onSwitchToLegacy: () -> Unit,
    onDismiss: () -> Unit
) {
    val colors = NoryxThemeTokens.colors
    val rollout = uiState.rollout

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                text = if (english) "Parity QA & Rollout Gates" else "فحص التطابق وبوابات الإطلاق",
                style = MaterialTheme.typography.titleLarge,
                fontWeight = FontWeight.Bold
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
                    shape = RoundedCornerShape(12.dp),
                    color = colors.blueBg,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = if (english) {
                            "All flags default to OFF. Legacy WebView/JS, Debts.db v23, and noryx.full.v3 backup remain untouched until QA sign-off and cutover approval."
                        } else {
                            "جميع الأعلام مغلقة افتراضياً. تبقى واجهة WebView القديمة وقاعدة Debts.db v23 والنسخ الاحتياطي noryx.full.v3 كما هي حتى اعتماد الإطلاق."
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = colors.navy,
                        modifier = Modifier.padding(10.dp)
                    )
                }

                Button(
                    onClick = onRunQa,
                    enabled = !uiState.isRunningQa,
                    colors = ButtonDefaults.buttonColors(
                        containerColor = colors.navy,
                        contentColor = Color.White
                    ),
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(48.dp)
                        .testTag("phase4_run_qa_button")
                ) {
                    if (uiState.isRunningQa) {
                        CircularProgressIndicator(
                            color = Color.White,
                            strokeWidth = 2.dp,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(Modifier.width(8.dp))
                    } else {
                        Icon(
                            imageVector = CoreLedgerIcons.VerifiedUser,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(Modifier.width(8.dp))
                    }
                    Text(
                        if (uiState.isRunningQa) {
                            if (english) "Running Parity QA..." else "جارٍ فحص التطابق..."
                        } else {
                            if (english) "Run Parity QA Suite" else "تشغيل فحص التطابق الشامل"
                        }
                    )
                }

                uiState.qaReport?.let { report ->
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(
                            text = if (english) {
                                "Result: ${report.passCount} pass • ${report.warnCount} warn • ${report.failCount} fail"
                            } else {
                                "النتيجة: ${report.passCount} ناجح • ${report.warnCount} تنبيه • ${report.failCount} فشل"
                            }.toWesternDigitsText(),
                            style = MaterialTheme.typography.labelMedium,
                            color = if (report.allCriticalPassed) colors.positiveText else colors.danger,
                            fontWeight = FontWeight.Bold
                        )
                        report.checks.forEach { check ->
                            QaCheckRow(check = check, english = english)
                        }
                    }
                } ?: if (rollout.qaSummary.isNotBlank()) {
                    Text(
                        text = (if (english) "Last QA: " else "آخر فحص: ") + rollout.qaSummary.toWesternDigitsText(),
                        style = MaterialTheme.typography.labelSmall,
                        color = colors.muted
                    )
                } else Unit

                HorizontalDivider(color = colors.border)

                Text(
                    text = if (english) "Phased Module Flags (Default OFF)" else "أعلام الإطلاق المرحلي (مغلقة افتراضياً)",
                    style = MaterialTheme.typography.labelLarge,
                    fontWeight = FontWeight.Bold
                )

                RolloutSwitchRow(
                    title = if (english) "Core Ledger (Phase 2)" else "دفتر الديون الأساسي (المرحلة 2)",
                    checked = rollout.coreLedgerEnabled,
                    tag = "flag_switch_core_ledger",
                    onCheckedChange = { onToggleModule(ComposeMigrationFlags.RolloutModule.CORE_LEDGER, it) }
                )
                RolloutSwitchRow(
                    title = if (english) "Finance & Saving (Phase 3)" else "المالية والحصالة (المرحلة 3)",
                    checked = rollout.financeEnabled,
                    tag = "flag_switch_finance",
                    onCheckedChange = { onToggleModule(ComposeMigrationFlags.RolloutModule.FINANCE, it) }
                )
                RolloutSwitchRow(
                    title = if (english) "Trade & Inventory (Phase 3)" else "التجارة والمخزون (المرحلة 3)",
                    checked = rollout.tradeEnabled,
                    tag = "flag_switch_trade",
                    onCheckedChange = { onToggleModule(ComposeMigrationFlags.RolloutModule.TRADE, it) }
                )
                RolloutSwitchRow(
                    title = if (english) "RTL Excel Exports (Phase 3)" else "تصدير Excel العربي (المرحلة 3)",
                    checked = rollout.exportsEnabled,
                    tag = "flag_switch_exports",
                    onCheckedChange = { onToggleModule(ComposeMigrationFlags.RolloutModule.EXPORTS, it) }
                )

                if (rollout.lastRollbackMs > 0L) {
                    Text(
                        text = if (english) {
                            "Last rollback: ${rollout.lastRollbackReason}"
                        } else {
                            "آخر تراجع آمن: ${rollout.lastRollbackReason}"
                        },
                        style = MaterialTheme.typography.labelSmall,
                        color = colors.warning
                    )
                }

                Spacer(Modifier.height(2.dp))

                OutlinedButton(
                    onClick = onRollbackAll,
                    colors = ButtonDefaults.outlinedButtonColors(contentColor = colors.danger),
                    border = BorderStroke(1.dp, colors.danger.copy(alpha = 0.5f)),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(48.dp)
                        .testTag("phase4_rollback_all_button")
                ) {
                    Text(if (english) "Rollback All Flags to Legacy" else "تراجع فوري وإغلاق جميع الأعلام")
                }

                OutlinedButton(
                    onClick = onSwitchToLegacy,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(48.dp)
                        .testTag("parity_switch_legacy_button")
                ) {
                    Text(if (english) "Open Legacy WebView App" else "العودة لتطبيق WebView الحالي")
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss, modifier = Modifier.testTag("phase4_dialog_done_button")) {
                Text(if (english) "Done" else "تم")
            }
        }
    )
}

@Composable
private fun RolloutSwitchRow(
    title: String,
    checked: Boolean,
    tag: String,
    onCheckedChange: (Boolean) -> Unit
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(
            text = title,
            style = MaterialTheme.typography.bodySmall,
            modifier = Modifier.weight(1f)
        )
        Switch(
            checked = checked,
            onCheckedChange = onCheckedChange,
            modifier = Modifier.testTag(tag)
        )
    }
}

@Composable
private fun QaCheckRow(
    check: Phase4ParityQaRunner.QaCheckItem,
    english: Boolean
) {
    val colors = NoryxThemeTokens.colors
    val (bg, fg, label) = when (check.status) {
        Phase4ParityQaRunner.CheckStatus.PASS -> Triple(
            colors.positiveBg,
            colors.positiveText,
            if (english) "PASS" else "ناجح"
        )
        Phase4ParityQaRunner.CheckStatus.WARN -> Triple(
            colors.warningBg,
            colors.warning,
            if (english) "WARN" else "تنبيه"
        )
        Phase4ParityQaRunner.CheckStatus.FAIL -> Triple(
            colors.dangerBg,
            colors.danger,
            if (english) "FAIL" else "فشل"
        )
    }
    Surface(
        shape = RoundedCornerShape(10.dp),
        color = bg,
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = if (english) check.titleEn else check.titleAr,
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.Bold,
                    color = fg,
                    modifier = Modifier.weight(1f)
                )
                Text(
                    text = label,
                    style = MaterialTheme.typography.labelSmall,
                    fontWeight = FontWeight.ExtraBold,
                    color = fg
                )
            }
            Text(
                text = (if (english) check.detailEn else check.detailAr).toWesternDigitsText(),
                style = MaterialTheme.typography.bodySmall,
                color = fg
            )
        }
    }
}
