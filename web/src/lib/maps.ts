/* eslint-disable @typescript-eslint/no-explicit-any */
import { getSavedLang, type Lang } from '../i18n';

let pending: Promise<any> | null = null;

export function loadGoogleMaps(key: string, lang: Lang = getSavedLang()): Promise<any> {
  if (!key) return Promise.reject(new Error('No Maps browser key configured'));
  if ((window as any).google?.maps) return Promise.resolve((window as any).google.maps);
  if (pending) return pending;

  pending = new Promise((resolve, reject) => {
    const cbName = '__terraMapsReady';
    (window as any)[cbName] = () => resolve((window as any).google.maps);
    const s = document.createElement('script');
    s.async = true;
    const mapLang = lang === 'zh' ? 'zh-CN' : 'en';
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&language=${mapLang}&v=weekly&loading=async&callback=${cbName}`;
    s.onerror = () => reject(new Error('Google Maps JavaScript API failed to load. Check the key and its referrer restrictions.'));
    document.head.appendChild(s);
    setTimeout(() => reject(new Error('Google Maps timed out')), 12000);
  });
  return pending;
}

/** Pelagic Astrolabe Night Map: deep marine abyss, celadon contours, emerald parks. */
export const MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#0d2030' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#7ea3bd' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#06121c' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#1f3f58' }] },
  { featureType: 'administrative.land_parcel', stylers: [{ visibility: 'off' }] },
  { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#b4d0e4' }] },
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#0f2c28' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#152e42' }] },
  { featureType: 'road', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#1b3952' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#244866' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#05111b' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#3d6987' }] },
];

/** Mineral Gallery Daylight Map: cool architectural limestone, cobalt hydrography, botanical sage. */
export const MAP_STYLE_LIGHT = [
  { elementType: 'geometry', stylers: [{ color: '#eef2f6' }] },
  { elementType: 'labels.icon', stylers: [{ visibility: 'off' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#47586b' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#f8fafc' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#cbd5e1' }] },
  { featureType: 'administrative.land_parcel', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#d7ece2' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#ffffff' }] },
  { featureType: 'road', elementType: 'labels', stylers: [{ visibility: 'off' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#f8fafc' }] },
  { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#dce6f2' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#c2daf0' }] },
  { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#567999' }] },
];
