# تقرير إصلاح كشف الحساب وExcel — NORYX

التاريخ: 2026-12-18

## نطاق الإصلاح

تم إيقاف مسار Smart Inventory Alerts مؤقتًا، وتطبيق إصلاح مستقل على:

- تثبيت فتح كشف حساب العميل وإظهاره عند تعطل مسار العرض المخفي.
- إضافة/تفعيل كشف حركة الشركة من البيانات الظاهرة في لوحة حركة الشركة.
- فصل كشف حركة الشركة إلى جدولين مستقلين: جدول الحركات وجدول جرد الأصناف.
- إصلاح زري Excel في حركة الشركة (`exportCompanyBtn` و`exportCompanyBtn2`) عبر مسار تصدير مستقل.
- إضافة زر PDF لحركة الشركة، مع حفظه عبر Android `saveFile` أو تنزيله في المتصفح.
- تحديث cache-busting لصفحة العميل وحركة الشركة حتى لا تُستخدم نسخة WebView قديمة.

## الملفات المعدلة أو المضافة

- `app/src/main/assets/customer.html`
- `app/src/main/assets/trade-section.html`
- `app/src/main/assets/js/customer-statement-fix.js`
- `app/src/main/assets/js/company-statement-fix.js`

لم يتم تعديل `inventory-ledger.js` أو قاعدة البيانات أو نظام المزامنة أو منطق الاشتراكات.

## الاختبارات

| الاختبار | النتيجة |
|---|---|
| `node --check` لملف إصلاح كشف العميل | ناجح |
| `node --check` لملف إصلاح حركة الشركة | ناجح |
| `node --check` للملفات الأصلية `customer-profile.js` و`trade-company.js` و`xlsx-writer.js` | ناجح |
| تحقق إدراج سكربتات الإصلاح في HTML | ناجح |
| دمج الأصول داخل APK | ناجح |
| فحص عدم وجود مفاتيح خاصة أو Service Account داخل APK | ناجح |
| `assembleDebug` | ناجح |

## ناتج البناء

- الحزمة: `com.debts.android`
- `versionName`: `1.3.5`
- `versionCode`: `1035`
- نوع التوقيع: Debug — ليس توقيع Google Play الرسمي.
- SHA-256:

```text
100ef8ade0defe5a8f12664a6471966dd8bbe967b80ad8e2ace33b34598ab297
```

## ملاحظة الاختبار الميداني

تم إثبات البناء وفحص الأصول الثابتة داخل APK. اختبار الضغط الفعلي على جهاز Android يتطلب تثبيت APK وتجربة ملف العميل، كشف حركة الشركة، Excel وPDF ببيانات حقيقية/اختبارية داخل التطبيق.
