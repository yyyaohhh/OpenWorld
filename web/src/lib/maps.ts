/* eslint-disable @typescript-eslint/no-explicit-any */
let pending: Promise<any> | null = null;

export function loadGoogleMaps(key: string): Promise<any> {
  if (!key) return Promise.reject(new Error('No Maps browser key configured'));
  if ((window as any).google?.maps) return Promise.resolve((window as any).google.maps);
  if (pending) return pending;

  pending = new Promise((resolve, reject) => {
    const cbName = '__terraMapsReady';
    (window as any)[cbName] = () => resolve((window as any).google.maps);
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&loading=async&callback=${cbName}`;
    s.onerror = () => reject(new Error('Google Maps JavaScript API failed to load. Check the key and its referrer restrictions.'));
    document.head.appendChild(s);
    setTimeout(() => reject(new Error('Google Maps timed out')), 12000);
  });
  return pending;
}

/** Dark expedition-atlas styling. Keeps enough geography legible under the fog. */
export const MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#17222f' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#7d8fa3' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0b121b' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#2b3c50' }] },
  { featureType: 'administrative.land_parcel', stylers: [{ visibility: 'off' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#9fb0c4' }] },
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#1b2d22' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1f2d3d' }] },
  { featureType: 'road', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#25364a' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#2d4057' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0a1420' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#3f5569' }] },
];

/** Daylight expedition atlas: warm paper, muted ink, same legibility under the fog. */
export const MAP_STYLE_LIGHT = [
  { elementType: 'geometry', stylers: [{ color: '#f2ecdd' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#6b5c3e' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#fbf7ec' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#d8cdb2' }] },
  { featureType: 'administrative.land_parcel', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#d9e3c8' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#fdfaf2' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#f3e3bd' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c3d7de' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#7c8f98' }] },
];
