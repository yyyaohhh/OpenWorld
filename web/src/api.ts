import type { Config, PhotoSpot, Place, QuestBundle, SpotRefPhoto, Task, Verdict } from './types';
import type { Lang } from './i18n';
import { getSavedLang } from './i18n';

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

export const getConfig = () => fetch('/api/config').then((r) => r.json() as Promise<Config>);

export const getNearby = (
  lat: number,
  lng: number,
  radius = 3500,
  filter: 'all' | 'airport' | 'unesco' = 'all',
  lang: Lang = getSavedLang()
) =>
  fetch(`/api/places/nearby?lat=${lat}&lng=${lng}&radius=${radius}&filter=${filter}&lang=${lang}`).then(
    (r) => r.json() as Promise<{ places: Place[]; source: string }>
  );

export const searchPlaces = (q: string, lat?: number, lng?: number, lang: Lang = getSavedLang()) => {
  const params = new URLSearchParams({ q, lang });
  if (lat != null && Number.isFinite(lat)) params.set('lat', String(lat));
  if (lng != null && Number.isFinite(lng)) params.set('lng', String(lng));
  return fetch(`/api/places/search?${params.toString()}`).then(
    (r) => r.json() as Promise<{ places: Place[]; source: string }>
  );
};

export const getQuest = (
  place: Place,
  profile: { interests: string[]; minutes: number; history: string[] },
  fresh = false,
  lang: Lang = getSavedLang()
) => post<QuestBundle>('/api/quest', { place, profile, fresh, lang });

export const getPhotoSpots = (place: Partial<Place>) =>
  post<{ photoSpots: PhotoSpot[]; spotPhotos?: SpotRefPhoto[][]; placePhotos?: SpotRefPhoto[] }>('/api/photo-spots', {
    place,
  });

export const getPlaceSpotPhotos = (place: Partial<Place>, spots: PhotoSpot[]) =>
  post<{ spotPhotos: SpotRefPhoto[][]; placePhotos: SpotRefPhoto[] }>('/api/place-photos', {
    place,
    spots,
  });

export const verifyPhoto = (
  task: Task,
  place: Place,
  image: { data: string; mimeType: string },
  lang: Lang = getSavedLang()
) => post<Verdict>('/api/verify/photo', { task, place, image, lang });

export const verifySound = (
  task: Task,
  place: Place,
  audio: { data: string; mimeType: string },
  lang: Lang = getSavedLang()
) => post<Verdict>('/api/verify/sound', { task, place, audio, lang });

export const sendJournal = (
  audio: { data: string; mimeType: string },
  placeName: string,
  lang: Lang = getSavedLang()
) => post<{ transcript: string; caption: string; mood: string }>('/api/journal', { audio, placeName, lang });

export const recommend = (
  lat: number,
  lng: number,
  completed: string[],
  profile: { interests: string[]; minutes: number; history: string[] },
  lang: Lang = getSavedLang()
) =>
  post<{ picks: (Place & { bucket: string; hook: string; reason: string; minutes: number })[]; origin?: string; note?: string }>(
    '/api/recommend',
    { lat, lng, completed, profile, lang }
  );

export async function narrate(
  text: string,
  voice: 'gentle-female' | 'gentle-male' = 'gentle-female',
  lang: Lang = getSavedLang(),
  signal?: AbortSignal
): Promise<string> {
  const res = await fetch('/api/narrate', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ text, voice, lang }),
    signal,
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Narration failed');
  return URL.createObjectURL(await res.blob());
}
