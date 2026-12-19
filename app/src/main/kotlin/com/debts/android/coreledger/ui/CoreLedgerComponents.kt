package com.debts.android.coreledger.ui

import androidx.compose.animation.animateColorAsState
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.debts.android.NativeTransaction
import com.debts.android.coreledger.data.CurrencyBalanceEntry
import com.debts.android.coreledger.data.CustomerAccountStatus
import com.debts.android.formatNativeCurrencyAmount
import com.debts.android.nativeCurrencySymbol
import com.debts.android.toWesternDigitsText
import com.debts.android.ui.theme.NoryxNumberFontFamily
import com.debts.android.ui.theme.NoryxThemeTokens
import kotlin.math.abs

@Composable
fun NoryxWesternMoneyText(
    amount: Double,
    currencyCode: String,
    english: Boolean,
    modifier: Modifier = Modifier,
    color: Color = MaterialTheme.colorScheme.onSurface,
    fontSizeSp: Float = 15f,
    fontWeight: FontWeight = FontWeight.Bold
) {
    val cleanAmount = if (abs(amount) <= 0.0001) 0.0 else amount
    val formatted = formatNativeCurrencyAmount(cleanAmount, currencyCode, english).toWesternDigitsText()
    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
        Text(
            text = formatted,
            color = color,
            fontFamily = NoryxNumberFontFamily,
            fontWeight = fontWeight,
            fontSize = fontSizeSp.sp,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            modifier = modifier
        )
    }
}

@Composable
fun NoryxHeroCurrencyCarousel(
    slides: List<CurrencyBalanceEntry>,
    totalCustomers: Int,
    debtorCustomers: Int,
    english: Boolean,
    onBadgeClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val colors = NoryxThemeTokens.colors
    val mintGlow = colors.mint.copy(alpha = 0.22f)
    val subtleOrb = colors.mint.copy(alpha = 0.08f)

    Box(
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(22.dp))
            .background(
                Brush.linearGradient(
                    colors = listOf(colors.heroStart, colors.heroEnd)
                )
            )
            .drawBehind {
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(mintGlow, Color.Transparent),
                        center = Offset(size.width * 0.92f, size.height * 0.12f),
                        radius = size.maxDimension * 0.55f
                    ),
                    radius = size.maxDimension * 0.55f,
                    center = Offset(size.width * 0.92f, size.height * 0.12f)
                )
                drawCircle(
                    color = subtleOrb,
                    radius = 90.dp.toPx(),
                    center = Offset(size.width * 0.08f, size.height * 0.98f)
                )
            }
            .padding(horizontal = 20.dp, vertical = 20.dp)
            .testTag("hero_currency_carousel")
    ) {
        Column(modifier = Modifier.fillMaxWidth()) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = if (english) "Total Outstanding Debts" else "إجمالي الديون المستحقة",
                    style = MaterialTheme.typography.bodyMedium,
                    color = Color.White.copy(alpha = 0.8f)
                )
                if (slides.size > 1) {
                    Text(
                        text = "${slides.size}".toWesternDigitsText() + if (english) " currencies" else " عملات",
                        style = MaterialTheme.typography.labelSmall,
                        color = colors.mint,
                        modifier = Modifier
                            .clip(RoundedCornerShape(999.dp))
                            .background(Color.White.copy(alpha = 0.12f))
                            .padding(horizontal = 10.dp, vertical = 4.dp)
                    )
                }
            }

            Spacer(modifier = Modifier.height(10.dp))

            if (slides.isEmpty()) {
                Text(
                    text = if (english) "No outstanding debts" else "لا توجد ديون مستحقة",
                    style = MaterialTheme.typography.headlineMedium,
                    color = Color.White
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = if (english) "All customer balances are settled" else "جميع حسابات العملاء مسددة",
                    style = MaterialTheme.typography.bodySmall,
                    color = Color.White.copy(alpha = 0.7f)
                )
            } else {
                val pagerState = rememberPagerState(pageCount = { slides.size })
                HorizontalPager(
                    state = pagerState,
                    modifier = Modifier.fillMaxWidth()
                ) { page ->
                    val entry = slides[page]
                    Column(modifier = Modifier.fillMaxWidth()) {
                        NoryxWesternMoneyText(
                            amount = entry.amount,
                            currencyCode = entry.code,
                            english = english,
                            color = Color.White,
                            fontSizeSp = 30f,
                            fontWeight = FontWeight.Bold
                        )
                        Spacer(modifier = Modifier.height(2.dp))
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Text(
                                text = entry.code,
                                style = MaterialTheme.typography.labelMedium,
                                color = colors.mint
                            )
                            Text(
                                text = "• ${nativeCurrencySymbol(entry.code, english)}",
                                style = MaterialTheme.typography.bodySmall,
                                color = Color.White.copy(alpha = 0.72f)
                            )
                        }
                    }
                }

                if (slides.size > 1) {
                    Spacer(modifier = Modifier.height(12.dp))
                    Row(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        repeat(slides.size) { index ->
                            val active = pagerState.currentPage == index
                            val dotColor by animateColorAsState(
                                if (active) colors.mint else Color.White.copy(alpha = 0.35f),
                                label = "carousel_dot"
                            )
                            Box(
                                modifier = Modifier
                                    .height(6.dp)
                                    .width(if (active) 20.dp else 6.dp)
                                    .clip(RoundedCornerShape(999.dp))
                                    .background(dotColor)
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(16.dp))

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Surface(
                    shape = RoundedCornerShape(999.dp),
                    color = colors.mint,
                    modifier = Modifier
                        .clickable(onClick = onBadgeClick)
                        .testTag("hero_debtors_pill")
                ) {
                    Text(
                        text = (if (english) "Debtors: " else "مدينون: ") + debtorCustomers.toString().toWesternDigitsText(),
                        style = MaterialTheme.typography.labelMedium,
                        color = colors.activeNavContent,
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp)
                    )
                }
                Surface(
                    shape = RoundedCornerShape(999.dp),
                    color = Color.White.copy(alpha = 0.14f)
                ) {
                    Text(
                        text = (if (english) "Customers: " else "العملاء: ") + totalCustomers.toString().toWesternDigitsText(),
                        style = MaterialTheme.typography.labelMedium,
                        color = Color.White,
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 7.dp)
                    )
                }
            }
        }
    }
}

@Composable
fun NoryxStatusBadge(
    status: CustomerAccountStatus,
    english: Boolean,
    modifier: Modifier = Modifier
) {
    val colors = NoryxThemeTokens.colors
    val (label, bg, fg) = when (status) {
        CustomerAccountStatus.LATE -> Triple(
            if (english) "Overdue" else "متأخر",
            colors.dangerBg,
            colors.danger
        )
        CustomerAccountStatus.PARTIAL -> Triple(
            if (english) "Partial" else "سداد جزئي",
            colors.positiveBg,
            colors.positiveText
        )
        CustomerAccountStatus.DEBTOR -> Triple(
            if (english) "Debtor" else "مدين",
            colors.warningBg,
            colors.warning
        )
        CustomerAccountStatus.CREDIT -> Triple(
            if (english) "Credit" else "له رصيد",
            colors.blueBg,
            MaterialTheme.colorScheme.onPrimaryContainer
        )
        CustomerAccountStatus.SETTLED -> Triple(
            if (english) "Settled" else "تم السداد",
            colors.positiveBg,
            colors.positiveText
        )
        CustomerAccountStatus.NONE -> Triple(
            if (english) "No ops" else "لا توجد عمليات",
            colors.blueBg,
            colors.muted
        )
    }

    Surface(
        shape = RoundedCornerShape(999.dp),
        color = bg,
        modifier = modifier
    ) {
        Text(
            text = label,
            color = fg,
            style = MaterialTheme.typography.labelSmall,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
        )
    }
}

@Composable
fun NoryxAvatar(
    name: String,
    seedId: Int,
    modifier: Modifier = Modifier
) {
    val colors = NoryxThemeTokens.colors
    val palettes = listOf(
        colors.blueBg to colors.navy,
        colors.positiveBg to colors.positiveText,
        colors.warningBg to colors.warning,
        colors.dangerBg to colors.danger
    )
    val pair = palettes[abs(seedId) % palettes.size]
    val initial = name.trim().firstOrNull()?.uppercaseChar()?.toString() ?: "؟"
    Box(
        contentAlignment = Alignment.Center,
        modifier = modifier
            .size(44.dp)
            .clip(CircleShape)
            .background(pair.first)
    ) {
        Text(
            text = initial,
            color = if (colors.isDark && pair.second == colors.navy) Color.White else pair.second,
            style = MaterialTheme.typography.titleMedium,
            fontWeight = FontWeight.ExtraBold
        )
    }
}

@Composable
fun NoryxTransactionRowCard(
    tx: NativeTransaction,
    english: Boolean,
    showCustomerName: Boolean,
    formattedDate: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val colors = NoryxThemeTokens.colors
    val isDebt = tx.type == "debt"
    val net = if (isDebt) (tx.amount - tx.discount) else tx.amount
    val accentColor = if (isDebt) colors.danger else colors.positiveText
    val accentBg = if (isDebt) colors.dangerBg else colors.positiveBg

    Surface(
        shape = RoundedCornerShape(16.dp),
        color = colors.card,
        border = BorderStroke(1.dp, colors.border),
        modifier = modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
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
                    .background(accentBg)
            ) {
                Icon(
                    imageVector = if (isDebt) CoreLedgerIcons.ArrowUpward else CoreLedgerIcons.ArrowDownward,
                    contentDescription = if (isDebt) (if (english) "Debt" else "دين") else (if (english) "Payment" else "دفعة"),
                    tint = accentColor,
                    modifier = Modifier.size(20.dp)
                )
            }

            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = if (showCustomerName && tx.customerName.isNotBlank()) {
                        tx.customerName
                    } else {
                        tx.reason.ifBlank {
                            if (isDebt) (if (english) "New Debt" else "دين جديد") else (if (english) "Payment" else "سداد / دفعة")
                        }
                    },
                    style = MaterialTheme.typography.titleSmall,
                    color = MaterialTheme.colorScheme.onSurface,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
                Spacer(modifier = Modifier.height(2.dp))
                val subtitle = buildString {
                    if (showCustomerName && tx.reason.isNotBlank()) {
                        append(tx.reason)
                        append(" • ")
                    }
                    append(formattedDate.toWesternDigitsText())
                    if (tx.time.isNotBlank()) {
                        append(" ")
                        append(tx.time.take(5).toWesternDigitsText())
                    }
                }
                Text(
                    text = subtitle,
                    style = MaterialTheme.typography.bodySmall,
                    color = colors.muted,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }

            Column(horizontalAlignment = Alignment.End) {
                NoryxWesternMoneyText(
                    amount = net,
                    currencyCode = tx.currencyCode,
                    english = english,
                    color = accentColor,
                    fontSizeSp = 14f,
                    fontWeight = FontWeight.Bold
                )
                if (isDebt && tx.discount > 0.0001) {
                    Text(
                        text = (if (english) "Disc: " else "خصم: ") + tx.discount.toString().toWesternDigitsText(),
                        style = MaterialTheme.typography.labelSmall,
                        color = colors.muted
                    )
                }
            }
        }
    }
}

@Composable
fun NoryxEmptyState(
    title: String,
    subtitle: String,
    modifier: Modifier = Modifier
) {
    val colors = NoryxThemeTokens.colors
    Column(
        modifier = modifier
            .fillMaxWidth()
            .padding(vertical = 36.dp, horizontal = 24.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .size(56.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(colors.blueBg)
        ) {
            Icon(
                imageVector = CoreLedgerIcons.ReceiptLong,
                contentDescription = null,
                tint = if (colors.isDark) colors.mint else colors.navy,
                modifier = Modifier.size(28.dp)
            )
        }
        Spacer(modifier = Modifier.height(12.dp))
        Text(
            text = title,
            style = MaterialTheme.typography.titleMedium,
            color = MaterialTheme.colorScheme.onSurface
        )
        Spacer(modifier = Modifier.height(4.dp))
        Text(
            text = subtitle,
            style = MaterialTheme.typography.bodySmall,
            color = colors.muted
        )
    }
}

@Composable
fun NoryxCoexistenceBanner(
    dbVersion: Int,
    pendingOutboxCount: Int,
    balancedMatches: Boolean,
    english: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    val colors = NoryxThemeTokens.colors
    val tint = if (balancedMatches) colors.positiveText else colors.warning
    val bg = if (balancedMatches) colors.positiveBg else colors.warningBg

    Surface(
        shape = RoundedCornerShape(14.dp),
        color = bg,
        border = BorderStroke(1.dp, tint.copy(alpha = 0.25f)),
        modifier = modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .testTag("parity_banner")
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Icon(
                imageVector = CoreLedgerIcons.VerifiedUser,
                contentDescription = null,
                tint = tint,
                modifier = Modifier.size(18.dp)
            )
            Text(
                text = if (english) {
                    "Preview Mode • Debts.db v$dbVersion • Outbox: $pendingOutboxCount"
                } else {
                    "وضع التحقق • Debts.db v$dbVersion • قائمة المزامنة: $pendingOutboxCount"
                }.toWesternDigitsText(),
                style = MaterialTheme.typography.labelSmall,
                color = tint,
                modifier = Modifier.weight(1f)
            )
            Text(
                text = if (english) "Details" else "التفاصيل",
                style = MaterialTheme.typography.labelSmall,
                color = tint,
                fontWeight = FontWeight.ExtraBold
            )
        }
    }
}
