// =============================================================================
// Gramin Udyam Sahayak – Hyper-Local Data Routes & Reusable Helpers
// Endpoints: GET /api/mandi-prices, GET /api/location-lookup,
//            GET /api/nearby-businesses, GET /api/geocode
// =============================================================================

import { Router } from 'express';
import https from 'https';
import dotenv from 'dotenv';

dotenv.config();

const router = Router();

// ── Helper: HTTPS JSON Fetch with timeout ────────────────────────────────────
function fetchWithTimeout(url, timeoutMs = 5500) {
  return new Promise((resolve, reject) => {
    let parsedUrl;
    try {
      parsedUrl = new URL(url);
    } catch (e) {
      return reject(new Error('Invalid URL'));
    }

    const req = https.get(
      {
        hostname: parsedUrl.hostname,
        path: parsedUrl.pathname + parsedUrl.search,
        family: 4,
        headers: {
          'User-Agent': 'curl/8.0 GraminUdyamSahayak/1.0',
          Accept: 'application/json',
        },
        timeout: timeoutMs,
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          try {
            const body = Buffer.concat(chunks).toString('utf8');
            resolve({
              ok: res.statusCode >= 200 && res.statusCode < 300,
              status: res.statusCode,
              data: JSON.parse(body),
            });
          } catch {
            reject(new Error('Invalid JSON response'));
          }
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error('Request timeout')));
    req.on('error', reject);
  });
}

// ── Category → Commodity mapping for APMC/e-NAM lookups ──────────────────────
export const CATEGORY_COMMODITY_MAP = {
  'Dairy & Livestock': 'milk',
  'Handloom & Textiles': 'cotton',
  'Grocery & Retail': 'wheat',
  'Agro-Processing': 'wheat',
  'Handicrafts': 'cotton',
  'Bakery & Food Processing': 'wheat',
  'Soap & Home Care': 'groundnut',
  'Tailoring & Garments': 'cotton',
};

// ── Fallback Mandi Price Data (INR) ──────────────────────────────────────────
const MANDI_FALLBACK = {
  milk: { minPrice: 48, maxPrice: 62, modalPrice: 54, unit: 'per Liter' },
  wheat: { minPrice: 2250, maxPrice: 2850, modalPrice: 2525, unit: 'per Quintal' },
  rice: { minPrice: 2800, maxPrice: 3650, modalPrice: 3200, unit: 'per Quintal' },
  mustard: { minPrice: 5250, maxPrice: 6750, modalPrice: 5980, unit: 'per Quintal' },
  groundnut: { minPrice: 5600, maxPrice: 7100, modalPrice: 6350, unit: 'per Quintal' },
  cotton: { minPrice: 6200, maxPrice: 7800, modalPrice: 7000, unit: 'per Quintal' },
  dal: { minPrice: 6800, maxPrice: 8600, modalPrice: 7650, unit: 'per Quintal' },
  turmeric: { minPrice: 8200, maxPrice: 12200, modalPrice: 9600, unit: 'per Quintal' },
  jaggery: { minPrice: 3800, maxPrice: 5200, modalPrice: 4500, unit: 'per Quintal' },
  ghee: { minPrice: 460, maxPrice: 590, modalPrice: 525, unit: 'per Kg' },
  paneer: { minPrice: 320, maxPrice: 420, modalPrice: 365, unit: 'per Kg' },
};

// ── Fallback PIN Code Data ───────────────────────────────────────────────────
const PIN_FALLBACK = {
  '382721': { state: 'Gujarat', district: 'Ahmedabad', block: 'Daskroi', postOffice: 'Bavla', lat: 22.8414, lng: 72.3627 },
  '274001': { state: 'Uttar Pradesh', district: 'Deoria', block: 'Deoria Sadar', postOffice: 'Deoria', lat: 26.5024, lng: 83.7791 },
  '388001': { state: 'Gujarat', district: 'Anand', block: 'Anand', postOffice: 'Anand H.O', lat: 22.5645, lng: 72.9289 },
  '390001': { state: 'Gujarat', district: 'Vadodara', block: 'Vadodara', postOffice: 'Vadodara H.O', lat: 22.3072, lng: 73.1812 },
  '400001': { state: 'Maharashtra', district: 'Mumbai', block: 'Fort', postOffice: 'Mumbai GPO', lat: 18.9388, lng: 72.8354 },
  '110001': { state: 'Delhi', district: 'Central Delhi', block: 'Central', postOffice: 'New Delhi GPO', lat: 28.6289, lng: 77.2197 },
  '302001': { state: 'Rajasthan', district: 'Jaipur', block: 'Jaipur', postOffice: 'Jaipur GPO', lat: 26.9124, lng: 75.7873 },
  '226001': { state: 'Uttar Pradesh', district: 'Lucknow', block: 'Lucknow', postOffice: 'Lucknow GPO', lat: 26.8467, lng: 80.9462 },
  '462001': { state: 'Madhya Pradesh', district: 'Bhopal', block: 'Huzur', postOffice: 'Bhopal GPO', lat: 23.2599, lng: 77.4126 },
  '800001': { state: 'Bihar', district: 'Patna', block: 'Patna Sadar', postOffice: 'Patna GPO', lat: 25.5941, lng: 85.1376 },
};

// ── Sector → OpenStreetMap tag mapping ───────────────────────────────────────
const SECTOR_OSM_TAGS = {
  'Dairy & Livestock': { tag: 'shop=dairy', fallbackCount: 3 },
  'Handloom & Textiles': { tag: 'craft=weaver', fallbackCount: 2 },
  'Grocery & Retail': { tag: 'shop=convenience', fallbackCount: 8 },
  'Agro-Processing': { tag: 'landuse=industrial', fallbackCount: 2 },
  'Handicrafts': { tag: 'craft=pottery', fallbackCount: 1 },
  'Bakery & Food Processing': { tag: 'shop=bakery', fallbackCount: 3 },
  'Soap & Home Care': { tag: 'shop=chemist', fallbackCount: 4 },
  'Tailoring & Garments': { tag: 'shop=tailor', fallbackCount: 5 },
};

// ── Reusable Helper: Mandi Price Lookup ──────────────────────────────────────
export async function fetchMandiPrices(commodity = 'wheat', district = '') {
  const commodityKey = String(commodity || 'wheat').toLowerCase().trim();

  try {
    const apiUrl = `https://enam.gov.in/web/Ajax/arrivals_data?language=en&stateName=&districtName=${encodeURIComponent(
      district
    )}&mandiName=&commodityName=${encodeURIComponent(commodityKey)}&fromDate=&toDate=`;
    const result = await fetchWithTimeout(apiUrl, 4500);
    if (result.ok && Array.isArray(result.data) && result.data.length > 0) {
      const latest = result.data[0];
      return {
        commodity: latest.commodity || commodityKey,
        district: latest.district || district || 'Regional APMC',
        minPrice: Number(latest.min_price) || 0,
        maxPrice: Number(latest.max_price) || 0,
        modalPrice: Number(latest.modal_price) || 0,
        unit: latest.unit || 'per Quintal',
        marketName: latest.market || 'Local APMC',
        date: latest.arrival_date || new Date().toISOString().split('T')[0],
        source: 'e-NAM Live Data',
      };
    }
  } catch (apiErr) {
    console.warn('e-NAM API unavailable, using fallback:', apiErr.message);
  }

  const fallback = MANDI_FALLBACK[commodityKey] || MANDI_FALLBACK.wheat;
  return {
    commodity: commodityKey,
    district: district || 'National Benchmark',
    minPrice: fallback.minPrice,
    maxPrice: fallback.maxPrice,
    modalPrice: fallback.modalPrice,
    unit: fallback.unit,
    marketName: 'Nearest APMC Mandi (Estimated)',
    date: new Date().toISOString().split('T')[0],
    source: 'Offline APMC Benchmark',
  };
}

// ── Reusable Helper: PIN Code Lookup ─────────────────────────────────────────
export async function lookupPincode(pincode) {
  const pin = String(pincode || '').trim();
  if (!/^\d{6}$/.test(pin)) {
    throw new Error('Please provide a valid 6-digit Indian PIN code.');
  }

  try {
    const result = await fetchWithTimeout(`https://api.postalpincode.in/pincode/${pin}`, 10000);
    if (result.ok && Array.isArray(result.data) && result.data[0]?.Status === 'Success') {
      const postOffices = result.data[0].PostOffice;
      if (postOffices && postOffices.length > 0) {
        const po = postOffices[0];
        return {
          pincode: pin,
          state: po.State,
          district: po.District,
          block: po.Block && po.Block !== 'NA' ? po.Block : po.Division,
          postOffice: po.Name,
          region: po.Region,
          allPostOffices: postOffices.slice(0, 12).map((p) => ({
            name: p.Name,
            type: p.BranchType,
            deliveryStatus: p.DeliveryStatus,
          })),
          source: 'India Post API',
        };
      }
    }
  } catch (apiErr) {
    console.warn('India Post API unavailable, using fallback:', apiErr.message);
  }

  const fallback = PIN_FALLBACK[pin];
  if (fallback) {
    return {
      pincode: pin,
      state: fallback.state,
      district: fallback.district,
      block: fallback.block,
      postOffice: fallback.postOffice,
      source: 'Offline Lookup Table',
    };
  }

  return {
    pincode: pin,
    state: 'Unknown',
    district: 'Unknown',
    block: 'Unknown',
    postOffice: 'Not Found',
    source: 'No Match',
  };
}

// ── Reusable Helper: Geocode location text via OSM Nominatim ─────────────────
export async function geocodeLocation(locationText) {
  const query = String(locationText || '').trim();
  if (!query) return null;

  // Check if a 6-digit PIN matches offline table directly
  const pinMatch = query.match(/\b(\d{6})\b/);
  if (pinMatch && PIN_FALLBACK[pinMatch[1]]) {
    const fb = PIN_FALLBACK[pinMatch[1]];
    return {
      lat: fb.lat,
      lng: fb.lng,
      displayName: `${fb.postOffice}, ${fb.block}, ${fb.district}, ${fb.state}`,
      district: fb.district,
      state: fb.state,
      source: 'Offline PIN Table',
    };
  }

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=in&q=${encodeURIComponent(
      `${query}, India`
    )}`;
    const result = await fetchWithTimeout(url, 4000);
    if (result.ok && Array.isArray(result.data) && result.data.length > 0) {
      const hit = result.data[0];
      return {
        lat: Number(hit.lat),
        lng: Number(hit.lon),
        displayName: hit.display_name,
        district: query.split(',')[0].trim(),
        source: 'OpenStreetMap Nominatim',
      };
    }
  } catch (err) {
    console.warn('Nominatim geocoding unavailable:', err.message);
  }

  return null;
}

// ── Reusable Helper: Nearby Competitors via OSM Overpass ─────────────────────
export async function fetchNearbyBusinesses({ lat, lng, category = 'Dairy & Livestock', radiusKm = 5 }) {
  const rKm = Math.min(Math.max(Number(radiusKm) || 5, 1), 25);
  const radiusMeters = rKm * 1000;
  const sectorInfo =
    SECTOR_OSM_TAGS[String(category)] ||
    Object.entries(SECTOR_OSM_TAGS).find(([k]) =>
      String(category).toLowerCase().includes(k.split(' ')[0].toLowerCase())
    )?.[1] ||
    SECTOR_OSM_TAGS['Dairy & Livestock'];

  if (lat !== undefined && lng !== undefined && !isNaN(Number(lat)) && !isNaN(Number(lng))) {
    try {
      const [key, value] = sectorInfo.tag.split('=');
      const overpassQuery = `[out:json][timeout:6];(node["${key}"="${value}"](around:${radiusMeters},${Number(
        lat
      )},${Number(lng)});way["${key}"="${value}"](around:${radiusMeters},${Number(lat)},${Number(lng)}););out center 20;`;
      const overpassUrl = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(overpassQuery)}`;

      const result = await fetchWithTimeout(overpassUrl, 5000);
      if (result.ok && result.data && Array.isArray(result.data.elements)) {
        const count = result.data.elements.length;
        const businesses = result.data.elements.slice(0, 10).map((el) => ({
          name: el.tags?.name || `${category} Unit`,
          type: el.tags?.shop || el.tags?.craft || el.tags?.landuse || category,
          lat: el.lat || el.center?.lat,
          lng: el.lon || el.center?.lon,
        }));
        const densityIndex = count >= 8 ? 'HIGH' : count >= 4 ? 'MEDIUM' : 'LOW';
        return {
          totalCount: count,
          category,
          radiusKm: rKm,
          densityIndex,
          businesses,
          source: 'OpenStreetMap Overpass',
        };
      }
    } catch (osmErr) {
      console.warn('Overpass API unavailable, using fallback:', osmErr.message);
    }
  }

  return {
    totalCount: sectorInfo.fallbackCount,
    category,
    radiusKm: rKm,
    densityIndex: sectorInfo.fallbackCount >= 8 ? 'HIGH' : sectorInfo.fallbackCount >= 4 ? 'MEDIUM' : 'LOW',
    businesses: [],
    source: 'Estimated Regional Benchmark',
  };
}

// ── GET /api/mandi-prices ────────────────────────────────────────────────────
router.get('/mandi-prices', async (req, res) => {
  try {
    const { commodity = 'wheat', district = '' } = req.query;
    const data = await fetchMandiPrices(commodity, district);
    return res.json({ success: true, data });
  } catch (err) {
    console.error('Error in /api/mandi-prices:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/location-lookup ─────────────────────────────────────────────────
router.get('/location-lookup', async (req, res) => {
  try {
    const { pincode } = req.query;
    const data = await lookupPincode(pincode);
    return res.json({ success: true, data });
  } catch (err) {
    if (err.message.includes('6-digit')) {
      return res.status(400).json({ success: false, error: err.message });
    }
    console.error('Error in /api/location-lookup:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/geocode ─────────────────────────────────────────────────────────
router.get('/geocode', async (req, res) => {
  try {
    const { q = '' } = req.query;
    const data = await geocodeLocation(q);
    if (!data) {
      return res.json({ success: false, error: 'Location coordinates not found.' });
    }
    return res.json({ success: true, data });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/nearby-businesses ───────────────────────────────────────────────
router.get('/nearby-businesses', async (req, res) => {
  try {
    const { lat, lng, category = 'Dairy & Livestock', radius = 5 } = req.query;
    const data = await fetchNearbyBusinesses({
      lat: lat ? Number(lat) : undefined,
      lng: lng ? Number(lng) : undefined,
      category: String(category),
      radiusKm: Number(radius) || 5,
    });
    return res.json({ success: true, data });
  } catch (err) {
    console.error('Error in /api/nearby-businesses:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
