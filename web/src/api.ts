import type { AiMode, AiSettings, Config, DbStats, PhotoSpot, Place, QuestBundle, SpotRefPhoto, Task, Verdict } from './types';
import type { Store } from './store';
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

export const getPhotoSpots = (place: Partial<Place>, lang: Lang = getSavedLang()) =>
  post<{ photoSpots: PhotoSpot[]; spotPhotos?: SpotRefPhoto[][]; placePhotos?: SpotRefPhoto[] }>('/api/photo-spots', {
    place,
    lang,
  });

export const getPlaceSpotPhotos = (place: Partial<Place>, spots: PhotoSpot[], lang: Lang = getSavedLang()) =>
  post<{ spotPhotos: SpotRefPhoto[][]; placePhotos: SpotRefPhoto[] }>('/api/place-photos', {
    place,
    spots,
    lang,
  });

export const getAiSettings = () => fetch('/api/ai-settings').then((r) => r.json() as Promise<AiSettings>);

export const saveAiSettings = (payload: {
  mode: AiMode;
  baseUrl?: string;
  apiKey?: string;
  model?: string;
  visionModel?: string;
  reset?: boolean;
}) => post<AiSettings>('/api/ai-settings', payload);

export const testAiSettings = (payload: {
  mode: AiMode;
  baseUrl?: string;
  apiKey?: string;
  model?: string;
}) => post<{ ok: boolean; model: string; latencyMs: number; models?: string[] }>('/api/ai-settings/test', payload);

export const detectAiModels = (baseUrl: string, apiKey?: string) =>
  post<{ models: string[] }>('/api/ai-settings/models', { baseUrl, apiKey });

export const getDbStats = () => fetch('/api/db/stats').then((r) => r.json() as Promise<DbStats>);

export const getDbStore = () =>
  fetch('/api/db/store').then((r) => r.json() as Promise<{ store: Store; hasData: boolean; stats: DbStats }>);

export async function saveDbStore(store: Store): Promise<{ store: Store; stats: DbStats }> {
  const res = await fetch('/api/db/store', {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ store }),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `${res.status} ${res.statusText}`);
  return res.json() as Promise<{ store: Store; stats: DbStats }>;
}

export const syncDbStore = (store: Store) =>
  post<{ store: Store; stats: DbStats; migrated: boolean }>('/api/db/sync', { store });

export const importDbBackup = (backup: unknown, strategy: 'merge' | 'replace' = 'merge') =>
  post<{ store: Store; stats: DbStats }>('/api/db/import', { backup, strategy });

export async function downloadDbBackup(): Promise<void> {
  const res = await fetch('/api/db/export');
  if (!res.ok) throw new Error('Could not export database backup');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const day = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `terra-incognita-backup-${day}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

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
