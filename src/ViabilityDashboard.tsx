import React, { useState, useMemo } from 'react';
import { TrendingUp, DollarSign, Target, Activity, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { calculateViabilityMetrics, ViabilityMetrics } from './utils/financialEngine';

export type { ViabilityMetrics };

interface ViabilityDashboardProps {
  totalProjectSize: number;
  totalInterestPayable: number;
  emi: number;
  businessCategory: string;
  language: 'EN' | 'HI' | 'GU';
}

const LABELS: Record<string, Record<string, string>> = {
  title: {
    EN: 'Enterprise Viability, Unit Economics & Stress Test',
    HI: 'उद्यम व्यवहार्यता, इकाई अर्थशास्त्र एवं स्ट्रेस टेस्ट',
    GU: 'ઉદ્યમ વ્યવહારિકતા, એકમ અર્થશાસ્ત્ર અને સ્ટ્રેસ ટેસ્ટ',
  },
  monthlyRevenue: { EN: 'Monthly Revenue', HI: 'मासिक आय', GU: 'માસિક આવક' },
  monthlyExpenses: { EN: 'Operating Costs', HI: 'परिचालन व्यय', GU: 'સંચાલન ખર્ચ' },
  netSurplus: { EN: 'Net Surplus', HI: 'शुद्ध अधिशेष', GU: 'ચોખ્ખું સરપ્લસ' },
  emi: { EN: 'Monthly EMI', HI: 'मासिक EMI', GU: 'માસિક EMI' },
  dscr: { EN: 'Debt Service Coverage Ratio', HI: 'ऋण सेवा कवरेज अनुपात', GU: 'ઋણ સેવા કવરેજ ગુણોત્તર' },
  breakEven: { EN: 'Break-Even Timeline', HI: 'ब्रेक-ईवन समयसीमा', GU: 'બ્રેક-ઇવન સમયરેખા' },
  months: { EN: 'months', HI: 'माह', GU: 'મહિના' },
  strong: {
    EN: 'STRONG — Enterprise comfortably services the loan',
    HI: 'मजबूत — उद्यम आसानी से ऋण चुका सकता है',
    GU: 'મજબૂત — ઉદ્યમ આરામથી લોન ચૂકવી શકે છે',
  },
  moderate: {
    EN: 'MODERATE — Viable but watch seasonal dips',
    HI: 'सामान्य — व्यवहार्य लेकिन मौसमी उतार-चढ़ाव पर ध्यान दें',
    GU: 'મધ્યમ — વ્યવહારુ પરંતુ મોસમી ઘટાડા પર ધ્યાન રાખો',
  },
  weak: {
    EN: 'WEAK — Surplus may not cover EMI obligations',
    HI: 'कमजोर — आय EMI दायित्वों को कवर नहीं कर सकती',
    GU: 'નબળું — આવક EMI જવાબદારીઓ આવરી શકે નહીં',
  },
  unitEconomics: { EN: 'Unit Economics', HI: 'इकाई अर्थशास्त्र', GU: 'એકમ અર્થશાસ્ત્ર' },
  scenarioTitle: {
    EN: 'What-If Stress Test (Seasonality / Price Shifts)',
    HI: 'परिदृश्य परीक्षण (मौसमी मांग / लागत बदलाव)',
    GU: 'પરિસ્થિતિ પરીક્ષણ (મોસમી માંગ / ખર્ચ ફેરફાર)',
  },
  salesVolume: { EN: 'Sales / Revenue Change', HI: 'बिक्री / आय में बदलाव', GU: 'વેચાણ / આવકમાં ફેરફાર' },
  inputCost: { EN: 'Input / Raw Cost Change', HI: 'कच्चे माल की लागत बदलाव', GU: 'કાચા માલના ખર્ચમાં ફેરફાર' },
  reset: { EN: 'Reset', HI: 'रीसेट', GU: 'રીસેટ' },
  costBreakdown: {
    EN: 'Estimated Monthly Operating Costs',
    HI: 'अनुमानित मासिक परिचालन लागत विवरण',
    GU: 'અંદાજિત માસિક સંચાલન ખર્ચ વિગત',
  },
};

const formatINR = (val: number) =>
  new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(val);

export default function ViabilityDashboard({
  totalProjectSize,
  totalInterestPayable,
  emi,
  businessCategory,
  language,
}: ViabilityDashboardProps) {
  const [revenueDelta, setRevenueDelta] = useState<number>(0);
  const [costDelta, setCostDelta] = useState<number>(0);

  const lang = language || 'EN';
  const t = (key: string) => LABELS[key]?.[lang] || LABELS[key]?.EN || key;

  const m: ViabilityMetrics = useMemo(
    () =>
      calculateViabilityMetrics(
        totalProjectSize,
        businessCategory,
        emi,
        totalInterestPayable,
        1 + revenueDelta / 100,
        1 + costDelta / 100
      ),
    [totalProjectSize, businessCategory, emi, totalInterestPayable, revenueDelta, costDelta]
  );

  const dscrColor =
    m.viabilityRating === 'STRONG' ? '#185E20' : m.viabilityRating === 'MODERATE' ? '#B8860B' : '#BA1A1A';
  const dscrBgColor =
    m.viabilityRating === 'STRONG' ? '#E8F5E9' : m.viabilityRating === 'MODERATE' ? '#FFF8E1' : '#FFEBED';
  const dscrBorderColor =
    m.viabilityRating === 'STRONG' ? '#A5D6A7' : m.viabilityRating === 'MODERATE' ? '#FFE082' : '#FFCDD2';

  const ratingLabel =
    m.viabilityRating === 'STRONG' ? t('strong') : m.viabilityRating === 'MODERATE' ? t('moderate') : t('weak');

  const dscrClamped = Math.min(Math.max(m.dscr, 0), 3);
  const arcPercentage = (dscrClamped / 3) * 100;
  const arcRadius = 60;
  const arcCircumference = Math.PI * arcRadius;
  const arcOffset = arcCircumference - (arcPercentage / 100) * arcCircumference;

  const scaleMax = Math.max(36, m.breakEvenMonths === 999 ? 84 : Math.ceil(m.breakEvenMonths / 12) * 12);
  const breakEvenPercent = m.breakEvenMonths === 999 ? 100 : Math.min((m.breakEvenMonths / scaleMax) * 100, 100);

  return (
    <div className="bg-white rounded-2xl shadow-[0_2px_16px_rgba(16,24,40,0.05)] border border-[#E2E6E8] flex flex-col overflow-hidden print-break-inside-avoid">
      {/* Header */}
      <div className="px-4 md:px-5 py-3.5 border-b border-[#E6E8E9] bg-[#F8FAFB] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Activity className="w-4 h-4 text-[#185E20] shrink-0" />
          <h3 className="text-sm font-bold text-[#185E20] leading-snug">{t('title')}</h3>
        </div>
        <span
          className="text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0 tracking-wide"
          style={{ backgroundColor: dscrBgColor, color: dscrColor, border: `1px solid ${dscrBorderColor}` }}
        >
          {m.viabilityRating}
        </span>
      </div>

      <div className="p-4 md:p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Unit Economics Cards */}
        <div className="bg-[#F8FAFB] rounded-xl p-4 border border-[#D4DDD1] flex flex-col gap-3 sm:col-span-2">
          <h4 className="text-xs font-bold text-[#191C1D] uppercase tracking-wider flex items-center gap-1.5 flex-wrap">
            <DollarSign className="w-4 h-4 text-[#185E20] shrink-0" />
            <span>
              {t('unitEconomics')} — <span className="text-[#185E20]">{businessCategory}</span>
            </span>
          </h4>

          <div className="grid grid-cols-2 xl:grid-cols-4 gap-2.5">
            <div className="bg-white rounded-xl p-3 border border-[#C8E6C9] min-w-0">
              <span className="block text-[10px] font-bold text-[#0C5216] uppercase leading-tight">
                {t('monthlyRevenue')}
              </span>
              <p className="text-base sm:text-lg font-extrabold text-[#185E20] font-display mt-1 tabular-nums truncate">
                ₹{formatINR(m.estimatedMonthlyRevenue)}
              </p>
            </div>
            <div className="bg-white rounded-xl p-3 border border-[#FFE082] min-w-0">
              <span className="block text-[10px] font-bold text-[#5C4300] uppercase leading-tight">
                {t('monthlyExpenses')}
              </span>
              <p className="text-base sm:text-lg font-extrabold text-[#694D00] font-display mt-1 tabular-nums truncate">
                ₹{formatINR(m.estimatedMonthlyExpenses)}
              </p>
            </div>
            <div className="bg-white rounded-xl p-3 border border-[#A5D6A7] min-w-0">
              <span className="block text-[10px] font-bold text-[#0C5216] uppercase leading-tight">
                {t('netSurplus')}
              </span>
              <p
                className={`text-base sm:text-lg font-extrabold font-display mt-1 tabular-nums truncate ${
                  m.netMonthlySurplus >= 0 ? 'text-[#185E20]' : 'text-[#BA1A1A]'
                }`}
              >
                ₹{formatINR(m.netMonthlySurplus)}
              </p>
            </div>
            <div className="bg-white rounded-xl p-3 border border-[#DCE2DE] min-w-0">
              <span className="block text-[10px] font-bold text-[#4C616C] uppercase leading-tight">
                {t('emi')}
              </span>
              <p className="text-base sm:text-lg font-extrabold text-[#191C1D] font-display mt-1 tabular-nums truncate">
                ₹{formatINR(emi)}
              </p>
            </div>
          </div>

          {/* Itemized Monthly Operating Costs */}
          <div className="pt-2.5 border-t border-[#E1E6E2]">
            <p className="text-[10px] font-bold text-[#4C616C] uppercase tracking-wider mb-2">
              {t('costBreakdown')}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 tabular-nums">
              {m.monthlyExpenseBreakdown.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center gap-2 text-[11px]">
                  <span className="text-[#41493E] truncate">
                    {lang === 'HI' ? item.labelHi : lang === 'GU' ? item.labelGu : item.label}
                  </span>
                  <span className="font-semibold text-[#191C1D] whitespace-nowrap">
                    ₹{formatINR(item.amount)}/mo
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Stress Test Sliders */}
        <div className="bg-[#F8FAFB] rounded-xl p-4 border border-[#D4DDD1] sm:col-span-2 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-[#191C1D] uppercase tracking-wider flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4 text-[#185E20] shrink-0" />
              <span>{t('scenarioTitle')}</span>
            </h4>
            {(revenueDelta !== 0 || costDelta !== 0) && (
              <button
                type="button"
                onClick={() => {
                  setRevenueDelta(0);
                  setCostDelta(0);
                }}
                className="flex items-center gap-1 text-[11px] font-bold text-[#185E20] hover:underline cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                {t('reset')}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5 text-xs">
              <div className="flex justify-between font-semibold text-[#41493E] tabular-nums">
                <span>{t('salesVolume')}</span>
                <span className={revenueDelta >= 0 ? 'text-[#185E20]' : 'text-[#BA1A1A]'}>
                  {revenueDelta > 0 ? `+${revenueDelta}%` : `${revenueDelta}%`}
                </span>
              </div>
              <input
                type="range"
                min={-30}
                max={50}
                step={5}
                value={revenueDelta}
                onChange={(e) => setRevenueDelta(Number(e.target.value))}
                className="w-full accent-[#185E20]"
              />
              <div className="flex justify-between text-[10px] text-[#71787D]">
                <span>-30%</span>
                <span>0%</span>
                <span>+50%</span>
              </div>
            </label>

            <label className="flex flex-col gap-1.5 text-xs">
              <div className="flex justify-between font-semibold text-[#41493E] tabular-nums">
                <span>{t('inputCost')}</span>
                <span className={costDelta <= 0 ? 'text-[#185E20]' : 'text-[#BA1A1A]'}>
                  {costDelta > 0 ? `+${costDelta}%` : `${costDelta}%`}
                </span>
              </div>
              <input
                type="range"
                min={-20}
                max={30}
                step={5}
                value={costDelta}
                onChange={(e) => setCostDelta(Number(e.target.value))}
                className="w-full accent-[#F5A800]"
              />
              <div className="flex justify-between text-[10px] text-[#71787D]">
                <span>-20%</span>
                <span>0%</span>
                <span>+30%</span>
              </div>
            </label>
          </div>
        </div>

        {/* DSCR Gauge */}
        <div className="bg-[#F8FAFB] rounded-xl p-4 border border-[#D4DDD1] flex flex-col items-center justify-center gap-2">
          <h4 className="text-xs font-bold text-[#191C1D] uppercase tracking-wider text-center">
            {t('dscr')}
          </h4>
          <svg viewBox="0 0 140 82" className="w-36 h-auto">
            <path d="M 10 75 A 60 60 0 0 1 130 75" fill="none" stroke="#E5E9EB" strokeWidth="10" strokeLinecap="round" />
            <path
              d="M 10 75 A 60 60 0 0 1 130 75"
              fill="none"
              stroke={dscrColor}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={`${arcCircumference}`}
              strokeDashoffset={`${arcOffset}`}
              className="transition-all duration-500"
            />
            <text x="70" y="62" textAnchor="middle" className="fill-[#191C1D]" fontSize="22" fontWeight="800">
              {m.dscr.toFixed(2)}
            </text>
            <text x="70" y="76" textAnchor="middle" className="fill-[#4C616C]" fontSize="9" fontWeight="700">
              DSCR
            </text>
          </svg>
          <p className="text-[11px] font-bold text-center px-2 leading-snug" style={{ color: dscrColor }}>
            {ratingLabel}
          </p>
        </div>

        {/* Break-Even Timeline */}
        <div className="bg-[#F8FAFB] rounded-xl p-4 border border-[#D4DDD1] flex flex-col justify-between gap-3">
          <h4 className="text-xs font-bold text-[#191C1D] uppercase tracking-wider flex items-center gap-1.5">
            <Target className="w-4 h-4 text-[#185E20] shrink-0" />
            <span>{t('breakEven')}</span>
          </h4>

          <div className="flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <div className="h-3 w-full bg-[#E5E9EB] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${breakEvenPercent}%`,
                    background: `linear-gradient(90deg, ${dscrColor} 0%, ${dscrBorderColor} 100%)`,
                  }}
                />
              </div>
              <div className="flex justify-between mt-1.5 text-[10px] text-[#4C616C] font-medium tabular-nums">
                <span>0</span>
                <span>{scaleMax} {t('months')}</span>
              </div>
            </div>

            <div className="flex flex-col items-center shrink-0 bg-white rounded-xl p-2.5 border border-[#D4DDD1] min-w-[64px]">
              <span className="text-xl font-extrabold font-display tabular-nums leading-none" style={{ color: dscrColor }}>
                {m.breakEvenMonths === 999 ? 'N/A' : m.breakEvenMonths}
              </span>
              <span className="text-[9px] font-bold text-[#4C616C] uppercase mt-1">{t('months')}</span>
            </div>
          </div>

          <div className="flex items-start gap-2 bg-white rounded-xl p-2.5 border border-[#E5E9EB]">
            <TrendingUp className="w-4 h-4 text-[#185E20] shrink-0 mt-0.5" />
            <span className="text-[11px] font-medium text-[#41493E] leading-snug tabular-nums">
              {m.netMonthlySurplus > emi
                ? lang === 'HI'
                  ? `अधिशेष ₹${formatINR(m.netMonthlySurplus)} > EMI ₹${formatINR(emi)} — ऋण सुरक्षित`
                  : lang === 'GU'
                  ? `સરપ્લસ ₹${formatINR(m.netMonthlySurplus)} > EMI ₹${formatINR(emi)} — લોન સુરક્ષિત`
                  : `Surplus ₹${formatINR(m.netMonthlySurplus)} > EMI ₹${formatINR(emi)} — Loan is serviceable`
                : lang === 'HI'
                ? `अधिशेष ₹${formatINR(m.netMonthlySurplus)} ≤ EMI ₹${formatINR(emi)} — आय बढ़ाएं या लागत घटाएं`
                : lang === 'GU'
                ? `સરપ્લસ ₹${formatINR(m.netMonthlySurplus)} ≤ EMI ₹${formatINR(emi)} — આવક વધારો અથવા ખર્ચ ઘટાડો`
                : `Surplus ₹${formatINR(m.netMonthlySurplus)} ≤ EMI ₹${formatINR(emi)} — Increase sales or reduce costs`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
