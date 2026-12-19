package com.debts.android

import android.content.ContentValues
import android.content.Context
import android.database.Cursor
import android.database.sqlite.SQLiteDatabase
import android.database.sqlite.SQLiteOpenHelper
import android.util.Log
import java.util.Calendar
import java.util.UUID

/**
 * طبقة قاعدة البيانات المحلية (SQLite).
 *
 * كل جدول بيانات (customers, debts, payments, settings, invoices,
 * invoice_counter, payment_methods) يحمل الآن عمود userId يربط كل
 * صف بحساب Firebase الخاص بصاحبه، بحيث تكون بيانات كل مستخدم
 * معزولة بالكامل عن بيانات أي مستخدم آخر يستخدم نفس الجهاز.
 *
 * بيانات ما قبل هذا التحديث (نسخة أحادية المستخدم) لا تُحذف؛ تُنسب
 * تلقائياً إلى مستخدم مؤقت باسم LEGACY_USER_ID، ثم تُنقل مرة واحدة
 * إلى أول مستخدم يسجّل الدخول بعد الترقية عبر migrateLegacyDataToUser().
 */
class DatabaseHelper(context: Context) :
    SQLiteOpenHelper(context, "Debts.db", null, DB_VERSION) {

    companion object {
        const val DB_VERSION = 23

        /** يُستخدم لتصنيف البيانات القديمة (قبل دعم تعدد المستخدمين) حتى تُنقل لاحقاً */
        const val LEGACY_USER_ID = "legacy_single_user"
    }


    override fun onCreate(db: SQLiteDatabase) {

        db.execSQL(
            """
            CREATE TABLE customers(
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                userId TEXT NOT NULL DEFAULT '$LEGACY_USER_ID',
                name TEXT NOT NULL,
                phone TEXT,
                amount REAL DEFAULT 0,
                address TEXT,
                notes TEXT
            )
            """
        )

        db.execSQL(
            """
            CREATE TABLE debts(
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                userId TEXT NOT NULL DEFAULT '$LEGACY_USER_ID',
                customerId INTEGER,
                amount REAL,
                reason TEXT,
                date TEXT,
                discount REAL,
                time TEXT,
                dueDate TEXT,
                invoiceType TEXT,
                items TEXT,
                attachment TEXT,
                currencyCode TEXT
            )
            """
        )

        db.execSQL(
            """
            CREATE TABLE payments(
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                userId TEXT NOT NULL DEFAULT '$LEGACY_USER_ID',
                customerId INTEGER,
                amount REAL,
                reason TEXT,
                date TEXT,
                time TEXT,
                currencyCode TEXT
            )
            """
        )

        db.execSQL(
            """
            CREATE TABLE settings(
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                userId TEXT NOT NULL DEFAULT '$LEGACY_USER_ID',
                storeName TEXT,
                phone TEXT,
                currency TEXT,
                settingsJson TEXT
            )
            """
        )

        db.execSQL(
            """
                CREATE TABLE invoices(
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                userId TEXT NOT NULL DEFAULT '$LEGACY_USER_ID',
                customerName TEXT,
                customerPhone TEXT,
                amount REAL,
                date TEXT,
                status TEXT,
                invoiceNumber INTEGER,
                customerId INTEGER,
                type TEXT,
                reason TEXT,
                custSignature TEXT,
                discount REAL,
                time TEXT,
                dueDate TEXT,
                invoiceType TEXT,
                items TEXT,
                invoiceYear INTEGER,
                currencyCode TEXT
            )
            """
        )

        db.execSQL(
            """
            CREATE TABLE IF NOT EXISTS invoice_counter(
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                userId TEXT NOT NULL UNIQUE,
                lastNumber INTEGER
            )
            """
        )

        db.execSQL(
            """
            CREATE TABLE IF NOT EXISTS finance_income(
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                userId TEXT NOT NULL DEFAULT '$LEGACY_USER_ID', syncId TEXT,
                customerId INTEGER, customerSyncId TEXT, debtId INTEGER, debtSyncId TEXT,
                paymentId INTEGER, paymentSyncId TEXT, transactionId TEXT,
                amount REAL NOT NULL DEFAULT 0, currencyCode TEXT, type TEXT NOT NULL DEFAULT 'income', category TEXT NOT NULL DEFAULT 'Debt Payment',
                description TEXT, notes TEXT, goal TEXT, date TEXT, time TEXT, createdAt INTEGER NOT NULL DEFAULT 0,
                modifiedAt INTEGER NOT NULL DEFAULT 0, modifiedByDevice TEXT NOT NULL DEFAULT '', deletedAt INTEGER
            )
            """
        )

        db.execSQL(
            """
            CREATE TABLE IF NOT EXISTS payment_methods(
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                userId TEXT NOT NULL DEFAULT '$LEGACY_USER_ID',
                name TEXT,
                icon TEXT,
                logo TEXT,
                qr TEXT,
                scope TEXT,
                visible INTEGER DEFAULT 1,
                detailsJson TEXT
            )
            """
        )

        // فهارس لتسريع الاستعلامات المفلترة بـ userId
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_customers_user ON customers(userId)")
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_debts_user ON debts(userId, customerId)")
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(userId, customerId)")
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_invoices_user ON invoices(userId, customerId)")
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_paymethods_user ON payment_methods(userId)")
        db.execSQL("CREATE UNIQUE INDEX IF NOT EXISTS idx_finance_income_sync ON finance_income(userId,syncId)")
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_finance_income_payment ON finance_income(userId,paymentSyncId)")

        ensureInvoiceCounterInitialized(db, LEGACY_USER_ID)
        // The WebView can call AndroidBridge before RealtimeSyncService.onCreate.
        // Create sync metadata here as well, so the first save never sees a
        // missing syncId/customerSyncId/deletedAt column or outbox table.
        SyncSchema.ensure(db)
        backfillMissingCurrencyCodes(db)
    }


    override fun onUpgrade(db: SQLiteDatabase, oldVersion: Int, newVersion: Int) {
        db.execSQL("""
            CREATE TABLE IF NOT EXISTS finance_income(
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                userId TEXT NOT NULL DEFAULT '$LEGACY_USER_ID', syncId TEXT,
                customerId INTEGER, customerSyncId TEXT, debtId INTEGER, debtSyncId TEXT,
                paymentId INTEGER, paymentSyncId TEXT, transactionId TEXT,
                amount REAL NOT NULL DEFAULT 0, type TEXT NOT NULL DEFAULT 'income', category TEXT NOT NULL DEFAULT 'Debt Payment',
                description TEXT, notes TEXT, goal TEXT, date TEXT, time TEXT, createdAt INTEGER NOT NULL DEFAULT 0,
                modifiedAt INTEGER NOT NULL DEFAULT 0, modifiedByDevice TEXT NOT NULL DEFAULT '', deletedAt INTEGER
            )
        """.trimIndent())
        db.execSQL("CREATE UNIQUE INDEX IF NOT EXISTS idx_finance_income_sync ON finance_income(userId,syncId)")
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_finance_income_payment ON finance_income(userId,paymentSyncId)")

        if (oldVersion < 3) {
            db.execSQL(
                """
                CREATE TABLE IF NOT EXISTS debts(
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    customerId INTEGER,
                    amount REAL,
                    reason TEXT,
                    date TEXT
                )
                """
            )
        }

        if (oldVersion < 4) {
            db.execSQL(
                """
                CREATE TABLE IF NOT EXISTS payments(
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    customerId INTEGER,
                    amount REAL,
                    reason TEXT,
                    date TEXT
                )
                """
            )
        }

        if (oldVersion < 7) {
            db.execSQL(
                """
                CREATE TABLE IF NOT EXISTS settings(
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    storeName TEXT,
                    phone TEXT,
                    currency TEXT
                )
                """
            )
        }

        if (oldVersion < 8) {
            db.execSQL(
                """
                CREATE TABLE IF NOT EXISTS invoices(
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    customerName TEXT,
                    customerPhone TEXT,
                    amount REAL,
                    date TEXT,
                    status TEXT
                )
                """
            )
        }

        if (oldVersion < 9) {
            db.execSQL(
                """
                CREATE TABLE IF NOT EXISTS invoice_counter(
                    id INTEGER PRIMARY KEY,
                    lastNumber INTEGER
                )
                """
            )

            addColumnIfMissing(db, "invoices", "invoiceNumber", "INTEGER")
            addColumnIfMissing(db, "invoices", "customerId", "INTEGER")
            addColumnIfMissing(db, "invoices", "type", "TEXT")
            addColumnIfMissing(db, "invoices", "reason", "TEXT")
        }

        if (oldVersion < 10) {
            addColumnIfMissing(db, "invoices", "custSignature", "TEXT")

            db.execSQL(
                """
                CREATE TABLE IF NOT EXISTS payment_methods(
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT,
                    icon TEXT,
                    logo TEXT,
                    qr TEXT,
                    scope TEXT,
                    visible INTEGER DEFAULT 1,
                    detailsJson TEXT
                )
                """
            )
        }

        if (oldVersion < 11) {
            addColumnIfMissing(db, "customers", "address", "TEXT")
            addColumnIfMissing(db, "customers", "notes", "TEXT")
        }

        if (oldVersion < 12) {

            // --- ترقية عزل بيانات المستخدمين ---
            // نضيف عمود userId لكل الجداول القديمة بدون حذف أي بيانات موجودة،
            // وننسبها مؤقتاً لمستخدم "قديم" (LEGACY_USER_ID) إلى أن يتم نقلها
            // تلقائياً لأول مستخدم يسجّل الدخول بعد الترقية.
            addColumnIfMissing(db, "customers", "userId", "TEXT")
            addColumnIfMissing(db, "debts", "userId", "TEXT")
            addColumnIfMissing(db, "payments", "userId", "TEXT")
            addColumnIfMissing(db, "settings", "userId", "TEXT")
            addColumnIfMissing(db, "invoices", "userId", "TEXT")
            addColumnIfMissing(db, "payment_methods", "userId", "TEXT")

            // القيم الفارغة (من قبل الترقية) تُنسب لمستخدم قديم افتراضي
            db.execSQL("UPDATE customers SET userId='$LEGACY_USER_ID' WHERE userId IS NULL")
            db.execSQL("UPDATE debts SET userId='$LEGACY_USER_ID' WHERE userId IS NULL")
            db.execSQL("UPDATE payments SET userId='$LEGACY_USER_ID' WHERE userId IS NULL")
            db.execSQL("UPDATE settings SET userId='$LEGACY_USER_ID' WHERE userId IS NULL")
            db.execSQL("UPDATE invoices SET userId='$LEGACY_USER_ID' WHERE userId IS NULL")
            db.execSQL("UPDATE payment_methods SET userId='$LEGACY_USER_ID' WHERE userId IS NULL")

            // إعادة بناء جدول invoice_counter القديم (id=1 ثابت) ليصبح بمفتاح فريد لكل مستخدم
            db.execSQL(
                """
                CREATE TABLE IF NOT EXISTS invoice_counter_new(
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    userId TEXT NOT NULL UNIQUE,
                    lastNumber INTEGER
                )
                """
            )

            val oldCounterCursor = db.rawQuery("SELECT lastNumber FROM invoice_counter WHERE id=1", null)
            var legacyLastNumber = 1000
            if (oldCounterCursor.moveToFirst()) {
                legacyLastNumber = oldCounterCursor.getInt(0)
            }
            oldCounterCursor.close()

            val legacyCounterValues = ContentValues()
            legacyCounterValues.put("userId", LEGACY_USER_ID)
            legacyCounterValues.put("lastNumber", legacyLastNumber)
            db.insert("invoice_counter_new", null, legacyCounterValues)

            db.execSQL("DROP TABLE invoice_counter")
            db.execSQL("ALTER TABLE invoice_counter_new RENAME TO invoice_counter")

            db.execSQL("CREATE INDEX IF NOT EXISTS idx_customers_user ON customers(userId)")
            db.execSQL("CREATE INDEX IF NOT EXISTS idx_debts_user ON debts(userId, customerId)")
            db.execSQL("CREATE INDEX IF NOT EXISTS idx_payments_user ON payments(userId, customerId)")
            db.execSQL("CREATE INDEX IF NOT EXISTS idx_invoices_user ON invoices(userId, customerId)")
            db.execSQL("CREATE INDEX IF NOT EXISTS idx_paymethods_user ON payment_methods(userId)")
        db.execSQL("CREATE UNIQUE INDEX IF NOT EXISTS idx_finance_income_sync ON finance_income(userId,syncId)")
        db.execSQL("CREATE INDEX IF NOT EXISTS idx_finance_income_payment ON finance_income(userId,paymentSyncId)")
        }

        if (oldVersion < 13) {
            // عمود واحد يخزّن كامل إعدادات التطبيق (بيانات النشاط، هوية
            // الفاتورة، إعدادات الطباعة، طرق السداد، المظهر...) كـ JSON
            // لكل مستخدم على حدة، بدلاً من الاعتماد على localStorage في
            // WebView الذي لا يُعزل حسب المستخدم ولا يُنسخ احتياطياً.
            addColumnIfMissing(db, "settings", "settingsJson", "TEXT")
        }

        if (oldVersion < 14) {
            // خصم اختياري على الدين. كان invoices.js يقرأ txn.discount أصلاً
            // ويعرضه في الفاتورة، لكن العمود لم يكن موجوداً إطلاقاً في أي
            // من الجدولين — أي أن الميزة لم تكن مُفعَّلة فعلياً من قبل.
            addColumnIfMissing(db, "debts", "discount", "REAL")
            addColumnIfMissing(db, "invoices", "discount", "REAL")
        }

        if (oldVersion < 15) {
            // وقت العملية (وليس التاريخ فقط). نفس حالة discount أعلاه:
            // invoices.js يقرأ txn.time أصلاً لعرضه في الفاتورة، لكن لم يكن
            // يُخزَّن في أي مكان فيظهر دائماً كقيمة فارغة.
            addColumnIfMissing(db, "debts", "time", "TEXT")
            addColumnIfMissing(db, "payments", "time", "TEXT")
            addColumnIfMissing(db, "invoices", "time", "TEXT")
        }

        if (oldVersion < 16) {
            // تاريخ استحقاق الدين. اكتشاف مهم: app.js (lateCustomers,
            // debtStatusFor) وinvoices.js يعتمدان على t.dueDate/txn.dueDate
            // بالفعل لتحديد "العميل متأخر" وعرض تاريخ الاستحقاق في الفاتورة،
            // لكن هذا العمود لم يكن موجوداً إطلاقاً — أي أن حقل "تاريخ
            // الاستحقاق" في نموذج إضافة الدين لم يكن يُحفظ فعلياً منذ البداية،
            // وميزة "العميل متأخر السداد" كانت تعمل فقط بالتقدير التقريبي
            // (عدد الأيام منذ آخر عملية) بدل تاريخ استحقاق فعلي محدَّد.
            addColumnIfMissing(db, "debts", "dueDate", "TEXT")
            addColumnIfMissing(db, "invoices", "dueDate", "TEXT")
        }

        if (oldVersion < 17) {
            // نوع الفاتورة (نقدية/آجلة). نفس حالة discount/time/dueDate أعلاه
            // بالضبط: invoices.js يقرأ txn.invoiceType أصلاً ويعتمد عليه في كل
            // حسابات الفاتورة (المبلغ المدفوع، المتبقي، الرصيد بعد الفاتورة)،
            // لكن هذا العمود لم يكن موجوداً إطلاقاً ولا يُمرَّر من الواجهة —
            // فكان يُعامَل دائماً كـ "credit" (آجل) حتى عند اختيار المستخدم
            // "نقدية (مدفوعة الآن)"، ما يجعل ديناً مسدَّداً فوراً يُحتسب
            // كدين مستحق فعلياً في رصيد العميل بالكامل (خطأ مالي حقيقي).
            addColumnIfMissing(db, "debts", "invoiceType", "TEXT")
            addColumnIfMissing(db, "invoices", "invoiceType", "TEXT")
        }

        if (oldVersion < 18) {
            // أصناف الفاتورة (JSON اختياري: [{name, quantity, unitPrice, amount}]).
            // نفس حالة discount/time/dueDate/invoiceType أعلاه بالضبط: كانت
            // واجهة "إضافة دين" تجمع الأصناف فعلياً في debts.js لكن هذا
            // العمود لم يكن موجوداً إطلاقاً في أي من الجدولين، فتُفقَد
            // الأصناف المُدخَلة بالكامل ولا تصل أبداً للفاتورة.
            addColumnIfMissing(db, "debts", "items", "TEXT")
            addColumnIfMissing(db, "invoices", "items", "TEXT")
        }

        // Native-first Sync Engine migration. Non-destructive: only adds metadata,
        // creates sync tables, backfills stable UUIDs once, and preserves legacy IDs.
        if (oldVersion < 19) {
            SyncSchema.ensure(db)
        }

        // Version 21: the old tombstone primary key omitted uid, so two accounts
        // sharing one device could collide on the same entityType/recordSyncId.
        // Rebuild the small metadata table without touching business rows.
        if (oldVersion < 21) {
            db.execSQL("""
                CREATE TABLE IF NOT EXISTS sync_tombstones_v21(
                    entityType TEXT NOT NULL, recordSyncId TEXT NOT NULL, uid TEXT NOT NULL,
                    deletedAt INTEGER NOT NULL, modifiedAt INTEGER NOT NULL, eventId TEXT NOT NULL,
                    PRIMARY KEY(uid, entityType, recordSyncId)
                )
            """.trimIndent())
            db.execSQL("""
                INSERT OR REPLACE INTO sync_tombstones_v21(entityType,recordSyncId,uid,deletedAt,modifiedAt,eventId)
                SELECT entityType,recordSyncId,uid,deletedAt,modifiedAt,eventId FROM sync_tombstones
            """.trimIndent())
            db.execSQL("DROP TABLE sync_tombstones")
            db.execSQL("ALTER TABLE sync_tombstones_v21 RENAME TO sync_tombstones")
            db.execSQL("CREATE INDEX IF NOT EXISTS idx_tombstones_uid ON sync_tombstones(uid, entityType, recordSyncId)")
        }
        if (oldVersion < 22) {
            addColumnIfMissing(db, "invoices", "invoiceYear", "INTEGER")
            db.execSQL("UPDATE invoices SET invoiceYear=CAST(substr(date,1,4) AS INTEGER) WHERE invoiceYear IS NULL AND date GLOB '[0-9][0-9][0-9][0-9]*'")
        }
        if (oldVersion < 23) {
            addColumnIfMissing(db, "debts", "attachment", "TEXT")
        }
        if (oldVersion < 24) {
            addColumnIfMissing(db, "debts", "currencyCode", "TEXT")
            addColumnIfMissing(db, "payments", "currencyCode", "TEXT")
            addColumnIfMissing(db, "invoices", "currencyCode", "TEXT")
            addColumnIfMissing(db, "finance_income", "currencyCode", "TEXT")
        }
    }


    /**
     * شبكة أمان: بعض الأجهزة قد تكون ثبّتت إصداراً سابقاً من التطبيق كانت
     * فيه onCreate() تُنشئ الجداول بدون عمود invoiceType رغم أن DB_VERSION
     * كانت مضبوطة بالفعل على 17 (نفس رقم الإصدار الذي يضيف هذا العمود عبر
     * onUpgrade). بما أن SQLiteOpenHelper لا يستدعي onUpgrade() إطلاقاً إن
     * كان الرقم المخزَّن مساوياً لـ DB_VERSION الحالية، فتلك الأجهزة تبقى
     * عالقة بجدول debts/invoices ناقص العمود إلى الأبد دون ترقية إصدار
     * جديدة. نتحقق هنا في كل فتح لقاعدة البيانات (عملية رخيصة عبر
     * PRAGMA table_info) ونُصلح أي عمود ناقص تلقائياً وبأمان تام (بدون حذف
     * أي بيانات) بدل إجبار المستخدم على حذف بيانات التطبيق أو إعادة التثبيت.
     */
    override fun onOpen(db: SQLiteDatabase) {
        super.onOpen(db)

        if (db.isReadOnly) return

        addColumnIfMissing(db, "debts", "discount", "REAL")
        addColumnIfMissing(db, "debts", "time", "TEXT")
        addColumnIfMissing(db, "debts", "dueDate", "TEXT")
        addColumnIfMissing(db, "debts", "invoiceType", "TEXT")
        addColumnIfMissing(db, "debts", "items", "TEXT")
        addColumnIfMissing(db, "debts", "attachment", "TEXT")

        addColumnIfMissing(db, "invoices", "discount", "REAL")
        addColumnIfMissing(db, "invoices", "time", "TEXT")
        addColumnIfMissing(db, "invoices", "dueDate", "TEXT")
        addColumnIfMissing(db, "invoices", "invoiceType", "TEXT")
        addColumnIfMissing(db, "invoices", "items", "TEXT")
        addColumnIfMissing(db, "invoices", "invoiceYear", "INTEGER")
        addColumnIfMissing(db, "debts", "currencyCode", "TEXT")
        addColumnIfMissing(db, "payments", "currencyCode", "TEXT")
        addColumnIfMissing(db, "invoices", "currencyCode", "TEXT")
        addColumnIfMissing(db, "finance_income", "currencyCode", "TEXT")
        // Keep migrations safe for early WebView reads and old installations.
        SyncSchema.ensure(db)
        // Some releases added the currency columns through onOpen without
        // incrementing DB_VERSION, so upgrade-only backfills are insufficient.
        backfillMissingCurrencyCodes(db)
    }


    /** Fills only legacy rows without a currency; later default-currency changes never rewrite them. */
    private fun backfillMissingCurrencyCodes(db: SQLiteDatabase) {
        val tables = listOf("debts", "payments", "invoices", "finance_income")
        db.rawQuery("SELECT DISTINCT userId FROM settings", null).use { users ->
            while (users.moveToNext()) {
                val uid = users.getString(0) ?: continue
                val raw = db.rawQuery("SELECT settingsJson,currency FROM settings WHERE userId=? LIMIT 1", arrayOf(uid)).use { c ->
                    if (!c.moveToFirst()) null else {
                        val settingsJson = if (!c.isNull(0)) c.getString(0) else ""
                        val jsonCurrency = runCatching { org.json.JSONObject(settingsJson).optString("currency").takeIf { it.isNotBlank() } }.getOrNull()
                        jsonCurrency ?: if (!c.isNull(1)) c.getString(1) else null
                    }
                }
                val code = normalizeNativeCurrencyCode(raw)
                tables.forEach { table ->
                    db.update(table, ContentValues().apply { put("currencyCode", code) },
                        "userId=? AND (currencyCode IS NULL OR TRIM(currencyCode)='' OR currencyCode='UNSPECIFIED')",
                        arrayOf(uid))
                }
            }
        }
    }
    private fun addColumnIfMissing(db: SQLiteDatabase, table: String, column: String, type: String) {

        val cursor = db.rawQuery("PRAGMA table_info($table)", null)
        var exists = false
        val nameIndex = cursor.getColumnIndex("name")

        while (cursor.moveToNext()) {
            if (cursor.getString(nameIndex) == column) {
                exists = true
                break
            }
        }
        cursor.close()

        if (!exists) {
            db.execSQL("ALTER TABLE $table ADD COLUMN $column $type")
        }
    }


    /**
     * تُستدعى مرة واحدة بعد أول تسجيل دخول لمستخدم فعلي بعد ترقية قاعدة
     * البيانات لدعم تعدد المستخدمين، لنقل البيانات القديمة (LEGACY_USER_ID)
     * إليه بدلاً من فقدانها. لا تفعل شيئاً إن لم توجد بيانات قديمة، أو إن
     * كان المستخدم الحالي هو نفسه LEGACY_USER_ID.
     */
    fun migrateLegacyDataToUser(newUserId: String): Boolean {

        if (newUserId.isBlank() || newUserId == LEGACY_USER_ID) return false

        val db = writableDatabase

        return try {
            db.beginTransaction()

            val tables = arrayOf("customers", "debts", "payments", "settings", "invoices", "payment_methods", "finance_income")
            for (table in tables) {
                val values = ContentValues()
                values.put("userId", newUserId)
                db.update(table, values, "userId=?", arrayOf(LEGACY_USER_ID))
            }

            // invoice_counter لديه قيد UNIQUE على userId، فإن كان هناك عداد
            // بالفعل للمستخدم الجديد، نأخذ الرقم الأكبر بين الاثنين ونحذف القديم
            val legacyCounter = db.rawQuery(
                "SELECT lastNumber FROM invoice_counter WHERE userId=?",
                arrayOf(LEGACY_USER_ID)
            )
            var legacyLast = -1
            if (legacyCounter.moveToFirst()) legacyLast = legacyCounter.getInt(0)
            legacyCounter.close()

            if (legacyLast >= 0) {
                val newCounter = db.rawQuery(
                    "SELECT lastNumber FROM invoice_counter WHERE userId=?",
                    arrayOf(newUserId)
                )
                var newLast = -1
                if (newCounter.moveToFirst()) newLast = newCounter.getInt(0)
                newCounter.close()

                val finalLast = maxOf(legacyLast, if (newLast >= 0) newLast else 1000)

                db.delete("invoice_counter", "userId IN (?,?)", arrayOf(LEGACY_USER_ID, newUserId))

                val counterValues = ContentValues()
                counterValues.put("userId", newUserId)
                counterValues.put("lastNumber", finalLast)
                db.insert("invoice_counter", null, counterValues)
            }

            db.setTransactionSuccessful()
            true

        } catch (e: Exception) {
            false
        } finally {
            if (db.inTransaction()) db.endTransaction()
        }
    }


    private fun ensureInvoiceCounterInitialized(db: SQLiteDatabase, userId: String) {

        val c = db.rawQuery("SELECT COUNT(*) FROM invoice_counter WHERE userId=?", arrayOf(userId))
        var count = 0
        if (c.moveToFirst()) count = c.getInt(0)
        c.close()

        if (count == 0) {
            val values = ContentValues()
            values.put("userId", userId)
            values.put("lastNumber", 1000)
            db.insert("invoice_counter", null, values)
        }
    }


    // ==================== العملاء ====================

    fun addCustomer(userId: String, name: String, phone: String, amount: Double, address: String = "", notes: String = ""): Boolean {

        val values = ContentValues()
        values.put("userId", userId)
        values.put("name", name)
        values.put("phone", phone)
        values.put("amount", amount)
        values.put("address", address)
        values.put("notes", notes)

        return writableDatabase.insert("customers", null, values) != -1L
    }


    /** يضيف عميلاً ويُعيد رقم مُعرّفه الجديد (يُستخدم عند استعادة نسخة احتياطية) */
    fun addCustomerReturnId(userId: String, name: String, phone: String, amount: Double, address: String = "", notes: String = ""): Long {

        val values = ContentValues()
        values.put("userId", userId)
        values.put("name", name)
        values.put("phone", phone)
        values.put("amount", amount)
        values.put("address", address)
        values.put("notes", notes)

        return writableDatabase.insert("customers", null, values)
    }


    fun updateCustomer(userId: String, id: Int, name: String, phone: String, address: String = "", notes: String = ""): Boolean {

        val values = ContentValues()
        values.put("name", name)
        values.put("phone", phone)
        values.put("address", address)
        values.put("notes", notes)

        return writableDatabase.update(
            "customers", values, "id=? AND userId=?", arrayOf(id.toString(), userId)
        ) > 0
    }


    fun getAllCustomers(userId: String): Cursor {

        return readableDatabase.rawQuery(
            "SELECT * FROM customers WHERE userId=? AND deletedAt IS NULL ORDER BY id DESC",
            arrayOf(userId)
        )
    }


    /**
     * Reads customers and their positive outstanding balance in one query.
     * The aggregate subqueries are grouped once per customerId instead of
     * issuing a balance query from the WebView for every row.
     */
    fun getAllCustomersWithBalances(userId: String): Cursor {
        return readableDatabase.rawQuery(
            """
            SELECT c.id, c.name, c.phone, c.amount, c.address, c.notes,
                   (IFNULL(d.totalDebt, 0) - IFNULL(p.totalPaid, 0)) AS balance
            FROM customers c
            LEFT JOIN (
                SELECT customerId,
                       SUM(amount - IFNULL(discount, 0)) AS totalDebt
                FROM debts
                WHERE userId=? AND deletedAt IS NULL
                GROUP BY customerId
            ) d ON d.customerId = c.id
            LEFT JOIN (
                SELECT customerId,
                       SUM(amount) AS totalPaid
                FROM payments
                WHERE userId=? AND deletedAt IS NULL
                GROUP BY customerId
            ) p ON p.customerId = c.id
            WHERE c.userId=? AND c.deletedAt IS NULL
            ORDER BY c.id DESC
            """.trimIndent(),
            arrayOf(userId, userId, userId)
        )
    }


    /** Filters the grouped customer/balance query before returning rows. */
    fun getCustomersWithBalances(userId: String, query: String, filter: String): Cursor {
        val balanceClause = when (filter) {
            // A partial payment belongs to the paid section as well. A debtor
            // is therefore someone with an outstanding balance and no payment.
            "DEBTOR" -> "AND (IFNULL(d.totalDebt, 0) - IFNULL(p.totalPaid, 0)) > 0.01 AND IFNULL(p.totalPaid, 0) <= 0"
            "PAID" -> "AND ((IFNULL(d.totalDebt, 0) - IFNULL(p.totalPaid, 0)) <= 0.01 OR IFNULL(p.totalPaid, 0) > 0)"
            else -> ""
        }
        return readableDatabase.rawQuery(
            """
            SELECT c.id, c.name, c.phone, c.amount, c.address, c.notes,
                   (IFNULL(d.totalDebt, 0) - IFNULL(p.totalPaid, 0)) AS balance
            FROM customers c
            LEFT JOIN (
                SELECT customerId, SUM(amount - IFNULL(discount, 0)) AS totalDebt
                FROM debts WHERE userId=? AND deletedAt IS NULL GROUP BY customerId
            ) d ON d.customerId = c.id
            LEFT JOIN (
                SELECT customerId, SUM(amount) AS totalPaid
                FROM payments WHERE userId=? AND deletedAt IS NULL GROUP BY customerId
            ) p ON p.customerId = c.id
            WHERE c.userId=? AND c.deletedAt IS NULL
              AND (c.name LIKE ? OR c.phone LIKE ?)
              $balanceClause
            ORDER BY c.id DESC
            """.trimIndent(),
            arrayOf(userId, userId, userId, "%$query%", "%$query%")
        )
    }

    fun getCustomersCount(userId: String): Int {

        val c = readableDatabase.rawQuery(
            "SELECT COUNT(*) FROM customers WHERE userId=? AND deletedAt IS NULL", arrayOf(userId)
        )
        var result = 0
        if (c.moveToFirst()) result = c.getInt(0)
        c.close()
        return result
    }


    /**
     * Total outstanding debt is the sum of each customer's positive balance.
     * A customer's overpayment must never cancel another customer's debt.
     */
    fun getTotalDebt(userId: String): Double {
        val c = readableDatabase.rawQuery(
            """
            SELECT IFNULL(SUM(
                CASE WHEN (
                    IFNULL((SELECT SUM(d.amount - IFNULL(d.discount, 0))
                            FROM debts d
                            WHERE d.customerId = customers.id
                              AND d.userId = customers.userId
                              AND d.deletedAt IS NULL), 0)
                    - IFNULL((SELECT SUM(p.amount)
                              FROM payments p
                              WHERE p.customerId = customers.id
                                AND p.userId = customers.userId
                                AND p.deletedAt IS NULL), 0)
                ) > 0 THEN (
                    IFNULL((SELECT SUM(d2.amount - IFNULL(d2.discount, 0))
                            FROM debts d2
                            WHERE d2.customerId = customers.id
                              AND d2.userId = customers.userId
                              AND d2.deletedAt IS NULL), 0)
                    - IFNULL((SELECT SUM(p2.amount)
                              FROM payments p2
                              WHERE p2.customerId = customers.id
                                AND p2.userId = customers.userId
                                AND p2.deletedAt IS NULL), 0)
                ) ELSE 0 END
            ), 0)
            FROM customers
            WHERE userId=? AND deletedAt IS NULL
            """,
            arrayOf(userId)
        )
        val total = if (c.moveToFirst()) c.getDouble(0) else 0.0
        c.close()
        return total
    }


    fun getCustomer(userId: String, id: Int): Cursor {

        return readableDatabase.rawQuery(
            "SELECT * FROM customers WHERE id=? AND userId=? AND deletedAt IS NULL",
            arrayOf(id.toString(), userId)
        )
    }


    /**
     * Legacy fallback deletion is deliberately non-destructive. Native delete
     * creates the tombstone and Outbox event; if that path fails, we still hide
     * the records locally without physically deleting the customer's history.
     */
    fun deleteCustomer(userId: String, id: Int): Boolean {
        val db = writableDatabase
        val now = System.currentTimeMillis()
        val values = ContentValues().apply {
            put("deletedAt", now)
            put("modifiedAt", now)
        }
        val where = "customerId=? AND userId=?"
        val args = arrayOf(id.toString(), userId)
        db.update("invoices", values, where, args)
        db.update("debts", values, where, args)
        db.update("payments", values, where, args)
        db.update("finance_income", values, "customerId=? AND userId=?", args)
        return db.update("customers", values, "id=? AND userId=?", args) > 0
    }


    /** حذف كل بيانات المستخدم الحالي فقط (لا تمس بيانات مستخدمين آخرين) */
    fun wipeAllData(userId: String) {

        val db = writableDatabase

        db.delete("invoices", "userId=?", arrayOf(userId))
        db.delete("debts", "userId=?", arrayOf(userId))
        db.delete("payments", "userId=?", arrayOf(userId))
        db.delete("customers", "userId=?", arrayOf(userId))
        db.delete("finance_income", "userId=?", arrayOf(userId))
        db.delete("settings", "userId=?", arrayOf(userId))
        db.delete("payment_methods", "userId=?", arrayOf(userId))
        runCatching { db.delete("trade_records", "userId=?", arrayOf(userId)) }
        db.delete("sync_outbox", "uid=?", arrayOf(userId))
        db.delete("sync_received_events", "uid=?", arrayOf(userId))
        db.delete("sync_tombstones", "uid=?", arrayOf(userId))
        db.delete("sync_field_meta", "uid=?", arrayOf(userId))
        db.delete("sync_device_cursors", "uid=?", arrayOf(userId))
        db.delete("sync_state", "uid=?", arrayOf(userId))

        val values = ContentValues()
        values.put("lastNumber", 1000)

        val updated = db.update("invoice_counter", values, "userId=?", arrayOf(userId))
        if (updated == 0) {
            ensureInvoiceCounterInitialized(db, userId)
        }
    }


    // ==================== الديون والمدفوعات ====================

    fun addDebt(userId: String, customerId: Int, amount: Double, reason: String, date: String, discount: Double = 0.0, time: String = "", dueDate: String = "", invoiceType: String = "credit"): Boolean {

        val values = ContentValues()
        values.put("userId", userId)
        values.put("customerId", customerId)
        values.put("amount", amount)
        values.put("reason", reason)
        values.put("date", date)
        values.put("discount", discount)
        values.put("time", time)
        values.put("dueDate", dueDate)
        values.put("invoiceType", invoiceType)

        return writableDatabase.insert("debts", null, values) != -1L
    }


    fun addPayment(userId: String, customerId: Int, amount: Double, reason: String, date: String, time: String = "", currencyCode: String = "UNSPECIFIED"): Boolean {

        val values = ContentValues()
        values.put("userId", userId)
        values.put("customerId", customerId)
        values.put("amount", amount)
        values.put("reason", reason)
        values.put("date", date)
        values.put("time", time)

        return writableDatabase.insert("payments", null, values) != -1L
    }


    /**
     * تسجّل عملية "دفعة سداد" كاملة بشكل ذرّي (نفس نمط addDebtWithInvoice
     * أعلاه بالضبط): إدراج سجل الدفعة + إنشاء فاتورتها معاً ضمن معاملة
     * قاعدة بيانات واحدة، بدل خطوتين منفصلتين (كما كانت addPayment القديمة
     * تفعل عبر AndroidBridge: إدراج الدفعة ثم استدعاء addInvoice بشكل
     * منفصل). كانت هذه الخطوتان المنفصلتان تسمحان بوجود دفعة محفوظة بدون
     * فاتورة مقابلة إن فشلت خطوة إنشاء الفاتورة لأي سبب — ما يُنتج تفاوتاً
     * بين كشف حساب العميل (المصدر الكامل: جدولا debts و payments مباشرة)
     * وقائمة فواتيره (جدول invoices فقط). الدالة هنا تمنع ذلك تماماً.
     */
    fun addPaymentWithInvoice(
        userId: String,
        customerId: Int,
        amount: Double,
        reason: String,
        date: String,
        time: String,
        customerName: String,
        customerPhone: String,
        currencyCode: String = "UNSPECIFIED"
    ): Boolean {

        val db = writableDatabase

        db.beginTransaction()
        try {

            val paymentValues = ContentValues()
            paymentValues.put("userId", userId)
            paymentValues.put("customerId", customerId)
            paymentValues.put("amount", amount)
            paymentValues.put("reason", reason)
            paymentValues.put("date", date)
            paymentValues.put("time", time)
            paymentValues.put("currencyCode", currencyCode)

            val paymentId = db.insert("payments", null, paymentValues)
            if (paymentId == -1L) {
                throw IllegalStateException("payments insert returned -1")
            }

            val invoiceNumber = getNextInvoiceNumber(userId)

            val invoiceValues = ContentValues()
            invoiceValues.put("userId", userId)
            invoiceValues.put("customerId", customerId)
            invoiceValues.put("customerName", customerName)
            invoiceValues.put("customerPhone", customerPhone)
            invoiceValues.put("amount", amount)
            invoiceValues.put("date", date)
            invoiceValues.put("status", "مدفوعة")
            invoiceValues.put("invoiceNumber", invoiceNumber)
            invoiceValues.put("type", "payment")
            invoiceValues.put("currencyCode", currencyCode)
            invoiceValues.put("currencyCode", currencyCode)
            invoiceValues.put("reason", reason)
            invoiceValues.put("discount", 0.0)
            invoiceValues.put("time", time)
            invoiceValues.put("dueDate", "")
            invoiceValues.put("invoiceType", "credit")
            invoiceValues.put("invoiceYear", invoiceYear(date))

            val invoiceId = db.insert("invoices", null, invoiceValues)
            if (invoiceId == -1L) {
                throw IllegalStateException("invoices insert returned -1")
            }

            db.setTransactionSuccessful()
            return true

        } catch (e: Exception) {
            Log.e(
                "DatabaseHelper",
                "addPaymentWithInvoice failed (rolled back). customerId=$customerId amount=$amount date=$date",
                e
            )
            return false
        } finally {
            db.endTransaction()
        }
    }


    fun getDebts(userId: String, customerId: Int): Cursor {

        return readableDatabase.rawQuery(
            "SELECT d.* FROM debts d JOIN customers c ON c.id=d.customerId AND c.userId=d.userId WHERE d.customerId=? AND d.userId=? AND d.deletedAt IS NULL AND c.deletedAt IS NULL ORDER BY d.id DESC",
            arrayOf(customerId.toString(), userId)
        )
    }


    fun getPayments(userId: String, customerId: Int): Cursor {

        return readableDatabase.rawQuery(
            "SELECT p.* FROM payments p JOIN customers c ON c.id=p.customerId AND c.userId=p.userId WHERE p.customerId=? AND p.userId=? AND p.deletedAt IS NULL AND c.deletedAt IS NULL ORDER BY p.id DESC",
            arrayOf(customerId.toString(), userId)
        )
    }


    fun getTransactions(userId: String, customerId: Int): Cursor {

        return readableDatabase.rawQuery(
            """
            SELECT d.id AS id, d.customerId AS customerId, d.amount AS amount, d.reason AS reason,
                   d.date AS date, d.time AS time, d.modifiedAt AS modifiedAt, d.discount AS discount,
                   d.dueDate AS dueDate, d.invoiceType AS invoiceType, d.currencyCode AS currencyCode,
                   d.invoiceSyncId AS invoiceSyncId,
                   COALESCE(
                       (SELECT i.items FROM invoices i
                        WHERE i.userId=d.userId AND i.syncId=d.invoiceSyncId AND i.deletedAt IS NULL
                          AND i.items IS NOT NULL AND i.items!='' AND i.items!='[]'
                        ORDER BY i.id DESC LIMIT 1),
                       NULLIF(NULLIF(d.items, ''), '[]')
                   ) AS items,
                   (SELECT i.invoiceNumber FROM invoices i
                    WHERE i.userId=d.userId AND i.syncId=d.invoiceSyncId AND i.deletedAt IS NULL
                    ORDER BY i.id DESC LIMIT 1) AS invoiceNumber,
                   (SELECT i.invoiceYear FROM invoices i
                    WHERE i.userId=d.userId AND i.syncId=d.invoiceSyncId AND i.deletedAt IS NULL
                    ORDER BY i.id DESC LIMIT 1) AS invoiceYear,
                   (SELECT COALESCE(SUM(p.amount), 0) FROM payments p
                    WHERE p.userId=d.userId AND p.invoiceSyncId=d.invoiceSyncId AND p.deletedAt IS NULL) AS paidAmount,
                   'debt' AS type
            FROM debts d
            JOIN customers c1 ON c1.id=d.customerId AND c1.userId=d.userId
            WHERE d.customerId=? AND d.userId=? AND d.deletedAt IS NULL AND c1.deletedAt IS NULL
            UNION ALL
            SELECT p.id AS id, p.customerId AS customerId, p.amount AS amount, p.reason AS reason,
                   p.date AS date, p.time AS time, p.modifiedAt AS modifiedAt, 0 AS discount,
                   NULL AS dueDate, NULL AS invoiceType, p.currencyCode AS currencyCode,
                   NULL AS invoiceSyncId, NULL AS items, NULL AS invoiceNumber, NULL AS invoiceYear,
                   0 AS paidAmount, 'payment' AS type
            FROM payments p
            JOIN customers c2 ON c2.id=p.customerId AND c2.userId=p.userId
            WHERE p.customerId=? AND p.userId=? AND p.deletedAt IS NULL AND c2.deletedAt IS NULL


            ORDER BY date DESC, id DESC
            """,
            arrayOf(customerId.toString(), userId, customerId.toString(), userId)
        )
    }


    /**
     * نفس getTransactions أعلاه بالضبط (المصدر الكامل: جدولا debts و
     * payments مباشرة) لكن لكل عملاء المستخدم الحالي معاً بدل عميل واحد،
     * مع اسم العميل مُلحَقاً عبر JOIN — تُستخدم في صفحة التقارير حتى تعرض
     * نفس مصدر البيانات الكامل المستخدم في كشف حساب العميل تماماً، بدل
     * الاعتماد فقط على جدول invoices الذي قد لا يحوي كل عملية دائماً.
     */
    fun getAllTransactions(userId: String): Cursor {

        return readableDatabase.rawQuery(
            """
            SELECT d.id AS id, d.customerId AS customerId, c.name AS customerName,
                   d.amount AS amount, d.reason AS reason, d.date AS date, d.time AS time,
                   d.modifiedAt AS modifiedAt,
                   d.discount AS discount, d.dueDate AS dueDate, d.invoiceType AS invoiceType, d.currencyCode AS currencyCode,
                   'debt' AS type
            FROM debts d
            LEFT JOIN customers c ON c.id = d.customerId AND c.userId = d.userId
            WHERE d.userId = ? AND d.deletedAt IS NULL AND c.deletedAt IS NULL

            UNION ALL

            SELECT p.id AS id, p.customerId AS customerId, c.name AS customerName,
                   p.amount AS amount, p.reason AS reason, p.date AS date, p.time AS time,
                   p.modifiedAt AS modifiedAt,
                   0 AS discount, NULL AS dueDate, NULL AS invoiceType, p.currencyCode AS currencyCode,
                   'payment' AS type
            FROM payments p
            LEFT JOIN customers c ON c.id = p.customerId AND c.userId = p.userId
            WHERE p.userId = ? AND p.deletedAt IS NULL AND c.deletedAt IS NULL

            ORDER BY date DESC, id DESC
            """,
            arrayOf(userId, userId)
        )
    }

    /** Read-only check used by the local onboarding reminder; customers and catalog rows do not count as transactions. */
    fun hasAnyRecordedOperation(userId: String): Boolean {
        if (userId.isBlank()) return false
        return try {
            readableDatabase.rawQuery(
                """
                SELECT
                    EXISTS(SELECT 1 FROM debts WHERE userId=? AND deletedAt IS NULL)
                    OR EXISTS(SELECT 1 FROM payments WHERE userId=? AND deletedAt IS NULL)
                    OR EXISTS(SELECT 1 FROM invoices WHERE userId=? AND deletedAt IS NULL)
                    OR EXISTS(SELECT 1 FROM finance_income WHERE userId=? AND deletedAt IS NULL)
                    OR EXISTS(SELECT 1 FROM trade_records WHERE userId=? AND deletedAt IS NULL
                        AND entityType IN ('sales','purchases','returns','invoices','movements','vouchers','companyMovements'))
                """.trimIndent(),
                arrayOf(userId, userId, userId, userId, userId)
            ).use { cursor -> cursor.moveToFirst() && cursor.getInt(0) != 0 }
        } catch (_: Throwable) {
            false
        }
    }

    /** Aggregate for NativeReportsActivity using the existing yyyy/MM/dd contract. */
    fun getReportSummary(userId: String, fromDate: String, toDate: String): NativeReportSummary {
        val cursor = readableDatabase.rawQuery(
            """
            SELECT
                COALESCE(SUM(CASE WHEN type = 'debt' THEN amount - discount ELSE 0 END), 0) AS debtTotal,
                COALESCE(SUM(CASE WHEN type = 'payment' THEN amount ELSE 0 END), 0) AS paymentTotal,
                SUM(CASE WHEN type = 'debt' THEN 1 ELSE 0 END) AS debtCount,
                SUM(CASE WHEN type = 'payment' THEN 1 ELSE 0 END) AS paymentCount
            FROM (
                SELECT d.amount AS amount, COALESCE(d.discount, 0) AS discount,
                       d.date AS date, 'debt' AS type
                FROM debts d
                LEFT JOIN customers c ON c.id = d.customerId AND c.userId = d.userId
                WHERE d.userId = ? AND d.deletedAt IS NULL AND c.deletedAt IS NULL
                  AND d.date >= ? AND d.date <= ?
                UNION ALL
                SELECT p.amount AS amount, 0 AS discount,
                       p.date AS date, 'payment' AS type
                FROM payments p
                LEFT JOIN customers c ON c.id = p.customerId AND c.userId = p.userId
                WHERE p.userId = ? AND p.deletedAt IS NULL AND c.deletedAt IS NULL
                  AND p.date >= ? AND p.date <= ?
            )
            """.trimIndent(),
            arrayOf(userId, fromDate, toDate, userId, fromDate, toDate)
        )
        return cursor.use {
            if (!it.moveToFirst()) return@use NativeReportSummary()
            NativeReportSummary(
                debtByCurrency = mapOf("UNSPECIFIED" to it.getDouble(it.getColumnIndexOrThrow("debtTotal"))),
                paymentByCurrency = mapOf("UNSPECIFIED" to it.getDouble(it.getColumnIndexOrThrow("paymentTotal"))),
                debtCount = it.getInt(it.getColumnIndexOrThrow("debtCount")),
                paymentCount = it.getInt(it.getColumnIndexOrThrow("paymentCount"))
            )
        }
    }


    fun getCustomerBalance(userId: String, customerId: Int): Double {
        val visible = readableDatabase.rawQuery(
            "SELECT 1 FROM customers WHERE id=? AND userId=? AND deletedAt IS NULL LIMIT 1",
            arrayOf(customerId.toString(), userId)
        )
        val isVisible = visible.moveToFirst()
        visible.close()
        if (!isVisible) return 0.0

        val c = readableDatabase.rawQuery(
            """
            SELECT
            IFNULL((SELECT SUM(amount - IFNULL(discount, 0)) FROM debts WHERE customerId=? AND userId=? AND deletedAt IS NULL), 0)
            -
            IFNULL((SELECT SUM(amount) FROM payments WHERE customerId=? AND userId=? AND deletedAt IS NULL), 0)
            """,
            arrayOf(customerId.toString(), userId, customerId.toString(), userId)
        )
        var total = 0.0
        if (c.moveToFirst()) total = c.getDouble(0)
        c.close()
        return total
    }


    // ==================== الفواتير ====================

    /** @Synchronized: قراءة الرقم الحالي وزيادته عملية غير ذرّية (Read-Then-Write)
      * — بدون قفل هنا، ضغطتان سريعتان متتاليتان (أو نداءان متزامنان) على
      * حفظ فاتورة يمكن أن يقرآ نفس الرقم فيُصدرا نفس رقم الفاتورة لعميلين
      * مختلفين (Race Condition حقيقية). القفل يجعل العملية بأكملها ذرّية. */
    @Synchronized
    fun getNextInvoiceNumber(userId: String): Int {

        val db = writableDatabase
        ensureInvoiceCounterInitialized(db, userId)

        val c = db.rawQuery("SELECT lastNumber FROM invoice_counter WHERE userId=?", arrayOf(userId))
        var lastNumber = 1000
        if (c.moveToFirst()) lastNumber = c.getInt(0)
        c.close()

        val nextNumber = lastNumber + 1

        val values = ContentValues()
        values.put("lastNumber", nextNumber)
        db.update("invoice_counter", values, "userId=?", arrayOf(userId))

        return nextNumber
    }


    fun getCurrentInvoiceNumber(userId: String): Int {

        ensureInvoiceCounterInitialized(writableDatabase, userId)

        val c = readableDatabase.rawQuery("SELECT lastNumber FROM invoice_counter WHERE userId=?", arrayOf(userId))
        var lastNumber = 1000
        if (c.moveToFirst()) lastNumber = c.getInt(0)
        c.close()
        return lastNumber
    }

    private fun invoiceYear(date: String): Int {
        return date.take(4).toIntOrNull() ?: Calendar.getInstance().get(Calendar.YEAR)
    }


    fun addInvoice(userId: String, customerId: Int, customerName: String, customerPhone: String, amount: Double, date: String, status: String, type: String, reason: String, discount: Double = 0.0, time: String = "", dueDate: String = "", invoiceType: String = "credit"): Boolean {

        val invoiceNumber = getNextInvoiceNumber(userId)

        val values = ContentValues()
        values.put("userId", userId)
        values.put("customerId", customerId)
        values.put("customerName", customerName)
        values.put("customerPhone", customerPhone)
        values.put("amount", amount)
        values.put("date", date)
        values.put("status", status)
        values.put("invoiceNumber", invoiceNumber)
        values.put("type", type)
        values.put("reason", reason)
        values.put("discount", discount)
        values.put("time", time)
        values.put("dueDate", dueDate)
        values.put("invoiceType", invoiceType)
        values.put("invoiceYear", invoiceYear(date))

        return writableDatabase.insert("invoices", null, values) != -1L
    }


    /**
     * تسجّل عملية "إضافة دين" كاملة بشكل ذرّي (Atomic): إدراج سجل الدين +
     * إنشاء فاتورته + (في حال كانت العملية نقدية) تسجيل دفعة فورية معادِلة
     * — كل ذلك ضمن معاملة قاعدة بيانات واحدة (Transaction). إن فشلت أي
     * خطوة تُلغى كل الخطوات الأخرى تلقائياً (Rollback)، فلا يمكن أبداً أن
     * ينتهي الأمر بدين محفوظ بدون فاتورة، أو فاتورة بدون دين مقابل، أو
     * دفعة نقدية بدون الدين الذي تعادله.
     *
     * تُعيد true فقط إذا نجحت كل الخطوات ونُفِّذت المعاملة فعلياً.
     * أي استثناء (مثل عمود مفقود في قاعدة البيانات) يُسجَّل بالتفصيل في
     * Logcat (بدون أي بيانات حساسة) ليسهل تشخيصه، ثم تُعاد false ليعرض
     * JavaScript رسالة الفشل الحالية دون أي تغيير في سلوك الواجهة.
     */
    fun addDebtWithInvoice(
        userId: String,
        customerId: Int,
        amount: Double,
        reason: String,
        date: String,
        discount: Double,
        time: String,
        dueDate: String,
        invoiceType: String,
        customerName: String,
        customerPhone: String,
        // أصناف الفاتورة (JSON اختياري، فارغ إن لم تُستخدم عدة أصناف).
        itemsJson: String = "",
        currencyCode: String = "UNSPECIFIED"
    ): Boolean {

        val db = writableDatabase
        val isCash = invoiceType == "cash"

        db.beginTransaction()
        try {

            val debtValues = ContentValues()
            debtValues.put("userId", userId)
            debtValues.put("customerId", customerId)
            debtValues.put("amount", amount)
            debtValues.put("reason", reason)
            debtValues.put("date", date)
            debtValues.put("discount", discount)
            debtValues.put("time", time)
            debtValues.put("dueDate", dueDate)
            debtValues.put("invoiceType", invoiceType)
            debtValues.put("items", itemsJson)

            val debtId = db.insert("debts", null, debtValues)
            if (debtId == -1L) {
                throw IllegalStateException("debts insert returned -1")
            }

            val invoiceNumber = getNextInvoiceNumber(userId)

            val invoiceValues = ContentValues()
            invoiceValues.put("userId", userId)
            invoiceValues.put("customerId", customerId)
            invoiceValues.put("customerName", customerName)
            invoiceValues.put("customerPhone", customerPhone)
            invoiceValues.put("amount", amount)
            invoiceValues.put("date", date)
            invoiceValues.put("status", if (isCash) "مدفوعة" else "مستحق")
            invoiceValues.put("invoiceNumber", invoiceNumber)
            invoiceValues.put("type", "debt")
            invoiceValues.put("reason", reason)
            invoiceValues.put("discount", discount)
            invoiceValues.put("time", time)
            invoiceValues.put("dueDate", dueDate)
            invoiceValues.put("invoiceType", invoiceType)
            invoiceValues.put("items", itemsJson)
            invoiceValues.put("currencyCode", currencyCode)
            invoiceValues.put("invoiceYear", invoiceYear(date))

            val invoiceId = db.insert("invoices", null, invoiceValues)
            if (invoiceId == -1L) {
                throw IllegalStateException("invoices insert returned -1")
            }

            // إصلاح سابق محفوظ كما هو: عملية نقدية تُسجَّل كدفعة فورية معادِلة
            // فور إنشاء الدين حتى لا يبقى مبلغها ضمن رصيد العميل المستحق.
            if (isCash) {
                val netValue = (amount - discount).coerceAtLeast(0.0)
                if (netValue > 0.0) {
                    val paymentValues = ContentValues()
                    paymentValues.put("userId", userId)
                    paymentValues.put("customerId", customerId)
                    paymentValues.put("amount", netValue)
                    paymentValues.put("reason", "سداد فوري (نقدية) - $reason".trim(' ', '-'))
                    paymentValues.put("date", date)
                    paymentValues.put("time", time)

                    val paymentId = db.insert("payments", null, paymentValues)
                    if (paymentId == -1L) {
                        throw IllegalStateException("payments insert returned -1")
                    }
                }
            }

            db.setTransactionSuccessful()
            return true

        } catch (e: Exception) {
            Log.e(
                "DatabaseHelper",
                "addDebtWithInvoice failed (rolled back). customerId=$customerId amount=$amount " +
                    "discount=$discount date=$date dueDate=$dueDate invoiceType=$invoiceType",
                e
            )
            return false
        } finally {
            db.endTransaction()
        }
    }


    fun getInvoicesForCustomer(userId: String, customerId: Int): Cursor {

        return readableDatabase.rawQuery(
            """
            SELECT i.*,
                   COALESCE(
                       (SELECT d.id FROM debts d WHERE d.userId=i.userId AND d.invoiceSyncId=i.syncId AND d.deletedAt IS NULL ORDER BY d.id DESC LIMIT 1),
                       (SELECT p.id FROM payments p WHERE p.userId=i.userId AND p.invoiceSyncId=i.syncId AND p.deletedAt IS NULL ORDER BY p.id DESC LIMIT 1),
                       -1
                   ) AS transactionId
            FROM invoices i
            JOIN customers c ON c.id=i.customerId AND c.userId=i.userId
            WHERE i.customerId=? AND i.userId=? AND i.deletedAt IS NULL AND c.deletedAt IS NULL
            ORDER BY i.id DESC
            """.trimIndent(),
            arrayOf(customerId.toString(), userId)
        )
    }


    fun getInvoices(userId: String): Cursor {

        return readableDatabase.rawQuery(
            """
            SELECT i.*,
                   COALESCE(
                       (SELECT d.id FROM debts d WHERE d.userId=i.userId AND d.invoiceSyncId=i.syncId AND d.deletedAt IS NULL ORDER BY d.id DESC LIMIT 1),
                       (SELECT p.id FROM payments p WHERE p.userId=i.userId AND p.invoiceSyncId=i.syncId AND p.deletedAt IS NULL ORDER BY p.id DESC LIMIT 1),
                       -1
                   ) AS transactionId
            FROM invoices i
            JOIN customers c ON c.id=i.customerId AND c.userId=i.userId
            WHERE i.userId=? AND i.deletedAt IS NULL AND c.deletedAt IS NULL
            ORDER BY i.id DESC
            """.trimIndent(),
            arrayOf(userId)
        )
    }


    /** F7 invoice-list query: explicit projection and SQL-side search. */
    fun searchInvoices(userId: String, query: String): Cursor {
        val pattern = "%$query%"
        return readableDatabase.rawQuery(
            """
            SELECT i.id, i.invoiceNumber, i.customerName, i.amount, i.date, i.status,
                   i.reason, i.type, i.discount, i.dueDate, i.invoiceType, i.custSignature, i.currencyCode
            FROM invoices i
            JOIN customers c ON c.id=i.customerId AND c.userId=i.userId
            WHERE i.userId=? AND i.deletedAt IS NULL AND c.deletedAt IS NULL
              AND (?='' OR i.invoiceNumber LIKE ? OR i.customerName LIKE ?
                   OR i.status LIKE ? OR i.date LIKE ?)
            ORDER BY i.id DESC
            """.trimIndent(),
            arrayOf(userId, query, pattern, pattern, pattern, pattern)
        )
    }

    fun getInvoiceByNumber(userId: String, number: Int): Cursor {

        return readableDatabase.rawQuery(
            "SELECT i.* FROM invoices i JOIN customers c ON c.id=i.customerId AND c.userId=i.userId WHERE i.invoiceNumber=? AND i.userId=? AND i.deletedAt IS NULL AND c.deletedAt IS NULL",
            arrayOf(number.toString(), userId)
        )
    }


    fun saveInvoiceSignature(userId: String, invoiceId: Int, signature: String?): Boolean {

        val values = ContentValues()
        if (signature.isNullOrEmpty()) {
            values.putNull("custSignature")
        } else {
            values.put("custSignature", signature)
        }

        return writableDatabase.update(
            "invoices", values, "id=? AND userId=? AND deletedAt IS NULL", arrayOf(invoiceId.toString(), userId)
        ) > 0
    }


    /**
     * تُستخدم فقط أثناء استعادة نسخة احتياطية: تُدرج سجل فاتورة كما هو
     * (بنفس رقم الفاتورة الأصلي والتوقيع) دون توليد رقم جديد كما تفعل
     * addInvoice() العادية، ثم تُحدّث عدّاد الفواتير للمستخدم بحيث لا
     * تتكرر هذه الأرقام مع فواتير جديدة تُنشأ لاحقاً.
     */
    fun restoreInvoice(
        userId: String,
        customerId: Int,
        customerName: String,
        customerPhone: String,
        amount: Double,
        date: String,
        status: String,
        invoiceNumber: Int,
        type: String,
        reason: String,
        signature: String?
    ): Boolean {

        val db = writableDatabase
        val now = System.currentTimeMillis()
        val customerSyncId = db.rawQuery(
            "SELECT syncId FROM customers WHERE id=? AND userId=? LIMIT 1",
            arrayOf(customerId.toString(), userId)
        ).use { c -> if (c.moveToFirst()) c.getString(0) ?: "" else "" }
        val linked = db.rawQuery(
            """
            SELECT id,syncId FROM invoices
            WHERE userId=? AND customerId=? AND amount=? AND date=? AND type=? AND deletedAt IS NULL
            ORDER BY id DESC LIMIT 1
            """.trimIndent(),
            arrayOf(userId, customerId.toString(), amount.toString(), date, type)
        ).use { c -> if (c.moveToFirst()) Pair(c.getLong(0), c.getString(1) ?: "") else null }
        val invoiceSyncId = linked?.second?.ifBlank { UUID.randomUUID().toString() } ?: UUID.randomUUID().toString()
        val values = ContentValues().apply {
            put("userId", userId); put("syncId", invoiceSyncId); put("customerId", customerId)
            put("customerSyncId", customerSyncId); put("customerName", customerName); put("customerPhone", customerPhone)
            put("amount", amount); put("date", date); put("status", status); put("invoiceNumber", invoiceNumber)
            put("type", type); put("reason", reason); put("modifiedAt", now)
            if (signature.isNullOrEmpty()) putNull("custSignature") else put("custSignature", signature)
        }
        val saved = if (linked != null) {
            db.update("invoices", values, "id=? AND userId=?", arrayOf(linked.first.toString(), userId)) == 1
        } else {
            db.insert("invoices", null, values) != -1L
        }
        if (!saved) return false

        // Connect the restored invoice to the most recent matching debt/payment.
        val table = if (type == "payment") "payments" else "debts"
        db.execSQL(
            "UPDATE $table SET invoiceSyncId=?, customerSyncId=COALESCE(NULLIF(customerSyncId,''), ?) WHERE userId=? AND customerId=? AND amount=? AND date=? AND deletedAt IS NULL AND (invoiceSyncId IS NULL OR invoiceSyncId='')",
            arrayOf(invoiceSyncId, customerSyncId, userId, customerId.toString(), amount.toString(), date)
        )
        ensureInvoiceCounterInitialized(db, userId)
        db.execSQL(
            "UPDATE invoice_counter SET lastNumber = MAX(lastNumber, ?) WHERE userId=?",
            arrayOf<Any>(invoiceNumber, userId)
        )
        return true
    }


    /**
     * فحص سلامة قاعدة البيانات بعد الاستعادة: يُشغّل PRAGMA integrity_check
     * الخاص بـ SQLite نفسه، ويُرجع أيضاً عدد الصفوف لكل جدول لدى المستخدم
     * الحالي، حتى تتحقق الواجهة أن الاستعادة تمّت دون فقدان بيانات.
     */
    fun checkIntegrity(userId: String): Map<String, Any> {

        val db = readableDatabase

        val result = mutableMapOf<String, Any>()

        val integrityCursor = db.rawQuery("PRAGMA integrity_check", null)
        var integrityOk = false
        if (integrityCursor.moveToFirst()) {
            integrityOk = integrityCursor.getString(0) == "ok"
        }
        integrityCursor.close()
        result["integrityOk"] = integrityOk

        val tables = arrayOf("customers", "debts", "payments", "invoices", "payment_methods", "finance_income", "sync_outbox", "sync_received_events", "sync_tombstones")
        for (table in tables) {
            val key = if (table.startsWith("sync_")) "uid" else "userId"
            val c = db.rawQuery("SELECT COUNT(*) FROM $table WHERE $key=?", arrayOf(userId))
            var count = 0
            if (c.moveToFirst()) count = c.getInt(0)
            c.close()
            result[table] = count
        }

        result["orphanDebts"] = db.rawQuery(
            "SELECT COUNT(*) FROM debts d WHERE d.userId=? AND d.deletedAt IS NULL AND NOT EXISTS (SELECT 1 FROM customers c WHERE c.userId=d.userId AND c.id=d.customerId AND c.deletedAt IS NULL)",
            arrayOf(userId)
        ).use { if (it.moveToFirst()) it.getInt(0) else 0 }
        result["orphanPayments"] = db.rawQuery(
            "SELECT COUNT(*) FROM payments p WHERE p.userId=? AND p.deletedAt IS NULL AND NOT EXISTS (SELECT 1 FROM customers c WHERE c.userId=p.userId AND c.id=p.customerId AND c.deletedAt IS NULL)",
            arrayOf(userId)
        ).use { if (it.moveToFirst()) it.getInt(0) else 0 }
        result["orphanFinanceIncome"] = db.rawQuery(
            "SELECT COUNT(*) FROM finance_income f WHERE f.userId=? AND f.deletedAt IS NULL AND f.customerId IS NOT NULL AND NOT EXISTS (SELECT 1 FROM customers c WHERE c.userId=f.userId AND c.id=f.customerId AND c.deletedAt IS NULL)",
            arrayOf(userId)
        ).use { if (it.moveToFirst()) it.getInt(0) else 0 }

        return result
    }


    // ==================== طرق السداد ====================

    fun addPaymentMethod(userId: String, name: String, icon: String, logo: String, qr: String, scope: String, visible: Boolean, detailsJson: String): Boolean {

        val values = ContentValues()
        values.put("userId", userId)
        values.put("name", name)
        values.put("icon", icon)
        values.put("logo", logo)
        values.put("qr", qr)
        values.put("scope", scope)
        values.put("visible", if (visible) 1 else 0)
        values.put("detailsJson", detailsJson)

        return writableDatabase.insert("payment_methods", null, values) != -1L
    }


    fun getPaymentMethods(userId: String): Cursor {

        return readableDatabase.rawQuery(
            "SELECT * FROM payment_methods WHERE userId=? AND visible=1 ORDER BY id ASC",
            arrayOf(userId)
        )
    }


    // ==================== الإعدادات / بيانات النشاط ====================

    fun saveSettings(userId: String, storeName: String, phone: String, currency: String): Boolean {

        // نحافظ على settingsJson الحالي إن وُجد (هذه الدالة القديمة تُحدّث
        // فقط الحقول الثلاثة الأساسية ولا يجب أن تمحو باقي الإعدادات)
        val existingJson = getSettingsBlob(userId)

        val values = ContentValues()
        values.put("userId", userId)
        values.put("storeName", storeName)
        values.put("phone", phone)
        values.put("currency", currency)
        if (existingJson != null) values.put("settingsJson", existingJson)

        writableDatabase.delete("settings", "userId=?", arrayOf(userId))

        return writableDatabase.insert("settings", null, values) != -1L
    }


    fun getSettings(userId: String): Cursor {

        return readableDatabase.rawQuery(
            "SELECT * FROM settings WHERE userId=? LIMIT 1",
            arrayOf(userId)
        )
    }


    /**
     * تخزّن/تسترجع كامل إعدادات التطبيق (بيانات النشاط، هوية الفاتورة،
     * إعدادات الطباعة، طرق السداد، المظهر...) كنص JSON واحد لكل مستخدم.
     * تُستخدم من صفحات الإعدادات في الواجهة (settings.js وغيرها) بدلاً
     * من الاعتماد على localStorage غير المعزول وغير الدائم.
     */
    fun saveSettingsBlob(userId: String, json: String): Boolean {

        val db = writableDatabase

        val existing = db.rawQuery("SELECT id FROM settings WHERE userId=?", arrayOf(userId))
        val exists = existing.moveToFirst()
        existing.close()

        val values = ContentValues()
        values.put("settingsJson", json)

        return if (exists) {
            db.update("settings", values, "userId=?", arrayOf(userId)) > 0
        } else {
            values.put("userId", userId)
            db.insert("settings", null, values) != -1L
        }
    }


    fun getSettingsBlob(userId: String): String? {

        val c = readableDatabase.rawQuery(
            "SELECT settingsJson FROM settings WHERE userId=? LIMIT 1",
            arrayOf(userId)
        )

        var json: String? = null

        if (c.moveToFirst()) {
            val idx = c.getColumnIndex("settingsJson")
            if (idx != -1 && !c.isNull(idx)) json = c.getString(idx)
        }

        c.close()

        return json
    }
}
