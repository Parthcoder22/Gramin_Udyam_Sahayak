// =============================================================================
// Gramin Udyam Sahayak – Multilingual Dictionary (EN / HI / GU)
// =============================================================================

export type AppLanguage = 'EN' | 'HI' | 'GU';

export const UI_TEXT: Record<string, Record<AppLanguage, string>> = {
  // Header
  appSubtitle: {
    EN: 'Government Concessional Credit & Advisory Portal',
    HI: 'सरकारी रियायती ऋण एवं व्यवसाय परामर्श पोर्टल',
    GU: 'સરકારી રાહત ધિરાણ અને વ્યવસાય માર્ગદર્શન પોર્ટલ',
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
    HI: 'लक्ष्य परियोजना लागत के अनुसार',
    GU: 'લક્ષ્ય પ્રોજેક્ટ ખર્ચ મુજબ',
  },
  locationLabel: {
    EN: 'Location (Village / Block / District)',
    HI: 'स्थान (गाँव / ब्लॉक / जिला)',
    GU: 'સ્થળ (ગામ / તાલુકો / જિલ્લો)',
  },
  locationPlaceholder: {
    EN: 'Enter Village / Block / District',
    HI: 'गाँव / ब्लॉक / जिला दर्ज करें',
    GU: 'ગામ / તાલુકો / જિલ્લો દાખલ કરો',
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
    HI: 'उपलब्ध मार्जिन राशि (10%)',
    GU: 'ઉપલબ્ધ માર્જિન રકમ (10%)',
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
    HI: 'अन्य / अपना व्यवसाय लिखें...',
    GU: 'અન્ય / તમારો વ્યવસાય લખો...',
  },
  customCategoryPlaceholder: {
    EN: 'e.g., Poultry Farm, Beauty Parlor, Bike Repair',
    HI: 'जैसे: मुर्गी पालन, ब्यूटी पार्लर, बाइक रिपेयर',
    GU: 'દા.ત., મરઘાં પાલન, બ્યુટી પાર્લર, બાઈક રિપેર',
  },
  generateBtn: {
    EN: 'Generate Feasibility & Financial Plan',
    HI: 'व्यवहार्यता और वित्तीय योजना बनाएँ',
    GU: 'વ્યવહારિકતા અને નાણાકીય યોજના બનાવો',
  },
  generatingBtn: {
    EN: 'Generating Plan...',
    HI: 'योजना तैयार हो रही है...',
    GU: 'યોજના તૈયાર થઈ રહી છે...',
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
    HI: 'कुल संभावित परियोजना लागत',
    GU: 'કુલ સંભવિત પ્રોજેક્ટ ખર્ચ',
  },
  shortfallTitle: {
    EN: 'Additional Equity Needed Due to Loan Cap',
    HI: 'ऋण सीमा के कारण अतिरिक्त मार्जिन राशि आवश्यक',
    GU: 'લોન મર્યાદાને કારણે વધારાની માર્જિન રકમ જરૂરી',
  },
  exceededTitle: {
    EN: 'Project Exceeds SCA Concessional Limits (₹50 Lakh)',
    HI: 'परियोजना SCA रियायती ऋण सीमा (₹50 लाख) से अधिक है',
    GU: 'પ્રોજેક્ટ SCA રાહત ધિરાણ મર્યાદા (₹50 લાખ) કરતાં વધુ છે',
  },
  exceededDesc: {
    EN: 'Term Loan concessional financing is capped at ₹45 Lakh (on a ₹50 Lakh project). Consider CGTMSE, PMEGP, or Stand-Up India for larger projects.',
    HI: 'टर्म लोन का रियायती वित्तपोषण ₹45 लाख (₹50 लाख की परियोजना पर) तक सीमित है। बड़ी परियोजनाओं के लिए CGTMSE, PMEGP या Stand-Up India योजनाओं पर विचार करें।',
    GU: 'ટર્મ લોનનું રાહત ધિરાણ ₹45 લાખ (₹50 લાખના પ્રોજેક્ટ પર) સુધી મર્યાદિત છે. મોટા પ્રોજેક્ટ માટે CGTMSE, PMEGP અથવા Stand-Up India યોજનાઓ પર વિચાર કરો.',
  },

  // Active scheme card
  activeScheme: {
    EN: 'Active Scheme',
    HI: 'सक्रिय योजना',
    GU: 'સક્રિય યોજના',
  },
  repaymentSummary: {
    EN: 'Repayment Summary',
    HI: 'ऋण पुनर्भुगतान सारांश',
    GU: 'લોન ચુકવણી સારાંશ',
  },
  interestRate: {
    EN: 'Interest Rate',
    HI: 'ब्याज दर',
    GU: 'વ્યાજ દર',
  },
  gracePeriod: {
    EN: 'Moratorium Period',
    HI: 'ऋण स्थगन अवधि (मोरेटोरियम)',
    GU: 'લોન મુલતવી અવધિ (મોરેટોરિયમ)',
  },
  moratoriumInterest: {
    EN: 'Moratorium Interest / mo',
    HI: 'स्थगन अवधि में मासिक ब्याज',
    GU: 'મોરેટોરિયમ દરમિયાન માસિક વ્યાજ',
  },
  estEmi: {
    EN: 'Post-Moratorium EMI',
    HI: 'स्थगन के बाद मासिक किस्त (EMI)',
    GU: 'મોરેટોરિયમ પછી માસિક હપ્તો (EMI)',
  },
  quarterlyInstallment: {
    EN: 'Quarterly Installment',
    HI: 'तिमाही किस्त',
    GU: 'ત્રિમાસિક હપ્તો',
  },
  tenure: {
    EN: 'Total Tenure',
    HI: 'कुल ऋण अवधि',
    GU: 'કુલ લોન મુદત',
  },
  allocationSplit: {
    EN: 'Project Allocation Split (100% Cost)',
    HI: 'परियोजना राशि विभाजन (100% लागत)',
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
  baseTemplate: { EN: 'BASE TEMPLATE', HI: 'मानक टेम्पलेट', GU: 'મૂળભૂત ટેમ્પલેટ' },
  listen: { EN: 'Listen', HI: 'सुनें', GU: 'સાંભળો' },
  stop: { EN: 'Stop', HI: 'रोकें', GU: 'રોકો' },
  loadingReport: {
    EN: 'Generating Hyper-Local Feasibility & Financial Plan...',
    HI: 'स्थानीय व्यवहार्यता और वित्तीय योजना तैयार की जा रही है...',
    GU: 'સ્થાનિક વ્યવહારિકતા અને નાણાકીય યોજના તૈયાર થઈ રહી છે...',
  },
  loadingSub: {
    EN: 'Retrieving government DPR chunks (RAG), checking APMC prices & nearby competitors',
    HI: 'सरकारी DPR दस्तावेज़ (RAG), मंडी भाव और स्थानीय प्रतिस्पर्धा की जाँच की जा रही है',
    GU: 'સરકારી DPR દસ્તાવેજો (RAG), મંડી ભાવ અને સ્થાનિક હરીફોની તપાસ થઈ રહી છે',
  },
  estCustomers: {
    EN: 'Est. Local Customers',
    HI: 'अनुमानित स्थानीय ग्राहक',
    GU: 'અંદાજિત સ્થાનિક ગ્રાહકો',
  },
  distChannels: {
    EN: 'Primary Distribution Channels',
    HI: 'प्रमुख बिक्री व वितरण माध्यम',
    GU: 'મુખ્ય વેચાણ અને વિતરણ માધ્યમો',
  },
  opportunities: {
    EN: 'Opportunity Analysis',
    HI: 'अवसर विश्लेषण',
    GU: 'તક વિશ્લેષણ',
  },
  swotTitle: {
    EN: 'SWOT Analysis (Tailored to Budget)',
    HI: 'SWOT विश्लेषण (आपके बजट अनुसार)',
    GU: 'SWOT વિશ્લેષણ (તમારા બજેટ મુજબ)',
  },
  strengths: { EN: 'Strengths', HI: 'ताकत (S)', GU: 'શક્તિ (S)' },
  weaknesses: { EN: 'Weaknesses', HI: 'कमज़ोरी (W)', GU: 'નબળાઈ (W)' },
  oppsShort: { EN: 'Opportunities', HI: 'अवसर (O)', GU: 'તક (O)' },
  threats: { EN: 'Threats', HI: 'खतरे (T)', GU: 'જોખમ (T)' },
  localRisks: {
    EN: 'Localized Threats & Risks',
    HI: 'स्थानीय जोखिम और चुनौतियाँ',
    GU: 'સ્થાનિક જોખમો અને પડકારો',
  },
  competitorDensity: {
    EN: 'Competitor Density',
    HI: 'स्थानीय प्रतिस्पर्धा स्तर',
    GU: 'સ્થાનિક હરીફાઈનું પ્રમાણ',
  },
  pricingBenchmark: {
    EN: 'Suggested Pricing & Market Value',
    HI: 'सुझावित मूल्य और बाज़ार भाव',
    GU: 'સૂચવેલ ભાવ અને બજાર કિંમત',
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
    HI: 'आपके स्थान और बजट के लिए अन्य उपयुक्त व्यवसाय',
    GU: 'તમારા સ્થળ અને બજેટ માટે અન્ય યોગ્ય વ્યવસાયો',
  },
  switchTo: {
    EN: 'Explore',
    HI: 'चुनें',
    GU: 'પસંદ કરો',
  },

  // Footer
  downloadDpr: {
    EN: 'Download Official DPR',
    HI: 'आधिकारिक DPR डाउनलोड करें',
    GU: 'સત્તાવાર DPR ડાઉનલોડ કરો',
  },
  proceedLoan: {
    EN: 'Proceed to Loan Application',
    HI: 'ऋण आवेदन के लिए आगे बढ़ें',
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
    HI: 'आधार से जुड़ा मोबाइल नंबर',
    GU: 'આધાર સાથે જોડાયેલ મોબાઇલ નંબર',
  },
  cancel: { EN: 'Cancel', HI: 'रद्द करें', GU: 'રદ કરો' },
  confirmApply: {
    EN: 'Confirm & Apply',
    HI: 'पुष्टि करें और आवेदन भेजें',
    GU: 'પુષ્ટિ કરો અને અરજી મોકલો',
  },
  submitting: {
    EN: 'Submitting...',
    HI: 'आवेदन जमा हो रहा है...',
    GU: 'અરજી સબમિટ થઈ રહી છે...',
  },

  // Chat
  askAiTitle: {
    EN: 'AI Business Advisor Chat',
    HI: 'AI व्यवसाय सलाहकार चैट',
    GU: 'AI વ્યવસાય સલાહકાર ચેટ',
  },
  askAiPlaceholder: {
    EN: 'Ask anything about your plan, subsidy, risks, pricing...',
    HI: 'अपनी योजना, सब्सिडी, जोखिम या भाव के बारे में पूछें...',
    GU: 'તમારી યોજના, સબસિડી, જોખમ અથવા ભાવ વિશે પૂછો...',
  },
  send: { EN: 'Send', HI: 'भेजें', GU: 'મોકલો' },

  // Tracker
  trackerTitle: {
    EN: 'Track Application Status & Saved Plans',
    HI: 'आवेदन स्थिति और सहेजी गई योजनाएँ',
    GU: 'અરજીની સ્થિતિ અને સાચવેલી યોજનાઓ',
  },
  checkStatus: {
    EN: 'Check Status',
    HI: 'स्थिति जाँचें',
    GU: 'સ્થિતિ તપાસો',
  },
  close: { EN: 'Close', HI: 'बंद करें', GU: 'બંધ કરો' },
};

export function tr(key: string, lang: AppLanguage): string {
  return UI_TEXT[key]?.[lang] || UI_TEXT[key]?.EN || key;
}

function cleanSpeechSegment(value: string | undefined | null): string {
  return (value ?? '').replace(/\s+/g, ' ').replace(/[.।,;:\s]+$/g, '').trim();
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
  const {
    lang,
    businessCategory,
    location,
    customers,
    opportunities,
    swot,
    risks,
    benchmarkPrice,
    benchmarkUnit,
    loanAmount,
    emiAmount,
    activeScheme,
  } = params;

  const cleanLocation = cleanSpeechSegment(location);
  const cleanCategory = cleanSpeechSegment(businessCategory);
  const cleanCustomers = cleanSpeechSegment(customers);
  const cleanOpps = (opportunities || []).slice(0, 2).map(cleanSpeechSegment).filter(Boolean);
  const cleanRisks = (risks || []).slice(0, 2).map(cleanSpeechSegment).filter(Boolean);
  const cleanPrice = cleanSpeechSegment(`${benchmarkPrice ?? ''} ${benchmarkUnit ?? ''}`);
  const cleanScheme = cleanSpeechSegment(activeScheme);
  const cleanLoan = cleanSpeechSegment(loanAmount);
  const cleanEmi = cleanSpeechSegment(emiAmount);

  if (lang === 'HI') {
    const swotParts = [
      cleanSpeechSegment(swot?.s) ? `ताकत ${cleanSpeechSegment(swot.s)}` : '',
      cleanSpeechSegment(swot?.w) ? `कमज़ोरी ${cleanSpeechSegment(swot.w)}` : '',
      cleanSpeechSegment(swot?.o) ? `अवसर ${cleanSpeechSegment(swot.o)}` : '',
      cleanSpeechSegment(swot?.t) ? `खतरा ${cleanSpeechSegment(swot.t)}` : '',
    ].filter(Boolean);

    return [
      cleanLocation && cleanCategory ? `${cleanLocation} में ${cleanCategory} के लिए व्यवहार्यता रिपोर्ट।` : '',
      cleanCustomers ? `अनुमानित स्थानीय ग्राहक ${cleanCustomers}।` : '',
      cleanOpps.length === 1
        ? `मुख्य अवसर है ${cleanOpps[0]}।`
        : cleanOpps.length > 1
          ? `मुख्य अवसर हैं ${cleanOpps.join(', और ')}।`
          : '',
      swotParts.length > 0 ? `SWOT सारांश: ${swotParts.join('। ')}।` : '',
      cleanRisks.length === 1
        ? `प्रमुख जोखिम है ${cleanRisks[0]}।`
        : cleanRisks.length > 1
          ? `प्रमुख जोखिम हैं ${cleanRisks.join(', और ')}।`
          : '',
      cleanPrice ? `सुझावित बाज़ार मूल्य ${cleanPrice} है।` : '',
      cleanScheme ? `आपकी पात्र योजना ${cleanScheme} है।` : '',
      cleanLoan ? `अधिकतम रियायती ऋण पात्रता ${cleanLoan} रुपये है।` : '',
      cleanEmi ? `मोरेटोरियम के बाद अनुमानित मासिक किस्त लगभग ${cleanEmi} रुपये है।` : '',
    ]
      .filter(Boolean)
      .join(' ');
  }

  if (lang === 'GU') {
    const swotParts = [
      cleanSpeechSegment(swot?.s) ? `શક્તિ ${cleanSpeechSegment(swot.s)}` : '',
      cleanSpeechSegment(swot?.w) ? `નબળાઈ ${cleanSpeechSegment(swot.w)}` : '',
      cleanSpeechSegment(swot?.o) ? `તક ${cleanSpeechSegment(swot.o)}` : '',
      cleanSpeechSegment(swot?.t) ? `જોખમ ${cleanSpeechSegment(swot.t)}` : '',
    ].filter(Boolean);

    return [
      cleanLocation && cleanCategory ? `${cleanLocation} માં ${cleanCategory} માટે વ્યવહારિકતા અહેવાલ.` : '',
      cleanCustomers ? `અંદાજિત સ્થાનિક ગ્રાહકો ${cleanCustomers}.` : '',
      cleanOpps.length === 1
        ? `મુખ્ય તક છે ${cleanOpps[0]}.`
        : cleanOpps.length > 1
          ? `મુખ્ય તકો છે ${cleanOpps.join(', અને ')}.`
          : '',
      swotParts.length > 0 ? `SWOT સારાંશ: ${swotParts.join('. ')}.` : '',
      cleanRisks.length === 1
        ? `મુખ્ય જોખમ છે ${cleanRisks[0]}.`
        : cleanRisks.length > 1
          ? `મુખ્ય જોખમો છે ${cleanRisks.join(', અને ')}.`
          : '',
      cleanPrice ? `સૂચવેલ બજાર ભાવ ${cleanPrice} છે.` : '',
      cleanScheme ? `તમારી પાત્ર યોજના ${cleanScheme} છે.` : '',
      cleanLoan ? `મહત્તમ રાહત લોન પાત્રતા ${cleanLoan} રૂપિયા છે.` : '',
      cleanEmi ? `મોરેટોરિયમ પછી અંદાજિત માસિક હપ્તો આશરે ${cleanEmi} રૂપિયા છે.` : '',
    ]
      .filter(Boolean)
      .join(' ');
  }

  const swotParts = [
    cleanSpeechSegment(swot?.s) ? `Strength is ${cleanSpeechSegment(swot.s)}` : '',
    cleanSpeechSegment(swot?.w) ? `Weakness is ${cleanSpeechSegment(swot.w)}` : '',
    cleanSpeechSegment(swot?.o) ? `Opportunity is ${cleanSpeechSegment(swot.o)}` : '',
    cleanSpeechSegment(swot?.t) ? `Threat is ${cleanSpeechSegment(swot.t)}` : '',
  ].filter(Boolean);

  return [
    cleanLocation && cleanCategory ? `Feasibility report for ${cleanCategory} in ${cleanLocation}.` : '',
    cleanCustomers ? `Estimated local customers: ${cleanCustomers}.` : '',
    cleanOpps.length === 1
      ? `Top opportunity is ${cleanOpps[0]}.`
      : cleanOpps.length > 1
        ? `Top opportunities are ${cleanOpps.join(', and ')}.`
        : '',
    swotParts.length > 0 ? `SWOT summary: ${swotParts.join('. ')}.` : '',
    cleanRisks.length === 1
      ? `Key risk is ${cleanRisks[0]}.`
      : cleanRisks.length > 1
        ? `Key risks are ${cleanRisks.join(', and ')}.`
        : '',
    cleanPrice ? `Suggested pricing is ${cleanPrice}.` : '',
    cleanScheme ? `Eligible scheme is ${cleanScheme}.` : '',
    cleanLoan ? `Maximum concessional loan eligibility is ${cleanLoan} rupees.` : '',
    cleanEmi ? `Post-moratorium monthly EMI is approximately ${cleanEmi} rupees.` : '',
  ]
    .filter(Boolean)
    .join(' ');
}
