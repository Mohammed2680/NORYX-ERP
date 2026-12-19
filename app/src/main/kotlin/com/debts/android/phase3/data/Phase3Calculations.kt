package com.debts.android.phase3.data

import com.debts.android.domain.FinanceSummaryPolicy
import com.debts.android.domain.InventoryProfitMath
import com.debts.android.normalizeNativeCurrencyCode
import org.json.JSONObject
import java.util.TimeZone

/**
 * Pure Kotlin calculations for Phase 3 Finance & Trade enforcing all locked M0 decisions:
 * - Item #1: missing supplier references on purchases are flagged safely (never throw).
 * - Item #3: "saving" ("الحصالة") remains SUBTRACTED from balance by currency.
 * - Item #4: all month/day boundaries use the device's local TimeZone.
 * - Item #5: cross-currency expectedProfit is validated and flagged via InventoryProfitMath.
 */
object Phase3Calculations {

    fun summarizeFinance(
        entries: List<FinanceEntryItem>,
        defaultCurrencyCode: String,
        nowMillis: Long = System.currentTimeMillis(),
        timeZone: TimeZone = TimeZone.getDefault()
    ): FinanceDashboardSummary {
        val localMonth = FinanceSummaryPolicy.localYearMonth(nowMillis, timeZone)
        val localDay = FinanceSummaryPolicy.localDate(nowMillis, timeZone)
        val fallback = normalizeNativeCurrencyCode(defaultCurrencyCode)

        val policyEntries = entries.map {
            FinanceSummaryPolicy.Entry(
                type = it.type,
                amount = it.amount,
                currencyCode = normalizeNativeCurrencyCode(it.currencyCode.ifBlank { fallback }),
                date = it.date
            )
        }
        val monthEntries = FinanceSummaryPolicy.filterForLocalMonth(policyEntries, nowMillis, timeZone)
        val todayEntries = policyEntries.filter { it.date.orEmpty().take(10) == localDay }

        val incomeItems = entries.filter { it.type == "income" }
        val expenseItems = entries.filter { it.type == "expense" }
        val savingItems = entries.filter { it.type == "saving" }

        val savingGoals = savingItems.map { it.goal.trim() }.filter { it.isNotEmpty() }.toSet().size
        val topCategory = expenseItems
            .groupingBy { it.category.trim().ifBlank { "أخرى" } }
            .eachCount()
            .maxByOrNull { it.value }
            ?.key

        return FinanceDashboardSummary(
            totalSummary = FinanceSummaryPolicy.summarize(policyEntries, fallback),
            monthSummary = FinanceSummaryPolicy.summarize(monthEntries, fallback),
            todaySummary = FinanceSummaryPolicy.summarize(todayEntries, fallback),
            localYearMonth = localMonth,
            localDate = localDay,
            incomeCount = incomeItems.size,
            expenseCount = expenseItems.size,
            savingCount = savingItems.size,
            savingGoalsCount = savingGoals,
            topExpenseCategory = topCategory
        )
    }

    fun filterFinanceEntries(
        entries: List<FinanceEntryItem>,
        filter: FinanceFilter
    ): List<FinanceEntryItem> = when (filter) {
        FinanceFilter.ALL -> entries
        FinanceFilter.INCOME -> entries.filter { it.type == "income" }
        FinanceFilter.EXPENSE -> entries.filter { it.type == "expense" }
        FinanceFilter.SAVING -> entries.filter { it.type == "saving" }
    }

    data class RawTradeRow(
        val entityType: String,
        val recordId: String,
        val payload: JSONObject,
        val createdAt: Long,
        val modifiedAt: Long,
        val deletedAt: Long?
    )

    data class ParsedTradeSnapshot(
        val products: List<TradeProductItem>,
        val suppliers: List<TradeSupplierItem>,
        val purchases: List<TradePurchaseItem>,
        val vouchers: List<TradeVoucherItem>
    )

    fun parseTradeRows(
        rows: List<RawTradeRow>,
        defaultCurrencyCode: String
    ): ParsedTradeSnapshot {
        val activeRows = rows.filter { it.deletedAt == null }
        val fallbackCur = normalizeNativeCurrencyCode(defaultCurrencyCode)

        val suppliers = activeRows
            .filter { it.entityType == "suppliers" }
            .map { row ->
                val p = row.payload
                TradeSupplierItem(
                    recordId = row.recordId,
                    name = p.optString("name", "").trim().ifBlank { row.recordId },
                    phone = p.optString("phone", "").trim(),
                    notes = p.optString("notes", "").trim(),
                    modifiedAt = row.modifiedAt
                )
            }
            .sortedByDescending { it.modifiedAt }
        val supplierMap = suppliers.associateBy { it.recordId }

        val stockByProduct = mutableMapOf<String, Double>()
        activeRows.filter { it.entityType == "movements" }.forEach { row ->
            val p = row.payload
            val pid = p.optString("productId", "")
            val qty = p.optDouble("qty", 0.0).takeIf { it.isFinite() && it > 0.0 } ?: 0.0
            if (pid.isBlank() || qty <= 0.0) return@forEach
            val delta = when (p.optString("type", "")) {
                "in" -> qty
                "out" -> -qty
                else -> 0.0
            }
            stockByProduct[pid] = (stockByProduct[pid] ?: 0.0) + delta
        }

        // Group active purchase unit-costs per product and currency to evaluate Locked Item #5.
        data class CostBucket(var qty: Double = 0.0, var total: Double = 0.0)
        val costByProductCurrency = mutableMapOf<String, MutableMap<String, CostBucket>>()
        var incompleteFlagByProduct = mutableMapOf<String, Boolean>()
        val rawPurchases = activeRows.filter { it.entityType == "purchases" }
        rawPurchases.forEach { row ->
            val p = row.payload
            val pid = p.optString("productId", "")
            val qty = p.optDouble("qty", 0.0).takeIf { it.isFinite() && it > 0.0 } ?: 0.0
            if (pid.isBlank() || qty <= 0.0) return@forEach
            val unitCost = if (p.has("unitCost") && !p.isNull("unitCost") && p.optString("unitCost").isNotBlank()) {
                p.optDouble("unitCost", Double.NaN)
            } else {
                p.optDouble("total", Double.NaN) / qty
            }
            if (!unitCost.isFinite() || unitCost < 0.0) {
                incompleteFlagByProduct[pid] = true
                return@forEach
            }
            val cur = p.optString("currencyCode", "").trim().ifBlank { "UNSPECIFIED" }
            val byCur = costByProductCurrency.getOrPut(pid) { linkedMapOf() }
            val bucket = byCur.getOrPut(cur) { CostBucket() }
            bucket.qty += qty
            bucket.total += qty * unitCost
        }

        val products = activeRows
            .filter { it.entityType == "products" }
            .map { row ->
                val p = row.payload
                val unit = p.optString("unit", "").trim().ifBlank { "وحدة" }
                val sellPrice = p.optDouble("sellPrice", 0.0).takeIf { it.isFinite() } ?: 0.0
                val sellCur = normalizeNativeCurrencyCode(
                    p.optString("currencyCode", "").ifBlank { p.optString("sellCurrencyCode", fallbackCur) }
                )
                val stockFromMovements = stockByProduct[row.recordId]
                val stock = stockFromMovements ?: p.optDouble("stock", 0.0).takeIf { it.isFinite() } ?: 0.0

                val byCur = costByProductCurrency[row.recordId].orEmpty().filterValues { it.qty > 0.0 }
                val avgCost: Double?
                val avgCostCur: String?
                val costIncomplete: Boolean
                if (byCur.size == 1 && incompleteFlagByProduct[row.recordId] != true) {
                    val (cur, bucket) = byCur.entries.first()
                    avgCost = bucket.total / bucket.qty
                    avgCostCur = if (cur == "UNSPECIFIED") null else normalizeNativeCurrencyCode(cur)
                    costIncomplete = false
                } else if (byCur.size > 1 || incompleteFlagByProduct[row.recordId] == true) {
                    avgCost = null
                    avgCostCur = null
                    costIncomplete = true
                } else {
                    val fallbackCost = p.optDouble("costPrice", Double.NaN)
                    if (fallbackCost.isFinite() && fallbackCost >= 0.0) {
                        avgCost = fallbackCost
                        avgCostCur = p.optString("costCurrencyCode", "").trim().takeIf { it.isNotEmpty() }
                            ?.let { normalizeNativeCurrencyCode(it) }
                        costIncomplete = false
                    } else {
                        avgCost = null
                        avgCostCur = null
                        costIncomplete = true
                    }
                }

                val profit = InventoryProfitMath.expectedProfit(
                    stockBalance = stock,
                    sellPrice = sellPrice,
                    sellCurrencyCode = sellCur,
                    averageCost = avgCost,
                    averageCostCurrencyCode = avgCostCur,
                    costIncomplete = costIncomplete
                )

                TradeProductItem(
                    recordId = row.recordId,
                    name = p.optString("name", "").trim().ifBlank { row.recordId },
                    unit = unit,
                    stockBalance = stock,
                    sellPrice = sellPrice,
                    sellCurrencyCode = sellCur,
                    averageCost = avgCost,
                    averageCostCurrencyCode = avgCostCur,
                    costIncomplete = costIncomplete,
                    profitResult = profit,
                    modifiedAt = row.modifiedAt
                )
            }
            .sortedByDescending { it.modifiedAt }
        val productMap = products.associateBy { it.recordId }

        // Locked Item #1: missing supplier on a purchase is resolved safely & flagged, never crashes.
        val purchases = rawPurchases
            .map { row ->
                val p = row.payload
                val supplierId = p.optString("supplierId", "").trim()
                val supplier = supplierMap[supplierId]
                val supplierMissing = supplierId.isNotBlank() && supplier == null
                val fallbackSupplierName = p.optString("supplierName", "").trim()
                val resolvedSupplierName = supplier?.name
                    ?: fallbackSupplierName.takeIf { it.isNotBlank() }
                    ?: if (supplierMissing) "مورد محذوف / غير موجود" else "بدون مورد"
                val pid = p.optString("productId", "").trim()
                val qty = p.optDouble("qty", 0.0).takeIf { it.isFinite() } ?: 0.0
                val unitCost = p.optDouble("unitCost", 0.0).takeIf { it.isFinite() } ?: 0.0
                val total = p.optDouble("total", qty * unitCost).takeIf { it.isFinite() } ?: (qty * unitCost)
                TradePurchaseItem(
                    recordId = row.recordId,
                    supplierId = supplierId,
                    supplierName = resolvedSupplierName,
                    supplierMissing = supplierMissing,
                    productId = pid,
                    productName = productMap[pid]?.name ?: p.optString("productName", "").ifBlank { pid.ifBlank { "صنف غير محدد" } },
                    qty = qty,
                    unitCost = unitCost,
                    total = total,
                    currencyCode = normalizeNativeCurrencyCode(p.optString("currencyCode", fallbackCur)),
                    date = p.optString("date", ""),
                    notes = p.optString("notes", ""),
                    modifiedAt = row.modifiedAt
                )
            }
            .sortedByDescending { it.modifiedAt }

        val vouchers = activeRows
            .filter { it.entityType == "vouchers" }
            .map { row ->
                val p = row.payload
                val supplierId = p.optString("supplierId", "").trim()
                val supplier = supplierMap[supplierId]
                TradeVoucherItem(
                    recordId = row.recordId,
                    supplierId = supplierId,
                    supplierName = supplier?.name ?: p.optString("supplierName", "").ifBlank { supplierId.ifBlank { "مورد" } },
                    amount = p.optDouble("amount", 0.0).takeIf { it.isFinite() } ?: 0.0,
                    currencyCode = normalizeNativeCurrencyCode(p.optString("currencyCode", fallbackCur)),
                    date = p.optString("date", ""),
                    time = p.optString("time", ""),
                    description = p.optString("description", p.optString("notes", "")).trim(),
                    voucherType = p.optString("type", "payment").ifBlank { "payment" },
                    modifiedAt = row.modifiedAt
                )
            }
            .sortedByDescending { it.modifiedAt }

        return ParsedTradeSnapshot(
            products = products,
            suppliers = suppliers,
            purchases = purchases,
            vouchers = vouchers
        )
    }
}
