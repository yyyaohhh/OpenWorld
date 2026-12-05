/**
 * Demo Mode locations. Simulated standing-points for indoor demos, where GPS is
 * unreliable. Progress made here is stored under a separate "demo" save slot and is
 * labelled as simulated everywhere it appears.
 */
export const DEMO_LOCATIONS = [
  { placeId: 'seed:fort-canning', name: 'Fort Canning Park', area: 'Civic District', lat: 1.2954, lng: 103.8465, category: 'history', address: 'River Valley Rd, Singapore', types: ['park', 'historical_landmark'] },
  { placeId: 'seed:merlion-park', name: 'Merlion Park', area: 'Marina Bay', lat: 1.2868, lng: 103.8545, category: 'landmark', address: '1 Fullerton Rd, Singapore', types: ['tourist_attraction', 'monument'] },
  { placeId: 'seed:chinatown', name: 'Chinatown (Kreta Ayer)', area: 'Outram', lat: 1.2819, lng: 103.8445, category: 'culture', address: 'Kreta Ayer Rd, Singapore', types: ['tourist_attraction', 'cultural_landmark'] },
  { placeId: 'seed:botanic-gardens', name: 'Singapore Botanic Gardens', area: 'Tanglin', lat: 1.3138, lng: 103.8159, category: 'nature', address: '1 Cluny Rd, Singapore', types: ['park', 'garden'] },
  { placeId: 'seed:kampong-glam', name: 'Kampong Glam', area: 'Rochor', lat: 1.3024, lng: 103.8591, category: 'sacred', address: 'Muscat St, Singapore', types: ['tourist_attraction', 'place_of_worship'] },
];

/**
 * Used only when the Places API is unavailable, so the map is never empty.
 * Weighted towards the south-west, near the buildathon venue at Pasir Panjang.
 */
export const FALLBACK_PLACES = [
  ...DEMO_LOCATIONS,
  { placeId: 'seed:reflections-bukit-chandu', name: 'Reflections at Bukit Chandu', area: 'Pasir Panjang', lat: 1.2778, lng: 103.7947, category: 'history', address: '31-K Pepys Rd, Singapore', types: ['museum', 'historical_landmark'] },
  { placeId: 'seed:labrador', name: 'Labrador Nature Reserve', area: 'Pasir Panjang', lat: 1.2663, lng: 103.802, category: 'nature', address: 'Labrador Villa Rd, Singapore', types: ['park', 'hiking_area'] },
  { placeId: 'seed:gillman-barracks', name: 'Gillman Barracks', area: 'Alexandra', lat: 1.2787, lng: 103.8032, category: 'culture', address: '9 Lock Rd, Singapore', types: ['art_gallery', 'historical_landmark'] },
  { placeId: 'seed:haw-par-villa', name: 'Haw Par Villa', area: 'Pasir Panjang', lat: 1.2831, lng: 103.7819, category: 'culture', address: '262 Pasir Panjang Rd, Singapore', types: ['tourist_attraction', 'cultural_landmark'] },
  { placeId: 'seed:mount-faber', name: 'Mount Faber Park', area: 'Telok Blangah', lat: 1.2718, lng: 103.8188, category: 'nature', address: 'Mount Faber Rd, Singapore', types: ['park'] },
  { placeId: 'seed:kent-ridge', name: 'Kent Ridge Park', area: 'Pasir Panjang', lat: 1.2836, lng: 103.7876, category: 'nature', address: 'Vigilante Dr, Singapore', types: ['park', 'hiking_area'] },
];
