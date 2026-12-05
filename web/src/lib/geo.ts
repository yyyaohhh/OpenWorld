import type { LatLng } from '../types';
import type { Lang } from '../i18n';

export function metres(a: LatLng, b: LatLng): number {
  const R = 6371000;
  const p = Math.PI / 180;
  const dLat = (b.lat - a.lat) * p;
  const dLng = (b.lng - a.lng) * p;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * p) * Math.cos(b.lat * p) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

export const prettyDistance = (m?: number, lang: Lang = 'en') => {
  if (m == null) return '';
  if (lang === 'zh') {
    return m < 950 ? `${Math.round(m / 10) * 10} 米` : `${(m / 1000).toFixed(m < 9500 ? 1 : 0)} 公里`;
  }
  return m < 950 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(m < 9500 ? 1 : 0)} km`;
};

/** Web Mercator, 256 px world at zoom 0. */
export function project({ lat, lng }: LatLng) {
  const s = Math.min(Math.max(Math.sin((lat * Math.PI) / 180), -0.9999), 0.9999);
  return { x: 128 + (lng * 256) / 360, y: 128 - (0.5 * Math.log((1 + s) / (1 - s)) * 256) / (2 * Math.PI) };
}

export function unproject({ x, y }: { x: number; y: number }): LatLng {
  const lng = ((x - 128) * 360) / 256;
  const t = ((128 - y) * 2 * Math.PI) / 256;
  return { lat: (180 / Math.PI) * Math.atan(Math.sinh(t)), lng };
}

export const metresPerPixel = (lat: number, zoom: number) =>
  (156543.03392 * Math.cos((lat * Math.PI) / 180)) / 2 ** zoom;
