#!/usr/bin/env python3
"""Static integration checks for the Debtix multi-currency merge."""
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]
K = ROOT / "app/src/main/kotlin"
JS = ROOT / "app/src/main/assets/js"

def text(rel):
    return (ROOT / rel).read_text(encoding="utf-8")

def require(rel, *needles):
    body = text(rel)
    missing = [n for n in needles if n not in body]
    if missing:
        raise AssertionError(f"{rel}: missing {missing}")

require("app/src/main/kotlin/DatabaseHelper.kt", "currencyCode TEXT", "backfillMissingCurrencyCodes", "currencyCode IS NULL")
require("app/src/main/kotlin/com/debts/android/SyncDatabaseExtensions.kt", '"debts" to "currencyCode TEXT"', '"payments" to "currencyCode TEXT"', '"invoices" to "currencyCode TEXT"', '"finance_income" to "currencyCode TEXT"')
require("app/src/main/kotlin/com/debts/android/SyncMutationRepository.kt", '"currencyCode"', 'put("currencyCode", currencyCode)')
require("app/src/main/kotlin/com/debts/android/AndroidBridge.kt", "currencyCode:String", "currencyCode", "getAllTransactions")
require("app/src/main/kotlin/com/debts/android/NativeDataRepository.kt", "currencyCode")
require("app/src/main/kotlin/com/debts/android/NativeCurrencyFormatting.kt", "normalizeNativeCurrencyCode", "formatNativeCurrencyBalances")
for rel in ["js/debts.js", "js/finance.js", "js/payments.js", "js/trade.js", "js/trade-returns.js", "js/trade-company.js", "js/app.js"]:
    if not (JS / Path(rel).name).exists():
        raise AssertionError(f"missing {rel}")
require("app/src/main/assets/js/debts.js", "selectedCurrencyCode")
require("app/src/main/assets/js/finance.js", "selectedCurrencyCode")
require("app/src/main/assets/js/payments.js", "selectedCurrencyCode(\"paymentCurrency\")")
require("app/src/main/assets/js/app.js", "inv.currencyCode", "t2.currencyCode")
require("app/src/main/assets/js/trade.js", "selectedCurrencyCode(\"tradeCurrency\")")
require("app/src/main/assets/js/trade-returns.js", "returnRecord.currencyCode")
require("app/src/main/assets/js/trade-company.js", "record.currencyCode")
require("app/src/main/assets/js/app.js", "currency.nameAr", "function bindAmountCurrencyField", "amount-currency-symbol", "amount-currency-arrow")
for rel in ["new-debt.html", "finance-income.html", "finance-expenses.html", "finance-savings.html"]:
    require("app/src/main/assets/" + rel, "amount-currency-field", "amount-currency-select")
for rel in ["js/trade.js", "js/trade-returns.js", "js/trade-company.js"]:
    require("app/src/main/assets/" + rel, "currencyCode", "fillCurrencySelect")
for path in sorted(JS.glob("*.js")):
    subprocess.run(["node", "--check", str(path)], check=True, stdout=subprocess.DEVNULL)
print("PASS: schema, bridge, repository, sync allowlists, JS currency calls, and node syntax")
