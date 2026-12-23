import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Calendar, Info } from 'lucide-react';
import type { AllocationLineItem, RepaymentEntry } from './utils/financialEngine';

export type { RepaymentEntry };

interface RepaymentScheduleProps {
  schedule: RepaymentEntry[];
  totalLoan: number;
  totalProjectSize: number;
  interestRate: number;
  tenureMonths: number;
  gracePeriodMonths: number;
  capexAmount: number;
  opexAmount: number;
  capexPercent: number;
  opexPercent: number;
  allocationBreakdown?: AllocationLineItem[];
  language: 'EN' | 'HI' | 'GU';
}

const LABELS: Record<string, Record<string, string>> = {
  title: {
    EN: 'Quarterly Repayment & Moratorium Schedule',
    HI: 'त्रैमासिक पुनर्भुगतान एवं ऋण स्थगन अनुसूची',
    GU: 'ત્રિમાસિક ચુકવણી અને મોરેટોરિયમ શેડ્યૂલ',
  },
  quarter: { EN: 'Quarter', HI: 'तिमाही', GU: 'ત્રિમાસ' },
  principal: { EN: 'Principal', HI: 'मूलधन', GU: 'મૂળધન' },
  interest: { EN: 'Interest', HI: 'ब्याज', GU: 'વ્યાજ' },
  total: { EN: 'Total', HI: 'कुल', GU: 'કુલ' },
  balance: { EN: 'Balance', HI: 'शेष राशि', GU: 'બાકી' },
  moratorium: { EN: 'Grace', HI: 'स्थगन', GU: 'મોરેટો.' },
  repayment: { EN: 'P+I', HI: 'किस्त', GU: 'હપ્તો' },
  allocationTitle: {
    EN: 'Fund Allocation (100% Project Cost)',
    HI: 'निधि आवंटन (100% परियोजना लागत)',
    GU: 'ભંડોળ ફાળવણી (100% પ્રોજેક્ટ ખર્ચ)',
  },
  capex: { EN: 'CapEx (Fixed Assets)', HI: 'पूंजीगत व्यय (संपत्ति)', GU: 'મૂડી ખર્ચ (મિલકત)' },
  opex: { EN: 'OpEx (Working Capital)', HI: 'कार्यशील पूंजी', GU: 'કાર્યકારી મૂડી' },
  showAll: { EN: 'Show Full Schedule', HI: 'पूरी अनुसूची दिखाएं', GU: 'પૂરું શેડ્યૂલ બતાવો' },
  collapse: { EN: 'Collapse Schedule', HI: 'अनुसूची छुपाएं', GU: 'શેડ્યૂલ છુપાવો' },
  totalInterest: { EN: 'Total Interest Payable', HI: 'कुल देय ब्याज', GU: 'કુલ ચૂકવવાપાત્ર વ્યાજ' },
  totalOutflow: { EN: 'Total Repayment (P + I)', HI: 'कुल पुनर्भुगतान (मूलधन + ब्याज)', GU: 'કુલ ચુકવણી (મૂળધન + વ્યાજ)' },
  graceLegend: {
    EN: 'Yellow rows = Moratorium (interest only)',
    HI: 'पीली पंक्तियाँ = स्थगन अवधि (केवल ब्याज)',
    GU: 'પીળી હરોળ = મોરેટોરિયમ (ફક્ત વ્યાજ)',
  },
};

const formatINR = (val: number) =>
  new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(val);

export default function RepaymentSchedule({
  schedule,
  totalLoan,
  totalProjectSize,
  interestRate,
  tenureMonths,
  gracePeriodMonths,
  capexAmount,
  opexAmount,
  capexPercent,
  opexPercent,
  allocationBreakdown = [],
  language,
}: RepaymentScheduleProps) {
  const [expanded, setExpanded] = useState(false);
  const lang = language || 'EN';
  const t = (key: string) => LABELS[key]?.[lang] || LABELS[key]?.EN || key;

  if (!schedule || schedule.length === 0) return null;

  const totalInterestPayable = schedule.reduce((sum, q) => sum + q.interestPaid, 0);
  const displaySchedule = expanded ? schedule : schedule.slice(0, 6);

  return (
    <div className="bg-white rounded-2xl shadow-[0_2px_16px_rgba(16,24,40,0.05)] border border-[#E2E6E8] flex flex-col overflow-hidden print-break-inside-avoid">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-[#E6E8E9] bg-[#F8FAFB] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Calendar className="w-4 h-4 text-[#185E20] shrink-0" />
          <h3 className="text-sm font-bold text-[#185E20] leading-snug">{t('title')}</h3>
        </div>
        <span className="text-[11px] font-bold text-[#344954] bg-[#E8ECEE] px-2.5 py-0.5 rounded-full shrink-0 whitespace-nowrap">
          {interestRate}% · {tenureMonths}mo · {gracePeriodMonths}mo grace
        </span>
      </div>

      <div className="p-4 flex flex-col gap-4">
        {/* Itemized Fund Allocation (100% of Total Project Cost) */}
        <div className="bg-[#F8FAFB] rounded-xl p-3.5 border border-[#D4DDD1] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-[#191C1D]">{t('allocationTitle')}</h4>
            <span className="text-xs font-extrabold text-[#185E20] tabular-nums">
              ₹{formatINR(totalProjectSize)}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="h-2.5 w-full flex rounded-full overflow-hidden bg-[#E5E9EB]">
              <div
                className="bg-[#185E20] h-full transition-all duration-300"
                style={{ width: `${capexPercent}%` }}
              />
              <div
                className="bg-[#F5A800] h-full transition-all duration-300"
                style={{ width: `${opexPercent}%` }}
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px]">
              <span className="text-[#0C5216] font-bold flex items-center gap-1.5 tabular-nums">
                <span className="w-2 h-2 rounded-full bg-[#185E20] shrink-0" />
                {t('capex')}: ₹{formatINR(capexAmount)} ({capexPercent}%)
              </span>
              <span className="text-[#6B4A00] font-bold flex items-center gap-1.5 tabular-nums">
                <span className="w-2 h-2 rounded-full bg-[#F5A800] shrink-0" />
                {t('opex')}: ₹{formatINR(opexAmount)} ({opexPercent}%)
              </span>
            </div>
          </div>

          {allocationBreakdown.length > 0 && (
            <div className="pt-2.5 border-t border-[#E1E6E2] grid grid-cols-1 gap-1.5">
              {allocationBreakdown.map((item, idx) => (
                <div key={idx} className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-[#41493E] flex items-center gap-1.5 min-w-0">
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        item.category === 'CAPEX' ? 'bg-[#185E20]' : 'bg-[#F5A800]'
                      }`}
                    />
                    <span className="truncate">
                      {lang === 'HI' ? item.labelHi : lang === 'GU' ? item.labelGu : item.label}
                    </span>
                  </span>
                  <span className="font-semibold text-[#191C1D] whitespace-nowrap tabular-nums">
                    ₹{formatINR(item.amount)}{' '}
                    <span className="text-[#6D767B] font-normal">({item.percent}%)</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quarterly Repayment Table (5 crisp columns — fits comfortably in sidebar) */}
        <div className="space-y-1.5">
          <div className="overflow-x-auto rounded-xl border border-[#DCE2DE]">
            <table className="w-full text-[11px] border-collapse">
              <thead>
                <tr className="bg-[#F2F4F5] border-b border-[#DCE2DE]">
                  <th className="text-left px-2.5 py-2 font-bold text-[#41493E] whitespace-nowrap">
                    {t('quarter')}
                  </th>
                  <th className="text-right px-2 py-2 font-bold text-[#41493E] whitespace-nowrap">
                    {t('principal')}
                  </th>
                  <th className="text-right px-2 py-2 font-bold text-[#41493E] whitespace-nowrap">
                    {t('interest')}
                  </th>
                  <th className="text-right px-2 py-2 font-bold text-[#41493E] whitespace-nowrap">
                    {t('total')}
                  </th>
                  <th className="text-right px-2.5 py-2 font-bold text-[#41493E] whitespace-nowrap">
                    {t('balance')}
                  </th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {displaySchedule.map((entry) => {
                  const pct = totalLoan > 0 ? Math.max(0, Math.min(100, (entry.balance / totalLoan) * 100)) : 0;
                  const isGrace = entry.type === 'MORATORIUM';
                  return (
                    <tr
                      key={entry.quarter}
                      className={`border-b last:border-b-0 border-[#ECEEEF] transition-colors ${
                        isGrace
                          ? 'bg-[#FFF8E1] hover:bg-[#FFF2C2]'
                          : 'bg-white hover:bg-[#F8FAFB]'
                      }`}
                    >
                      <td className="px-2.5 py-2 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-[#191C1D]">Q{entry.quarter}</span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full leading-none ${
                              isGrace
                                ? 'bg-[#FFE082] text-[#5C4300]'
                                : 'bg-[#D7EFD8] text-[#0C5216]'
                            }`}
                          >
                            {isGrace ? t('moratorium') : t('repayment')}
                          </span>
                        </div>
                      </td>
                      <td className="px-2 py-2 text-right font-medium text-[#191C1D] whitespace-nowrap">
                        {entry.principalPaid === 0 ? '—' : `₹${formatINR(entry.principalPaid)}`}
                      </td>
                      <td className="px-2 py-2 text-right font-medium text-[#694D00] whitespace-nowrap">
                        ₹{formatINR(entry.interestPaid)}
                      </td>
                      <td className="px-2 py-2 text-right font-bold text-[#185E20] whitespace-nowrap">
                        ₹{formatINR(entry.totalPayment ?? entry.principalPaid + entry.interestPaid)}
                      </td>
                      <td className="px-2.5 py-2 text-right whitespace-nowrap">
                        <div className="flex flex-col items-end gap-0.5">
                          <span className="font-bold text-[#191C1D]">₹{formatINR(entry.balance)}</span>
                          <div className="h-1 w-12 bg-[#E5E9EB] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#185E20] rounded-full transition-all duration-300"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[10px] text-[#6B4A00] px-1">{t('graceLegend')}</p>
        </div>

        {/* Expand / Collapse Toggle */}
        {schedule.length > 6 && (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#185E20] bg-[#F1F8F1] hover:bg-[#E1F1E2] border border-[#C5E1C6] py-2 rounded-xl transition-colors cursor-pointer"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            <span>
              {expanded ? t('collapse') : `${t('showAll')} (${schedule.length} quarters)`}
            </span>
          </button>
        )}

        {/* Total Summary */}
        <div className="bg-[#F4F6F7] rounded-xl px-3.5 py-2.5 border border-[#D7DDD9] space-y-1.5 tabular-nums">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#41493E]">
              <Info className="w-3.5 h-3.5 text-[#4C616C] shrink-0" />
              <span>{t('totalInterest')}</span>
            </div>
            <span className="text-sm font-extrabold text-[#694D00] font-display whitespace-nowrap">
              ₹{formatINR(totalInterestPayable)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-[#4C616C] font-medium">{t('totalOutflow')}</span>
            <span className="font-bold text-[#191C1D] whitespace-nowrap">
              ₹{formatINR(totalLoan + totalInterestPayable)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
