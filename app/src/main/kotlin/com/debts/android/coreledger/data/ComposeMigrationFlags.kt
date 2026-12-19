package com.debts.android.coreledger.data

import android.content.Context

/**
 * Isolated feature flag and rollout gate store for the phased Compose migration.
 *
 * ALL module flags default to false so production users stay on the legacy
 * WebView/JS screens until Parity QA sign-off and explicit cutover approval.
 */
object ComposeMigrationFlags {
    private const val PREFS_NAME = "noryx_compose_flags"

    // Phase 2 existing key (preserved for backwards compatibility).
    private const val KEY_CORE_LEDGER_COMPOSE_ENABLED = "phase2_core_ledger_compose_enabled"

    // Phase 3 & 4 per-module phased rollout keys (all default false).
    private const val KEY_FINANCE_COMPOSE_ENABLED = "phase3_finance_compose_enabled"
    private const val KEY_TRADE_COMPOSE_ENABLED = "phase3_trade_compose_enabled"
    private const val KEY_EXPORTS_COMPOSE_ENABLED = "phase3_exports_compose_enabled"

    // Phase 4 QA & rollback audit keys.
    private const val KEY_QA_PASSED = "phase4_qa_passed"
    private const val KEY_QA_LAST_RUN_MS = "phase4_qa_last_run_ms"
    private const val KEY_QA_SUMMARY = "phase4_qa_summary"
    private const val KEY_LAST_ROLLBACK_MS = "phase4_last_rollback_ms"
    private const val KEY_LAST_ROLLBACK_REASON = "phase4_last_rollback_reason"

    enum class RolloutModule {
        CORE_LEDGER,
        FINANCE,
        TRADE,
        EXPORTS
    }

    data class RolloutState(
        val coreLedgerEnabled: Boolean = false,
        val financeEnabled: Boolean = false,
        val tradeEnabled: Boolean = false,
        val exportsEnabled: Boolean = false,
        val qaPassed: Boolean = false,
        val qaLastRunMs: Long = 0L,
        val qaSummary: String = "",
        val lastRollbackMs: Long = 0L,
        val lastRollbackReason: String = ""
    ) {
        val anyEnabled: Boolean
            get() = coreLedgerEnabled || financeEnabled || tradeEnabled || exportsEnabled
    }

    fun snapshot(context: Context): RolloutState {
        val p = prefs(context)
        return RolloutState(
            coreLedgerEnabled = p.getBoolean(KEY_CORE_LEDGER_COMPOSE_ENABLED, false),
            financeEnabled = p.getBoolean(KEY_FINANCE_COMPOSE_ENABLED, false),
            tradeEnabled = p.getBoolean(KEY_TRADE_COMPOSE_ENABLED, false),
            exportsEnabled = p.getBoolean(KEY_EXPORTS_COMPOSE_ENABLED, false),
            qaPassed = p.getBoolean(KEY_QA_PASSED, false),
            qaLastRunMs = p.getLong(KEY_QA_LAST_RUN_MS, 0L),
            qaSummary = p.getString(KEY_QA_SUMMARY, "") ?: "",
            lastRollbackMs = p.getLong(KEY_LAST_ROLLBACK_MS, 0L),
            lastRollbackReason = p.getString(KEY_LAST_ROLLBACK_REASON, "") ?: ""
        )
    }

    fun isCoreLedgerEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_CORE_LEDGER_COMPOSE_ENABLED, false)

    fun setCoreLedgerEnabled(context: Context, enabled: Boolean) {
        setModuleEnabled(context, RolloutModule.CORE_LEDGER, enabled)
    }

    fun isFinanceEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_FINANCE_COMPOSE_ENABLED, false)

    fun isTradeEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_TRADE_COMPOSE_ENABLED, false)

    fun isExportsEnabled(context: Context): Boolean =
        prefs(context).getBoolean(KEY_EXPORTS_COMPOSE_ENABLED, false)

    fun setModuleEnabled(context: Context, module: RolloutModule, enabled: Boolean) {
        val key = when (module) {
            RolloutModule.CORE_LEDGER -> KEY_CORE_LEDGER_COMPOSE_ENABLED
            RolloutModule.FINANCE -> KEY_FINANCE_COMPOSE_ENABLED
            RolloutModule.TRADE -> KEY_TRADE_COMPOSE_ENABLED
            RolloutModule.EXPORTS -> KEY_EXPORTS_COMPOSE_ENABLED
        }
        prefs(context).edit().putBoolean(key, enabled).apply()
    }

    fun recordQaResult(
        context: Context,
        passed: Boolean,
        summary: String,
        runAtMs: Long = System.currentTimeMillis()
    ) {
        prefs(context).edit()
            .putBoolean(KEY_QA_PASSED, passed)
            .putLong(KEY_QA_LAST_RUN_MS, runAtMs)
            .putString(KEY_QA_SUMMARY, summary)
            .apply()
    }

    /**
     * Emergency kill-switch / safe rollback: synchronously disables every Compose
     * rollout flag so the app immediately falls back to the legacy WebView/JS layer.
     */
    fun rollbackAllToLegacy(
        context: Context,
        reason: String = "manual_rollback",
        rollbackAtMs: Long = System.currentTimeMillis()
    ) {
        prefs(context).edit()
            .putBoolean(KEY_CORE_LEDGER_COMPOSE_ENABLED, false)
            .putBoolean(KEY_FINANCE_COMPOSE_ENABLED, false)
            .putBoolean(KEY_TRADE_COMPOSE_ENABLED, false)
            .putBoolean(KEY_EXPORTS_COMPOSE_ENABLED, false)
            .putLong(KEY_LAST_ROLLBACK_MS, rollbackAtMs)
            .putString(KEY_LAST_ROLLBACK_REASON, reason)
            .commit()
    }

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
}
