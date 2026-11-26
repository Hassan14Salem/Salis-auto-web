import type { JobStage, Locale, ServiceLineCategory } from '../types/jobCard';

export interface TranslationDictionary {
  appName: string;
  appSubtitle: string;
  boardTitle: string;
  boardDescription: string;
  languageSwitchLabel: string;
  languageSwitchAria: string;
  searchPlaceholder: string;
  searchLabel: string;
  clearSearch: string;
  allStages: string;
  stageCountsSummary: string;
  stages: Record<JobStage, string>;
  stageDescriptions: Record<JobStage, string>;
  categories: Record<ServiceLineCategory, string>;
  card: {
    jobNumber: string;
    plateNumber: string;
    vehicle: string;
    customer: string;
    technician: string;
    total: string;
    serviceLinesCount: string;
    selectHint: string;
  };
  details: {
    title: string;
    selectPromptTitle: string;
    selectPromptDescription: string;
    closePanel: string;
    customerInfo: string;
    vehicleInfo: string;
    assignedTechnician: string;
    phone: string;
    notes: string;
    serviceLinesTitle: string;
    customerVehicleSection: string;
    repairProgressSection: string;
    servicesAndPartsSection: string;
    financialSummarySection: string;
    labourItemsTitle: string;
    partsItemsTitle: string;
    noLabourItems: string;
    noPartsItems: string;
    lineItem: string;
    lineCategory: string;
    lineQty: string;
    lineUnitPrice: string;
    lineTotal: string;
    subtotal: string;
    vat: string;
    grandTotal: string;
    currentStage: string;
    nextStage: string;
    moveToNextStage: string;
    movingStage: string;
    terminalStageReached: string;
    stageMoveSuccess: string;
    stageMoveError: string;
    approveQuote: string;
    rejectQuote: string;
    submittingDecision: string;
    quoteApprovedSuccess: string;
    quoteRejectedSuccess: string;
    quoteDecisionError: string;
    retry: string;
    loadingDetails: string;
    errorLoadingDetails: string;
    quoteStatusLabel: string;
    quoteStatusPending: string;
    quoteStatusApproved: string;
    quoteStatusRejected: string;
    refreshBoard: string;
  };
  states: {
    loadingBoard: string;
    errorBoardTitle: string;
    errorBoardDescription: string;
    retry: string;
    emptyBoardTitle: string;
    emptyBoardDescription: string;
    emptyFilteredTitle: string;
    emptyFilteredDescription: string;
    resetFilters: string;
  };
  pagination: {
    navigationLabel: string;
    pageSizeLabel: string;
    previous: string;
    next: string;
    pageNumberAria: (page: number) => string;
    showingRange: (start: number, end: number, total: number) => string;
  };
}

export const translations: Record<Locale, TranslationDictionary> = {
  ar: {
    appName: 'سلس أوتو',
    appSubtitle: 'نظام إدارة أوامر العمل بالورشة',
    boardTitle: 'لوحة أوامر العمل',
    boardDescription: 'متابعة حالة المركبات وتحديث مراحل الصيانة',
    languageSwitchLabel: 'English',
    languageSwitchAria: 'التبديل إلى اللغة الإنجليزية',
    searchPlaceholder: 'ابحث برقم اللوحة، رقم أمر العمل، أو اسم العميل...',
    searchLabel: 'بحث في أوامر العمل',
    clearSearch: 'مسح البحث',
    allStages: 'الكل',
    stageCountsSummary: 'أمر عمل',
    stages: {
      CHECKED_IN: 'تم الاستلام',
      INSPECTION: 'الفحص والتشخيص',
      AWAITING_APPROVAL: 'بانتظار الموافقة',
      IN_REPAIR: 'قيد الإصلاح',
      QUALITY_CHECK: 'فحص الجودة',
      READY_FOR_DELIVERY: 'جاهز للتسليم',
    },
    stageDescriptions: {
      CHECKED_IN: 'تم تسجيل دخول المركبة واستلامها',
      INSPECTION: 'جارٍ فحص الأعطال وإعداد التقدير',
      AWAITING_APPROVAL: 'بانتظار موافقة العميل على التكلفة',
      IN_REPAIR: 'المركبة تحت الصيانة الفنية الآن',
      QUALITY_CHECK: 'فحص نهائي وتجربة أداء بعد الإصلاح',
      READY_FOR_DELIVERY: 'المركبة جاهزة للاستلام من العميل',
    },
    categories: {
      labor: 'أجور عمل',
      parts: 'قطع غيار',
      diagnostics: 'فحص كمبيوتر',
    },
    card: {
      jobNumber: 'رقم الأمر',
      plateNumber: 'رقم اللوحة',
      vehicle: 'المركبة',
      customer: 'العميل',
      technician: 'الفني المسؤول',
      total: 'الإجمالي',
      serviceLinesCount: 'بنود الخدمة',
      selectHint: 'عرض التفاصيل',
    },
    details: {
      title: 'تفاصيل أمر العمل',
      selectPromptTitle: 'اختر أمر عمل لعرض التفاصيل',
      selectPromptDescription:
        'اضغط على أي بطاقة من القائمة لعرض بنود الخدمة، الضريبة، وتحديث المرحلة.',
      closePanel: 'إغلاق لوحة التفاصيل',
      customerInfo: 'العميل',
      vehicleInfo: 'المركبة',
      assignedTechnician: 'الفني المسؤول',
      phone: 'رقم الجوال',
      notes: 'ملاحظات الاستقبال',
      serviceLinesTitle: 'بنود الخدمة وقطع الغيار',
      customerVehicleSection: 'بيانات العميل والمركبة',
      repairProgressSection: 'تقدم مراحل الصيانة',
      servicesAndPartsSection: 'الخدمات وقطع الغيار',
      financialSummarySection: 'الملخص المالي',
      labourItemsTitle: 'بنود أجور العمل والخدمات',
      partsItemsTitle: 'قطع الغيار',
      noLabourItems: 'لا توجد بنود أجور عمل مسجلة.',
      noPartsItems: 'لا توجد قطع غيار مسجلة.',
      lineItem: 'البند',
      lineCategory: 'الفئة',
      lineQty: 'الكمية',
      lineUnitPrice: 'سعر الوحدة',
      lineTotal: 'المجموع',
      subtotal: 'المجموع الفرعي',
      vat: 'ضريبة القيمة المضافة (15%)',
      grandTotal: 'الإجمالي شامل الضريبة',
      currentStage: 'المرحلة الحالية',
      nextStage: 'المرحلة التالية',
      moveToNextStage: 'نقل إلى المرحلة التالية',
      movingStage: 'جارٍ تحديث المرحلة...',
      terminalStageReached: 'وصل أمر العمل إلى المرحلة النهائية (جاهز للتسليم)',
      stageMoveSuccess: 'تم تحديث مرحلة أمر العمل بنجاح إلى:',
      stageMoveError: 'تعذر تحديث المرحلة. يرجى المحاولة مرة أخرى.',
      approveQuote: 'اعتماد عرض السعر',
      rejectQuote: 'رفض عرض السعر',
      submittingDecision: 'جارٍ تسجيل القرار...',
      quoteApprovedSuccess: 'تم اعتماد عرض السعر ونقل المركبة إلى قيد الإصلاح.',
      quoteRejectedSuccess: 'تم رفض عرض السعر وتجهيز المركبة للتسليم.',
      quoteDecisionError: 'تعذر تنفيذ قرار عرض السعر. يرجى المحاولة مرة أخرى.',
      retry: 'إعادة المحاولة',
      loadingDetails: 'جارٍ تحميل تفاصيل أمر العمل...',
      errorLoadingDetails: 'حدث خطأ أثناء تحميل تفاصيل أمر العمل.',
      quoteStatusLabel: 'حالة عرض السعر',
      quoteStatusPending: 'بانتظار موافقة العميل',
      quoteStatusApproved: 'معتمد من العميل',
      quoteStatusRejected: 'مرفوض من العميل',
      refreshBoard: 'تحديث البيانات',
    },
    states: {
      loadingBoard: 'جارٍ تحميل أوامر العمل...',
      errorBoardTitle: 'تعذر تحميل أوامر العمل',
      errorBoardDescription: 'حدث خطأ أثناء الاتصال بالخادم أو التحقق من البيانات.',
      retry: 'إعادة المحاولة',
      emptyBoardTitle: 'لا توجد أوامر عمل حالياً',
      emptyBoardDescription: 'ستظهر أوامر العمل الجديدة هنا فور تسجيلها في الورشة.',
      emptyFilteredTitle: 'لا توجد نتائج مطابقة',
      emptyFilteredDescription: 'جرّب تعديل كلمة البحث أو اختيار مرحلة أخرى.',
      resetFilters: 'إعادة ضبط الفلاتر',
    },
    pagination: {
      navigationLabel: 'ترقيم صفحات جدول أوامر العمل',
      pageSizeLabel: 'عدد الصفوف:',
      previous: 'السابق',
      next: 'التالي',
      pageNumberAria: (page: number) => `الصفحة ${page}`,
      showingRange: (start: number, end: number, total: number) =>
        `عرض ${start}–${end} من أصل ${total}`,
    },
  },
  en: {
    appName: 'SALIS AUTO',
    appSubtitle: 'Workshop Job-Card Management',
    boardTitle: 'Job-Card Board',
    boardDescription: 'Track vehicle service progress and advance workshop stages',
    languageSwitchLabel: 'العربية',
    languageSwitchAria: 'Switch to Arabic',
    searchPlaceholder: 'Search by plate number, job number, or customer name...',
    searchLabel: 'Search job cards',
    clearSearch: 'Clear search',
    allStages: 'All',
    stageCountsSummary: 'job cards',
    stages: {
      CHECKED_IN: 'Checked In',
      INSPECTION: 'Inspection',
      AWAITING_APPROVAL: 'Awaiting Approval',
      IN_REPAIR: 'In Repair',
      QUALITY_CHECK: 'Quality Check',
      READY_FOR_DELIVERY: 'Ready for Delivery',
    },
    stageDescriptions: {
      CHECKED_IN: 'Vehicle checked in and logged at reception',
      INSPECTION: 'Technical inspection and estimate in progress',
      AWAITING_APPROVAL: 'Waiting for customer approval on estimate',
      IN_REPAIR: 'Active repair and parts replacement underway',
      QUALITY_CHECK: 'Final road test and quality assurance check',
      READY_FOR_DELIVERY: 'Completed and ready for customer handover',
    },
    categories: {
      labor: 'Labor',
      parts: 'Parts',
      diagnostics: 'Diagnostics',
    },
    card: {
      jobNumber: 'Job #',
      plateNumber: 'Plate',
      vehicle: 'Vehicle',
      customer: 'Customer',
      technician: 'Technician',
      total: 'Total',
      serviceLinesCount: 'Service lines',
      selectHint: 'View details',
    },
    details: {
      title: 'Job-Card Details',
      selectPromptTitle: 'Select a job card to inspect',
      selectPromptDescription:
        'Choose any job card from the board to review service lines, VAT breakdown, and advance its stage.',
      closePanel: 'Close details panel',
      customerInfo: 'Customer',
      vehicleInfo: 'Vehicle',
      assignedTechnician: 'Assigned Technician',
      phone: 'Mobile',
      notes: 'Reception Notes',
      serviceLinesTitle: 'Service Lines & Parts',
      customerVehicleSection: 'Customer & Vehicle Information',
      repairProgressSection: 'Repair Progress',
      servicesAndPartsSection: 'Services & Spare Parts',
      financialSummarySection: 'Financial Summary',
      labourItemsTitle: 'Labour Items',
      partsItemsTitle: 'Spare Parts Items',
      noLabourItems: 'No labour items recorded.',
      noPartsItems: 'No spare parts recorded.',
      lineItem: 'Item',
      lineCategory: 'Type',
      lineQty: 'Qty',
      lineUnitPrice: 'Unit Price',
      lineTotal: 'Total',
      subtotal: 'Subtotal',
      vat: 'VAT (15%)',
      grandTotal: 'Total (incl. VAT)',
      currentStage: 'Current Stage',
      nextStage: 'Next Stage',
      moveToNextStage: 'Move to Next Stage',
      movingStage: 'Updating stage...',
      terminalStageReached: 'This job card has reached the final stage (Ready for Delivery).',
      stageMoveSuccess: 'Job card successfully moved to:',
      stageMoveError: 'Failed to update stage. Please try again.',
      approveQuote: 'Approve Quote',
      rejectQuote: 'Reject Quote',
      submittingDecision: 'Submitting decision...',
      quoteApprovedSuccess: 'Quote approved and vehicle moved to In Repair.',
      quoteRejectedSuccess: 'Quote rejected and vehicle marked Ready for Delivery.',
      quoteDecisionError: 'Failed to submit quote decision. Please try again.',
      retry: 'Retry',
      loadingDetails: 'Loading job-card details...',
      errorLoadingDetails: 'Unable to load job-card details.',
      quoteStatusLabel: 'Quotation Status',
      quoteStatusPending: 'Pending Customer Approval',
      quoteStatusApproved: 'Approved by Customer',
      quoteStatusRejected: 'Rejected by Customer',
      refreshBoard: 'Refresh',
    },
    states: {
      loadingBoard: 'Loading job cards...',
      errorBoardTitle: 'Failed to load job cards',
      errorBoardDescription: 'An error occurred while fetching or validating workshop data.',
      retry: 'Retry',
      emptyBoardTitle: 'No job cards yet',
      emptyBoardDescription: 'New workshop job cards will appear here once checked in.',
      emptyFilteredTitle: 'No matching job cards',
      emptyFilteredDescription: 'Try adjusting your search query or selecting another stage filter.',
      resetFilters: 'Reset filters',
    },
    pagination: {
      navigationLabel: 'Job cards pagination',
      pageSizeLabel: 'Rows:',
      previous: 'Previous',
      next: 'Next',
      pageNumberAria: (page: number) => `Page ${page}`,
      showingRange: (start: number, end: number, total: number) =>
        `Showing ${start}–${end} of ${total}`,
    },
  },
};
