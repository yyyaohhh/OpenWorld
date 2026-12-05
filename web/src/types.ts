export type LatLng = { lat: number; lng: number };

export type PlacePhotoToken = {
  name: string;
  widthPx?: number;
  heightPx?: number;
  author?: string;
  authorUri?: string;
};

export type SpotRefPhoto = {
  url: string;
  placeLabel?: string;
  author?: string;
  authorUri?: string;
  source: 'google-places' | 'wikimedia' | 'wikipedia';
  widthPx?: number;
  heightPx?: number;
};

export type Place = {
  placeId: string;
  name: string;
  nameZh?: string;
  address?: string;
  area?: string;
  areaZh?: string;
  city?: string;
  cityZh?: string;
  country?: string;
  countryZh?: string;
  countryCode?: string;
  continent?: string;
  iata?: string;
  airportTier?: 'large' | 'medium';
  unescoRef?: string;
  unescoYear?: number;
  lat: number;
  lng: number;
  types?: string[];
  kind?: string;
  category?: string;
  rating?: number | null;
  ratingCount?: number;
  blurb?: string;
  photo?: string | null;
  placePhotos?: PlacePhotoToken[];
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

export type PhotoFraming =
  | 'low-angle'
  | 'symmetry'
  | 'over-shoulder'
  | 'silhouette'
  | 'reflection'
  | 'candid-walk';

export type PhotoSpot = {
  title: string;
  titleZh?: string;
  lens: string;
  bestLight: string;
  framing: PhotoFraming;
  spot: string;
  spotZh?: string;
  angle: string;
  angleZh?: string;
  pose: string;
  poseZh?: string;
};

export type Quest = {
  title: string;
  intro: string;
  difficulty: 'easy' | 'standard' | 'expedition';
  minutes: number;
  tasks: Task[];
  photoSpots?: PhotoSpot[];
  totalXp: number;
};

export type Source = { title: string; uri: string };

export type QuestBundle = {
  story: string;
  sources: Source[];
  quest: Quest;
  origin: 'seed-cache' | 'memory-cache' | 'gemini-live' | 'atlas-fallback';
  grounded: boolean;
  lang?: 'zh' | 'en';
  place?: Place;
  models?: Record<string, string>;
};

export type Record_ = {
  placeId: string;
  name: string;
  nameZh?: string;
  area?: string;
  areaZh?: string;
  city?: string;
  cityZh?: string;
  country?: string;
  countryZh?: string;
  countryCode?: string;
  continent?: string;
  iata?: string;
  airportTier?: 'large' | 'medium';
  unescoRef?: string;
  unescoYear?: number;
  address?: string;
  lat: number;
  lng: number;
  category: string;
  questTitle: string;
  story: string;
  sources: Source[];
  unlockedAt: number;
  unlockRadiusM?: number;
  /** reserved for future H3 hexagonal grid cells */
  h3Cells?: string[];
  xp: number;
  tasksDone: number;
  tasksTotal: number;
  mastered: boolean;
  photos: string[];
  photoSpots?: PhotoSpot[];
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
  /** player-configurable unlock radius override in metres */
  unlockRadiusM?: number;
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

export type AiMode = 'env' | 'openai' | 'local' | 'off';

export type AiSettings = {
  mode: AiMode;
  activeProvider: 'openai' | 'local' | 'gemini' | 'off';
  baseUrl: string;
  model: string;
  visionModel: string;
  hasSavedKey: boolean;
  hasEnvKey: boolean;
  enabled: boolean;
  label: string;
  labelZh?: string;
};

export type DbStats = {
  engine: string;
  sqliteVersion: string;
  journalMode: string;
  dbPath: string;
  sizeBytes: number;
  recordsCount: number;
  activeQuestsCount: number;
  photosCount: number;
  cacheCount: number;
  updatedAt: number | null;
};

export type Config = {
  mapsKey: string;
  unlockRadiusM: number;
  arrivalRadiusM: number;
  hasGemini: boolean;
  aiSettings?: AiSettings;
  dbStats?: DbStats;
  hasNeuralTts?: boolean;
  hasPlaces: boolean;
  demoLocations: Place[];
  worldDemoLocations?: Place[];
  unescoLocations?: Place[];
  airportLocations?: Place[];
  xp: Record<string, number>;
  completionBonus: number;
};
