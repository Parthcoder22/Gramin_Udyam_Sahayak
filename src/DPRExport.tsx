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

const formatINR = (val: number) =>
  new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(val);

const today = () =>
  new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });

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
  const totalInterest = (repaymentSchedule || []).reduce((s, q) => s + q.interestPaid, 0);

  return (
    <div id="dpr-export-container" className="dpr-container hidden print:block">
      {/* ═══════════════ PAGE 1: COVER PAGE ═══════════════ */}
      <div className="dpr-page">
        <div className="dpr-cover">
          <div className="dpr-cover-header">
            <p className="dpr-cover-govt">Government of India</p>
            <p className="dpr-cover-ministry">Concessional Credit & Rural Enterprise Advisory</p>
            <hr className="dpr-hr" />
            <h1 className="dpr-cover-title">DETAILED PROJECT REPORT</h1>
            <p className="dpr-cover-subtitle">(Prepared under {fs.activeScheme})</p>
          </div>

          <div className="dpr-cover-body">
            <table className="dpr-cover-table">
              <tbody>
                <tr><td className="dpr-label">Project Title</td><td className="dpr-value">{businessCategory} Enterprise Unit</td></tr>
                <tr><td className="dpr-label">Applicant</td><td className="dpr-value">{applicantName || 'Rural Micro-Entrepreneur'}</td></tr>
                <tr><td className="dpr-label">Location</td><td className="dpr-value">{location}</td></tr>
                <tr><td className="dpr-label">Scheme</td><td className="dpr-value">{fs.activeScheme}</td></tr>
                <tr><td className="dpr-label">Total Project Cost</td><td className="dpr-value">₹{formatINR(fs.totalProjectSize)}</td></tr>
                <tr><td className="dpr-label">Report Language</td><td className="dpr-value">{language === 'HI' ? 'Hindi (हिंदी)' : language === 'GU' ? 'Gujarati (ગુજરાતી)' : 'English'}</td></tr>
                <tr><td className="dpr-label">Date of Preparation</td><td className="dpr-value">{today()}</td></tr>
              </tbody>
            </table>
          </div>

          <div className="dpr-cover-footer">
            <p>Prepared using <strong>Gramin Udyam Sahayak</strong> AI Advisory Portal</p>
            <p className="dpr-disclaimer">Hyper-Local Business Feasibility & Concessional Financial Structuring Plan</p>
          </div>
        </div>
      </div>

      {/* ═══════════════ PAGE 2: APPLICANT PROFILE & FINANCIAL STRUCTURING ═══════════════ */}
      <div className="dpr-page">
        <h2 className="dpr-section-title">1. Applicant Profile & Financial Structuring</h2>

        <h3 className="dpr-subsection">1.1 Applicant Information</h3>
        <table className="dpr-table">
          <tbody>
            <tr><td className="dpr-label">Full Name</td><td>{applicantName || '—'}</td></tr>
            <tr><td className="dpr-label">Mobile (Aadhaar-Linked)</td><td>+91 {contactNumber || '—'}</td></tr>
            <tr><td className="dpr-label">Location (Village / Block / District)</td><td>{location}</td></tr>
            <tr><td className="dpr-label">Proposed Business Category</td><td>{businessCategory}</td></tr>
          </tbody>
        </table>

        <h3 className="dpr-subsection">1.2 Loan Structuring Summary</h3>
        <table className="dpr-table">
          <tbody>
            <tr><td className="dpr-label">Total Project Cost (100%)</td><td className="dpr-value-bold">₹{formatINR(fs.totalProjectSize)}</td></tr>
            <tr><td className="dpr-label">Borrower Margin Contribution (Required)</td><td>₹{formatINR(fs.effectiveContribution)}{fs.equityShortfall > 0 ? ` (includes ₹${formatINR(fs.equityShortfall)} cap adjustment)` : ' (10%)'}</td></tr>
            <tr><td className="dpr-label">Concessional Loan Amount (90% capped)</td><td className="dpr-value-bold">₹{formatINR(fs.maxLoanEligibility)}</td></tr>
            <tr><td className="dpr-label">Active Scheme</td><td>{fs.activeScheme}</td></tr>
            <tr><td className="dpr-label">Interest Rate</td><td>{fs.interestRate}% per annum (reducing balance)</td></tr>
            <tr><td className="dpr-label">Tenure</td><td>{fs.tenureMonths} months ({Math.round(fs.tenureMonths / 12)} years)</td></tr>
            <tr><td className="dpr-label">Moratorium Period</td><td>{fs.gracePeriodMonths} months (Interest only: ₹{formatINR(fs.moratoriumMonthlyInterest)}/mo)</td></tr>
            <tr><td className="dpr-label">Quarterly Installment (Post-Moratorium)</td><td className="dpr-value-bold">₹{formatINR(fs.quarterlyInstallment)} / quarter</td></tr>
            <tr><td className="dpr-label">Monthly EMI Equivalent</td><td>₹{formatINR(fs.estimatedEMI)} / month</td></tr>
          </tbody>
        </table>

        <h3 className="dpr-subsection">1.3 Itemized Fund Allocation (100% of Project Cost)</h3>
        <table className="dpr-table">
          <thead>
            <tr>
              <th>Line Item</th>
              <th>Type</th>
              <th>Share</th>
              <th>Amount (₹)</th>
            </tr>
          </thead>
          <tbody>
            {fs.allocationBreakdown.map((item, idx) => (
              <tr key={idx}>
                <td>{item.label}</td>
                <td>{item.category === 'CAPEX' ? 'Capital Expenditure' : 'Working Capital'}</td>
                <td>{item.percent}%</td>
                <td>₹{formatINR(item.amount)}</td>
              </tr>
            ))}
            <tr>
              <td className="dpr-label">Total (CapEx {fs.capexPercent}% / OpEx {fs.opexPercent}%)</td>
              <td>—</td>
              <td><strong>100%</strong></td>
              <td className="dpr-value-bold">₹{formatINR(fs.totalProjectSize)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* ═══════════════ PAGE 3: FEASIBILITY REPORT ═══════════════ */}
      <div className="dpr-page">
        <h2 className="dpr-section-title">2. Hyper-Local Feasibility Report</h2>

        <h3 className="dpr-subsection">2.1 Market Reach Assessment</h3>
        <table className="dpr-table">
          <tbody>
            <tr><td className="dpr-label">Estimated Local Customers</td><td>{fr.marketReach?.estimatedCustomers?.toLocaleString('en-IN') || '1,250'}+</td></tr>
            <tr><td className="dpr-label">Catchment Radius</td><td>{fr.marketReach?.catchmentRadiusKm || 5} km</td></tr>
            <tr>
              <td className="dpr-label">Primary Distribution Channels</td>
              <td>{(fr.marketReach?.distributionChannels || ['Local Direct Sales']).join('; ')}</td>
            </tr>
          </tbody>
        </table>

        <h3 className="dpr-subsection">2.2 Opportunity Analysis</h3>
        <ol className="dpr-list">
          {(fr.opportunityAnalysis || ['High regional demand']).map((opp, idx) => (
            <li key={idx}>{opp}</li>
          ))}
        </ol>

        <h3 className="dpr-subsection">2.3 SWOT Analysis</h3>
        <table className="dpr-table dpr-swot-table">
          <thead><tr><th>Strengths</th><th>Weaknesses</th></tr></thead>
          <tbody>
            <tr>
              <td><ul>{(fr.swotAnalysis?.strengths || ['Local resources']).map((s, i) => <li key={i}>{s}</li>)}</ul></td>
              <td><ul>{(fr.swotAnalysis?.weaknesses || ['Infrastructure gaps']).map((w, i) => <li key={i}>{w}</li>)}</ul></td>
            </tr>
          </tbody>
          <thead><tr><th>Opportunities</th><th>Threats</th></tr></thead>
          <tbody>
            <tr>
              <td><ul>{(fr.swotAnalysis?.opportunities || ['Market growth']).map((o, i) => <li key={i}>{o}</li>)}</ul></td>
              <td><ul>{(fr.swotAnalysis?.threats || ['Competition']).map((t, i) => <li key={i}>{t}</li>)}</ul></td>
            </tr>
          </tbody>
        </table>

        <h3 className="dpr-subsection">2.4 Localized Threats & Risk Assessment</h3>
        <table className="dpr-table">
          <thead><tr><th>Risk</th><th>Description</th><th>Severity</th></tr></thead>
          <tbody>
            {(fr.localRisks || []).map((r, idx) => (
              <tr key={idx}>
                <td className="dpr-label">{r.title}</td>
                <td>{r.description}</td>
                <td><strong>{r.severity}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3 className="dpr-subsection">2.5 Competitor Mapping & Product Market Value</h3>
        <table className="dpr-table">
          <tbody>
            <tr><td className="dpr-label">Competitor Density</td><td>{fr.competitorMapping?.densityIndex || 'LOW'}</td></tr>
            <tr><td className="dpr-label">Block Assessment</td><td>{fr.competitorMapping?.summary || 'Manageable competition'}</td></tr>
            <tr><td className="dpr-label">Suggested Pricing Benchmark</td><td>{fr.pricingStrategy?.benchmarkPrice || '—'} {fr.pricingStrategy?.suggestedPriceUnit || ''}</td></tr>
            <tr><td className="dpr-label">Regional Local Average</td><td>{fr.pricingStrategy?.localAvg || '—'}</td></tr>
          </tbody>
        </table>

        {ragSources.length > 0 && (
          <p className="dpr-note">Knowledge Base References (RAG): {ragSources.join(', ')}</p>
        )}
      </div>

      {/* ═══════════════ PAGE 4: REPAYMENT SCHEDULE ═══════════════ */}
      <div className="dpr-page">
        <h2 className="dpr-section-title">3. Quarterly Repayment Schedule</h2>
        <p className="dpr-note">
          Moratorium Period: {fs.gracePeriodMonths} months (interest-only). Post-moratorium: Reducing-balance quarterly installments.
          Total Interest Payable: ₹{formatINR(totalInterest)} | Total Repayment: ₹{formatINR(fs.maxLoanEligibility + totalInterest)}.
        </p>

        <table className="dpr-table dpr-repayment-table">
          <thead>
            <tr>
              <th>Quarter</th>
              <th>Type</th>
              <th>Principal (₹)</th>
              <th>Interest (₹)</th>
              <th>Total (₹)</th>
              <th>Balance (₹)</th>
            </tr>
          </thead>
          <tbody>
            {(repaymentSchedule || []).map((entry) => (
              <tr key={entry.quarter} className={entry.type === 'MORATORIUM' ? 'dpr-moratorium-row' : ''}>
                <td>Q{entry.quarter}</td>
                <td>{entry.type === 'MORATORIUM' ? 'Moratorium' : 'Repayment'}</td>
                <td>{entry.principalPaid === 0 ? '—' : formatINR(entry.principalPaid)}</td>
                <td>{formatINR(entry.interestPaid)}</td>
                <td>{formatINR(entry.totalPayment ?? entry.principalPaid + entry.interestPaid)}</td>
                <td>{formatINR(entry.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ═══════════════ PAGE 5: VIABILITY & UNIT ECONOMICS ═══════════════ */}
      <div className="dpr-page">
        <h2 className="dpr-section-title">4. Enterprise Viability & Operational Costs</h2>

        <h3 className="dpr-subsection">4.1 Monthly Unit Economics</h3>
        <table className="dpr-table">
          <tbody>
            <tr><td className="dpr-label">Estimated Monthly Revenue</td><td className="dpr-value-bold">₹{formatINR(vm.estimatedMonthlyRevenue)}</td></tr>
            <tr><td className="dpr-label">Estimated Monthly Operating Expenses</td><td>₹{formatINR(vm.estimatedMonthlyExpenses)}</td></tr>
            <tr><td className="dpr-label">Net Monthly Surplus</td><td className="dpr-value-bold">₹{formatINR(vm.netMonthlySurplus)}</td></tr>
            <tr><td className="dpr-label">Monthly EMI Equivalent</td><td>₹{formatINR(fs.estimatedEMI)}</td></tr>
          </tbody>
        </table>

        <h3 className="dpr-subsection">4.2 Itemized Monthly Operational Cost Breakdown</h3>
        <table className="dpr-table">
          <thead><tr><th>Expense Head</th><th>Estimated Monthly Cost (₹)</th></tr></thead>
          <tbody>
            {vm.monthlyExpenseBreakdown.map((item, idx) => (
              <tr key={idx}>
                <td className="dpr-label">{item.label}</td>
                <td>₹{formatINR(item.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h3 className="dpr-subsection">4.3 Debt Service Coverage Ratio (DSCR) & Break-Even</h3>
        <table className="dpr-table">
          <tbody>
            <tr><td className="dpr-label">DSCR Value</td><td className="dpr-value-bold">{vm.dscr.toFixed(2)}</td></tr>
            <tr><td className="dpr-label">Viability Rating</td><td className="dpr-value-bold">{vm.viabilityRating}</td></tr>
            <tr><td className="dpr-label">Break-Even Period (incl. interest proxy)</td><td>{vm.breakEvenMonths === 999 ? 'Not reachable at current margin' : `${vm.breakEvenMonths} months`}</td></tr>
          </tbody>
        </table>
      </div>

      {/* ═══════════════ PAGE 6: DECLARATION & BANK CHECKLIST ═══════════════ */}
      <div className="dpr-page">
        <h2 className="dpr-section-title">5. Declaration & Bank Sanction Checklist</h2>

        <h3 className="dpr-subsection">5.1 Bank Sanction Checklist</h3>
        <table className="dpr-table">
          <thead><tr><th>Sr.</th><th>Document / Verification Item</th><th>Status</th></tr></thead>
          <tbody>
            <tr><td>1</td><td>Aadhaar Card (Original + Photocopy)</td><td>☐</td></tr>
            <tr><td>2</td><td>PAN Card / Form 60</td><td>☐</td></tr>
            <tr><td>3</td><td>Bank Passbook / Statement (6 months)</td><td>☐</td></tr>
            <tr><td>4</td><td>Passport-size Photographs (3 nos.)</td><td>☐</td></tr>
            <tr><td>5</td><td>Caste / Category Certificate (if applicable)</td><td>☐</td></tr>
            <tr><td>6</td><td>Project Site Verification by Field Officer</td><td>☐</td></tr>
            <tr><td>7</td><td>Quotation from Equipment / Machinery Supplier</td><td>☐</td></tr>
            <tr><td>8</td><td>EDP / Skill Training Certificate</td><td>☐</td></tr>
            <tr><td>9</td><td>Margin Money Receipt / Proof of Contribution</td><td>☐</td></tr>
            <tr><td>10</td><td>NOC from Local Body / Gram Panchayat (if required)</td><td>☐</td></tr>
          </tbody>
        </table>

        <h3 className="dpr-subsection">5.2 Applicant's Declaration</h3>
        <div className="dpr-declaration">
          <p>
            I, <strong>{applicantName || '___________________________'}</strong>, hereby declare that the information
            provided in this Detailed Project Report is true and correct to the best of my knowledge.
          </p>
          <div className="dpr-signature-block">
            <div><p>Date: {today()}</p><p>Place: {location}</p></div>
            <div><p className="dpr-sig-line">_____________________________</p><p>Signature of Applicant</p></div>
          </div>
        </div>

        <h3 className="dpr-subsection">5.3 Recommending Officer</h3>
        <div className="dpr-declaration">
          <div className="dpr-signature-block">
            <div>
              <p>Name: _____________________________</p>
              <p>Designation: _____________________________</p>
              <p>Office: District Industries Centre (DIC) / SCA / Bank Branch</p>
            </div>
            <div><p className="dpr-sig-line">_____________________________</p><p>Signature & Seal</p></div>
          </div>
        </div>

        <div className="dpr-footer-note">
          <p>Generated by <strong>Gramin Udyam Sahayak</strong> AI-powered advisory platform on {today()}.</p>
          <p>National Rural Credit Helpline: 1800-180-1111</p>
        </div>
      </div>
    </div>
  );
}
