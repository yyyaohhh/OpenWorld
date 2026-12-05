export type LatLng = { lat: number; lng: number };

export type Place = {
  placeId: string;
  name: string;
  address?: string;
  area?: string;
  lat: number;
  lng: number;
  types?: string[];
  kind?: string;
  category?: string;
  rating?: number | null;
  ratingCount?: number;
  blurb?: string;
  photo?: string | null;
  distance?: number;
};

export type TaskType = 'gps' | 'history' | 'photo' | 'quiz' | 'soundscape' | 'observe' | 'personal';

export type Task = {
  id: string;
  title: string;
  description: string;
  type: TaskType;
  criteria: string;
  required: boolean;
  xp: number;
  source: 'ai' | 'fallback' | 'player';
  done: boolean;
  question?: string;
  options?: string[];
  answerIndex?: number;
  /** how it was proved */
  proof?: {
    method: 'gps' | 'gemini-vision' | 'gemini-audio' | 'quiz' | 'read' | 'manual';
    confidence?: number;
    saw?: string;
    feedback?: string;
    at: number;
  };
};

export type Quest = {
  title: string;
  intro: string;
  difficulty: 'easy' | 'standard' | 'expedition';
  minutes: number;
  tasks: Task[];
  totalXp: number;
};

export type Source = { title: string; uri: string };

export type QuestBundle = {
  story: string;
  sources: Source[];
  quest: Quest;
  origin: 'seed-cache' | 'memory-cache' | 'gemini-live';
  grounded: boolean;
  models?: Record<string, string>;
};

export type Record_ = {
  placeId: string;
  name: string;
  area?: string;
  address?: string;
  lat: number;
  lng: number;
  category: string;
  questTitle: string;
  story: string;
  sources: Source[];
  unlockedAt: number;
  xp: number;
  tasksDone: number;
  tasksTotal: number;
  mastered: boolean;
  photos: string[];
  note: string;
  voice?: { caption: string; transcript: string; mood: string };
  simulated: boolean;
};

export type Save = {
  xp: number;
  /** quest state in progress, keyed by placeId */
  active: Record<string, QuestBundle>;
  /** "placeId:taskId" for every XP award already paid out */
  awarded: string[];
  records: Record<string, Record_>;
  interests: string[];
  minutes: number;
};

export type Mode = 'real' | 'demo';

export type Verdict = {
  pass: boolean;
  confidence: number;
  saw: string;
  feedback: string;
  method?: string;
  model?: string;
};

export type Config = {
  mapsKey: string;
  unlockRadiusM: number;
  arrivalRadiusM: number;
  hasGemini: boolean;
  hasPlaces: boolean;
  demoLocations: Place[];
  xp: Record<string, number>;
  completionBonus: number;
};
