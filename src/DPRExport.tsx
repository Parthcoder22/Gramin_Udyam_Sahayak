import React from 'react';
import type { AllocationLineItem, RepaymentEntry, ViabilityMetrics } from './utils/financialEngine';

interface DPRExportProps {
  applicantName: string;
  contactNumber: string;
  location: string;
  businessCategory: string;
  language: 'EN' | 'HI' | 'GU';
  financialSummary: {
    userContribution: number;
    effectiveContribution: number;
    equityShortfall: number;
    maxLoanEligibility: number;
    totalProjectSize: number;
    activeScheme: string;
    interestRate: number;
    tenureMonths: number;
    gracePeriodMonths: number;
    quarterlyInstallment: number;
    moratoriumMonthlyInterest: number;
    estimatedEMI: number;
    capexAmount: number;
    opexAmount: number;
    capexPercent: number;
    opexPercent: number;
    allocationBreakdown: AllocationLineItem[];
  };
  feasibilityReport: {
    marketReach?: { estimatedCustomers: number; catchmentRadiusKm: number; distributionChannels: string[] };
    opportunityAnalysis?: string[];
    swotAnalysis?: { strengths: string[]; weaknesses: string[]; opportunities: string[]; threats: string[] };
    localRisks?: { title: string; description: string; severity: string }[];
    competitorMapping?: { densityIndex: string; summary: string };
    pricingStrategy?: { suggestedPriceUnit: string; benchmarkPrice: string; localAvg?: string };
  };
  repaymentSchedule: RepaymentEntry[];
  viabilityMetrics: ViabilityMetrics;
  ragSources?: string[];
}

type Lang = 'EN' | 'HI' | 'GU';

interface DPRCopy {
  govtTitle: string;
  ministryLine: string;
  coverTitle: string;
  preparedUnder: (scheme: string) => string;
  projectTitleLabel: string;
  enterpriseUnitSuffix: (category: string) => string;
  applicantLabel: string;
  defaultApplicant: string;
  locationLabel: string;
  schemeLabel: string;
  totalProjectCostLabel: string;
  reportLanguageLabel: string;
  datePreparedLabel: string;
  coverPreparedUsing: string;
  portalSuffix: string;
  coverDisclaimer: string;

  sec1Title: string;
  sec1_1Title: string;
  fullName: string;
  mobileAadhaar: string;
  locationFull: string;
  proposedCategory: string;

  sec1_2Title: string;
  totalCost100: string;
  borrowerMargin: string;
  includesCapAdjustment: (amount: string) => string;
  tenPercentNote: string;
  concessionalLoan: string;
  activeScheme: string;
  interestRate: string;
  interestRateValue: (rate: number) => string;
  tenure: string;
  tenureValue: (months: number, years: number) => string;
  moratoriumPeriod: string;
  moratoriumMonthsOnly: (months: number) => string;
  moratoriumValue: (months: number, monthlyInt: string) => string;
  quarterlyInstallment: string;
  perQuarter: string;
  monthlyEmiEquiv: string;
  perMonth: string;

  sec1_3Title: string;
  colLineItem: string;
  colType: string;
  colShare: string;
  colAmount: string;
  capexLabel: string;
  workingCapitalLabel: string;
  totalLabel: string;
  totalCapexOpex: (capexPct: number, opexPct: number) => string;
  noAllocationFallback: string;

  sec2Title: string;
  sec2_1Title: string;
  estLocalCustomers: string;
  catchmentRadius: string;
  kmUnit: string;
  primaryDistChannels: string;
  notAvailable: string;

  sec2_2Title: string;
  noOpportunityFallback: string;

  sec2_3Title: string;
  strengths: string;
  weaknesses: string;
  opportunities: string;
  threats: string;
  noSwotItemFallback: string;

  sec2_4Title: string;
  colRisk: string;
  colDescription: string;
  colSeverity: string;
  noRisksFallback: string;

  sec2_5Title: string;
  competitorDensity: string;
  blockAssessment: string;
  noCompSummaryFallback: string;
  suggestedPricing: string;
  regionalLocalAvg: string;
  ragSourcesPrefix: string;

  sec3Title: string;
  repaymentNote: (graceMonths: string, totalInt: string, totalRepay: string) => string;
  colQuarter: string;
  colRepayType: string;
  colPrincipal: string;
  colInterest: string;
  colTotal: string;
  colBalance: string;
  typeMoratorium: string;
  typeRepayment: string;
  noScheduleFallback: string;

  sec4Title: string;
  sec4_1Title: string;
  estMonthlyRevenue: string;
  estMonthlyExpenses: string;
  netMonthlySurplus: string;
  sec4_2Title: string;
  colExpenseHead: string;
  colMonthlyCost: string;
  noExpensesFallback: string;
  sec4_3Title: string;
  dscrLabel: string;
  viabilityRatingLabel: string;
  breakEvenLabel: string;
  breakEvenUnreachable: string;
  breakEvenMonths: (months: number) => string;

  sec5Title: string;
  sec5_1Title: string;
  colSr: string;
  colDocumentItem: string;
  colStatus: string;
  checklist: string[];

  sec5_2Title: string;
  declarationLead: string;
  declarationBody: string;
  dateLabel: string;
  placeLabel: string;
  sigApplicant: string;

  sec5_3Title: string;
  officerName: string;
  officerDesignation: string;
  officerOffice: string;
  sigSeal: string;

  footerGeneratedBy: (date: string) => string;
  helpline: string;
}

const DPR_COPY: Record<Lang, DPRCopy> = {
  EN: {
    govtTitle: 'Government of India',
    ministryLine: 'Concessional Credit & Rural Enterprise Advisory',
    coverTitle: 'DETAILED PROJECT REPORT',
    preparedUnder: (scheme) => `(Prepared under ${scheme})`,
    projectTitleLabel: 'Project Title',
    enterpriseUnitSuffix: (cat) => `${cat} Enterprise Unit`,
    applicantLabel: 'Applicant',
    defaultApplicant: 'Rural Micro-Entrepreneur',
    locationLabel: 'Location',
    schemeLabel: 'Scheme',
    totalProjectCostLabel: 'Total Project Cost',
    reportLanguageLabel: 'Report Language',
    datePreparedLabel: 'Date of Preparation',
    coverPreparedUsing: 'Prepared using',
    portalSuffix: 'AI Advisory Portal',
    coverDisclaimer:
      'Hyper-Local Business Feasibility & Concessional Financial Structuring Plan (PMFME / PMEGP / ODOP / CGTMSE / SCA Reference Format)',

    sec1Title: '1. Applicant Profile & Financial Structuring',
    sec1_1Title: '1.1 Applicant Information',
    fullName: 'Full Name',
    mobileAadhaar: 'Mobile (Aadhaar-Linked)',
    locationFull: 'Location (Village / Block / District)',
    proposedCategory: 'Proposed Business Category',

    sec1_2Title: '1.2 Loan Structuring & Means of Finance',
    totalCost100: 'Total Project Cost (100%)',
    borrowerMargin: 'Borrower Margin Money Contribution (Required)',
    includesCapAdjustment: (amt) => ` (includes ${amt} cap adjustment)`,
    tenPercentNote: ' (10%)',
    concessionalLoan: 'Concessional Loan Amount (90% capped)',
    activeScheme: 'Active Scheme',
    interestRate: 'Interest Rate',
    interestRateValue: (r) => `${r}% per annum (reducing balance)`,
    tenure: 'Tenure',
    tenureValue: (m, y) => `${m} months (${y} years)`,
    moratoriumPeriod: 'Moratorium Period',
    moratoriumMonthsOnly: (m) => `${m} months (Interest only)`,
    moratoriumValue: (m, amt) => `${m} months (Interest only: ${amt}/mo)`,
    quarterlyInstallment: 'Quarterly Installment (Post-Moratorium)',
    perQuarter: '/ quarter',
    monthlyEmiEquiv: 'Monthly EMI Equivalent',
    perMonth: '/ month',

    sec1_3Title: '1.3 Itemized Fund Allocation & Working Capital (100% of Project Cost)',
    colLineItem: 'Line Item',
    colType: 'Type',
    colShare: 'Share',
    colAmount: 'Amount (₹)',
    capexLabel: 'Capital Expenditure (CapEx)',
    workingCapitalLabel: 'Working Capital (OpEx)',
    totalLabel: 'Total',
    totalCapexOpex: (c, o) => `Total (CapEx ${c}% / Working Capital ${o}%)`,
    noAllocationFallback: 'Detailed fund allocation breakdown not provided.',

    sec2Title: '2. Hyper-Local Feasibility Report',
    sec2_1Title: '2.1 Market Reach Assessment',
    estLocalCustomers: 'Estimated Local Customers',
    catchmentRadius: 'Catchment Radius',
    kmUnit: 'km',
    primaryDistChannels: 'Primary Distribution Channels',
    notAvailable: 'Not provided',

    sec2_2Title: '2.2 Opportunity Analysis',
    noOpportunityFallback: 'Opportunity analysis details not provided.',

    sec2_3Title: '2.3 SWOT Analysis',
    strengths: 'Strengths',
    weaknesses: 'Weaknesses',
    opportunities: 'Opportunities',
    threats: 'Threats',
    noSwotItemFallback: 'Not provided',

    sec2_4Title: '2.4 Localized Threats & Risk Assessment',
    colRisk: 'Risk',
    colDescription: 'Description',
    colSeverity: 'Severity',
    noRisksFallback: 'No localized risks provided.',

    sec2_5Title: '2.5 Competitor Mapping & Product Market Value',
    competitorDensity: 'Competitor Density',
    blockAssessment: 'Block Assessment',
    noCompSummaryFallback: 'Not provided',
    suggestedPricing: 'Suggested Pricing Benchmark',
    regionalLocalAvg: 'Regional Local Average',
    ragSourcesPrefix: 'Knowledge Base References (RAG):',

    sec3Title: '3. Quarterly Repayment Schedule',
    repaymentNote: (g, ti, tr) =>
      `Moratorium Period: ${g} (interest-only). Post-moratorium: Reducing-balance quarterly installments. Total Interest Payable: ${ti} | Total Repayment: ${tr}.`,
    colQuarter: 'Quarter',
    colRepayType: 'Type',
    colPrincipal: 'Principal (₹)',
    colInterest: 'Interest (₹)',
    colTotal: 'Total (₹)',
    colBalance: 'Balance (₹)',
    typeMoratorium: 'Moratorium',
    typeRepayment: 'Repayment',
    noScheduleFallback: 'Repayment schedule is not available yet.',

    sec4Title: '4. Enterprise Viability, Profitability & Operational Costs',
    sec4_1Title: '4.1 Monthly Unit Economics & Profitability',
    estMonthlyRevenue: 'Estimated Monthly Revenue',
    estMonthlyExpenses: 'Estimated Monthly Operating Expenses',
    netMonthlySurplus: 'Net Monthly Surplus',
    sec4_2Title: '4.2 Itemized Monthly Operational Cost Breakdown',
    colExpenseHead: 'Expense Head',
    colMonthlyCost: 'Estimated Monthly Cost (₹)',
    noExpensesFallback: 'Monthly operational cost breakdown not provided.',
    sec4_3Title: '4.3 Debt Service Coverage Ratio (DSCR) & Break-Even',
    dscrLabel: 'DSCR Value',
    viabilityRatingLabel: 'Viability Rating',
    breakEvenLabel: 'Break-Even Period (incl. interest proxy)',
    breakEvenUnreachable: 'Not reachable at current margin',
    breakEvenMonths: (m) => `${m} months`,

    sec5Title: '5. Declaration & Bank Sanction Checklist',
    sec5_1Title: '5.1 Bank Sanction Checklist',
    colSr: 'Sr.',
    colDocumentItem: 'Document / Verification Item',
    colStatus: 'Status',
    checklist: [
      'Aadhaar Card (Original + Photocopy)',
      'PAN Card / Form 60',
      'Bank Passbook / Statement (6 months)',
      'Passport-size Photographs (3 nos.)',
      'Caste / Category Certificate (if applicable)',
      'Project Site Verification by Field Officer',
      'Quotation from Equipment / Machinery Supplier',
      'EDP / Skill Training Certificate',
      'Margin Money Receipt / Proof of Contribution',
      'NOC from Local Body / Gram Panchayat (if required)',
    ],

    sec5_2Title: "5.2 Applicant's Declaration",
    declarationLead: 'I,',
    declarationBody:
      ', hereby declare that the information provided in this Detailed Project Report (DPR) is true and correct to the best of my knowledge.',
    dateLabel: 'Date:',
    placeLabel: 'Place:',
    sigApplicant: 'Signature of Applicant',

    sec5_3Title: '5.3 Recommending Officer',
    officerName: 'Name:',
    officerDesignation: 'Designation:',
    officerOffice: 'Office: District Industries Centre (DIC) / SCA / Bank Branch',
    sigSeal: 'Signature & Seal',

    footerGeneratedBy: (d) =>
      `Generated by Gramin Udyam Sahayak AI-powered advisory platform on ${d}.`,
    helpline: 'National Rural Credit Helpline: 1800-180-1111',
  },

  HI: {
    govtTitle: 'भारत सरकार',
    ministryLine: 'रियायती ऋण एवं ग्रामीण उद्यम परामर्श सेवा',
    coverTitle: 'विस्तृत परियोजना रिपोर्ट (DPR)',
    preparedUnder: (scheme) => `(${scheme} के अंतर्गत तैयार)`,
    projectTitleLabel: 'परियोजना का नाम',
    enterpriseUnitSuffix: (cat) => `${cat} उद्यम इकाई`,
    applicantLabel: 'आवेदक',
    defaultApplicant: 'ग्रामीण सूक्ष्म उद्यमी',
    locationLabel: 'स्थान',
    schemeLabel: 'योजना',
    totalProjectCostLabel: 'कुल परियोजना लागत',
    reportLanguageLabel: 'रिपोर्ट भाषा',
    datePreparedLabel: 'तैयारी की तिथि',
    coverPreparedUsing: 'द्वारा तैयार:',
    portalSuffix: 'AI परामर्श पोर्टल',
    coverDisclaimer:
      'स्थानीय व्यवसाय व्यवहार्यता एवं रियायती वित्तीय संरचना योजना (PMFME / PMEGP / ODOP / CGTMSE / SCA संदर्भ प्रारूप)',

    sec1Title: '1. आवेदक विवरण एवं वित्तीय संरचना',
    sec1_1Title: '1.1 आवेदक की जानकारी',
    fullName: 'पूरा नाम',
    mobileAadhaar: 'मोबाइल नंबर (Aadhaar से जुड़ा)',
    locationFull: 'स्थान (गाँव / ब्लॉक / जिला)',
    proposedCategory: 'प्रस्तावित व्यवसाय श्रेणी',

    sec1_2Title: '1.2 ऋण संरचना एवं वित्त व्यवस्था',
    totalCost100: 'कुल परियोजना लागत (100%)',
    borrowerMargin: 'आवेदक की मार्जिन राशि (आवश्यक अंशदान)',
    includesCapAdjustment: (amt) => ` (इसमें ${amt} ऋण सीमा समायोजन शामिल है)`,
    tenPercentNote: ' (10%)',
    concessionalLoan: 'रियायती ऋण राशि (अधिकतम 90% सीमा)',
    activeScheme: 'सक्रिय योजना',
    interestRate: 'ब्याज दर',
    interestRateValue: (r) => `${r}% प्रति वर्ष (घटती शेष राशि पर)`,
    tenure: 'कुल ऋण अवधि',
    tenureValue: (m, y) => `${m} माह (${y} वर्ष)`,
    moratoriumPeriod: 'ऋण स्थगन अवधि (मोरेटोरियम)',
    moratoriumMonthsOnly: (m) => `${m} माह (केवल ब्याज)`,
    moratoriumValue: (m, amt) => `${m} माह (केवल ब्याज: ${amt}/माह)`,
    quarterlyInstallment: 'तिमाही किस्त (मोरेटोरियम के बाद)',
    perQuarter: '/ तिमाही',
    monthlyEmiEquiv: 'समकक्ष मासिक किस्त (EMI)',
    perMonth: '/ माह',

    sec1_3Title: '1.3 मदवार निधि आवंटन एवं कार्यशील पूंजी (परियोजना लागत का 100%)',
    colLineItem: 'खर्च मद',
    colType: 'प्रकार',
    colShare: 'हिस्सा',
    colAmount: 'राशि (₹)',
    capexLabel: 'पूंजीगत व्यय (CapEx)',
    workingCapitalLabel: 'कार्यशील पूंजी (Working Capital)',
    totalLabel: 'कुल',
    totalCapexOpex: (c, o) => `कुल (CapEx ${c}% / कार्यशील पूंजी ${o}%)`,
    noAllocationFallback: 'विस्तृत निधि आवंटन विवरण उपलब्ध नहीं है।',

    sec2Title: '2. स्थानीय व्यवहार्यता रिपोर्ट',
    sec2_1Title: '2.1 बाज़ार पहुँच आकलन',
    estLocalCustomers: 'अनुमानित स्थानीय ग्राहक',
    catchmentRadius: 'व्यापार क्षेत्र दायरा',
    kmUnit: 'किमी',
    primaryDistChannels: 'प्रमुख बिक्री व वितरण माध्यम',
    notAvailable: 'उपलब्ध नहीं',

    sec2_2Title: '2.2 अवसर विश्लेषण',
    noOpportunityFallback: 'अवसर विश्लेषण विवरण उपलब्ध नहीं है।',

    sec2_3Title: '2.3 SWOT विश्लेषण',
    strengths: 'ताकत (Strengths)',
    weaknesses: 'कमज़ोरी (Weaknesses)',
    opportunities: 'अवसर (Opportunities)',
    threats: 'खतरे (Threats)',
    noSwotItemFallback: 'उपलब्ध नहीं',

    sec2_4Title: '2.4 स्थानीय जोखिम एवं चुनौती आकलन',
    colRisk: 'जोखिम',
    colDescription: 'विवरण',
    colSeverity: 'गंभीरता',
    noRisksFallback: 'कोई स्थानीय जोखिम विवरण उपलब्ध नहीं है।',

    sec2_5Title: '2.5 प्रतिस्पर्धी विश्लेषण एवं बाज़ार मूल्य',
    competitorDensity: 'स्थानीय प्रतिस्पर्धा स्तर',
    blockAssessment: 'ब्लॉक स्तरीय आकलन',
    noCompSummaryFallback: 'उपलब्ध नहीं',
    suggestedPricing: 'सुझावित मूल्य मानक',
    regionalLocalAvg: 'क्षेत्रीय स्थानीय औसत',
    ragSourcesPrefix: 'सत्यापित ज्ञान स्रोत संदर्भ (RAG):',

    sec3Title: '3. तिमाही ऋण पुनर्भुगतान तालिका',
    repaymentNote: (g, ti, tr) =>
      `मोरेटोरियम अवधि: ${g} (केवल ब्याज भुगतान)। मोरेटोरियम के बाद: घटती शेष राशि पर तिमाही किस्तें। कुल देय ब्याज: ${ti} | कुल पुनर्भुगतान राशि: ${tr}।`,
    colQuarter: 'तिमाही',
    colRepayType: 'प्रकार',
    colPrincipal: 'मूलधन (₹)',
    colInterest: 'ब्याज (₹)',
    colTotal: 'कुल किस्त (₹)',
    colBalance: 'शेष राशि (₹)',
    typeMoratorium: 'मोरेटोरियम',
    typeRepayment: 'पुनर्भुगतान',
    noScheduleFallback: 'ऋण पुनर्भुगतान तालिका अभी उपलब्ध नहीं है।',

    sec4Title: '4. उद्यम व्यवहार्यता, लाभप्रदता एवं मासिक संचालन लागत',
    sec4_1Title: '4.1 मासिक आय-व्यय एवं लाभप्रदता अनुमान',
    estMonthlyRevenue: 'अनुमानित मासिक आय',
    estMonthlyExpenses: 'अनुमानित मासिक संचालन व्यय',
    netMonthlySurplus: 'शुद्ध मासिक बचत (लाभ अधिशेष)',
    sec4_2Title: '4.2 मदवार मासिक संचालन लागत विवरण',
    colExpenseHead: 'व्यय मद',
    colMonthlyCost: 'अनुमानित मासिक लागत (₹)',
    noExpensesFallback: 'मासिक संचालन लागत विवरण उपलब्ध नहीं है।',
    sec4_3Title: '4.3 ऋण सेवा कवरेज अनुपात (DSCR) एवं ब्रेक-ईवन',
    dscrLabel: 'DSCR मान',
    viabilityRatingLabel: 'व्यवहार्यता रेटिंग',
    breakEvenLabel: 'ब्रेक-ईवन अवधि (ब्याज अनुमान सहित)',
    breakEvenUnreachable: 'वर्तमान मार्जिन पर संभव नहीं',
    breakEvenMonths: (m) => `${m} माह`,

    sec5Title: '5. घोषणा पत्र एवं बैंक स्वीकृति चेकलिस्ट',
    sec5_1Title: '5.1 बैंक स्वीकृति दस्तावेज़ चेकलिस्ट',
    colSr: 'क्र.',
    colDocumentItem: 'दस्तावेज़ / सत्यापन विवरण',
    colStatus: 'स्थिति',
    checklist: [
      'Aadhaar कार्ड (मूल + फोटोकॉपी)',
      'PAN कार्ड / Form 60',
      'बैंक पासबुक / खाता विवरण (6 माह)',
      'पासपोर्ट साइज फोटो (3 प्रतियाँ)',
      'जाति / वर्ग प्रमाण पत्र (यदि लागू हो)',
      'फील्ड अधिकारी द्वारा परियोजना स्थल सत्यापन',
      'उपकरण / मशीनरी विक्रेता का कोटेशन',
      'EDP / कौशल प्रशिक्षण प्रमाण पत्र',
      'मार्जिन मनी रसीद / स्वयं अंशदान प्रमाण',
      'स्थानीय निकाय / ग्राम पंचायत से NOC (यदि आवश्यक हो)',
    ],

    sec5_2Title: '5.2 आवेदक का घोषणा पत्र',
    declarationLead: 'मैं,',
    declarationBody:
      ', एतद्द्वारा घोषणा करता/करती हूँ कि इस विस्तृत परियोजना रिपोर्ट (DPR) में दी गई सभी जानकारी मेरी सर्वोत्तम जानकारी के अनुसार सत्य और सही है।',
    dateLabel: 'तिथि:',
    placeLabel: 'स्थान:',
    sigApplicant: 'आवेदक के हस्ताक्षर',

    sec5_3Title: '5.3 अनुशंसा अधिकारी',
    officerName: 'नाम:',
    officerDesignation: 'पदनाम:',
    officerOffice: 'कार्यालय: जिला उद्योग केंद्र (DIC) / SCA / बैंक शाखा',
    sigSeal: 'हस्ताक्षर एवं मुहर',

    footerGeneratedBy: (d) =>
      `${d} को Gramin Udyam Sahayak AI परामर्श पोर्टल द्वारा तैयार।`,
    helpline: 'राष्ट्रीय ग्रामीण ऋण हेल्पलाइन: 1800-180-1111',
  },

  GU: {
    govtTitle: 'ભારત સરકાર',
    ministryLine: 'રાહત ધિરાણ અને ગ્રામીણ ઉદ્યમ માર્ગદર્શન સેવા',
    coverTitle: 'વિસ્તૃત પ્રોજેક્ટ અહેવાલ (DPR)',
    preparedUnder: (scheme) => `(${scheme} હેઠળ તૈયાર)`,
    projectTitleLabel: 'પ્રોજેક્ટનું નામ',
    enterpriseUnitSuffix: (cat) => `${cat} ઉદ્યમ એકમ`,
    applicantLabel: 'અરજદાર',
    defaultApplicant: 'ગ્રામીણ સૂક્ષ્મ ઉદ્યોગસાહસિક',
    locationLabel: 'સ્થળ',
    schemeLabel: 'યોજના',
    totalProjectCostLabel: 'કુલ પ્રોજેક્ટ ખર્ચ',
    reportLanguageLabel: 'અહેવાલની ભાષા',
    datePreparedLabel: 'તૈયાર કર્યાની તારીખ',
    coverPreparedUsing: 'દ્વારા તૈયાર:',
    portalSuffix: 'AI સલાહ પોર્ટલ',
    coverDisclaimer:
      'સ્થાનિક વ્યવસાય વ્યવહારિકતા અને રાહત નાણાકીય માળખા યોજના (PMFME / PMEGP / ODOP / CGTMSE / SCA સંદર્ભ ફોર્મેટ)',

    sec1Title: '1. અરજદાર વિગતો અને નાણાકીય માળખું',
    sec1_1Title: '1.1 અરજદારની માહિતી',
    fullName: 'પૂરું નામ',
    mobileAadhaar: 'મોબાઇલ નંબર (Aadhaar સાથે જોડાયેલ)',
    locationFull: 'સ્થળ (ગામ / તાલુકો / જિલ્લો)',
    proposedCategory: 'સૂચિત વ્યવસાય શ્રેણી',

    sec1_2Title: '1.2 લોન માળખું અને નાણાકીય વ્યવસ્થા',
    totalCost100: 'કુલ પ્રોજેક્ટ ખર્ચ (100%)',
    borrowerMargin: 'અરજદારની માર્જિન રકમ (જરૂરી ફાળો)',
    includesCapAdjustment: (amt) => ` (જેમાં ${amt} લોન મર્યાદા સમાયોજન સામેલ છે)`,
    tenPercentNote: ' (10%)',
    concessionalLoan: 'રાહત લોન રકમ (મહત્તમ 90% મર્યાદા)',
    activeScheme: 'સક્રિય યોજના',
    interestRate: 'વ્યાજ દર',
    interestRateValue: (r) => `${r}% વાર્ષિક (ઘટતી બાકી રકમ પર)`,
    tenure: 'કુલ લોન મુદત',
    tenureValue: (m, y) => `${m} મહિના (${y} વર્ષ)`,
    moratoriumPeriod: 'લોન મુલતવી અવધિ (મોરેટોરિયમ)',
    moratoriumMonthsOnly: (m) => `${m} મહિના (માત્ર વ્યાજ)`,
    moratoriumValue: (m, amt) => `${m} મહિના (માત્ર વ્યાજ: ${amt}/મહિને)`,
    quarterlyInstallment: 'ત્રિમાસિક હપ્તો (મોરેટોરિયમ પછી)',
    perQuarter: '/ ત્રિમાસિક',
    monthlyEmiEquiv: 'સમકક્ષ માસિક હપ્તો (EMI)',
    perMonth: '/ મહિને',

    sec1_3Title: '1.3 વિગતવાર ભંડોળ ફાળવણી અને કાર્યશીલ મૂડી (પ્રોજેક્ટ ખર્ચના 100%)',
    colLineItem: 'ખર્ચની વિગત',
    colType: 'પ્રકાર',
    colShare: 'હિસ્સો',
    colAmount: 'રકમ (₹)',
    capexLabel: 'મૂડી ખર્ચ (CapEx)',
    workingCapitalLabel: 'કાર્યશીલ મૂડી (Working Capital)',
    totalLabel: 'કુલ',
    totalCapexOpex: (c, o) => `કુલ (CapEx ${c}% / કાર્યશીલ મૂડી ${o}%)`,
    noAllocationFallback: 'વિગતવાર ભંડોળ ફાળવણી ઉપલબ્ધ નથી.',

    sec2Title: '2. સ્થાનિક વ્યવહારિકતા અહેવાલ',
    sec2_1Title: '2.1 બજાર પહોંચ મૂલ્યાંકન',
    estLocalCustomers: 'અંદાજિત સ્થાનિક ગ્રાહકો',
    catchmentRadius: 'વ્યવસાય વિસ્તાર ત્રિજ્યા',
    kmUnit: 'કિમી',
    primaryDistChannels: 'મુખ્ય વેચાણ અને વિતરણ માધ્યમો',
    notAvailable: 'ઉપલબ્ધ નથી',

    sec2_2Title: '2.2 તક વિશ્લેષણ',
    noOpportunityFallback: 'તક વિશ્લેષણની વિગતો ઉપલબ્ધ નથી.',

    sec2_3Title: '2.3 SWOT વિશ્લેષણ',
    strengths: 'શક્તિ (Strengths)',
    weaknesses: 'નબળાઈ (Weaknesses)',
    opportunities: 'તક (Opportunities)',
    threats: 'જોખમ (Threats)',
    noSwotItemFallback: 'ઉપલબ્ધ નથી',

    sec2_4Title: '2.4 સ્થાનિક જોખમો અને પડકારોનું મૂલ્યાંકન',
    colRisk: 'જોખમ',
    colDescription: 'વિગત',
    colSeverity: 'તીવ્રતા',
    noRisksFallback: 'સ્થાનિક જોખમોની વિગત ઉપલબ્ધ નથી.',

    sec2_5Title: '2.5 હરીફ વિશ્લેષણ અને બજાર મૂલ્ય',
    competitorDensity: 'સ્થાનિક હરીફાઈનું પ્રમાણ',
    blockAssessment: 'તાલુકા / બ્લોક આકારણી',
    noCompSummaryFallback: 'ઉપલબ્ધ નથી',
    suggestedPricing: 'સૂચવેલ ભાવ માપદંડ',
    regionalLocalAvg: 'પ્રાદેશિક સ્થાનિક સરેરાશ',
    ragSourcesPrefix: 'ચકાસાયેલ જ્ઞાન સ્ત્રોત સંદર્ભો (RAG):',

    sec3Title: '3. ત્રિમાસિક લોન ચુકવણી પત્રક',
    repaymentNote: (g, ti, tr) =>
      `મોરેટોરિયમ અવધિ: ${g} (માત્ર વ્યાજ ચુકવણી). મોરેટોરિયમ પછી: ઘટતી બાકી રકમ પર ત્રિમાસિક હપ્તા. કુલ ચૂકવવાપાત્ર વ્યાજ: ${ti} | કુલ ચુકવણી: ${tr}.`,
    colQuarter: 'ત્રિમાસિક',
    colRepayType: 'પ્રકાર',
    colPrincipal: 'મૂળ રકમ (₹)',
    colInterest: 'વ્યાજ (₹)',
    colTotal: 'કુલ હપ્તો (₹)',
    colBalance: 'બાકી રકમ (₹)',
    typeMoratorium: 'મોરેટોરિયમ',
    typeRepayment: 'ચુકવણી',
    noScheduleFallback: 'લોન ચુકવણી પત્રક હજુ ઉપલબ્ધ નથી.',

    sec4Title: '4. ઉદ્યમ વ્યવહારિકતા, નફાકારકતા અને માસિક સંચાલન ખર્ચ',
    sec4_1Title: '4.1 માસિક આવક-ખર્ચ અને નફાકારકતા અંદાજ',
    estMonthlyRevenue: 'અંદાજિત માસિક આવક',
    estMonthlyExpenses: 'અંદાજિત માસિક સંચાલન ખર્ચ',
    netMonthlySurplus: 'ચોખ્ખી માસિક બચત (નફા અધિશેષ)',
    sec4_2Title: '4.2 વિગતવાર માસિક સંચાલન ખર્ચ',
    colExpenseHead: 'ખર્ચની વિગત',
    colMonthlyCost: 'અંદાજિત માસિક ખર્ચ (₹)',
    noExpensesFallback: 'માસિક સંચાલન ખર્ચની વિગત ઉપલબ્ધ નથી.',
    sec4_3Title: '4.3 લોન ચુકવણી ક્ષમતા ગુણોત્તર (DSCR) અને બ્રેક-ઈવન',
    dscrLabel: 'DSCR મૂલ્ય',
    viabilityRatingLabel: 'વ્યવહારિકતા રેટિંગ',
    breakEvenLabel: 'બ્રેક-ઈવન અવધિ (વ્યાજ અંદાજ સહિત)',
    breakEvenUnreachable: 'વર્તમાન માર્જિન પર શક્ય નથી',
    breakEvenMonths: (m) => `${m} મહિના`,

    sec5Title: '5. ઘોષણાપત્ર અને બેંક મંજૂરી ચેકલિસ્ટ',
    sec5_1Title: '5.1 બેંક મંજૂરી દસ્તાવેજ ચેકલિસ્ટ',
    colSr: 'ક્રમ',
    colDocumentItem: 'દસ્તાવેજ / ચકાસણી વિગત',
    colStatus: 'સ્થિતિ',
    checklist: [
      'Aadhaar કાર્ડ (મૂળ + ફોટોકોપી)',
      'PAN કાર્ડ / Form 60',
      'બેંક પાસબુક / સ્ટેટમેન્ટ (6 મહિના)',
      'પાસપોર્ટ સાઇઝ ફોટો (3 નંગ)',
      'જાતિ / વર્ગ પ્રમાણપત્ર (જો લાગુ હોય તો)',
      'ફિલ્ડ ઓફિસર દ્વારા પ્રોજેક્ટ સ્થળ ચકાસણી',
      'સાધન / મશીનરી વિક્રેતાનું ક્વોટેશન',
      'EDP / કૌશલ્ય તાલીમ પ્રમાણપત્ર',
      'માર્જિન મની રસીદ / ફાળાનો પુરાવો',
      'સ્થાનિક સંસ્થા / ગ્રામ પંચાયતનું NOC (જો જરૂરી હોય તો)',
    ],

    sec5_2Title: '5.2 અરજદારનું ઘોષણાપત્ર',
    declarationLead: 'હું,',
    declarationBody:
      ', આથી જાહેર કરું છું કે આ વિસ્તૃત પ્રોજેક્ટ અહેવાલ (DPR) માં આપેલી તમામ માહિતી મારી શ્રેષ્ઠ જાણકારી મુજબ સાચી અને સચોટ છે.',
    dateLabel: 'તારીખ:',
    placeLabel: 'સ્થળ:',
    sigApplicant: 'અરજદારની સહી',

    sec5_3Title: '5.3 ભલામણ કરનાર અધિકારી',
    officerName: 'નામ:',
    officerDesignation: 'હોદ્દો:',
    officerOffice: 'કચેરી: જિલ્લા ઉદ્યોગ કેન્દ્ર (DIC) / SCA / બેંક શાખા',
    sigSeal: 'સહી અને સિક્કો',

    footerGeneratedBy: (d) =>
      `${d} ના રોજ Gramin Udyam Sahayak AI સલાહ પોર્ટલ દ્વારા તૈયાર.`,
    helpline: 'રાષ્ટ્રીય ગ્રામીણ ધિરાણ હેલ્પલાઇન: 1800-180-1111',
  },
};

const RATING_LABELS: Record<Lang, Record<string, string>> = {
  EN: { STRONG: 'Strong', MODERATE: 'Moderate', WEAK: 'Weak' },
  HI: { STRONG: 'मज़बूत (STRONG)', MODERATE: 'मध्यम (MODERATE)', WEAK: 'कमज़ोर (WEAK)' },
  GU: { STRONG: 'મજબૂત (STRONG)', MODERATE: 'મધ્યમ (MODERATE)', WEAK: 'નબળું (WEAK)' },
};

const LEVEL_LABELS: Record<Lang, Record<string, string>> = {
  EN: { LOW: 'LOW', MEDIUM: 'MEDIUM', HIGH: 'HIGH' },
  HI: { LOW: 'कम (LOW)', MEDIUM: 'मध्यम (MEDIUM)', HIGH: 'उच्च (HIGH)' },
  GU: { LOW: 'ઓછું (LOW)', MEDIUM: 'મધ્યમ (MEDIUM)', HIGH: 'ઊંચું (HIGH)' },
};

const parseFinite = (val: unknown): number | null => {
  if (val === null || val === undefined || val === '') return null;
  const n = typeof val === 'number' ? val : Number(val);
  return Number.isFinite(n) ? n : null;
};

const formatINR = (val: unknown): string => {
  const n = parseFinite(val);
  if (n === null) return '—';
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n);
};

const formatCurrency = (val: unknown): string => {
  const formatted = formatINR(val);
  return formatted === '—' ? '—' : `₹${formatted}`;
};

const formatDate = (lang: Lang): string => {
  const locale = lang === 'HI' ? 'hi-IN' : lang === 'GU' ? 'gu-IN' : 'en-IN';
  try {
    return new Date().toLocaleDateString(locale, {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  }
};

const getLocalizedItemLabel = (
  item: { label?: string; labelHi?: string; labelGu?: string } | null | undefined,
  lang: Lang
): string => {
  if (!item) return '—';
  if (lang === 'HI' && item.labelHi) return item.labelHi;
  if (lang === 'GU' && item.labelGu) return item.labelGu;
  return item.label || '—';
};

export default function DPRExport({
  applicantName,
  contactNumber,
  location,
  businessCategory,
  language,
  financialSummary: fs,
  feasibilityReport: fr,
  repaymentSchedule,
  viabilityMetrics: vm,
  ragSources = [],
}: DPRExportProps) {
  const lang: Lang = language === 'HI' || language === 'GU' ? language : 'EN';
  const copy = DPR_COPY[lang];
  const dateStr = formatDate(lang);

  const safeFs = fs || ({} as DPRExportProps['financialSummary']);
  const safeFr = fr || ({} as DPRExportProps['feasibilityReport']);
  const safeVm = vm || ({} as ViabilityMetrics);

  const safeSchedule = Array.isArray(repaymentSchedule) ? repaymentSchedule : [];
  const safeAllocation = Array.isArray(safeFs.allocationBreakdown) ? safeFs.allocationBreakdown : [];
  const safeOpps = (Array.isArray(safeFr.opportunityAnalysis) ? safeFr.opportunityAnalysis : []).filter(
    (item): item is string => typeof item === 'string' && item.trim().length > 0
  );
  const safeChannels = (
    Array.isArray(safeFr.marketReach?.distributionChannels) ? safeFr.marketReach.distributionChannels : []
  ).filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
  const safeStrengths = (Array.isArray(safeFr.swotAnalysis?.strengths) ? safeFr.swotAnalysis.strengths : []).filter(
    (item): item is string => typeof item === 'string' && item.trim().length > 0
  );
  const safeWeaknesses = (Array.isArray(safeFr.swotAnalysis?.weaknesses) ? safeFr.swotAnalysis.weaknesses : []).filter(
    (item): item is string => typeof item === 'string' && item.trim().length > 0
  );
  const safeSwotOpps = (
    Array.isArray(safeFr.swotAnalysis?.opportunities) ? safeFr.swotAnalysis.opportunities : []
  ).filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
  const safeThreats = (Array.isArray(safeFr.swotAnalysis?.threats) ? safeFr.swotAnalysis.threats : []).filter(
    (item): item is string => typeof item === 'string' && item.trim().length > 0
  );
  const safeRisks = (Array.isArray(safeFr.localRisks) ? safeFr.localRisks : []).filter(Boolean);
  const safeExpenses = (Array.isArray(safeVm.monthlyExpenseBreakdown) ? safeVm.monthlyExpenseBreakdown : []).filter(
    Boolean
  );
  const safeRagSources = (Array.isArray(ragSources) ? ragSources : []).filter(
    (item): item is string => typeof item === 'string' && item.trim().length > 0
  );

  const finiteInterests = safeSchedule
    .map((q) => parseFinite(q?.interestPaid))
    .filter((v): v is number => v !== null);
  const totalInterest = finiteInterests.length > 0 ? finiteInterests.reduce((s, v) => s + v, 0) : null;

  const maxLoan = parseFinite(safeFs.maxLoanEligibility);
  const totalRepayment = maxLoan !== null && totalInterest !== null ? maxLoan + totalInterest : null;
  const totalProject = parseFinite(safeFs.totalProjectSize);
  const effectiveContribution = parseFinite(safeFs.effectiveContribution);
  const equityShortfall = parseFinite(safeFs.equityShortfall);
  const interestRate = parseFinite(safeFs.interestRate);
  const tenureMonths = parseFinite(safeFs.tenureMonths);
  const gracePeriodMonths = parseFinite(safeFs.gracePeriodMonths);
  const moratoriumMonthlyInterest = parseFinite(safeFs.moratoriumMonthlyInterest);
  const quarterlyInstallment = parseFinite(safeFs.quarterlyInstallment);
  const estimatedEMI = parseFinite(safeFs.estimatedEMI);
  const capexPercent = parseFinite(safeFs.capexPercent);
  const opexPercent = parseFinite(safeFs.opexPercent);

  const estCustomers = parseFinite(safeFr.marketReach?.estimatedCustomers);
  const catchmentRadius = parseFinite(safeFr.marketReach?.catchmentRadiusKm);

  const dscrValue = parseFinite(safeVm.dscr);
  const breakEven = parseFinite(safeVm.breakEvenMonths);

  const schemeName = safeFs.activeScheme?.trim() || '—';
  const safeCategory = businessCategory?.trim() || '—';
  const safeLocation = location?.trim() || '—';
  const safeApplicant = applicantName?.trim() || '';
  const safeContact = contactNumber?.trim() || '';

  const densityRaw = safeFr.competitorMapping?.densityIndex?.trim() || '';
  const localizedDensity = densityRaw ? LEVEL_LABELS[lang][densityRaw.toUpperCase()] || densityRaw : '—';

  const ratingRaw = typeof safeVm.viabilityRating === 'string' ? safeVm.viabilityRating.trim() : '';
  const localizedRating = ratingRaw ? RATING_LABELS[lang][ratingRaw.toUpperCase()] || ratingRaw : '—';

  const benchmarkPrice = safeFr.pricingStrategy?.benchmarkPrice?.trim() || '';
  const suggestedPriceUnit = safeFr.pricingStrategy?.suggestedPriceUnit?.trim() || '';
  const pricingDisplay = benchmarkPrice
    ? `${benchmarkPrice}${suggestedPriceUnit ? ` ${suggestedPriceUnit}` : ''}`
    : '—';

  const monthUnit = lang === 'HI' ? 'माह' : lang === 'GU' ? 'મહિના' : 'months';
  const graceNoteText = gracePeriodMonths !== null ? `${gracePeriodMonths} ${monthUnit}` : '—';

  return (
    <div id="dpr-export-container" className="dpr-container hidden print:block">
      {/* ═══════════════ PAGE 1: COVER PAGE ═══════════════ */}
      <div className="dpr-page">
        <div className="dpr-cover">
          <div className="dpr-cover-header">
            <p className="dpr-cover-govt">{copy.govtTitle}</p>
            <p className="dpr-cover-ministry">{copy.ministryLine}</p>
            <hr className="dpr-hr" />
            <h1 className="dpr-cover-title">{copy.coverTitle}</h1>
            <p className="dpr-cover-subtitle">{copy.preparedUnder(schemeName)}</p>
          </div>

          <div className="dpr-cover-body">
            <table className="dpr-cover-table">
              <tbody>
                <tr>
                  <td className="dpr-label">{copy.projectTitleLabel}</td>
                  <td className="dpr-value">{safeCategory === '—' ? '—' : copy.enterpriseUnitSuffix(safeCategory)}</td>
                </tr>
                <tr>
                  <td className="dpr-label">{copy.applicantLabel}</td>
                  <td className="dpr-value">{safeApplicant || copy.defaultApplicant}</td>
                </tr>
                <tr>
                  <td className="dpr-label">{copy.locationLabel}</td>
                  <td className="dpr-value">{safeLocation}</td>
                </tr>
                <tr>
                  <td className="dpr-label">{copy.schemeLabel}</td>
                  <td className="dpr-value">{schemeName}</td>
                </tr>
                <tr>
                  <td className="dpr-label">{copy.totalProjectCostLabel}</td>
                  <td className="dpr-value">{formatCurrency(totalProject)}</td>
                </tr>
                <tr>
                  <td className="dpr-label">{copy.reportLanguageLabel}</td>
                  <td className="dpr-value">
                    {lang === 'HI' ? 'Hindi (हिंदी)' : lang === 'GU' ? 'Gujarati (ગુજરાતી)' : 'English'}
                  </td>
                </tr>
                <tr>
                  <td className="dpr-label">{copy.datePreparedLabel}</td>
                  <td className="dpr-value">{dateStr}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="dpr-cover-footer">
            <p>
              {copy.coverPreparedUsing} <strong>Gramin Udyam Sahayak</strong> {copy.portalSuffix}
            </p>
            <p className="dpr-disclaimer">{copy.coverDisclaimer}</p>
          </div>
        </div>
      </div>

      {/* ═══════════════ PAGE 2: APPLICANT PROFILE & FINANCIAL STRUCTURING ═══════════════ */}
      <div className="dpr-page">
        <h2 className="dpr-section-title">{copy.sec1Title}</h2>

        <h3 className="dpr-subsection">{copy.sec1_1Title}</h3>
        <table className="dpr-table print-break-inside-avoid">
          <tbody>
            <tr>
              <td className="dpr-label">{copy.fullName}</td>
              <td>{safeApplicant || '—'}</td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.mobileAadhaar}</td>
              <td>{safeContact ? `+91 ${safeContact}` : '—'}</td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.locationFull}</td>
              <td>{safeLocation}</td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.proposedCategory}</td>
              <td>{safeCategory}</td>
            </tr>
          </tbody>
        </table>

        <h3 className="dpr-subsection">{copy.sec1_2Title}</h3>
        <table className="dpr-table print-break-inside-avoid">
          <tbody>
            <tr>
              <td className="dpr-label">{copy.totalCost100}</td>
              <td className="dpr-value-bold">{formatCurrency(totalProject)}</td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.borrowerMargin}</td>
              <td>
                {formatCurrency(effectiveContribution)}
                {effectiveContribution !== null &&
                  (equityShortfall !== null && equityShortfall > 0
                    ? copy.includesCapAdjustment(formatCurrency(equityShortfall))
                    : copy.tenPercentNote)}
              </td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.concessionalLoan}</td>
              <td className="dpr-value-bold">{formatCurrency(maxLoan)}</td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.activeScheme}</td>
              <td>{schemeName}</td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.interestRate}</td>
              <td>{interestRate !== null ? copy.interestRateValue(interestRate) : '—'}</td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.tenure}</td>
              <td>
                {tenureMonths !== null ? copy.tenureValue(tenureMonths, Math.round(tenureMonths / 12)) : '—'}
              </td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.moratoriumPeriod}</td>
              <td>
                {gracePeriodMonths !== null
                  ? moratoriumMonthlyInterest !== null
                    ? copy.moratoriumValue(gracePeriodMonths, formatCurrency(moratoriumMonthlyInterest))
                    : copy.moratoriumMonthsOnly(gracePeriodMonths)
                  : '—'}
              </td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.quarterlyInstallment}</td>
              <td className="dpr-value-bold">
                {quarterlyInstallment !== null
                  ? `${formatCurrency(quarterlyInstallment)} ${copy.perQuarter}`
                  : '—'}
              </td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.monthlyEmiEquiv}</td>
              <td>{estimatedEMI !== null ? `${formatCurrency(estimatedEMI)} ${copy.perMonth}` : '—'}</td>
            </tr>
          </tbody>
        </table>

        <h3 className="dpr-subsection">{copy.sec1_3Title}</h3>
        <table className="dpr-table print-break-inside-avoid">
          <thead>
            <tr>
              <th>{copy.colLineItem}</th>
              <th>{copy.colType}</th>
              <th>{copy.colShare}</th>
              <th>{copy.colAmount}</th>
            </tr>
          </thead>
          <tbody>
            {safeAllocation.length > 0 ? (
              safeAllocation.map((item, idx) => {
                const share = parseFinite(item?.percent);
                return (
                  <tr key={idx}>
                    <td>{getLocalizedItemLabel(item, lang)}</td>
                    <td>
                      {item?.category === 'CAPEX'
                        ? copy.capexLabel
                        : item?.category === 'OPEX'
                          ? copy.workingCapitalLabel
                          : '—'}
                    </td>
                    <td>{share !== null ? `${share}%` : '—'}</td>
                    <td>{formatCurrency(item?.amount)}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={4}>{copy.noAllocationFallback}</td>
              </tr>
            )}
            <tr>
              <td className="dpr-label">
                {capexPercent !== null && opexPercent !== null
                  ? copy.totalCapexOpex(capexPercent, opexPercent)
                  : copy.totalLabel}
              </td>
              <td>—</td>
              <td>
                <strong>{safeAllocation.length > 0 ? '100%' : '—'}</strong>
              </td>
              <td className="dpr-value-bold">{formatCurrency(totalProject)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ═══════════════ PAGE 3: FEASIBILITY REPORT ═══════════════ */}
      <div className="dpr-page">
        <h2 className="dpr-section-title">{copy.sec2Title}</h2>

        <h3 className="dpr-subsection">{copy.sec2_1Title}</h3>
        <table className="dpr-table print-break-inside-avoid">
          <tbody>
            <tr>
              <td className="dpr-label">{copy.estLocalCustomers}</td>
              <td>{estCustomers !== null ? `${estCustomers.toLocaleString('en-IN')}+` : '—'}</td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.catchmentRadius}</td>
              <td>{catchmentRadius !== null ? `${catchmentRadius} ${copy.kmUnit}` : '—'}</td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.primaryDistChannels}</td>
              <td>{safeChannels.length > 0 ? safeChannels.join('; ') : copy.notAvailable}</td>
            </tr>
          </tbody>
        </table>

        <h3 className="dpr-subsection">{copy.sec2_2Title}</h3>
        <ol className="dpr-list">
          {(safeOpps.length > 0 ? safeOpps : [copy.noOpportunityFallback]).map((opp, idx) => (
            <li key={idx}>{opp}</li>
          ))}
        </ol>

        <h3 className="dpr-subsection">{copy.sec2_3Title}</h3>
        <table className="dpr-table dpr-swot-table print-break-inside-avoid">
          <thead>
            <tr>
              <th>{copy.strengths}</th>
              <th>{copy.weaknesses}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <ul>
                  {(safeStrengths.length > 0 ? safeStrengths : [copy.noSwotItemFallback]).map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </td>
              <td>
                <ul>
                  {(safeWeaknesses.length > 0 ? safeWeaknesses : [copy.noSwotItemFallback]).map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </td>
            </tr>
          </tbody>
          <thead>
            <tr>
              <th>{copy.opportunities}</th>
              <th>{copy.threats}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <ul>
                  {(safeSwotOpps.length > 0 ? safeSwotOpps : [copy.noSwotItemFallback]).map((o, i) => (
                    <li key={i}>{o}</li>
                  ))}
                </ul>
              </td>
              <td>
                <ul>
                  {(safeThreats.length > 0 ? safeThreats : [copy.noSwotItemFallback]).map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </td>
            </tr>
          </tbody>
        </table>

        <h3 className="dpr-subsection">{copy.sec2_4Title}</h3>
        <table className="dpr-table print-break-inside-avoid">
          <thead>
            <tr>
              <th>{copy.colRisk}</th>
              <th>{copy.colDescription}</th>
              <th>{copy.colSeverity}</th>
            </tr>
          </thead>
          <tbody>
            {safeRisks.length > 0 ? (
              safeRisks.map((r, idx) => {
                const sevRaw = typeof r?.severity === 'string' ? r.severity.trim() : '';
                const sevLabel = sevRaw ? LEVEL_LABELS[lang][sevRaw.toUpperCase()] || sevRaw : '—';
                return (
                  <tr key={idx}>
                    <td className="dpr-label">{r?.title?.trim() || '—'}</td>
                    <td>{r?.description?.trim() || '—'}</td>
                    <td>
                      <strong>{sevLabel}</strong>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={3}>{copy.noRisksFallback}</td>
              </tr>
            )}
          </tbody>
        </table>

        <h3 className="dpr-subsection">{copy.sec2_5Title}</h3>
        <table className="dpr-table print-break-inside-avoid">
          <tbody>
            <tr>
              <td className="dpr-label">{copy.competitorDensity}</td>
              <td>{localizedDensity}</td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.blockAssessment}</td>
              <td>{safeFr.competitorMapping?.summary?.trim() || copy.noCompSummaryFallback}</td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.suggestedPricing}</td>
              <td>{pricingDisplay}</td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.regionalLocalAvg}</td>
              <td>{safeFr.pricingStrategy?.localAvg?.trim() || '—'}</td>
            </tr>
          </tbody>
        </table>

        {safeRagSources.length > 0 && (
          <p className="dpr-note">
            {copy.ragSourcesPrefix} {safeRagSources.join(', ')}
          </p>
        )}
      </div>

      {/* ═══════════════ PAGE 4: REPAYMENT SCHEDULE ═══════════════ */}
      <div className="dpr-page">
        <h2 className="dpr-section-title">{copy.sec3Title}</h2>
        <p className="dpr-note">
          {copy.repaymentNote(
            graceNoteText,
            formatCurrency(totalInterest),
            formatCurrency(totalRepayment)
          )}
        </p>

        <table className="dpr-table dpr-repayment-table">
          <thead>
            <tr>
              <th>{copy.colQuarter}</th>
              <th>{copy.colRepayType}</th>
              <th>{copy.colPrincipal}</th>
              <th>{copy.colInterest}</th>
              <th>{copy.colTotal}</th>
              <th>{copy.colBalance}</th>
            </tr>
          </thead>
          <tbody>
            {safeSchedule.length > 0 ? (
              safeSchedule.map((entry, idx) => {
                const principal = parseFinite(entry?.principalPaid);
                const interest = parseFinite(entry?.interestPaid);
                const explicitTotal = parseFinite(entry?.totalPayment);
                const computedTotal =
                  explicitTotal !== null
                    ? explicitTotal
                    : principal !== null && interest !== null
                      ? principal + interest
                      : null;
                const quarterNum = parseFinite(entry?.quarter);
                return (
                  <tr
                    key={quarterNum ?? idx}
                    className={entry?.type === 'MORATORIUM' ? 'dpr-moratorium-row' : ''}
                  >
                    <td>Q{quarterNum ?? idx + 1}</td>
                    <td>
                      {entry?.type === 'MORATORIUM'
                        ? copy.typeMoratorium
                        : entry?.type === 'REPAYMENT'
                          ? copy.typeRepayment
                          : '—'}
                    </td>
                    <td>{principal === null || principal === 0 ? '—' : formatINR(principal)}</td>
                    <td>{formatINR(interest)}</td>
                    <td>{formatINR(computedTotal)}</td>
                    <td>{formatINR(entry?.balance)}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={6}>{copy.noScheduleFallback}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ═══════════════ PAGE 5: VIABILITY & UNIT ECONOMICS ═══════════════ */}
      <div className="dpr-page">
        <h2 className="dpr-section-title">{copy.sec4Title}</h2>

        <h3 className="dpr-subsection">{copy.sec4_1Title}</h3>
        <table className="dpr-table print-break-inside-avoid">
          <tbody>
            <tr>
              <td className="dpr-label">{copy.estMonthlyRevenue}</td>
              <td className="dpr-value-bold">{formatCurrency(safeVm.estimatedMonthlyRevenue)}</td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.estMonthlyExpenses}</td>
              <td>{formatCurrency(safeVm.estimatedMonthlyExpenses)}</td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.netMonthlySurplus}</td>
              <td className="dpr-value-bold">{formatCurrency(safeVm.netMonthlySurplus)}</td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.monthlyEmiEquiv}</td>
              <td>{formatCurrency(estimatedEMI)}</td>
            </tr>
          </tbody>
        </table>

        <h3 className="dpr-subsection">{copy.sec4_2Title}</h3>
        <table className="dpr-table print-break-inside-avoid">
          <thead>
            <tr>
              <th>{copy.colExpenseHead}</th>
              <th>{copy.colMonthlyCost}</th>
            </tr>
          </thead>
          <tbody>
            {safeExpenses.length > 0 ? (
              safeExpenses.map((item, idx) => (
                <tr key={idx}>
                  <td className="dpr-label">{getLocalizedItemLabel(item, lang)}</td>
                  <td>{formatCurrency(item?.amount)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={2}>{copy.noExpensesFallback}</td>
              </tr>
            )}
          </tbody>
        </table>

        <h3 className="dpr-subsection">{copy.sec4_3Title}</h3>
        <table className="dpr-table print-break-inside-avoid">
          <tbody>
            <tr>
              <td className="dpr-label">{copy.dscrLabel}</td>
              <td className="dpr-value-bold">{dscrValue !== null ? dscrValue.toFixed(2) : '—'}</td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.viabilityRatingLabel}</td>
              <td className="dpr-value-bold">{localizedRating}</td>
            </tr>
            <tr>
              <td className="dpr-label">{copy.breakEvenLabel}</td>
              <td>
                {breakEven === null || breakEven <= 0
                  ? '—'
                  : breakEven === 999
                    ? copy.breakEvenUnreachable
                    : copy.breakEvenMonths(breakEven)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ═══════════════ PAGE 6: DECLARATION & BANK CHECKLIST ═══════════════ */}
      <div className="dpr-page">
        <h2 className="dpr-section-title">{copy.sec5Title}</h2>

        <h3 className="dpr-subsection">{copy.sec5_1Title}</h3>
        <table className="dpr-table print-break-inside-avoid">
          <thead>
            <tr>
              <th>{copy.colSr}</th>
              <th>{copy.colDocumentItem}</th>
              <th>{copy.colStatus}</th>
            </tr>
          </thead>
          <tbody>
            {copy.checklist.map((item, idx) => (
              <tr key={idx}>
                <td>{idx + 1}</td>
                <td>{item}</td>
                <td>☐</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3 className="dpr-subsection">{copy.sec5_2Title}</h3>
        <div className="dpr-declaration print-break-inside-avoid">
          <p>
            {copy.declarationLead}{' '}
            <strong>{safeApplicant || '___________________________'}</strong>
            {copy.declarationBody}
          </p>
          <div className="dpr-signature-block">
            <div>
              <p>
                {copy.dateLabel} {dateStr}
              </p>
              <p>
                {copy.placeLabel} {safeLocation}
              </p>
            </div>
            <div>
              <p className="dpr-sig-line">_____________________________</p>
              <p>{copy.sigApplicant}</p>
            </div>
          </div>
        </div>

        <h3 className="dpr-subsection">{copy.sec5_3Title}</h3>
        <div className="dpr-declaration print-break-inside-avoid">
          <div className="dpr-signature-block">
            <div>
              <p>{copy.officerName} _____________________________</p>
              <p>{copy.officerDesignation} _____________________________</p>
              <p>{copy.officerOffice}</p>
            </div>
            <div>
              <p className="dpr-sig-line">_____________________________</p>
              <p>{copy.sigSeal}</p>
            </div>
          </div>
        </div>

        <div className="dpr-footer-note">
          <p>{copy.footerGeneratedBy(dateStr)}</p>
          <p>{copy.helpline}</p>
        </div>
      </div>
    </div>
  );
}
