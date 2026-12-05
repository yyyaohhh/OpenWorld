import type { Config, Place, QuestBundle, Task, Verdict } from './types';

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || `${res.status} ${res.statusText}`);
  return res.json() as Promise<T>;
}

export const getConfig = () => fetch('/api/config').then((r) => r.json() as Promise<Config>);

export const getNearby = (lat: number, lng: number, radius = 3000) =>
  fetch(`/api/places/nearby?lat=${lat}&lng=${lng}&radius=${radius}`).then(
    (r) => r.json() as Promise<{ places: Place[]; source: string }>
  );

export const getQuest = (place: Place, profile: { interests: string[]; minutes: number; history: string[] }, fresh = false) =>
  post<QuestBundle>('/api/quest', { place, profile, fresh });

export const verifyPhoto = (task: Task, place: Place, image: { data: string; mimeType: string }) =>
  post<Verdict>('/api/verify/photo', { task, place, image });

export const verifySound = (task: Task, place: Place, audio: { data: string; mimeType: string }) =>
  post<Verdict>('/api/verify/sound', { task, place, audio });

export const sendJournal = (audio: { data: string; mimeType: string }, placeName: string) =>
  post<{ transcript: string; caption: string; mood: string }>('/api/journal', { audio, placeName });

export const recommend = (lat: number, lng: number, completed: string[], profile: { interests: string[]; minutes: number; history: string[] }) =>
  post<{ picks: (Place & { bucket: string; hook: string; reason: string; minutes: number })[]; origin?: string; note?: string }>(
    '/api/recommend',
    { lat, lng, completed, profile }
  );

export async function narrate(text: string): Promise<string> {
  const res = await fetch('/api/narrate', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ text }) });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Narration failed');
  return URL.createObjectURL(await res.blob());
}
