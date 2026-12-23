// =============================================================================
// Gramin Udyam Sahayak – Runtime RAG Advisory & Conversational Advisor Routes
// Endpoints: POST /api/generate-advisory, POST /api/advisor-chat
// Deterministic Financial Engine + pgvector RAG + Live Hyper-Local APIs + Gemini
// =============================================================================

import { Router } from 'express';
import path from 'path';
import https from 'https';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from '@google/genai';
import { pipeline, env } from '@xenova/transformers';
import dotenv from 'dotenv';
import {
  CATEGORY_COMMODITY_MAP,
  fetchMandiPrices,
  fetchNearbyBusinesses,
  geocodeLocation,
} from './localdata.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const MODELS_DIR = path.resolve(ROOT_DIR, 'models');

env.localModelPath = MODELS_DIR;
env.allowRemoteModels = false;

const router = Router();

// ── Resilient Fetch Helper (30s Timeout) ─────────────────────────────────────
function resilientFetch(url, options = {}) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const headers = {};
    if (options.headers) {
      new Headers(options.headers).forEach((v, k) => {
        headers[k] = v;
      });
    }

    const req = https.request(
      {
        protocol: parsedUrl.protocol,
        hostname: parsedUrl.hostname,
        port: parsedUrl.port || 443,
        path: parsedUrl.pathname + parsedUrl.search,
        method: options.method || 'GET',
        headers,
        timeout: 30000,
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const bodyBuffer = Buffer.concat(chunks);
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 300,
            status: res.statusCode,
            statusText: res.statusMessage,
            headers: new Headers(res.headers),
            json: async () => JSON.parse(bodyBuffer.toString('utf8')),
            text: async () => bodyBuffer.toString('utf8'),
          });
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error('resilientFetch timeout (30s exceeded)')));
    req.on('error', reject);
    if (options.body) req.write(options.body);
    req.end();
  });
}

// ── Environment & Clients ────────────────────────────────────────────────────
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY =
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.SUPABASE_PUBLISHABLE_KEY;

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

let supabase = null;
if (SUPABASE_URL && SUPABASE_KEY) {
  supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false },
    global: { fetch: resilientFetch },
  });
}

let genai = null;
if (GEMINI_API_KEY) {
  genai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
}

// Verified Gemini model fallback list available on this API key
const GENERATION_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-3.5-flash',
  'gemini-3.6-flash',
  'gemini-3.8-flash',
  'gemini-flash-latest',
];
const TARGET_EMBEDDING_DIM = 768;

// ── Deterministic Sector Benchmarks (harmonized with src/utils/financialEngine.ts) ─
const SECTOR_REVENUE_BENCHMARKS = {
  'Dairy & Livestock': { monthlyRevenuePerLakh: 9500, operatingExpenseRatio: 0.62 },
  'Handloom & Textiles': { monthlyRevenuePerLakh: 7800, operatingExpenseRatio: 0.58 },
  'Grocery & Retail': { monthlyRevenuePerLakh: 24000, operatingExpenseRatio: 0.84 },
  'Agro-Processing': { monthlyRevenuePerLakh: 11500, operatingExpenseRatio: 0.66 },
  'Handicrafts': { monthlyRevenuePerLakh: 6800, operatingExpenseRatio: 0.50 },
  'Bakery & Food Processing': { monthlyRevenuePerLakh: 13500, operatingExpenseRatio: 0.65 },
  'Soap & Home Care': { monthlyRevenuePerLakh: 12000, operatingExpenseRatio: 0.64 },
  'Tailoring & Garments': { monthlyRevenuePerLakh: 10500, operatingExpenseRatio: 0.54 },
  default: { monthlyRevenuePerLakh: 9000, operatingExpenseRatio: 0.62 },
};

// ── Structured Sector Offline Defaults (nested feasibilityReport format) ─────
const SECTOR_OFFLINE_DEFAULTS = {
  'Dairy & Livestock': {
    marketReach: {
      estimatedCustomers: 1250,
      catchmentRadiusKm: 6,
      distributionChannels: ['Local Milk Cooperatives', 'Direct Household Delivery', 'Block Sweet Shops & Tea Stalls'],
    },
    opportunityAnalysis: [
      'Consistent daily demand for fresh, chilled milk and curd within a 6 km radius.',
      'Eligible for PMFME 35% credit-linked subsidy on bulk milk coolers and processing units.',
      'Value-added paneer, buttermilk, and desi ghee boost gross margins by 25–35%.',
    ],
    swotAnalysis: {
      strengths: ['Local fodder availability & livestock skills', 'Daily recurring cash-flow cycle'],
      weaknesses: ['Power cuts affecting chilling units', 'High summer veterinary costs'],
      opportunities: ['Direct tie-ups with dairy cooperatives', 'Subsidized Pashu Kisan Credit & insurance'],
      threats: ['Summer yield drops & heat stress', 'Single-buyer cooperative price dependency'],
    },
    localRisks: [
      { title: 'Water & Heat Stress', description: 'Summer water scarcity reduces cattle milk output by 15–20%.', severity: 'HIGH' },
      { title: 'Cold Chain Failure', description: 'Frequent power outages without backup cause spoilage.', severity: 'HIGH' },
      { title: 'Fodder Price Volatility', description: 'Dry fodder rates spike before monsoon harvests.', severity: 'MEDIUM' },
    ],
    competitorMapping: {
      densityIndex: 'LOW',
      summary: 'Mostly unorganized milk vendors in the block; organized hygienic chilling creates a strong moat.',
    },
    pricingStrategy: {
      suggestedPriceUnit: '₹ / Liter',
      benchmarkPrice: '₹55–62',
      localAvg: '₹50 / Liter',
    },
    alternatives: [
      { category: 'Agro-Processing', reason: 'Lower spoilage risk using local grain supply with PMFME subsidy.' },
      { category: 'Bakery & Food Processing', reason: 'Higher unit margin supplying village shops and schools.' },
    ],
  },
  'Handloom & Textiles': {
    marketReach: {
      estimatedCustomers: 900,
      catchmentRadiusKm: 8,
      distributionChannels: ['State Handloom Emporiums', 'Weekly Village Haats', 'Regional Festival Exhibitions'],
    },
    opportunityAnalysis: [
      'Growing regional demand for breathable cotton, Khadi, and ethnic festive wear.',
      'Access to NHDP yarn subsidies and Mudra/NBCFDC interest concessions.',
      'Group marketing via SHG clusters cuts middleman commissions.',
    ],
    swotAnalysis: {
      strengths: ['Traditional artisan weaving skills', 'Low fixed machinery depreciation'],
      weaknesses: ['Limited modern dyeing & finishing setup', 'Working capital locked in inventory'],
      opportunities: ['Government e-Marketplace (GeM) onboarding', 'Direct bulk orders for school/event wear'],
      threats: ['Cheap powerloom synthetic substitutes', 'Seasonal cotton yarn price swings'],
    },
    localRisks: [
      { title: 'Yarn Price Volatility', description: 'Sudden yarn cost spikes compress weaving margins.', severity: 'HIGH' },
      { title: 'Single-Trader Dependency', description: 'Relying on one middleman reduces pricing power.', severity: 'MEDIUM' },
    ],
    competitorMapping: {
      densityIndex: 'LOW',
      summary: 'Artisan cluster exists but direct-to-consumer branding remains underserved.',
    },
    pricingStrategy: {
      suggestedPriceUnit: '₹ / Piece',
      benchmarkPrice: '₹850–1,250',
      localAvg: '₹760 / Piece',
    },
    alternatives: [
      { category: 'Tailoring & Garments', reason: 'Faster cash turnaround with custom local stitching demand.' },
      { category: 'Handicrafts', reason: 'Eligible for ODOP district branding and fair stalls.' },
    ],
  },
  'Grocery & Retail': {
    marketReach: {
      estimatedCustomers: 2100,
      catchmentRadiusKm: 5,
      distributionChannels: ['Walk-in Village Customers', 'WhatsApp Home Delivery', 'Nearby Hamlet Bulk Orders'],
    },
    opportunityAnalysis: [
      'Steady daily FMCG, oil, pulse, and staple demand across neighboring hamlets.',
      'UPI QR & digital ledger apps reduce informal credit defaults.',
      'Bulk sourcing from district APMC mandis improves net margins by 4–6%.',
    ],
    swotAnalysis: {
      strengths: ['High daily inventory turnover', 'Strong roadside community footfall'],
      weaknesses: ['Customer credit (khata) expectations', 'Thin margins on branded FMCG'],
      opportunities: ['Add DigiPay / mini-banking kiosk income', 'Stock high-margin packaged staples'],
      threats: ['Lean-season rural income dips', 'Price competition from highway marts'],
    },
    localRisks: [
      { title: 'Credit Default Risk', description: 'Informal khata dues pile up during lean harvest months.', severity: 'HIGH' },
      { title: 'Perishable Shrinkage', description: 'Moisture and pests spoil unpackaged grains and spices.', severity: 'MEDIUM' },
    ],
    competitorMapping: {
      densityIndex: 'MEDIUM',
      summary: 'Multiple small kirana stores exist; clean stock, fair weighing, and digital payments win loyalty.',
    },
    pricingStrategy: {
      suggestedPriceUnit: 'Gross Margin %',
      benchmarkPrice: '12–18%',
      localAvg: '10% Margin',
    },
    alternatives: [
      { category: 'Agro-Processing', reason: 'Own-milled flour and spices earn higher margins than reselling.' },
      { category: 'Bakery & Food Processing', reason: 'High repeat demand with lower direct kirana saturation.' },
    ],
  },
  'Agro-Processing': {
    marketReach: {
      estimatedCustomers: 1600,
      catchmentRadiusKm: 10,
      distributionChannels: ['APMC Traders & Retailers', 'Direct Farmgate Custom Milling', 'FPO Supply Contracts'],
    },
    opportunityAnalysis: [
      'Direct proximity to local grain, pulse, and oilseed harvests cuts freight costs.',
      'Up to 35% credit-linked capital subsidy under PMFME for micro food enterprises.',
      'Packaged pure spices and cold-pressed oils command 25–40% urban premiums.',
    ],
    swotAnalysis: {
      strengths: ['Farmgate raw material advantage', 'Year-round essential staple demand'],
      weaknesses: ['3-phase power load requirement', 'Lack of moisture-proof storage'],
      opportunities: ['Branded 500g/1kg packs for district towns', 'Cattle-feed sales from milling byproducts'],
      threats: ['Monsoon crop volatility', 'Machinery downtime during peak season'],
    },
    localRisks: [
      { title: 'Seasonal Supply Glut', description: 'Raw material prices swing sharply right after harvest.', severity: 'HIGH' },
      { title: 'Power & Spare Parts', description: 'Outages or mill repairs require trips to district town.', severity: 'MEDIUM' },
    ],
    competitorMapping: {
      densityIndex: 'LOW',
      summary: 'Few hygienic, packaged agro-processing units within a 10 km block catchment.',
    },
    pricingStrategy: {
      suggestedPriceUnit: '₹ / Kg Processed',
      benchmarkPrice: '₹110–140',
      localAvg: '₹98 / Kg',
    },
    alternatives: [
      { category: 'Bakery & Food Processing', reason: 'Uses similar local grains with daily retail turnover.' },
      { category: 'Dairy & Livestock', reason: 'Complements agro-byproduct cattle feed utilization.' },
    ],
  },
  Handicrafts: {
    marketReach: {
      estimatedCustomers: 700,
      catchmentRadiusKm: 10,
      distributionChannels: ['ODOP District Craft Outlets', 'State Craft Melas', 'Corporate / Festive Gifting'],
    },
    opportunityAnalysis: [
      'Direct eligibility for One District One Product (ODOP) marketing support.',
      'Rising urban preference for eco-friendly terracotta, bamboo, and jute items.',
      'Online marketplaces expand reach beyond the local Gram Panchayat.',
    ],
    swotAnalysis: {
      strengths: ['Authentic regional craft heritage', 'Low toxic/environmental footprint'],
      weaknesses: ['Seasonal festive sales spikes', 'Lack of shock-proof shipping boxes'],
      opportunities: ['SHG exhibition stall allotments', 'Bulk institutional gifting contracts'],
      threats: ['Cheap plastic decorative alternatives', 'Raw material disruptions in monsoon'],
    },
    localRisks: [
      { title: 'Monsoon Material Delay', description: 'Heavy rains hamper clay drying and natural fiber sourcing.', severity: 'HIGH' },
      { title: 'Middleman Margin Loss', description: 'Remote intermediaries take 30–40% commissions.', severity: 'MEDIUM' },
    ],
    competitorMapping: {
      densityIndex: 'LOW',
      summary: 'Distinctive craft profile with minimal direct local competition in the block.',
    },
    pricingStrategy: {
      suggestedPriceUnit: '₹ / Article',
      benchmarkPrice: '₹350–550',
      localAvg: '₹310 / Article',
    },
    alternatives: [
      { category: 'Soap & Home Care', reason: 'Higher repeat monthly consumption within the village.' },
      { category: 'Tailoring & Garments', reason: 'Consistent non-seasonal household income.' },
    ],
  },
  'Bakery & Food Processing': {
    marketReach: {
      estimatedCustomers: 1800,
      catchmentRadiusKm: 7,
      distributionChannels: ['Village Tea Stalls & Kiranas', 'School Canteens', 'Direct Fresh Counter Sales'],
    },
    opportunityAnalysis: [
      'Daily demand for fresh bread, rusk, biscuits, and celebration cakes in rural blocks.',
      'Eligible for PMFME micro food-processing subsidy (35% up to ₹10L).',
      'Strong gross margins on packaged rusks and custom birthday cakes.',
    ],
    swotAnalysis: {
      strengths: ['Fast daily cash conversion', 'Simple standardized recipes'],
      weaknesses: ['Short shelf life of fresh bread', 'LPG/electricity oven costs'],
      opportunities: ['Supply contracts with local schools & hostels', 'Millet-based healthy biscuit range'],
      threats: ['Flour and edible oil inflation', 'Branded packaged biscuit competition'],
    },
    localRisks: [
      { title: 'Shelf-Life Spoilage', description: 'Unsold bread loses value after 2–3 days without distribution reach.', severity: 'HIGH' },
      { title: 'Raw Input Inflation', description: 'Sugar, flour, and LPG price spikes erode margins.', severity: 'MEDIUM' },
    ],
    competitorMapping: {
      densityIndex: 'LOW',
      summary: 'Most rural blocks rely on town bakeries; fresh local supply captures immediate loyalty.',
    },
    pricingStrategy: {
      suggestedPriceUnit: '₹ / Pack (400g)',
      benchmarkPrice: '₹40–55',
      localAvg: '₹38 / Pack',
    },
    alternatives: [
      { category: 'Agro-Processing', reason: 'Longer shelf life for dry flour, pulses, and spices.' },
      { category: 'Grocery & Retail', reason: 'Lower energy costs if reliable power/LPG is limited.' },
    ],
  },
  'Soap & Home Care': {
    marketReach: {
      estimatedCustomers: 2200,
      catchmentRadiusKm: 8,
      distributionChannels: ['Block Kirana Shops', 'SHG Door-to-Door Network', 'Weekly Rural Haats'],
    },
    opportunityAnalysis: [
      'Every rural household consumes detergent, dishwash, and floor cleaner monthly.',
      'Low machinery cost fits neatly into both Micro Finance and Term Loan tiers.',
      'Refill-pack pricing undercuts branded MNC sachets while keeping healthy margins.',
    ],
    swotAnalysis: {
      strengths: ['Essential repeat-purchase category', 'Long product shelf life'],
      weaknesses: ['Brand trust takes 3–6 months to build', 'Chemical handling safety needs'],
      opportunities: ['Institutional supply to schools & panchayat offices', 'Herbal/neem rural branding'],
      threats: ['Discount wars from national FMCG brands', 'Edible oil/caustic price swings'],
    },
    localRisks: [
      { title: 'Slow Retail Receivables', description: 'Local shops often pay after selling batch inventory.', severity: 'MEDIUM' },
      { title: 'Input Chemical Volatility', description: 'Oil and surfactant prices fluctuate with crude markets.', severity: 'MEDIUM' },
    ],
    competitorMapping: {
      densityIndex: 'LOW',
      summary: 'Few local rural manufacturers; competition is mainly distant packaged brands.',
    },
    pricingStrategy: {
      suggestedPriceUnit: '₹ / Bar or Liter',
      benchmarkPrice: '₹32–48',
      localAvg: '₹30 / Unit',
    },
    alternatives: [
      { category: 'Grocery & Retail', reason: 'Immediate brand demand with zero manufacturing setup time.' },
      { category: 'Tailoring & Garments', reason: 'Zero raw chemical inventory risk.' },
    ],
  },
  'Tailoring & Garments': {
    marketReach: {
      estimatedCustomers: 1500,
      catchmentRadiusKm: 6,
      distributionChannels: ['Direct Home/Shop Orders', 'School Uniform Contracts', 'Local Boutiques & Haats'],
    },
    opportunityAnalysis: [
      'Steady year-round stitching, alteration, school uniform, and festive demand.',
      'Strong women-led enterprise support and concessional interest options.',
      'Adding readymade kurti/kidswear racks increases revenue per customer.',
    ],
    swotAnalysis: {
      strengths: ['Low inventory spoilage risk', 'High skill-based service margin'],
      weaknesses: ['Income depends on active sewing hours', 'Power outages stall electric machines'],
      opportunities: ['Annual school & Anganwadi uniform tenders', 'Bridal & festive blouse customization'],
      threats: ['Cheap readymade online garments', 'Skilled worker migration to cities'],
    },
    localRisks: [
      { title: 'Seasonal Order Dips', description: 'Orders spike during festivals/weddings and soften mid-quarter.', severity: 'MEDIUM' },
      { title: 'Power Interruption', description: 'Frequent outages disrupt electric machine output.', severity: 'LOW' },
    ],
    competitorMapping: {
      densityIndex: 'MEDIUM',
      summary: 'Basic tailors exist, but fast turnaround and modern finishing remain underserved.',
    },
    pricingStrategy: {
      suggestedPriceUnit: '₹ / Garment',
      benchmarkPrice: '₹280–480',
      localAvg: '₹250 / Garment',
    },
    alternatives: [
      { category: 'Handloom & Textiles', reason: 'Higher batch value via state cooperative procurement.' },
      { category: 'Grocery & Retail', reason: 'More predictable daily turnover in lean wedding seasons.' },
    ],
  },
};

function getOfflineDefault(category) {
  if (SECTOR_OFFLINE_DEFAULTS[category]) {
    return JSON.parse(JSON.stringify(SECTOR_OFFLINE_DEFAULTS[category]));
  }
  const lower = String(category || '').toLowerCase();
  if (lower.includes('dairy') || lower.includes('milk')) return JSON.parse(JSON.stringify(SECTOR_OFFLINE_DEFAULTS['Dairy & Livestock']));
  if (lower.includes('tailor') || lower.includes('garment')) return JSON.parse(JSON.stringify(SECTOR_OFFLINE_DEFAULTS['Tailoring & Garments']));
  if (lower.includes('handloom') || lower.includes('textile')) return JSON.parse(JSON.stringify(SECTOR_OFFLINE_DEFAULTS['Handloom & Textiles']));
  if (lower.includes('bakery') || lower.includes('food')) return JSON.parse(JSON.stringify(SECTOR_OFFLINE_DEFAULTS['Bakery & Food Processing']));
  if (lower.includes('soap') || lower.includes('clean')) return JSON.parse(JSON.stringify(SECTOR_OFFLINE_DEFAULTS['Soap & Home Care']));
  if (lower.includes('grocery') || lower.includes('kirana') || lower.includes('retail')) return JSON.parse(JSON.stringify(SECTOR_OFFLINE_DEFAULTS['Grocery & Retail']));
  if (lower.includes('agro') || lower.includes('mill') || lower.includes('spice')) return JSON.parse(JSON.stringify(SECTOR_OFFLINE_DEFAULTS['Agro-Processing']));
  if (lower.includes('craft') || lower.includes('paper') || lower.includes('potter')) return JSON.parse(JSON.stringify(SECTOR_OFFLINE_DEFAULTS.Handicrafts));
  return JSON.parse(JSON.stringify(SECTOR_OFFLINE_DEFAULTS['Agro-Processing']));
}

// ── Helper: Quarterly Moratorium-Aware Repayment Schedule ────────────────────
function generateRepaymentSchedule(principal, annualRate, tenureMonths, gracePeriodMonths) {
  const schedule = [];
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

function getSectorBenchmark(category) {
  if (SECTOR_REVENUE_BENCHMARKS[category]) return SECTOR_REVENUE_BENCHMARKS[category];
  const lower = String(category || '').toLowerCase();
  if (lower.includes('dairy') || lower.includes('milk')) return SECTOR_REVENUE_BENCHMARKS['Dairy & Livestock'];
  if (lower.includes('tailor') || lower.includes('garment')) return SECTOR_REVENUE_BENCHMARKS['Tailoring & Garments'];
  if (lower.includes('handloom') || lower.includes('textile')) return SECTOR_REVENUE_BENCHMARKS['Handloom & Textiles'];
  if (lower.includes('bakery') || lower.includes('food')) return SECTOR_REVENUE_BENCHMARKS['Bakery & Food Processing'];
  if (lower.includes('soap') || lower.includes('clean')) return SECTOR_REVENUE_BENCHMARKS['Soap & Home Care'];
  if (lower.includes('grocery') || lower.includes('kirana') || lower.includes('retail')) return SECTOR_REVENUE_BENCHMARKS['Grocery & Retail'];
  if (lower.includes('agro') || lower.includes('mill') || lower.includes('spice')) return SECTOR_REVENUE_BENCHMARKS['Agro-Processing'];
  if (lower.includes('craft') || lower.includes('potter') || lower.includes('paper')) return SECTOR_REVENUE_BENCHMARKS.Handicrafts;
  return SECTOR_REVENUE_BENCHMARKS.default;
}

function calculateViabilityMetrics(totalProjectSize, businessCategory, calculatedEMI, totalInterestPayable) {
  const benchmark = getSectorBenchmark(businessCategory);
  const projectLakhs = totalProjectSize / 100000;
  const estimatedMonthlyRevenue = Math.round(projectLakhs * benchmark.monthlyRevenuePerLakh);
  const estimatedMonthlyExpenses = Math.round(estimatedMonthlyRevenue * benchmark.operatingExpenseRatio);
  const netMonthlySurplus = estimatedMonthlyRevenue - estimatedMonthlyExpenses;
  const dscr = calculatedEMI > 0 ? parseFloat((netMonthlySurplus / calculatedEMI).toFixed(2)) : 0;
  const capitalToRecover = totalProjectSize + Math.round(totalInterestPayable * 0.5);
  const breakEvenMonths = netMonthlySurplus > 0 ? Math.ceil(capitalToRecover / netMonthlySurplus) : 999;
  const viabilityRating = dscr >= 1.5 ? 'STRONG' : dscr >= 1.0 ? 'MODERATE' : 'WEAK';
  return { estimatedMonthlyRevenue, estimatedMonthlyExpenses, netMonthlySurplus, dscr, breakEvenMonths, viabilityRating };
}

function padTo768(vector) {
  if (!vector || !Array.isArray(vector)) return new Array(TARGET_EMBEDDING_DIM).fill(0);
  if (vector.length === TARGET_EMBEDDING_DIM) return vector;
  if (vector.length > TARGET_EMBEDDING_DIM) return vector.slice(0, TARGET_EMBEDDING_DIM);
  const padded = new Array(TARGET_EMBEDDING_DIM).fill(0);
  for (let i = 0; i < vector.length; i++) padded[i] = vector[i];
  return padded;
}

let localExtractor = null;
async function getLocalExtractor() {
  if (!localExtractor) {
    localExtractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
  }
  return localExtractor;
}

async function generateQueryEmbedding(queryText) {
  try {
    const extractor = await getLocalExtractor();
    const output = await extractor(queryText, { pooling: 'mean', normalize: true });
    return padTo768(Array.from(output.data));
  } catch (err) {
    console.warn(`Local query embedding generation failed: ${err.message}`);
    return null;
  }
}

async function queryVectorDatabase(queryVector) {
  if (!supabase || !queryVector) return { chunks: [], source: 'No DB configured' };

  try {
    const rpcPromise = supabase.rpc('match_document_chunks', {
      query_embedding: queryVector,
      match_threshold: 0.25,
      match_count: 5,
    });
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Supabase RPC match_document_chunks timed out')), 12000)
    );
    const { data: contextChunks, error } = await Promise.race([rpcPromise, timeoutPromise]);
    if (error) {
      console.warn('Supabase match_document_chunks notice:', error.message);
      return { chunks: [], source: `Supabase RPC notice: ${error.message}` };
    }
    if (contextChunks && contextChunks.length > 0) {
      return { chunks: contextChunks, source: 'Supabase pgvector RAG' };
    }
    return { chunks: [], source: 'No chunks matched threshold (0.25)' };
  } catch (err) {
    console.warn('Vector retrieval error:', err.message);
    return { chunks: [], source: `Retrieval fallback: ${err.message}` };
  }
}

function buildFinancialSummary(parsedMargin) {
  const userContribution = parsedMargin;
  const totalProjectSize = Math.round(userContribution * 10);
  const rawLoanAmount = Math.round(totalProjectSize * 0.9);

  let activeScheme = 'Micro Finance Scheme';
  let interestRate = 6.5;
  let tenureMonths = 36;
  let gracePeriodMonths = 3;
  let maxLoanCap = 125000;
  let schemeExceeded = false;

  if (totalProjectSize > 5000000) {
    schemeExceeded = true;
    activeScheme = 'Term Loan Scheme';
    interestRate = 8.0;
    tenureMonths = 84;
    gracePeriodMonths = 6;
    maxLoanCap = 4500000;
  } else if (totalProjectSize > 140000) {
    activeScheme = 'Term Loan Scheme';
    interestRate = 8.0;
    tenureMonths = 84;
    gracePeriodMonths = 6;
    maxLoanCap = 4500000;
  }

  const maxLoanEligibility = Math.min(rawLoanAmount, maxLoanCap);
  const effectiveContribution = Math.max(0, totalProjectSize - maxLoanEligibility);
  const equityShortfall = Math.max(0, effectiveContribution - userContribution);

  const { schedule, quarterlyInstallment, totalInterest } = generateRepaymentSchedule(
    maxLoanEligibility,
    interestRate,
    tenureMonths,
    gracePeriodMonths
  );

  // Align monthly EMI with post-moratorium quarterly installment (3 * EMI ≈ quarterlyInstallment)
  const estimatedEMI = quarterlyInstallment > 0 ? Math.round(quarterlyInstallment / 3) : 0;
  const moratoriumMonthlyInterest = Math.round((maxLoanEligibility * (interestRate / 100)) / 12);

  return {
    financialSummary: {
      userContribution,
      effectiveContribution,
      equityShortfall,
      maxLoanEligibility,
      totalProjectSize,
      activeScheme,
      interestRate,
      tenureMonths,
      gracePeriodMonths,
      quarterlyInstallment,
      moratoriumMonthlyInterest,
      estimatedEMI,
      totalInterestPayable: totalInterest,
      schemeExceeded,
    },
    repaymentSchedule: schedule,
  };
}

function extractJson(rawText) {
  let jsonStr = rawText;
  const fenceMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch) {
    jsonStr = fenceMatch[1].trim();
  } else {
    const firstBrace = rawText.indexOf('{');
    const lastBrace = rawText.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      jsonStr = rawText.slice(firstBrace, lastBrace + 1).trim();
    }
  }
  return JSON.parse(jsonStr);
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN ENDPOINT: POST /api/generate-advisory
// ─────────────────────────────────────────────────────────────────────────────
router.post('/generate-advisory', async (req, res) => {
  const startTime = Date.now();

  try {
    const { location, businessCategory, language } = req.body;
    let { marginMoney } = req.body;
    const reportLanguage = ['HI', 'GU'].includes(language) ? language : 'EN';

    if (!location || typeof location !== 'string' || location.trim().length < 2) {
      return res.status(400).json({
        success: false,
        error: 'location is required and must be at least 2 characters long.',
      });
    }

    if (!businessCategory || typeof businessCategory !== 'string' || businessCategory.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'businessCategory is required.',
      });
    }

    if (marginMoney === undefined || marginMoney === null || marginMoney === '') {
      marginMoney = 14000;
    }

    const parsedMargin = Number(marginMoney);
    if (isNaN(parsedMargin) || parsedMargin <= 0) {
      return res.status(400).json({
        success: false,
        error: 'marginMoney must be a positive number greater than 0.',
      });
    }

    const cleanLocation = location.trim();
    const cleanCategory = businessCategory.trim();

    // ── STEP 1: Deterministic Financial Structuring ───────────────────────────
    const { financialSummary, repaymentSchedule } = buildFinancialSummary(parsedMargin);
    const viabilityMetrics = calculateViabilityMetrics(
      financialSummary.totalProjectSize,
      cleanCategory,
      financialSummary.estimatedEMI,
      financialSummary.totalInterestPayable
    );

    console.log(`\n=============================================================`);
    console.log(`🌾 [Advisory] "${cleanLocation}" | "${cleanCategory}" | Lang: ${reportLanguage}`);
    console.log(
      `💰 Margin ₹${parsedMargin} -> Project ₹${financialSummary.totalProjectSize} -> Loan ₹${financialSummary.maxLoanEligibility} | Qtr ₹${financialSummary.quarterlyInstallment} | EMI ₹${financialSummary.estimatedEMI}/mo`
    );

    // ── STEP 2: Parallel RAG Retrieval + Live Hyper-Local Intel ──────────────
    const searchQuery = `Business feasibility, market demand, DPR guidelines, costs and financial benchmark for ${cleanCategory} in ${cleanLocation}, India`;
    const commodity = CATEGORY_COMMODITY_MAP[cleanCategory] || 'wheat';
    const districtGuess = cleanLocation.split(',')[0].trim();

    const [queryVector, geoResult, mandiPrice] = await Promise.all([
      generateQueryEmbedding(searchQuery),
      geocodeLocation(cleanLocation).catch(() => null),
      fetchMandiPrices(commodity, districtGuess).catch(() => null),
    ]);

    const [ragResult, nearbyResult] = await Promise.all([
      queryVector ? queryVectorDatabase(queryVector) : Promise.resolve({ chunks: [], source: 'Embedding unavailable' }),
      fetchNearbyBusinesses({
        lat: geoResult?.lat,
        lng: geoResult?.lng,
        category: cleanCategory,
        radiusKm: 7,
      }).catch(() => null),
    ]);

    const chunks = ragResult?.chunks || [];
    let ragSource = ragResult?.source || 'AI Domain Knowledge';
    const matchedFiles = [...new Set(chunks.map((c) => c.file_name))];
    const retrievedContext = chunks
      .map(
        (c, idx) =>
          `[Document ${idx + 1}: ${c.file_name} (Chunk ${c.chunk_index}) - Similarity: ${(c.similarity * 100).toFixed(1)}%]\n${c.content}`
      )
      .join('\n\n---\n\n');

    const hyperLocalIntel = {
      coordinates: geoResult ? { lat: geoResult.lat, lng: geoResult.lng, source: geoResult.source } : null,
      mandiPrice,
      competitorScan: nearbyResult,
      dataSources: [
        chunks.length > 0 ? 'Supabase pgvector RAG' : null,
        mandiPrice?.source,
        nearbyResult?.source,
        geoResult?.source,
      ].filter(Boolean),
    };

    // ── STEP 3: Gemini Generation with Hyper-Local + RAG Context ─────────────
    let feasibilityReport = null;

    if (genai) {
      const languageInstruction =
        reportLanguage === 'HI'
          ? `\nIMPORTANT LANGUAGE INSTRUCTION: Write ALL descriptive text values (distributionChannels, opportunityAnalysis, swotAnalysis items, localRisks titles & descriptions, competitorMapping summary, alternatives reasons) in clear, simple Hindi (Devanagari script). Keep JSON keys, enum values (LOW/MEDIUM/HIGH), numbers, and acronyms (PMFME, PMEGP, ODOP, CGTMSE, FPO) in English.`
          : reportLanguage === 'GU'
          ? `\nIMPORTANT LANGUAGE INSTRUCTION: Write ALL descriptive text values (distributionChannels, opportunityAnalysis, swotAnalysis items, localRisks titles & descriptions, competitorMapping summary, alternatives reasons) in clear, simple Gujarati (ગુજરાતી script). Keep JSON keys, enum values (LOW/MEDIUM/HIGH), numbers, and acronyms (PMFME, PMEGP, ODOP, CGTMSE, FPO) in English.`
          : '';

      const ragPrompt = `You are a principal rural micro-enterprise feasibility advisor for India's "Gramin Udyam Sahayak" portal.${languageInstruction}

BORROWER & FINANCIAL ENGINE DATA:
- Location: "${cleanLocation}", India
- Business Category: "${cleanCategory}"
- User Margin Cash: ₹${financialSummary.userContribution} (Effective equity required: ₹${financialSummary.effectiveContribution})
- Total Project Size: ₹${financialSummary.totalProjectSize}
- Concessional Loan: ₹${financialSummary.maxLoanEligibility} under "${financialSummary.activeScheme}" (${financialSummary.interestRate}% p.a., ${financialSummary.tenureMonths} months, ${financialSummary.gracePeriodMonths}-month moratorium)
- Quarterly Installment (post-moratorium): ₹${financialSummary.quarterlyInstallment} (~₹${financialSummary.estimatedEMI}/mo)
- Estimated Monthly Revenue: ₹${viabilityMetrics.estimatedMonthlyRevenue}, Expenses: ₹${viabilityMetrics.estimatedMonthlyExpenses}, DSCR: ${viabilityMetrics.dscr}

HYPER-LOCAL DATA SIGNALS:
- Nearby similar businesses within 7 km (${nearbyResult?.source || 'benchmark'}): ${nearbyResult?.totalCount ?? 'unknown'} units (baseline density: ${nearbyResult?.densityIndex || 'LOW'})
- Regional APMC mandi benchmark (${mandiPrice?.source || 'benchmark'}): ${mandiPrice ? `${mandiPrice.commodity} modal ₹${mandiPrice.modalPrice} ${mandiPrice.unit} (range ₹${mandiPrice.minPrice}–₹${mandiPrice.maxPrice})` : 'unavailable'}

${
  retrievedContext
    ? `VERIFIED GOVERNMENT DPR & SCHEME CONTEXT (RAG):\n${retrievedContext}\nIncorporate specific insights, costs, machinery, or subsidies from above where relevant.`
    : `(Use official Indian rural micro-enterprise standards for ${cleanCategory}.)`
}

INSTRUCTIONS:
1. Tailor SWOT, risks, pricing, and channels to "${cleanLocation}" AND the exact ₹${financialSummary.totalProjectSize} budget.
2. Provide accurate "localAvg" in the same unit as "benchmarkPrice" (never hardcode ₹50 unless realistic for milk/liter).
3. Include 2-3 realistic alternative rural business categories suitable for this location & budget.
4. Keep SWOT points crisp (under 10 words each).
5. Return ONLY valid JSON (no markdown fences, no extra prose) matching this exact schema:
{
  "marketReach": {
    "estimatedCustomers": <number>,
    "catchmentRadiusKm": <number between 5 and 10>,
    "distributionChannels": ["<channel 1>", "<channel 2>", "<channel 3>"]
  },
  "opportunityAnalysis": ["<opp 1>", "<opp 2>", "<opp 3>"],
  "swotAnalysis": {
    "strengths": ["<s1>", "<s2>"],
    "weaknesses": ["<w1>", "<w2>"],
    "opportunities": ["<o1>", "<o2>"],
    "threats": ["<t1>", "<t2>"]
  },
  "localRisks": [
    { "title": "<title>", "description": "<desc>", "severity": "HIGH" },
    { "title": "<title>", "description": "<desc>", "severity": "MEDIUM" },
    { "title": "<title>", "description": "<desc>", "severity": "LOW" }
  ],
  "competitorMapping": {
    "densityIndex": "LOW",
    "summary": "<1 concise sentence referencing the block & competitor count>"
  },
  "pricingStrategy": {
    "suggestedPriceUnit": "<e.g. ₹ / Liter or Gross Margin %>",
    "benchmarkPrice": "<e.g. ₹55–62>",
    "localAvg": "<e.g. ₹50 / Liter>"
  },
  "alternatives": [
    { "category": "<one of Dairy & Livestock | Handloom & Textiles | Grocery & Retail | Agro-Processing | Handicrafts | Bakery & Food Processing | Soap & Home Care | Tailoring & Garments>", "reason": "<short reason why it fits>" },
    { "category": "<category 2>", "reason": "<short reason>" }
  ]
}`;

      for (const model of GENERATION_MODELS) {
        try {
          console.log(`🤖 [Advisory] Trying model: ${model}...`);
          const genPromise = genai.models.generateContent({ model, contents: ragPrompt });
          const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error(`Model ${model} timed out (9s)`)), 9000)
          );
          const aiResponse = await Promise.race([genPromise, timeoutPromise]);
          const rawText = aiResponse.text?.trim() || '';
          if (!rawText) continue;

          const parsed = extractJson(rawText);
          if (parsed && (parsed.marketReach || parsed.feasibilityReport?.marketReach)) {
            feasibilityReport = parsed.feasibilityReport || parsed;
            console.log(`✅ [Advisory] Succeeded with ${model}`);
            break;
          }
        } catch (genErr) {
          console.warn(`Gemini ${model} notice: ${genErr.message?.slice(0, 90)}`);
        }
      }
    }

    // ── STEP 4: Structured Fallback & Normalization ──────────────────────────
    const defaultReport = getOfflineDefault(cleanCategory);
    if (!feasibilityReport) {
      console.warn(`⚠️ [Advisory] Using structured offline fallback for "${cleanCategory}".`);
      feasibilityReport = defaultReport;
      ragSource = chunks.length > 0 ? `${ragSource} (offline synthesis)` : 'Offline Advisory Fallback';
    }

    const rawDensity = String(
      feasibilityReport.competitorMapping?.densityIndex || nearbyResult?.densityIndex || 'LOW'
    ).toUpperCase();
    const densityIndex = ['LOW', 'MEDIUM', 'HIGH'].includes(rawDensity) ? rawDensity : 'LOW';

    const normalizedReport = {
      marketReach: {
        estimatedCustomers:
          Number(feasibilityReport.marketReach?.estimatedCustomers) || defaultReport.marketReach.estimatedCustomers,
        catchmentRadiusKm:
          Number(feasibilityReport.marketReach?.catchmentRadiusKm) || defaultReport.marketReach.catchmentRadiusKm,
        distributionChannels:
          Array.isArray(feasibilityReport.marketReach?.distributionChannels) &&
          feasibilityReport.marketReach.distributionChannels.length > 0
            ? feasibilityReport.marketReach.distributionChannels
            : defaultReport.marketReach.distributionChannels,
      },
      opportunityAnalysis:
        Array.isArray(feasibilityReport.opportunityAnalysis) && feasibilityReport.opportunityAnalysis.length > 0
          ? feasibilityReport.opportunityAnalysis
          : defaultReport.opportunityAnalysis,
      swotAnalysis: {
        strengths: feasibilityReport.swotAnalysis?.strengths?.length
          ? feasibilityReport.swotAnalysis.strengths
          : defaultReport.swotAnalysis.strengths,
        weaknesses: feasibilityReport.swotAnalysis?.weaknesses?.length
          ? feasibilityReport.swotAnalysis.weaknesses
          : defaultReport.swotAnalysis.weaknesses,
        opportunities: feasibilityReport.swotAnalysis?.opportunities?.length
          ? feasibilityReport.swotAnalysis.opportunities
          : defaultReport.swotAnalysis.opportunities,
        threats: feasibilityReport.swotAnalysis?.threats?.length
          ? feasibilityReport.swotAnalysis.threats
          : defaultReport.swotAnalysis.threats,
      },
      localRisks:
        Array.isArray(feasibilityReport.localRisks) && feasibilityReport.localRisks.length > 0
          ? feasibilityReport.localRisks.map((r) => ({
              title: r.title || 'Operational Risk',
              description: r.description || '',
              severity: ['HIGH', 'MEDIUM', 'LOW'].includes(String(r.severity).toUpperCase())
                ? String(r.severity).toUpperCase()
                : 'MEDIUM',
            }))
          : defaultReport.localRisks,
      competitorMapping: {
        densityIndex,
        summary: feasibilityReport.competitorMapping?.summary || defaultReport.competitorMapping.summary,
      },
      pricingStrategy: {
        suggestedPriceUnit:
          feasibilityReport.pricingStrategy?.suggestedPriceUnit || defaultReport.pricingStrategy.suggestedPriceUnit,
        benchmarkPrice:
          feasibilityReport.pricingStrategy?.benchmarkPrice || defaultReport.pricingStrategy.benchmarkPrice,
        localAvg: feasibilityReport.pricingStrategy?.localAvg || defaultReport.pricingStrategy.localAvg,
      },
    };

    const alternatives =
      Array.isArray(feasibilityReport.alternatives) && feasibilityReport.alternatives.length > 0
        ? feasibilityReport.alternatives.slice(0, 3)
        : defaultReport.alternatives;

    const finalResponseData = {
      financialSummary,
      feasibilityReport: normalizedReport,
      repaymentSchedule,
      viabilityMetrics,
      alternatives,
      hyperLocalIntel,

      // Backward-compatible flat fields for UI convenience
      customers: `${normalizedReport.marketReach.estimatedCustomers.toLocaleString('en-IN')}+`,
      customerRadius: `${normalizedReport.marketReach.catchmentRadiusKm} km radius`,
      distributionChannels: normalizedReport.marketReach.distributionChannels,
      opportunities: normalizedReport.opportunityAnalysis,
      swot: {
        s: normalizedReport.swotAnalysis.strengths[0],
        w: normalizedReport.swotAnalysis.weaknesses[0],
        o: normalizedReport.swotAnalysis.opportunities[0],
        t: normalizedReport.swotAnalysis.threats[0],
        strengths: normalizedReport.swotAnalysis.strengths,
        weaknesses: normalizedReport.swotAnalysis.weaknesses,
        opportunities: normalizedReport.swotAnalysis.opportunities,
        threats: normalizedReport.swotAnalysis.threats,
      },
      risks: normalizedReport.localRisks.map((r) => ({
        title: r.title,
        description: r.description,
        text: r.description ? `${r.title}: ${r.description}` : r.title,
        severe: r.severity === 'HIGH',
        severity: r.severity,
      })),
      competitorDensity: densityIndex === 'HIGH' ? 'High' : densityIndex === 'MEDIUM' ? 'Medium' : 'Low',
      competitorSummary: normalizedReport.competitorMapping.summary,
      densityPercentage: densityIndex === 'HIGH' ? 78 : densityIndex === 'MEDIUM' ? 48 : 25,
      benchmarkPrice: normalizedReport.pricingStrategy.benchmarkPrice,
      benchmarkUnit: normalizedReport.pricingStrategy.suggestedPriceUnit,
      localAvg: normalizedReport.pricingStrategy.localAvg,
    };

    const executionMs = Date.now() - startTime;
    return res.status(200).json({
      success: true,
      ragMetadata: {
        contextRetrieved: chunks.length > 0,
        contextSource: ragSource,
        chunksUsed: chunks.length,
        matchedFiles,
        executionTimeMs: executionMs,
      },
      data: finalResponseData,
    });
  } catch (err) {
    console.error('💥 Unexpected error in /api/generate-advisory:', err);
    const { financialSummary, repaymentSchedule } = buildFinancialSummary(14000);
    const cat = req.body?.businessCategory || 'Dairy & Livestock';
    const defaultReport = getOfflineDefault(cat);
    const viabilityMetrics = calculateViabilityMetrics(
      financialSummary.totalProjectSize,
      cat,
      financialSummary.estimatedEMI,
      financialSummary.totalInterestPayable
    );

    return res.status(200).json({
      success: true,
      warning: `Returned resilient offline advisory: ${err.message}`,
      ragMetadata: {
        contextRetrieved: false,
        contextSource: 'Offline Emergency Fallback',
        chunksUsed: 0,
        matchedFiles: [],
      },
      data: {
        financialSummary,
        feasibilityReport: {
          marketReach: defaultReport.marketReach,
          opportunityAnalysis: defaultReport.opportunityAnalysis,
          swotAnalysis: defaultReport.swotAnalysis,
          localRisks: defaultReport.localRisks,
          competitorMapping: defaultReport.competitorMapping,
          pricingStrategy: defaultReport.pricingStrategy,
        },
        repaymentSchedule,
        viabilityMetrics,
        alternatives: defaultReport.alternatives,
        hyperLocalIntel: null,
        customers: `${defaultReport.marketReach.estimatedCustomers.toLocaleString('en-IN')}+`,
        customerRadius: `${defaultReport.marketReach.catchmentRadiusKm} km radius`,
        distributionChannels: defaultReport.marketReach.distributionChannels,
        opportunities: defaultReport.opportunityAnalysis,
        swot: {
          s: defaultReport.swotAnalysis.strengths[0],
          w: defaultReport.swotAnalysis.weaknesses[0],
          o: defaultReport.swotAnalysis.opportunities[0],
          t: defaultReport.swotAnalysis.threats[0],
          strengths: defaultReport.swotAnalysis.strengths,
          weaknesses: defaultReport.swotAnalysis.weaknesses,
          opportunities: defaultReport.swotAnalysis.opportunities,
          threats: defaultReport.swotAnalysis.threats,
        },
        risks: defaultReport.localRisks.map((r) => ({
          title: r.title,
          description: r.description,
          text: `${r.title}: ${r.description}`,
          severe: r.severity === 'HIGH',
          severity: r.severity,
        })),
        competitorDensity: 'Low',
        competitorSummary: defaultReport.competitorMapping.summary,
        densityPercentage: 25,
        benchmarkPrice: defaultReport.pricingStrategy.benchmarkPrice,
        benchmarkUnit: defaultReport.pricingStrategy.suggestedPriceUnit,
        localAvg: defaultReport.pricingStrategy.localAvg,
      },
    });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// CONVERSATIONAL ENDPOINT: POST /api/advisor-chat
// Multilingual follow-up Q&A grounded in the user's current plan + RAG context
// ─────────────────────────────────────────────────────────────────────────────
router.post('/advisor-chat', async (req, res) => {
  try {
    const { message, language = 'EN', context = {}, history = [] } = req.body || {};
    if (!message || typeof message !== 'string' || message.trim().length < 2) {
      return res.status(400).json({ success: false, error: 'Please enter a valid question.' });
    }

    const langName = language === 'HI' ? 'Hindi (Devanagari script)' : language === 'GU' ? 'Gujarati (ગુજરાતી script)' : 'English';
    const userQ = message.trim();

    // Retrieve top RAG chunks for the follow-up question in parallel if possible
    let ragSnippet = '';
    const qVec = await generateQueryEmbedding(`${context.businessCategory || ''} ${userQ}`);
    if (qVec) {
      const { chunks } = await queryVectorDatabase(qVec);
      if (chunks && chunks.length > 0) {
        ragSnippet = chunks
          .slice(0, 3)
          .map((c) => `[${c.file_name}] ${c.content.slice(0, 450)}`)
          .join('\n');
      }
    }

    const historyText = Array.isArray(history)
      ? history
          .slice(-6)
          .map((m) => `${m.role === 'user' ? 'Entrepreneur' : 'Advisor'}: ${m.text}`)
          .join('\n')
      : '';

    const fs = context.financialSummary || {};
    const prompt = `You are "Gramin Udyam Sahayak", a friendly, practical rural business & concessional loan advisor for India.
Respond concisely (3–6 short sentences or bullet points) in ${langName}. Use plain, easy-to-understand words suitable for a first-time rural entrepreneur.

CURRENT USER PLAN:
- Location: ${context.location || 'Rural India'}
- Business: ${context.businessCategory || 'Micro-Enterprise'}
- User Margin: ₹${fs.userContribution || context.marginMoney || 14000} (Effective Equity: ₹${fs.effectiveContribution || fs.userContribution || 14000})
- Total Project Size: ₹${fs.totalProjectSize || 140000}
- Loan Amount: ₹${fs.maxLoanEligibility || 125000} under ${fs.activeScheme || 'Micro Finance Scheme'} (${fs.interestRate || 6.5}% p.a., ${fs.tenureMonths || 36} months, ${fs.gracePeriodMonths || 3}-month moratorium)
- Quarterly Installment: ₹${fs.quarterlyInstallment || 0}, Est. Monthly EMI: ₹${fs.estimatedEMI || 0}
- Viability DSCR: ${context.viabilityMetrics?.dscr ?? 'N/A'}

${ragSnippet ? `REFERENCE GOVERNMENT DPR EXCERPTS:\n${ragSnippet}\n` : ''}
${historyText ? `RECENT CONVERSATION:\n${historyText}\n` : ''}
Entrepreneur asks: "${userQ}"
Answer accurately using the user's exact numbers above. Do not invent fake government portals.`;

    if (genai) {
      for (const model of GENERATION_MODELS) {
        try {
          const genPromise = genai.models.generateContent({ model, contents: prompt });
          const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error(`Chat timeout on ${model}`)), 9000)
          );
          const aiRes = await Promise.race([genPromise, timeoutPromise]);
          const reply = aiRes.text?.trim();
          if (reply) {
            return res.json({ success: true, reply, model });
          }
        } catch (err) {
          console.warn(`Advisor chat ${model} notice:`, err.message?.slice(0, 80));
        }
      }
    }

    // Smart deterministic fallback reply
    const scheme = fs.activeScheme || 'Micro Finance Scheme';
    const loan = Number(fs.maxLoanEligibility || 125000).toLocaleString('en-IN');
    const emi = Number(fs.estimatedEMI || 4000).toLocaleString('en-IN');
    const fallbackReply =
      language === 'HI'
        ? `आपकी ${context.businessCategory || 'व्यवसाय'} योजना (${context.location || 'आपका क्षेत्र'}) ${scheme} के अंतर्गत आती है। अधिकतम ऋण पात्रता ₹${loan} है और स्थगन अवधि के बाद अनुमानित मासिक EMI लगभग ₹${emi} होगी। दस्तावेज़ों में आधार, पैन, 6 माह की बैंक पासबुक और मशीनरी कोटेशन साथ रखें।`
        : language === 'GU'
        ? `તમારી ${context.businessCategory || 'વ્યવસાય'} યોજના (${context.location || 'તમારો વિસ્તાર'}) ${scheme} હેઠળ આવે છે. મહત્તમ લોન પાત્રતા ₹${loan} છે અને મોરેટોરિયમ પછી અંદાજિત માસિક EMI આશરે ₹${emi} હશે. દસ્તાવેજોમાં આધાર, પાન, 6 મહિનાની બેંક પાસબુક અને મશીનરી ક્વોટેશન સાથે રાખો.`
        : `For your ${context.businessCategory || 'enterprise'} in ${context.location || 'your area'}, you fall under the ${scheme} with loan eligibility of ₹${loan} and an estimated post-moratorium monthly EMI of ~₹${emi}. Keep Aadhaar, PAN/Form 60, 6-month bank passbook, supplier quotation, and margin money proof ready before visiting your branch/DIC.`;

    return res.json({ success: true, reply: fallbackReply, model: 'offline-fallback' });
  } catch (err) {
    console.error('Error in /api/advisor-chat:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
