/**
 * Real places only. Every candidate the AI ever sees comes from Google Places,
 * so Gemini can never invent a destination, a coordinate or an address.
 */
const ENDPOINT = 'https://places.googleapis.com/v1/places:searchNearby';

const FIELDS = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.location',
  'places.types',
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
  'place_of_worship',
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
  [/museum|art_gallery|cultural/, 'culture'],
  [/historical|monument|memorial|cemetery/, 'history'],
  [/park|garden|hiking|natural|beach|forest/, 'nature'],
  [/place_of_worship|church|mosque|temple|synagogue|hindu/, 'sacred'],
  [/market|food|restaurant|cafe|bakery/, 'food'],
];

export function categoryOf(types = []) {
  const s = types.join(' ');
  for (const [re, cat] of CATEGORIES) if (re.test(s)) return cat;
  return 'landmark';
}

export async function nearby({ lat, lng, radius = 2500, limit = 20 }) {
  const key = process.env.PLACES_SERVER_KEY;
  if (!key) return { places: [], source: 'none' };

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'X-Goog-Api-Key': key,
      'X-Goog-FieldMask': FIELDS,
    },
    body: JSON.stringify({
      includedTypes: INCLUDED,
      maxResultCount: Math.min(20, limit),
      rankPreference: 'POPULARITY',
      locationRestriction: { circle: { center: { latitude: lat, longitude: lng }, radius: Math.min(50000, radius) } },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    const err = new Error(`Places ${res.status}: ${body.slice(0, 300)}`);
    err.status = res.status === 403 ? 403 : 502;
    throw err;
  }

  const json = await res.json();
  const places = (json.places || []).map((p) => {
    const loc = { lat: p.location?.latitude, lng: p.location?.longitude };
    return {
      placeId: p.id,
      name: p.displayName?.text || 'Unnamed place',
      address: p.formattedAddress || '',
      lat: loc.lat,
      lng: loc.lng,
      types: p.types || [],
      kind: p.primaryTypeDisplayName?.text || '',
      category: categoryOf(p.types || []),
      rating: p.rating || null,
      ratingCount: p.userRatingCount || 0,
      blurb: p.editorialSummary?.text || '',
      photo: p.photos?.[0]?.name || null,
      distance: Math.round(metresBetween({ lat, lng }, loc)),
    };
  });

  places.sort((a, b) => a.distance - b.distance);
  return { places, source: 'places-api' };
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
