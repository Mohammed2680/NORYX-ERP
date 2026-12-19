# قائمة الملفات المعدلة وسبب التعديل

## الواجهة والJavaScript

- `app/src/main/assets/dashboard.html`, `customers.html`, `customer.html`, `finance.html`, `new-debt.html`: بطاقات العملات الخاصة بكل صفحة دون خلط المصادر.
- `app/src/main/assets/js/app.js`: كتالوج العملة، العملة الفعالة، التقارير، النسخ والاستعادة، وتمرير العملة.
- `debts.js`, `finance.js`, `invoices.js`, `payments.js`: اختيار وعرض وحفظ العملة في الدين والمالية والفاتورة والدفع.
- `trade.js`, `trade-returns.js`, `trade-company.js`: تمرير العملة إلى البيع والمرتجع وسند القبض.
- `auth.js`, `settings.js`, `countries.js`: الدولة/العملة أثناء إنشاء الحساب والإعدادات والبيانات التجريبية.
- `dashboard-currency-carousel.js`, `multi-currency-debt-carousel.js`, وCSS المقابل: بطاقات السحب الأفقي حسب أرصدة كل نطاق.

## Kotlin/SQLite/Sync

- `DatabaseHelper.kt`: schema v24، أعمدة العملة، backfill آمن، واستعلامات السجلات متعددة العملات.
- `AndroidBridge.kt`: معاملات العملة في bridge، إخراج السجلات، التقارير وPDF، والاستعادة.
- `SyncMutationRepository.kt`: تخزين currencyCode في SQLite وpayload/outbox وعمليات الإضافة/التعديل/الاستعادة.
- `SyncDatabaseExtensions.kt`: ضمان أعمدة العملة على الأجهزة القديمة.
- `NativeDataRepository.kt`: mapping للعملة مع fallback آمن للسجلات القديمة.
- `NativeCurrencyFormatting.kt`: تطبيع الرموز وتنسيق أرصدة العملات.
- `NativeCustomerDetailsActivity.kt`, `NativeDashboardActivity.kt`: فصل أرصدة العميل ولوحة المعلومات حسب العملة.

## أدوات وتقارير

- `tools/verify_multicurrency.py`: فحوص ثابتة قابلة لإعادة التشغيل.
- `MULTI_CURRENCY_AUDIT_AR.md`: تقرير التدقيق.
- `MIGRATION_COMPATIBILITY_AR.md`: تقرير الترحيل والتوافق.
- `TEST_RESULTS_AR.md`: نتائج الاختبارات والبناء والتوقيع.
