/**
 * Real places, worldwide. Every candidate the AI ever sees comes from Google Places
 * (or verified open geographical fallbacks when unconfigured), so Gemini can never
 * invent a destination, a coordinate or an address.
 */
import { AIRPORT_LOCATIONS, UNESCO_LOCATIONS } from './seed/landmarks.js';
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
  'airport',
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
  [/airport|heliport|aerodrome/, 'airport'],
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

const NON_AIRPORT_SUBPLACE = /\b(lost and found|cafe|café|coffee|restaurant|bar|grill|kitchen|bistro|lounge|duty[- ]?free|shop|store|boutique|parking|car rental|rent[- ]a[- ]car|hotel|inn|suites|currency|exchange|atm|baggage|office|cargo)\b|(咖啡|餐厅|食堂|酒吧|贵宾室|休息室|免税|商店|停车场|租车|酒店|宾馆|货币兑换|行李寄存|失物招领|货运)/i;

export function isTrueAirport(p = {}) {
  if (String(p.placeId || '').startsWith('seed:airport-')) return true;
  if (p.iata && p.category === 'airport' && !p.types?.length) return true;
  const typesStr = (p.types || []).join(' ');
  if (/restaurant|cafe|bar|store|lodging|parking|car_rental|bank|atm|clothing_store|convenience_store/.test(typesStr)) {
    return false;
  }
  if (NON_AIRPORT_SUBPLACE.test(p.name || '')) return false;
  if (p.primaryType && /airport|heliport|aerodrome/.test(p.primaryType)) return true;
  if (/\b(international airport|regional airport|municipal airport|city airport|airfield|aerodrome|aeroport|aéroport|flughafen)\b|(国际机场|机场|空港|飞行场)/i.test(`${p.name || ''} ${p.kind || ''}`)) {
    return true;
  }
  return Boolean(p.category === 'airport' && (/\bairport\b/i.test(p.name || '') || /机场|空港/.test(p.name || '')));
}

export function enrichCollections(place) {
  const zhSeed = PLACE_NAMES_ZH[place?.placeId];
  const out = zhSeed ? { ...zhSeed, ...place, nameZh: place.nameZh || zhSeed.nameZh, areaZh: place.areaZh || zhSeed.areaZh, cityZh: place.cityZh || zhSeed.cityZh, countryZh: place.countryZh || zhSeed.countryZh } : { ...place };
  if (!out.continent) out.continent = continentOf(out.countryCode, out.country);

  const isAirport = isTrueAirport(out);
  if (!isAirport && out.category === 'airport') {
    out.category = categoryOf((out.types || []).filter((t) => !/airport|heliport|aerodrome/.test(t)));
  }

  if (isAirport) {
    out.category = 'airport';
    const seedAp = Number.isFinite(out.lat)
      ? AIRPORT_LOCATIONS.find((a) => metresBetween(a, out) < 3800)
      : null;
    if (seedAp) {
      out.iata = out.iata || seedAp.iata;
      out.airportTier = out.airportTier || seedAp.airportTier;
      out.nameZh = out.nameZh || seedAp.nameZh;
      out.cityZh = out.cityZh || seedAp.cityZh;
      out.countryZh = out.countryZh || seedAp.countryZh;
    } else {
      const m = /\(([A-Z]{3})\)/.exec(out.name || '') || /\b([A-Z]{3})\s+Airport\b/.exec(out.name || '');
      if (m && !out.iata) out.iata = m[1];
      if (!out.airportTier) {
        out.airportTier = /international|intl|intercontinental|国际/i.test(`${out.name || ''} ${out.kind || ''}`) ? 'large' : 'medium';
      }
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

function normalisePlace(p, origin, lang = 'en') {
  const loc = { lat: p.location?.latitude, lng: p.location?.longitude };
  const geo = parseGeo(p.addressComponents || [], p.formattedAddress || '');
  const dispName = p.displayName?.text || (lang === 'zh' ? '未命名地点' : 'Unnamed place');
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

export async function nearby({ lat, lng, radius = 3000, limit = 20, filter = 'all', lang = 'en' }) {
  const key = process.env.PLACES_SERVER_KEY;
  if (!key) return { places: [], source: 'none' };

  const types = filter === 'airport' ? ['airport'] : INCLUDED;
  const startRadius = filter === 'airport' ? Math.max(radius, 28000) : radius;

  let places = await fetchNearbyOnce({ lat, lng, radius: startRadius, limit, key, types, lang });
  // Sparse towns, islands or countryside: widen automatically so the world map is never barren.
  if (places.length < 3 && startRadius < 15000) {
    places = await fetchNearbyOnce({ lat, lng, radius: 15000, limit, key, types, lang });
  }
  if (places.length === 0 && startRadius < 45000) {
    places = await fetchNearbyOnce({ lat, lng, radius: 45000, limit, key, types, lang });
  }

  if (filter === 'airport') {
    places = places.filter((p) => p.category === 'airport');
  }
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
        'User-Agent': 'TerraIncognita-Hackathon/1.0',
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
      'User-Agent': 'TerraIncognita-Hackathon/1.0',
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
      'User-Agent': 'TerraIncognita-Hackathon/1.0',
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
      'User-Agent': 'TerraIncognita-Hackathon/1.0',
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

/** Proxy Places photos so the server key never reaches the browser. */
export async function photoUrl(name, maxWidth = 800) {
  const key = process.env.PLACES_SERVER_KEY;
  if (!key || !name) return null;
  const res = await fetch(
    `https://places.googleapis.com/v1/${name}/media?maxWidthPx=${maxWidth}&skipHttpRedirect=true&key=${encodeURIComponent(key)}`
  );
  if (!res.ok) return null;
  const json = await res.json();
  return json.photoUri || null;
}
