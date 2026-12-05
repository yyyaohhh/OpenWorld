import type { Mode, Place, Quest, QuestBundle, Record_, Save, Task } from './types';
import { COMPLETION_BONUS } from './constants';

const KEY = 'terra-incognita/v1';

const blankSave = (): Save => ({
  xp: 0,
  active: {},
  awarded: [],
  records: {},
  interests: ['history', 'architecture', 'hidden gems'],
  minutes: 30,
});

export type Store = { real: Save; demo: Save };

export function load(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { real: blankSave(), demo: blankSave() };
    const parsed = JSON.parse(raw) as Partial<Store>;
    return { real: { ...blankSave(), ...parsed.real }, demo: { ...blankSave(), ...parsed.demo } };
  } catch {
    return { real: blankSave(), demo: blankSave() };
  }
}

export function save(store: Store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch (e) {
    // Quota is usually photos. Drop the oldest photos and try once more.
    try {
      const trimmed: Store = JSON.parse(JSON.stringify(store));
      for (const mode of ['real', 'demo'] as Mode[]) {
        for (const r of Object.values(trimmed[mode].records)) r.photos = r.photos.slice(-1);
      }
      localStorage.setItem(KEY, JSON.stringify(trimmed));
    } catch {
      console.warn('Could not persist progress', e);
    }
  }
}

export const resetMode = (store: Store, mode: Mode): Store => ({ ...store, [mode]: blankSave() });

/* ---------------- XP, paid at most once per task ---------------- */
export function awardKey(placeId: string, taskId: string) {
  return `${placeId}:${taskId}`;
}

export function payOut(save_: Save, placeId: string, taskId: string, xp: number): { save: Save; paid: number } {
  const key = awardKey(placeId, taskId);
  if (save_.awarded.includes(key)) return { save: save_, paid: 0 };
  return { save: { ...save_, xp: save_.xp + xp, awarded: [...save_.awarded, key] }, paid: xp };
}

/* ---------------- quest progress ---------------- */
export const requiredTasks = (q: Quest) => q.tasks.filter((t) => t.required);
export const requiredDone = (q: Quest) => requiredTasks(q).every((t) => t.done);
export const allDone = (q: Quest) => q.tasks.every((t) => t.done);
export const doneCount = (q: Quest) => q.tasks.filter((t) => t.done).length;

export function setTask(bundle: QuestBundle, taskId: string, patch: Partial<Task>): QuestBundle {
  return { ...bundle, quest: { ...bundle.quest, tasks: bundle.quest.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)) } };
}

export function addTask(bundle: QuestBundle, title: string, xp: number): QuestBundle {
  const id = `p${Date.now().toString(36)}`;
  const task: Task = {
    id,
    title: title.slice(0, 90),
    description: 'Your own challenge for this place.',
    type: 'personal',
    criteria: 'Marked complete by you.',
    required: false,
    xp,
    source: 'player',
    done: false,
  };
  return { ...bundle, quest: { ...bundle.quest, tasks: [...bundle.quest.tasks, task] } };
}

export function removeTask(bundle: QuestBundle, taskId: string): QuestBundle {
  return { ...bundle, quest: { ...bundle.quest, tasks: bundle.quest.tasks.filter((t) => t.id !== taskId) } };
}

/* ---------------- unlocking ---------------- */
export function makeRecord(place: Place, bundle: QuestBundle, mode: Mode, existing?: Record_, photos: string[] = []): Record_ {
  const q = bundle.quest;
  return {
    placeId: place.placeId,
    name: place.name,
    area: place.area,
    address: place.address,
    lat: place.lat,
    lng: place.lng,
    category: place.category || 'landmark',
    questTitle: q.title,
    story: bundle.story,
    sources: bundle.sources || [],
    unlockedAt: existing?.unlockedAt ?? Date.now(),
    xp: q.tasks.filter((t) => t.done).reduce((n, t) => n + t.xp, 0) + COMPLETION_BONUS,
    tasksDone: doneCount(q),
    tasksTotal: q.tasks.length,
    mastered: allDone(q),
    photos: [...(existing?.photos ?? []), ...photos].slice(-3),
    note: existing?.note ?? '',
    voice: existing?.voice,
    simulated: mode === 'demo',
  };
}

/* ---------------- achievements ---------------- */
export type Achievement = { id: string; name: string; hint: string; got: boolean; progress: string };

export function achievements(save_: Save): Achievement[] {
  const rs = Object.values(save_.records);
  const by = (cat: string) => rs.filter((r) => r.category === cat).length;
  const cities = new Set(rs.map((r) => r.area || r.address?.split(',').slice(-2, -1)[0] || 'unknown'));
  const mk = (id: string, name: string, hint: string, have: number, need: number): Achievement => ({
    id,
    name,
    hint,
    got: have >= need,
    progress: `${Math.min(have, need)}/${need}`,
  });
  return [
    mk('first', 'First Light', 'Unlock your first place', rs.length, 1),
    mk('heritage', 'Heritage Hunter', 'Unlock 5 historical places', by('history'), 5),
    mk('nature', 'Nature Explorer', 'Unlock 5 green places', by('nature'), 5),
    mk('urban', 'Urban Wanderer', 'Unlock 10 places in all', rs.length, 10),
    mk('districts', 'Ground Covered', 'Unlock places in 5 districts', cities.size, 5),
    mk('master', 'Completionist', 'Master a place by finishing every task', rs.filter((r) => r.mastered).length, 1),
  ];
}
