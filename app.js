/* =========================================================
   Mizani | ميزاني — Interactive Bilingual Budget Tracker
   ========================================================= */
(() => {
  'use strict';

  const STORAGE_KEY = 'mizani_budget_state_v1';

  const CURRENCIES = {
    SAR: { ar: 'ر.س', en: 'SAR', decimals: 0 },
    AED: { ar: 'د.إ', en: 'AED', decimals: 0 },
    KWD: { ar: 'د.ك', en: 'KWD', decimals: 2 },
    QAR: { ar: 'ر.ق', en: 'QAR', decimals: 0 },
    EGP: { ar: 'ج.م', en: 'EGP', decimals: 0 },
    USD: { ar: '$', en: '$', decimals: 0, prefixEn: true },
    EUR: { ar: '€', en: '€', decimals: 0, prefixEn: true }
  };

  const ICONS = {
    housing: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9.5 20v-5h5v5"/></svg>`,
    food: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M4 3v7a3 3 0 0 0 6 0V3"/><path d="M7 3v18"/><path d="M16 3c0 4 3 4 3 8v10"/></svg>`,
    transport: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17h14v-5l-2-5H7l-2 5v5Z"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/><path d="M5 12h14"/></svg>`,
    bills: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/></svg>`,
    shopping: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l1 13H5L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>`,
    health: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z"/></svg>`,
    entertainment: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M10 8.5 16 12l-6 3.5V8.5Z"/></svg>`,
    other: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12h8M12 8v8"/></svg>`,
    salary: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="6" width="20" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/></svg>`,
    freelance: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>`,
    bonus: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 2.7 5.5L21 9.4l-4.5 4.4 1.1 6.2L12 17l-5.6 3 1.1-6.2L3 9.4l6.3-.9L12 3Z"/></svg>`,
    edit: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>`
  };

  const CATEGORIES = {
    housing: { type: 'expense', bucket: 'needs', color: '#D94826', bg: '#FDEBE5', ar: 'السكن والإيجار', en: 'Housing' },
    food: { type: 'expense', bucket: 'needs', color: '#E09100', bg: '#FFF3D6', ar: 'الطعام والمقاضي', en: 'Food & Groceries' },
    bills: { type: 'expense', bucket: 'needs', color: '#B45309', bg: '#FEF0DB', ar: 'الفواتير والاتصالات', en: 'Bills & Utilities' },
    transport: { type: 'expense', bucket: 'needs', color: '#0F766E', bg: '#E3F3F0', ar: 'المواصلات والوقود', en: 'Transport' },
    health: { type: 'expense', bucket: 'needs', color: '#2F855A', bg: '#E6F4EC', ar: 'الصحة والصيدلية', en: 'Health' },
    shopping: { type: 'expense', bucket: 'wants', color: '#C8332B', bg: '#FCE8E6', ar: 'التسوق', en: 'Shopping' },
    entertainment: { type: 'expense', bucket: 'wants', color: '#D97706', bg: '#FEF3C7', ar: 'المطاعم والترفيه', en: 'Dining & Fun' },
    other: { type: 'expense', bucket: 'wants', color: '#6C5A4B', bg: '#EFE7DE', ar: 'أخرى', en: 'Other' },
    salary: { type: 'income', color: '#0F766E', bg: '#E3F3F0', ar: 'الراتب', en: 'Salary' },
    freelance: { type: 'income', color: '#1D7874', bg: '#E4F2F1', ar: 'عمل حر', en: 'Freelance' },
    bonus: { type: 'income', color: '#B47B00', bg: '#FFF3D6', ar: 'مكافأة / أرباح', en: 'Bonus / Profit' }
  };

  const I18N = {
    ar: {
      brandTitle: 'ميزاني',
      brandSubtitle: 'تخطيط ذكي لفلوسك',
      pageTitle: 'ميزاني | Mizani — حاسبة ومخطط الميزانية الشخصية',
      addBtnText: 'إضافة عملية',
      heroBalanceLabel: 'الصافي المتبقي هذا الشهر',
      healthGood: 'ضمن الميزانية',
      healthWarn: 'اقتربت من السقف',
      healthOver: 'تجاوزت الميزانية',
      budgetUsed: (pct) => `تم صرف ${pct}% من سقف الميزانية`,
      incomeLabel: 'إجمالي الدخل',
      expenseLabel: 'إجمالي المصاريف',
      savingsRateLabel: 'معدل الادخار',
      savingsTarget: 'الهدف المقترح: 20%',
      opsCount: (n) => (n === 1 ? 'عملية واحدة' : n === 2 ? 'عمليتان' : `${n} عمليات`),
      tabOverview: 'نظرة عامة',
      tabTransactions: 'العمليات',
      tabBudgets: 'الميزانيات',
      tabGoals: 'أهداف الادخار',
      tabCalculator: 'حاسبة التوزيع',
      exportCsvText: 'تصدير CSV',
      resetDataText: 'بيانات تجريبية',
      chartTitle: 'توزيع المصاريف حسب الفئة',
      chartSubtitle: 'اضغط على أي فئة لتصفية العمليات',
      donutCenterLabel: 'المصاريف',
      splitTitle: 'تحليل قاعدة 50 / 30 / 20',
      splitSubtitle: 'مقارنة صرفك الفعلي بالنسب المثالية من الدخل',
      needsName: 'الاحتياجات الأساسية',
      wantsName: 'الرغبات والترفيه',
      savingsName: 'الادخار والاستثمار',
      targetWord: 'المستهدف',
      actualWord: 'الفعلي',
      recentTxTitle: 'أحدث العمليات',
      viewAllTxBtn: 'عرض الكل',
      previewGoalsTitle: 'أهداف الادخار',
      viewAllGoalsBtn: 'إدارة الأهداف',
      allTxTitle: 'سجل العمليات',
      allTxSubtitle: 'أضف وعدّل وابحث في جميع حركاتك المالية',
      searchPlaceholder: 'ابحث بالوصف...',
      filterAll: 'الكل',
      filterExpense: 'مصاريف',
      filterIncome: 'دخل',
      filterAllCats: 'كل الفئات',
      budgetsTitle: 'سقف الميزانية لكل فئة',
      budgetsSubtitle: 'عدّل الحد الشهري لأي فئة وشاهد التقدم مباشرة',
      allocatedLabel: (val) => `إجمالي المخصص: ${val}`,
      limitLabel: 'الحد الشهري',
      statusOk: 'ممتاز',
      statusWarn: 'قريب من الحد',
      statusOver: 'تجاوز الحد',
      remainingLabel: (val) => `متبقي ${val}`,
      exceededLabel: (val) => `تجاوز بـ ${val}`,
      goalsTitle: 'أهداف الادخار',
      goalsSubtitle: 'تابع تقدمك وأضف إيداعات لأهدافك المالية',
      newGoalBtnText: 'هدف جديد',
      depositBtn: 'إيداع',
      depositPlaceholder: 'مبلغ الإيداع',
      goalComplete: 'مكتمل 🎉',
      ofTarget: (target) => `من ${target}`,
      calcTitle: 'حاسبة توزيع الراتب',
      calcSubtitle: 'قسّم دخلك الشهري بمرونة وطبّق النتيجة مباشرة كميزانية',
      calcSalaryLabel: 'الدخل الشهري الصافي',
      presetBalanced: 'متوازن 50/30/20',
      presetAggressive: 'ادخار قوي 50/20/30',
      presetEssential: 'التزامات عالية 60/25/15',
      sliderNeedsLabel: 'الاحتياجات الأساسية (سكن، أكل، فواتير)',
      sliderWantsLabel: 'الرغبات والترفيه (تسوق، مطاعم، سفرات)',
      sliderSavingsLabel: 'الادخار والاستثمار',
      applyAllocationText: 'تطبيق التوزيع على ميزانية الشهر',
      calcResultTitle: 'التوزيع المقترح',
      calcResultSubtitle: 'يتم التحديث تلقائياً مع تحريك المؤشرات',
      calcAnnualLabel: 'إجمالي ادخارك المتوقع خلال سنة:',
      monthlySuffix: '/ شهر',
      footerNote: 'جميع بياناتك محفوظة محلياً على جهازك فقط.',
      txModalAdd: 'إضافة عملية جديدة',
      txModalEdit: 'تعديل العملية',
      typeExpenseBtn: 'مصروف',
      typeIncomeBtn: 'دخل',
      txAmountLabel: 'المبلغ',
      txDateLabel: 'التاريخ',
      txTitleLabel: 'الوصف',
      txTitlePlaceholder: 'مثال: مقاضي البيت، راتب الشهر...',
      txCategoryLabel: 'الفئة',
      cancelBtn: 'إلغاء',
      saveTxBtn: 'حفظ العملية',
      goalModalTitle: 'إضافة هدف ادخار',
      goalNameLabel: 'اسم الهدف',
      goalNamePlaceholder: 'مثال: رحلة اليابان، صندوق الطوارئ...',
      goalTargetLabel: 'المبلغ المستهدف',
      goalSavedLabel: 'المبلغ المدخر حالياً',
      saveGoalBtn: 'إنشاء الهدف',
      emptyTx: 'لا توجد عمليات مطابقة في هذا الشهر.',
      emptyExpenses: 'لا توجد مصاريف مسجلة في هذا الشهر بعد.',
      emptyGoals: 'لم تضف أي أهداف ادخار بعد.',
      insightNoIncome: 'أضف دخلاً لهذا الشهر ليتم حساب نسب قاعدة 50/30/20 بدقة.',
      insightGood: (rate) => `أداء ممتاز! معدل ادخارك هذا الشهر ${rate}% — استمر على هذا التوازن.`,
      insightWarn: (rate) => `أنت تدخر حالياً ${rate}% من دخلك. حاول خفض بند الرغبات قليلاً للوصول إلى 20%.`,
      insightOver: 'تنبيه: مصاريفك هذا الشهر تجاوزت دخلك! راجع فئات التسوق والمطاعم في تبويب الميزانيات.',
      toastSaved: 'تم حفظ العملية بنجاح',
      toastDeleted: 'تم حذف العملية',
      toastBudgetUpdated: 'تم تحديث سقف الميزانية',
      toastGoalAdded: 'تمت إضافة هدف الادخار',
      toastDeposited: 'تمت إضافة الإيداع للهدف',
      toastApplied: 'تم تطبيق التوزيع على ميزانيات الشهر',
      toastReset: 'تمت استعادة البيانات التجريبية',
      toastExported: 'تم تصدير ملف CSV بنجاح',
      months: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']
    },
    en: {
      brandTitle: 'Mizani',
      brandSubtitle: 'Smart personal money planner',
      pageTitle: 'Mizani | ميزاني — Personal Budget & Money Planner',
      addBtnText: 'Add Entry',
      heroBalanceLabel: 'Net remaining this month',
      healthGood: 'On track',
      healthWarn: 'Near budget cap',
      healthOver: 'Over budget',
      budgetUsed: (pct) => `${pct}% of budget limit used`,
      incomeLabel: 'Total Income',
      expenseLabel: 'Total Expenses',
      savingsRateLabel: 'Savings Rate',
      savingsTarget: 'Target: 20%',
      opsCount: (n) => (n === 1 ? '1 entry' : `${n} entries`),
      tabOverview: 'Overview',
      tabTransactions: 'Transactions',
      tabBudgets: 'Budgets',
      tabGoals: 'Savings Goals',
      tabCalculator: 'Split Calculator',
      exportCsvText: 'Export CSV',
      resetDataText: 'Demo Data',
      chartTitle: 'Spending by Category',
      chartSubtitle: 'Click any category to filter transactions',
      donutCenterLabel: 'Spent',
      splitTitle: '50 / 30 / 20 Rule Check',
      splitSubtitle: 'Actual spending compared with recommended income ratios',
      needsName: 'Essential Needs',
      wantsName: 'Wants & Lifestyle',
      savingsName: 'Savings & Investing',
      targetWord: 'Target',
      actualWord: 'Actual',
      recentTxTitle: 'Recent Transactions',
      viewAllTxBtn: 'View All',
      previewGoalsTitle: 'Savings Goals',
      viewAllGoalsBtn: 'Manage Goals',
      allTxTitle: 'Transactions Log',
      allTxSubtitle: 'Add, edit, filter, and search all your cash flow',
      searchPlaceholder: 'Search description...',
      filterAll: 'All',
      filterExpense: 'Expenses',
      filterIncome: 'Income',
      filterAllCats: 'All categories',
      budgetsTitle: 'Monthly Category Limits',
      budgetsSubtitle: 'Adjust limits per category and track progress live',
      allocatedLabel: (val) => `Total allocated: ${val}`,
      limitLabel: 'Monthly limit',
      statusOk: 'Healthy',
      statusWarn: 'Near limit',
      statusOver: 'Over limit',
      remainingLabel: (val) => `${val} left`,
      exceededLabel: (val) => `${val} over`,
      goalsTitle: 'Savings Goals',
      goalsSubtitle: 'Track progress and log deposits toward your milestones',
      newGoalBtnText: 'New Goal',
      depositBtn: 'Add',
      depositPlaceholder: 'Deposit amount',
      goalComplete: 'Reached 🎉',
      ofTarget: (target) => `of ${target}`,
      calcTitle: 'Salary Split Calculator',
      calcSubtitle: 'Plan your monthly income split and apply it straight to budgets',
      calcSalaryLabel: 'Net Monthly Income',
      presetBalanced: 'Balanced 50/30/20',
      presetAggressive: 'High Saver 50/20/30',
      presetEssential: 'High Bills 60/25/15',
      sliderNeedsLabel: 'Essential Needs (rent, food, utilities)',
      sliderWantsLabel: 'Wants & Lifestyle (shopping, dining, travel)',
      sliderSavingsLabel: 'Savings & Investments',
      applyAllocationText: 'Apply Split to Monthly Budgets',
      calcResultTitle: 'Recommended Split',
      calcResultSubtitle: 'Updates live as you adjust sliders',
      calcAnnualLabel: 'Projected annual savings:',
      monthlySuffix: '/ mo',
      footerNote: 'All your financial data stays privately inside your browser.',
      txModalAdd: 'Add New Entry',
      txModalEdit: 'Edit Entry',
      typeExpenseBtn: 'Expense',
      typeIncomeBtn: 'Income',
      txAmountLabel: 'Amount',
      txDateLabel: 'Date',
      txTitleLabel: 'Description',
      txTitlePlaceholder: 'e.g. Groceries, Monthly salary...',
      txCategoryLabel: 'Category',
      cancelBtn: 'Cancel',
      saveTxBtn: 'Save Entry',
      goalModalTitle: 'Create Savings Goal',
      goalNameLabel: 'Goal Name',
      goalNamePlaceholder: 'e.g. Japan trip, Emergency fund...',
      goalTargetLabel: 'Target Amount',
      goalSavedLabel: 'Saved So Far',
      saveGoalBtn: 'Create Goal',
      emptyTx: 'No matching transactions for this month.',
      emptyExpenses: 'No expenses logged for this month yet.',
      emptyGoals: 'No savings goals yet.',
      insightNoIncome: 'Add an income entry this month to calculate your 50/30/20 ratios.',
      insightGood: (rate) => `Great pace! You are saving ${rate}% of your income this month.`,
      insightWarn: (rate) => `You are saving ${rate}% right now. Trimming wants slightly can get you to 20%.`,
      insightOver: 'Heads up: expenses exceed income this month. Review dining and shopping limits.',
      toastSaved: 'Entry saved',
      toastDeleted: 'Entry deleted',
      toastBudgetUpdated: 'Budget limit updated',
      toastGoalAdded: 'Savings goal created',
      toastDeposited: 'Deposit added to goal',
      toastApplied: 'Split applied to monthly budgets',
      toastReset: 'Demo data restored',
      toastExported: 'CSV exported successfully',
      months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
    }
  };

  function getDefaultMonth() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }

  function createDemoState() {
    const ym = getDefaultMonth();
    const prevDate = new Date();
    prevDate.setMonth(prevDate.getMonth() - 1);
    const prevYm = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, '0')}`;

    return {
      lang: 'ar',
      currency: 'SAR',
      currentMonth: ym,
      budgets: {
        housing: 3200,
        food: 1800,
        bills: 750,
        transport: 650,
        health: 400,
        shopping: 1000,
        entertainment: 900,
        other: 400
      },
      transactions: [
        { id: 't1', type: 'income', amount: 12000, category: 'salary', date: `${ym}-01`, titleAr: 'الراتب الشهري', titleEn: 'Monthly salary' },
        { id: 't2', type: 'income', amount: 2400, category: 'freelance', date: `${ym}-12`, titleAr: 'مشروع تصميم موقع', titleEn: 'Website design project' },
        { id: 't3', type: 'expense', amount: 3000, category: 'housing', date: `${ym}-02`, titleAr: 'إيجار الشقة', titleEn: 'Apartment rent' },
        { id: 't4', type: 'expense', amount: 1120, category: 'food', date: `${ym}-05`, titleAr: 'مقاضي السوبرماركت', titleEn: 'Grocery shopping' },
        { id: 't5', type: 'expense', amount: 640, category: 'bills', date: `${ym}-07`, titleAr: 'كهرباء وإنترنت', titleEn: 'Electricity & fiber internet' },
        { id: 't6', type: 'expense', amount: 420, category: 'transport', date: `${ym}-09`, titleAr: 'بنزين وصيانة خفيفة', titleEn: 'Fuel & quick service' },
        { id: 't7', type: 'expense', amount: 780, category: 'shopping', date: `${ym}-14`, titleAr: 'ملابس ومستلزمات', titleEn: 'Clothes & essentials' },
        { id: 't8', type: 'expense', amount: 690, category: 'entertainment', date: `${ym}-18`, titleAr: 'مطاعم وكافيهات', titleEn: 'Dining & coffee' },
        { id: 't9', type: 'expense', amount: 260, category: 'health', date: `${ym}-20`, titleAr: 'صيدلية وفيتامينات', titleEn: 'Pharmacy & vitamins' },
        { id: 't10', type: 'expense', amount: 380, category: 'food', date: `${ym}-23`, titleAr: 'خضار وفواكه طازجة', titleEn: 'Fresh produce market' },
        { id: 't11', type: 'income', amount: 12000, category: 'salary', date: `${prevYm}-01`, titleAr: 'الراتب الشهري', titleEn: 'Monthly salary' },
        { id: 't12', type: 'expense', amount: 3000, category: 'housing', date: `${prevYm}-02`, titleAr: 'إيجار الشقة', titleEn: 'Apartment rent' },
        { id: 't13', type: 'expense', amount: 1450, category: 'food', date: `${prevYm}-11`, titleAr: 'مقاضي الشهر', titleEn: 'Monthly groceries' }
      ],
      goals: [
        { id: 'g1', nameAr: 'صندوق الطوارئ (6 أشهر)', nameEn: 'Emergency fund (6 mo)', target: 36000, saved: 21500 },
        { id: 'g2', nameAr: 'رحلة سفر قادمة', nameEn: 'Upcoming holiday trip', target: 12000, saved: 7400 },
        { id: 'g3', nameAr: 'لابتوب جديد للعمل', nameEn: 'New work laptop', target: 6500, saved: 4200 }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDemoState();
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.transactions)) return createDemoState();
      return parsed;
    } catch {
      return createDemoState();
    }
  }

  let state = loadState();
  let activeTab = 'overview';
  let modalTxType = 'expense';

  const $ = (id) => document.getElementById(id);

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }

  function t(key) {
    return I18N[state.lang][key];
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function formatMoney(amount, includeSign = false) {
    const cur = CURRENCIES[state.currency] || CURRENCIES.SAR;
    const abs = Math.abs(Number(amount) || 0);
    const numStr = abs.toLocaleString('en-US', {
      minimumFractionDigits: cur.decimals,
      maximumFractionDigits: cur.decimals
    });
    const sign = includeSign ? (amount < 0 ? '-' : amount > 0 ? '+' : '') : (amount < 0 ? '-' : '');
    if (state.lang === 'en' && cur.prefixEn) {
      return `${sign}${cur.en}${numStr}`;
    }
    const sym = state.lang === 'ar' ? cur.ar : cur.en;
    const signedNum = sign ? `\u200E${sign}${numStr}\u200E` : numStr;
    return `${signedNum} ${sym}`;
  }

  function getTxTitle(tx) {
    if (tx.title) return tx.title;
    return state.lang === 'ar' ? (tx.titleAr || tx.titleEn || '') : (tx.titleEn || tx.titleAr || '');
  }

  function getGoalName(g) {
    if (g.name) return g.name;
    return state.lang === 'ar' ? (g.nameAr || g.nameEn || '') : (g.nameEn || g.nameAr || '');
  }

  function getCatLabel(catKey) {
    const c = CATEGORIES[catKey] || CATEGORIES.other;
    return state.lang === 'ar' ? c.ar : c.en;
  }

  function getMonthTransactions() {
    return state.transactions
      .filter((tx) => tx.date && tx.date.startsWith(state.currentMonth))
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id.localeCompare(a.id)));
  }

  function getMonthTotals(txs) {
    let income = 0;
    let expense = 0;
    let incomeCount = 0;
    let expenseCount = 0;
    const byCat = {};
    let needs = 0;
    let wants = 0;

    txs.forEach((tx) => {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') {
        income += amt;
        incomeCount += 1;
      } else {
        expense += amt;
        expenseCount += 1;
        byCat[tx.category] = (byCat[tx.category] || 0) + amt;
        const bucket = (CATEGORIES[tx.category] && CATEGORIES[tx.category].bucket) || 'wants';
        if (bucket === 'needs') needs += amt;
        else wants += amt;
      }
    });

    const net = income - expense;
    const savingsRate = income > 0 ? Math.round((net / income) * 100) : 0;
    const budgetCap = Object.values(state.budgets).reduce((s, v) => s + (Number(v) || 0), 0);
    return { income, expense, net, savingsRate, incomeCount, expenseCount, byCat, needs, wants, budgetCap };
  }

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ---------- Render Helpers ---------- */
  function applyLanguage() {
    const isAr = state.lang === 'ar';
    document.documentElement.lang = isAr ? 'ar' : 'en';
    document.documentElement.dir = isAr ? 'rtl' : 'ltr';
    document.title = t('pageTitle');

    const textMap = [
      'brandTitle', 'brandSubtitle', 'addBtnText', 'heroBalanceLabel',
      'incomeLabel', 'expenseLabel', 'savingsRateLabel', 'savingsTargetText',
      'tabOverview', 'tabTransactions', 'tabBudgets', 'tabGoals', 'tabCalculator',
      'exportCsvText', 'resetDataText', 'chartTitle', 'chartSubtitle',
      'donutCenterLabel', 'splitTitle', 'splitSubtitle', 'recentTxTitle',
      'viewAllTxBtn', 'previewGoalsTitle', 'viewAllGoalsBtn', 'allTxTitle',
      'allTxSubtitle', 'budgetsTitle', 'budgetsSubtitle', 'goalsTitle',
      'goalsSubtitle', 'newGoalBtnText', 'calcTitle', 'calcSubtitle',
      'calcSalaryLabel', 'presetBalanced', 'presetAggressive', 'presetEssential',
      'sliderNeedsLabel', 'sliderWantsLabel', 'sliderSavingsLabel',
      'applyAllocationText', 'calcResultTitle', 'calcResultSubtitle',
      'footerNote', 'typeExpenseBtn', 'typeIncomeBtn', 'txAmountLabel',
      'txDateLabel', 'txTitleLabel', 'txCategoryLabel', 'cancelTxModalBtn',
      'saveTxBtn', 'goalModalTitle', 'goalNameLabel', 'goalTargetLabel',
      'goalSavedLabel', 'cancelGoalModalBtn', 'saveGoalBtn'
    ];
    textMap.forEach((id) => {
      const el = $(id);
      if (!el) return;
      const key = id === 'savingsTargetText' ? 'savingsTarget' : id === 'cancelTxModalBtn' || id === 'cancelGoalModalBtn' ? 'cancelBtn' : id;
      if (typeof t(key) === 'string') el.textContent = t(key);
    });

    $('txSearchInput').placeholder = t('searchPlaceholder');
    $('txTitleInput').placeholder = t('txTitlePlaceholder');
    $('goalNameInput').placeholder = t('goalNamePlaceholder');
    $('langToggleBtn').querySelector('.lang-badge').textContent = isAr ? 'EN' : 'عربي';

    // Update type filter options
    const typeFilter = $('txTypeFilter');
    const prevTypeVal = typeFilter.value;
    typeFilter.innerHTML = `
      <option value="all">${t('filterAll')}</option>
      <option value="expense">${t('filterExpense')}</option>
      <option value="income">${t('filterIncome')}</option>
    `;
    typeFilter.value = prevTypeVal || 'all';

    // Update category filter options
    const catFilter = $('txCategoryFilter');
    const prevCatVal = catFilter.value;
    catFilter.innerHTML = `<option value="all">${t('filterAllCats')}</option>` +
      Object.keys(CATEGORIES).map((k) => `<option value="${k}">${getCatLabel(k)}</option>`).join('');
    catFilter.value = prevCatVal || 'all';

    // Month label
    const [y, m] = state.currentMonth.split('-').map(Number);
    $('currentMonthLabel').textContent = `${t('months')[m - 1]} ${y}`;
    $('currencySelect').value = state.currency;

    // Localize landmark and control aria-labels
    $('prevMonthBtn').setAttribute('aria-label', isAr ? 'الشهر السابق' : 'Previous month');
    $('nextMonthBtn').setAttribute('aria-label', isAr ? 'الشهر التالي' : 'Next month');
    $('currencySelect').setAttribute('aria-label', isAr ? 'العملة' : 'Currency');
    $('fabAddBtn').setAttribute('aria-label', isAr ? 'إضافة عملية جديدة' : 'Add new entry');
    const ms = document.querySelector('.month-switcher');
    if (ms) ms.setAttribute('aria-label', isAr ? 'اختيار الشهر' : 'Select month');
    const hero = document.querySelector('.hero-grid');
    if (hero) hero.setAttribute('aria-label', isAr ? 'الملخص المالي' : 'Financial summary');
    const nav = document.querySelector('.tabs-bar');
    if (nav) nav.setAttribute('aria-label', isAr ? 'أقسام التطبيق' : 'App sections');
    const donut = $('donutSvg');
    if (donut) donut.setAttribute('aria-label', isAr ? 'مخطط توزيع المصاريف' : 'Spending distribution chart');
  }

  function renderHero(totals) {
    $('netBalanceValue').textContent = formatMoney(totals.net);
    $('totalIncomeValue').textContent = formatMoney(totals.income);
    $('totalExpenseValue').textContent = formatMoney(totals.expense);
    $('incomeCountText').textContent = t('opsCount')(totals.incomeCount);
    $('expenseCountText').textContent = t('opsCount')(totals.expenseCount);
    $('savingsRateValue').textContent = `${totals.savingsRate}%`;

    const pct = totals.budgetCap > 0 ? Math.round((totals.expense / totals.budgetCap) * 100) : 0;
    const clampedPct = Math.min(100, Math.max(0, pct));
    $('budgetUsedText').textContent = t('budgetUsed')(pct);
    $('budgetTotalCapText').textContent = formatMoney(totals.budgetCap);
    $('heroProgressBar').setAttribute('aria-valuenow', String(clampedPct));

    const fill = $('heroProgressFill');
    fill.style.width = `${clampedPct}%`;
    fill.classList.toggle('over', pct > 100);

    const chip = $('heroHealthChip');
    chip.classList.remove('warn', 'over');
    if (pct > 100) {
      chip.textContent = t('healthOver');
      chip.classList.add('over');
    } else if (pct >= 80) {
      chip.textContent = t('healthWarn');
      chip.classList.add('warn');
    } else {
      chip.textContent = t('healthGood');
    }
  }

  function renderDonut(totals) {
    const svg = $('donutSvg');
    const legend = $('donutLegend');
    $('chartTotalTag').textContent = formatMoney(totals.expense);
    $('donutCenterLabel').textContent = t('donutCenterLabel');
    $('donutCenterValue').textContent = formatMoney(totals.expense);

    const entries = Object.entries(totals.byCat).sort((a, b) => b[1] - a[1]);
    const radius = 82;
    const circumference = 2 * Math.PI * radius;

    if (!entries.length || totals.expense <= 0) {
      svg.innerHTML = `<circle cx="110" cy="110" r="${radius}" fill="none" stroke="#F0E4D5" stroke-width="24"></circle>`;
      legend.innerHTML = `<li class="empty-state">${t('emptyExpenses')}</li>`;
      return;
    }

    let offset = 0;
    const circles = entries.map(([catKey, val]) => {
      const ratio = val / totals.expense;
      const segLen = ratio * circumference;
      const cat = CATEGORIES[catKey] || CATEGORIES.other;
      const circle = `<circle class="donut-segment" cx="110" cy="110" r="${radius}" fill="none" stroke="${cat.color}" stroke-width="24" stroke-dasharray="${segLen.toFixed(2)} ${circumference.toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" data-cat="${catKey}"></circle>`;
      offset += segLen;
      return circle;
    }).join('');

    svg.innerHTML = `<circle cx="110" cy="110" r="${radius}" fill="none" stroke="#F0E4D5" stroke-width="24"></circle>${circles}`;

    legend.innerHTML = entries.map(([catKey, val]) => {
      const cat = CATEGORIES[catKey] || CATEGORIES.other;
      const pct = Math.round((val / totals.expense) * 100);
      return `
        <li class="legend-item" data-cat="${catKey}">
          <div class="legend-left">
            <span class="legend-dot" style="background:${cat.color}"></span>
            <span class="legend-name">${escapeHtml(getCatLabel(catKey))}</span>
          </div>
          <div class="legend-right tabular">
            <span class="legend-pct">${pct}%</span>
            <span class="legend-val">${formatMoney(val)}</span>
          </div>
        </li>
      `;
    }).join('');

    const bindHoverAndClick = (el) => {
      const catKey = el.getAttribute('data-cat');
      const val = totals.byCat[catKey];
      el.addEventListener('mouseenter', () => {
        $('donutCenterLabel').textContent = getCatLabel(catKey);
        $('donutCenterValue').textContent = formatMoney(val);
      });
      el.addEventListener('mouseleave', () => {
        $('donutCenterLabel').textContent = t('donutCenterLabel');
        $('donutCenterValue').textContent = formatMoney(totals.expense);
      });
      el.addEventListener('click', () => {
        $('txCategoryFilter').value = catKey;
        $('txTypeFilter').value = 'expense';
        switchTab('transactions');
      });
    };

    svg.querySelectorAll('.donut-segment').forEach(bindHoverAndClick);
    legend.querySelectorAll('.legend-item').forEach(bindHoverAndClick);
  }

  function renderSplitAnalysis(totals) {
    const container = $('splitBarsContainer');
    const base = totals.income > 0 ? totals.income : 0;
    const rows = [
      { name: t('needsName'), actual: totals.needs, targetPct: 50, color: '#D94826' },
      { name: t('wantsName'), actual: totals.wants, targetPct: 30, color: '#E09100' },
      { name: t('savingsName'), actual: Math.max(0, totals.net), targetPct: 20, color: '#0F766E' }
    ];

    container.innerHTML = rows.map((row) => {
      const actualPct = base > 0 ? Math.round((row.actual / base) * 100) : 0;
      const barWidth = Math.min(100, Math.max(0, actualPct));
      return `
        <div class="split-row">
          <div class="split-row-head">
            <span class="split-name">${escapeHtml(row.name)}</span>
            <span class="split-nums tabular">${formatMoney(row.actual)}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${barWidth}%; background:${row.color}"></div>
          </div>
          <div class="split-meta tabular">
            <span>${t('actualWord')}: ${actualPct}%</span>
            <span>${t('targetWord')}: ${row.targetPct}% (${formatMoney((base * row.targetPct) / 100)})</span>
          </div>
        </div>
      `;
    }).join('');

    const banner = $('insightBanner');
    banner.className = 'insight-banner';
    if (base <= 0) {
      banner.textContent = t('insightNoIncome');
    } else if (totals.net < 0) {
      banner.classList.add('alert');
      banner.textContent = t('insightOver');
    } else if (totals.savingsRate >= 20) {
      banner.classList.add('good');
      banner.textContent = t('insightGood')(totals.savingsRate);
    } else {
      banner.textContent = t('insightWarn')(totals.savingsRate);
    }
  }

  function renderTxRow(tx, showActions = true) {
    const cat = CATEGORIES[tx.category] || CATEGORIES.other;
    const icon = ICONS[tx.category] || ICONS.other;
    const amtClass = tx.type === 'income' ? 'income' : 'expense';
    const signedAmt = tx.type === 'income' ? tx.amount : -tx.amount;

    return `
      <div class="tx-row">
        <div class="tx-icon-box" style="background:${cat.bg}; color:${cat.color}">${icon}</div>
        <div class="tx-main">
          <div class="tx-title">${escapeHtml(getTxTitle(tx))}</div>
          <div class="tx-meta">
            <span class="tx-cat-tag">${escapeHtml(getCatLabel(tx.category))}</span>
            <span class="tabular">${escapeHtml(tx.date)}</span>
          </div>
        </div>
        <div class="tx-amount ${amtClass} tabular">${formatMoney(signedAmt, true)}</div>
        ${showActions ? `
          <div class="tx-actions">
            <button type="button" class="tx-action-btn edit" data-edit-id="${tx.id}" aria-label="edit">${ICONS.edit}</button>
            <button type="button" class="tx-action-btn delete" data-del-id="${tx.id}" aria-label="delete">${ICONS.trash}</button>
          </div>
        ` : ''}
      </div>
    `;
  }

  function bindTxActions(container) {
    container.querySelectorAll('[data-edit-id]').forEach((btn) => {
      btn.addEventListener('click', () => openTxModal(btn.getAttribute('data-edit-id')));
    });
    container.querySelectorAll('[data-del-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-del-id');
        state.transactions = state.transactions.filter((tx) => tx.id !== id);
        saveState();
        renderAll();
        showToast(t('toastDeleted'));
      });
    });
  }

  function renderTransactions(txs) {
    const recentContainer = $('recentTxList');
    if (!txs.length) {
      recentContainer.innerHTML = `<div class="empty-state">${t('emptyTx')}</div>`;
    } else {
      recentContainer.innerHTML = txs.slice(0, 5).map((tx) => renderTxRow(tx, false)).join('');
    }

    const q = ($('txSearchInput').value || '').trim().toLowerCase();
    const typeF = $('txTypeFilter').value;
    const catF = $('txCategoryFilter').value;

    const filtered = txs.filter((tx) => {
      if (typeF !== 'all' && tx.type !== typeF) return false;
      if (catF !== 'all' && tx.category !== catF) return false;
      if (q) {
        const hay = `${getTxTitle(tx)} ${getCatLabel(tx.category)}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const fullContainer = $('fullTxList');
    if (!filtered.length) {
      fullContainer.innerHTML = `<div class="empty-state">${t('emptyTx')}</div>`;
    } else {
      fullContainer.innerHTML = filtered.map((tx) => renderTxRow(tx, true)).join('');
      bindTxActions(fullContainer);
    }
  }

  function renderBudgets(totals) {
    const expenseCats = Object.keys(CATEGORIES).filter((k) => CATEGORIES[k].type === 'expense');
    $('budgetTotalAllocated').textContent = t('allocatedLabel')(formatMoney(totals.budgetCap));

    const grid = $('budgetsGrid');
    grid.innerHTML = expenseCats.map((catKey) => {
      const cat = CATEGORIES[catKey];
      const spent = totals.byCat[catKey] || 0;
      const limit = Number(state.budgets[catKey]) || 0;
      const pct = limit > 0 ? Math.round((spent / limit) * 100) : (spent > 0 ? 100 : 0);
      const barWidth = Math.min(100, Math.max(0, pct));

      let statusCls = '';
      let statusTxt = t('statusOk');
      let barColor = cat.color;
      if (pct > 100) {
        statusCls = 'over';
        statusTxt = t('statusOver');
        barColor = '#C8332B';
      } else if (pct >= 80) {
        statusCls = 'warn';
        statusTxt = t('statusWarn');
        barColor = '#E09100';
      }

      const diff = limit - spent;
      const diffText = diff >= 0 ? t('remainingLabel')(formatMoney(diff)) : t('exceededLabel')(formatMoney(Math.abs(diff)));

      return `
        <div class="budget-card">
          <div class="budget-card-top">
            <div class="budget-cat-info">
              <div class="tx-icon-box" style="background:${cat.bg}; color:${cat.color}; width:36px; height:36px;">${ICONS[catKey]}</div>
              <span class="budget-cat-name">${escapeHtml(getCatLabel(catKey))}</span>
            </div>
            <span class="budget-status-tag ${statusCls}">${statusTxt}</span>
          </div>
          <div class="budget-numbers tabular">
            <span>${formatMoney(spent)}</span>
            <span>${diffText}</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${barWidth}%; background:${barColor}"></div>
          </div>
          <div class="budget-edit-row">
            <label for="limit-${catKey}">${t('limitLabel')}</label>
            <input type="number" id="limit-${catKey}" class="budget-limit-input tabular" min="0" step="50" value="${limit}" data-budget-cat="${catKey}" />
          </div>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-budget-cat]').forEach((input) => {
      input.addEventListener('change', () => {
        const key = input.getAttribute('data-budget-cat');
        state.budgets[key] = Math.max(0, Number(input.value) || 0);
        saveState();
        renderAll();
        showToast(t('toastBudgetUpdated'));
      });
    });
  }

  function renderGoals() {
    const preview = $('previewGoalsList');
    const grid = $('goalsGrid');

    if (!state.goals.length) {
      const empty = `<div class="empty-state">${t('emptyGoals')}</div>`;
      preview.innerHTML = empty;
      grid.innerHTML = empty;
      return;
    }

    preview.innerHTML = state.goals.slice(0, 3).map((g) => {
      const pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
      return `
        <div>
          <div class="split-row-head">
            <span class="split-name">${escapeHtml(getGoalName(g))}</span>
            <span class="goal-pct tabular">${pct}%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%; background:${pct >= 100 ? '#0F766E' : '#D94826'}"></div>
          </div>
          <div class="split-meta tabular">
            <span>${formatMoney(g.saved)}</span>
            <span>${t('ofTarget')(formatMoney(g.target))}</span>
          </div>
        </div>
      `;
    }).join('');

    grid.innerHTML = state.goals.map((g) => {
      const pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
      const done = g.saved >= g.target;
      return `
        <div class="goal-card">
          <div class="goal-top">
            <span class="goal-name">${escapeHtml(getGoalName(g))}</span>
            <div style="display:flex; align-items:center; gap:6px;">
              <span class="goal-pct tabular">${done ? t('goalComplete') : pct + '%'}</span>
              <button type="button" class="tx-action-btn delete" data-del-goal="${g.id}" aria-label="delete goal">${ICONS.trash}</button>
            </div>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%; background:${done ? '#0F766E' : '#D94826'}"></div>
          </div>
          <div class="goal-nums tabular">
            <span>${formatMoney(g.saved)}</span>
            <span>${t('ofTarget')(formatMoney(g.target))}</span>
          </div>
          <form class="goal-deposit-row" data-goal-deposit="${g.id}">
            <input type="number" class="goal-deposit-input tabular" min="1" step="1" placeholder="${t('depositPlaceholder')}" required />
            <button type="submit" class="goal-deposit-btn">+ ${t('depositBtn')}</button>
          </form>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-del-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-del-goal');
        state.goals = state.goals.filter((g) => g.id !== id);
        saveState();
        renderGoals();
      });
    });

    grid.querySelectorAll('[data-goal-deposit]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = form.getAttribute('data-goal-deposit');
        const input = form.querySelector('input');
        const amt = Number(input.value) || 0;
        if (amt <= 0) return;
        const goal = state.goals.find((g) => g.id === id);
        if (goal) {
          goal.saved += amt;
          saveState();
          renderGoals();
          showToast(t('toastDeposited'));
        }
      });
    });
  }

  function renderCalculator(changedSlider = null) {
    const salary = Math.max(0, Number($('calcSalaryInput').value) || 0);
    let needs = Number($('sliderNeeds').value);
    let wants = Number($('sliderWants').value);
    let savings = Number($('sliderSavings').value);

    // Keep sum locked cleanly to 100%
    if (changedSlider === 'needs') {
      const rem = Math.max(0, 100 - needs);
      const oldOther = wants + savings;
      if (oldOther > 0) {
        wants = Math.round((wants / oldOther) * rem);
        savings = rem - wants;
      } else {
        wants = Math.round(rem * 0.6);
        savings = rem - wants;
      }
    } else if (changedSlider === 'wants') {
      const rem = Math.max(0, 100 - wants);
      savings = Math.max(0, Math.min(rem, savings));
      needs = rem - savings;
    } else if (changedSlider === 'savings') {
      const rem = Math.max(0, 100 - savings);
      wants = Math.max(0, Math.min(rem, wants));
      needs = rem - wants;
    } else {
      const total = needs + wants + savings;
      if (total !== 100) {
        savings = Math.max(0, 100 - needs - wants);
      }
    }

    $('sliderNeeds').value = needs;
    $('sliderWants').value = wants;
    $('sliderSavings').value = savings;
    $('sliderNeedsPct').textContent = `${needs}%`;
    $('sliderWantsPct').textContent = `${wants}%`;
    $('sliderSavingsPct').textContent = `${savings}%`;

    const needsAmt = (salary * needs) / 100;
    const wantsAmt = (salary * wants) / 100;
    const savingsAmt = (salary * savings) / 100;

    $('calcStackBar').innerHTML = `
      <div class="calc-stack-seg" style="width:${needs}%; background:#D94826"></div>
      <div class="calc-stack-seg" style="width:${wants}%; background:#E09100"></div>
      <div class="calc-stack-seg" style="width:${savings}%; background:#0F766E"></div>
    `;

    $('calcResultsGrid').innerHTML = [
      { label: t('needsName'), pct: needs, amt: needsAmt, color: '#D94826' },
      { label: t('wantsName'), pct: wants, amt: wantsAmt, color: '#E09100' },
      { label: t('savingsName'), pct: savings, amt: savingsAmt, color: '#0F766E' }
    ].map((item) => `
      <div class="calc-result-card">
        <div class="calc-result-left">
          <span class="calc-dot" style="background:${item.color}"></span>
          <div>
            <div class="calc-result-title">${escapeHtml(item.label)}</div>
            <div class="calc-result-sub tabular">${item.pct}%</div>
          </div>
        </div>
        <div class="calc-result-amount tabular">${formatMoney(item.amt)} <small style="font-size:0.72rem; color:var(--ink-subtle)">${t('monthlySuffix')}</small></div>
      </div>
    `).join('');

    $('calcAnnualBox').innerHTML = `
      <span>${t('calcAnnualLabel')}</span>
      <strong class="tabular">${formatMoney(savingsAmt * 12)}</strong>
    `;
  }

  function renderAll() {
    applyLanguage();
    const txs = getMonthTransactions();
    const totals = getMonthTotals(txs);
    renderHero(totals);
    renderDonut(totals);
    renderSplitAnalysis(totals);
    renderTransactions(txs);
    renderBudgets(totals);
    renderGoals();
    renderCalculator();
  }

  /* ---------- Tabs & Modals ---------- */
  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      const isActive = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === `view-${tabName}`);
    });
  }

  function populateTxCategoryOptions(type, selected = null) {
    const select = $('txCategorySelect');
    const keys = Object.keys(CATEGORIES).filter((k) => CATEGORIES[k].type === type);
    select.innerHTML = keys.map((k) => `<option value="${k}">${getCatLabel(k)}</option>`).join('');
    select.value = selected && keys.includes(selected) ? selected : keys[0];
  }

  function setModalType(type, selectedCat = null) {
    modalTxType = type;
    $('typeExpenseBtn').classList.toggle('active', type === 'expense');
    $('typeIncomeBtn').classList.toggle('active', type === 'income');
    populateTxCategoryOptions(type, selectedCat);
  }

  function openTxModal(editId = null) {
    const modal = $('txModal');
    const form = $('txForm');
    form.reset();
    $('txEditId').value = '';

    if (editId) {
      const tx = state.transactions.find((item) => item.id === editId);
      if (!tx) return;
      $('txModalTitle').textContent = t('txModalEdit');
      $('txEditId').value = tx.id;
      setModalType(tx.type, tx.category);
      $('txAmountInput').value = tx.amount;
      $('txDateInput').value = tx.date;
      $('txTitleInput').value = getTxTitle(tx);
    } else {
      $('txModalTitle').textContent = t('txModalAdd');
      setModalType('expense');
      const today = new Date().toISOString().slice(0, 10);
      $('txDateInput').value = today.startsWith(state.currentMonth) ? today : `${state.currentMonth}-01`;
    }

    modal.hidden = false;
    setTimeout(() => $('txAmountInput').focus(), 40);
  }

  function closeTxModal() {
    $('txModal').hidden = true;
  }

  function openGoalModal() {
    $('goalForm').reset();
    $('goalSavedInput').value = '0';
    $('goalModal').hidden = false;
    setTimeout(() => $('goalNameInput').focus(), 40);
  }

  function closeGoalModal() {
    $('goalModal').hidden = true;
  }

  function shiftMonth(delta) {
    const [y, m] = state.currentMonth.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    state.currentMonth = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    saveState();
    renderAll();
  }

  function exportCsv() {
    const txs = getMonthTransactions();
    const header = ['Date', 'Type', 'Category', 'Title', 'Amount', 'Currency'];
    const rows = txs.map((tx) => [
      tx.date,
      tx.type,
      getCatLabel(tx.category),
      `"${getTxTitle(tx).replace(/"/g, '""')}"`,
      tx.amount,
      state.currency
    ]);
    const csv = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mizani-${state.currentMonth}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(t('toastExported'));
  }

  /* ---------- Event Wiring ---------- */
  $('prevMonthBtn').addEventListener('click', () => shiftMonth(-1));
  $('nextMonthBtn').addEventListener('click', () => shiftMonth(1));

  $('currencySelect').addEventListener('change', (e) => {
    state.currency = e.target.value;
    saveState();
    renderAll();
  });

  $('langToggleBtn').addEventListener('click', () => {
    state.lang = state.lang === 'ar' ? 'en' : 'ar';
    saveState();
    renderAll();
  });

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
  });

  document.querySelectorAll('[data-go-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-go-tab')));
  });

  $('openAddModalBtn').addEventListener('click', () => openTxModal());
  $('fabAddBtn').addEventListener('click', () => openTxModal());
  $('closeTxModalBtn').addEventListener('click', closeTxModal);
  $('cancelTxModalBtn').addEventListener('click', closeTxModal);
  $('txModal').addEventListener('click', (e) => { if (e.target === $('txModal')) closeTxModal(); });

  $('typeExpenseBtn').addEventListener('click', () => setModalType('expense'));
  $('typeIncomeBtn').addEventListener('click', () => setModalType('income'));

  $('txForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const editId = $('txEditId').value;
    const amount = Number($('txAmountInput').value);
    const date = $('txDateInput').value;
    const title = $('txTitleInput').value.trim();
    const category = $('txCategorySelect').value;

    if (!amount || amount <= 0 || !date || !title) return;

    if (editId) {
      const idx = state.transactions.findIndex((tx) => tx.id === editId);
      if (idx !== -1) {
        state.transactions[idx] = { id: editId, type: modalTxType, amount, date, category, title };
      }
    } else {
      state.transactions.push({
        id: 't_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        type: modalTxType,
        amount,
        date,
        category,
        title
      });
    }

    state.currentMonth = date.slice(0, 7);
    saveState();
    closeTxModal();
    renderAll();
    showToast(t('toastSaved'));
  });

  $('txSearchInput').addEventListener('input', () => renderTransactions(getMonthTransactions()));
  $('txTypeFilter').addEventListener('change', () => renderTransactions(getMonthTransactions()));
  $('txCategoryFilter').addEventListener('change', () => renderTransactions(getMonthTransactions()));

  $('openGoalModalBtn').addEventListener('click', openGoalModal);
  $('closeGoalModalBtn').addEventListener('click', closeGoalModal);
  $('cancelGoalModalBtn').addEventListener('click', closeGoalModal);
  $('goalModal').addEventListener('click', (e) => { if (e.target === $('goalModal')) closeGoalModal(); });

  $('goalForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('goalNameInput').value.trim();
    const target = Number($('goalTargetInput').value) || 0;
    const saved = Math.max(0, Number($('goalSavedInput').value) || 0);
    if (!name || target <= 0) return;

    state.goals.push({
      id: 'g_' + Date.now(),
      name,
      target,
      saved
    });
    saveState();
    closeGoalModal();
    renderGoals();
    showToast(t('toastGoalAdded'));
  });

  $('exportCsvBtn').addEventListener('click', exportCsv);

  $('resetDataBtn').addEventListener('click', () => {
    const lang = state.lang;
    const cur = state.currency;
    state = createDemoState();
    state.lang = lang;
    state.currency = cur;
    saveState();
    renderAll();
    showToast(t('toastReset'));
  });

  // Calculator events
  $('calcSalaryInput').addEventListener('input', () => renderCalculator());
  $('sliderNeeds').addEventListener('input', () => {
    document.querySelectorAll('.preset-chip').forEach((c) => c.classList.remove('active'));
    renderCalculator('needs');
  });
  $('sliderWants').addEventListener('input', () => {
    document.querySelectorAll('.preset-chip').forEach((c) => c.classList.remove('active'));
    renderCalculator('wants');
  });
  $('sliderSavings').addEventListener('input', () => {
    document.querySelectorAll('.preset-chip').forEach((c) => c.classList.remove('active'));
    renderCalculator('savings');
  });

  document.querySelectorAll('.preset-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.preset-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      const [n, w, s] = chip.getAttribute('data-preset').split(',').map(Number);
      $('sliderNeeds').value = n;
      $('sliderWants').value = w;
      $('sliderSavings').value = s;
      renderCalculator();
    });
  });

  $('applyAllocationBtn').addEventListener('click', () => {
    const salary = Math.max(0, Number($('calcSalaryInput').value) || 0);
    const needsTotal = (salary * Number($('sliderNeeds').value)) / 100;
    const wantsTotal = (salary * Number($('sliderWants').value)) / 100;

    // Distribute sensibly across category budgets
    const round50 = (v) => Math.max(50, Math.round(v / 50) * 50);
    state.budgets = {
      housing: round50(needsTotal * 0.48),
      food: round50(needsTotal * 0.25),
      bills: round50(needsTotal * 0.11),
      transport: round50(needsTotal * 0.10),
      health: round50(needsTotal * 0.06),
      shopping: round50(wantsTotal * 0.42),
      entertainment: round50(wantsTotal * 0.42),
      other: round50(wantsTotal * 0.16)
    };
    saveState();
    renderAll();
    switchTab('budgets');
    showToast(t('toastApplied'));
  });

  // Escape key closes open modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeTxModal();
      closeGoalModal();
    }
  });

  // Initial render
  renderAll();
})();
