// ============================================================
// Gramin Udyam Sahayak – Express Backend Server
// Endpoints:
//   GET  /api/health
//   POST /api/submit-application
//   GET  /api/application-status
//   POST /api/generate-advisory
//   POST /api/advisor-chat
//   POST /api/transcribe-voice
//   GET  /api/mandi-prices, /api/location-lookup, /api/geocode, /api/nearby-businesses
// ============================================================

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import OpenAI, { toFile } from 'openai';
import { createClient } from '@supabase/supabase-js';
import { GoogleGenAI } from '@google/genai';
import advisoryRouter from './routes/advisory.js';
import localdataRouter from './routes/localdata.js';

dotenv.config();

// ── Environment validation ──────────────────────────────────
const PORT = process.env.PORT || 3001;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('❌ Missing SUPABASE_URL or SUPABASE_ANON_KEY/SUPABASE_PUBLISHABLE_KEY in .env');
  process.exit(1);
}
if (!GEMINI_API_KEY) {
  console.error('❌ Missing GEMINI_API_KEY in .env');
  process.exit(1);
}

// ── SDK Initialization ──────────────────────────────────────
const supabaseKey =
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.SUPABASE_PUBLISHABLE_KEY;

const supabase = createClient(SUPABASE_URL, supabaseKey, {
  auth: { persistSession: false },
});
const genai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
const openai = OPENAI_API_KEY ? new OpenAI({ apiKey: OPENAI_API_KEY }) : null;

// Verified fast Gemini models for voice extraction
const VOICE_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-3.5-flash',
  'gemini-3.6-flash',
  'gemini-3.8-flash',
  'gemini-flash-latest',
];

const VALID_CATEGORIES = [
  'Dairy & Livestock',
  'Handloom & Textiles',
  'Grocery & Retail',
  'Agro-Processing',
  'Handicrafts',
  'Bakery & Food Processing',
  'Soap & Home Care',
  'Tailoring & Garments',
];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

// Local fallback store when Supabase is offline/paused
const localApplications = [];

const app = express();
app.use(cors());
app.use(express.json());

// ── Health Check ────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'Gramin Udyam Sahayak API is running.' });
});

// ─────────────────────────────────────────────────────────────
// POST /api/submit-application
// Validates fields, caps loan amount server-side, stores in Supabase
// (with graceful fallback to local store if offline).
// ─────────────────────────────────────────────────────────────
app.post('/api/submit-application', async (req, res) => {
  try {
    const {
      applicant_name,
      mobile_number,
      location,
      sector,
      margin_money,
      total_project_size,
      loan_eligibility,
      scheme_type,
    } = req.body;

    const errors = [];
    if (!applicant_name || typeof applicant_name !== 'string' || applicant_name.trim().length < 2) {
      errors.push('applicant_name is required (min 2 characters).');
    }
    if (!mobile_number || !/^[0-9]{10}$/.test(String(mobile_number).trim())) {
      errors.push('mobile_number must be a valid 10-digit number.');
    }
    if (!location || typeof location !== 'string' || location.trim().length < 2) {
      errors.push('location is required.');
    }
    if (!sector || typeof sector !== 'string' || sector.trim().length < 2) {
      errors.push('sector is required.');
    }
    if (margin_money === undefined || margin_money === null || Number(margin_money) <= 0) {
      errors.push('margin_money must be a positive number.');
    }
    if (total_project_size === undefined || Number(total_project_size) <= 0) {
      errors.push('total_project_size must be a positive number.');
    }
    if (Number(total_project_size) > 5000000) {
      errors.push('Projects above ₹50,00,000 exceed SCA concessional loan limits. Please adjust margin or apply via CGTMSE/Stand-Up India.');
    }
    if (loan_eligibility === undefined || Number(loan_eligibility) <= 0) {
      errors.push('loan_eligibility must be a positive number.');
    }
    if (!scheme_type || !['Micro Finance', 'Term Loan'].includes(scheme_type)) {
      errors.push('scheme_type must be "Micro Finance" or "Term Loan".');
    }

    if (errors.length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    // Recompute capped eligibility server-side for integrity
    const projectNum = Number(total_project_size);
    const derivedScheme = projectNum <= 140000 ? 'Micro Finance' : 'Term Loan';
    const maxCap = derivedScheme === 'Micro Finance' ? 125000 : 4500000;
    const safeLoan = Math.min(Math.round(projectNum * 0.9), maxCap);

    const applicationRecord = {
      applicant_name: applicant_name.trim(),
      mobile_number: String(mobile_number).trim(),
      location: location.trim(),
      sector: sector.trim(),
      margin_money: Number(margin_money),
      total_project_size: projectNum,
      loan_eligibility: safeLoan,
      scheme_type: derivedScheme,
      status: 'PENDING',
      created_at: new Date().toISOString(),
    };

    let supabaseResult = null;
    try {
      const insertPromise = supabase
        .from('loan_applications')
        .insert([applicationRecord])
        .select()
        .single();
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Supabase request timed out')), 4000)
      );
      const { data, error } = await Promise.race([insertPromise, timeoutPromise]);
      if (error) {
        console.warn('Supabase DB notice:', error.message);
      } else if (data) {
        supabaseResult = data;
      }
    } catch (dbErr) {
      console.warn('Supabase connection notice (falling back to local session store):', dbErr.message);
    }

    if (supabaseResult && supabaseResult.id) {
      return res.status(201).json({
        success: true,
        message: 'Loan application submitted successfully!',
        data: {
          applicationId: supabaseResult.id,
          applicantName: supabaseResult.applicant_name,
          schemeType: supabaseResult.scheme_type,
          loanEligibility: supabaseResult.loan_eligibility,
          status: supabaseResult.status,
          createdAt: supabaseResult.created_at,
          source: 'Supabase Cloud DB',
        },
      });
    }

    const fallbackId = `GUS-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const localRecord = { ...applicationRecord, id: fallbackId };
    localApplications.push(localRecord);

    return res.status(201).json({
      success: true,
      message: 'Loan application registered successfully!',
      data: {
        applicationId: fallbackId,
        applicantName: localRecord.applicant_name,
        schemeType: localRecord.scheme_type,
        loanEligibility: localRecord.loan_eligibility,
        status: localRecord.status,
        createdAt: localRecord.created_at,
        source: 'Local Enterprise Session Store',
      },
    });
  } catch (err) {
    console.error('Unexpected error in /api/submit-application:', err);
    return res.status(500).json({ success: false, error: err?.message || 'Internal server error.' });
  }
});

// ─────────────────────────────────────────────────────────────
// GET /api/application-status?applicationId=...&mobile=...
// Privacy-safe status lookup requiring BOTH applicationId and mobile number
// ─────────────────────────────────────────────────────────────
app.get('/api/application-status', async (req, res) => {
  try {
    const applicationId = String(req.query.applicationId || '').trim();
    const mobile = String(req.query.mobile || '').trim();

    if (!applicationId || !/^[0-9]{10}$/.test(mobile)) {
      return res.status(400).json({
        success: false,
        error: 'Please provide both a valid applicationId and 10-digit mobile number.',
      });
    }

    // 1. Check local session store first
    const localMatch = localApplications.find(
      (a) => a.id.toLowerCase() === applicationId.toLowerCase() && a.mobile_number === mobile
    );
    if (localMatch) {
      return res.json({
        success: true,
        data: {
          applicationId: localMatch.id,
          applicantName: localMatch.applicant_name,
          sector: localMatch.sector,
          location: localMatch.location,
          schemeType: localMatch.scheme_type,
          loanEligibility: localMatch.loan_eligibility,
          status: localMatch.status,
          createdAt: localMatch.created_at,
          source: 'Local Enterprise Session Store',
        },
      });
    }

    // 2. Check Supabase via RPC (works even with hardened RLS) or direct match
    try {
      const { data: rpcData, error: rpcErr } = await supabase.rpc('get_loan_application_status', {
        p_application_id: applicationId,
        p_mobile: mobile,
      });
      if (!rpcErr && Array.isArray(rpcData) && rpcData.length > 0) {
        const row = rpcData[0];
        return res.json({
          success: true,
          data: {
            applicationId: row.id,
            applicantName: row.applicant_name,
            sector: row.sector,
            location: row.location,
            schemeType: row.scheme_type,
            loanEligibility: row.loan_eligibility,
            status: row.status,
            createdAt: row.created_at,
            source: 'Supabase Cloud DB',
          },
        });
      }

      const { data: rowData, error: rowErr } = await supabase
        .from('loan_applications')
        .select('id, applicant_name, sector, location, scheme_type, loan_eligibility, status, created_at')
        .eq('id', applicationId)
        .eq('mobile_number', mobile)
        .maybeSingle();
      if (!rowErr && rowData) {
        return res.json({
          success: true,
          data: {
            applicationId: rowData.id,
            applicantName: rowData.applicant_name,
            sector: rowData.sector,
            location: rowData.location,
            schemeType: rowData.scheme_type,
            loanEligibility: rowData.loan_eligibility,
            status: rowData.status,
            createdAt: rowData.created_at,
            source: 'Supabase Cloud DB',
          },
        });
      }
    } catch (dbErr) {
      console.warn('Supabase status lookup notice:', dbErr.message);
    }

    return res.status(404).json({
      success: false,
      error: 'No matching application found. Verify your Application ID and Aadhaar-linked mobile number.',
    });
  } catch (err) {
    console.error('Error in /api/application-status:', err);
    return res.status(500).json({ success: false, error: err?.message || 'Internal server error.' });
  }
});

// ── Routers ─────────────────────────────────────────────────
app.use('/api', advisoryRouter);
app.use('/api', localdataRouter);

// ─────────────────────────────────────────────────────────────
// POST /api/transcribe-voice
// ─────────────────────────────────────────────────────────────
app.post('/api/transcribe-voice', upload.single('audio'), async (req, res) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        error: 'No audio file provided in request. Please upload audio under field "audio".',
      });
    }

    const langHint = req.body?.language;
    console.log(`\n🎤 [Voice Upload]: ${req.file.size} bytes (${req.file.mimetype || 'audio/webm'}) lang=${langHint || 'auto'}`);

    let transcriptionText = '';

    // 1. Try OpenAI Whisper if key configured
    if (openai) {
      try {
        const audioFile = await toFile(req.file.buffer, 'recording.webm', {
          type: req.file.mimetype || 'audio/webm',
        });
        const whisperParams = { file: audioFile, model: 'whisper-1' };
        if (langHint === 'HI') whisperParams.language = 'hi';
        if (langHint === 'GU') whisperParams.language = 'gu';
        const whisperResponse = await openai.audio.transcriptions.create(whisperParams);
        transcriptionText = whisperResponse.text?.trim() || '';
      } catch (whisperErr) {
        console.warn('OpenAI Whisper failed:', whisperErr.message);
      }
    }

    const normalizeCategory = (cat) =>
      VALID_CATEGORIES.find((c) => c.toLowerCase() === String(cat || '').toLowerCase()) || 'Dairy & Livestock';

    const parseJsonSafe = (raw) => {
      let jsonStr = raw;
      const fenceMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
      if (fenceMatch) {
        jsonStr = fenceMatch[1].trim();
      } else {
        const f = raw.indexOf('{');
        const l = raw.lastIndexOf('}');
        if (f !== -1 && l > f) jsonStr = raw.slice(f, l + 1).trim();
      }
      return JSON.parse(jsonStr);
    };

    // 2. Direct Gemini audio fallback
    if (!transcriptionText) {
      const base64Audio = req.file.buffer.toString('base64');
      const audioMimeType =
        req.file.mimetype && req.file.mimetype.startsWith('audio/') ? req.file.mimetype : 'audio/webm';

      const directAudioPrompt = `Listen carefully to this audio recording from an Indian rural micro-entrepreneur (Hindi, Gujarati, English, or Hinglish).
1. Transcribe the spoken text accurately.
2. Extract:
   - "location": Village/Block/District name (default 'Rampur, Block 3')
   - "marginMoney": Numeric INR amount (default 14000)
   - "businessCategory": Best match from EXACTLY: ${VALID_CATEGORIES.map((c) => `'${c}'`).join(', ')} (default 'Dairy & Livestock')
Return ONLY valid JSON:
{
  "transcription": "<transcript>",
  "location": "<location>",
  "marginMoney": <number>,
  "businessCategory": "<category>"
}`;

      for (const model of VOICE_MODELS) {
        try {
          const geminiAudioRes = await genai.models.generateContent({
            model,
            contents: [
              {
                role: 'user',
                parts: [
                  { text: directAudioPrompt },
                  { inlineData: { mimeType: audioMimeType, data: base64Audio } },
                ],
              },
            ],
          });
          const raw = geminiAudioRes.text?.trim() || '';
          const parsed = parseJsonSafe(raw);
          if (parsed && typeof parsed === 'object') {
            return res.json({
              success: true,
              transcript: parsed.transcription || 'Voice recording processed',
              data: {
                location: String(parsed.location || 'Rampur, Block 3').trim(),
                marginMoney: Number(parsed.marginMoney) > 0 ? Number(parsed.marginMoney) : 14000,
                businessCategory: normalizeCategory(parsed.businessCategory),
              },
            });
          }
        } catch (gemErr) {
          console.warn(`Gemini audio ${model} failed:`, gemErr.message?.slice(0, 80));
        }
      }
    }

    // 3. Extract structured fields from Whisper transcript
    if (transcriptionText) {
      const extractionPrompt = `Extract 3 fields from this Indian rural entrepreneur voice query:
"${transcriptionText}"
Return ONLY valid JSON:
- "location": Village/Block/District (default 'Rampur, Block 3')
- "marginMoney": Number in INR (default 14000)
- "businessCategory": EXACTLY ONE OF ${VALID_CATEGORIES.map((c) => `"${c}"`).join(', ')} (default "Dairy & Livestock")`;

      let parsedResult = {
        location: 'Rampur, Block 3',
        marginMoney: 14000,
        businessCategory: 'Dairy & Livestock',
      };

      for (const model of VOICE_MODELS) {
        try {
          const extractRes = await genai.models.generateContent({ model, contents: extractionPrompt });
          const raw = extractRes.text?.trim() || '';
          if (raw) {
            parsedResult = parseJsonSafe(raw);
            break;
          }
        } catch (extErr) {
          console.warn(`Gemini extraction ${model} failed:`, extErr.message?.slice(0, 80));
        }
      }

      return res.json({
        success: true,
        transcript: transcriptionText,
        data: {
          location: String(parsedResult.location || 'Rampur, Block 3').trim(),
          marginMoney: Number(parsedResult.marginMoney) > 0 ? Number(parsedResult.marginMoney) : 14000,
          businessCategory: normalizeCategory(parsedResult.businessCategory),
        },
      });
    }

    return res.status(502).json({
      success: false,
      error: 'Unable to transcribe or extract parameters from audio. Please try again.',
    });
  } catch (err) {
    console.error('Unexpected error in /api/transcribe-voice:', err);
    return res.status(500).json({
      success: false,
      error: err?.message || 'Internal server error while processing voice recording.',
    });
  }
});

// ── Start Server ────────────────────────────────────────────
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 Gramin Udyam Sahayak API Server running on http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/api/health\n`);
});
