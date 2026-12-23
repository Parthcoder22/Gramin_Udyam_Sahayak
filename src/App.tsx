import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  MapPin,
  HelpCircle,
  Globe,
  CheckCircle2,
  Users,
  Lightbulb,
  AlertTriangle,
  BarChart3,
  ArrowRight,
  Sparkles,
  ChevronDown,
  X,
  FileCheck2,
  PhoneCall,
  Info,
  Mic,
  MicOff,
  Loader2,
  Volume2,
  VolumeX,
  FileText,
  Search,
  Database,
  ClipboardList,
  Compass,
  ArrowLeftRight,
} from 'lucide-react';
import RepaymentSchedule from './RepaymentSchedule';
import ViabilityDashboard from './ViabilityDashboard';
import DPRExport from './DPRExport';
import AdvisorChat from './components/AdvisorChat';
import {
  BUSINESS_CATEGORIES,
  calculateFinancialPlan,
  calculateRequiredMargin,
  calculateViabilityMetrics,
  getSectorBenchmark,
} from './utils/financialEngine';
import { AppLanguage, buildSpeechText, tr } from './i18n';

interface BaseTemplateAdvisory {
  customers: string;
  customerRadius: string;
  distributionChannels: string[];
  opportunities: string[];
  swot: {
    strengths: string[];
    weaknesses: string[];
    opportunities: string[];
    threats: string[];
  };
  risks: { title: string; description: string; severity: 'HIGH' | 'MEDIUM' | 'LOW'; severe?: boolean }[];
  competitorDensity: 'Low' | 'Medium' | 'High';
  competitorSummary: string;
  densityPercentage: number;
  benchmarkPrice: string;
  benchmarkUnit: string;
  localAvg: string;
  alternatives: { category: string; reason: string }[];
}

const TEMPLATE_DATA: Record<string, BaseTemplateAdvisory> = {
  'Dairy & Livestock': {
    customers: '1,250+',
    customerRadius: '6 km radius',
    distributionChannels: ['Local Milk Cooperatives', 'Direct Household Delivery', 'Block Sweet Shops'],
    opportunities: [
      'High daily demand for fresh, chilled milk and curd.',
      'Eligible for PMFME 35% subsidy on bulk milk coolers.',
      'Value-added paneer, buttermilk & ghee lift margins.',
    ],
    swot: {
      strengths: ['Local fodder & livestock skills', 'Daily recurring cash flow'],
      weaknesses: ['Power cuts affecting chilling', 'Summer veterinary costs'],
      opportunities: ['Dairy cooperative contracts', 'Cattle insurance subsidies'],
      threats: ['Summer yield drop', 'Fodder price inflation'],
    },
    risks: [
      { title: 'Water & Heat Stress', description: 'Summer water scarcity lowers yield.', severity: 'HIGH', severe: true },
      { title: 'Cold Chain Failure', description: 'Power cuts risk milk spoilage.', severity: 'MEDIUM' },
    ],
    competitorDensity: 'Low',
    competitorSummary: 'Mostly unorganized milk vendors within 6 km; chilled hygiene wins loyalty.',
    densityPercentage: 25,
    benchmarkPrice: '₹55–62',
    benchmarkUnit: '₹ / Liter',
    localAvg: '₹50 / Liter',
    alternatives: [
      { category: 'Agro-Processing', reason: 'Lower spoilage risk with local grain supply.' },
      { category: 'Bakery & Food Processing', reason: 'Higher unit margin with daily demand.' },
    ],
  },
  'Handloom & Textiles': {
    customers: '900+',
    customerRadius: '8 km radius',
    distributionChannels: ['State Cooperative Emporiums', 'Weekly Village Haats', 'Regional Exhibitions'],
    opportunities: [
      'Rising demand for authentic cotton, Khadi & handloom.',
      'NHDP yarn subsidy & concessional interest access.',
      'Direct sales via SHGs & GeM cut middlemen.',
    ],
    swot: {
      strengths: ['Traditional artisan skills', 'Low machinery depreciation'],
      weaknesses: ['Limited dyeing infrastructure', 'Inventory working capital'],
      opportunities: ['Festive urban exhibitions', 'Bulk uniform/event orders'],
      threats: ['Cheap synthetic fabrics', 'Cotton yarn price volatility'],
    },
    risks: [
      { title: 'Yarn Price Volatility', description: 'Sudden spikes squeeze margins.', severity: 'HIGH', severe: true },
      { title: 'Single-Buyer Risk', description: 'Middlemen weaken pricing power.', severity: 'MEDIUM' },
    ],
    competitorDensity: 'Low',
    competitorSummary: 'Fragmented artisan cluster with limited direct branding.',
    densityPercentage: 28,
    benchmarkPrice: '₹850–1,250',
    benchmarkUnit: '₹ / Piece',
    localAvg: '₹760 / Piece',
    alternatives: [
      { category: 'Tailoring & Garments', reason: 'Faster cash turnaround from local stitching.' },
      { category: 'Handicrafts', reason: 'Strong ODOP district support.' },
    ],
  },
  'Grocery & Retail': {
    customers: '2,100+',
    customerRadius: '5 km radius',
    distributionChannels: ['Walk-in Village Shop', 'WhatsApp Home Delivery', 'Hamlet Bulk Orders'],
    opportunities: [
      'High daily FMCG & grain consumption across hamlets.',
      'UPI QR & digital ledger reduce credit default risk.',
      'APMC wholesale sourcing lifts gross margin 4–6%.',
    ],
    swot: {
      strengths: ['High inventory turnover', 'Strong community footfall'],
      weaknesses: ['Khata credit lock-in', 'Thin FMCG margins'],
      opportunities: ['DigiPay / mini-banking kiosk', 'Packaged regional staples'],
      threats: ['Wholesale price spikes', 'Highway mart competition'],
    },
    risks: [
      { title: 'Credit Default Risk', description: 'Lean-season unpaid khata dues.', severity: 'HIGH', severe: true },
      { title: 'Perishable Shrinkage', description: 'Moisture & pest grain loss.', severity: 'MEDIUM' },
    ],
    competitorDensity: 'Medium',
    competitorSummary: 'Multiple kirana shops exist; fair pricing & UPI convenience stand out.',
    densityPercentage: 55,
    benchmarkPrice: '12–18%',
    benchmarkUnit: 'Gross Margin %',
    localAvg: '10% Margin',
    alternatives: [
      { category: 'Agro-Processing', reason: 'Higher margins from own-milled flour & spices.' },
      { category: 'Bakery & Food Processing', reason: 'Lower direct local saturation.' },
    ],
  },
  'Agro-Processing': {
    customers: '1,600+',
    customerRadius: '10 km radius',
    distributionChannels: ['APMC Traders', 'Custom Farmgate Milling', 'FPO Supply Chains'],
    opportunities: [
      'Farmgate crop proximity slashes raw material freight.',
      'Up to 35% PMFME credit-linked capital subsidy.',
      'Branded pure spices & cold-pressed oils earn premiums.',
    ],
    swot: {
      strengths: ['Local grain & oilseed supply', 'Year-round staple demand'],
      weaknesses: ['3-phase power dependency', 'Storage warehouse gaps'],
      opportunities: ['District-town retail packs', 'Cattle-feed byproduct sales'],
      threats: ['Monsoon crop irregularity', 'Peak-season mill downtime'],
    },
    risks: [
      { title: 'Seasonal Supply Glut', description: 'Post-harvest price swings.', severity: 'HIGH', severe: true },
      { title: 'Machinery Maintenance', description: 'Spare parts require town trips.', severity: 'MEDIUM' },
    ],
    competitorDensity: 'Low',
    competitorSummary: 'Few hygienic packaged processing mills within a 10 km block radius.',
    densityPercentage: 22,
    benchmarkPrice: '₹110–140',
    benchmarkUnit: '₹ / Kg Processed',
    localAvg: '₹98 / Kg',
    alternatives: [
      { category: 'Bakery & Food Processing', reason: 'Daily turnover using similar grain inputs.' },
      { category: 'Dairy & Livestock', reason: 'Utilizes milling byproducts as cattle feed.' },
    ],
  },
  Handicrafts: {
    customers: '700+',
    customerRadius: '10 km radius',
    distributionChannels: ['ODOP District Outlets', 'State Craft Melas', 'Festive Corporate Gifting'],
    opportunities: [
      'ODOP marketing & artisan identity card support.',
      'Growing eco-friendly terracotta & bamboo demand.',
      'Online aggregators unlock non-local buyers.',
    ],
    swot: {
      strengths: ['Authentic regional heritage', 'Eco-friendly positioning'],
      weaknesses: ['Seasonal festive demand', 'Shipping box fragility'],
      opportunities: ['Exhibition stall allotments', 'Bulk institutional orders'],
      threats: ['Cheap plastic substitutes', 'Monsoon clay/fiber delays'],
    },
    risks: [
      { title: 'Monsoon Material Delay', description: 'Rains slow drying & supply.', severity: 'HIGH', severe: true },
      { title: 'Middleman Commissions', description: '30–40% margin loss to brokers.', severity: 'MEDIUM' },
    ],
    competitorDensity: 'Low',
    competitorSummary: 'Unique craft cluster with low direct local competition.',
    densityPercentage: 18,
    benchmarkPrice: '₹350–550',
    benchmarkUnit: '₹ / Article',
    localAvg: '₹310 / Article',
    alternatives: [
      { category: 'Soap & Home Care', reason: 'Predictable monthly village repeat sales.' },
      { category: 'Tailoring & Garments', reason: 'Non-seasonal local service income.' },
    ],
  },
};

interface SavedPlan {
  id: string;
  date: string;
  location: string;
  category: string;
  margin: number;
  projectSize: number;
  scheme: string;
  applicationId?: string;
}

const STORAGE_KEY_PLANS = 'gus_saved_plans_v1';

// Backend API base URL (VITE_API_URL in production or /api via Vite proxy locally)
const rawBase = import.meta.env.VITE_API_URL ? String(import.meta.env.VITE_API_URL).trim().replace(/\/$/, '') : '';
const API_BASE = rawBase ? `${rawBase}/api` : '/api';

const formatINR = (val: number) => new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(val);

export default function App() {
  // Core Inputs
  const [calcMode, setCalcMode] = useState<'margin' | 'project'>('margin');
  const [location, setLocation] = useState<string>('Rampur, Block 3');
  const [pincode, setPincode] = useState<string>('');
  const [pinLoading, setPinLoading] = useState<boolean>(false);
  const [marginMoney, setMarginMoney] = useState<number | string>(14000);
  const [targetProject, setTargetProject] = useState<number | string>(140000);
  const [selectedCategory, setSelectedCategory] = useState<string>('Dairy & Livestock');
  const [customCategory, setCustomCategory] = useState<string>('');

  const businessCategory = useMemo(() => {
    if (selectedCategory === '__CUSTOM__') {
      return customCategory.trim() || 'Rural Micro-Enterprise';
    }
    return selectedCategory;
  }, [selectedCategory, customCategory]);

  // UI & Modal States
  const [language, setLanguage] = useState<AppLanguage>('EN');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [showLoanModal, setShowLoanModal] = useState<boolean>(false);
  const [showHelpModal, setShowHelpModal] = useState<boolean>(false);
  const [showTrackerModal, setShowTrackerModal] = useState<boolean>(false);
  const [toast, setToast] = useState<string | null>(null);

  // Loan Application States
  const [applicantName, setApplicantName] = useState<string>('');
  const [contactNumber, setContactNumber] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Tracker States
  const [trackAppId, setTrackAppId] = useState<string>('');
  const [trackMobile, setTrackMobile] = useState<string>('');
  const [trackResult, setTrackResult] = useState<any | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [isTracking, setIsTracking] = useState<boolean>(false);
  const [savedPlans, setSavedPlans] = useState<SavedPlan[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_PLANS) || '[]');
    } catch {
      return [];
    }
  });

  // Advisory API States (ONLY holds feasibility text, RAG metadata & live intel — NEVER overrides live math!)
  const [advisoryData, setAdvisoryData] = useState<any | null>(null);
  const [ragMeta, setRagMeta] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Voice Recording States
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isTranscribing, setIsTranscribing] = useState<boolean>(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const showToast = (msg: string, ms = 4000) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), ms);
  };

  // Listen for Service Worker offline sync completions
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    const handler = (event: MessageEvent) => {
      if (event.data?.type === 'OFFLINE_APP_SYNCED') {
        showToast(`✅ Offline application (${event.data.localId}) synced to server!`);
      }
    };
    navigator.serviceWorker.addEventListener('message', handler);
    return () => navigator.serviceWorker.removeEventListener('message', handler);
  }, []);

  // Live Financial Math (always synced with current inputs!)
  const effectiveMarginInput = useMemo(() => {
    if (calcMode === 'project') {
      const targetNum = Math.max(0, Number(targetProject) || 0);
      return calculateRequiredMargin(targetNum);
    }
    if (marginMoney === '' || isNaN(Number(marginMoney))) return 0;
    return Math.max(0, Number(marginMoney));
  }, [calcMode, marginMoney, targetProject]);

  const financial = useMemo(
    () => calculateFinancialPlan(effectiveMarginInput, businessCategory),
    [effectiveMarginInput, businessCategory]
  );

  // Adjust display project cost when user uses Reverse Calculator mode directly
  const displayProjectSize = calcMode === 'project'
    ? Math.max(0, Math.round(Number(targetProject) || 0))
    : financial.totalProjectSize;

  const liveViability = useMemo(
    () =>
      calculateViabilityMetrics(
        displayProjectSize,
        businessCategory,
        financial.estimatedEMI,
        financial.totalInterestPayable
      ),
    [displayProjectSize, businessCategory, financial.estimatedEMI, financial.totalInterestPayable]
  );

  // Build normalized feasibility report view from AI response OR sector template
  const activeReport = useMemo<BaseTemplateAdvisory>(() => {
    if (advisoryData?.feasibilityReport) {
      const fr = advisoryData.feasibilityReport;
      const density = String(fr.competitorMapping?.densityIndex || 'LOW').toUpperCase();
      return {
        customers: `${Number(fr.marketReach?.estimatedCustomers || 1250).toLocaleString('en-IN')}+`,
        customerRadius: `${fr.marketReach?.catchmentRadiusKm || 5} km radius`,
        distributionChannels: fr.marketReach?.distributionChannels || ['Local Direct Sales'],
        opportunities: fr.opportunityAnalysis || ['High local demand'],
        swot: {
          strengths: fr.swotAnalysis?.strengths || ['Local Raw Material'],
          weaknesses: fr.swotAnalysis?.weaknesses || ['Working Capital Limits'],
          opportunities: fr.swotAnalysis?.opportunities || ['Growing Local Demand'],
          threats: fr.swotAnalysis?.threats || ['Seasonal Fluctuations'],
        },
        risks: (fr.localRisks || []).map((r: any) => ({
          title: r.title || 'Risk',
          description: r.description || '',
          severity: ['HIGH', 'MEDIUM', 'LOW'].includes(String(r.severity).toUpperCase())
            ? String(r.severity).toUpperCase()
            : 'MEDIUM',
          severe: String(r.severity).toUpperCase() === 'HIGH',
        })),
        competitorDensity: density === 'HIGH' ? 'High' : density === 'MEDIUM' ? 'Medium' : 'Low',
        competitorSummary: fr.competitorMapping?.summary || '',
        densityPercentage: density === 'HIGH' ? 78 : density === 'MEDIUM' ? 48 : 25,
        benchmarkPrice: fr.pricingStrategy?.benchmarkPrice || getSectorBenchmark(businessCategory).benchmarkPrice,
        benchmarkUnit: fr.pricingStrategy?.suggestedPriceUnit || getSectorBenchmark(businessCategory).suggestedPriceUnit,
        localAvg: fr.pricingStrategy?.localAvg || getSectorBenchmark(businessCategory).localAvg,
        alternatives: advisoryData.alternatives || [],
      };
    }

    const base = TEMPLATE_DATA[businessCategory];
    if (base) return base;
    const sb = getSectorBenchmark(businessCategory);
    return {
      ...TEMPLATE_DATA['Agro-Processing'],
      benchmarkPrice: sb.benchmarkPrice,
      benchmarkUnit: sb.suggestedPriceUnit,
      localAvg: sb.localAvg,
    };
  }, [advisoryData, businessCategory]);

  // Helper: persist saved plan
  const savePlanLocally = (plan: SavedPlan) => {
    setSavedPlans((prev) => {
      const next = [plan, ...prev.filter((p) => p.id !== plan.id)].slice(0, 8);
      try {
        localStorage.setItem(STORAGE_KEY_PLANS, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  // PIN code lookup via GET /api/location-lookup
  const handlePincodeLookup = async () => {
    const pin = pincode.trim();
    if (!/^\d{6}$/.test(pin)) {
      showToast('⚠️ Enter a valid 6-digit Indian PIN code.');
      return;
    }
    setPinLoading(true);
    try {
      const res = await fetch(`${API_BASE}/location-lookup?pincode=${pin}`);
      const json = await res.json();
      if (json.success && json.data && json.data.district !== 'Unknown') {
        const d = json.data;
        const formatted = `${d.postOffice}, ${d.block}, ${d.district}, ${d.state} (${d.pincode})`;
        setLocation(formatted);
        showToast(`📍 Found: ${d.district}, ${d.state} (${d.source})`);
      } else {
        showToast('⚠️ PIN code not found. You can enter Village/District manually.');
      }
    } catch {
      showToast('⚠️ Could not reach PIN lookup service.');
    } finally {
      setPinLoading(false);
    }
  };

  // Generate AI Feasibility Plan
  const handleGeneratePlan = async (e?: React.FormEvent, overrideCategory?: string) => {
    if (e) e.preventDefault();
    const catToUse = overrideCategory || businessCategory;

    if (!location.trim()) {
      showToast('⚠️ Please enter a valid location.');
      return;
    }
    if (effectiveMarginInput <= 0) {
      showToast('⚠️ Please enter a valid margin amount (> 0).');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE}/generate-advisory`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: location.trim(),
          marginMoney: effectiveMarginInput,
          businessCategory: catToUse,
          language,
        }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        setAdvisoryData(json.data);
        setRagMeta(json.ragMetadata || null);
        savePlanLocally({
          id: `PLAN-${Date.now().toString(36).toUpperCase()}`,
          date: new Date().toLocaleDateString('en-IN'),
          location: location.trim(),
          category: catToUse,
          margin: effectiveMarginInput,
          projectSize: displayProjectSize,
          scheme: financial.activeScheme,
        });
        showToast(
          json.ragMetadata?.contextRetrieved
            ? `✨ AI Report ready (${json.ragMetadata.chunksUsed} DPR chunks cited!)`
            : '✨ Hyper-local feasibility & financial plan generated!'
        );
      } else {
        showToast(`⚠️ ${json.error || 'Could not generate report. Showing base template.'}`);
      }
    } catch {
      showToast('⚠️ Network error. Showing live calculator & offline template.');
    } finally {
      setIsLoading(false);
    }
  };

  // Voice auto-fill handlers
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : undefined;
      const mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data?.size > 0) audioChunksRef.current.push(ev.data);
      };

      mediaRecorder.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: mediaRecorder.mimeType || 'audio/webm' });
        stream.getTracks().forEach((t) => t.stop());
        if (blob.size === 0) {
          showToast('⚠️ No audio captured. Please try speaking again.');
          return;
        }
        setIsTranscribing(true);
        showToast('🎙️ Transcribing & extracting parameters...');
        try {
          const fd = new FormData();
          fd.append('audio', blob, 'voice-input.webm');
          fd.append('language', language);
          const res = await fetch(`${API_BASE}/transcribe-voice`, { method: 'POST', body: fd });
          const json = await res.json();
          if (json.success && json.data) {
            if (json.data.location) setLocation(json.data.location);
            if (json.data.marginMoney) {
              setCalcMode('margin');
              setMarginMoney(Number(json.data.marginMoney));
            }
            if (json.data.businessCategory) {
              if ((BUSINESS_CATEGORIES as readonly string[]).includes(json.data.businessCategory)) {
                setSelectedCategory(json.data.businessCategory);
              } else {
                setSelectedCategory('__CUSTOM__');
                setCustomCategory(json.data.businessCategory);
              }
            }
            showToast(`✨ Auto-filled: "${(json.transcript || '').slice(0, 40)}..."`);
          } else {
            showToast(`⚠️ ${json.error || 'Could not understand audio.'}`);
          }
        } catch {
          showToast('⚠️ Voice server communication error.');
        } finally {
          setIsTranscribing(false);
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      showToast('🔴 Listening... Click mic again when finished.', 8000);
    } catch {
      showToast('⚠️ Microphone permission denied.');
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    } else {
      startRecording();
    }
  };

  // Multilingual Text-to-Speech
  const toggleSpeech = () => {
    if (isSpeaking) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const text = buildSpeechText({
      lang: language,
      businessCategory,
      location,
      customers: activeReport.customers,
      opportunities: activeReport.opportunities,
      swot: {
        s: activeReport.swot.strengths[0] || '',
        w: activeReport.swot.weaknesses[0] || '',
        o: activeReport.swot.opportunities[0] || '',
        t: activeReport.swot.threats[0] || '',
      },
      risks: activeReport.risks.map((r) => r.title),
      benchmarkPrice: activeReport.benchmarkPrice,
      benchmarkUnit: activeReport.benchmarkUnit,
      loanAmount: formatINR(financial.maxLoanEligibility),
      emiAmount: formatINR(financial.estimatedEMI),
      activeScheme: financial.activeScheme,
    });
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'HI' ? 'hi-IN' : language === 'GU' ? 'gu-IN' : 'en-IN';
    utterance.rate = 0.92;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    speechSynthesis.speak(utterance);
  };

  // Loan Application Submission
  const handleLoanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (financial.schemeExceeded) {
      showToast('⚠️ Projects above ₹50 Lakh exceed SCA concessional loan limits.');
      return;
    }
    setIsSubmitting(true);
    try {
      const payload = {
        applicant_name: applicantName.trim(),
        mobile_number: contactNumber.trim(),
        location: location.trim(),
        sector: businessCategory,
        margin_money: financial.effectiveContribution,
        total_project_size: displayProjectSize,
        loan_eligibility: financial.maxLoanEligibility,
        scheme_type: financial.schemeCode === 'MICRO_FINANCE' ? 'Micro Finance' : 'Term Loan',
      };
      const res = await fetch(`${API_BASE}/submit-application`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      setShowLoanModal(false);
      if (json.success) {
        const appId = json.data?.applicationId || 'N/A';
        setTrackAppId(appId);
        setTrackMobile(contactNumber.trim());
        savePlanLocally({
          id: appId,
          date: new Date().toLocaleDateString('en-IN'),
          location: location.trim(),
          category: businessCategory,
          margin: financial.effectiveContribution,
          projectSize: displayProjectSize,
          scheme: financial.activeScheme,
          applicationId: appId,
        });
        showToast(`✅ Submitted! Application ID: ${appId} (${json.data?.source || 'Saved'})`, 7000);
      } else {
        showToast(`⚠️ ${json.errors?.join(', ') || json.error || 'Submission failed.'}`);
      }
    } catch {
      setShowLoanModal(false);
      showToast('⚠️ Network error while submitting application.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Application status lookup
  const handleCheckStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsTracking(true);
    setTrackError(null);
    setTrackResult(null);
    try {
      const res = await fetch(
        `${API_BASE}/application-status?applicationId=${encodeURIComponent(trackAppId.trim())}&mobile=${encodeURIComponent(
          trackMobile.trim()
        )}`
      );
      const json = await res.json();
      if (json.success && json.data) {
        setTrackResult(json.data);
      } else {
        setTrackError(json.error || 'Application not found.');
      }
    } catch {
      setTrackError('Network error while checking status.');
    } finally {
      setIsTracking(false);
    }
  };

  const schemeCapTag = financial.schemeCode === 'MICRO_FINANCE' ? '≤ ₹1.40 Lakh' : '₹1.40L – ₹50L';
  const liveIntel = advisoryData?.hyperLocalIntel;
  const switchToAlternative = (cat: string) => {
    if ((BUSINESS_CATEGORIES as readonly string[]).includes(cat)) {
      setSelectedCategory(cat);
    } else {
      setSelectedCategory('__CUSTOM__');
      setCustomCategory(cat);
    }
    handleGeneratePlan(undefined, cat);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F7] text-[#191C1D] antialiased">
      {/* Toast */}
      {toast && (
        <div
          id="toast-notification"
          className="no-print fixed top-[84px] right-4 md:right-8 z-50 bg-[#185E20] text-white px-4 py-3 rounded-xl shadow-xl border border-[#ACF4A4]/50 flex items-center gap-2 text-xs sm:text-sm font-medium max-w-[calc(100vw-2rem)] sm:max-w-md"
        >
          <CheckCircle2 className="w-5 h-5 text-[#ACF4A4] shrink-0" />
          <span className="leading-snug">{toast}</span>
        </div>
      )}

      {/* Header */}
      <header id="main-header" className="bg-white border-b border-[#E1E6E2] shadow-[0_2px_10px_rgba(16,24,40,0.04)] w-full sticky top-0 z-40">
        <div className="flex justify-between items-center gap-3 w-full px-4 md:px-8 min-h-[72px] py-2.5 max-w-[1280px] mx-auto">
          <div className="flex flex-col min-w-0">
            <h1 className="text-lg sm:text-2xl md:text-[28px] font-extrabold text-[#185E20] tracking-tight font-display leading-tight truncate">
              Gramin Udyam Sahayak
            </h1>
            <span className="text-[11px] md:text-xs font-semibold text-[#4C616C] tracking-wide mt-0.5 truncate">
              {tr('appSubtitle', language)}
            </span>
          </div>

          <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
            <button
              id="lang-toggle-btn"
              onClick={() => setLanguage((p) => (p === 'EN' ? 'HI' : p === 'HI' ? 'GU' : 'EN'))}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[#4C616C] hover:bg-[#F2F4F5] transition-colors text-xs font-bold border border-[#D8DDE0] cursor-pointer whitespace-nowrap"
              title="Switch language (EN → हिंदी → ગુજરાતી)"
            >
              <Globe className="w-4 h-4 text-[#185E20] shrink-0" />
              <span>{language === 'EN' ? 'EN' : language === 'HI' ? 'हिंदी' : 'ગુજરાતી'}</span>
            </button>

            <button
              id="tracker-modal-btn"
              onClick={() => setShowTrackerModal(true)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[#185E20] hover:bg-[#E8F5E9] transition-colors text-xs font-bold border border-[#A5D6A7] cursor-pointer whitespace-nowrap"
              title={tr('trackerTitle', language)}
            >
              <ClipboardList className="w-4 h-4 shrink-0" />
              <span className="hidden md:inline">{tr('trackApp', language)}</span>
            </button>

            <button
              id="help-modal-btn"
              onClick={() => setShowHelpModal(true)}
              className="p-2 rounded-full text-[#4C616C] hover:bg-[#F2F4F5] transition-colors cursor-pointer"
              aria-label="Help and Guidelines"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow w-full max-w-[1280px] mx-auto px-4 md:px-8 py-5 md:py-6 flex flex-col gap-5 pb-36 md:pb-24">
        {/* Input Panel — Clean 2-Row Responsive Layout (zero overflow or clipping) */}
        <section
          id="inputs-panel"
          className="bg-white rounded-2xl shadow-[0_2px_16px_rgba(16,24,40,0.05)] border border-[#E2E6E8] p-4 sm:p-5 md:p-6 flex flex-col gap-4"
        >
          {/* Top Bar: Calculator Mode Switch + Quick PIN Lookup */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#ECEEEF]">
            <div className="inline-flex bg-[#F2F4F5] p-1 rounded-xl border border-[#E1E3E4] max-w-full overflow-x-auto">
              <button
                type="button"
                onClick={() => setCalcMode('margin')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  calcMode === 'margin' ? 'bg-white text-[#185E20] shadow-sm' : 'text-[#4C616C] hover:text-[#191C1D]'
                }`}
              >
                {tr('calcModeMargin', language)}
              </button>
              <button
                type="button"
                onClick={() => setCalcMode('project')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 whitespace-nowrap ${
                  calcMode === 'project' ? 'bg-white text-[#185E20] shadow-sm' : 'text-[#4C616C] hover:text-[#191C1D]'
                }`}
              >
                <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
                {tr('calcModeProject', language)}
              </button>
            </div>

            {/* Quick PIN Lookup */}
            <div className="flex items-center gap-1.5 w-full sm:w-auto">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder={tr('pinPlaceholder', language)}
                className="flex-1 sm:flex-none sm:w-28 bg-[#F8FAFB] border border-[#C0C9BB] rounded-lg py-1.5 px-2.5 text-xs font-medium tabular-nums focus:border-[#185E20] focus:outline-none"
              />
              <button
                type="button"
                onClick={handlePincodeLookup}
                disabled={pinLoading}
                className="bg-[#E8F5E9] hover:bg-[#C8E6C9] text-[#185E20] border border-[#A5D6A7] rounded-lg px-3 py-1.5 text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                {pinLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
                <span>{tr('lookupBtn', language)}</span>
              </button>
            </div>
          </div>

          {/* Row 1: 3 Balanced Input Columns */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
            {/* Location */}
            <div className="flex flex-col gap-1.5 min-w-0">
              <label htmlFor="location-input" className="text-[11px] font-bold text-[#41493E] uppercase tracking-wider leading-snug">
                {tr('locationLabel', language)}
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#185E20] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="location-input"
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={tr('locationPlaceholder', language)}
                  className="w-full h-[44px] bg-white border border-[#C0C9BB] rounded-xl py-2 pl-9 pr-3 text-sm font-medium focus:border-2 focus:border-[#185E20] focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Margin OR Target Project Cost */}
            <div className="flex flex-col gap-1.5 min-w-0">
              <label htmlFor="margin-money-input" className="text-[11px] font-bold text-[#41493E] uppercase tracking-wider leading-snug">
                {calcMode === 'margin' ? tr('marginLabel', language) : tr('targetProjectLabel', language)}
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4C616C] font-bold text-sm">₹</span>
                <input
                  id="margin-money-input"
                  type="number"
                  min="0"
                  step={calcMode === 'margin' ? 1000 : 10000}
                  value={calcMode === 'margin' ? marginMoney : targetProject}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (calcMode === 'margin') setMarginMoney(val === '' ? '' : Number(val));
                    else setTargetProject(val === '' ? '' : Number(val));
                  }}
                  className="w-full h-[44px] bg-white border border-[#C0C9BB] rounded-xl py-2 pl-8 pr-3 text-sm font-semibold tabular-nums focus:border-2 focus:border-[#185E20] focus:outline-none transition-colors"
                />
              </div>
            </div>

            {/* Business Category */}
            <div className="flex flex-col gap-1.5 min-w-0">
              <label htmlFor="category-select" className="text-[11px] font-bold text-[#41493E] uppercase tracking-wider leading-snug">
                {tr('categoryLabel', language)}
              </label>
              <div className="relative">
                <select
                  id="category-select"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full h-[44px] bg-white border border-[#C0C9BB] rounded-xl py-2 px-3 pr-9 text-sm font-medium focus:border-2 focus:border-[#185E20] focus:outline-none appearance-none cursor-pointer transition-colors"
                >
                  {BUSINESS_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                  <option value="__CUSTOM__">{tr('customCategoryOption', language)}</option>
                </select>
                <ChevronDown className="w-4 h-4 text-[#4C616C] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Optional Custom Business Name Row (keeps Row 1 perfectly aligned!) */}
          {selectedCategory === '__CUSTOM__' && (
            <div className="flex flex-col gap-1.5 bg-[#F8FAFB] border border-[#DCE2DE] rounded-xl p-3">
              <label className="text-[11px] font-bold text-[#185E20] uppercase tracking-wider">
                {tr('customCategoryOption', language)}
              </label>
              <input
                type="text"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder={tr('customCategoryPlaceholder', language)}
                className="w-full h-[40px] bg-white border border-[#C0C9BB] rounded-lg px-3 text-sm focus:border-2 focus:border-[#185E20] focus:outline-none"
              />
            </div>
          )}

          {/* Row 2: Dedicated Action Bar (zero overflow at any viewport!) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-[#5B6870] flex items-center gap-1.5">
              <Mic className="w-3.5 h-3.5 text-[#185E20] shrink-0" />
              <span>
                {language === 'HI'
                  ? 'बोलकर भरने के लिए माइक दबाएं (हिंदी / ગુજરાતી / English)'
                  : language === 'GU'
                  ? 'બોલીને ભરવા માટે માઇક દબાવો (ગુજરાતી / हिंदी / English)'
                  : 'Speak your location, budget & business using the mic (EN / हिंदी / ગુજરાતી).'}
              </span>
            </p>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                id="voice-autofill-btn"
                type="button"
                onClick={toggleRecording}
                disabled={isTranscribing}
                aria-label="Voice Auto-Fill"
                title={isRecording ? 'Stop Recording' : 'Voice Auto-Fill'}
                className={`relative h-[44px] px-3.5 rounded-xl flex items-center justify-center gap-1.5 text-xs font-bold transition-all shrink-0 shadow-sm cursor-pointer ${
                  isRecording
                    ? 'bg-[#BA1A1A] text-white ring-4 ring-[#FFDAD6] animate-pulse'
                    : isTranscribing
                    ? 'bg-[#E1E3E4] text-[#71787D] cursor-wait'
                    : 'bg-[#E8F5E9] hover:bg-[#C8E6C9] text-[#185E20] border border-[#A5D6A7]'
                }`}
              >
                {isTranscribing ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#185E20]" />
                ) : isRecording ? (
                  <MicOff className="w-4 h-4" />
                ) : (
                  <Mic className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">
                  {isRecording
                    ? tr('stop', language)
                    : language === 'HI'
                    ? 'बोलें'
                    : language === 'GU'
                    ? 'બોલો'
                    : 'Voice'}
                </span>
              </button>

              <button
                id="generate-plan-btn"
                type="button"
                onClick={(e) => handleGeneratePlan(e)}
                disabled={isLoading}
                className="flex-1 sm:flex-none bg-[#185E20] hover:bg-[#134D1A] disabled:opacity-60 text-white font-bold text-xs sm:text-sm rounded-xl px-5 h-[44px] transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer whitespace-nowrap"
              >
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : <Sparkles className="w-4 h-4 text-[#ACF4A4] shrink-0" />}
                <span>{isLoading ? tr('generatingBtn', language) : tr('generateBtn', language)}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Warnings: Scheme Exceeded / Cap Shortfall */}
        {financial.schemeExceeded && (
          <div className="bg-[#FFEBED] border border-[#FFCDD2] rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#BA1A1A] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-[#BA1A1A]">{tr('exceededTitle', language)}</p>
              <p className="text-xs text-[#93000A] mt-0.5">{tr('exceededDesc', language)}</p>
            </div>
          </div>
        )}

        {!financial.schemeExceeded && financial.equityShortfall > 0 && (
          <div className="bg-[#FFF8E1] border border-[#FFE082] rounded-xl px-4 py-3 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#694D00] shrink-0 mt-0.5" />
            <p className="text-xs text-[#5C4300] leading-relaxed">
              <strong>{tr('shortfallTitle', language)}:</strong> Because the {financial.activeScheme} caps loan
              eligibility at ₹{formatINR(financial.maxLoanEligibility)}, your total required margin is{' '}
              <strong>₹{formatINR(financial.effectiveContribution)}</strong> (+₹{formatINR(financial.equityShortfall)} above 10%).
            </p>
          </div>
        )}

        {/* Main 2-Column Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: Financial Engine & Schedule */}
          <div className="lg:col-span-5 flex flex-col gap-5 min-w-0">
            {/* Stat Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div
                id="contribution-badge"
                className="bg-[#FFB900] rounded-2xl p-4 border border-[#EAA700] shadow-[0_4px_14px_rgba(255,185,0,0.18)] flex flex-col justify-between min-h-[112px]"
              >
                <span className="text-xs font-bold text-[#4C3700] tracking-wide leading-snug">
                  {tr('yourContribution', language)}
                </span>
                <div className="mt-1.5">
                  <div className="text-2xl md:text-[26px] font-extrabold text-[#261A00] font-display tabular-nums leading-tight">
                    ₹{formatINR(financial.effectiveContribution)}
                  </div>
                  <span className="block text-[10px] font-bold text-[#5C4300] mt-0.5 tabular-nums">
                    {financial.equityShortfall > 0
                      ? `10%: ₹${formatINR(effectiveMarginInput)} + cap adj: ₹${formatINR(financial.equityShortfall)}`
                      : displayProjectSize > 0
                      ? `${((financial.effectiveContribution / displayProjectSize) * 100).toFixed(1)}% equity share`
                      : '10% margin equity'}
                  </span>
                </div>
              </div>

              <div
                id="loan-eligibility-badge"
                className="bg-[#ACF4A4] rounded-2xl p-4 border border-[#91D78A] shadow-[0_4px_14px_rgba(145,215,138,0.28)] flex flex-col justify-between min-h-[112px]"
              >
                <span className="text-xs font-bold text-[#0C5216] tracking-wide leading-snug">
                  {tr('loanEligibility', language)}
                </span>
                <div className="mt-1.5">
                  <div className="text-2xl md:text-[26px] font-extrabold text-[#002203] font-display tabular-nums leading-tight">
                    ₹{formatINR(financial.maxLoanEligibility)}
                  </div>
                  <span className="block text-[10px] font-bold text-[#0C5216] mt-0.5">
                    {financial.interestRate}% p.a. · {financial.tenureYears} {tr('years', language)}
                  </span>
                </div>
              </div>

              <div
                id="total-project-size-card"
                className="sm:col-span-2 bg-white rounded-2xl p-4 border border-[#D4DDD1] shadow-[0_2px_10px_rgba(16,24,40,0.03)] flex flex-col gap-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#41493E]">{tr('totalProjectSize', language)}</span>
                  <span className="text-2xl md:text-[26px] font-extrabold text-[#185E20] font-display tabular-nums">
                    ₹{formatINR(displayProjectSize)}
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full overflow-hidden flex bg-[#ECEEEF]">
                  <div className="bg-[#FFB900] h-full" style={{ width: `${displayProjectSize > 0 ? Math.min(100, (financial.effectiveContribution / displayProjectSize) * 100) : 10}%` }} />
                  <div className="bg-[#185E20] h-full flex-1" />
                </div>
              </div>
            </div>

            {/* Active Scheme Card */}
            <div
              id="active-scheme-card"
              className="bg-white rounded-2xl shadow-[0_2px_16px_rgba(16,24,40,0.05)] border border-[#E2E6E8] overflow-hidden"
            >
              <div className="px-4 py-3.5 border-b border-[#E6E8E9] bg-[#F8FAFB] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <CheckCircle2 className="w-5 h-5 text-[#185E20] shrink-0" />
                  <h3 className="text-sm font-bold text-[#185E20] leading-snug">
                    {tr('activeScheme', language)}: {financial.activeScheme}
                  </h3>
                </div>
                <span className="shrink-0 text-[11px] font-bold text-[#344954] bg-[#E8ECEE] px-2.5 py-0.5 rounded-full whitespace-nowrap">
                  {schemeCapTag}
                </span>
              </div>

              <div className="p-4 flex flex-col gap-3">
                <h4 className="text-sm font-bold text-[#191C1D]">{tr('repaymentSummary', language)}</h4>
                <div className="flex flex-col border border-[#D4DDD1] rounded-xl overflow-hidden text-sm tabular-nums">
                  <div className="grid grid-cols-2 bg-[#F4F6F7] px-3.5 py-2 border-b border-[#E1E6E2] items-center">
                    <span className="text-xs font-semibold text-[#41493E]">{tr('interestRate', language)}</span>
                    <span className="text-sm font-bold text-[#185E20] text-right">{financial.interestRate}% p.a.</span>
                  </div>
                  <div className="grid grid-cols-2 bg-white px-3.5 py-2 border-b border-[#E1E6E2] items-center">
                    <span className="text-xs font-semibold text-[#41493E]">{tr('gracePeriod', language)}</span>
                    <span className="text-sm font-medium text-[#191C1D] text-right">
                      {financial.gracePeriodMonths} {tr('months', language)}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 bg-[#FFF8E1] px-3.5 py-2 border-b border-[#E1E6E2] items-center">
                    <span className="text-xs font-semibold text-[#5C4300]">{tr('moratoriumInterest', language)}</span>
                    <span className="text-sm font-bold text-[#694D00] text-right">
                      ₹{formatINR(financial.moratoriumMonthlyInterest)} / mo
                    </span>
                  </div>
                  <div className="grid grid-cols-2 bg-white px-3.5 py-2 border-b border-[#E1E6E2] items-center">
                    <span className="text-xs font-semibold text-[#41493E]">{tr('quarterlyInstallment', language)}</span>
                    <span className="text-sm font-extrabold text-[#185E20] text-right font-display">
                      ₹{formatINR(financial.quarterlyInstallment)} / qtr
                    </span>
                  </div>
                  <div className="grid grid-cols-2 bg-[#F4F6F7] px-3.5 py-2 border-b border-[#E1E6E2] items-center">
                    <span className="text-xs font-semibold text-[#41493E]">{tr('estEmi', language)}</span>
                    <span className="text-sm font-bold text-[#191C1D] text-right font-display">
                      ₹{formatINR(financial.estimatedEMI)} / mo
                    </span>
                  </div>
                  <div className="grid grid-cols-2 bg-white px-3.5 py-2 items-center">
                    <span className="text-xs font-semibold text-[#41493E]">{tr('tenure', language)}</span>
                    <span className="text-sm font-medium text-[#191C1D] text-right">
                      {financial.tenureMonths} {tr('months', language)} ({financial.tenureYears} {tr('years', language)})
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Repayment Schedule & Itemized 100% Project Allocation */}
            <RepaymentSchedule
              schedule={financial.repaymentSchedule}
              totalLoan={financial.maxLoanEligibility}
              totalProjectSize={displayProjectSize}
              interestRate={financial.interestRate}
              tenureMonths={financial.tenureMonths}
              gracePeriodMonths={financial.gracePeriodMonths}
              capexAmount={financial.capexAmount}
              opexAmount={financial.opexAmount}
              capexPercent={financial.capexPercent}
              opexPercent={financial.opexPercent}
              allocationBreakdown={financial.allocationBreakdown}
              language={language}
            />
          </div>

          {/* RIGHT: Feasibility & Viability Dashboard */}
          <div className="lg:col-span-7 flex flex-col gap-5 min-w-0">
            <div
              id="feasibility-advisory-card"
              className="bg-white rounded-2xl shadow-[0_2px_16px_rgba(16,24,40,0.05)] border border-[#E2E6E8] flex flex-col overflow-hidden"
            >
              {/* Header */}
              <div className="p-4 px-5 border-b border-[#E6E8E9] bg-[#F8FAFB] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base md:text-lg font-bold text-[#191C1D] font-display">
                    {tr('reportTitle', language)}
                  </h3>
                  {advisoryData ? (
                    <span className="text-[10px] font-bold text-white bg-[#185E20] px-2 py-0.5 rounded-full">
                      {tr('aiLive', language)}
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-[#4C616C] bg-[#ECEEEF] px-2 py-0.5 rounded-full">
                      {tr('baseTemplate', language)}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    id="tts-listen-btn"
                    onClick={toggleSpeech}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      isSpeaking
                        ? 'bg-[#BA1A1A] text-white'
                        : 'bg-[#E8F5E9] text-[#185E20] border border-[#A5D6A7] hover:bg-[#C8E6C9]'
                    }`}
                  >
                    {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span className="hidden sm:inline">{isSpeaking ? tr('stop', language) : tr('listen', language)}</span>
                  </button>
                  <BarChart3 className="w-5 h-5 text-[#4C616C]" />
                </div>
              </div>

              {isLoading ? (
                <div className="p-12 flex flex-col items-center justify-center text-center gap-3 min-h-[320px]">
                  <Loader2 className="w-8 h-8 text-[#185E20] animate-spin" />
                  <span className="text-sm font-bold text-[#191C1D]">{tr('loadingReport', language)}</span>
                  <span className="text-xs text-[#4C616C] max-w-md">{tr('loadingSub', language)}</span>
                </div>
              ) : (
                <div className="p-4 md:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Market Reach + Distribution Channels */}
                  <div className="bg-[#F8FAFB] rounded-xl p-4 border border-[#C0C9BB] flex flex-col justify-between gap-3">
                    <div className="flex flex-col items-center text-center gap-1">
                      <Users className="w-7 h-7 text-[#185E20]" />
                      <span className="text-2xl md:text-3xl font-extrabold text-[#191C1D] font-display">
                        {activeReport.customers}
                      </span>
                      <span className="text-xs font-semibold text-[#4C616C]">
                        {tr('estCustomers', language)} ({activeReport.customerRadius})
                      </span>
                    </div>
                    <div className="pt-2.5 border-t border-[#E1E3E4]">
                      <p className="text-[10px] font-bold text-[#41493E] uppercase mb-1.5">
                        {tr('distChannels', language)}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {activeReport.distributionChannels.map((ch, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] font-semibold bg-white border border-[#A5D6A7] text-[#0C5216] px-2 py-0.5 rounded-full"
                          >
                            {ch}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Opportunities */}
                  <div className="bg-[#F8FAFB] rounded-xl p-4 border border-[#C0C9BB] flex flex-col gap-2">
                    <h4 className="text-xs font-bold text-[#191C1D] uppercase tracking-wider flex items-center gap-1.5">
                      <Lightbulb className="w-4 h-4 text-[#694D00]" />
                      {tr('opportunities', language)}
                    </h4>
                    <ul className="list-disc pl-4 text-xs font-medium text-[#41493E] space-y-1.5 leading-relaxed">
                      {activeReport.opportunities.map((opp, idx) => (
                        <li key={idx}>{opp}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Full SWOT Quadrant (all items!) */}
                  <div className="bg-[#F8FAFB] rounded-xl p-4 border border-[#C0C9BB] flex flex-col gap-2 sm:col-span-2">
                    <h4 className="text-xs font-bold text-[#191C1D] uppercase tracking-wider">
                      {tr('swotTitle', language)}
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 bg-[#C0C9BB] p-1 rounded-lg">
                      <div className="bg-[#D0E5CE] p-3 rounded">
                        <div className="text-xs font-extrabold text-[#185E20] mb-1">{tr('strengths', language)}</div>
                        <ul className="list-disc pl-4 text-[11px] font-semibold text-[#191C1D] space-y-0.5">
                          {activeReport.swot.strengths.map((s, i) => <li key={i}>{s}</li>)}
                        </ul>
                      </div>
                      <div className="bg-[#E6DEC0] p-3 rounded">
                        <div className="text-xs font-extrabold text-[#4C3700] mb-1">{tr('weaknesses', language)}</div>
                        <ul className="list-disc pl-4 text-[11px] font-semibold text-[#191C1D] space-y-0.5">
                          {activeReport.swot.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
                        </ul>
                      </div>
                      <div className="bg-[#D3DFE6] p-3 rounded">
                        <div className="text-xs font-extrabold text-[#071E27] mb-1">{tr('oppsShort', language)}</div>
                        <ul className="list-disc pl-4 text-[11px] font-semibold text-[#191C1D] space-y-0.5">
                          {activeReport.swot.opportunities.map((o, i) => <li key={i}>{o}</li>)}
                        </ul>
                      </div>
                      <div className="bg-[#EED6D4] p-3 rounded">
                        <div className="text-xs font-extrabold text-[#BA1A1A] mb-1">{tr('threats', language)}</div>
                        <ul className="list-disc pl-4 text-[11px] font-semibold text-[#191C1D] space-y-0.5">
                          {activeReport.swot.threats.map((t, i) => <li key={i}>{t}</li>)}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Localized Threats & Risks */}
                  <div className="bg-[#F8FAFB] rounded-xl p-4 border border-[#C0C9BB] flex flex-col gap-2">
                    <h4 className="text-xs font-bold text-[#191C1D] uppercase tracking-wider flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-[#BA1A1A]" />
                      {tr('localRisks', language)}
                    </h4>
                    <div className="flex flex-col gap-2 mt-0.5">
                      {activeReport.risks.map((risk, idx) => (
                        <div
                          key={idx}
                          className={`rounded-lg p-2.5 text-[11px] border ${
                            risk.severity === 'HIGH'
                              ? 'bg-[#FFEBED] border-[#FFB4AB] text-[#93000A]'
                              : risk.severity === 'MEDIUM'
                              ? 'bg-[#FFF8E1] border-[#FFE082] text-[#5C4300]'
                              : 'bg-white border-[#C0C9BB] text-[#41493E]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 font-bold">
                            <span>{risk.title}</span>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/10">{risk.severity}</span>
                          </div>
                          {risk.description && <p className="mt-0.5 font-medium opacity-90">{risk.description}</p>}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Competitor Mapping & Pricing Market Value */}
                  <div className="bg-[#F8FAFB] rounded-xl p-4 border border-[#C0C9BB] flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <h4 className="text-xs font-bold text-[#191C1D]">{tr('competitorDensity', language)}</h4>
                        <span className="text-[11px] font-bold text-[#694D00] bg-[#FFDFA0] px-2 py-0.5 rounded">
                          {activeReport.competitorDensity}
                          {liveIntel?.competitorScan?.totalCount !== undefined
                            ? ` · ~${liveIntel.competitorScan.totalCount} units`
                            : ''}
                        </span>
                      </div>
                      <div className="h-2 w-full bg-[#E1E3E4] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#FFB900] rounded-full transition-all duration-500"
                          style={{ width: `${activeReport.densityPercentage}%` }}
                        />
                      </div>
                      {activeReport.competitorSummary && (
                        <p className="text-[11px] text-[#41493E] leading-relaxed">{activeReport.competitorSummary}</p>
                      )}
                    </div>

                    <div className="pt-2.5 border-t border-[#E1E3E4] space-y-1">
                      <h4 className="text-xs font-bold text-[#191C1D]">{tr('pricingBenchmark', language)}</h4>
                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="text-xl font-extrabold text-[#185E20] font-display">
                          {activeReport.benchmarkPrice}
                        </span>
                        <span className="text-xs font-semibold text-[#4C616C]">{activeReport.benchmarkUnit}</span>
                      </div>
                      <p className="text-[11px] font-medium text-[#41493E]">
                        {tr('localAvg', language)}: <strong>{activeReport.localAvg}</strong>
                      </p>
                      {liveIntel?.mandiPrice && (
                        <p className="text-[10px] text-[#4C616C] bg-white border border-[#E1E3E4] rounded px-2 py-1 mt-1">
                          APMC ({liveIntel.mandiPrice.commodity}): ₹{liveIntel.mandiPrice.modalPrice}{' '}
                          {liveIntel.mandiPrice.unit} · <em>{liveIntel.mandiPrice.source}</em>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Alternative High-Potential Businesses */}
                  {activeReport.alternatives.length > 0 && (
                    <div className="sm:col-span-2 bg-[#E8F5E9]/50 rounded-xl p-3.5 border border-[#A5D6A7]">
                      <h4 className="text-xs font-bold text-[#185E20] uppercase tracking-wider flex items-center gap-1.5 mb-2">
                        <Compass className="w-4 h-4" />
                        {tr('alternativesTitle', language)}
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {activeReport.alternatives.map((alt, idx) => (
                          <div
                            key={idx}
                            className="bg-white rounded-lg p-2.5 border border-[#C8E6C9] flex items-center justify-between gap-2"
                          >
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#191C1D] truncate">{alt.category}</p>
                              <p className="text-[10px] text-[#41493E] line-clamp-2">{alt.reason}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => switchToAlternative(alt.category)}
                              className="shrink-0 text-[10px] font-bold bg-[#185E20] text-white px-2.5 py-1 rounded-md hover:bg-[#134D1A] cursor-pointer"
                            >
                              {tr('switchTo', language)}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* RAG Source & Cited DPRs Transparency Strip */}
                  {(ragMeta || liveIntel?.dataSources?.length > 0) && (
                    <div className="sm:col-span-2 bg-[#F2F4F5] rounded-lg px-3 py-2 border border-[#E1E3E4] flex flex-wrap items-center gap-2 text-[10px] text-[#41493E]">
                      <Database className="w-3.5 h-3.5 text-[#185E20] shrink-0" />
                      <span className="font-bold">{tr('ragSources', language)}:</span>
                      <span className="bg-white border border-[#C0C9BB] rounded px-2 py-0.5 font-semibold">
                        {ragMeta?.contextSource || 'Live Hyper-Local Signals'}
                      </span>
                      {(liveIntel?.dataSources || []).slice(0, 3).map((src: string, idx: number) => (
                        <span key={idx} className="bg-white border border-[#C0C9BB] rounded px-2 py-0.5">
                          {src}
                        </span>
                      ))}
                      {ragMeta?.matchedFiles?.length > 0 && (
                        <span className="text-[#185E20] font-semibold">
                          Cited DPRs: {ragMeta.matchedFiles.slice(0, 2).map((f: string) => f.replace(/_/g, ' ').replace(/\.pdf$/i, '')).join(', ')}
                          {ragMeta.matchedFiles.length > 2 ? ` +${ragMeta.matchedFiles.length - 2} more` : ''}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Interactive Viability, Unit Economics & Stress Test */}
            <ViabilityDashboard
              totalProjectSize={displayProjectSize}
              totalInterestPayable={financial.totalInterestPayable}
              emi={financial.estimatedEMI}
              businessCategory={businessCategory}
              language={language}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer
        id="app-footer"
        className="bg-white border-t border-[#E1E6E2] shadow-[0_-4px_20px_rgba(16,24,40,0.05)] fixed bottom-0 w-full z-40"
      >
        <div className="flex flex-col md:flex-row justify-between items-center px-4 md:px-8 py-2.5 md:py-3 w-full max-w-[1280px] mx-auto gap-2">
          <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#185E20] text-center md:text-left leading-tight">
            © {new Date().getFullYear()} GRAMIN UDYAM SAHAYAK · CONCESSIONAL CREDIT & ADVISORY PORTAL
          </span>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <button
              id="download-dpr-btn"
              onClick={() => window.print()}
              className="flex-1 md:flex-none text-[#344954] border border-[#8E9CA4] px-3.5 sm:px-4 py-2 rounded-xl font-bold text-xs sm:text-sm hover:bg-[#F2F4F5] flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>{tr('downloadDpr', language)}</span>
            </button>

            <button
              id="proceed-loan-btn"
              onClick={() => setShowLoanModal(true)}
              className="flex-1 md:flex-none bg-[#185E20] text-white font-bold px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm hover:bg-[#134D1A] flex items-center justify-center gap-1.5 shadow-sm cursor-pointer whitespace-nowrap"
            >
              <span>{tr('proceedLoan', language)}</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </footer>

      {/* Floating Conversational AI Advisor Chat Drawer */}
      <AdvisorChat
        apiBase={API_BASE}
        language={language}
        context={{
          location,
          businessCategory,
          marginMoney: effectiveMarginInput,
          financialSummary: {
            userContribution: financial.userContribution,
            effectiveContribution: financial.effectiveContribution,
            totalProjectSize: displayProjectSize,
            maxLoanEligibility: financial.maxLoanEligibility,
            activeScheme: financial.activeScheme,
            interestRate: financial.interestRate,
            tenureMonths: financial.tenureMonths,
            gracePeriodMonths: financial.gracePeriodMonths,
            quarterlyInstallment: financial.quarterlyInstallment,
            estimatedEMI: financial.estimatedEMI,
          },
          feasibilityReport: advisoryData?.feasibilityReport,
          viabilityMetrics: liveViability,
        }}
      />

      {/* Loan Application Modal */}
      {showLoanModal && (
        <div
          id="loan-application-modal"
          onClick={() => setShowLoanModal(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-[#C0C9BB] flex flex-col gap-4 relative max-h-[90vh] overflow-y-auto"
          >
            <button
              onClick={() => setShowLoanModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full text-[#4C616C] hover:bg-[#F2F4F5] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 border-b border-[#E1E3E4] pb-3">
              <FileCheck2 className="w-6 h-6 text-[#185E20]" />
              <div>
                <h3 className="text-lg font-bold text-[#191C1D] font-display">
                  {tr('applyFor', language)} {financial.activeScheme}
                </h3>
                <p className="text-xs text-[#4C616C]">Concessional Rural Entrepreneurship Credit</p>
              </div>
            </div>

            <div className="bg-[#F2F4F5] rounded-xl p-3.5 text-xs space-y-1.5 border border-[#C0C9BB]">
              <div className="flex justify-between"><span>Category:</span><strong>{businessCategory}</strong></div>
              <div className="flex justify-between"><span>Location:</span><strong className="truncate max-w-[60%]">{location}</strong></div>
              <div className="flex justify-between"><span>Loan Amount (90% capped):</span><strong className="text-[#185E20]">₹{formatINR(financial.maxLoanEligibility)}</strong></div>
              <div className="flex justify-between"><span>Required Margin Equity:</span><strong>₹{formatINR(financial.effectiveContribution)}</strong></div>
              <div className="flex justify-between"><span>Quarterly Installment:</span><strong>₹{formatINR(financial.quarterlyInstallment)} / qtr</strong></div>
            </div>

            {financial.schemeExceeded && (
              <div className="text-xs text-[#BA1A1A] bg-[#FFEBED] border border-[#FFCDD2] rounded-lg p-2.5">
                {tr('exceededDesc', language)}
              </div>
            )}

            <form onSubmit={handleLoanSubmit} className="flex flex-col gap-3">
              <div>
                <label className="text-xs font-bold text-[#41493E]">{tr('fullName', language)}</label>
                <input
                  required
                  type="text"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder="e.g. Ramesh Chandra Patel"
                  className="w-full mt-1 border border-[#C0C9BB] rounded-lg py-2 px-3 text-sm focus:border-[#185E20] focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-[#41493E]">{tr('mobileLabel', language)}</label>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#4C616C]">+91</span>
                  <input
                    required
                    type="tel"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    value={contactNumber}
                    onChange={(e) => setContactNumber(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="w-full border border-[#C0C9BB] rounded-lg py-2 pl-12 pr-3 text-sm focus:border-[#185E20] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowLoanModal(false)}
                  className="flex-1 border border-[#4C616C] py-2 rounded-xl text-xs font-bold text-[#4C616C] hover:bg-[#F2F4F5] cursor-pointer"
                >
                  {tr('cancel', language)}
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || financial.schemeExceeded}
                  className="flex-1 bg-[#185E20] disabled:opacity-50 text-white py-2 rounded-xl text-xs font-bold hover:bg-[#134D1A] cursor-pointer"
                >
                  {isSubmitting ? tr('submitting', language) : tr('confirmApply', language)}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Application Status Tracker & Saved Plans Modal */}
      {showTrackerModal && (
        <div
          id="tracker-modal"
          onClick={() => setShowTrackerModal(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-[#C0C9BB] flex flex-col gap-4 relative max-h-[90vh] overflow-y-auto"
          >
            <button
              onClick={() => setShowTrackerModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full text-[#4C616C] hover:bg-[#F2F4F5] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 border-b border-[#E1E3E4] pb-3">
              <ClipboardList className="w-5 h-5 text-[#185E20]" />
              <h3 className="text-base font-bold text-[#191C1D]">{tr('trackerTitle', language)}</h3>
            </div>

            <form onSubmit={handleCheckStatus} className="space-y-2.5">
              <input
                required
                type="text"
                value={trackAppId}
                onChange={(e) => setTrackAppId(e.target.value)}
                placeholder="Application ID (e.g. GUS-... or UUID)"
                className="w-full border border-[#C0C9BB] rounded-lg py-2 px-3 text-xs focus:border-[#185E20] focus:outline-none"
              />
              <div className="flex gap-2">
                <input
                  required
                  type="tel"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  value={trackMobile}
                  onChange={(e) => setTrackMobile(e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit Mobile Number"
                  className="flex-1 border border-[#C0C9BB] rounded-lg py-2 px-3 text-xs focus:border-[#185E20] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isTracking}
                  className="bg-[#185E20] text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-[#134D1A] cursor-pointer"
                >
                  {isTracking ? '...' : tr('checkStatus', language)}
                </button>
              </div>
            </form>

            {trackError && <p className="text-xs text-[#BA1A1A] bg-[#FFEBED] rounded-lg p-2.5">{trackError}</p>}
            {trackResult && (
              <div className="bg-[#E8F5E9] border border-[#A5D6A7] rounded-xl p-3 text-xs space-y-1">
                <div className="flex justify-between font-bold text-[#185E20]">
                  <span>{trackResult.applicantName}</span>
                  <span className="bg-[#185E20] text-white px-2 py-0.5 rounded-full text-[10px]">
                    {trackResult.status}
                  </span>
                </div>
                <p>{trackResult.sector} · {trackResult.location}</p>
                <p>Scheme: <strong>{trackResult.schemeType}</strong> · Loan: <strong>₹{formatINR(trackResult.loanEligibility)}</strong></p>
                <p className="text-[10px] text-[#4C616C]">Source: {trackResult.source}</p>
              </div>
            )}

            {savedPlans.length > 0 && (
              <div className="pt-2 border-t border-[#E1E3E4]">
                <h4 className="text-xs font-bold text-[#41493E] uppercase mb-2">Recent Saved Plans</h4>
                <div className="space-y-1.5">
                  {savedPlans.map((p) => (
                    <div
                      key={p.id}
                      className="bg-[#F8FAFB] border border-[#E1E3E4] rounded-lg px-3 py-2 flex items-center justify-between text-[11px] gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-[#191C1D] truncate">{p.category} — {p.location}</p>
                        <p className="text-[#4C616C]">
                          ₹{formatINR(p.projectSize)} · {p.scheme} · {p.date}
                          {p.applicationId ? ` · ID: ${p.applicationId.slice(0, 12)}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setLocation(p.location);
                          setCalcMode('margin');
                          setMarginMoney(p.margin);
                          if ((BUSINESS_CATEGORIES as readonly string[]).includes(p.category)) {
                            setSelectedCategory(p.category);
                          } else {
                            setSelectedCategory('__CUSTOM__');
                            setCustomCategory(p.category);
                          }
                          if (p.applicationId) setTrackAppId(p.applicationId);
                          setShowTrackerModal(false);
                        }}
                        className="shrink-0 text-[10px] font-bold text-[#185E20] hover:underline cursor-pointer"
                      >
                        Load
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Help Guidelines Modal (Harmonized with P11 Exact Scheme Rules) */}
      {showHelpModal && (
        <div
          id="help-guidelines-modal"
          onClick={() => setShowHelpModal(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-[#C0C9BB] flex flex-col gap-4 relative max-h-[90vh] overflow-y-auto"
          >
            <button
              onClick={() => setShowHelpModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full text-[#4C616C] hover:bg-[#F2F4F5] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 border-b border-[#E1E3E4] pb-3">
              <HelpCircle className="w-6 h-6 text-[#185E20]" />
              <h3 className="text-lg font-bold text-[#191C1D] font-display">
                Gramin Udyam Sahayak Guidelines
              </h3>
            </div>

            <div className="text-xs text-[#41493E] space-y-3 leading-relaxed max-h-[60vh] overflow-y-auto pr-1">
              <div>
                <h4 className="font-bold text-[#191C1D] text-sm mb-1">1. Margin Money & Financing Formula</h4>
                <p>
                  Beneficiaries contribute <strong>10%</strong> of the total project cost as margin equity, while State
                  Channelizing Agencies (SCAs) provide up to <strong>90%</strong> as a concessional loan. Example:
                  ₹1,00,000 margin → ₹10,00,000 project cost → ₹9,00,000 eligible loan.
                </p>
              </div>
              <div>
                <h4 className="font-bold text-[#191C1D] text-sm mb-1">2. Exact Scheme Auto-Selection Rules</h4>
                <ul className="list-disc pl-4 space-y-1">
                  <li>
                    <strong>Micro Finance Scheme (Project Cost ≤ ₹1.40 Lakh):</strong> Up to 90% loan (max{' '}
                    <strong>₹1.25 Lakh</strong>), <strong>6.5% p.a.</strong> interest, <strong>3-year</strong> tenure
                    (including <strong>3-month moratorium</strong>).
                  </li>
                  <li>
                    <strong>Term Loan Scheme (₹1.40 Lakh – ₹50.00 Lakh):</strong> Up to 90% loan (max{' '}
                    <strong>₹45 Lakh</strong>), <strong>8.0% p.a.</strong> interest, <strong>7-year</strong> tenure
                    (including <strong>6-month moratorium</strong>).
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold text-[#191C1D] text-sm mb-1">3. Hyper-Local Feasibility Engine</h4>
                <p>
                  Combines official government DPR chunks via RAG (pgvector), PIN-code lookup (India Post), APMC mandi
                  benchmarks (e-NAM), and OpenStreetMap competitor density with Gemini AI.
                </p>
              </div>
              <div className="bg-[#F2F4F5] p-3 rounded-lg flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-[#185E20] shrink-0" />
                <span>National Rural Credit Toll-Free Helpline: <strong>1800-180-1111</strong></span>
              </div>
            </div>

            <button
              onClick={() => setShowHelpModal(false)}
              className="bg-[#185E20] text-white py-2 rounded-xl text-xs font-bold hover:bg-[#134D1A] cursor-pointer"
            >
              {tr('close', language)}
            </button>
          </div>
        </div>
      )}

      {/* Printable DPR Export */}
      <DPRExport
        applicantName={applicantName}
        contactNumber={contactNumber}
        location={location}
        businessCategory={businessCategory}
        language={language}
        financialSummary={{
          userContribution: financial.userContribution,
          effectiveContribution: financial.effectiveContribution,
          equityShortfall: financial.equityShortfall,
          maxLoanEligibility: financial.maxLoanEligibility,
          totalProjectSize: displayProjectSize,
          activeScheme: financial.activeScheme,
          interestRate: financial.interestRate,
          tenureMonths: financial.tenureMonths,
          gracePeriodMonths: financial.gracePeriodMonths,
          quarterlyInstallment: financial.quarterlyInstallment,
          moratoriumMonthlyInterest: financial.moratoriumMonthlyInterest,
          estimatedEMI: financial.estimatedEMI,
          capexAmount: financial.capexAmount,
          opexAmount: financial.opexAmount,
          capexPercent: financial.capexPercent,
          opexPercent: financial.opexPercent,
          allocationBreakdown: financial.allocationBreakdown,
        }}
        feasibilityReport={{
          marketReach: {
            estimatedCustomers: parseInt(activeReport.customers.replace(/\D/g, ''), 10) || 1250,
            catchmentRadiusKm: parseInt(activeReport.customerRadius.replace(/\D/g, ''), 10) || 5,
            distributionChannels: activeReport.distributionChannels,
          },
          opportunityAnalysis: activeReport.opportunities,
          swotAnalysis: activeReport.swot,
          localRisks: activeReport.risks,
          competitorMapping: {
            densityIndex: activeReport.competitorDensity.toUpperCase(),
            summary: activeReport.competitorSummary,
          },
          pricingStrategy: {
            suggestedPriceUnit: activeReport.benchmarkUnit,
            benchmarkPrice: activeReport.benchmarkPrice,
            localAvg: activeReport.localAvg,
          },
        }}
        repaymentSchedule={financial.repaymentSchedule}
        viabilityMetrics={liveViability}
        ragSources={ragMeta?.matchedFiles || []}
      />
    </div>
  );
}
