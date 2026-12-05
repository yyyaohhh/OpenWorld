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

export const TASK_LABEL_ZH: Record<string, string> = {
  gps: '定位抵达',
  history: '田野考据',
  photo: '实景寻拍',
  quiz: '历史问答',
  soundscape: '声景采集',
  observe: '现场观察',
  personal: '专属目标',
};

export const BUCKETS: { id: string; label: string; labelZh: string }[] = [
  { id: 'near-you', label: 'Near you', labelZh: '就在身边' },
  { id: 'hidden-gem', label: 'Hidden gems', labelZh: '隐秘宝藏' },
  { id: 'historical', label: 'Historical', labelZh: '历史探秘' },
  { id: 'nature', label: 'Nature & outdoors', labelZh: '自然户外' },
  { id: 'collection', label: 'Complete your collection', labelZh: '补全印章图鉴' },
  { id: 'somewhere-new', label: 'Somewhere new', labelZh: '开拓新领域' },
];
