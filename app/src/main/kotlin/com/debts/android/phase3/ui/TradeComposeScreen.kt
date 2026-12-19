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
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.debts.android.coreledger.ui.CoreLedgerIcons
import com.debts.android.coreledger.ui.NoryxEmptyState
import com.debts.android.coreledger.ui.NoryxWesternMoneyText
import com.debts.android.domain.InventoryProfitMath
import com.debts.android.phase3.data.Phase3UiState
import com.debts.android.phase3.data.TradeProductItem
import com.debts.android.phase3.data.TradePurchaseItem
import com.debts.android.phase3.data.TradeSupplierItem
import com.debts.android.phase3.data.TradeTab
import com.debts.android.phase3.data.TradeVoucherItem
import com.debts.android.toWesternDigitsText
import com.debts.android.ui.theme.NoryxThemeTokens

@Composable
fun TradeComposeScreen(
    state: Phase3UiState,
    english: Boolean,
    onTabChange: (TradeTab) -> Unit,
    onAddClick: () -> Unit,
    onProductClick: (TradeProductItem) -> Unit,
    onPurchaseClick: (TradePurchaseItem) -> Unit,
    onSupplierClick: (TradeSupplierItem) -> Unit,
    onVoucherClick: (TradeVoucherItem) -> Unit,
    modifier: Modifier = Modifier
) {
    val colors = NoryxThemeTokens.colors

    Box(modifier = modifier.fillMaxSize()) {
        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 92.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            item {
                Column {
                    Text(
                        text = if (english) "Trade & Inventory" else "التجارة والمخزون",
                        style = MaterialTheme.typography.headlineSmall,
                        fontWeight = FontWeight.ExtraBold,
                        color = MaterialTheme.colorScheme.onBackground
                    )
                    Text(
                        text = if (english) {
                            "${state.products.size} products • ${state.purchases.size} purchases • ${state.suppliers.size} suppliers • ${state.vouchers.size} vouchers"
                        } else {
                            "${state.products.size} أصناف • ${state.purchases.size} مشتريات • ${state.suppliers.size} موردين • ${state.vouchers.size} سندات"
                        }.toWesternDigitsText(),
                        style = MaterialTheme.typography.labelSmall,
                        color = colors.muted
                    )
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
                        TradeTab.PRODUCTS to if (english) "Products" else "الأصناف",
                        TradeTab.PURCHASES to if (english) "Purchases" else "المشتريات",
                        TradeTab.SUPPLIERS to if (english) "Suppliers" else "الموردون",
                        TradeTab.VOUCHERS to if (english) "Vouchers" else "السندات"
                    ).forEach { (tab, label) ->
                        FilterChip(
                            selected = state.tradeTab == tab,
                            onClick = { onTabChange(tab) },
                            label = { Text(label) },
                            modifier = Modifier.testTag("trade_tab_${tab.key}")
                        )
                    }
                }
            }

            when (state.tradeTab) {
                TradeTab.PRODUCTS -> {
                    if (state.products.isEmpty()) {
                        item {
                            NoryxEmptyState(
                                title = if (english) "No products yet" else "لا توجد أصناف بعد",
                                subtitle = if (english) "Tap + to add your first product." else "اضغط + لإضافة أول صنف."
                            )
                        }
                    } else {
                        items(state.products, key = { it.recordId }) { product ->
                            ProductCard(product, english) { onProductClick(product) }
                        }
                    }
                }

                TradeTab.PURCHASES -> {
                    if (state.purchases.isEmpty()) {
                        item {
                            NoryxEmptyState(
                                title = if (english) "No purchases yet" else "لا توجد مشتريات بعد",
                                subtitle = if (english) "Tap + to record a purchase." else "اضغط + لتسجيل فاتورة شراء."
                            )
                        }
                    } else {
                        items(state.purchases, key = { it.recordId }) { purchase ->
                            PurchaseCard(purchase, english) { onPurchaseClick(purchase) }
                        }
                    }
                }

                TradeTab.SUPPLIERS -> {
                    if (state.suppliers.isEmpty()) {
                        item {
                            NoryxEmptyState(
                                title = if (english) "No suppliers yet" else "لا يوجد موردون بعد",
                                subtitle = if (english) "Tap + to add a supplier." else "اضغط + لإضافة مورد."
                            )
                        }
                    } else {
                        items(state.suppliers, key = { it.recordId }) { supplier ->
                            SupplierCard(supplier, english) { onSupplierClick(supplier) }
                        }
                    }
                }

                TradeTab.VOUCHERS -> {
                    item {
                        Surface(
                            shape = RoundedCornerShape(12.dp),
                            color = colors.blueBg,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(
                                text = if (english) {
                                    "Payment vouchers sync automatically to Finance via native mirroring (Locked M0 #2)."
                                } else {
                                    "سندات الصرف تنعكس تلقائياً في المالية عبر الربط الأصلي (دون استدعاءات JS ميتة)."
                                },
                                style = MaterialTheme.typography.bodySmall,
                                color = colors.navy,
                                modifier = Modifier.padding(10.dp)
                            )
                        }
                    }
                    if (state.vouchers.isEmpty()) {
                        item {
                            NoryxEmptyState(
                                title = if (english) "No vouchers yet" else "لا توجد سندات بعد",
                                subtitle = if (english) "Tap + to add a payment or receipt voucher." else "اضغط + لإضافة سند صرف أو قبض."
                            )
                        }
                    } else {
                        items(state.vouchers, key = { it.recordId }) { voucher ->
                            VoucherCard(voucher, english) { onVoucherClick(voucher) }
                        }
                    }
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
                .testTag("trade_add_fab")
        ) {
            Icon(
                imageVector = Icons.Rounded.Add,
                contentDescription = if (english) "Add trade item" else "إضافة سجل تجاري"
            )
        }
    }
}

@Composable
private fun ProductCard(
    product: TradeProductItem,
    english: Boolean,
    onClick: () -> Unit
) {
    val colors = NoryxThemeTokens.colors
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = colors.card,
        border = BorderStroke(1.dp, colors.border),
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .testTag("trade_product_${product.recordId}")
    ) {
        Column(
            modifier = Modifier.padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .size(38.dp)
                            .clip(RoundedCornerShape(10.dp))
                            .background(colors.blueBg)
                    ) {
                        Icon(
                            imageVector = CoreLedgerIcons.Inventory,
                            contentDescription = product.name,
                            tint = colors.navy,
                            modifier = Modifier.size(20.dp)
                        )
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = product.name,
                            style = MaterialTheme.typography.titleSmall,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            text = if (english) {
                                "Stock: ${product.stockBalance} ${product.unit}"
                            } else {
                                "الرصيد: ${product.stockBalance} ${product.unit}"
                            }.toWesternDigitsText(),
                            style = MaterialTheme.typography.bodySmall,
                            color = colors.muted
                        )
                    }
                }
                NoryxWesternMoneyText(
                    amount = product.sellPrice,
                    currencyCode = product.sellCurrencyCode,
                    english = english,
                    color = MaterialTheme.colorScheme.onSurface,
                    fontSizeSp = 14f
                )
            }

            // Locked M0 Decision #5: explicit expectedProfit validation badge.
            when (val profit = product.profitResult) {
                is InventoryProfitMath.ExpectedProfitResult.Value -> {
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = colors.positiveBg,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = if (english) "Expected Profit" else "الربح المتوقع",
                                style = MaterialTheme.typography.labelSmall,
                                color = colors.positiveText
                            )
                            NoryxWesternMoneyText(
                                amount = profit.amount,
                                currencyCode = profit.currencyCode,
                                english = english,
                                color = colors.positiveText,
                                fontSizeSp = 13f
                            )
                        }
                    }
                }

                is InventoryProfitMath.ExpectedProfitResult.CurrencyMismatch -> {
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = colors.dangerBg,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = CoreLedgerIcons.Warning,
                                contentDescription = if (english) "Currency mismatch" else "اختلاف عملة",
                                tint = colors.danger,
                                modifier = Modifier.size(16.dp)
                            )
                            Text(
                                text = if (english) {
                                    "Profit paused: currency mismatch (${profit.sellCurrency} vs ${profit.costCurrency})"
                                } else {
                                    "تنبيه اختلاف عملة: البيع (${profit.sellCurrency}) مقابل التكلفة (${profit.costCurrency})"
                                },
                                style = MaterialTheme.typography.labelSmall,
                                color = colors.danger
                            )
                        }
                    }
                }

                InventoryProfitMath.ExpectedProfitResult.IncompleteCost -> {
                    Surface(
                        shape = RoundedCornerShape(10.dp),
                        color = colors.warningBg,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(
                            text = if (english) {
                                "Incomplete cost data — expected profit withheld"
                            } else {
                                "تكلفة غير مكتملة — لم يُحسب الربح المتوقع"
                            },
                            style = MaterialTheme.typography.labelSmall,
                            color = colors.warning,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp)
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun PurchaseCard(
    purchase: TradePurchaseItem,
    english: Boolean,
    onClick: () -> Unit
) {
    val colors = NoryxThemeTokens.colors
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = colors.card,
        border = BorderStroke(1.dp, if (purchase.supplierMissing) colors.warning else colors.border),
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .testTag("trade_purchase_${purchase.recordId}")
    ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = purchase.productName,
                        style = MaterialTheme.typography.titleSmall,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                    Text(
                        text = "${purchase.supplierName} • ${purchase.qty} × ${purchase.unitCost}".toWesternDigitsText(),
                        style = MaterialTheme.typography.bodySmall,
                        color = colors.muted
                    )
                }
                NoryxWesternMoneyText(
                    amount = purchase.total,
                    currencyCode = purchase.currencyCode,
                    english = english,
                    color = MaterialTheme.colorScheme.onSurface,
                    fontSizeSp = 14f
                )
            }
            if (purchase.supplierMissing) {
                Surface(
                    shape = RoundedCornerShape(8.dp),
                    color = colors.warningBg
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp),
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = CoreLedgerIcons.Warning,
                            contentDescription = null,
                            tint = colors.warning,
                            modifier = Modifier.size(14.dp)
                        )
                        Text(
                            text = if (english) "Missing supplier — safe edit available" else "مورد مفقود — التعديل الآمن متاح",
                            style = MaterialTheme.typography.labelSmall,
                            color = colors.warning
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun SupplierCard(
    supplier: TradeSupplierItem,
    english: Boolean,
    onClick: () -> Unit
) {
    val colors = NoryxThemeTokens.colors
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = colors.card,
        border = BorderStroke(1.dp, colors.border),
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .testTag("trade_supplier_${supplier.recordId}")
    ) {
        Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(supplier.name, style = MaterialTheme.typography.titleSmall)
            if (supplier.phone.isNotBlank()) {
                Text(
                    text = supplier.phone.toWesternDigitsText(),
                    style = MaterialTheme.typography.bodySmall,
                    color = colors.muted
                )
            }
            if (supplier.notes.isNotBlank()) {
                Text(
                    text = supplier.notes,
                    style = MaterialTheme.typography.labelSmall,
                    color = colors.muted,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
            } else if (supplier.phone.isBlank()) {
                Text(
                    text = if (english) "Tap to edit" else "اضغط للتعديل",
                    style = MaterialTheme.typography.labelSmall,
                    color = colors.muted
                )
            }
        }
    }
}

@Composable
private fun VoucherCard(
    voucher: TradeVoucherItem,
    english: Boolean,
    onClick: () -> Unit
) {
    val colors = NoryxThemeTokens.colors
    val isPayment = voucher.voucherType == "payment"
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = colors.card,
        border = BorderStroke(1.dp, colors.border),
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick)
            .testTag("trade_voucher_${voucher.recordId}")
    ) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(14.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = voucher.supplierName,
                    style = MaterialTheme.typography.titleSmall
                )
                Text(
                    text = buildString {
                        append(if (isPayment) (if (english) "Payment" else "سند صرف") else (if (english) "Receipt" else "سند قبض"))
                        if (voucher.date.isNotBlank()) append(" • ${voucher.date.toWesternDigitsText()}")
                        if (voucher.description.isNotBlank()) append(" • ${voucher.description}")
                    },
                    style = MaterialTheme.typography.bodySmall,
                    color = colors.muted,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )
            }
            NoryxWesternMoneyText(
                amount = voucher.amount,
                currencyCode = voucher.currencyCode,
                english = english,
                color = if (isPayment) colors.danger else colors.positiveText,
                fontSizeSp = 14f
            )
        }
    }
}
