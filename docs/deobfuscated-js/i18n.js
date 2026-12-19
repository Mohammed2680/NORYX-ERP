!(function() {
  'use strict'; function _0x145875() {
    try {
      const _0x1d9988=navigator.languages&&navigator.languages[0]||navigator.language||navigator.userLanguage||'en'; return'ar'===String(_0x1d9988).toLowerCase().split(/[-_]/)[0]?'ar':'en';
    }
    catch(_0xbe4659) {
      return'en';
    }
  }
  let _0x441286=(function() {
    try {
      let _0x1c65ea=null; undefined!==window.Android&&"function"==typeof window.Android["getAppSettings"]?_0x1c65ea=window.Android["getAppSettings"]():window.localStorage&&(_0x1c65ea=window.localStorage["getItem"]('aman_settings')); const _0x49b498=JSON.parse(_0x1c65ea||'{}').language; if('ar'===_0x49b498||'en'===_0x49b498)return _0x49b498;
    }
    catch(_0x58d1f9) {
    }
    return _0x145875();
  }
  ()), _0x1ae62d='ar'===_0x441286?'rtl':"ltr"; const _0x55d654= {
    'common': {
      'save': {
        'ar':"حفظ", 'en':'Save'
      }, 'cancel': {
        'ar':"إلغاء", 'en':"Cancel"
      }, 'delete': {
        'ar':"حذف", 'en':'Delete'
      }, 'edit': {
        'ar':"تعديل", 'en':"Edit"
      }, 'add': {
        'ar':"إضافة", 'en':'Add'
      }, 'confirm': {
        'ar':'تأكيد', 'en':"Confirm"
      }, 'back': {
        'ar':'رجوع', 'en':"Back"
      }, 'search': {
        'ar':"بحث", 'en':"Search"
      }, 'print': {
        'ar':'طباعة', 'en':"Print"
      }, 'loading': {
        'ar':"جارٍ التحميل...", 'en':'Loading...'
      }, 'success': {
        'ar':"تم بنجاح", 'en':"Success"
      }, 'error': {
        'ar':"حدث خطأ", 'en':"An error occurred"
      }, 'yes': {
        'ar':'نعم', 'en':"Yes"
      }, 'no': {
        'ar':'لا', 'en':'No'
      }, 'ok': {
        'ar':"حسناً", 'en':'OK'
      }, 'close': {
        'ar':'إغلاق', 'en':'Close'
      }, 'none': {
        'ar':'—', 'en':'—'
      }, 'copy': {
        'ar':'نسخ', 'en':"Copy"
      }, 'share': {
        'ar':'مشاركة', 'en':"Share"
      }, 'download': {
        'ar':"تنزيل", 'en':'Download'
      }, 'pdf': {
        'ar':"تنزيل PDF", 'en':"Download PDF"
      }, 'word': {
        'ar':"تنزيل Word", 'en':"Download Word"
      }, 'filter': {
        'ar':"تصفية", 'en':"Filter"
      }, 'appName': {
        'ar':"نوريكس", 'en':'Noryx'
      }
    }, 'nav': {
      'home': {
        'ar':'الرئيسية', 'en':"Home"
      }, 'customers': {
        'ar':"العملاء", 'en':"Customers"
      }, 'add': {
        'ar':"إضافة", 'en':"Add"
      }, 'reports': {
        'ar':"التقارير", 'en':"Reports"
      }, 'settings': {
        'ar':'الإعدادات', 'en':"Settings"
      }
    }, 'login': {
      'appSubtitle': {
        'ar':'بياناتك\x20المالية\x20معك\x20أينما\x20كنت.\x20مزامنة\x20سحابية\x20فورية\x20وربط\x20غير\x20محدود\x20للأجهزة.', 'en':"Your financial data wherever you are. Instant cloud sync and unlimited device linking."
      }, 'tabLogin': {
        'ar':"تسجيل الدخول", 'en':"Log In"
      }, 'tabSignup': {
        'ar':"إنشاء حساب", 'en':"Sign Up"
      }, 'email': {
        'ar':"البريد الإلكتروني", 'en':"Email"
      }, 'password': {
        'ar':"كلمة المرور", 'en':'Password'
      }, 'rememberMe': {
        'ar':"تذكرني", 'en':"Remember me"
      }, 'forgotPassword': {
        'ar':"نسيت كلمة المرور؟", 'en':"Forgot password?"
      }, 'loginBtn': {
        'ar':"تسجيل الدخول", 'en':"Log In"
      }, 'shopName': {
        'ar':"اسم النشاط / المتجر", 'en':"Business / shop name"
      }, 'shopPlaceholder': {
        'ar':"مثال: محل الأمانة للتجارة", 'en':'e.g.\x20Al-Amana\x20Trading\x20Store'
      }, 'signupBtn': {
        'ar':"إنشاء حساب ومزامنة البيانات", 'en':"Create account & sync data"
      }, 'linkDevicesTitle': {
        'ar':"ربط الأجهزة", 'en':'Link\x20devices'
      }, 'linkDevicesDesc': {
        'ar':"عند إنشاء الحساب، سيتم تشفير بيانات ديونك ومزامنتها بأمان عبر السحابة لتتمكن من الوصول إليها من أجهزتك المختلفة.", 'en':"When you create your account, your debts are encrypted and synced to the cloud so you can access them from any device."
      }, 'orVia': {
        'ar':'أو\x20عبر', 'en':"or via"
      }, 'google': {
        'ar':"جوجل", 'en':'Google'
      }, 'fingerprintLogin': {
        'ar':'الدخول\x20بالبصمة', 'en':"Login with fingerprint"
      }, 'badgeCertified': {
        'ar':"تسجيل دخول آمن عبر Google", 'en':"Secure sign-in with Google"
      }, 'badgeEncryption': {
        'ar':"حماية متقدمة لبياناتك", 'en':"Advanced data protection"
      }
    }, 'dashboard': {
      'totalDue': {
        'ar':"إجمالي الديون المستحقة", 'en':"Total outstanding debts"
      }, 'synced': {
        'ar':"تمت المزامنة", 'en':"Synced"
      }, 'customersCount': {
        'ar':"عدد العملاء", 'en':'Customers'
      }, 'paidToday': {
        'ar':"المدفوع اليوم", 'en':'Paid\x20today'
      }, 'lateAccounts': {
        'ar':"حسابات متأخرة", 'en':"Overdue accounts"
      }, 'remaining': {
        'ar':'المتبقي\x20تحصيله', 'en':'Remaining\x20to\x20collect'
      }, 'newDebt': {
        'ar':'دين\x20جديد', 'en':'New\x20debt'
      }, 'newCustomer': {
        'ar':"عميل جديد", 'en':"New customer"
      }, 'recentTxns': {
        'ar':'أحدث\x20المعاملات', 'en':"Recent transactions"
      }, 'viewAll': {
        'ar':"عرض الكل", 'en':"View all"
      }, 'noTxns': {
        'ar':'لا\x20توجد\x20معاملات\x20بعد', 'en':'No\x20transactions\x20yet'
      }, 'paid': {
        'ar':'مسدد', 'en':"Paid"
      }, 'late': {
        'ar':'متأخر', 'en':"Overdue"
      }
    }, 'customers': {
      'title': {
        'ar':"العملاء", 'en':"Customers"
      }, 'searchPlaceholder': {
        'ar':"بحث في العملاء...", 'en':"Search customers..."
      }, 'all': {
        'ar':"الكل", 'en':"All"
      }, 'debtors': {
        'ar':"مدينون", 'en':'Owing'
      }, 'late': {
        'ar':"متأخرون", 'en':'Overdue'
      }, 'paidUp': {
        'ar':"المسددين", 'en':"Paid up"
      }, 'debtorAmount': {
        'ar':"مدين بـ", 'en':"Owes"
      }, 'remainingBalance': {
        'ar':"متبقي رصيد", 'en':"Remaining balance"
      }, 'totalDueLabel': {
        'ar':"إجمالي المبالغ المستحقة", 'en':'Total\x20amounts\x20due'
      }, 'sortRecent': {
        'ar':'الأحدث\x20نشاطاً', 'en':"Most recent"
      }, 'sortNameAsc': {
        'ar':"الاسم (أ-ي)", 'en':"Name (A-Z)"
      }, 'sortAmountDesc': {
        'ar':'الأعلى\x20ديناً', 'en':'Highest\x20debt'
      }, 'sortAmountAsc': {
        'ar':"الأقل ديناً", 'en':"Lowest debt"
      }, 'addCustomer': {
        'ar':"إضافة عميل", 'en':"Add customer"
      }, 'addNewCustomer': {
        'ar':"إضافة عميل جديد", 'en':"Add new customer"
      }, 'editCustomer': {
        'ar':"تعديل عميل", 'en':"Edit customer"
      }, 'customerName': {
        'ar':"اسم العميل", 'en':"Customer name"
      }, 'namePlaceholder': {
        'ar':'مثال:\x20أحمد\x20محمد', 'en':"e.g. Ahmed Mohammed"
      }, 'phone': {
        'ar':"رقم الهاتف", 'en':"Phone number"
      }, 'address': {
        'ar':"العنوان", 'en':"Address"
      }, 'addressPlaceholder': {
        'ar':'المدينة\x20-\x20الحي', 'en':"City - district"
      }, 'notes': {
        'ar':'ملاحظات', 'en':"Notes"
      }, 'notesPlaceholder': {
        'ar':'ملاحظات\x20إضافية...', 'en':"Additional notes..."
      }, 'saveCustomer': {
        'ar':"حفظ العميل", 'en':"Save customer"
      }, 'noCustomers': {
        'ar':"لا يوجد عملاء بعد", 'en':'No\x20customers\x20yet'
      }, 'owesAmount': {
        'ar':"مدين بـ", 'en':"Owes"
      }, 'remainingBalance': {
        'ar':"رصيد متبقي", 'en':"Remaining balance"
      }, 'paidBadge': {
        'ar':"مسدد", 'en':"Paid"
      }, 'debtorBadge': {
        'ar':"● عليه دين", 'en':"● Owing"
      }, 'noMatchingCustomers': {
        'ar':"لا يوجد عملاء مطابقون", 'en':'No\x20matching\x20customers'
      }
    }, 'customer': {
      'totalDebt': {
        'ar':"إجمالي الديون", 'en':'Total\x20debt'
      }, 'lastOp': {
        'ar':'آخر\x20عملية', 'en':"Last transaction"
      }, 'noOps': {
        'ar':"لا توجد عمليات بعد", 'en':"No transactions yet"
      }, 'recordPayment': {
        'ar':"تسجيل دفعة", 'en':'Record\x20payment'
      }, 'addDebt': {
        'ar':"إضافة دين", 'en':'Add\x20debt'
      }, 'editCustomer': {
        'ar':"تعديل بيانات العميل", 'en':"Edit customer information"
      }, 'deleteCustomer': {
        'ar':"حذف العميل", 'en':"Delete customer"
      }, 'txnHistory': {
        'ar':"سجل العمليات", 'en':"Transaction history"
      }, 'showMore': {
        'ar':"عرض المزيد من العمليات", 'en':'Show\x20more\x20transactions'
      }, 'debtAge': {
        'ar':"عمر الدين", 'en':"Debt age"
      }, 'paymentFreq': {
        'ar':"تكرار السداد", 'en':'Payment\x20frequency'
      }, 'noDebt': {
        'ar':"لا يوجد دين", 'en':'No\x20debt'
      }, 'today': {
        'ar':'اليوم', 'en':"Today"
      }, 'days': {
        'ar':"يوم", 'en':"days"
      }, 'times': {
        'ar':"مرات", 'en':"times"
      }, 'customerInfo': {
        'ar':"بيانات العميل", 'en':"Customer info"
      }, 'printStatement': {
        'ar':"طباعة كشف حساب", 'en':"Print statement"
      }, 'printInvoice': {
        'ar':"طباعة فاتورة", 'en':'Print\x20invoice'
      }, 'newDebtEntry': {
        'ar':"دين جديد", 'en':'New\x20debt'
      }, 'settlement': {
        'ar':'تسديد', 'en':"Settlement"
      }, 'balanceAfter': {
        'ar':"الرصيد بعد العملية", 'en':"Balance after"
      }, 'notFound': {
        'ar':'لم\x20يتم\x20العثور\x20على\x20العميل', 'en':"Customer not found"
      }, 'lastOpDebt': {
        'ar':"آخر عملية: دين {amount}", 'en':"Last transaction: debt {amount}"
      }, 'lastOpPayment': {
        'ar':"آخر عملية: تسديد {amount}", 'en':"Last transaction: settlement {amount}"
      }, 'hideOps': {
        'ar':"إخفاء العمليات", 'en':"Hide transactions"
      }, 'showMoreShort': {
        'ar':"عرض المزيد", 'en':"Show more"
      }, 'filterHide': {
        'ar':'▴\x20إخفاء', 'en':"▴ Hide"
      }, 'filterShow': {
        'ar':"▾ تصفية", 'en':"▾ Filter"
      }, 'noStatementToExport': {
        'ar':"لا يوجد كشف حساب لتصديره", 'en':'No\x20statement\x20to\x20export'
      }, 'none2': {
        'ar':"لا يوجد", 'en':"None"
      }
    }, 'debt': {
      'title': {
        'ar':"إضافة دين جديد", 'en':"Add new debt"
      }, 'currentStatus': {
        'ar':'الحالة\x20المالية\x20الحالية', 'en':'Current\x20financial\x20status'
      }, 'totalDue': {
        'ar':"إجمالي الديون المستحقة", 'en':"Total outstanding debts"
      }, 'chooseCustomer': {
        'ar':'اختر\x20العميل', 'en':'Choose\x20customer'
      }, 'addNewCustomer': {
        'ar':'+\x20إضافة\x20عميل\x20جديد', 'en':"+ Add new customer"
      }, 'amountDue': {
        'ar':"المبلغ المستحق", 'en':"Amount due"
      }, 'invoiceType': {
        'ar':"نوع الفاتورة", 'en':"Invoice type"
      }, 'credit': {
        'ar':'آجلة\x20(دين)', 'en':"Credit (deferred)"
      }, 'cash': {
        'ar':"نقدية (مدفوعة الآن)", 'en':"Cash (paid now)"
      }, 'discount': {
        'ar':"إجمالي الخصم (اختياري)", 'en':"Total discount (optional)"
      }, 'reason': {
        'ar':"سبب الدين", 'en':"Reason"
      }, 'date': {
        'ar':"تاريخ العملية", 'en':"Transaction date"
      }, 'dueDate': {
        'ar':'تاريخ\x20موعد\x20السداد\x20(اختياري)', 'en':"Payment due date (optional)"
      }, 'attachFile': {
        'ar':"إرفاق صورة السند (اختياري)", 'en':'Attach\x20receipt\x20image\x20(optional)'
      }, 'uploadFile': {
        'ar':"ارفع ملف أو صورة", 'en':'Upload\x20a\x20file\x20or\x20image'
      }, 'extraDetails': {
        'ar':"تفاصيل إضافية (اختياري)", 'en':'Extra\x20details\x20(optional)'
      }, 'save': {
        'ar':"حفظ العملية", 'en':'Save\x20transaction'
      }, 'saveAndPrint': {
        'ar':"حفظ وطباعة", 'en':"Save & print"
      }, 'cloudSync': {
        'ar':"مزامنة سحابية", 'en':'Cloud\x20sync'
      }, 'dataSafe': {
        'ar':"أمان بياناتك محمي بالكامل", 'en':"Your data is fully protected"
      }, 'reasonPlaceholder': {
        'ar':"مثال: كيس سكر 10 كيلو", 'en':"e.g. 10kg sugar bag"
      }, 'notesPlaceholder': {
        'ar':"اكتب هنا ملاحظاتك عن نوع البضاعة أو سبب الدين...", 'en':"Write your notes about the goods or reason here..."
      }, 'syncedToast': {
        'ar':"تمت مزامنة بياناتك سحابياً", 'en':"Your data has been synced to the cloud"
      }
    }, 'payment': {
      'title': {
        'ar':"تسجيل سداد", 'en':"Record settlement"
      }, 'remainingBalance': {
        'ar':"الرصيد المتبقي على العميل", 'en':'Customer\x27s\x20remaining\x20balance'
      }, 'chooseCustomer': {
        'ar':'اختر\x20العميل', 'en':'Choose\x20customer'
      }, 'payType': {
        'ar':"نوع الدفع", 'en':'Payment\x20type'
      }, 'currentBalance': {
        'ar':"الرصيد الحالي", 'en':"Current balance"
      }, 'amountPaid': {
        'ar':"المبلغ المدفوع", 'en':"Amount paid"
      }, 'full': {
        'ar':"دفع كامل", 'en':"Full payment"
      }, 'partial': {
        'ar':'دفعة\x20جزئية', 'en':'Partial\x20payment'
      }, 'payMethod': {
        'ar':'طريقة\x20الدفع', 'en':"Payment method"
      }, 'methodCash': {
        'ar':"نقدية", 'en':"Cash"
      }, 'methodBankTransfer': {
        'ar':"تحويل بنكي", 'en':"Bank transfer"
      }, 'methodEWallet': {
        'ar':"محفظة إلكترونية", 'en':'E-wallet'
      }, 'methodCheck': {
        'ar':"شيك", 'en':"Check"
      }, 'notes': {
        'ar':"ملاحظات", 'en':"Notes"
      }, 'notesPlaceholder': {
        'ar':"ملاحظات إضافية...", 'en':"Additional notes..."
      }, 'save': {
        'ar':"حفظ العملية", 'en':'Save\x20transaction'
      }, 'saveAndPrint': {
        'ar':'حفظ\x20وطباعة', 'en':"Save & print"
      }
    }, 'settings': {
      'title': {
        'ar':"الإعدادات", 'en':"Settings"
      }, 'customizeApp': {
        'ar':"تخصيص التطبيق", 'en':'Customize\x20App'
      }, 'appAppearance': {
        'ar':"مظهر التطبيق", 'en':'App\x20Appearance'
      }, 'themeSystem': {
        'ar':"أوتوماتيك افتراضي", 'en':'Automatic\x20Default'
      }, 'themeDark': {
        'ar':"ليلي", 'en':"Dark"
      }, 'themeLight': {
        'ar':'نهاري', 'en':"Light"
      }, 'appLanguage': {
        'ar':"لغة التطبيق", 'en':"App Language"
      }, 'chooseLanguage': {
        'ar':"اختر", 'en':"Choose"
      }, 'languageArabic': {
        'ar':"العربية", 'en':"Arabic"
      }, 'languageEnglish': {
        'ar':"إنجليزي", 'en':"English"
      }, 'deviceManagement': {
        'ar':"إدارة الأجهزة", 'en':'Device\x20management'
      }, 'footerVersion': {
        'ar':"نوريكس — الإصدار 1.2.2", 'en':"Noryx — Version 1.2.2"
      }, 'businessInfo': {
        'ar':"بيانات النشاط", 'en':'Business\x20info'
      }, 'businessName': {
        'ar':'اسم\x20النشاط', 'en':"Business name"
      }, 'currency': {
        'ar':"العملة", 'en':"Currency"
      }, 'invoicesAndPayments': {
        'ar':"الفواتير والسداد", 'en':"Invoices & Payments"
      }, 'invoiceSettingsTitle': {
        'ar':"الفواتير", 'en':"Invoices"
      }, 'settlementSettingsTitle': {
        'ar':'السداد', 'en':"Payments"
      }, 'printingSettingsTitle': {
        'ar':"الطباعة", 'en':'Printing'
      }, 'invoiceDocumentTitle': {
        'ar':"الفواتير - نوريكس", 'en':"Invoices - Noryx"
      }, 'printingDocumentTitle': {
        'ar':"الطباعة - نوريكس", 'en':"Printing - Noryx"
      }, 'printingEnabled': {
        'ar':"تفعيل الطباعة", 'en':"Enable printing"
      }, 'printingPaperSize': {
        'ar':"حجم الورق", 'en':"Paper size"
      }, 'printingCopies': {
        'ar':'عدد\x20النسخ', 'en':'Copies'
      }, 'printingConnection': {
        'ar':"الاتصال بالطابعة", 'en':'Printer\x20connection'
      }, 'connectionBluetooth': {
        'ar':"Bluetooth", 'en':"Bluetooth"
      }, 'connectionWifi': {
        'ar':"Wi-Fi", 'en':"Wi-Fi"
      }, 'connectionUsb': {
        'ar':"USB", 'en':'USB'
      }, 'printInvoiceSettings': {
        'ar':'الطباعة\x20والفواتير\x20(الهوية،\x20المقاس،\x20الشعار)', 'en':"Printing & invoices (identity, size, logo)"
      }, 'printInvoiceTitle': {
        'ar':'الطباعة\x20والفواتير', 'en':"Printing & Invoices"
      }, 'paymentMethods': {
        'ar':"طرق السداد", 'en':"Payment methods"
      }, 'security': {
        'ar':"الأمان", 'en':'Security'
      }, 'biometricLogin': {
        'ar':"تسجيل الدخول بالبصمة", 'en':"Fingerprint login"
      }, 'appearance': {
        'ar':"المظهر", 'en':"Appearance"
      }, 'darkMode': {
        'ar':'الوضع\x20الليلي', 'en':'Dark\x20mode'
      }, 'notifications': {
        'ar':"الإشعارات", 'en':"Notifications"
      }, 'notifyDue': {
        'ar':"تنبيه اقتراب موعد السداد", 'en':"Payment due reminder"
      }, 'notifyLate': {
        'ar':"تنبيه الديون المتأخرة", 'en':"Overdue debt alert"
      }, 'data': {
        'ar':"البيانات", 'en':"Data"
      }, 'backupLocal': {
        'ar':'نسخ\x20احتياطي\x20للبيانات\x20(على\x20الجهاز)', 'en':"Local data backup (on device)"
      }, 'restoreLocal': {
        'ar':"استعادة البيانات (من ملف)", 'en':'Restore\x20data\x20(from\x20file)'
      }, 'backupDrive': {
        'ar':'نسخ\x20احتياطي\x20إلى\x20Google\x20Drive', 'en':"Backup to Google Drive"
      }, 'restoreDrive': {
        'ar':'استعادة\x20من\x20Google\x20Drive', 'en':"Restore from Google Drive"
      }, 'aboutApp': {
        'ar':'عن\x20التطبيق', 'en':"About"
      }, 'aboutAppRow': {
        'ar':"حول التطبيق", 'en':'About\x20the\x20app'
      }, 'account': {
        'ar':"الحساب", 'en':"Account"
      }, 'logout': {
        'ar':"تسجيل الخروج", 'en':"Log out"
      }, 'uploadingToDrive': {
        'ar':"جارٍ الرفع إلى Google Drive...", 'en':"Uploading to Google Drive..."
      }, 'webAccess': {
        'ar':"الوصول عبر الأجهزة", 'en':"Device access"
      }, 'webAccessTitle': {
        'ar':'استخدام\x20Noryx\x20على\x20الكمبيوتر\x20/\x20iPhone', 'en':"Use Noryx on Computer / iPhone"
      }, 'webAccessDesc': {
        'ar':"امسح رمز QR لفتح نسخة Noryx على جهاز آخر.", 'en':'Scan\x20the\x20QR\x20code\x20to\x20open\x20Noryx\x20on\x20another\x20device.'
      }
    }, 'finance': {
      'income': {
        'ar':"الدخل", 'en':"Income"
      }, 'expense': {
        'ar':"المصروفات", 'en':"Expenses"
      }, 'saving': {
        'ar':"الحصالة", 'en':'Savings'
      }, 'transaction': {
        'ar':"عملية مالية", 'en':"Financial transaction"
      }, 'customer': {
        'ar':'العميل', 'en':"Customer"
      }, 'linkedDebtPayment': {
        'ar':"سداد دين مرتبط", 'en':"Linked debt settlement"
      }, 'noTransactions': {
        'ar':"لا توجد عمليات مالية بعد", 'en':"No financial transactions yet"
      }, 'saveError': {
        'ar':"تعذر الحفظ", 'en':"Could not save"
      }, 'saveErrorDetails': {
        'ar':"لم يتم حفظ العملية. تحقق من المبلغ والبيانات.", 'en':"The transaction was not saved. Check the amount and details."
      }, 'deleteTitle': {
        'ar':"حذف العملية", 'en':"Delete transaction"
      }, 'deleteQuestion': {
        'ar':"هل تريد حذف هذه العملية؟", 'en':"Do you want to delete this transaction?"
      }, 'deleteError': {
        'ar':"تعذر الحذف", 'en':"Could not delete"
      }, 'deleteErrorDetails': {
        'ar':"لم يتم حذف العملية.", 'en':"The transaction was not deleted."
      }, 'deleteLedgerTitle': {
        'ar':"حذف سجل المالية بالكامل", 'en':"Delete the entire finance ledger"
      }, 'deleteLedgerQuestion': {
        'ar':"سيتم حذف جميع العمليات المالية من هذا الجهاز ومزامنتها للحذف على الأجهزة الأخرى. لا يمكن التراجع عن ذلك.", 'en':"All financial transactions will be deleted from this device and synchronized for deletion on other devices. This cannot be undone."
      }, 'deleteLedgerConfirm': {
        'ar':"حذف السجل بالكامل", 'en':"Delete entire ledger"
      }, 'deletedTitle': {
        'ar':'تم\x20الحذف', 'en':"Deleted"
      }, 'deletedDetails': {
        'ar':"تم حذف {count} عملية مالية ومزامنة الحذف.", 'en':"{count} financial transactions were deleted and the deletion was synchronized."
      }, 'editTitle': {
        'ar':"إدارة العملية", 'en':"Manage transaction"
      }, 'editDescription': {
        'ar':'البيان\x20والتفاصيل', 'en':"Description and details"
      }, 'saveEdit': {
        'ar':"حفظ التعديل", 'en':'Save\x20changes'
      }, 'exportFailed': {
        'ar':"تعذر إنشاء ملف Excel", 'en':"Could not create the Excel file"
      }, 'pdfFailed': {
        'ar':"تعذر تجهيز أدوات PDF", 'en':"Could not prepare PDF tools"
      }
    }, 'about': {
      'title': {
        'ar':"حول التطبيق", 'en':"About"
      }, 'version': {
        'ar':"الإصدار", 'en':'Version'
      }, 'manageCustomers': {
        'ar':"إدارة العملاء", 'en':"Manage customers"
      }, 'proInvoices': {
        'ar':"فواتير احترافية", 'en':"Professional invoices"
      }, 'cloudSync': {
        'ar':"مزامنة سحابية", 'en':"Cloud sync"
      }, 'aboutSection': {
        'ar':'عن\x20التطبيق', 'en':'About\x20the\x20app'
      }, 'privacyPolicy': {
        'ar':"سياسة الخصوصية", 'en':"Privacy policy"
      }, 'privacySub': {
        'ar':"كيف نحمي بياناتك ونتعامل معها", 'en':"How we protect and handle your data"
      }, 'contactDev': {
        'ar':'التواصل\x20مع\x20المطوّر', 'en':"Contact developer"
      }, 'contactSub': {
        'ar':"استفسارات، اقتراحات أو مشاكل تقنية", 'en':'Inquiries,\x20suggestions\x20or\x20technical\x20issues'
      }, 'rateApp': {
        'ar':'تقييم\x20التطبيق', 'en':"Rate the app"
      }, 'rateSub': {
        'ar':"قيّمنا على متجر Google Play", 'en':"Rate us on Google Play"
      }, 'shareApp': {
        'ar':'مشاركة\x20التطبيق', 'en':"Share the app"
      }, 'shareSub': {
        'ar':"أرسل التطبيق لأصدقائك", 'en':"Send the app to your friends"
      }, 'devTeam': {
        'ar':"فريق التطوير", 'en':'Development\x20team'
      }, 'devRole': {
        'ar':"تطوير وتصميم التطبيق", 'en':'App\x20development\x20&\x20design'
      }, 'developerName': {
        'ar':"محمد الطواف", 'en':'Mohammed\x20Altawaf'
      }, 'contributorName': {
        'ar':'عاصم\x20محجوب', 'en':'Assem\x20Mahgoob'
      }, 'contributorRole': {
        'ar':"مساهم في التطوير", 'en':"Development contributor"
      }, 'contributor2Name': {
        'ar':"عمار العواضي", 'en':"Ammar Alawadhi"
      }, 'contributor2Role': {
        'ar':"مساهم في تطوير", 'en':"Development contributor"
      }, 'aboutDesc': {
        'ar':"تطبيق <b>نوريكس</b> يساعدك على إدارة العملاء والديون والفواتير بسهولة، مع متابعة الدفعات وتنظيم الحسابات بطريقة آمنة وسريعة، وفواتير احترافية قابلة للطباعة والمشاركة، ومزامنة سحابية فورية بين أجهزتك.", 'en':"<b>Noryx</b> helps you manage customers, debts, and invoices with ease — track payments, organize accounts securely and quickly, print and share professional invoices, and sync instantly across your devices."
      }, 'rightsReserved': {
        'ar':"جميع الحقوق محفوظة", 'en':"All rights reserved"
      }, 'androidOnly': {
        'ar':"متاح داخل تطبيق نوريكس فقط", 'en':"Available only inside the Noryx app"
      }, 'cannotOpenLink': {
        'ar':"تعذر فتح الرابط", 'en':'Could\x20not\x20open\x20the\x20link'
      }, 'noEmailApp': {
        'ar':"لا يوجد تطبيق بريد متاح", 'en':'No\x20email\x20app\x20available'
      }, 'cannotOpenStore': {
        'ar':"تعذر فتح متجر التطبيقات", 'en':"Could not open the app store"
      }, 'cannotShare': {
        'ar':'تعذر\x20مشاركة\x20التطبيق', 'en':"Could not share the app"
      }
    }, 'reports': {
      'title': {
        'ar':"التقارير", 'en':"Reports"
      }, 'daily': {
        'ar':"يومي", 'en':"Daily"
      }, 'weekly': {
        'ar':"أسبوعي", 'en':'Weekly'
      }, 'monthly': {
        'ar':"شهري", 'en':"Monthly"
      }, 'yearly': {
        'ar':"سنوي", 'en':"Yearly"
      }, 'newDebts': {
        'ar':"ديون جديدة", 'en':'New\x20debts'
      }, 'collected': {
        'ar':"مبالغ محصّلة", 'en':"Amount collected"
      }, 'noTxnsRange': {
        'ar':"لا توجد عمليات ضمن هذه الفترة", 'en':"No transactions in this period"
      }, 'filterByCustomer': {
        'ar':"عرض حسب عميل معيّن (اختياري)", 'en':"Filter by customer (optional)"
      }, 'allCustomers': {
        'ar':"كل العملاء", 'en':"All customers"
      }, 'totalNewDebts': {
        'ar':'إجمالي\x20الديون\x20الجديدة', 'en':"Total new debts"
      }, 'totalCollected': {
        'ar':"إجمالي المحصّل", 'en':"Total collected"
      }, 'totalOutstanding': {
        'ar':'إجمالي\x20المتبقي\x20(الديون\x20المستحقة)', 'en':"Total outstanding debt"
      }, 'debtTxnCount': {
        'ar':"عدد عمليات الدين", 'en':"Debt transactions"
      }, 'paymentTxnCount': {
        'ar':"عدد عمليات السداد", 'en':"Payment transactions"
      }, 'customersWithDebt': {
        'ar':"عملاء عليهم ديون", 'en':'Customers\x20with\x20debt'
      }, 'customersFullyPaid': {
        'ar':"عملاء مسدَّدون بالكامل", 'en':"Fully paid customers"
      }, 'currentStateTitle': {
        'ar':"الوضع الحالي (غير مرتبط بالفترة المختارة)", 'en':'Current\x20state\x20(not\x20period-specific)'
      }, 'balanceAfter': {
        'ar':"الرصيد بعد العملية", 'en':"Balance after"
      }, 'txnDetails': {
        'ar':"تفاصيل العمليات", 'en':"Transaction details"
      }, 'exportPdf': {
        'ar':"تصدير PDF", 'en':"Export PDF"
      }, 'exportExcel': {
        'ar':"تصدير Excel", 'en':"Export Excel"
      }, 'deletedCustomer': {
        'ar':"عميل محذوف", 'en':"Deleted customer"
      }, 'debtReason': {
        'ar':'دين', 'en':"debt"
      }, 'paymentReason': {
        'ar':"سداد", 'en':'settlement'
      }, 'chartNewDebts': {
        'ar':"ديون جديدة", 'en':'New\x20debts'
      }, 'chartCollected': {
        'ar':'مبالغ\x20محصّلة', 'en':"Amount collected"
      }, 'pdfToolsFailed': {
        'ar':"تعذر تجهيز أدوات PDF", 'en':"Could not prepare PDF tools"
      }, 'preparingPdf': {
        'ar':"جاري تجهيز تقرير PDF...", 'en':"Preparing PDF report..."
      }, 'csvHeader': {
        'ar':"العميل,النوع,المبلغ,التاريخ,التفاصيل", 'en':"Customer,Type,Amount,Date,Details"
      }
    }, 'invoice': {
      'paperSize': {
        'ar':"مقاس الطباعة:", 'en':"Paper size:"
      }, 'thermal58': {
        'ar':"حراري 58مم", 'en':"Thermal 58mm"
      }, 'thermal80': {
        'ar':'حراري\x2080مم', 'en':"Thermal 80mm"
      }, 'invoiceType': {
        'ar':'نوع\x20الفاتورة', 'en':'Invoice\x20type'
      }, 'invoiceNumber': {
        'ar':"رقم الفاتورة", 'en':"Invoice number"
      }, 'date': {
        'ar':'التاريخ', 'en':"Date"
      }, 'time': {
        'ar':'الوقت', 'en':"Time"
      }, 'issuedBy': {
        'ar':"أصدرها", 'en':"Issued by"
      }, 'dueDate': {
        'ar':"تاريخ موعد السداد", 'en':"Payment due date"
      }, 'debtStatus': {
        'ar':"حالة الدين", 'en':"Debt status"
      }, 'customerName': {
        'ar':'اسم\x20العميل', 'en':'Customer\x20name'
      }, 'phoneNumber': {
        'ar':"رقم الهاتف", 'en':"Phone number"
      }, 'description': {
        'ar':"الوصف", 'en':"Description"
      }, 'quantity': {
        'ar':"الكمية", 'en':'Qty'
      }, 'amount': {
        'ar':"المبلغ", 'en':'Amount'
      }, 'prevBalance': {
        'ar':'رصيد\x20سابق\x20للعميل', 'en':"Customer's previous balance"
      }, 'invoiceTotal': {
        'ar':"إجمالي الفاتورة", 'en':"Invoice total"
      }, 'totalDiscount': {
        'ar':"إجمالي الخصم", 'en':"Total discount"
      }, 'amountPaid': {
        'ar':"المبلغ المدفوع", 'en':'Amount\x20paid'
      }, 'remainingDebt': {
        'ar':'المبلغ\x20المتبقي\x20(الدين)', 'en':"Remaining amount (debt)"
      }, 'balanceAfter': {
        'ar':"الرصيد الحالي بعد الفاتورة", 'en':"Current balance after invoice"
      }, 'remainingToCollect': {
        'ar':"رصيد العميل حسب العملة", 'en':"Customer balance by currency"
      }, 'invoiceNotes': {
        'ar':"ملاحظات خاصة بالفاتورة", 'en':"Notes for this invoice"
      }, 'paymentMethods': {
        'ar':"طرق السداد", 'en':"Payment methods"
      }, 'stampSignature': {
        'ar':"ختم / توقيع المسؤول", 'en':"Stamp / manager signature"
      }, 'clearSignature': {
        'ar':"مسح التوقيع", 'en':"Clear signature"
      }, 'thankYou': {
        'ar':"شكرًا لتعاملكم معنا، نأمل مراجعة الحساب باستمرار.", 'en':"Thank you for your business. Please review your account regularly."
      }, 'pngImage': {
        'ar':"صورة PNG", 'en':"PNG image"
      }, 'print': {
        'ar':"طباعة", 'en':"Print"
      }, 'whatsapp': {
        'ar':"واتساب", 'en':"WhatsApp"
      }, 'telegram': {
        'ar':"تيليجرام", 'en':'Telegram'
      }, 'email': {
        'ar':"إيميل", 'en':"Email"
      }, 'invoiceTitleDebt': {
        'ar':"فاتورة الدين", 'en':"Debt invoice"
      }, 'invoiceTitlePayment': {
        'ar':"فاتورة السداد", 'en':"Payment receipt"
      }
    }, 'password': {
      'title': {
        'ar':'تغيير\x20كلمة\x20المرور', 'en':"Change password"
      }, 'intro': {
        'ar':"أدخل كلمة المرور الحالية ثم اختر كلمة مرور جديدة لحماية حسابك.", 'en':"Enter your current password, then choose a new password to protect your account."
      }, 'current': {
        'ar':"كلمة المرور الحالية", 'en':"Current password"
      }, 'new': {
        'ar':"كلمة المرور الجديدة", 'en':'New\x20password'
      }, 'confirm': {
        'ar':"تأكيد كلمة المرور الجديدة", 'en':'Confirm\x20new\x20password'
      }, 'minimum': {
        'ar':"يجب ألا تقل عن 6 أحرف.", 'en':"Must be at least 6 characters."
      }, 'email': {
        'ar':'البريد\x20الإلكتروني', 'en':"Email address"
      }, 'emailPlaceholder': {
        'ar':'أدخل\x20بريدك\x20الإلكتروني', 'en':"Enter your email address"
      }
    }, 'validation': {
      'chooseCustomer': {
        'ar':'اختر\x20العميل', 'en':"Choose a customer"
      }, 'chooseCustomerPlease': {
        'ar':"الرجاء اختيار العميل", 'en':'Please\x20choose\x20a\x20customer'
      }, 'enterValidAmount': {
        'ar':'ادخل\x20مبلغ\x20صحيح', 'en':"Enter a valid amount"
      }, 'invalidDiscount': {
        'ar':"قيمة الخصم غير صحيحة (يجب ألا تتجاوز المبلغ)", 'en':"Invalid discount (must not exceed the amount)"
      }, 'dueDateBeforeDate': {
        'ar':"تاريخ الاستحقاق يجب ألا يكون قبل تاريخ العملية", 'en':'Due\x20date\x20cannot\x20be\x20before\x20the\x20transaction\x20date'
      }, 'enterCustomerName': {
        'ar':'الرجاء\x20إدخال\x20اسم\x20العميل', 'en':"Please enter the customer name"
      }
    }, 'messages': {
      'debtSaved': {
        'ar':"تم تسجيل الدين", 'en':"Debt saved"
      }, 'saveFailed': {
        'ar':'فشل\x20حفظ\x20العملية', 'en':"Failed to save the transaction"
      }, 'paymentSaved': {
        'ar':'تم\x20تسجيل\x20التسديد', 'en':'Payment\x20saved'
      }, 'paymentFailed': {
        'ar':"فشل تسجيل الدفع", 'en':"Failed to save the payment"
      }, 'customerAdded': {
        'ar':'تم\x20إضافة\x20العميل', 'en':"Customer added"
      }, 'customerAddFailed': {
        'ar':"فشل إضافة العميل", 'en':"Failed to add customer"
      }, 'customerUpdated': {
        'ar':"تم تحديث بيانات العميل", 'en':"Customer updated"
      }, 'customerUpdateFailed': {
        'ar':"فشل تحديث بيانات العميل", 'en':"Failed to update customer"
      }, 'customerDeleted': {
        'ar':'تم\x20حذف\x20العميل', 'en':'Customer\x20deleted'
      }
    }
  }, _0x531761= {
    'إدارة\x20الأجهزة':"Device management", 'إدارة\x20الأجهزة\x20متاحة\x20داخل\x20تطبيق\x20نوريكس\x20على\x20أندرويد\x20فقط،\x20بعد\x20تسجيل\x20الدخول.':"Device management is available inside the Noryx Android app after signing in.", 'جارٍ\x20تحميل\x20قائمة\x20الأجهزة...':"Loading devices...", 'مزامنة\x20الآن':"Sync now", 'الجهاز\x20الحالي':"Current device", 'أجهزة\x20أخرى\x20مرتبطة\x20بحسابك':'Other\x20devices\x20linked\x20to\x20your\x20account', 'لا\x20توجد\x20أجهزة\x20أخرى\x20مسجَّلة\x20بهذا\x20الحساب\x20حالياً.':"No other devices are currently registered to this account.", 'تعطيل\x20جهاز\x20يمنعه\x20من\x20قراءة\x20أو\x20كتابة\x20بيانات\x20حسابك\x20ومن\x20الاستمرار\x20في\x20المزامنة،\x20ويسجّل\x20خروجه\x20تلقائياً\x20إن\x20كان\x20متصلاً\x20حالياً.':"Disabling a device prevents it from reading or writing your account data and stops synchronization; it will be signed out automatically if it is currently connected.", 'هوية\x20الفاتورة':"Invoice identity", 'رفع\x20شعار\x20التطبيق':'Upload\x20app\x20logo', 'رفع\x20أيقونة\x20التطبيق':'Upload\x20app\x20icon', 'رفع\x20ختم\x20/\x20توقيع\x20إلكتروني\x20(اختياري)':'Upload\x20electronic\x20stamp\x20/\x20signature\x20(optional)', 'بيانات\x20النشاط\x20الظاهرة\x20في\x20الفاتورة':"Business information shown on the invoice", 'اسم\x20النشاط':"Business name", 'العنوان':"Address", 'الهاتف':"Phone", 'اسم\x20المسؤول\x20(يظهر:\x20أصدرها)':"Manager name (shown as: Issued by)", 'ألوان\x20الفاتورة':"Invoice colors", 'اللون\x20الأساسي':"Primary color", 'لون\x20التمييز':"Accent color", 'إعدادات\x20الطباعة':"Print settings", 'مقاس\x20الفاتورة\x20الافتراضي':"Default invoice size", 'حراري\x2058مم':"Thermal 58mm", 'حراري\x2080مم':"Thermal 80mm", 'مخصص':'Custom', 'العرض\x20(مم)':"Width (mm)", 'الارتفاع\x20(مم)':"Height (mm)", 'نوع\x20الملف\x20الافتراضي\x20عند\x20الحفظ':"Default file type when saving", 'صورة\x20PNG':"PNG image", 'حجم\x20الخط':"Font size", 'صغير':'Small', 'متوسط':'Medium', 'كبير':"Large", 'الهوامش':"Margins", 'ضيقة':"Narrow", 'واسعة':"Wide", 'إظهار\x20شعار\x20التطبيق':'Show\x20app\x20logo', 'إظهار\x20رمز\x20QR':'Show\x20QR\x20code', 'إظهار\x20توقيع/ختم\x20المسؤول\x20والعميل':"Show manager and customer signature/stamp", 'عدد\x20النسخ\x20عند\x20الطباعة':"Number of printed copies", 'رسالة\x20إشعار\x20الدين\x20التلقائية':'Automatic\x20debt\x20notification\x20message', 'إعدادات\x20القسم\x20العامة':"General section settings", 'إظهار\x20قسم\x20طرق\x20السداد\x20في\x20الفواتير':"Show payment methods section on invoices", 'نطاق\x20الظهور':"Visibility scope", 'جميع\x20الفواتير':"All invoices", 'الفواتير\x20الآجلة\x20فقط':"Credit invoices only", 'وسائل\x20السداد':"Payment methods", 'إضافة':'Add', 'اسحب':"Drag", 'لإعادة\x20الترتيب':'to\x20reorder', 'رسالة\x20أسفل\x20قسم\x20السداد':"Message below the payment section", 'إضافة\x20وسيلة\x20سداد':"Add payment method", 'اسم\x20وسيلة\x20السداد':"Payment method name", 'أيقونة\x20(اختياري\x20-\x20افتراضية\x20إن\x20لم\x20تُرفع)':'Icon\x20(optional\x20-\x20default\x20if\x20not\x20uploaded)', 'محفظة':"Wallet", 'نقدية':"Cash", 'بنك':"Bank", 'تطبيق\x20جوال':'Mobile\x20app', 'نقطة\x20بيع':'Point\x20of\x20sale', 'بطاقة':'Card', 'مؤسسة\x20مالية':'Financial\x20institution', 'حذف\x20الشعار':"Delete logo", 'حذف\x20الأيقونة':"Delete icon", 'حذف\x20الختم':"Delete stamp", 'حفظ':"Save", 'إلغاء':"Cancel", 'تعديل':"Edit", 'حذف':'Delete', 'نشط':"Active", 'معطَّل':"Disabled", 'هذا\x20الجهاز':'This\x20device', 'آخر\x20نشاط':'Last\x20active', 'تعذّر\x20تحديد\x20الجهاز\x20الحالي.':"Could not determine the current device.", 'إعادة\x20تفعيل':"Enable", 'تعطيل':"Disable", 'إدارة\x20الأجهزة\x20-\x20نوريكس':"Device management - Noryx", 'الطباعة\x20والفواتير\x20-\x20نوريكس':'Printing\x20&\x20invoices\x20-\x20Noryx', 'طرق\x20السداد\x20-\x20نوريكس':"Payment methods - Noryx", 'الإعدادات\x20-\x20نوريكس':"Settings - Noryx", 'الرئيسية\x20-\x20نوريكس':"Home - Noryx", 'التقارير\x20-\x20نوريكس':'Reports\x20-\x20Noryx', 'نوريكس':"Noryx", 'حول\x20التطبيق\x20-\x20نوريكس':"About - Noryx", 'ملف\x20العميل\x20-\x20نوريكس':"Customer profile - Noryx", 'العملاء\x20-\x20نوريكس':"Customers - Noryx", 'الفاتورة\x20-\x20نوريكس':"Invoice - Noryx", 'المالية\x20-\x20نوريكس':"Finance - Noryx", 'المصروفات\x20-\x20نوريكس':"Expenses - Noryx", 'الدخل\x20-\x20نوريكس':"Income - Noryx", 'الحصالة\x20-\x20نوريكس':"Savings - Noryx", 'سجل\x20العمليات\x20-\x20نوريكس':"Transaction ledger - Noryx", 'الملخص\x20المالي\x20-\x20نوريكس':"Financial summary - Noryx", 'تسجيل\x20الدخول\x20-\x20نوريكس':'Log\x20in\x20-\x20Noryx', 'الدخول\x20بدون\x20إنترنت':"Offline access", 'دخول\x20بدون\x20إنترنت':"Offline access", 'العودة\x20للرئيسية':"Back to home", 'الرئيسية':'Home', 'المالية':"Finance", 'إدارة\x20الأجهزة':"Device management", 'المظهر':"Appearance", 'الوضع\x20الليلي':"Dark mode", 'المظهر\x20الحالي':"Current appearance", 'توقيع\x20العميل':"Customer signature", 'ختم':"Stamp", 'البيان':"Description", 'التصنيف':"Category", 'منزل':'Home', 'مواصلات':'Transport', 'مشتريات':"Purchases", 'فواتير':'Bills', 'رواتب':"Salaries", 'أخرى':"Other", 'دخل\x20عام':'General\x20income', 'حصالة\x20عامة':"General savings", 'وصف\x20المصروف':'Expense\x20description', 'وصف\x20عملية\x20الحصالة':"Savings transaction description", 'مثال:\x20مبيعات\x20أو\x20دخل\x20إضافي':"e.g. Sales or additional income", 'مثال:\x20رأس\x20مال\x20أو\x20طوارئ':'e.g.\x20Capital\x20or\x20emergencies', 'حفظ\x20المصروف':"Save expense", 'حفظ\x20الدخل':"Save income", 'حفظ\x20في\x20الحصالة':"Save to savings", 'سجل\x20المصروفات':"Expense ledger", 'سجل\x20الدخل':"Income ledger", 'سجل\x20الحصالة':"Savings ledger", 'كل\x20العمليات':'All\x20transactions', 'الرصيد\x20المالي\x20الحالي':"Current financial balance", 'الدخل\x20−\x20المصروفات\x20−\x20الحصالة':"Income − expenses − savings", 'الملخص\x20المالي':'Financial\x20summary', 'إجمالي\x20الدخل':"Total income", 'إجمالي\x20المصروفات':"Total expenses", 'إجمالي\x20الحصالة':"Total savings", 'هذا\x20الشهر':"This month", 'الدخل:':"Income:", 'المصروفات:':'Expenses:', 'الحصالة:':"Savings:", 'الوصول\x20السريع':"Quick actions", 'إضافة\x20دخل':'Add\x20income', 'إضافة\x20مصروف':"Add expense", 'إضافة\x20إلى\x20الحصالة':'Add\x20to\x20savings', 'عرض\x20العملاء':"View customers", 'عرض\x20السجل':"View ledger", 'ملخص\x20هذا\x20الشهر':'This\x20month’s\x20summary', 'التفاصيل':"Details", 'إجمالي\x20المبالغ\x20المستحقة':"Total amounts due", 'الطباعة':"Printing", 'فاتورة\x20الدين':"Debt invoice", 'مقاس\x20الطباعة:':"Paper size:", 'حراري\x2058مم':"Thermal 58mm", 'حراري\x2080مم':"Thermal 80mm", 'نوع\x20الفاتورة':"Invoice type", 'رقم\x20الفاتورة':'Invoice\x20number', 'التاريخ':"Date", 'الوقت':"Time", 'أصدرها':"Issued by", 'تاريخ\x20موعد\x20السداد':"Payment due date", 'حالة\x20الدين':"Debt status", 'اسم\x20العميل':"Customer name", 'رقم\x20الهاتف':'Phone\x20number', 'الوصف':"Description", 'الكمية':"Quantity", 'المبلغ':"Amount", 'رصيد\x20سابق\x20للعميل':"Customer’s previous balance", 'تم\x20تحديث\x20اسم\x20النشاط':'Business\x20name\x20updated', 'تم\x20تحديث\x20العملة،\x20وستظهر\x20في\x20كل\x20الديون\x20والفواتير\x20والتقارير':'Currency\x20updated;\x20it\x20will\x20appear\x20across\x20debts,\x20invoices,\x20and\x20reports', 'هذه\x20الميزة\x20متاحة\x20داخل\x20تطبيق\x20نوريكس\x20على\x20أندرويد\x20فقط':"This feature is available only inside the Noryx Android app", 'جارٍ\x20تسجيل\x20الدخول\x20بحساب\x20Google...':"Signing in with Google...", 'استعادة\x20من\x20Google\x20Drive؟':'Restore\x20from\x20Google\x20Drive?', 'سيتم\x20استبدال\x20جميع\x20بياناتك\x20الحالية\x20بآخر\x20نسخة\x20محفوظة\x20على\x20Drive.':'Your\x20current\x20data\x20will\x20be\x20replaced\x20with\x20the\x20latest\x20backup\x20on\x20Drive.', 'جارٍ\x20البحث\x20عن\x20النسخ\x20المتوفرة...':"Searching for available backups...", 'جارٍ\x20رفع\x20النسخة\x20الاحتياطية\x20إلى\x20Google\x20Drive...':'Uploading\x20the\x20backup\x20to\x20Google\x20Drive...', 'جارٍ\x20تنزيل\x20النسخة\x20الاحتياطية\x20من\x20Google\x20Drive...':"Downloading the backup from Google Drive...", 'تم\x20رفع\x20النسخة\x20الاحتياطية\x20إلى\x20Google\x20Drive\x20بنجاح':"Backup uploaded to Google Drive successfully", 'لا\x20توجد\x20نسخة\x20احتياطية\x20محفوظة\x20على\x20Google\x20Drive\x20بعد':"No backup is saved on Google Drive yet", 'جارٍ\x20تنزيل\x20آخر\x20نسخة\x20احتياطية...':"Downloading the latest backup...", 'تم\x20استعادة\x20البيانات\x20من\x20Google\x20Drive\x20بنجاح':"Data restored from Google Drive successfully", 'الملف\x20المستعاد\x20من\x20Drive\x20غير\x20صالح':"The restored Drive file is invalid", 'حدث\x20خطأ\x20في\x20الاتصال\x20بـ\x20Google\x20Drive':"A Google Drive connection error occurred", 'تعذر\x20حفظ\x20إعداد\x20الإشعارات':"Could not save notification settings", 'تم\x20تفعيل\x20التنبيه':"Alert enabled", 'تم\x20إيقاف\x20التنبيه':"Alert disabled", 'تم\x20تفعيل\x20تسجيل\x20الدخول\x20بالبصمة':"Fingerprint login enabled", 'تم\x20إيقاف\x20تسجيل\x20الدخول\x20بالبصمة':"Fingerprint login disabled", 'تعذر\x20تنفيذ\x20العملية':"Could not complete the operation", 'تم\x20حفظ\x20النسخة\x20الاحتياطية\x20في\x20مجلد\x20NORYX\x20(داخل\x20التنزيلات)':"Backup saved in the NORYX folder inside Downloads", 'تعذر\x20حفظ\x20النسخة\x20الاحتياطية\x20على\x20الجهاز':"Could not save the backup on the device", 'تم\x20إنشاء\x20نسخة\x20احتياطية\x20بنجاح':"Backup created successfully", 'استعادة\x20البيانات؟':"Restore data?", 'سيتم\x20استبدال\x20جميع\x20بياناتك\x20الحالية\x20بالنسخة\x20المستوردة.':'Your\x20current\x20data\x20will\x20be\x20replaced\x20with\x20the\x20imported\x20backup.', 'تمت\x20الاستعادة،\x20لكن\x20ظهرت\x20مشكلة\x20في\x20سلامة\x20قاعدة\x20البيانات\x20—\x20يُنصح\x20بمراجعة\x20البيانات':"Data was restored, but a database integrity issue was detected; review is recommended", 'ملف\x20غير\x20صالح':'Invalid\x20file', 'تهيئة\x20التطبيق\x20للتسليم؟':'Prepare\x20the\x20app\x20for\x20delivery?', 'نعم،\x20احذف\x20كل\x20شيء':"Yes, delete everything", 'تم\x20تهيئة\x20التطبيق\x20بنجاح\x20—\x20جاهز\x20للتسليم\x20بحالة\x20نظيفة':"App prepared successfully — ready for delivery with clean data", 'تسجيل\x20الخروج؟':'Log\x20out?', 'سيتم\x20تسجيل\x20خروجك\x20من\x20التطبيق.':"You will be signed out of the app.", 'لا\x20يوجد\x20تقرير\x20تعطل\x20محفوظ\x20أو\x20لا\x20تتوفر\x20المشاركة\x20حالياً':"No saved crash report is available, or sharing is currently unavailable", '0\x20ر.ي':"0 Currency", 'إجمالي\x20الفاتورة':'Invoice\x20total', 'إجمالي\x20الخصم':"Total discount", 'المبلغ\x20المدفوع':"Amount paid", 'المبلغ\x20المتبقي\x20(الدين)':'Remaining\x20amount\x20(debt)', 'الرصيد\x20الحالي\x20بعد\x20الفاتورة':"Current balance after invoice", 'المتبقي\x20للتحصيل\x20من\x20إجمالي\x20حساب\x20العميل':"Remaining to collect from the customer’s total account", 'ملاحظات\x20خاصة\x20بالفاتورة':"Invoice notes", 'طرق\x20السداد':"Payment methods", 'شكرًا\x20لتعاملكم\x20معنا،\x20نأمل\x20مراجعة\x20الحساب\x20باستمرار.':'Thank\x20you\x20for\x20your\x20business.\x20Please\x20review\x20your\x20account\x20regularly.', 'صورة\x20PNG':'PNG\x20image', 'طباعة':"Print", 'واتساب':"WhatsApp", 'تيليجرام':'Telegram', 'إيميل':"Email", 'توقيع\x20العميل':"Customer signature", 'إجمالي\x20الديون':"Total debt", 'لا\x20توجد\x20عمليات\x20بعد':"No transactions yet", 'تسجيل\x20دفعة':"Record settlement", 'إضافة\x20دين':"Add debt", 'سجل\x20العمليات':"Transaction history", '▾\x20تصفية':"▾ Filter", 'عرض\x20المزيد\x20من\x20العمليات\x20▾':'Show\x20more\x20transactions\x20▾', 'عمر\x20الدين':"Debt age", '—\x20يوم':'—\x20days', 'تكرار\x20السداد':"Payment frequency", 'بيانات\x20العميل':"Customer information", 'طباعة\x20كشف\x20حساب':'Print\x20statement', 'طباعة\x20فاتورة':"Print invoice", 'إضافة\x20عميل\x20جديد':"Add new customer", 'مثال:\x20أحمد\x20محمد':"e.g. Ahmed Mohammed", 'المدينة\x20-\x20الحي':"City - district", 'ملاحظات\x20إضافية...':'Additional\x20notes...', 'حفظ\x20العميل':"Save customer", 'إجمالي\x20الديون\x20المستحقة':"Total outstanding debts", 'تمت\x20المزامنة':'Synced', '+0%\x20هذا\x20الشهر':"+0% this month", 'عدد\x20العملاء':"Customers", 'المدفوع\x20اليوم':'Paid\x20today', 'حسابات\x20متأخرة':'Overdue\x20accounts', 'المتبقي\x20تحصيله':"Remaining to collect", 'دين\x20جديد':"New debt", 'عميل\x20جديد':'New\x20customer', 'أحدث\x20المعاملات':"Recent transactions", 'عرض\x20الكل':"View all", 'ريال':'Currency', 'ريال\x20يمني':"Yemeni rial", 'ريال\x20سعودي':"Saudi riyal", 'دولار\x20أمريكي':"US dollar", 'جنيه\x20مصري':'Egyptian\x20pound', 'درهم\x20إماراتي':"UAE dirham", 'جنيه\x20سوداني':"Sudanese pound", 'دينار\x20كويتي':"Kuwaiti dinar", 'ريال\x20قطري':"Qatari riyal", 'ريال\x20عُماني':"Omani rial", 'دينار\x20بحريني':"Bahraini dinar", 'دينار\x20أردني':"Jordanian dinar", 'دينار\x20عراقي':"Iraqi dinar", 'يورو':"Euro", 'جنيه\x20إسترليني':"British pound", 'ليرة\x20تركية':"Turkish lira"
  }; !(function() {
    const _0x2795d1=_0x246300=> {
      _0x246300&&"object"==typeof _0x246300&&('string'!=typeof _0x246300.ar||'string'!=typeof _0x246300.en||_0x246300.ar===_0x246300.en||_0x531761[_0x246300.ar]||(_0x531761[_0x246300.ar]=_0x246300.en), Object.keys(_0x246300).forEach(_0x16bc26=>_0x2795d1(_0x246300[_0x16bc26])));
    }; _0x2795d1(_0x55d654);
  }
  ()); const _0x4140ca=new WeakMap(), _0xdfef1e=new WeakMap(); function _0x333e49(_0x2bc6c9) {
    const _0x3479bd=_0x2bc6c9||document, _0x5d57a3=document.createTreeWalker(_0x3479bd, NodeFilter.SHOW_TEXT), _0x2aa131=[]; let _0x1581f6; for(; _0x1581f6=_0x5d57a3.nextNode(); )_0x2aa131.push(_0x1581f6); _0x2aa131.forEach(_0x37d791=> {
      const _0x9d206c=_0x37d791.parentElement; if(!_0x9d206c||/^(SCRIPT|STYLE|TEXTAREA|INPUT)$/i["test"](_0x9d206c.tagName))return; if('en'!==_0x441286)return void(_0x4140ca.has(_0x37d791)&&(_0x37d791.nodeValue=_0x4140ca['get'](_0x37d791))); const _0x5bbb30=_0x37d791.nodeValue['replace'](/\\s+/g, '\x20').trim(); _0x531761[_0x5bbb30]&&(_0x4140ca.has(_0x37d791)||_0x4140ca["set"](_0x37d791, _0x37d791.nodeValue), _0x37d791.nodeValue=_0x37d791.nodeValue["replace"](_0x5bbb30, _0x531761[_0x5bbb30]));
    }), _0x3479bd.querySelectorAll('[placeholder],[title],[aria-label]').forEach(_0x6eacf7=> {
      ["placeholder", "title", "aria-label"].forEach(_0x5ea1dd=> {
        const _0x1c49cd=_0x6eacf7.getAttribute(_0x5ea1dd); if('en'!==_0x441286) {
          const _0x11f492=_0xdfef1e["get"](_0x6eacf7)?.[_0x5ea1dd]; return void(undefined!==_0x11f492&&_0x6eacf7.setAttribute(_0x5ea1dd, _0x11f492));
        }
        if(_0x1c49cd&&_0x531761[_0x1c49cd]) {
          const _0x4862b7=_0xdfef1e["get"](_0x6eacf7)|| {
          }; undefined===_0x4862b7[_0x5ea1dd]&&(_0x4862b7[_0x5ea1dd]=_0x1c49cd), _0xdfef1e["set"](_0x6eacf7, _0x4862b7), _0x6eacf7.setAttribute(_0x5ea1dd, _0x531761[_0x1c49cd]);
        }
      });
    });
  }
  function _0x484cce(_0x5e1971, _0x52f171) {
    const _0x486eb0=function(_0x474d37) {
      const _0x565df6=_0x474d37.split('.'); let _0x5b0c1a=_0x55d654; for(const _0x58ec40 of _0x565df6) {
        if(!_0x5b0c1a||'object'!=typeof _0x5b0c1a||!(_0x58ec40 in _0x5b0c1a))return null; _0x5b0c1a=_0x5b0c1a[_0x58ec40];
      }
      return _0x5b0c1a;
    }
    (_0x5e1971); let _0x15d795; return _0x15d795=_0x486eb0&&"object"==typeof _0x486eb0&&(_0x486eb0.ar||_0x486eb0.en)&&(_0x486eb0[_0x441286]||_0x486eb0.ar||_0x486eb0.en)||_0x5e1971, _0x52f171&&Object.keys(_0x52f171).forEach(_0x5442a5=> {
      _0x15d795=_0x15d795.replace(new RegExp('\x5c{'+_0x5442a5+'\x5c}', 'g'), _0x52f171[_0x5442a5]);
    }), _0x15d795;
  }
  function _0x41ffee() {
    document.documentElement["setAttribute"]('lang', _0x441286), document.documentElement["setAttribute"]("dir", _0x1ae62d), 'en'===_0x441286&&undefined!==_0x531761&&_0x531761[document.title]&&(document.title=_0x531761[document.title]); const _0x46ad96=document.querySelector('link[href*=\x22bootstrap.rtl.min.css\x22]'); _0x46ad96&&'en'===_0x441286?_0x46ad96.setAttribute("href", _0x46ad96.getAttribute("href").replace("bootstrap.rtl.min.css", "bootstrap.min.css")):_0x46ad96&&'ar'===_0x441286&&_0x46ad96.setAttribute("href", _0x46ad96.getAttribute("href").replace("bootstrap.min.css", "bootstrap.rtl.min.css"));
  }
  function _0xbd08da(_0x38b3bb) {
    'en'===_0x441286&&undefined!==_0x531761&&_0x531761[document.title]&&(document.title=_0x531761[document.title]); const _0x1824ca=_0x38b3bb||document; _0x1824ca.querySelectorAll('[data-i18n]').forEach(_0x56d5e8=> {
      _0x56d5e8.textContent=_0x484cce(_0x56d5e8.getAttribute("data-i18n"));
    }), _0x1824ca.querySelectorAll("[data-i18n-placeholder]").forEach(_0x29bec1=> {
      _0x29bec1.setAttribute('placeholder', _0x484cce(_0x29bec1.getAttribute("data-i18n-placeholder")));
    }), _0x1824ca.querySelectorAll("[data-i18n-title]").forEach(_0x5e31af=> {
      _0x5e31af.setAttribute('title', _0x484cce(_0x5e31af.getAttribute("data-i18n-title")));
    }), _0x1824ca.querySelectorAll("[data-i18n-aria-label]").forEach(_0x285674=> {
      _0x285674.setAttribute("aria-label", _0x484cce(_0x285674.getAttribute('data-i18n-aria-label')));
    }), _0x1824ca.querySelectorAll("[data-i18n-html]").forEach(_0x2356e9=> {
      _0x2356e9.innerHTML=_0x484cce(_0x2356e9.getAttribute("data-i18n-html"));
    }), _0x333e49(_0x1824ca);
  }
  _0x41ffee(), "loading"===document.readyState?document.addEventListener("DOMContentLoaded", ()=> {
    _0x41ffee(), _0xbd08da();
  }):(_0x41ffee(), _0xbd08da()); const _0xee76f8=new MutationObserver(_0x73c924=> {
    'en'===_0x441286&&_0x73c924.forEach(_0x4fe7ee=>_0x4fe7ee.addedNodes["forEach"](_0x527706=> {
      _0x527706.nodeType===Node.ELEMENT_NODE&&_0x333e49(_0x527706);
    }));
  }); document.documentElement&&_0xee76f8.observe(document.documentElement, {
    'childList':true, 'characterData':true, 'subtree':true
  }), window.I18N= {
    't':_0x484cce, 'setLanguage':function(_0x33ddb6) {
      if('ar'!==_0x33ddb6&&'en'!==_0x33ddb6)return false; _0x441286=_0x33ddb6, _0x1ae62d='ar'===_0x441286?"rtl":"ltr", _0x41ffee(), _0xbd08da(); try {
        window.dispatchEvent(new CustomEvent("debtix:languagechange", {
          'detail': {
            'language':_0x441286
          }
        }));
      }
      catch(_0x470894) {
      }
      return true;
    }, 'translateText':function(_0x4dc4cb) {
      return'en'!==_0x441286||'string'!=typeof _0x4dc4cb?_0x4dc4cb:_0x531761[_0x4dc4cb]||_0x4dc4cb;
    }, get 'lang'() {
      return _0x441286;
    }, get 'dir'() {
      return _0x1ae62d;
    }, 'translatePage':_0xbd08da, 'applyLangDir':_0x41ffee, 'detectSystemLang':_0x145875
  }, window.t=_0x484cce;
}
());
