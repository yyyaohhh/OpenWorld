/**
 * Real places, worldwide. Every candidate the AI ever sees comes from Google Places
 * (or verified open geographical fallbacks when unconfigured), so Gemini can never
 * invent a destination, a coordinate or an address.
 */
import { AIRPORT_LOCATIONS, UNESCO_LOCATIONS } from './seed/landmarks.js';
import { MAJOR_CIVIL_AIRPORTS, METRO_EXCLUSIVE_ZONES, SMALL_OR_PRIVATE_AIRPORT_RE } from './seed/majorAirports.js';
import { PLACE_NAMES_ZH } from './seed/questsZh.js';

const ENDPOINT = 'https://places.googleapis.com/v1/places:searchNearby';
const TEXT_ENDPOINT = 'https://places.googleapis.com/v1/places:searchText';

const FIELDS = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.addressComponents',
  'places.location',
  'places.types',
  'places.primaryType',
  'places.primaryTypeDisplayName',
  'places.rating',
  'places.userRatingCount',
  'places.photos',
  'places.editorialSummary',
].join(',');

const INCLUDED = [
  'tourist_attraction',
  'historical_landmark',
  'museum',
  'park',
  'art_gallery',
  'monument',
  'hiking_area',
  'cultural_landmark',
  'garden',
];

export const hasPlaces = () => Boolean(process.env.PLACES_SERVER_KEY);

export function metresBetween(a, b) {
  const R = 6371000;
  const p = Math.PI / 180;
  const dLat = (b.lat - a.lat) * p;
  const dLng = (b.lng - a.lng) * p;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * p) * Math.cos(b.lat * p) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

const CATEGORIES = [
  [/\binternational_airport\b|^airport$/, 'airport'],
  [/museum|art_gallery|cultural/, 'culture'],
  [/historical|monument|memorial|cemetery|castle|ruins/, 'history'],
  [/park|garden|hiking|natural|beach|forest|mountain/, 'nature'],
  [/place_of_worship|church|mosque|temple|synagogue|hindu|shrine|cathedral/, 'sacred'],
  [/market|food|restaurant|cafe|bakery/, 'food'],
];

const CONTINENT_BY_CC = {
  // Asia
  SG: 'Asia', JP: 'Asia', CN: 'Asia', HK: 'Asia', MO: 'Asia', TW: 'Asia', KR: 'Asia', IN: 'Asia',
  TH: 'Asia', VN: 'Asia', MY: 'Asia', ID: 'Asia', PH: 'Asia', KH: 'Asia', LA: 'Asia', MM: 'Asia',
  BN: 'Asia', NP: 'Asia', LK: 'Asia', PK: 'Asia', BD: 'Asia', AE: 'Asia', QA: 'Asia', SA: 'Asia',
  IL: 'Asia', JO: 'Asia', TR: 'Asia', OM: 'Asia', KW: 'Asia', BH: 'Asia', UZ: 'Asia', KZ: 'Asia',
  // Europe
  GB: 'Europe', FR: 'Europe', IT: 'Europe', DE: 'Europe', ES: 'Europe', PT: 'Europe', GR: 'Europe',
  NL: 'Europe', BE: 'Europe', CH: 'Europe', AT: 'Europe', IE: 'Europe', SE: 'Europe', NO: 'Europe',
  DK: 'Europe', FI: 'Europe', IS: 'Europe', PL: 'Europe', CZ: 'Europe', HU: 'Europe', HR: 'Europe',
  RO: 'Europe', BG: 'Europe', RS: 'Europe', VA: 'Europe', MC: 'Europe', LU: 'Europe', EE: 'Europe',
  LV: 'Europe', LT: 'Europe', SK: 'Europe', SI: 'Europe', MT: 'Europe', CY: 'Europe',
  // North America
  US: 'North America', CA: 'North America', MX: 'North America', CR: 'North America', PA: 'North America',
  CU: 'North America', DO: 'North America', JM: 'North America', BS: 'North America', GT: 'North America',
  // South America
  PE: 'South America', BR: 'South America', AR: 'South America', CL: 'South America', CO: 'South America',
  EC: 'South America', BO: 'South America', UY: 'South America', PY: 'South America', VE: 'South America',
  // Africa
  EG: 'Africa', MA: 'Africa', ZA: 'Africa', KE: 'Africa', TZ: 'Africa', ET: 'Africa', NG: 'Africa',
  GH: 'Africa', TN: 'Africa', DZ: 'Africa', SN: 'Africa', RW: 'Africa', MU: 'Africa', NA: 'Africa',
  // Oceania
  AU: 'Oceania', NZ: 'Oceania', FJ: 'Oceania', PF: 'Oceania', PG: 'Oceania', WS: 'Oceania',
};

export function continentOf(countryCode = '', country = '') {
  const cc = String(countryCode || '').trim().toUpperCase();
  if (CONTINENT_BY_CC[cc]) return CONTINENT_BY_CC[cc];
  const c = String(country || '').toLowerCase();
  if (/singapore|japan|china|india|cambodia|thailand|vietnam|korea|indonesia|malaysia|emirates|dubai|arabia|qatar|turkey/.test(c)) return 'Asia';
  if (/italy|france|united kingdom|england|scotland|germany|spain|greece|portugal|switzerland|netherlands|austria/.test(c)) return 'Europe';
  if (/united states|usa|canada|mexico/.test(c)) return 'North America';
  if (/peru|brazil|argentina|chile|colombia|ecuador/.test(c)) return 'South America';
  if (/egypt|morocco|south africa|kenya|tanzania/.test(c)) return 'Africa';
  if (/australia|new zealand|fiji/.test(c)) return 'Oceania';
  return '';
}

const NON_AIRPORT_SUBPLACE = /\b(lost and found|cafe|café|coffee|restaurant|bar|grill|kitchen|bistro|lounge|duty[- ]?free|shop|store|boutique|parking|car rental|rent[- ]a[- ]car|hotel|inn|suites|currency|exchange|atm|baggage|office|cargo|bus stop|train station|monorail|check[- ]?in|gate \d|pier [a-z])\b|(咖啡|餐厅|食堂|酒吧|贵宾室|休息室|免税|商店|停车场|租车|酒店|宾馆|货币兑换|行李寄存|失物招领|货运|巴士站|地铁站|值机岛)/i;

/** Match against our verified Major Civil Commercial Airports directory (within 6.5 km). */
export function matchVerifiedCivilAirport(p = {}) {
  const pid = String(p.placeId || '');
  if (pid.startsWith('seed:airport-')) {
    return AIRPORT_LOCATIONS.find((a) => a.placeId === pid) || MAJOR_CIVIL_AIRPORTS.find((a) => a.iata === p.iata) || null;
  }
  if (p.iata) {
    const byCode =
      AIRPORT_LOCATIONS.find((a) => a.iata === String(p.iata).toUpperCase()) ||
      MAJOR_CIVIL_AIRPORTS.find((a) => a.iata === String(p.iata).toUpperCase());
    if (byCode) return byCode;
  }
  if (!Number.isFinite(p.lat) || !Number.isFinite(p.lng)) return null;
  return (
    AIRPORT_LOCATIONS.find((a) => metresBetween(a, p) < 6500) ||
    MAJOR_CIVIL_AIRPORTS.find((a) => metresBetween(a, p) < 6500) ||
    null
  );
}

/**
 * Strictly verify that a candidate is a LARGE MAJOR CIVIL COMMERCIAL AIRPORT —
 * never a small commuter airfield, private strip, heliport, military base, or shop inside a terminal.
 */
export function isTrueAirport(p = {}) {
  const pid = String(p.placeId || '');
  if (pid.startsWith('seed:airport-')) return true;

  const typesStr = (p.types || []).join(' ');
  const fullLabel = `${p.name || ''} ${p.nameZh || ''} ${p.kind || ''} ${p.primaryType || ''}`;

  if (/heliport|airstrip|military|restaurant|cafe|bar|store|lodging|parking|car_rental|bank|atm|clothing_store|convenience_store|subway_station|train_station|bus_station/.test(typesStr)) {
    return false;
  }
  if (NON_AIRPORT_SUBPLACE.test(fullLabel)) return false;
  if (SMALL_OR_PRIVATE_AIRPORT_RE.test(fullLabel)) return false;

  const matchedHub = matchVerifiedCivilAirport(p);

  // Enforce metropolitan exclusivity (e.g. Greater Tokyo = ONLY HND & NRT; Singapore = ONLY SIN)
  if (Number.isFinite(p.lat) && Number.isFinite(p.lng)) {
    for (const zone of METRO_EXCLUSIVE_ZONES) {
      if (metresBetween(zone.centre, p) <= zone.radiusM) {
        return Boolean(matchedHub && zone.allowedIata.includes(matchedHub.iata));
      }
    }
  }

  if (matchedHub) return true;

  // Outside metro exclusivity zones, require explicit major international/commercial civil airport proof
  const hasAirportPrimary = p.primaryType === 'international_airport' || p.primaryType === 'airport';
  const hasIntlName = /\b(international airport)\b|(国际机场|国際空港)/i.test(fullLabel);
  if (hasAirportPrimary && hasIntlName && (p.ratingCount == null || p.ratingCount === 0 || p.ratingCount >= 120)) {
    return true;
  }
  return false;
}

export function enrichCollections(place) {
  const zhSeed = PLACE_NAMES_ZH[place?.placeId];
  const out = zhSeed ? { ...zhSeed, ...place, nameZh: place.nameZh || zhSeed.nameZh, areaZh: place.areaZh || zhSeed.areaZh, cityZh: place.cityZh || zhSeed.cityZh, countryZh: place.countryZh || zhSeed.countryZh } : { ...place };
  if (!out.continent) out.continent = continentOf(out.countryCode, out.country);

  const isAirport = isTrueAirport(out);
  if (!isAirport && out.category === 'airport') {
    out.category = categoryOf((out.types || []).filter((t) => !/airport|heliport|aerodrome/.test(t)));
    delete out.iata;
    delete out.airportTier;
  }

  if (isAirport) {
    out.category = 'airport';
    out.airportTier = 'large';
    const hub = matchVerifiedCivilAirport(out);
    if (hub) {
      out.iata = out.iata || hub.iata;
      out.nameZh = out.nameZh || hub.nameZh;
      out.city = out.city || hub.city;
      out.cityZh = out.cityZh || hub.cityZh;
      out.country = out.country || hub.country;
      out.countryZh = out.countryZh || hub.countryZh;
      out.countryCode = out.countryCode || hub.countryCode;
      out.continent = out.continent || continentOf(hub.countryCode, hub.country);
    } else {
      const m = /\(([A-Z]{3})\)/.exec(out.name || '') || /\b([A-Z]{3})\s+Airport\b/.exec(out.name || '');
      if (m && !out.iata) out.iata = m[1];
    }
  }

  if (!out.unescoRef && Number.isFinite(out.lat)) {
    const seedUnesco = UNESCO_LOCATIONS.find((u) => metresBetween(u, out) < 1200);
    if (seedUnesco) {
      out.unescoRef = seedUnesco.unescoRef;
      out.unescoYear = seedUnesco.unescoYear;
      out.nameZh = out.nameZh || seedUnesco.nameZh;
      out.cityZh = out.cityZh || seedUnesco.cityZh;
      out.countryZh = out.countryZh || seedUnesco.countryZh;
    } else if (/unesco|world heritage|世界遗产/i.test(`${out.blurb || ''} ${out.name || ''}`)) {
      out.unescoRef = 'WHC';
    }
  }

  return out;
}

export function categoryOf(types = []) {
  const s = types.join(' ');
  for (const [re, cat] of CATEGORIES) if (re.test(s)) return cat;
  return 'landmark';
}

/**
 * Extract structured city, district/area, country and ISO countryCode from Google Places
 * addressComponents, with a clean fallback parser over formattedAddress for any country.
 */
export function parseGeo(components = [], formattedAddress = '') {
  const find = (...want) => {
    for (const w of want) {
      const hit = components.find((c) => Array.isArray(c.types) && c.types.includes(w));
      if (hit) return hit;
    }
    return null;
  };

  const countryComp = find('country');
  const cityComp = find('locality', 'postal_town', 'administrative_area_level_2', 'administrative_area_level_1');
  const areaComp = find('sublocality_level_1', 'sublocality', 'neighborhood', 'district', 'administrative_area_level_3');

  let country = countryComp?.longText || '';
  let countryCode = countryComp?.shortText || '';
  let city = cityComp?.longText || '';
  let area = areaComp?.longText || '';

  if ((!country || !city) && formattedAddress) {
    const parts = formattedAddress
      .split(',')
      .map((s) => s.replace(/\b\d{4,7}\b/g, '').trim())
      .filter(Boolean);
    if (!country && parts.length >= 1) country = parts[parts.length - 1];
    if (!city && parts.length >= 2) city = parts[parts.length - 2];
    if (!area && parts.length >= 3) area = parts[parts.length - 3];
  }

  if (!city && country) city = country;
  if (!area) area = city;
  return { area, city, country, countryCode };
}

const UNSAFE_AUTHOR_RE = /\b(fuck|shit|bitch|dick|pussy|asshole|cunt|cock|porn|sex|nazi|slut|whore)\b|^google user$/i;

export function sanitizeAuthorName(raw = '') {
  const s = String(raw || '')
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 48);
  if (!s || UNSAFE_AUTHOR_RE.test(s)) return '';
  return s;
}

function normalisePlace(p, origin, lang = 'en') {
  const loc = { lat: p.location?.latitude, lng: p.location?.longitude };
  const geo = parseGeo(p.addressComponents || [], p.formattedAddress || '');
  const dispName = p.displayName?.text || (lang === 'zh' ? '未命名地点' : 'Unnamed place');
  const placePhotos = (p.photos || []).slice(0, 8).map((ph) => ({
    name: ph.name,
    widthPx: ph.widthPx || 0,
    heightPx: ph.heightPx || 0,
    author: sanitizeAuthorName(ph.authorAttributions?.[0]?.displayName),
    authorUri: ph.authorAttributions?.[0]?.uri || '',
  }));
  return enrichCollections({
    placeId: p.id,
    name: dispName,
    ...(lang === 'zh'
      ? {
          nameZh: dispName,
          areaZh: geo.area || undefined,
          cityZh: geo.city || undefined,
          countryZh: geo.country || undefined,
        }
      : {}),
    address: p.formattedAddress || '',
    area: geo.area,
    city: geo.city,
    country: geo.country,
    countryCode: geo.countryCode,
    lat: loc.lat,
    lng: loc.lng,
    types: p.types || [],
    primaryType: p.primaryType || '',
    kind: p.primaryTypeDisplayName?.text || '',
    category: categoryOf(p.types || []),
    rating: p.rating || null,
    ratingCount: p.userRatingCount || 0,
    blurb: p.editorialSummary?.text || '',
    photo: p.photos?.[0]?.name || null,
    placePhotos,
    distance: origin && Number.isFinite(origin.lat) ? Math.round(metresBetween(origin, loc)) : undefined,
  });
}

async function fetchNearbyOnce({ lat, lng, radius, limit, key, types = INCLUDED, lang = 'en' }) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'X-Goog-Api-Key': key,
      'X-Goog-FieldMask': FIELDS,
    },
    body: JSON.stringify({
      includedTypes: types,
      maxResultCount: Math.min(20, limit),
      rankPreference: 'POPULARITY',
      languageCode: lang === 'zh' ? 'zh-CN' : 'en',
      locationRestriction: {
        circle: { center: { latitude: lat, longitude: lng }, radius: Math.min(50000, radius) },
      },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    const err = new Error(`Places ${res.status}: ${body.slice(0, 300)}`);
    err.status = res.status === 403 ? 403 : 502;
    throw err;
  }

  const json = await res.json();
  return (json.places || []).map((p) => normalisePlace(p, { lat, lng }, lang));
}

/** Build canonical major civil airport Place entries near a coordinate (up to 75 km so Narita is included from central Tokyo). */
export function nearbyMajorAirports({ lat, lng, radius = 75000 }) {
  const maxR = Math.max(radius, 75000);
  const byIata = new Map();
  for (const seed of AIRPORT_LOCATIONS) {
    const d = Math.round(metresBetween({ lat, lng }, seed));
    if (d <= maxR) byIata.set(seed.iata, { ...seed, distance: d });
  }
  for (const hub of MAJOR_CIVIL_AIRPORTS) {
    if (byIata.has(hub.iata)) continue;
    const d = Math.round(metresBetween({ lat, lng }, hub));
    if (d <= maxR) {
      byIata.set(
        hub.iata,
        enrichCollections({
          placeId: `seed:airport-${hub.iata.toLowerCase()}`,
          name: hub.name,
          nameZh: hub.nameZh,
          city: hub.city,
          cityZh: hub.cityZh,
          country: hub.country,
          countryZh: hub.countryZh,
          countryCode: hub.countryCode,
          continent: continentOf(hub.countryCode, hub.country),
          iata: hub.iata,
          airportTier: 'large',
          category: 'airport',
          lat: hub.lat,
          lng: hub.lng,
          types: ['airport'],
          distance: d,
        })
      );
    }
  }
  return [...byIata.values()].sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
}

export async function nearby({ lat, lng, radius = 3000, limit = 20, filter = 'all', lang = 'en' }) {
  if (filter === 'airport') {
    const verified = nearbyMajorAirports({ lat, lng, radius: Math.max(radius, 75000) });
    const key = process.env.PLACES_SERVER_KEY;
    // In metro exclusivity zones or when verified hubs already cover the region, return clean deduplicated hubs directly
    const inExclusiveMetro = METRO_EXCLUSIVE_ZONES.some((z) => metresBetween(z.centre, { lat, lng }) <= z.radiusM);
    if (inExclusiveMetro || !key || verified.length >= 1) {
      return { places: verified, source: 'verified-civil-airports' };
    }
    const raw = await fetchNearbyOnce({ lat, lng, radius: Math.min(50000, Math.max(radius, 40000)), limit, key, types: ['airport'], lang });
    const filtered = raw.filter((p) => p.category === 'airport' && isTrueAirport(p));
    // Deduplicate terminals within 6 km of one another
    const deduped = [...verified];
    for (const cand of filtered) {
      if (!deduped.some((existing) => (existing.iata && existing.iata === cand.iata) || metresBetween(existing, cand) < 6000)) {
        deduped.push(cand);
      }
    }
    deduped.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
    return { places: deduped, source: 'places-api' };
  }

  const key = process.env.PLACES_SERVER_KEY;
  if (!key) return { places: [], source: 'none' };

  let places = await fetchNearbyOnce({ lat, lng, radius, limit, key, types: INCLUDED, lang });
  // Sparse towns, islands or countryside: widen automatically so the world map is never barren.
  if (places.length < 3 && radius < 15000) {
    places = await fetchNearbyOnce({ lat, lng, radius: 15000, limit, key, types: INCLUDED, lang });
  }
  if (places.length === 0 && radius < 45000) {
    places = await fetchNearbyOnce({ lat, lng, radius: 45000, limit, key, types: INCLUDED, lang });
  }

  // Never let stray heliports or small airfields leak into general landmark exploration
  places = places.filter((p) => !SMALL_OR_PRIVATE_AIRPORT_RE.test(`${p.name || ''} ${p.nameZh || ''}`));
  places.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
  return { places, source: 'places-api' };
}

/**
 * Global text search for any city, neighbourhood or landmark on Earth.
 * Uses Google Places Text Search when configured, with OpenStreetMap Nominatim fallback.
 */
export async function searchPlaces({ query, lat, lng, limit = 8, lang = 'en' }) {
  const q = String(query || '').trim().slice(0, 140);
  if (!q) return { places: [], source: 'empty' };

  const key = process.env.PLACES_SERVER_KEY;
  const origin = Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;

  if (key) {
    try {
      const body = {
        textQuery: q,
        maxResultCount: Math.min(12, limit),
        languageCode: lang === 'zh' ? 'zh-CN' : 'en',
      };
      if (origin) {
        body.locationBias = {
          circle: { center: { latitude: origin.lat, longitude: origin.lng }, radius: 50000 },
        };
      }
      const res = await fetch(TEXT_ENDPOINT, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'X-Goog-Api-Key': key,
          'X-Goog-FieldMask': FIELDS,
        },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const json = await res.json();
        const places = (json.places || []).map((p) => normalisePlace(p, origin, lang));
        if (places.length) return { places, source: 'places-search' };
      }
    } catch (e) {
      console.warn('[terra] Places text search fell back:', e.message);
    }
  }

  // Fallback: OpenStreetMap Nominatim geocoder (free, global).
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=${Math.min(8, limit)}&q=${encodeURIComponent(q)}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'TerraIncognita/1.0',
        'Accept-Language': lang === 'zh' ? 'zh-CN,zh;q=0.9,en;q=0.5' : 'en',
      },
      signal: AbortSignal.timeout(4500),
    });
    if (res.ok) {
      const rows = await res.json();
      const places = (rows || []).map((r) => {
        const loc = { lat: Number(r.lat), lng: Number(r.lon) };
        const addr = r.address || {};
        const city = addr.city || addr.town || addr.village || addr.municipality || addr.state || '';
        const country = addr.country || '';
        const countryCode = (addr.country_code || '').toUpperCase();
        const area = addr.suburb || addr.neighbourhood || addr.city_district || city;
        const dispName = r.name || (r.display_name || '').split(',')[0] || q;
        return enrichCollections({
          placeId: `osm:${r.osm_type || 'n'}:${r.osm_id}`,
          name: dispName,
          ...(lang === 'zh' ? { nameZh: dispName, areaZh: area, cityZh: city, countryZh: country } : {}),
          address: r.display_name || '',
          area,
          city,
          country,
          countryCode,
          lat: loc.lat,
          lng: loc.lng,
          types: [r.type || 'landmark', r.category || ''].filter(Boolean),
          kind: r.type ? r.type.replace(/_/g, ' ') : lang === 'zh' ? '地标' : 'Place',
          category: categoryOf([r.type || '', r.category || '']),
          distance: origin ? Math.round(metresBetween(origin, loc)) : undefined,
        });
      });
      return { places, source: 'nominatim' };
    }
  } catch (e) {
    console.warn('[terra] Nominatim search unavailable:', e.message);
  }

  return { places: [], source: 'none' };
}

/**
 * Free Wikipedia Geosearch fallback when Places API is absent or out of quota,
 * so panning to any city on Earth still discovers real landmarks.
 */
async function wikiNearbyHost(host, { lat, lng, radius, limit, lang }) {
  const r = Math.min(10000, Math.max(500, radius));
  const variant = host.startsWith('zh.') ? '&variant=zh-cn' : '';
  const url = `https://${host}/w/api.php?action=query&list=geosearch&gscoord=${lat}|${lng}&gsradius=${r}&gslimit=${Math.min(20, limit)}&format=json&origin=*${variant}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'TerraIncognita/1.0',
      'Accept-Language': lang === 'zh' ? 'zh-CN,zh;q=0.9' : 'en',
    },
    signal: AbortSignal.timeout(3500),
  });
  if (!res.ok) return [];
  const json = await res.json();
  const items = json?.query?.geosearch || [];
  return items.map((it) => ({
    placeId: `wiki:${it.pageid}`,
    name: it.title,
    ...(lang === 'zh' && host.startsWith('zh.') ? { nameZh: it.title } : {}),
    address: '',
    lat: Number(it.lat),
    lng: Number(it.lon),
    types: ['historical_landmark', 'tourist_attraction'],
    kind: lang === 'zh' ? '人文地标' : 'Landmark',
    category: 'history',
    distance: Math.round(Number(it.dist) || metresBetween({ lat, lng }, { lat: it.lat, lng: it.lon })),
  }));
}

export async function wikiNearby({ lat, lng, radius = 5000, limit = 14, lang = 'en' }) {
  try {
    if (lang === 'zh') {
      const zhItems = await wikiNearbyHost('zh.wikipedia.org', { lat, lng, radius, limit, lang });
      if (zhItems.length >= 2) return zhItems;
    }
    return await wikiNearbyHost('en.wikipedia.org', { lat, lng, radius, limit, lang });
  } catch {
    return [];
  }
}

/**
 * Grounded Wikipedia summary for any real place on Earth when GEMINI_API_KEY is absent,
 * so clicking any marker worldwide still yields real history + a playable quest.
 */
async function wikiSummaryHost(host, searchQ, lang) {
  const variant = host.startsWith('zh.') ? '&variant=zh-cn' : '';
  const sUrl = `https://${host}/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(searchQ)}&srlimit=1&format=json&origin=*${variant}`;
  const sRes = await fetch(sUrl, {
    headers: {
      'User-Agent': 'TerraIncognita/1.0',
      'Accept-Language': lang === 'zh' ? 'zh-CN,zh;q=0.9' : 'en',
    },
    signal: AbortSignal.timeout(3200),
  });
  if (!sRes.ok) return null;
  const sJson = await sRes.json();
  const title = sJson?.query?.search?.[0]?.title;
  if (!title) return null;

  const sumUrl = `https://${host}/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
  const sumRes = await fetch(sumUrl, {
    headers: {
      'User-Agent': 'TerraIncognita/1.0',
      'Accept-Language': lang === 'zh' ? 'zh-CN,zh;q=0.9' : 'en',
    },
    signal: AbortSignal.timeout(3200),
  });
  if (!sumRes.ok) return null;
  const sum = await sumRes.json();
  if (!sum?.extract || sum.type === 'disambiguation') return null;

  return {
    extract: String(sum.extract).trim(),
    source: sum.content_urls?.desktop?.page
      ? {
          title: `${host.startsWith('zh.') ? '维基百科' : 'Wikipedia'}: ${sum.title || title}`,
          uri: sum.content_urls.desktop.page,
        }
      : null,
  };
}

export async function wikiSummary(place, lang = 'en') {
  try {
    if (lang === 'zh') {
      const zhQ = [place.nameZh || place.name, place.cityZh || place.city, place.countryZh || place.country]
        .filter(Boolean)
        .join(' ');
      const zhRes = await wikiSummaryHost('zh.wikipedia.org', zhQ, 'zh');
      if (zhRes) return zhRes;
    }
    const enQ = [place.name, place.city, place.country].filter(Boolean).join(' ');
    return await wikiSummaryHost('en.wikipedia.org', enQ, lang);
  } catch {
    return null;
  }
}

/** Proxy Places photos so the server key never reaches the browser, with TTL URI cache. */
const photoUriCache = new Map();
const PHOTO_URI_TTL = 45 * 60 * 1000;

export async function photoUrl(name, maxWidth = 800) {
  const key = process.env.PLACES_SERVER_KEY;
  if (!key || !name) return null;
  const cKey = `${name}|${maxWidth}`;
  const hit = photoUriCache.get(cKey);
  if (hit && Date.now() - hit.at < PHOTO_URI_TTL) return hit.uri;

  const res = await fetch(
    `https://places.googleapis.com/v1/${name}/media?maxWidthPx=${maxWidth}&skipHttpRedirect=true&key=${encodeURIComponent(key)}`,
    { signal: AbortSignal.timeout(5000) }
  );
  if (!res.ok) return null;
  const json = await res.json();
  const uri = json.photoUri || null;
  if (uri) {
    if (photoUriCache.size >= 500) {
      const oldest = photoUriCache.keys().next().value;
      if (oldest) photoUriCache.delete(oldest);
    }
    photoUriCache.set(cKey, { uri, at: Date.now() });
  }
  return uri;
}

/** Canonical Wikipedia page titles for seeded global landmarks, UNESCO sites & major hub airports. */
const SEED_WIKI_TITLES = {
  'seed:fort-canning': 'Fort Canning Park',
  'seed:merlion-park': 'Merlion',
  'seed:chinatown': 'Thian Hock Keng',
  'seed:botanic-gardens': 'Singapore Botanic Gardens',
  'seed:kampong-glam': 'Masjid Sultan',
  'seed:colosseum': 'Colosseum',
  'seed:sensoji': 'Sensō-ji',
  'seed:montmartre': 'Sacré-Cœur, Paris',
  'seed:central-park': 'Bethesda Terrace',
  'seed:tower-bridge': 'Tower Bridge',
  'seed:giza': 'Great Sphinx of Giza',
  'seed:sydney-opera': 'Sydney Opera House',
  'seed:unesco-angkor': 'Angkor Wat',
  'seed:unesco-kiyomizu': 'Kiyomizu-dera',
  'seed:unesco-mutianyu': 'Mutianyu',
  'seed:unesco-taj-mahal': 'Taj Mahal',
  'seed:unesco-acropolis': 'Acropolis of Athens',
  'seed:unesco-stonehenge': 'Stonehenge',
  'seed:unesco-statue-liberty': 'Statue of Liberty',
  'seed:unesco-machu-picchu': 'Machu Picchu',
  'seed:airport-sin': 'Jewel Changi Airport',
  'seed:airport-hnd': 'Haneda Airport',
  'seed:airport-nrt': 'Narita International Airport',
  'seed:airport-pek': 'Beijing Capital International Airport',
  'seed:airport-pkx': 'Beijing Daxing International Airport',
  'seed:airport-pvg': 'Shanghai Pudong International Airport',
  'seed:airport-sha': 'Shanghai Hongqiao International Airport',
  'seed:airport-hkg': 'Hong Kong International Airport',
  'seed:airport-icn': 'Incheon International Airport',
  'seed:airport-dxb': 'Dubai International Airport',
  'seed:airport-lhr': 'Heathrow Airport',
  'seed:airport-lgw': 'Gatwick Airport',
  'seed:airport-cdg': 'Charles de Gaulle Airport',
  'seed:airport-jfk': 'TWA Flight Center',
  'seed:airport-syd': 'Sydney Airport',
  'seed:reflections-bukit-chandu': 'Reflections at Bukit Chandu',
  'seed:labrador': 'Labrador Nature Reserve',
  'seed:gillman-barracks': 'Gillman Barracks',
  'seed:haw-par-villa': 'Haw Par Villa',
  'seed:mount-faber': 'Mount Faber',
  'seed:kent-ridge': 'Kent Ridge Park',
};

const WIKI_HEADERS = {
  'User-Agent': 'TerraIncognita/1.0 (https://github.com/yyyaohhh/Terra-Incognita)',
};

async function wikiThumbByTitle(host, title) {
  if (!title) return null;
  const url = `https://${host}/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
  const res = await fetch(url, { headers: WIKI_HEADERS, signal: AbortSignal.timeout(3500) });
  if (!res.ok) return null;
  const json = await res.json();
  return json?.thumbnail?.source || null;
}

async function wikiThumbBySearch(host, query) {
  if (!query) return null;
  const url = `https://${host}/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrlimit=2&prop=pageimages&piprop=thumbnail&pithumbsize=420&format=json&origin=*`;
  const res = await fetch(url, { headers: WIKI_HEADERS, signal: AbortSignal.timeout(3500) });
  if (!res.ok) return null;
  const json = await res.json();
  const pages = Object.values(json?.query?.pages || {});
  pages.sort((a, b) => (a.index ?? 99) - (b.index ?? 99));
  for (const p of pages) {
    if (p?.thumbnail?.source && !/flag_of|coat_of_arms|map_of|locator|icon/i.test(p.thumbnail.source)) {
      return p.thumbnail.source;
    }
  }
  return null;
}

async function wikiThumbByGeo(host, lat, lng) {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const url = `https://${host}/w/api.php?action=query&generator=geosearch&ggscoord=${lat}|${lng}&ggsradius=1800&ggslimit=4&prop=pageimages&piprop=thumbnail&pithumbsize=420&format=json&origin=*`;
  const res = await fetch(url, { headers: WIKI_HEADERS, signal: AbortSignal.timeout(3500) });
  if (!res.ok) return null;
  const json = await res.json();
  const pages = Object.values(json?.query?.pages || {});
  for (const p of pages) {
    if (p?.thumbnail?.source && !/flag_of|coat_of_arms|map_of|locator|icon/i.test(p.thumbnail.source)) {
      return p.thumbnail.source;
    }
  }
  return null;
}

/**
 * Resolve a real photograph URL for a place so its Passport Stamp can render a bespoke
 * engraved / duotone landmark illustration.
 */
export async function resolvePlaceImageUrl({ placeId = '', photo = '', name = '', nameZh = '', city = '', lat, lng }) {
  try {
    if (photo && hasPlaces()) {
      const pUrl = await photoUrl(photo, 420);
      if (pUrl) return pUrl;
    }
    const seedTitle = SEED_WIKI_TITLES[placeId];
    if (seedTitle) {
      const tUrl = await wikiThumbByTitle('en.wikipedia.org', seedTitle);
      if (tUrl) return tUrl;
    }
    if (nameZh || /[\u4e00-\u9fff]/.test(name)) {
      const zhQ = [nameZh || name, city].filter(Boolean).join(' ');
      const zhUrl = await wikiThumbBySearch('zh.wikipedia.org', zhQ);
      if (zhUrl) return zhUrl;
    }
    if (name) {
      const enQ = [name, city].filter(Boolean).join(' ');
      const enUrl = await wikiThumbBySearch('en.wikipedia.org', enQ);
      if (enUrl) return enUrl;
    }
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return (await wikiThumbByGeo('zh.wikipedia.org', lat, lng)) || (await wikiThumbByGeo('en.wikipedia.org', lat, lng));
    }
  } catch {
    // Cleanly return null so the SVG stamp uses its custom architectural emblem.
  }
  return null;
}

/* ------------------------------------------------------------------ *
 * Real On-Site Visitor Photographs for Recommended Photo Spots
 * Strictly verified to belong to THIS place / sub-spot via coordinates.
 * ------------------------------------------------------------------ */

const GENERIC_SPOT_TITLE_RE =
  /^(Foreground Foliage Depth Frame|Low-Angle Canopy & Sky Horizon|Symmetrical Archway \/ Eaves Compression|Colonnade Leading-Lines Candid Walk|Signature Facade Low-Angle Hero Shot|Telephoto Street-Cinema Candid|Public Observation Deck \/ Departures Board Shot)$/i;

const NON_PHOTO_COMMONS_RE =
  /\b(map|flag|logo|icon|coat_of_arms|diagram|plan|locator|seal|stamp|chart|signature|vector|emblem|banner|route)\b/i;

function toProxyPhotoItem(ph, placeLabel = '') {
  if (!ph?.name) return null;
  return {
    url: `/api/places/photo?name=${encodeURIComponent(ph.name)}&w=960`,
    placeLabel: String(placeLabel || '').slice(0, 120),
    author:
      ph.author != null
        ? sanitizeAuthorName(ph.author)
        : sanitizeAuthorName(ph.authorAttributions?.[0]?.displayName),
    authorUri: String(ph.authorUri || ph.authorAttributions?.[0]?.uri || '').slice(0, 300),
    source: 'google-places',
    widthPx: Number(ph.widthPx) || 0,
    heightPx: Number(ph.heightPx) || 0,
  };
}

async function fetchGooglePlacePhotosById(placeId, fallbackLabel = '', lang = 'en') {
  const key = process.env.PLACES_SERVER_KEY;
  if (!key || !placeId || placeId.includes(':') || placeId.length < 16) return [];
  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=${lang === 'zh' ? 'zh-CN' : 'en'}`, {
      headers: {
        'X-Goog-Api-Key': key,
        'X-Goog-FieldMask': 'id,displayName,location,photos',
      },
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return [];
    const json = await res.json();
    const label = json.displayName?.text || fallbackLabel;
    return (json.photos || [])
      .slice(0, 10)
      .map((ph) => toProxyPhotoItem(ph, label))
      .filter(Boolean);
  } catch {
    return [];
  }
}

async function fetchGooglePlacePhotosByQuery({ query, lat, lng, maxDistM = 8000, limit = 3, lang = 'en' }) {
  const key = process.env.PLACES_SERVER_KEY;
  const q = String(query || '').trim().slice(0, 160);
  if (!key || !q) return [];
  const hasCoord = Number.isFinite(lat) && Number.isFinite(lng);
  try {
    const body = {
      textQuery: q,
      maxResultCount: limit,
      languageCode: lang === 'zh' ? 'zh-CN' : 'en',
    };
    if (hasCoord) {
      body.locationBias = {
        circle: { center: { latitude: lat, longitude: lng }, radius: Math.min(25000, maxDistM) },
      };
    }
    const res = await fetch(TEXT_ENDPOINT, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'X-Goog-Api-Key': key,
        'X-Goog-FieldMask': 'places.id,places.displayName,places.location,places.photos',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(4500),
    });
    if (!res.ok) return [];
    const json = await res.json();
    const out = [];
    const seen = new Set();
    for (const cand of json.places || []) {
      const cLat = cand.location?.latitude;
      const cLng = cand.location?.longitude;
      if (hasCoord && Number.isFinite(cLat) && Number.isFinite(cLng)) {
        if (metresBetween({ lat, lng }, { lat: cLat, lng: cLng }) > maxDistM) continue;
      }
      const label = cand.displayName?.text || '';
      for (const ph of (cand.photos || []).slice(0, 8)) {
        if (!ph?.name || seen.has(ph.name)) continue;
        seen.add(ph.name);
        const item = toProxyPhotoItem(ph, label);
        if (item) out.push(item);
        if (out.length >= 10) return out;
      }
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchCommonsPhotosForPlace(place) {
  const out = [];
  const seen = new Set();
  const pushPages = (pagesObj, defaultLabel) => {
    const pages = Object.values(pagesObj || {});
    for (const pg of pages) {
      const title = String(pg?.title || '');
      if (NON_PHOTO_COMMONS_RE.test(title)) continue;
      const ii = pg?.imageinfo?.[0];
      const url = ii?.thumburl || ii?.url || '';
      if (!url || seen.has(url)) continue;
      if (!/\.(jpe?g|webp)$/i.test(ii?.url || url)) continue;
      if (NON_PHOTO_COMMONS_RE.test(url)) continue;
      if (ii?.width && ii.width < 360) continue;
      seen.add(url);
      out.push({
        url,
        placeLabel: defaultLabel,
        author: sanitizeAuthorName(ii?.extmetadata?.Artist?.value || ''),
        authorUri: ii?.descriptionurl || '',
        source: 'wikimedia',
        widthPx: Number(ii?.thumbwidth || ii?.width) || 0,
        heightPx: Number(ii?.thumbheight || ii?.height) || 0,
      });
      if (out.length >= 8) break;
    }
  };

  const label = place.nameZh || place.name || '';
  try {
    if (Number.isFinite(place.lat) && Number.isFinite(place.lng)) {
      const geoUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=geosearch&ggsnamespace=6&ggscoord=${place.lat}|${place.lng}&ggsradius=1200&ggslimit=10&prop=imageinfo&iiprop=url|extmetadata|dimensions&iiurlwidth=960&format=json&origin=*`;
      const gRes = await fetch(geoUrl, { headers: WIKI_HEADERS, signal: AbortSignal.timeout(4000) });
      if (gRes.ok) {
        const gJson = await gRes.json();
        pushPages(gJson?.query?.pages, label);
      }
    }
    if (out.length < 4) {
      const seedTitle = SEED_WIKI_TITLES[place.placeId];
      const q = [seedTitle || place.name, place.city].filter(Boolean).join(' ').trim();
      if (q) {
        const sUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(q)}&gsrlimit=10&prop=imageinfo&iiprop=url|extmetadata|dimensions&iiurlwidth=960&format=json&origin=*`;
        const sRes = await fetch(sUrl, { headers: WIKI_HEADERS, signal: AbortSignal.timeout(4000) });
        if (sRes.ok) {
          const sJson = await sRes.json();
          pushPages(sJson?.query?.pages, label);
        }
      }
    }
  } catch {
    // ignore Commons network errors
  }
  return out;
}

function buildSubSpotQuery(spot, place) {
  if (!spot) return null;
  if (spot.photoQuery) return `${spot.photoQuery} ${place.city || ''}`.trim();
  const rawTitle = String(spot.title || '').trim();
  if (!rawTitle || GENERIC_SPOT_TITLE_RE.test(rawTitle)) return null;
  if (/Glass Curtain & Sky Canopy Angle$/i.test(rawTitle)) return null;
  if (place?.name && rawTitle.toLowerCase().startsWith(place.name.toLowerCase()) && rawTitle.length < place.name.length + 28) {
    return null;
  }
  const cleaned = rawTitle
    .replace(
      /\b(Under the|Inside the|Beside the|Classic|Iconic|Giant|Panoramic|Upper|Lower|Side|Outer|Free|Spiral|Frame|Framed|Angle|Symmetry|Panorama|Silhouette|Close-Up|Perspective|Viewpoint|Postcard|Reveal|Axis|Wide-Angle|Low-Angle|Shot|Forced-Perspective|Splash|Compression|Corner|Walk|Approach|Sunrise|Sunset|Twilight|Glow)\b/gi,
      ' '
    )
    .replace(/[+/—–·()]/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (cleaned.length < 4) return null;
  return [cleaned, place.name, place.city].filter(Boolean).join(' ');
}

function dedupePhotos(list) {
  const seen = new Set();
  const out = [];
  for (const item of list) {
    if (!item?.url || seen.has(item.url)) continue;
    seen.add(item.url);
    out.push(item);
  }
  return out;
}

export async function resolvePlaceSpotPhotos({ place = {}, spots = [], lang = 'en' }) {
  const isAirport = place.category === 'airport' || Boolean(place.iata) || String(place.placeId || '').startsWith('seed:airport-');
  const maxPlaceDistM = isAirport ? 18000 : 10000;
  const maxSubSpotDistM = isAirport ? 8000 : 4000;
  const dispLabel = lang === 'zh' ? place.nameZh || place.name || '' : place.name || '';

  let placePool = [];
  if (Array.isArray(place.placePhotos) && place.placePhotos.length > 0) {
    placePool = place.placePhotos.map((ph) => toProxyPhotoItem(ph, dispLabel)).filter(Boolean);
  } else if (place.photo) {
    const single = toProxyPhotoItem({ name: place.photo }, dispLabel);
    if (single) placePool.push(single);
  }

  if (placePool.length < 4 && hasPlaces()) {
    if (place.placeId && !String(place.placeId).includes(':')) {
      const byId = await fetchGooglePlacePhotosById(place.placeId, dispLabel, lang);
      placePool = dedupePhotos([...placePool, ...byId]);
    }
    if (placePool.length < 4) {
      const qEn = [SEED_WIKI_TITLES[place.placeId] || place.name, place.city, place.country].filter(Boolean).join(' ');
      const byEn = await fetchGooglePlacePhotosByQuery({
        query: qEn,
        lat: place.lat,
        lng: place.lng,
        maxDistM: maxPlaceDistM,
        limit: 3,
        lang,
      });
      placePool = dedupePhotos([...placePool, ...byEn]);
    }
    if (placePool.length < 3 && place.nameZh && place.nameZh !== place.name) {
      const qZh = [place.nameZh, place.cityZh || place.city].filter(Boolean).join(' ');
      const byZh = await fetchGooglePlacePhotosByQuery({
        query: qZh,
        lat: place.lat,
        lng: place.lng,
        maxDistM: maxPlaceDistM,
        limit: 3,
        lang,
      });
      placePool = dedupePhotos([...placePool, ...byZh]);
    }
  }

  if (placePool.length < 3) {
    const commons = await fetchCommonsPhotosForPlace(place);
    placePool = dedupePhotos([...placePool, ...commons]);
  }

  if (placePool.length === 0) {
    const wikiSingle = await resolvePlaceImageUrl(place);
    if (wikiSingle) {
      placePool.push({
        url: wikiSingle,
        placeLabel: dispLabel,
        author: '',
        authorUri: '',
        source: 'wikipedia',
        widthPx: 0,
        heightPx: 0,
      });
    }
  }

  const targetSpots = Array.isArray(spots) && spots.length > 0 ? spots.slice(0, 4) : [null];
  const subPools = await Promise.all(
    targetSpots.map(async (sp) => {
      if (!hasPlaces()) return [];
      const sq = buildSubSpotQuery(sp, place);
      if (!sq) return [];
      return fetchGooglePlacePhotosByQuery({
        query: sq,
        lat: place.lat,
        lng: place.lng,
        maxDistM: maxSubSpotDistM,
        limit: 2,
        lang,
      });
    })
  );

  const usedLeadUrls = new Set();
  const spotPhotos = targetSpots.map((_sp, idx) => {
    const rotatedMain = placePool.length
      ? [...placePool.slice(idx % placePool.length), ...placePool.slice(0, idx % placePool.length)]
      : [];
    const combined = dedupePhotos([...(subPools[idx] || []), ...rotatedMain]);
    if (combined.length > 1) {
      const unusedIdx = combined.findIndex((item) => !usedLeadUrls.has(item.url));
      if (unusedIdx > 0) {
        const [picked] = combined.splice(unusedIdx, 1);
        combined.unshift(picked);
      }
    }
    if (combined[0]) usedLeadUrls.add(combined[0].url);
    return combined.slice(0, 5);
  });

  return {
    spotPhotos,
    placePhotos: placePool.slice(0, 8),
  };
}
