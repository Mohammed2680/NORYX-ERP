# NORYX Migration — Phase 1 Architecture & M0 Baseline Spec

**Status:** Phase 1 Complete (Room schema, pre-flight gate, locked domain rules, JVM verification tests)  
**Coexistence Rule:** Legacy `DatabaseHelper` (`Debts.db`, `DB_VERSION = 23`), `SyncMutationRepository`, `AutoBackupManager`, and all WebView/JS assets remain active and unchanged until Compose replacements pass verification gates.

## 1. Locked M0 Decisions Traceability

| # | Decision | Status | Implementation |
|---|---|---|---|
| 1 | Fix `trade.js:436` missing-supplier `ReferenceError` (`_3bacbd`) | Logged for Trade Compose port | Will resolve supplier from active record during Phase 3 Trade migration |
| 2 | Drop dead `Android.addSupplierFinanceEntry` hook; keep native mirroring | Verified | Native mirroring confirmed in `SyncMutationRepository.kt:656-690` (`syncTradeVoucherExpense`) |
| 3 | Keep `saving` ("الحصالة") subtracted from balance | Implemented & tested | `FinanceSummaryPolicy.summarize()` |
| 4 | Standardize month/day boundaries to local device timezone | Implemented & tested | `FinanceSummaryPolicy.localYearMonth()` / `filterForLocalMonth()` |
| 5 | Validate matching currency before computing `expectedProfit` | Implemented & tested | `InventoryProfitMath.expectedProfit()` |
| 6 | Add `<sheetView rightToLeft="1"/>` automatically for Arabic `.xlsx` exports | Implemented & tested | `NoryxXlsxWriter.createXlsxBytes(rightToLeft = true)` |

## 2. Database Schema & Safe Coexistence (`Debts.db` v23 -> Room v24)

- **15 entities mapped 1:1** in `NoryxRoomEntities.kt`:
  - Core business: `customers`, `debts`, `payments`, `settings`, `invoices`, `invoice_counter`, `finance_income`, `payment_methods`, `trade_records`.
  - Sync metadata: `sync_outbox`, `sync_received_events`, `sync_tombstones`, `sync_device_cursors`, `sync_state`, `sync_field_meta`.
- **Why live `Debts.db` stays at version 23 during migration:** Opening `Debts.db` directly with Room `SCHEMA_VERSION = 24` while legacy `DatabaseHelper` (`DB_VERSION = 23`) is active would cause a downgrade crash (`SQLiteException: Can't downgrade database from version 24 to 23`). `NoryxMigrationPreflight.verifyUpgradeOnCopy()` copies `Debts.db` atomically (fsync + rename), verifies `PRAGMA integrity_check`, runs `NoryxDatabase.MIGRATION_23_24` on the **copy**, and compares per-`userId` row counts and per-currency totals.
- **Note flagged during audit:** `DatabaseHelper.kt:441` already contains an `if (oldVersion < 24)` block even though `DB_VERSION = 23`. `MIGRATION_23_24` handles both pre- and post-currency-backfill installs idempotently.

## 3. Phased Rollout Plan

1. **Phase 1 (Complete):** Room schema v24, `MIGRATION_23_24`, pre-flight copy verifier, locked domain/export utilities, Robolectric test suite.
2. **Phase 2 (Next):** Core Ledger Compose UI behind a verification flag (Dashboard multi-currency summary, Customers list/detail, Add Debt/Payment, Invoices, Settings), backed by reactive DAOs and existing `SyncMutationRepository` as single writer.
3. **Phase 3:** Finance & Trade/POS Compose UI (including `trade.js:436` fix, removing dead `addSupplierFinanceEntry`), Reports, PDF/Thermal printing & `NoryxXlsxWriter` export wiring.
4. **Phase 4:** Live `Debts.db` Room cutover (`MIGRATION_23_24`), one-time `localStorage` (`aman_settings`) migration, removal of WebView/JS/`AndroidBridge.kt`, and staged upgrade testing.
