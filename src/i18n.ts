// =============================================================================
// Gramin Udyam Sahayak – Multilingual Dictionary (EN / HI / GU)
// =============================================================================

export type AppLanguage = 'EN' | 'HI' | 'GU';

export const UI_TEXT: Record<string, Record<AppLanguage, string>> = {
  // Header
  appSubtitle: {
    EN: 'Government Concessional Credit & Advisory Portal',
    HI: 'सरकारी रियायती ऋण एवं व्यवसाय परामर्श पोर्टल',
    GU: 'સરકારી રાહત ધિરાણ અને વ્યવસાય સલાહ પોર્ટલ',
  },
  trackApp: {
    EN: 'Track Status',
    HI: 'स्थिति देखें',
    GU: 'સ્થિતિ જુઓ',
  },

  // Input panel
  calcModeMargin: {
    EN: 'I Have Margin Cash',
    HI: 'मेरे पास मार्जिन राशि है',
    GU: 'મારી પાસે માર્જિન રકમ છે',
  },
  calcModeProject: {
    EN: 'Reverse: Target Project Size',
    HI: 'रिवर्स: लक्ष्य परियोजना लागत',
    GU: 'રિવર્સ: લક્ષ્ય પ્રોજેક્ટ ખર્ચ',
  },
  locationLabel: {
    EN: 'Location (Village / Block / District)',
    HI: 'स्थान (गाँव / ब्लॉक / जिला)',
    GU: 'સ્થળ (ગામ / બ્લોક / જિલ્લો)',
  },
  locationPlaceholder: {
    EN: 'Enter Village / Block / District',
    HI: 'गाँव / ब्लॉक / जिला दर्ज करें',
    GU: 'ગામ / બ્લોક / જિલ્લો દાખલ કરો',
  },
  pinPlaceholder: {
    EN: 'PIN',
    HI: 'पिन',
    GU: 'પિન',
  },
  lookupBtn: {
    EN: 'Find',
    HI: 'खोजें',
    GU: 'શોધો',
  },
  marginLabel: {
    EN: 'Available Margin Capital (10%)',
    HI: 'उपलब्ध मार्जिन पूंजी (10%)',
    GU: 'ઉપલબ્ધ માર્જિન મૂડી (10%)',
  },
  targetProjectLabel: {
    EN: 'Target Project Cost (100%)',
    HI: 'लक्ष्य परियोजना लागत (100%)',
    GU: 'લક્ષ્ય પ્રોજેક્ટ ખર્ચ (100%)',
  },
  categoryLabel: {
    EN: 'Business Category',
    HI: 'व्यवसाय की श्रेणी',
    GU: 'વ્યવસાયની શ્રેણી',
  },
  customCategoryOption: {
    EN: 'Other / Custom Business...',
    HI: 'अन्य / कस्टम व्यवसाय...',
    GU: 'અન્ય / કસ્ટમ વ્યવસાય...',
  },
  customCategoryPlaceholder: {
    EN: 'e.g., Poultry Farm, Beauty Parlor, Bike Repair',
    HI: 'जैसे: मुर्गी पालन, ब्यूटी पार्लर, बाइक रिपेयर',
    GU: 'દા.ત., મરઘાં પાલન, બ્યુટી પાર્લર, બાઈક રિપેર',
  },
  generateBtn: {
    EN: 'Generate Feasibility & Financial Plan',
    HI: 'व्यवहार्यता व वित्तीय योजना बनाएं',
    GU: 'વ્યવહારિકતા અને નાણાકીય યોજના બનાવો',
  },
  generatingBtn: {
    EN: 'Generating Plan...',
    HI: 'योजना बन रही है...',
    GU: 'યોજના બની રહી છે...',
  },

  // Financial badges
  yourContribution: {
    EN: 'Your Margin Contribution',
    HI: 'आपका मार्जिन योगदान',
    GU: 'તમારું માર્જિન યોગદાન',
  },
  loanEligibility: {
    EN: 'Max Loan Eligibility (90%)',
    HI: 'अधिकतम ऋण पात्रता (90%)',
    GU: 'મહત્તમ લોન પાત્રતા (90%)',
  },
  totalProjectSize: {
    EN: 'Total Feasible Project Size',
    HI: 'कुल संभावित परियोजना आकार',
    GU: 'કુલ સંભવિત પ્રોજેક્ટ કદ',
  },
  shortfallTitle: {
    EN: 'Additional Equity Needed Due to Loan Cap',
    HI: 'ऋण सीमा के कारण अतिरिक्त मार्जिन आवश्यक',
    GU: 'લોન મર્યાદાને કારણે વધારાનું માર્જિન જરૂરી',
  },
  exceededTitle: {
    EN: 'Project Exceeds SCA Concessional Limits (₹50 Lakh)',
    HI: 'परियोजना SCA रियायती सीमा (₹50 लाख) से अधिक है',
    GU: 'પ્રોજેક્ટ SCA રાહત મર્યાદા (₹50 લાખ) કરતાં વધુ છે',
  },
  exceededDesc: {
    EN: 'Term Loan concessional financing is capped at ₹45 Lakh (on a ₹50 Lakh project). Consider CGTMSE, PMEGP, or Stand-Up India for larger projects.',
    HI: 'टर्म लोन रियायती वित्तपोषण ₹45 लाख (₹50 लाख परियोजना पर) तक सीमित है। बड़ी परियोजनाओं के लिए CGTMSE या Stand-Up India देखें।',
    GU: 'ટર્મ લોન રાહત ધિરાણ ₹45 લાખ (₹50 લાખના પ્રોજેક્ટ પર) સુધી મર્યાદિત છે. મોટા પ્રોજેક્ટ માટે CGTMSE અથવા Stand-Up India જુઓ.',
  },

  // Active scheme card
  activeScheme: {
    EN: 'Active Scheme',
    HI: 'सक्रिय योजना',
    GU: 'સક્રિય યોજના',
  },
  repaymentSummary: {
    EN: 'Repayment Summary',
    HI: 'पुनर्भुगतान सारांश',
    GU: 'ચુકવણી સારાંશ',
  },
  interestRate: {
    EN: 'Interest Rate',
    HI: 'ब्याज दर',
    GU: 'વ્યાજ દર',
  },
  gracePeriod: {
    EN: 'Moratorium Period',
    HI: 'ऋण स्थगन अवधि (मोरेटोरियम)',
    GU: 'મોરેટોરિયમ અવધિ',
  },
  moratoriumInterest: {
    EN: 'Moratorium Interest / mo',
    HI: 'स्थगन अवधि में मासिक ब्याज',
    GU: 'મોરેટોરિયમ દરમિયાન માસિક વ્યાજ',
  },
  estEmi: {
    EN: 'Post-Moratorium EMI',
    HI: 'स्थगन के बाद मासिक EMI',
    GU: 'મોરેટોરિયમ પછી માસિક EMI',
  },
  quarterlyInstallment: {
    EN: 'Quarterly Installment',
    HI: 'त्रैमासिक किस्त',
    GU: 'ત્રિમાસિક હપ્તો',
  },
  tenure: {
    EN: 'Total Tenure',
    HI: 'कुल अवधि',
    GU: 'કુલ મુદત',
  },
  allocationSplit: {
    EN: 'Project Allocation Split (100% Cost)',
    HI: 'परियोजना आवंटन विभाजन (100% लागत)',
    GU: 'પ્રોજેક્ટ ફાળવણી વિભાજન (100% ખર્ચ)',
  },
  months: {
    EN: 'Months',
    HI: 'माह',
    GU: 'મહિના',
  },
  years: {
    EN: 'yrs',
    HI: 'वर्ष',
    GU: 'વર્ષ',
  },

  // Feasibility report
  reportTitle: {
    EN: 'Hyper-Local Feasibility & Advisory Report',
    HI: 'स्थानीय व्यवहार्यता एवं परामर्श रिपोर्ट',
    GU: 'સ્થાનિક વ્યવહારિકતા અને સલાહ અહેવાલ',
  },
  aiLive: { EN: 'AI LIVE', HI: 'AI लाइव', GU: 'AI લાઇવ' },
  baseTemplate: { EN: 'BASE TEMPLATE', HI: 'बेस टेम्पलेट', GU: 'બેઝ ટેમ્પલેટ' },
  listen: { EN: 'Listen', HI: 'सुनें', GU: 'સાંભળો' },
  stop: { EN: 'Stop', HI: 'रोकें', GU: 'રોકો' },
  loadingReport: {
    EN: 'Generating Hyper-Local Feasibility & Financial Plan...',
    HI: 'स्थानीय व्यवहार्यता व वित्तीय योजना तैयार की जा रही है...',
    GU: 'સ્થાનિક વ્યવહારિકતા અને નાણાકીય યોજના તૈયાર થઈ રહી છે...',
  },
  loadingSub: {
    EN: 'Retrieving government DPR chunks (RAG), checking APMC prices & nearby competitors',
    HI: 'सरकारी DPR दस्तावेज़ (RAG), मंडी भाव और स्थानीय प्रतिस्पर्धा जांची जा रही है',
    GU: 'સરકારી DPR દસ્તાવેજો (RAG), મંડી ભાવ અને સ્થાનિક હરીફો તપાસાય છે',
  },
  estCustomers: {
    EN: 'Est. Local Customers',
    HI: 'अनुमानित स्थानीय ग्राहक',
    GU: 'અંદાજિત સ્થાનિક ગ્રાહકો',
  },
  distChannels: {
    EN: 'Primary Distribution Channels',
    HI: 'प्रमुख वितरण चैनल',
    GU: 'મુખ્ય વિતરણ ચેનલો',
  },
  opportunities: {
    EN: 'Opportunity Analysis',
    HI: 'अवसर विश्लेषण',
    GU: 'તક વિશ્લેષણ',
  },
  swotTitle: {
    EN: 'SWOT Analysis (Tailored to Budget)',
    HI: 'SWOT विश्लेषण (बजट अनुसार)',
    GU: 'SWOT વિશ્લેષણ (બજેટ મુજબ)',
  },
  strengths: { EN: 'Strengths', HI: 'ताकत (S)', GU: 'શક્તિ (S)' },
  weaknesses: { EN: 'Weaknesses', HI: 'कमजोरी (W)', GU: 'નબળાઈ (W)' },
  oppsShort: { EN: 'Opportunities', HI: 'अवसर (O)', GU: 'તક (O)' },
  threats: { EN: 'Threats', HI: 'खतरे (T)', GU: 'જોખમ (T)' },
  localRisks: {
    EN: 'Localized Threats & Risks',
    HI: 'स्थानीय जोखिम एवं चुनौतियाँ',
    GU: 'સ્થાનિક જોખમો અને પડકારો',
  },
  competitorDensity: {
    EN: 'Competitor Density',
    HI: 'प्रतिस्पर्धी घनत्व',
    GU: 'હરીફ ઘનતા',
  },
  pricingBenchmark: {
    EN: 'Suggested Pricing & Market Value',
    HI: 'सुझावित मूल्य निर्धारण व बाज़ार मूल्य',
    GU: 'સૂચવેલ ભાવ અને બજાર મૂલ્ય',
  },
  localAvg: {
    EN: 'Local Avg',
    HI: 'स्थानीय औसत',
    GU: 'સ્થાનિક સરેરાશ',
  },
  ragSources: {
    EN: 'Verified Sources & DPR Citations',
    HI: 'सत्यापित स्रोत एवं DPR संदर्भ',
    GU: 'ચકાસાયેલ સ્ત્રોતો અને DPR સંદર્ભો',
  },
  alternativesTitle: {
    EN: 'Alternative High-Potential Businesses for Your Location & Budget',
    HI: 'आपके स्थान और बजट के लिए वैकल्पिक उपयुक्त व्यवसाय',
    GU: 'તમારા સ્થળ અને બજેટ માટે વૈકલ્પિક વ્યવસાયો',
  },
  switchTo: {
    EN: 'Explore',
    HI: 'चुनें',
    GU: 'પસંદ કરો',
  },

  // Footer
  downloadDpr: {
    EN: 'Download Official DPR',
    HI: 'आधिकारिक DPR डाउनलोड',
    GU: 'સત્તાવાર DPR ડાઉનલોડ',
  },
  proceedLoan: {
    EN: 'Proceed to Loan Application',
    HI: 'ऋण आवेदन पर आगे बढ़ें',
    GU: 'લોન અરજી માટે આગળ વધો',
  },

  // Modals
  applyFor: {
    EN: 'Apply for',
    HI: 'आवेदन करें:',
    GU: 'અરજી કરો:',
  },
  fullName: {
    EN: 'Applicant Full Name',
    HI: 'आवेदक का पूरा नाम',
    GU: 'અરજદારનું પૂરું નામ',
  },
  mobileLabel: {
    EN: 'Aadhaar-Linked Mobile Number',
    HI: 'आधार से लिंक मोबाइल नंबर',
    GU: 'આધાર-લિંક મોબાઇલ નંબર',
  },
  cancel: { EN: 'Cancel', HI: 'रद्द करें', GU: 'રદ કરો' },
  confirmApply: { EN: 'Confirm & Apply', HI: 'पुष्टि करें व आवेदन दें', GU: 'પુષ્ટિ કરો અને અરજી કરો' },
  submitting: { EN: 'Submitting...', HI: 'जमा हो रहा है...', GU: 'સબમિટ થાય છે...' },

  // Chat
  askAiTitle: {
    EN: 'AI Business Advisor Chat',
    HI: 'AI व्यवसाय सलाहकार चैट',
    GU: 'AI વ્યવસાય સલાહકાર ચેટ',
  },
  askAiPlaceholder: {
    EN: 'Ask anything about your plan, subsidy, risks, pricing...',
    HI: 'अपनी योजना, सब्सिडी, जोखिम या मूल्य के बारे में पूछें...',
    GU: 'તમારી યોજના, સબસિડી, જોખમ અથવા ભાવ વિશે પૂછો...',
  },
  send: { EN: 'Send', HI: 'भेजें', GU: 'મોકલો' },

  // Tracker
  trackerTitle: {
    EN: 'Track Application Status & Saved Plans',
    HI: 'आवेदन स्थिति एवं सहेजी गई योजनाएं',
    GU: 'અરજી સ્થિતિ અને સાચવેલી યોજનાઓ',
  },
  checkStatus: {
    EN: 'Check Status',
    HI: 'स्थिति जांचें',
    GU: 'સ્થિતિ તપાસો',
  },
  close: { EN: 'Close', HI: 'बंद करें', GU: 'બંધ કરો' },
};

export function tr(key: string, lang: AppLanguage): string {
  return UI_TEXT[key]?.[lang] || UI_TEXT[key]?.EN || key;
}

export function buildSpeechText(params: {
  lang: AppLanguage;
  businessCategory: string;
  location: string;
  customers: string;
  opportunities: string[];
  swot: { s: string; w: string; o: string; t: string };
  risks: string[];
  benchmarkPrice: string;
  benchmarkUnit: string;
  loanAmount: string;
  emiAmount: string;
  activeScheme: string;
}): string {
  const { lang, businessCategory, location, customers, opportunities, swot, risks, benchmarkPrice, benchmarkUnit, loanAmount, emiAmount, activeScheme } = params;

  if (lang === 'HI') {
    return [
      `${location} में ${businessCategory} के लिए व्यवहार्यता रिपोर्ट।`,
      `अनुमानित स्थानीय ग्राहक: ${customers}।`,
      `मुख्य अवसर: ${opportunities.slice(0, 2).join('. ')}।`,
      `SWOT विश्लेषण: ताकत ${swot.s}, कमजोरी ${swot.w}, अवसर ${swot.o}, खतरा ${swot.t}।`,
      `प्रमुख जोखिम: ${risks.slice(0, 2).join('. ')}।`,
      `सुझावित मूल्य: ${benchmarkPrice} ${benchmarkUnit}।`,
      `पात्र योजना ${activeScheme}। अधिकतम ऋण पात्रता ${loanAmount} रुपये।`,
      `अनुमानित मासिक किस्त लगभग ${emiAmount} रुपये है।`,
    ].join(' ');
  }

  if (lang === 'GU') {
    return [
      `${location} માં ${businessCategory} માટે વ્યવહારિકતા અહેવાલ.`,
      `અંદાજિત સ્થાનિક ગ્રાહકો: ${customers}.`,
      `મુખ્ય તકો: ${opportunities.slice(0, 2).join('. ')}.`,
      `SWOT વિશ્લેષણ: શક્તિ ${swot.s}, નબળાઈ ${swot.w}, તક ${swot.o}, જોખમ ${swot.t}.`,
      `મુખ્ય જોખમો: ${risks.slice(0, 2).join('. ')}.`,
      `સૂચવેલ ભાવ: ${benchmarkPrice} ${benchmarkUnit}.`,
      `પાત્ર યોજના ${activeScheme}. મહત્તમ લોન પાત્રતા ${loanAmount} રૂપિયા.`,
      `અંદાજિત માસિક હપ્તો આશરે ${emiAmount} રૂપિયા છે.`,
    ].join(' ');
  }

  return [
    `Feasibility Report for ${businessCategory} in ${location}.`,
    `Estimated local customers: ${customers}.`,
    `Top opportunities: ${opportunities.slice(0, 2).join('. ')}.`,
    `SWOT summary: Strength is ${swot.s}. Weakness is ${swot.w}. Opportunity is ${swot.o}. Threat is ${swot.t}.`,
    `Key risks: ${risks.slice(0, 2).join('. ')}.`,
    `Suggested pricing: ${benchmarkPrice} ${benchmarkUnit}.`,
    `Eligible scheme is ${activeScheme}. Loan eligibility is ${loanAmount} rupees.`,
    `Post-moratorium monthly EMI is approximately ${emiAmount} rupees.`,
  ].join(' ');
}
