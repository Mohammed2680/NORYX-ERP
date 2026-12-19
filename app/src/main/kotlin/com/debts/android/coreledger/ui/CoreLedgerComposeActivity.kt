package com.debts.android.coreledger.ui

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.animation.Crossfade
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.style.TextOverflow
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.debts.android.AndroidBridge
import com.debts.android.MainActivity
import com.debts.android.NativeCustomer
import com.debts.android.NativeExportAdapter
import com.debts.android.NativeTransaction
import com.debts.android.coreledger.data.CoreLedgerCalculations
import com.debts.android.coreledger.data.CoreLedgerRoute
import com.debts.android.coreledger.data.CoreLedgerViewModel
import com.debts.android.export.NoryxXlsxWriter
import com.debts.android.formatNativeCurrencyAmount
import com.debts.android.formatSystemDateText
import com.debts.android.phase3.data.FinanceEntryItem
import com.debts.android.phase3.data.Phase3ViewModel
import com.debts.android.phase3.data.TradeProductItem
import com.debts.android.phase3.data.TradePurchaseItem
import com.debts.android.phase3.data.TradeSupplierItem
import com.debts.android.phase3.data.TradeTab
import com.debts.android.phase3.data.TradeVoucherItem
import com.debts.android.phase3.ui.ExportsComposeScreen
import com.debts.android.phase3.ui.FinanceComposeScreen
import com.debts.android.phase3.ui.FinanceEntryFormDialog
import com.debts.android.phase3.ui.Phase3ConfirmDeleteDialog
import com.debts.android.phase3.ui.TradeComposeScreen
import com.debts.android.phase3.ui.TradeProductFormDialog
import com.debts.android.phase3.ui.TradePurchaseFormDialog
import com.debts.android.phase3.ui.TradeSupplierFormDialog
import com.debts.android.phase3.ui.TradeVoucherFormDialog
import com.debts.android.phase4.Phase4RolloutDialog
import com.debts.android.phase4.Phase4RolloutViewModel
import com.debts.android.ui.theme.NoryxTheme
import com.debts.android.ui.theme.NoryxThemeTokens

/**
 * Phase 2 & 3 Jetpack Compose preview activity (Core Ledger, Finance, Trade & Exports).
 *
 * - Runs behind ComposeMigrationFlags (false by default, not the launcher activity).
 * - Coexists safely with WebView/JS, Debts.db v23, SyncMutationRepository, and noryx.full.v3 backup.
 */
class CoreLedgerComposeActivity : ComponentActivity() {
    private val viewModel: CoreLedgerViewModel by viewModels()
    private val phase3ViewModel: Phase3ViewModel by viewModels()
    private val phase4ViewModel: Phase4RolloutViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val state by viewModel.uiState.collectAsStateWithLifecycle()
            NoryxTheme(darkTheme = state.isDark, english = state.isEnglish) {
                CoreLedgerRoot(
                    viewModel = viewModel,
                    phase3ViewModel = phase3ViewModel,
                    phase4ViewModel = phase4ViewModel,
                    formatDate = { date -> formatSystemDateText(date) },
                    onShareText = { text -> NativeExportAdapter(this).shareText(text) },
                    onSendWhatsApp = { text -> AndroidBridge(this, null).openWhatsapp(text) },
                    onShareXlsx = { uri, title -> shareXlsxUri(uri, title) },
                    onSwitchToLegacy = {
                        startActivity(
                            Intent(this, MainActivity::class.java).apply {
                                addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
                            }
                        )
                        finish()
                    }
                )
            }
        }
    }

    override fun onResume() {
        super.onResume()
        viewModel.refresh()
        phase3ViewModel.refresh(viewModel.uiState.value.defaultCurrencyCode)
        phase4ViewModel.refreshFlags()
    }

    private fun shareXlsxUri(uri: Uri, title: String) {
        runOnUiThread {
            val intent = Intent(Intent.ACTION_SEND).apply {
                type = NoryxXlsxWriter.MIME_TYPE
                putExtra(Intent.EXTRA_STREAM, uri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            startActivity(Intent.createChooser(intent, title))
        }
    }
}

private data class NavTabSpec(
    val route: CoreLedgerRoute,
    val labelAr: String,
    val labelEn: String,
    val selectedIcon: ImageVector,
    val unselectedIcon: ImageVector,
    val testTag: String
)

@Composable
private fun CoreLedgerRoot(
    viewModel: CoreLedgerViewModel,
    phase3ViewModel: Phase3ViewModel,
    phase4ViewModel: Phase4RolloutViewModel,
    formatDate: (String) -> String,
    onShareText: (String) -> Unit,
    onSendWhatsApp: (String) -> Unit,
    onShareXlsx: (Uri, String) -> Unit,
    onSwitchToLegacy: () -> Unit
) {
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    val phase3State by phase3ViewModel.uiState.collectAsStateWithLifecycle()
    val phase4State by phase4ViewModel.uiState.collectAsStateWithLifecycle()
    val colors = NoryxThemeTokens.colors
    val en = state.isEnglish
    val snackbarHostState = remember { SnackbarHostState() }

    // Phase 2 dialogs
    var customerDialogTarget by remember { mutableStateOf<Pair<Boolean, NativeCustomer?>?>(null) }
    var debtDialogTarget by remember { mutableStateOf<Triple<Int, String, NativeTransaction?>?>(null) }
    var paymentDialogTarget by remember { mutableStateOf<Triple<Int, String, NativeTransaction?>?>(null) }
    var pickCustomerMode by remember { mutableStateOf<String?>(null) }
    var selectedTxForActions by remember { mutableStateOf<NativeTransaction?>(null) }
    var confirmDeleteCustomer by remember { mutableStateOf<NativeCustomer?>(null) }
    var confirmDeleteTx by remember { mutableStateOf<NativeTransaction?>(null) }
    var showParityDialog by remember { mutableStateOf(false) }

    // Phase 3 dialogs
    var showFinanceForm by remember { mutableStateOf(false) }
    var editingFinance by remember { mutableStateOf<FinanceEntryItem?>(null) }
    var confirmClearManualFinance by remember { mutableStateOf(false) }
    var confirmDeleteFinance by remember { mutableStateOf<FinanceEntryItem?>(null) }
    var showProductForm by remember { mutableStateOf(false) }
    var editingProduct by remember { mutableStateOf<TradeProductItem?>(null) }
    var showSupplierForm by remember { mutableStateOf(false) }
    var editingSupplier by remember { mutableStateOf<TradeSupplierItem?>(null) }
    var showPurchaseForm by remember { mutableStateOf(false) }
    var editingPurchase by remember { mutableStateOf<TradePurchaseItem?>(null) }
    var showVoucherForm by remember { mutableStateOf(false) }
    var editingVoucher by remember { mutableStateOf<TradeVoucherItem?>(null) }
    var confirmDeleteTrade by remember { mutableStateOf<Pair<String, String>?>(null) }

    BackHandler(enabled = state.route != CoreLedgerRoute.DASHBOARD) {
        viewModel.navigateBack()
    }

    LaunchedEffect(state.message) {
        val msg = state.message ?: return@LaunchedEffect
        snackbarHostState.showSnackbar(msg)
        viewModel.clearMessage()
    }

    LaunchedEffect(phase3State.message) {
        val msg = phase3State.message ?: return@LaunchedEffect
        snackbarHostState.showSnackbar(msg)
        phase3ViewModel.clearMessage()
    }

    LaunchedEffect(phase4State.message) {
        val msg = phase4State.message ?: return@LaunchedEffect
        snackbarHostState.showSnackbar(msg)
        phase4ViewModel.clearMessage()
    }

    LaunchedEffect(state.route, state.defaultCurrencyCode) {
        if (state.route == CoreLedgerRoute.FINANCE ||
            state.route == CoreLedgerRoute.TRADE ||
            state.route == CoreLedgerRoute.EXPORTS
        ) {
            phase3ViewModel.refresh(state.defaultCurrencyCode)
        }
    }

    val navTabs = remember {
        listOf(
            NavTabSpec(CoreLedgerRoute.DASHBOARD, "الرئيسية", "Home", Icons.Rounded.Home, Icons.Outlined.Home, "nav_dashboard_tab"),
            NavTabSpec(CoreLedgerRoute.CUSTOMERS, "العملاء", "Clients", CoreLedgerIcons.Group, CoreLedgerIcons.GroupOutlined, "nav_customers_tab"),
            NavTabSpec(CoreLedgerRoute.FINANCE, "المالية", "Finance", CoreLedgerIcons.Wallet, CoreLedgerIcons.WalletOutlined, "nav_finance_tab"),
            NavTabSpec(CoreLedgerRoute.TRADE, "التجارة", "Trade", CoreLedgerIcons.Store, CoreLedgerIcons.StoreOutlined, "nav_trade_tab"),
            NavTabSpec(CoreLedgerRoute.EXPORTS, "التصدير", "Export", CoreLedgerIcons.Download, CoreLedgerIcons.Download, "nav_exports_tab")
        )
    }

    Scaffold(
        modifier = Modifier.fillMaxSize(),
        containerColor = MaterialTheme.colorScheme.background,
        contentWindowInsets = WindowInsets.safeDrawing,
        snackbarHost = { SnackbarHost(snackbarHostState) },
        bottomBar = {
            if (state.route != CoreLedgerRoute.CUSTOMER_DETAIL) {
                NavigationBar(
                    containerColor = colors.card,
                    windowInsets = WindowInsets.navigationBars
                ) {
                    navTabs.forEach { tab ->
                        val selected = state.route == tab.route
                        val label = if (en) tab.labelEn else tab.labelAr
                        NavigationBarItem(
                            selected = selected,
                            onClick = { viewModel.navigateTo(tab.route) },
                            icon = {
                                Icon(
                                    imageVector = if (selected) tab.selectedIcon else tab.unselectedIcon,
                                    contentDescription = label
                                )
                            },
                            label = {
                                Text(
                                    text = label,
                                    style = MaterialTheme.typography.labelSmall,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            },
                            colors = NavigationBarItemDefaults.colors(
                                selectedIconColor = colors.activeNavContent,
                                selectedTextColor = MaterialTheme.colorScheme.onSurface,
                                indicatorColor = colors.activeNavContainer,
                                unselectedIconColor = colors.muted,
                                unselectedTextColor = colors.muted
                            ),
                            modifier = Modifier.testTag(tab.testTag)
                        )
                    }
                }
            }
        }
    ) { innerPadding ->
        if (state.isLoading) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding),
                contentAlignment = Alignment.Center
            ) {
                CircularProgressIndicator(color = if (colors.isDark) colors.mint else colors.navy)
            }
        } else {
            Crossfade(
                targetState = state.route,
                label = "core_ledger_route",
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
            ) { route ->
                when (route) {
                    CoreLedgerRoute.DASHBOARD -> CoreLedgerDashboardScreen(
                        state = state,
                        formatDate = formatDate,
                        onOpenCustomers = { filter ->
                            viewModel.updateFilter(filter)
                            viewModel.navigateTo(CoreLedgerRoute.CUSTOMERS)
                        },
                        onOpenCustomer = { id -> viewModel.openCustomer(id) },
                        onAddCustomer = { customerDialogTarget = true to null },
                        onQuickAddDebt = { pickCustomerMode = "debt" },
                        onQuickAddPayment = { pickCustomerMode = "payment" },
                        onToggleTheme = { viewModel.toggleTheme() },
                        onRequestSync = { viewModel.requestSync() },
                        onOpenParitySheet = { showParityDialog = true },
                        onSwitchToLegacy = onSwitchToLegacy
                    )

                    CoreLedgerRoute.CUSTOMERS -> CoreLedgerCustomersScreen(
                        state = state,
                        formatDate = formatDate,
                        onSearchChange = { viewModel.updateSearch(it) },
                        onFilterChange = { viewModel.updateFilter(it) },
                        onSortChange = { viewModel.updateSort(it) },
                        onOpenCustomer = { id -> viewModel.openCustomer(id) },
                        onAddCustomer = { customerDialogTarget = true to null }
                    )

                    CoreLedgerRoute.CUSTOMER_DETAIL -> {
                        val summary = state.selectedCustomer
                        if (summary != null) {
                            CoreLedgerCustomerDetailScreen(
                                summary = summary,
                                transactions = state.selectedCustomerTransactions,
                                english = en,
                                formatDate = formatDate,
                                onBack = { viewModel.navigateBack() },
                                onAddDebt = { debtDialogTarget = Triple(summary.customer.id, summary.customer.name, null) },
                                onAddPayment = { paymentDialogTarget = Triple(summary.customer.id, summary.customer.name, null) },
                                onEditCustomer = { c -> customerDialogTarget = true to c },
                                onDeleteCustomer = { c -> confirmDeleteCustomer = c },
                                onShareStatement = {
                                    val text = CoreLedgerCalculations.formatStatementText(
                                        customer = summary.customer,
                                        summary = summary,
                                        transactions = state.selectedCustomerTransactions,
                                        english = en,
                                        formatMoney = { v, code -> formatNativeCurrencyAmount(v, code, en) },
                                        formatDate = formatDate
                                    )
                                    onShareText(text)
                                },
                                onSendWhatsApp = {
                                    val text = CoreLedgerCalculations.formatStatementText(
                                        customer = summary.customer,
                                        summary = summary,
                                        transactions = state.selectedCustomerTransactions,
                                        english = en,
                                        formatMoney = { v, code -> formatNativeCurrencyAmount(v, code, en) },
                                        formatDate = formatDate
                                    )
                                    onSendWhatsApp(text)
                                },
                                onTransactionClick = { tx -> selectedTxForActions = tx }
                            )
                        }
                    }

                    CoreLedgerRoute.FINANCE -> FinanceComposeScreen(
                        state = phase3State,
                        english = en,
                        onFilterChange = { phase3ViewModel.setFinanceFilter(it) },
                        onAddClick = {
                            editingFinance = null
                            showFinanceForm = true
                        },
                        onEntryClick = { entry ->
                            if (!entry.isReadOnly) {
                                editingFinance = entry
                                showFinanceForm = true
                            }
                        },
                        onClearManualClick = { confirmClearManualFinance = true }
                    )

                    CoreLedgerRoute.TRADE -> TradeComposeScreen(
                        state = phase3State,
                        english = en,
                        onTabChange = { phase3ViewModel.setTradeTab(it) },
                        onAddClick = {
                            when (phase3State.tradeTab) {
                                TradeTab.PRODUCTS -> {
                                    editingProduct = null
                                    showProductForm = true
                                }
                                TradeTab.PURCHASES -> {
                                    editingPurchase = null
                                    showPurchaseForm = true
                                }
                                TradeTab.SUPPLIERS -> {
                                    editingSupplier = null
                                    showSupplierForm = true
                                }
                                TradeTab.VOUCHERS -> {
                                    editingVoucher = null
                                    showVoucherForm = true
                                }
                            }
                        },
                        onProductClick = {
                            editingProduct = it
                            showProductForm = true
                        },
                        onPurchaseClick = {
                            editingPurchase = it
                            showPurchaseForm = true
                        },
                        onSupplierClick = {
                            editingSupplier = it
                            showSupplierForm = true
                        },
                        onVoucherClick = {
                            editingVoucher = it
                            showVoucherForm = true
                        }
                    )

                    CoreLedgerRoute.EXPORTS -> ExportsComposeScreen(
                        state = phase3State,
                        customerCount = state.allCustomers.size,
                        english = en,
                        onExportCustomers = {
                            phase3ViewModel.exportCustomerBalances(state.allCustomers, en) { _, uri, title ->
                                onShareXlsx(uri, title)
                            }
                        },
                        onExportFinance = {
                            phase3ViewModel.exportFinanceLedger(en) { _, uri, title ->
                                onShareXlsx(uri, title)
                            }
                        },
                        onExportInventory = {
                            phase3ViewModel.exportInventoryProfit(en) { _, uri, title ->
                                onShareXlsx(uri, title)
                            }
                        },
                        onOpenRolloutQa = { showParityDialog = true }
                    )
                }
            }
        }
    }

    // ---- Phase 2 Dialogs ----
    customerDialogTarget?.let { (_, existing) ->
        CustomerFormDialog(
            initial = existing,
            english = en,
            onDismiss = { customerDialogTarget = null },
            onSave = { name, phone, address, notes ->
                customerDialogTarget = null
                if (existing == null) viewModel.addCustomer(name, phone, address, notes)
                else viewModel.updateCustomer(existing.id, name, phone, address, notes)
            }
        )
    }

    pickCustomerMode?.let { mode ->
        PickCustomerDialog(
            customers = state.allCustomers,
            english = en,
            title = if (mode == "debt") {
                if (en) "Choose Customer for Debt" else "اختر العميل لتسجيل الدين"
            } else {
                if (en) "Choose Customer for Payment" else "اختر العميل لتسجيل الدفعة"
            },
            onDismiss = { pickCustomerMode = null },
            onSelect = { summary ->
                pickCustomerMode = null
                if (mode == "debt") debtDialogTarget = Triple(summary.customer.id, summary.customer.name, null)
                else paymentDialogTarget = Triple(summary.customer.id, summary.customer.name, null)
            }
        )
    }

    debtDialogTarget?.let { (customerId, customerName, existing) ->
        DebtFormDialog(
            customerName = customerName,
            defaultCurrencyCode = state.defaultCurrencyCode,
            existing = existing,
            english = en,
            onDismiss = { debtDialogTarget = null },
            onSave = { amount, discount, reason, date, time, dueDate, currencyCode ->
                debtDialogTarget = null
                if (existing == null) {
                    viewModel.addDebt(customerId, amount, discount, reason, date, time, dueDate, "credit", currencyCode)
                } else {
                    viewModel.updateDebt(existing.id, amount, discount, reason, date, time)
                }
            }
        )
    }

    paymentDialogTarget?.let { (customerId, customerName, existing) ->
        PaymentFormDialog(
            customerName = customerName,
            defaultCurrencyCode = state.defaultCurrencyCode,
            existing = existing,
            english = en,
            onDismiss = { paymentDialogTarget = null },
            onSave = { amount, reason, date, time, currencyCode ->
                paymentDialogTarget = null
                if (existing == null) {
                    viewModel.addPayment(customerId, amount, reason, date, time, currencyCode)
                } else {
                    viewModel.updatePayment(existing.id, amount, reason, date, time)
                }
            }
        )
    }

    selectedTxForActions?.let { tx ->
        TransactionActionsDialog(
            tx = tx,
            english = en,
            onDismiss = { selectedTxForActions = null },
            onEdit = {
                selectedTxForActions = null
                val name = state.selectedCustomer?.customer?.name ?: tx.customerName
                if (tx.type == "debt") debtDialogTarget = Triple(tx.customerId, name, tx)
                else paymentDialogTarget = Triple(tx.customerId, name, tx)
            },
            onDelete = {
                selectedTxForActions = null
                confirmDeleteTx = tx
            }
        )
    }

    confirmDeleteCustomer?.let { c ->
        AlertDialog(
            onDismissRequest = { confirmDeleteCustomer = null },
            title = { Text(if (en) "Delete Customer?" else "حذف العميل؟") },
            text = {
                Text(
                    if (en) "This hides ${c.name} and records a sync tombstone."
                    else "سيتم إخفاء «${c.name}» وتسجيل عملية حذف للمزامنة دون فقدان سجل النسخة الاحتياطية."
                )
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        confirmDeleteCustomer = null
                        viewModel.deleteCustomer(c.id)
                    }
                ) { Text(if (en) "Delete" else "حذف", color = colors.danger) }
            },
            dismissButton = {
                TextButton(onClick = { confirmDeleteCustomer = null }) {
                    Text(if (en) "Cancel" else "إلغاء")
                }
            }
        )
    }

    confirmDeleteTx?.let { tx ->
        AlertDialog(
            onDismissRequest = { confirmDeleteTx = null },
            title = { Text(if (en) "Delete Transaction?" else "حذف العملية؟") },
            text = {
                Text(
                    if (en) "A sync tombstone will be queued to keep all devices aligned."
                    else "سيتم تسجيل الحذف في قائمة المزامنة للحفاظ على تطابق جميع الأجهزة."
                )
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        confirmDeleteTx = null
                        if (tx.type == "debt") viewModel.deleteDebt(tx.id)
                        else viewModel.deletePayment(tx.id)
                    }
                ) { Text(if (en) "Delete" else "حذف", color = colors.danger) }
            },
            dismissButton = {
                TextButton(onClick = { confirmDeleteTx = null }) {
                    Text(if (en) "Cancel" else "إلغاء")
                }
            }
        )
    }

    if (showParityDialog) {
        Phase4RolloutDialog(
            uiState = phase4State,
            english = en,
            onRunQa = { phase4ViewModel.runParityQa(state.defaultCurrencyCode, en) },
            onToggleModule = { module, enabled ->
                phase4ViewModel.setModuleEnabled(module, enabled, en)
                viewModel.refresh()
            },
            onRollbackAll = {
                phase4ViewModel.rollbackAll(en)
                viewModel.refresh()
            },
            onSwitchToLegacy = {
                showParityDialog = false
                onSwitchToLegacy()
            },
            onDismiss = { showParityDialog = false }
        )
    }

    // ---- Phase 3 Dialogs ----
    if (showFinanceForm) {
        val current = editingFinance
        FinanceEntryFormDialog(
            initial = current,
            defaultCurrencyCode = state.defaultCurrencyCode,
            english = en,
            onDismiss = { showFinanceForm = false },
            onSave = { type, amount, category, desc, date, time, notes, goal, cur ->
                showFinanceForm = false
                if (current == null) {
                    phase3ViewModel.addFinanceEntry(type, amount, category, desc, date, time, notes, goal, cur, en)
                } else {
                    phase3ViewModel.updateFinanceEntry(current.id, type, amount, category, desc, date, time, notes, goal, cur, en)
                }
            },
            onDelete = current?.let { entry ->
                {
                    showFinanceForm = false
                    confirmDeleteFinance = entry
                }
            }
        )
    }

    if (confirmClearManualFinance) {
        Phase3ConfirmDeleteDialog(
            title = if (en) "Clear manual entries?" else "مسح العمليات اليدوية؟",
            body = if (en) {
                "Only manual finance entries will be deleted (tombstoned). Linked debt payments and supplier vouchers are preserved."
            } else {
                "سيتم حذف العمليات اليدوية فقط مع تسجيلها للمزامنة، وتبقى دفعات الديون وسندات الموردين محفوظة."
            },
            english = en,
            onConfirm = {
                confirmClearManualFinance = false
                phase3ViewModel.deleteAllManualFinanceEntries(en)
            },
            onDismiss = { confirmClearManualFinance = false }
        )
    }

    confirmDeleteFinance?.let { entry ->
        Phase3ConfirmDeleteDialog(
            title = if (en) "Delete finance entry?" else "حذف العملية المالية؟",
            body = if (en) "A sync tombstone will be queued." else "سيتم تسجيل عملية الحذف في قائمة المزامنة.",
            english = en,
            onConfirm = {
                confirmDeleteFinance = null
                phase3ViewModel.deleteFinanceEntry(entry.id, en)
            },
            onDismiss = { confirmDeleteFinance = null }
        )
    }

    if (showProductForm) {
        val current = editingProduct
        TradeProductFormDialog(
            initial = current,
            defaultCurrencyCode = state.defaultCurrencyCode,
            english = en,
            onDismiss = { showProductForm = false },
            onSave = { name, unit, stock, sell, sellCur, cost, costCur ->
                showProductForm = false
                phase3ViewModel.saveProduct(current?.recordId, name, unit, stock, sell, sellCur, cost, costCur, en)
            },
            onDelete = current?.let { prd ->
                {
                    showProductForm = false
                    confirmDeleteTrade = "products" to prd.recordId
                }
            }
        )
    }

    if (showSupplierForm) {
        val current = editingSupplier
        TradeSupplierFormDialog(
            initial = current,
            english = en,
            onDismiss = { showSupplierForm = false },
            onSave = { name, phone, notes ->
                showSupplierForm = false
                phase3ViewModel.saveSupplier(current?.recordId, name, phone, notes, en)
            },
            onDelete = current?.let { sup ->
                {
                    showSupplierForm = false
                    confirmDeleteTrade = "suppliers" to sup.recordId
                }
            }
        )
    }

    if (showPurchaseForm) {
        val current = editingPurchase
        TradePurchaseFormDialog(
            initial = current,
            suppliers = phase3State.suppliers,
            products = phase3State.products,
            defaultCurrencyCode = state.defaultCurrencyCode,
            english = en,
            onDismiss = { showPurchaseForm = false },
            onSave = { supId, supName, prdId, prdName, qty, unitCost, cur, date, notes ->
                showPurchaseForm = false
                phase3ViewModel.savePurchase(current?.recordId, supId, supName, prdId, prdName, qty, unitCost, cur, date, notes, en)
            },
            onDelete = current?.let { pur ->
                {
                    showPurchaseForm = false
                    confirmDeleteTrade = "purchases" to pur.recordId
                }
            }
        )
    }

    if (showVoucherForm) {
        val current = editingVoucher
        TradeVoucherFormDialog(
            initial = current,
            suppliers = phase3State.suppliers,
            defaultCurrencyCode = state.defaultCurrencyCode,
            english = en,
            onDismiss = { showVoucherForm = false },
            onSave = { supId, supName, amount, cur, date, time, desc, type ->
                showVoucherForm = false
                phase3ViewModel.saveVoucher(current?.recordId, supId, supName, amount, cur, date, time, desc, type, en)
            },
            onDelete = current?.let { vch ->
                {
                    showVoucherForm = false
                    confirmDeleteTrade = "vouchers" to vch.recordId
                }
            }
        )
    }

    confirmDeleteTrade?.let { (entityType, recordId) ->
        Phase3ConfirmDeleteDialog(
            title = if (en) "Delete record?" else "حذف السجل؟",
            body = if (en) "The record will be soft-deleted and queued for sync." else "سيتم حذف السجل بشكل ناعم (Tombstone) وإضافته للمزامنة.",
            english = en,
            onConfirm = {
                confirmDeleteTrade = null
                phase3ViewModel.deleteTradeRecord(entityType, recordId, en)
            },
            onDismiss = { confirmDeleteTrade = null }
        )
    }
}
