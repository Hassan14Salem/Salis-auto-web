import { calculateJobTotals } from '../domain/money';
import type { JobCardDetail, JobCardSummary } from '../types/jobCard';

const INITIAL_JOB_CARDS: ReadonlyArray<JobCardDetail> = [
  {
    id: 'jc-101',
    jobNumber: 'JC-2026-0101',
    stage: 'CHECKED_IN',
    customerName: {
      ar: 'عبدالله بن فهد القحطاني',
      en: 'Abdullah Fahad Al-Qahtani',
    },
    customerPhone: '+966 50 412 8891',
    vehicle: {
      make: { ar: 'تويوتا', en: 'Toyota' },
      model: { ar: 'كامري', en: 'Camry' },
      year: 2023,
      plateNumber: { ar: 'ر ي ض 4821', en: 'RYD 4821' },
    },
    technicianName: {
      ar: 'خالد السبيعي',
      en: 'Khalid Al-Subaie',
    },
    customerEmail: 'customer@test.com',
    totalHalalas: 0,
    serviceLineCount: 2,
    createdAt: '2026-11-25T07:30:00.000Z',
    updatedAt: '2026-11-25T07:45:00.000Z',
    notes: {
      ar: 'صوت طقطقة خفيف عند الفرامل الأمامية مع طلب صيانة 40,000 كم.',
      en: 'Light squeak from front brakes; requested 40,000 km scheduled service.',
    },
    serviceLines: [
      {
        id: 'sl-101-1',
        name: { ar: 'صيانة دورية 40,000 كم وتبديل زيت المحرك', en: '40,000 km Periodic Service & Engine Oil' },
        category: 'labor',
        quantity: 1,
        unitPriceHalalas: 45000,
      },
      {
        id: 'sl-101-2',
        name: { ar: 'فلتر زيت أصلي + فلتر هواء', en: 'OEM Oil Filter + Air Filter' },
        category: 'parts',
        quantity: 1,
        unitPriceHalalas: 18500,
      },
    ],
  },
  {
    id: 'jc-102',
    jobNumber: 'JC-2026-0102',
    stage: 'INSPECTION',
    customerName: {
      ar: 'سارة محمد العتيبي',
      en: 'Sarah Mohammed Al-Otaibi',
    },
    customerPhone: '+966 55 782 1940',
    vehicle: {
      make: { ar: 'لكزس', en: 'Lexus' },
      model: { ar: 'ES 350', en: 'ES 350' },
      year: 2024,
      plateNumber: { ar: 'ح م د 9034', en: 'HMD 9034' },
    },
    technicianName: {
      ar: 'يوسف الحربي',
      en: 'Yousef Al-Harbi',
    },
    customerEmail: 'customer@test.com',
    totalHalalas: 0,
    serviceLineCount: 3,
    createdAt: '2026-11-25T08:05:00.000Z',
    updatedAt: '2026-11-25T08:40:00.000Z',
    notes: {
      ar: 'إضاءة لمبة فحص المحرك مع اهتزاز بسيط عند التوقف.',
      en: 'Check-engine light illuminated with minor vibration at idle.',
    },
    serviceLines: [
      {
        id: 'sl-102-1',
        name: { ar: 'فحص كمبيوتر شامل وتشخيص الأعطال', en: 'Full OBD-II Computer Diagnostics' },
        category: 'diagnostics',
        quantity: 1,
        unitPriceHalalas: 25000,
      },
      {
        id: 'sl-102-2',
        name: { ar: 'تنظيف بوابة الهواء وحساس MAF', en: 'Throttle Body & MAF Sensor Cleaning' },
        category: 'labor',
        quantity: 1,
        unitPriceHalalas: 32000,
      },
      {
        id: 'sl-102-3',
        name: { ar: 'بواجي إيريديوم أصلية (طقم 6 حبات)', en: 'OEM Iridium Spark Plugs (Set of 6)' },
        category: 'parts',
        quantity: 6,
        unitPriceHalalas: 8500,
      },
    ],
  },
  {
    id: 'jc-103',
    jobNumber: 'JC-2026-0103',
    stage: 'AWAITING_APPROVAL',
    customerName: {
      ar: 'فيصل عبدالعزيز الدوسري',
      en: 'Faisal Abdulaziz Al-Dosari',
    },
    customerPhone: '+966 54 319 6602',
    vehicle: {
      make: { ar: 'جي إم سي', en: 'GMC' },
      model: { ar: 'يوكن', en: 'Yukon' },
      year: 2022,
      plateNumber: { ar: 'د س ر 7710', en: 'DSR 7710' },
    },
    technicianName: {
      ar: 'طارق المالكي',
      en: 'Tariq Al-Malki',
    },
    customerEmail: 'customer@test.com',
    totalHalalas: 0,
    serviceLineCount: 3,
    createdAt: '2026-11-24T13:15:00.000Z',
    updatedAt: '2026-11-25T09:10:00.000Z',
    notes: {
      ar: 'ضعف تبريد المكيف أثناء الوقوف في الظهر.',
      en: 'Weak A/C cooling while idling in midday traffic.',
    },
    serviceLines: [
      {
        id: 'sl-103-1',
        name: { ar: 'كمبريسور مكيف أصلي', en: 'OEM A/C Compressor Assembly' },
        category: 'parts',
        quantity: 1,
        unitPriceHalalas: 245000,
      },
      {
        id: 'sl-103-2',
        name: { ar: 'تنظيف دائرة التكييف وتعبئة فريون R134a', en: 'A/C Flush & R134a Refrigerant Recharge' },
        category: 'labor',
        quantity: 1,
        unitPriceHalalas: 55000,
      },
      {
        id: 'sl-103-3',
        name: { ar: 'فحص تسريب غاز التكييف بالنيتروجين', en: 'Nitrogen Pressure Leak Test' },
        category: 'diagnostics',
        quantity: 1,
        unitPriceHalalas: 15000,
      },
    ],
  },
  {
    id: 'jc-104',
    jobNumber: 'JC-2026-0104',
    stage: 'IN_REPAIR',
    customerName: {
      ar: 'نورة سعد الغامدي',
      en: 'Noura Saad Al-Ghamdi',
    },
    customerPhone: '+966 56 901 3345',
    vehicle: {
      make: { ar: 'هيونداي', en: 'Hyundai' },
      model: { ar: 'توسان', en: 'Tucson' },
      year: 2023,
      plateNumber: { ar: 'س ع د 2198', en: 'SAD 2198' },
    },
    technicianName: {
      ar: 'ماجد الشمري',
      en: 'Majed Al-Shammari',
    },
    totalHalalas: 0,
    serviceLineCount: 4,
    createdAt: '2026-11-24T10:00:00.000Z',
    updatedAt: '2026-11-25T09:30:00.000Z',
    notes: {
      ar: 'استبدال فحمات الفرامل الأمامية والخلفية مع خرط الهوبات.',
      en: 'Replace front and rear brake pads and resurface rotors.',
    },
    serviceLines: [
      {
        id: 'sl-104-1',
        name: { ar: 'طقم فحمات فرامل أمامية سيراميك', en: 'Front Ceramic Brake Pad Set' },
        category: 'parts',
        quantity: 1,
        unitPriceHalalas: 38000,
      },
      {
        id: 'sl-104-2',
        name: { ar: 'طقم فحمات فرامل خلفية', en: 'Rear Brake Pad Set' },
        category: 'parts',
        quantity: 1,
        unitPriceHalalas: 29500,
      },
      {
        id: 'sl-104-3',
        name: { ar: 'خرط هوبات أمامية وخلفية', en: 'Front & Rear Rotor Resurfacing' },
        category: 'labor',
        quantity: 4,
        unitPriceHalalas: 7500,
      },
      {
        id: 'sl-104-4',
        name: { ar: 'أجور فك وتركيب الفرامل وتبديل الزيت', en: 'Brake Replacement & Fluid Bleed Labor' },
        category: 'labor',
        quantity: 1,
        unitPriceHalalas: 26000,
      },
    ],
  },
  {
    id: 'jc-105',
    jobNumber: 'JC-2026-0105',
    stage: 'IN_REPAIR',
    customerName: {
      ar: 'عمر سليمان الزهراني',
      en: 'Omar Sulaiman Al-Zahrani',
    },
    customerPhone: '+966 53 644 7120',
    vehicle: {
      make: { ar: 'نيسان', en: 'Nissan' },
      model: { ar: 'باترول', en: 'Patrol' },
      year: 2021,
      plateNumber: { ar: 'ن س ن 6502', en: 'NSN 6502' },
    },
    technicianName: {
      ar: 'خالد السبيعي',
      en: 'Khalid Al-Subaie',
    },
    customerEmail: 'customer@test.com',
    totalHalalas: 0,
    serviceLineCount: 2,
    createdAt: '2026-11-24T09:20:00.000Z',
    updatedAt: '2026-11-25T10:05:00.000Z',
    notes: {
      ar: 'انحراف في المقود جهة اليمين مع تآكل غير منتظم للإطارات.',
      en: 'Steering pulls right with uneven front tire wear.',
    },
    serviceLines: [
      {
        id: 'sl-105-1',
        name: { ar: 'تغيير ذراع دركسون داخلي وخارجي', en: 'Inner & Outer Tie Rod Replacement' },
        category: 'parts',
        quantity: 2,
        unitPriceHalalas: 42000,
      },
      {
        id: 'sl-105-2',
        name: { ar: 'وزن أذرعة وميزان إلكتروني رباعي', en: '4-Wheel Computerized Alignment' },
        category: 'labor',
        quantity: 1,
        unitPriceHalalas: 28000,
      },
    ],
  },
  {
    id: 'jc-106',
    jobNumber: 'JC-2026-0106',
    stage: 'QUALITY_CHECK',
    customerName: {
      ar: 'تركي بندر المطيري',
      en: 'Turki Bandar Al-Mutairi',
    },
    customerPhone: '+966 59 208 4419',
    vehicle: {
      make: { ar: 'فورد', en: 'Ford' },
      model: { ar: 'تورس', en: 'Taurus' },
      year: 2024,
      plateNumber: { ar: 'ف ر د 3315', en: 'FRD 3315' },
    },
    technicianName: {
      ar: 'يوسف الحربي',
      en: 'Yousef Al-Harbi',
    },
    customerEmail: 'customer@test.com',
    totalHalalas: 0,
    serviceLineCount: 2,
    createdAt: '2026-11-23T15:00:00.000Z',
    updatedAt: '2026-11-25T10:30:00.000Z',
    notes: {
      ar: 'تبديل زيت القير والفلتر مع فحص تجربة الطريق.',
      en: 'Transmission fluid and filter service plus road test verification.',
    },
    serviceLines: [
      {
        id: 'sl-106-1',
        name: { ar: 'زيت قير أوتوماتيك أصلي (7 لتر)', en: 'OEM Automatic Transmission Fluid (7L)' },
        category: 'parts',
        quantity: 7,
        unitPriceHalalas: 9500,
      },
      {
        id: 'sl-106-2',
        name: { ar: 'فلتر قير وأجور التبديل والبرمجة', en: 'Transmission Filter & TCM Reset Labor' },
        category: 'labor',
        quantity: 1,
        unitPriceHalalas: 48000,
      },
    ],
  },
  {
    id: 'jc-107',
    jobNumber: 'JC-2026-0107',
    stage: 'READY_FOR_DELIVERY',
    customerName: {
      ar: 'ريم خالد السالم',
      en: 'Reem Khalid Al-Salem',
    },
    customerPhone: '+966 50 875 9912',
    vehicle: {
      make: { ar: 'مرسيدس', en: 'Mercedes-Benz' },
      model: { ar: 'C 200', en: 'C 200' },
      year: 2023,
      plateNumber: { ar: 'م ر س 1180', en: 'MRS 1180' },
    },
    technicianName: {
      ar: 'طارق المالكي',
      en: 'Tariq Al-Malki',
    },
    customerEmail: 'customer@test.com',
    totalHalalas: 0,
    serviceLineCount: 3,
    createdAt: '2026-11-23T08:45:00.000Z',
    updatedAt: '2026-11-25T11:00:00.000Z',
    notes: {
      ar: 'صيانة B الدورية شاملة الفلاتر والفحص الكامل.',
      en: 'Service B maintenance including filters and full safety inspection.',
    },
    serviceLines: [
      {
        id: 'sl-107-1',
        name: { ar: 'باقة صيانة B الدورية', en: 'Scheduled Service B Package' },
        category: 'labor',
        quantity: 1,
        unitPriceHalalas: 95000,
      },
      {
        id: 'sl-107-2',
        name: { ar: 'طقم فلاتر (زيت، هواء، مكيف)', en: 'Filter Kit (Oil, Air, Cabin)' },
        category: 'parts',
        quantity: 1,
        unitPriceHalalas: 64000,
      },
      {
        id: 'sl-107-3',
        name: { ar: 'فحص إلكتروني وتصفير عداد الصيانة', en: 'Star Diagnostics & Service Interval Reset' },
        category: 'diagnostics',
        quantity: 1,
        unitPriceHalalas: 20000,
      },
    ],
  },
  {
    id: 'jc-108',
    jobNumber: 'JC-2026-0108',
    stage: 'AWAITING_APPROVAL',
    customerName: {
      ar: 'ناصر إبراهيم الشهري',
      en: 'Nasser Ibrahim Al-Shehri',
    },
    customerPhone: '+966 58 112 5044',
    vehicle: {
      make: { ar: 'كيا', en: 'Kia' },
      model: { ar: 'K5', en: 'K5' },
      year: 2022,
      plateNumber: { ar: 'ك ي ا 5049', en: 'KIA 5049' },
    },
    technicianName: {
      ar: 'ماجد الشمري',
      en: 'Majed Al-Shammari',
    },
    totalHalalas: 0,
    serviceLineCount: 2,
    createdAt: '2026-11-25T06:50:00.000Z',
    updatedAt: '2026-11-25T09:50:00.000Z',
    notes: {
      ar: 'ضعف تشغيل الصباح وفحص البطارية والدينمو.',
      en: 'Slow morning crank; requested battery and alternator check.',
    },
    serviceLines: [
      {
        id: 'sl-108-1',
        name: { ar: 'بطارية AGM 70 أمبير مع ضمان سنتين', en: '70Ah AGM Battery (2-Year Warranty)' },
        category: 'parts',
        quantity: 1,
        unitPriceHalalas: 58000,
      },
      {
        id: 'sl-108-2',
        name: { ar: 'فحص نظام الشحن والتركيب', en: 'Charging System Test & Installation' },
        category: 'diagnostics',
        quantity: 1,
        unitPriceHalalas: 12000,
      },
    ],
  },
  {
    id: 'jc-109',
    jobNumber: 'JC-2026-0109',
    stage: 'CHECKED_IN',
    customerName: {
      ar: 'سلطان راشد البقمي',
      en: 'Sultan Rashid Al-Buqami',
    },
    customerPhone: '+966 55 340 8821',
    vehicle: {
      make: { ar: 'شيفروليه', en: 'Chevrolet' },
      model: { ar: 'تاهو', en: 'Tahoe' },
      year: 2023,
      plateNumber: { ar: 'ش ف ر 8204', en: 'CHV 8204' },
    },
    technicianName: {
      ar: 'خالد السبيعي',
      en: 'Khalid Al-Subaie',
    },
    customerEmail: 'customer@test.com',
    totalHalalas: 0,
    serviceLineCount: 2,
    createdAt: '2026-11-26T06:15:00.000Z',
    updatedAt: '2026-11-26T06:30:00.000Z',
    notes: {
      ar: 'فحص نظام التعليق الخلفي قبل السفر.',
      en: 'Pre-trip rear suspension inspection requested.',
    },
    serviceLines: [
      {
        id: 'sl-109-1',
        name: { ar: 'فحص نظام التعليق والهيئة السفلية', en: 'Suspension & Undercarriage Inspection' },
        category: 'diagnostics',
        quantity: 1,
        unitPriceHalalas: 18000,
      },
      {
        id: 'sl-109-2',
        name: { ar: 'تغيير زيت المحرك تخليقي بالكامل 0W-20', en: 'Full Synthetic 0W-20 Oil Service' },
        category: 'labor',
        quantity: 1,
        unitPriceHalalas: 39000,
      },
    ],
  },
  {
    id: 'jc-110',
    jobNumber: 'JC-2026-0110',
    stage: 'INSPECTION',
    customerName: {
      ar: 'هدى عبدالرحمن الفايز',
      en: 'Huda Abdulrahman Al-Fayez',
    },
    customerPhone: '+966 50 923 4177',
    vehicle: {
      make: { ar: 'مازدا', en: 'Mazda' },
      model: { ar: 'CX-9', en: 'CX-9' },
      year: 2024,
      plateNumber: { ar: 'م ز د 4412', en: 'MZD 4412' },
    },
    technicianName: {
      ar: 'يوسف الحربي',
      en: 'Yousef Al-Harbi',
    },
    customerEmail: 'customer@test.com',
    totalHalalas: 0,
    serviceLineCount: 2,
    createdAt: '2026-11-26T06:40:00.000Z',
    updatedAt: '2026-11-26T07:10:00.000Z',
    notes: {
      ar: 'ارتفاع حرارة المحرك عند الزحام وفحص الرديتر والمراوح.',
      en: 'Engine temperature rising in traffic; check radiator and cooling fans.',
    },
    serviceLines: [
      {
        id: 'sl-110-1',
        name: { ar: 'فحص ضغط دورة التبريد والمراوح', en: 'Cooling System Pressure & Fan Test' },
        category: 'diagnostics',
        quantity: 1,
        unitPriceHalalas: 16000,
      },
      {
        id: 'sl-110-2',
        name: { ar: 'تغيير بلف الحرارة مع سائل تبريد أصلي', en: 'Thermostat Replacement & OEM Coolant' },
        category: 'parts',
        quantity: 1,
        unitPriceHalalas: 34000,
      },
    ],
  },
  {
    id: 'jc-111',
    jobNumber: 'JC-2026-0111',
    stage: 'QUALITY_CHECK',
    customerName: {
      ar: 'بندر صالح التميمي',
      en: 'Bandar Saleh Al-Tamimi',
    },
    customerPhone: '+966 56 417 2093',
    vehicle: {
      make: { ar: 'هوندا', en: 'Honda' },
      model: { ar: 'أكورد', en: 'Accord' },
      year: 2023,
      plateNumber: { ar: 'هـ ن د 6071', en: 'HND 6071' },
    },
    technicianName: {
      ar: 'ماجد الشمري',
      en: 'Majed Al-Shammari',
    },
    totalHalalas: 0,
    serviceLineCount: 2,
    createdAt: '2026-11-25T11:20:00.000Z',
    updatedAt: '2026-11-26T07:50:00.000Z',
    notes: {
      ar: 'تغيير رمان بلي أمامي يمين وتجربة القيادة للتأكد من اختفاء الصوت.',
      en: 'Front-right wheel bearing replaced; final noise check on road test.',
    },
    serviceLines: [
      {
        id: 'sl-111-1',
        name: { ar: 'رمان بلي هوب أمامي يمين أصلي', en: 'OEM Front-Right Wheel Hub Bearing' },
        category: 'parts',
        quantity: 1,
        unitPriceHalalas: 52000,
      },
      {
        id: 'sl-111-2',
        name: { ar: 'أجور فك وتركيب الرمان وفحص الطريق', en: 'Bearing Replacement & Road Test Labor' },
        category: 'labor',
        quantity: 1,
        unitPriceHalalas: 31000,
      },
    ],
  },
  {
    id: 'jc-112',
    jobNumber: 'JC-2026-0112',
    stage: 'READY_FOR_DELIVERY',
    customerName: {
      ar: 'أحمد منصور الحقباني',
      en: 'Ahmed Mansour Al-Haqbani',
    },
    customerPhone: '+966 54 880 1532',
    vehicle: {
      make: { ar: 'جيلي', en: 'Geely' },
      model: { ar: 'مونجارو', en: 'Monjaro' },
      year: 2024,
      plateNumber: { ar: 'ج ي ل 9920', en: 'GLY 9920' },
    },
    technicianName: {
      ar: 'طارق المالكي',
      en: 'Tariq Al-Malki',
    },
    customerEmail: 'customer@test.com',
    totalHalalas: 0,
    serviceLineCount: 2,
    createdAt: '2026-11-25T09:00:00.000Z',
    updatedAt: '2026-11-26T08:15:00.000Z',
    notes: {
      ar: 'صيانة 20,000 كم وتبديل فلتر المكيف.',
      en: '20,000 km scheduled maintenance and cabin filter replacement.',
    },
    serviceLines: [
      {
        id: 'sl-112-1',
        name: { ar: 'صيانة 20,000 كم الشاملة', en: '20,000 km Scheduled Service' },
        category: 'labor',
        quantity: 1,
        unitPriceHalalas: 42000,
      },
      {
        id: 'sl-112-2',
        name: { ar: 'فلتر مكيف وفلتر زيت أصلي', en: 'OEM Cabin & Oil Filters' },
        category: 'parts',
        quantity: 1,
        unitPriceHalalas: 21500,
      },
    ],
  },
];

function hydrateTotals(card: JobCardDetail): JobCardDetail {
  const { totalHalalas } = calculateJobTotals(card.serviceLines);
  return {
    ...card,
    serviceLineCount: card.serviceLines.length,
    totalHalalas,
  };
}

let jobCardsStore: JobCardDetail[] = INITIAL_JOB_CARDS.map(hydrateTotals);

export function resetMockJobCards(): void {
  jobCardsStore = INITIAL_JOB_CARDS.map((card) =>
    hydrateTotals({
      ...card,
      serviceLines: card.serviceLines.map((line) => ({ ...line })),
    }),
  );
}

export function listMockJobCardSummaries(): JobCardSummary[] {
  return jobCardsStore.map(({ customerPhone: _p, createdAt: _c, notes: _n, serviceLines: _s, ...summary }) => ({
    ...summary,
  }));
}

export function findMockJobCardById(id: string): JobCardDetail | undefined {
  return jobCardsStore.find((card) => card.id === id);
}

export function updateMockJobCard(updated: JobCardDetail): void {
  jobCardsStore = jobCardsStore.map((card) => (card.id === updated.id ? hydrateTotals(updated) : card));
}

export function resetMockJobCardById(id: string): JobCardDetail | undefined {
  const initial = INITIAL_JOB_CARDS.find((card) => card.id === id);
  if (!initial) {
    return undefined;
  }
  const hydrated = hydrateTotals({
    ...initial,
    serviceLines: initial.serviceLines.map((line) => ({ ...line })),
  });
  jobCardsStore = jobCardsStore.map((card) => (card.id === id ? hydrated : card));
  return hydrated;
}
