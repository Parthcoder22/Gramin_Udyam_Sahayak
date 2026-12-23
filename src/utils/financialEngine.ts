// =============================================================================
// Gramin Udyam Sahayak – Deterministic Financial Engine
// Harmonized with P11 Specification & NBCFDC Concessional Credit Rules
// =============================================================================

export type SchemeCode = 'MICRO_FINANCE' | 'TERM_LOAN';

export interface RepaymentEntry {
  quarter: number;
  type: 'MORATORIUM' | 'REPAYMENT';
  principalPaid: number;
  interestPaid: number;
  totalPayment: number;
  balance: number;
}

export interface AllocationLineItem {
  label: string;
  labelHi: string;
  labelGu: string;
  category: 'CAPEX' | 'OPEX';
  percent: number;
  amount: number;
}

export interface FinancialCalculation {
  userContribution: number;
  totalProjectSize: number;
  rawLoanAmount: number;
  maxLoanEligibility: number;
  effectiveContribution: number;
  equityShortfall: number;
  schemeCode: SchemeCode;
  activeScheme: string;
  interestRate: number;
  tenureMonths: number;
  tenureYears: number;
  gracePeriodMonths: number;
  totalQuarters: number;
  graceQuarters: number;
  repaymentQuarters: number;
  quarterlyInstallment: number;
  moratoriumMonthlyInterest: number;
  estimatedEMI: number; // Post-moratorium equivalent monthly installment (aligned with quarterly schedule)
  totalInterestPayable: number;
  totalRepaymentAmount: number;
  capexAmount: number;
  opexAmount: number;
  capexPercent: number;
  opexPercent: number;
  schemeExceeded: boolean;
  repaymentSchedule: RepaymentEntry[];
  allocationBreakdown: AllocationLineItem[];
}

export interface SectorBenchmark {
  monthlyRevenuePerLakh: number;
  operatingExpenseRatio: number;
  capexPercent: number;
  opexPercent: number;
  suggestedPriceUnit: string;
  benchmarkPrice: string;
  localAvg: string;
  expenseItems: {
    label: string;
    labelHi: string;
    labelGu: string;
    share: number; // sums to 1.0
  }[];
  allocationItems: {
    label: string;
    labelHi: string;
    labelGu: string;
    category: 'CAPEX' | 'OPEX';
    percent: number; // sums to 100
  }[];
}

export interface ViabilityMetrics {
  estimatedMonthlyRevenue: number;
  estimatedMonthlyExpenses: number;
  netMonthlySurplus: number;
  dscr: number;
  breakEvenMonths: number;
  viabilityRating: 'STRONG' | 'MODERATE' | 'WEAK';
  monthlyExpenseBreakdown: {
    label: string;
    labelHi: string;
    labelGu: string;
    amount: number;
  }[];
}

export const SCHEME_RULES = {
  MICRO_FINANCE: {
    code: 'MICRO_FINANCE' as SchemeCode,
    name: 'Micro Finance Scheme',
    maxProjectCost: 140000,
    maxLoan: 125000,
    interestRate: 6.5,
    tenureMonths: 36,
    gracePeriodMonths: 3,
  },
  TERM_LOAN: {
    code: 'TERM_LOAN' as SchemeCode,
    name: 'Term Loan Scheme',
    minProjectCost: 140001,
    maxProjectCost: 5000000,
    maxLoan: 4500000,
    interestRate: 8.0,
    tenureMonths: 84,
    gracePeriodMonths: 6,
  },
};

export const BUSINESS_CATEGORIES = [
  'Dairy & Livestock',
  'Handloom & Textiles',
  'Grocery & Retail',
  'Agro-Processing',
  'Handicrafts',
  'Bakery & Food Processing',
  'Soap & Home Care',
  'Tailoring & Garments',
] as const;

export const SECTOR_BENCHMARKS: Record<string, SectorBenchmark> = {
  'Dairy & Livestock': {
    monthlyRevenuePerLakh: 9500,
    operatingExpenseRatio: 0.62,
    capexPercent: 70,
    opexPercent: 30,
    suggestedPriceUnit: '₹ / Liter',
    benchmarkPrice: '₹55–62',
    localAvg: '₹50 / Liter',
    expenseItems: [
      { label: 'Green & Dry Fodder', labelHi: 'हरा व सूखा चारा', labelGu: 'લીલો અને સૂકો ચારો', share: 0.55 },
      { label: 'Veterinary & Vaccines', labelHi: 'पशु चिकित्सा व टीकाकरण', labelGu: 'પશુ ચિકિત્સા અને રસીકરણ', share: 0.12 },
      { label: 'Electricity & Chilling', labelHi: 'बिजली व चिलिंग', labelGu: 'વીજળી અને ચિલિંગ', share: 0.15 },
      { label: 'Labor & Local Transport', labelHi: 'श्रम व स्थानीय परिवहन', labelGu: 'મજૂરી અને પરિવહન', share: 0.18 },
    ],
    allocationItems: [
      { label: 'Cattle / Milch Animals', labelHi: 'दुधारू पशु खरीद', labelGu: 'દુધાળા પશુ ખરીદી', category: 'CAPEX', percent: 45 },
      { label: 'Shed & Chilling Equipment', labelHi: 'शेड व चिलिंग उपकरण', labelGu: 'શેડ અને ચિલિંગ સાધનો', category: 'CAPEX', percent: 25 },
      { label: 'Initial Fodder & Feed Stock', labelHi: 'प्रारंभिक चारा भंडार', labelGu: 'પ્રારંભિક ચારા સ્ટોક', category: 'OPEX', percent: 18 },
      { label: 'Vet Care & Working Buffer', labelHi: 'पशु स्वास्थ्य व कार्यशील बफर', labelGu: 'પશુ આરોગ્ય અને બફર', category: 'OPEX', percent: 12 },
    ],
  },
  'Handloom & Textiles': {
    monthlyRevenuePerLakh: 7800,
    operatingExpenseRatio: 0.58,
    capexPercent: 60,
    opexPercent: 40,
    suggestedPriceUnit: '₹ / Piece',
    benchmarkPrice: '₹850–1,250',
    localAvg: '₹760 / Piece',
    expenseItems: [
      { label: 'Cotton / Silk Yarn', labelHi: 'सूती / रेशमी धागा', labelGu: 'સુતરાઉ / રેશમી સૂતર', share: 0.52 },
      { label: 'Dyes & Finishing', labelHi: 'रंगाई व फिनिशिंग', labelGu: 'રંગકામ અને ફિનિશિંગ', share: 0.16 },
      { label: 'Power & Workshop', labelHi: 'बिजली व कार्यशाला', labelGu: 'વીજળી અને વર્કશોપ', share: 0.12 },
      { label: 'Artisan Wages & Packaging', labelHi: 'कारीगर मजदूरी व पैकेजिंग', labelGu: 'કારીગર મજૂરી અને પેકેજિંગ', share: 0.20 },
    ],
    allocationItems: [
      { label: 'Looms & Frame Accessories', labelHi: 'हथकरघा व सहायक उपकरण', labelGu: 'હાથશાળ અને સાધનો', category: 'CAPEX', percent: 45 },
      { label: 'Dyeing & Finishing Tools', labelHi: 'रंगाई व फिनिशिंग उपकरण', labelGu: 'રંગકામ અને ફિનિશિંગ સાધનો', category: 'CAPEX', percent: 15 },
      { label: 'Yarn & Dye Inventory', labelHi: 'धागा व रंग स्टॉक', labelGu: 'સૂતર અને રંગ સ્ટોક', category: 'OPEX', percent: 28 },
      { label: 'Packaging & Market Travel', labelHi: 'पैकेजिंग व बाज़ार परिवहन', labelGu: 'પેકેજિંગ અને બજાર ખર્ચ', category: 'OPEX', percent: 12 },
    ],
  },
  'Grocery & Retail': {
    monthlyRevenuePerLakh: 24000,
    operatingExpenseRatio: 0.84,
    capexPercent: 35,
    opexPercent: 65,
    suggestedPriceUnit: 'Gross Margin %',
    benchmarkPrice: '12–18%',
    localAvg: '10% Margin',
    expenseItems: [
      { label: 'Wholesale Restocking', labelHi: 'थोक माल खरीद', labelGu: 'જથ્થાબંધ માલ ખરીદી', share: 0.78 },
      { label: 'Shop Rent & Electricity', labelHi: 'दुकान किराया व बिजली', labelGu: 'દુકાન ભાડું અને વીજળી', share: 0.10 },
      { label: 'Freight & Handling', labelHi: 'माल ढुलाई व परिवहन', labelGu: 'માલ પરિવહન ખર્ચ', share: 0.07 },
      { label: 'Shrinkage & Packaging', labelHi: 'क्षय व पैकेजिंग', labelGu: 'બગાડ અને પેકેજિંગ', share: 0.05 },
    ],
    allocationItems: [
      { label: 'Racks, Display & Weighing Scale', labelHi: 'रैक, डिस्प्ले व तराजू', labelGu: 'રેક, ડિસ્પ્લે અને કાંટો', category: 'CAPEX', percent: 25 },
      { label: 'Refrigerator & Billing Setup', labelHi: 'फ्रिज व बिलिंग सेटअप', labelGu: 'ફ્રિજ અને બિલિંગ સેટઅપ', category: 'CAPEX', percent: 10 },
      { label: 'Initial FMCG & Grain Inventory', labelHi: 'प्रारंभिक किराना व अनाज स्टॉक', labelGu: 'પ્રારંભિક કરિયાણા અને અનાજ સ્ટોક', category: 'OPEX', percent: 55 },
      { label: 'Cash Float & Working Reserve', labelHi: 'नकद फ्लोट व कार्यशील बफर', labelGu: 'રોકડ ફ્લોટ અને અનામત', category: 'OPEX', percent: 10 },
    ],
  },
  'Agro-Processing': {
    monthlyRevenuePerLakh: 11500,
    operatingExpenseRatio: 0.66,
    capexPercent: 68,
    opexPercent: 32,
    suggestedPriceUnit: '₹ / Kg Processed',
    benchmarkPrice: '₹110–140',
    localAvg: '₹98 / Kg',
    expenseItems: [
      { label: 'Raw Grains / Spices / Seeds', labelHi: 'कच्चा अनाज / मसाले / तिलहन', labelGu: 'કાચું અનાજ / મસાલા / તેલીબિયાં', share: 0.58 },
      { label: '3-Phase Power & Fuel', labelHi: 'बिजली व ईंधन', labelGu: 'વીજળી અને ઇંધણ', share: 0.16 },
      { label: 'Packaging Material', labelHi: 'पैकेजिंग सामग्री', labelGu: 'પેકેજિંગ સામગ્રી', share: 0.10 },
      { label: 'Wages & Maintenance', labelHi: 'मजदूरी व रखरखाव', labelGu: 'મજૂરી અને જાળવણી', share: 0.16 },
    ],
    allocationItems: [
      { label: 'Mill / Pulverizer / Expeller', labelHi: 'मिल / पल्वराइजर / एक्सपेलर', labelGu: 'મિલ / પલ્વરાઇઝર / એક્સપેલર', category: 'CAPEX', percent: 50 },
      { label: 'Electrical Setup & Storage', labelHi: 'विद्युत सेटअप व गोदाम', labelGu: 'વીજળી સેટઅપ અને સંગ્રહ', category: 'CAPEX', percent: 18 },
      { label: 'Raw Crop Batch Procurement', labelHi: 'कच्ची फसल खरीद', labelGu: 'કાચા પાકની ખરીદી', category: 'OPEX', percent: 22 },
      { label: 'Packaging, FSSAI & Buffer', labelHi: 'पैकेजिंग, FSSAI व बफर', labelGu: 'પેકેજિંગ, FSSAI અને બફર', category: 'OPEX', percent: 10 },
    ],
  },
  'Handicrafts': {
    monthlyRevenuePerLakh: 6800,
    operatingExpenseRatio: 0.50,
    capexPercent: 50,
    opexPercent: 50,
    suggestedPriceUnit: '₹ / Article',
    benchmarkPrice: '₹350–550',
    localAvg: '₹310 / Article',
    expenseItems: [
      { label: 'Clay / Bamboo / Raw Fiber', labelHi: 'मिट्टी / बांस / कच्चा रेशा', labelGu: 'માટી / વાંસ / કાચો માલ', share: 0.40 },
      { label: 'Colors, Varnish & Kiln Fuel', labelHi: 'रंग, वार्निश व भट्ठी ईंधन', labelGu: 'રંગ, વાર્નિશ અને ભઠ્ઠી ઇંધણ', share: 0.20 },
      { label: 'Skilled Helper Wages', labelHi: 'सहायक कारीगर मजदूरी', labelGu: 'સહાયક કારીગર મજૂરી', share: 0.22 },
      { label: 'Stall, Shipping & Packing', labelHi: 'स्टॉल, पैकिंग व परिवहन', labelGu: 'સ્ટોલ, પેકિંગ અને પરિવહન', share: 0.18 },
    ],
    allocationItems: [
      { label: 'Craft Tools, Wheel / Kiln', labelHi: 'शिल्प उपकरण, चाक / भट्ठी', labelGu: 'શિલ્પ સાધનો, ચાક / ભઠ્ઠી', category: 'CAPEX', percent: 35 },
      { label: 'Workstation & Display Racks', labelHi: 'कार्यस्थल व डिस्प्ले रैक', labelGu: 'વર્કસ્ટેશન અને ડિસ્પ્લે રેક', category: 'CAPEX', percent: 15 },
      { label: 'Raw Material & Paint Stock', labelHi: 'कच्चा माल व रंग स्टॉक', labelGu: 'કાચો માલ અને રંગ સ્ટોક', category: 'OPEX', percent: 32 },
      { label: 'Exhibition & Packaging Buffer', labelHi: 'प्रदर्शनी व पैकेजिंग बफर', labelGu: 'પ્રદર્શન અને પેકેજિંગ બફર', category: 'OPEX', percent: 18 },
    ],
  },
  'Bakery & Food Processing': {
    monthlyRevenuePerLakh: 13500,
    operatingExpenseRatio: 0.65,
    capexPercent: 65,
    opexPercent: 35,
    suggestedPriceUnit: '₹ / Pack (400g)',
    benchmarkPrice: '₹40–55',
    localAvg: '₹38 / Pack',
    expenseItems: [
      { label: 'Flour, Sugar, Oil & Dairy', labelHi: 'मैदा, चीनी, तेल व दूध', labelGu: 'મેંદો, ખાંડ, તેલ અને દૂધ', share: 0.56 },
      { label: 'Oven Power / LPG Gas', labelHi: 'ओवन बिजली / एलपीजी गैस', labelGu: 'ઓવન વીજળી / એલપીજી ગેસ', share: 0.16 },
      { label: 'Packaging & Labeling', labelHi: 'पैकेजिंग व लेबलिंग', labelGu: 'પેકેજિંગ અને લેબલિંગ', share: 0.12 },
      { label: 'Staff & Delivery', labelHi: 'कर्मचारी व डिलीवरी', labelGu: 'કર્મચારી અને ડિલિવરી', share: 0.16 },
    ],
    allocationItems: [
      { label: 'Deck Oven, Mixer & Slicer', labelHi: 'ओवन, मिक्सर व स्लाइसर', labelGu: 'ઓવન, મિક્સર અને સ્લાઇસર', category: 'CAPEX', percent: 50 },
      { label: 'Trays, Counters & Hygiene', labelHi: 'ट्रे, काउंटर व स्वच्छता सेटअप', labelGu: 'ટ્રે, કાઉન્ટર અને સ્વચ્છતા', category: 'CAPEX', percent: 15 },
      { label: 'Baking Ingredients Stock', labelHi: 'बेकिंग सामग्री स्टॉक', labelGu: 'બેકિંગ સામગ્રી સ્ટોક', category: 'OPEX', percent: 23 },
      { label: 'Packaging & FSSAI Reserve', labelHi: 'पैकेजिंग व FSSAI बफर', labelGu: 'પેકેજિંગ અને FSSAI બફર', category: 'OPEX', percent: 12 },
    ],
  },
  'Soap & Home Care': {
    monthlyRevenuePerLakh: 12000,
    operatingExpenseRatio: 0.64,
    capexPercent: 60,
    opexPercent: 40,
    suggestedPriceUnit: '₹ / Bar or Liter',
    benchmarkPrice: '₹32–48',
    localAvg: '₹30 / Unit',
    expenseItems: [
      { label: 'Oils, Caustic & Fragrance', labelHi: 'तेल, कॉस्टिक व सुगंध', labelGu: 'તેલ, કોસ્ટિક અને સુગંધ', share: 0.58 },
      { label: 'Wrappers & Bottles', labelHi: 'रैपर व बोतलें', labelGu: 'રેપર અને બોટલો', share: 0.15 },
      { label: 'Utilities & Water', labelHi: 'बिजली व पानी', labelGu: 'વીજળી અને પાણી', share: 0.10 },
      { label: 'Distribution & Wages', labelHi: 'वितरण व मजदूरी', labelGu: 'વિતરણ અને મજૂરી', share: 0.17 },
    ],
    allocationItems: [
      { label: 'Mixer, Plodder & Moulds', labelHi: 'मिक्सर, प्लॉडर व सांचे', labelGu: 'મિક્સર, પ્લોડર અને બીબાં', category: 'CAPEX', percent: 45 },
      { label: 'Sealing & Storage Setup', labelHi: 'सीलिंग व भंडारण सेटअप', labelGu: 'સીલિંગ અને સંગ્રહ સેટઅપ', category: 'CAPEX', percent: 15 },
      { label: 'Chemical & Oil Raw Stock', labelHi: 'रासायनिक व तेल स्टॉक', labelGu: 'કેમિકલ અને તેલ સ્ટોક', category: 'OPEX', percent: 26 },
      { label: 'Packaging & Working Buffer', labelHi: 'पैकेजिंग व कार्यशील बफर', labelGu: 'પેકેજિંગ અને બફર', category: 'OPEX', percent: 14 },
    ],
  },
  'Tailoring & Garments': {
    monthlyRevenuePerLakh: 10500,
    operatingExpenseRatio: 0.54,
    capexPercent: 62,
    opexPercent: 38,
    suggestedPriceUnit: '₹ / Garment',
    benchmarkPrice: '₹280–480',
    localAvg: '₹250 / Garment',
    expenseItems: [
      { label: 'Fabric, Thread & Trims', labelHi: 'कपड़ा, धागा व बटन', labelGu: 'કાપડ, દોરો અને બટન', share: 0.45 },
      { label: 'Shop Rent & Electricity', labelHi: 'किराया व बिजली', labelGu: 'ભાડું અને વીજળી', share: 0.20 },
      { label: 'Helper / Stitcher Wages', labelHi: 'सिलाई सहायक मजदूरी', labelGu: 'સિલાઈ સહાયક મજૂરી', share: 0.25 },
      { label: 'Machine Servicing & Misc', labelHi: 'मशीन सर्विसिंग व विविध', labelGu: 'મશીન સર્વિસિંગ અને અન્ય', share: 0.10 },
    ],
    allocationItems: [
      { label: 'Sewing, Overlock & Pico Machines', labelHi: 'सिलाई, ओवरलॉक व पिको मशीन', labelGu: 'સિલાઈ, ઓવરલોક અને પિકો મશીન', category: 'CAPEX', percent: 48 },
      { label: 'Cutting Table, Iron & Display', labelHi: 'कटिंग टेबल, आयरन व डिस्प्ले', labelGu: 'કટિંગ ટેબલ, આયર્ન અને ડિસ્પ્લે', category: 'CAPEX', percent: 14 },
      { label: 'Initial Cloth & Accessory Stock', labelHi: 'प्रारंभिक कपड़ा व सामग्री स्टॉक', labelGu: 'પ્રારંભિક કાપડ અને સામગ્રી', category: 'OPEX', percent: 26 },
      { label: 'Rent Deposit & Working Buffer', labelHi: 'किराया जमा व कार्यशील बफर', labelGu: 'ભાડા ડિપોઝિટ અને બફર', category: 'OPEX', percent: 12 },
    ],
  },
};

export const DEFAULT_SECTOR_BENCHMARK: SectorBenchmark = {
  monthlyRevenuePerLakh: 9000,
  operatingExpenseRatio: 0.62,
  capexPercent: 65,
  opexPercent: 35,
  suggestedPriceUnit: '₹ / Unit',
  benchmarkPrice: '₹120–160',
  localAvg: '₹110 / Unit',
  expenseItems: [
    { label: 'Raw Materials / Supplies', labelHi: 'कच्चा माल / आपूर्ति', labelGu: 'કાચો માલ / પુરવઠો', share: 0.52 },
    { label: 'Power, Rent & Utilities', labelHi: 'बिजली, किराया व उपयोगिता', labelGu: 'વીજળી, ભાડું અને અન્ય', share: 0.18 },
    { label: 'Wages & Local Labor', labelHi: 'मजदूरी व स्थानीय श्रम', labelGu: 'મજૂરી અને સ્થાનિક શ્રમ', share: 0.18 },
    { label: 'Transport & Maintenance', labelHi: 'परिवहन व रखरखाव', labelGu: 'પરિવહન અને જાળવણી', share: 0.12 },
  ],
  allocationItems: [
    { label: 'Core Machinery & Equipment', labelHi: 'मुख्य मशीनरी व उपकरण', labelGu: 'મુખ્ય મશીનરી અને સાધનો', category: 'CAPEX', percent: 48 },
    { label: 'Workspace & Electrical Setup', labelHi: 'कार्यस्थल व विद्युत सेटअप', labelGu: 'કાર્યસ્થળ અને વીજળી સેટઅપ', category: 'CAPEX', percent: 17 },
    { label: 'Initial Raw Material / Inventory', labelHi: 'प्रारंभिक कच्चा माल / स्टॉक', labelGu: 'પ્રારંભિક કાચો માલ / સ્ટોક', category: 'OPEX', percent: 23 },
    { label: 'Working Capital Buffer (3 mo)', labelHi: 'कार्यशील पूंजी बफर (3 माह)', labelGu: 'કાર્યકારી મૂડી બફર (3 માસ)', category: 'OPEX', percent: 12 },
  ],
};

export function getSectorBenchmark(category: string): SectorBenchmark {
  if (SECTOR_BENCHMARKS[category]) return SECTOR_BENCHMARKS[category];
  const lower = (category || '').toLowerCase();
  if (lower.includes('dairy') || lower.includes('milk') || lower.includes('cattle') || lower.includes('poultry')) {
    return SECTOR_BENCHMARKS['Dairy & Livestock'];
  }
  if (lower.includes('handloom') || lower.includes('textile') || lower.includes('weav')) {
    return SECTOR_BENCHMARKS['Handloom & Textiles'];
  }
  if (lower.includes('tailor') || lower.includes('garment') || lower.includes('boutique') || lower.includes('stitch')) {
    return SECTOR_BENCHMARKS['Tailoring & Garments'];
  }
  if (lower.includes('grocery') || lower.includes('kirana') || lower.includes('retail') || lower.includes('shop')) {
    return SECTOR_BENCHMARKS['Grocery & Retail'];
  }
  if (lower.includes('bakery') || lower.includes('bread') || lower.includes('cake') || lower.includes('food')) {
    return SECTOR_BENCHMARKS['Bakery & Food Processing'];
  }
  if (lower.includes('soap') || lower.includes('detergent') || lower.includes('cleaner') || lower.includes('polish')) {
    return SECTOR_BENCHMARKS['Soap & Home Care'];
  }
  if (lower.includes('agro') || lower.includes('mill') || lower.includes('spice') || lower.includes('flour') || lower.includes('oil')) {
    return SECTOR_BENCHMARKS['Agro-Processing'];
  }
  if (lower.includes('craft') || lower.includes('pottery') || lower.includes('bamboo') || lower.includes('paper')) {
    return SECTOR_BENCHMARKS['Handicrafts'];
  }
  return DEFAULT_SECTOR_BENCHMARK;
}

/** Compute required minimum margin for a target total project size (Reverse Calculator) */
export function calculateRequiredMargin(targetProjectSize: number): number {
  const project = Math.max(0, Number(targetProjectSize) || 0);
  if (project <= 0) return 0;
  if (project <= SCHEME_RULES.MICRO_FINANCE.maxProjectCost) {
    const loan = Math.min(project * 0.9, SCHEME_RULES.MICRO_FINANCE.maxLoan);
    return Math.ceil(project - loan);
  }
  const loan = Math.min(project * 0.9, SCHEME_RULES.TERM_LOAN.maxLoan);
  return Math.ceil(project - loan);
}

/** Generate moratorium-aware quarterly repayment schedule */
export function generateRepaymentSchedule(
  principal: number,
  annualRate: number,
  tenureMonths: number,
  gracePeriodMonths: number
): { schedule: RepaymentEntry[]; quarterlyInstallment: number; totalInterest: number } {
  const schedule: RepaymentEntry[] = [];
  if (principal <= 0 || tenureMonths <= 0) {
    return { schedule, quarterlyInstallment: 0, totalInterest: 0 };
  }

  const quarterlyRate = annualRate / 400;
  const totalQuarters = Math.ceil(tenureMonths / 3);
  const graceQuarters = Math.min(Math.ceil(gracePeriodMonths / 3), Math.max(totalQuarters - 1, 0));
  const repaymentQuarters = totalQuarters - graceQuarters;

  let balance = principal;
  let totalInterest = 0;

  for (let q = 1; q <= graceQuarters; q++) {
    const interestPaid = Math.round(balance * quarterlyRate);
    totalInterest += interestPaid;
    schedule.push({
      quarter: q,
      type: 'MORATORIUM',
      principalPaid: 0,
      interestPaid,
      totalPayment: interestPaid,
      balance: Math.round(balance),
    });
  }

  let quarterlyInstallment = 0;
  if (repaymentQuarters > 0 && balance > 0) {
    const factor = Math.pow(1 + quarterlyRate, repaymentQuarters);
    quarterlyInstallment = Math.round((balance * quarterlyRate * factor) / (factor - 1));

    for (let q = graceQuarters + 1; q <= totalQuarters; q++) {
      const interestPaid = Math.round(balance * quarterlyRate);
      let principalPaid = quarterlyInstallment - interestPaid;
      if (q === totalQuarters || principalPaid > balance) {
        principalPaid = Math.round(balance);
      }
      balance = Math.max(0, balance - principalPaid);
      totalInterest += interestPaid;
      schedule.push({
        quarter: q,
        type: 'REPAYMENT',
        principalPaid,
        interestPaid,
        totalPayment: principalPaid + interestPaid,
        balance: Math.round(balance),
      });
    }
  }

  return { schedule, quarterlyInstallment, totalInterest };
}

/** Master deterministic financial structuring calculation */
export function calculateFinancialPlan(
  marginMoneyInput: number,
  businessCategory: string
): FinancialCalculation {
  const userContribution = Math.max(0, Number(marginMoneyInput) || 0);
  const totalProjectSize = Math.round(userContribution * 10);
  const rawLoanAmount = Math.round(totalProjectSize * 0.9);

  let schemeExceeded = false;
  let scheme = SCHEME_RULES.MICRO_FINANCE;

  if (totalProjectSize > SCHEME_RULES.TERM_LOAN.maxProjectCost) {
    schemeExceeded = true;
    scheme = SCHEME_RULES.TERM_LOAN;
  } else if (totalProjectSize <= SCHEME_RULES.MICRO_FINANCE.maxProjectCost) {
    scheme = SCHEME_RULES.MICRO_FINANCE;
  } else {
    scheme = SCHEME_RULES.TERM_LOAN;
  }

  const maxLoanEligibility = Math.min(rawLoanAmount, scheme.maxLoan);
  const effectiveContribution = Math.max(0, totalProjectSize - maxLoanEligibility);
  const equityShortfall = Math.max(0, effectiveContribution - userContribution);

  const { schedule, quarterlyInstallment, totalInterest } = generateRepaymentSchedule(
    maxLoanEligibility,
    scheme.interestRate,
    scheme.tenureMonths,
    scheme.gracePeriodMonths
  );

  const totalQuarters = Math.ceil(scheme.tenureMonths / 3);
  const graceQuarters = Math.ceil(scheme.gracePeriodMonths / 3);
  const repaymentQuarters = Math.max(0, totalQuarters - graceQuarters);

  const moratoriumMonthlyInterest = Math.round((maxLoanEligibility * (scheme.interestRate / 100)) / 12);
  // Align monthly EMI with the post-moratorium quarterly installment (3 * EMI ≈ quarterlyInstallment)
  const estimatedEMI = quarterlyInstallment > 0 ? Math.round(quarterlyInstallment / 3) : 0;

  const benchmark = getSectorBenchmark(businessCategory);
  const capexAmount = Math.round(totalProjectSize * (benchmark.capexPercent / 100));
  const opexAmount = totalProjectSize - capexAmount;

  const allocationBreakdown: AllocationLineItem[] = benchmark.allocationItems.map((item) => ({
    ...item,
    amount: Math.round(totalProjectSize * (item.percent / 100)),
  }));

  return {
    userContribution,
    totalProjectSize,
    rawLoanAmount,
    maxLoanEligibility,
    effectiveContribution,
    equityShortfall,
    schemeCode: scheme.code,
    activeScheme: scheme.name,
    interestRate: scheme.interestRate,
    tenureMonths: scheme.tenureMonths,
    tenureYears: Math.round(scheme.tenureMonths / 12),
    gracePeriodMonths: scheme.gracePeriodMonths,
    totalQuarters,
    graceQuarters,
    repaymentQuarters,
    quarterlyInstallment,
    moratoriumMonthlyInterest,
    estimatedEMI,
    totalInterestPayable: totalInterest,
    totalRepaymentAmount: maxLoanEligibility + totalInterest,
    capexAmount,
    opexAmount,
    capexPercent: benchmark.capexPercent,
    opexPercent: benchmark.opexPercent,
    schemeExceeded,
    repaymentSchedule: schedule,
    allocationBreakdown,
  };
}

/** Deterministic viability & break-even metrics with optional scenario multipliers */
export function calculateViabilityMetrics(
  totalProjectSize: number,
  businessCategory: string,
  calculatedEMI: number,
  totalInterestPayable = 0,
  revenueMultiplier = 1,
  costMultiplier = 1
): ViabilityMetrics {
  const benchmark = getSectorBenchmark(businessCategory);
  const projectLakhs = totalProjectSize / 100000;
  const estimatedMonthlyRevenue = Math.max(
    0,
    Math.round(projectLakhs * benchmark.monthlyRevenuePerLakh * revenueMultiplier)
  );
  const baseExpenses = projectLakhs * benchmark.monthlyRevenuePerLakh * benchmark.operatingExpenseRatio;
  const estimatedMonthlyExpenses = Math.max(0, Math.round(baseExpenses * costMultiplier));
  const netMonthlySurplus = estimatedMonthlyRevenue - estimatedMonthlyExpenses;

  const dscr = calculatedEMI > 0 ? parseFloat((netMonthlySurplus / calculatedEMI).toFixed(2)) : 0;
  // Recover project capital + half of total interest burden (discounted proxy) via net surplus
  const totalCapitalToRecover = totalProjectSize + Math.round(totalInterestPayable * 0.5);
  const breakEvenMonths = netMonthlySurplus > 0 ? Math.ceil(totalCapitalToRecover / netMonthlySurplus) : 999;
  const viabilityRating: 'STRONG' | 'MODERATE' | 'WEAK' =
    dscr >= 1.5 ? 'STRONG' : dscr >= 1.0 ? 'MODERATE' : 'WEAK';

  const monthlyExpenseBreakdown = benchmark.expenseItems.map((item) => ({
    label: item.label,
    labelHi: item.labelHi,
    labelGu: item.labelGu,
    amount: Math.round(estimatedMonthlyExpenses * item.share),
  }));

  return {
    estimatedMonthlyRevenue,
    estimatedMonthlyExpenses,
    netMonthlySurplus,
    dscr,
    breakEvenMonths,
    viabilityRating,
    monthlyExpenseBreakdown,
  };
}
