export const COMPLETION_BONUS = 50;
export const PERSONAL_XP = 10;

export const INTERESTS = ['history', 'architecture', 'photography', 'nature', 'food', 'culture', 'hidden gems'] as const;

export const TASK_LABEL: Record<string, string> = {
  gps: 'Arrive',
  history: 'Field notes',
  photo: 'Photo hunt',
  quiz: 'Quiz',
  soundscape: 'Soundscape',
  observe: 'Observe',
  personal: 'Your own',
};

export const BUCKETS: { id: string; label: string }[] = [
  { id: 'near-you', label: 'Near you' },
  { id: 'hidden-gem', label: 'Hidden gems' },
  { id: 'historical', label: 'Historical' },
  { id: 'nature', label: 'Nature & outdoors' },
  { id: 'collection', label: 'Complete your collection' },
  { id: 'somewhere-new', label: 'Somewhere new' },
];
