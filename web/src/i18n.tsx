import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

export type Lang = 'zh' | 'en';

export const LANG_STORAGE_KEY = 'terra-incognita/lang';

export function getSavedLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'zh') return saved;
    if (typeof navigator !== 'undefined' && /^zh\b/i.test(navigator.language || '')) return 'zh';
  } catch {
    /* ignore */
  }
  return 'en';
}

const SEED_ZH_MAP: Record<
  string,
  { nameZh: string; areaZh?: string; cityZh?: string; countryZh?: string }
> = {
  'seed:fort-canning': { nameZh: '福康宁公园', areaZh: '市政区', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:merlion-park': { nameZh: '鱼尾狮公园', areaZh: '滨海湾', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:chinatown': { nameZh: '牛车水（水车路）', areaZh: '欧南园', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:botanic-gardens': { nameZh: '新加坡植物园', areaZh: '东陵', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:kampong-glam': { nameZh: '甘榜格南', areaZh: '梧槽', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:colosseum': { nameZh: '罗马斗兽场与古罗马广场', areaZh: '切利奥', cityZh: '罗马', countryZh: '意大利' },
  'seed:sensoji': { nameZh: '浅草寺（雷门）', areaZh: '浅草', cityZh: '东京', countryZh: '日本' },
  'seed:montmartre': { nameZh: '圣心大教堂与蒙马特高地', areaZh: '蒙马特', cityZh: '巴黎', countryZh: '法国' },
  'seed:central-park': { nameZh: '中央公园毕士达露台', areaZh: '曼哈顿', cityZh: '纽约', countryZh: '美国' },
  'seed:tower-bridge': { nameZh: '伦敦塔桥与泰晤士南岸', areaZh: '南华克', cityZh: '伦敦', countryZh: '英国' },
  'seed:giza': { nameZh: '狮身人面像与吉萨高原', areaZh: '哈拉姆', cityZh: '吉萨', countryZh: '埃及' },
  'seed:sydney-opera': { nameZh: '悉尼歌剧院与贝尼朗角', areaZh: '环形码头', cityZh: '悉尼', countryZh: '澳大利亚' },
  'seed:unesco-angkor': { nameZh: '吴哥窟', areaZh: '吴哥古迹公园', cityZh: '暹粒', countryZh: '柬埔寨' },
  'seed:unesco-kiyomizu': { nameZh: '清水寺（古都京都文化财）', areaZh: '东山区', cityZh: '京都', countryZh: '日本' },
  'seed:unesco-mutianyu': { nameZh: '慕田峪长城', areaZh: '怀柔区', cityZh: '北京', countryZh: '中国' },
  'seed:unesco-taj-mahal': { nameZh: '泰姬陵', areaZh: '泰姬甘吉', cityZh: '阿格拉', countryZh: '印度' },
  'seed:unesco-acropolis': { nameZh: '雅典卫城', areaZh: '普拉卡', cityZh: '雅典', countryZh: '希腊' },
  'seed:unesco-stonehenge': { nameZh: '巨石阵', areaZh: '索尔兹伯里平原', cityZh: '索尔兹伯里', countryZh: '英国' },
  'seed:unesco-statue-liberty': { nameZh: '自由女神像', areaZh: '自由岛', cityZh: '纽约', countryZh: '美国' },
  'seed:unesco-machu-picchu': { nameZh: '马丘比丘历史保护区', areaZh: '乌鲁班巴河谷', cityZh: '库斯科', countryZh: '秘鲁' },
  'seed:airport-sin': { nameZh: '新加坡樟宜机场与星耀樟宜', areaZh: '樟宜', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:airport-hnd': { nameZh: '东京羽田国际机场', areaZh: '大田区', cityZh: '东京', countryZh: '日本' },
  'seed:airport-pek': { nameZh: '北京首都国际机场 T3', areaZh: '顺义区', cityZh: '北京', countryZh: '中国' },
  'seed:airport-dxb': { nameZh: '迪拜国际机场', areaZh: '加尔胡德', cityZh: '迪拜', countryZh: '阿联酋' },
  'seed:airport-lhr': { nameZh: '伦敦希思罗机场', areaZh: '希灵登', cityZh: '伦敦', countryZh: '英国' },
  'seed:airport-cdg': { nameZh: '巴黎戴高乐机场', areaZh: '鲁瓦西', cityZh: '巴黎', countryZh: '法国' },
  'seed:airport-jfk': { nameZh: '纽约肯尼迪机场（TWA 航站楼）', areaZh: '皇后区', cityZh: '纽约', countryZh: '美国' },
  'seed:airport-syd': { nameZh: '悉尼金斯福德·史密斯机场', areaZh: '马斯科特', cityZh: '悉尼', countryZh: '澳大利亚' },
  'seed:airport-lcy': { nameZh: '伦敦城市机场（皇家船坞）', areaZh: '皇家船坞', cityZh: '伦敦', countryZh: '英国' },
  'seed:airport-xsp': { nameZh: '实里达机场历史航站区', areaZh: '实里达', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:reflections-bukit-chandu': { nameZh: '鸦片山岗战役纪念馆', areaZh: '巴西班让', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:labrador': { nameZh: '拉柏多自然保护区', areaZh: '巴西班让', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:gillman-barracks': { nameZh: '吉尔曼军营艺术区', areaZh: '亚历山大', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:haw-par-villa': { nameZh: '虎豹别墅', areaZh: '巴西班让', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:mount-faber': { nameZh: '花柏山公园', areaZh: '直落布兰雅', cityZh: '新加坡', countryZh: '新加坡' },
  'seed:kent-ridge': { nameZh: '肯特岗公园', areaZh: '巴西班让', cityZh: '新加坡', countryZh: '新加坡' },
};

const COUNTRY_ZH_BY_CC: Record<string, string> = {
  SG: '新加坡',
  JP: '日本',
  CN: '中国',
  HK: '中国香港',
  MO: '中国澳门',
  TW: '中国台湾',
  KR: '韩国',
  IN: '印度',
  TH: '泰国',
  VN: '越南',
  MY: '马来西亚',
  ID: '印度尼西亚',
  PH: '菲律宾',
  KH: '柬埔寨',
  AE: '阿联酋',
  QA: '卡塔尔',
  SA: '沙特阿拉伯',
  TR: '土耳其',
  GB: '英国',
  FR: '法国',
  IT: '意大利',
  DE: '德国',
  ES: '西班牙',
  PT: '葡萄牙',
  GR: '希腊',
  NL: '荷兰',
  BE: '比利时',
  CH: '瑞士',
  AT: '奥地利',
  IE: '爱尔兰',
  SE: '瑞典',
  NO: '挪威',
  DK: '丹麦',
  FI: '芬兰',
  IS: '冰岛',
  PL: '波兰',
  CZ: '捷克',
  HU: '匈牙利',
  US: '美国',
  CA: '加拿大',
  MX: '墨西哥',
  PE: '秘鲁',
  BR: '巴西',
  AR: '阿根廷',
  CL: '智利',
  CO: '哥伦比亚',
  EG: '埃及',
  MA: '摩洛哥',
  ZA: '南非',
  KE: '肯尼亚',
  TZ: '坦桑尼亚',
  AU: '澳大利亚',
  NZ: '新西兰',
};

const COUNTRY_ZH_BY_NAME: Record<string, string> = {
  singapore: '新加坡',
  japan: '日本',
  china: '中国',
  india: '印度',
  cambodia: '柬埔寨',
  'united arab emirates': '阿联酋',
  italy: '意大利',
  france: '法国',
  'united kingdom': '英国',
  greece: '希腊',
  'united states': '美国',
  peru: '秘鲁',
  egypt: '埃及',
  australia: '澳大利亚',
  'unknown country': '未知国家',
};

const CITY_ZH_BY_NAME: Record<string, string> = {
  singapore: '新加坡',
  rome: '罗马',
  tokyo: '东京',
  kyoto: '京都',
  paris: '巴黎',
  'new york': '纽约',
  london: '伦敦',
  salisbury: '索尔兹伯里',
  giza: '吉萨',
  cairo: '开罗',
  sydney: '悉尼',
  'siem reap': '暹粒',
  beijing: '北京',
  shanghai: '上海',
  agra: '阿格拉',
  athens: '雅典',
  cusco: '库斯科',
  dubai: '迪拜',
  'unknown city': '未知城市',
};

const COUNTRY_EN_BY_CC: Record<string, string> = {
  SG: 'Singapore',
  JP: 'Japan',
  CN: 'China',
  HK: 'Hong Kong',
  MO: 'Macau',
  TW: 'Taiwan',
  KR: 'South Korea',
  IN: 'India',
  TH: 'Thailand',
  VN: 'Vietnam',
  MY: 'Malaysia',
  ID: 'Indonesia',
  PH: 'Philippines',
  KH: 'Cambodia',
  AE: 'United Arab Emirates',
  QA: 'Qatar',
  SA: 'Saudi Arabia',
  TR: 'Turkey',
  GB: 'United Kingdom',
  FR: 'France',
  IT: 'Italy',
  DE: 'Germany',
  ES: 'Spain',
  PT: 'Portugal',
  GR: 'Greece',
  NL: 'Netherlands',
  BE: 'Belgium',
  CH: 'Switzerland',
  AT: 'Austria',
  IE: 'Ireland',
  SE: 'Sweden',
  NO: 'Norway',
  DK: 'Denmark',
  FI: 'Finland',
  IS: 'Iceland',
  PL: 'Poland',
  CZ: 'Czechia',
  HU: 'Hungary',
  US: 'United States',
  CA: 'Canada',
  MX: 'Mexico',
  PE: 'Peru',
  BR: 'Brazil',
  AR: 'Argentina',
  CL: 'Chile',
  CO: 'Colombia',
  EG: 'Egypt',
  MA: 'Morocco',
  ZA: 'South Africa',
  KE: 'Kenya',
  TZ: 'Tanzania',
  AU: 'Australia',
  NZ: 'New Zealand',
};

const CITY_EN_BY_ZH: Record<string, string> = Object.fromEntries(
  Object.entries(CITY_ZH_BY_NAME).map(([en, zhName]) => [
    zhName,
    en.replace(/\b\w/g, (c) => c.toUpperCase()),
  ])
);

const COUNTRY_EN_BY_ZH: Record<string, string> = {
  ...Object.fromEntries(
    Object.entries(COUNTRY_ZH_BY_CC).map(([cc, zhName]) => [zhName, COUNTRY_EN_BY_CC[cc] || cc])
  ),
  未知国家: 'Unknown Country',
};

export function localizeQuestTitle(raw: string | undefined, zh: boolean): string {
  const s = raw || '';
  if (!zh && s === '过往足迹点亮 · 迷雾已驱散') return 'Visited Footprint · Fog Cleared';
  if (zh && s === 'Visited Footprint · Fog Cleared') return '过往足迹点亮 · 迷雾已驱散';
  return s;
}
const CONTINENT_ZH: Record<string, string> = {
  Asia: '亚洲',
  Europe: '欧洲',
  'North America': '北美洲',
  'South America': '南美洲',
  Africa: '非洲',
  Oceania: '大洋洲',
};

const CATEGORY_ZH: Record<string, string> = {
  history: '历史古迹',
  culture: '人文艺术',
  nature: '自然生态',
  sacred: '神圣殿堂',
  food: '地道风味',
  landmark: '城市地标',
  airport: '航空枢纽',
};

const CATEGORY_EN: Record<string, string> = {
  history: 'History',
  culture: 'Culture',
  nature: 'Nature',
  sacred: 'Sacred',
  food: 'Food',
  landmark: 'Landmark',
  airport: 'Airport',
};

const INTEREST_ZH: Record<string, string> = {
  history: '历史古迹',
  architecture: '建筑美学',
  photography: '人文摄影',
  nature: '自然风光',
  food: '地道美食',
  culture: '在地文化',
  'hidden gems': '小众秘境',
};

export type PlaceLike = {
  placeId?: string;
  name?: string;
  nameZh?: string;
  area?: string;
  areaZh?: string;
  city?: string;
  cityZh?: string;
  country?: string;
  countryZh?: string;
  countryCode?: string;
};

type I18nContextValue = {
  lang: Lang;
  zh: boolean;
  setLang: (l: Lang) => void;
  toggleLang: () => void;
  placeName: (p?: PlaceLike | null) => string;
  placeArea: (p?: PlaceLike | null) => string;
  placeCity: (p?: PlaceLike | null) => string;
  placeCountry: (p?: PlaceLike | null) => string;
  countryByCode: (cc: string) => string;
  continentLabel: (c?: string) => string;
  categoryLabel: (cat?: string) => string;
  interestLabel: (key: string) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(getSavedLang);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
      localStorage.setItem('terra-incognita/photo-lang', next);
    } catch {
      /* ignore */
    }
  };

  const toggleLang = () => setLang(lang === 'zh' ? 'en' : 'zh');

  useEffect(() => {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title =
      lang === 'zh'
        ? 'Terra Incognita · 未知之地 — 别只是路过世界，去解锁它'
        : 'Terra Incognita — Don’t just visit the world. Unlock it.';
  }, [lang]);

  const value = useMemo<I18nContextValue>(() => {
    const zh = lang === 'zh';
    const seed = (p?: PlaceLike | null) => (p?.placeId ? SEED_ZH_MAP[p.placeId] : undefined);

    const placeName = (p?: PlaceLike | null) => {
      if (!p) return '';
      if (zh) return p.nameZh || seed(p)?.nameZh || p.name || '';
      return p.name || '';
    };

    const placeArea = (p?: PlaceLike | null) => {
      if (!p) return '';
      if (zh) {
        const raw = p.areaZh || seed(p)?.areaZh || p.area || '';
        return CITY_ZH_BY_NAME[raw.toLowerCase()] || raw;
      }
      const raw = p.area || '';
      return CITY_EN_BY_ZH[raw] || raw;
    };

    const placeCity = (p?: PlaceLike | null) => {
      if (!p) return '';
      if (zh) {
        const raw = p.cityZh || seed(p)?.cityZh || p.city || '';
        return CITY_ZH_BY_NAME[raw.toLowerCase()] || raw;
      }
      const raw = p.city || '';
      return CITY_EN_BY_ZH[raw] || raw;
    };

    const placeCountry = (p?: PlaceLike | null) => {
      if (!p) return '';
      if (zh) {
        if (p.countryZh) return p.countryZh;
        if (seed(p)?.countryZh) return seed(p)!.countryZh!;
        const cc = (p.countryCode || '').toUpperCase();
        if (cc && COUNTRY_ZH_BY_CC[cc]) return COUNTRY_ZH_BY_CC[cc];
        const raw = p.country || '';
        return COUNTRY_ZH_BY_NAME[raw.toLowerCase()] || raw;
      }
      const cc = (p.countryCode || '').toUpperCase();
      const raw = p.country || '';
      if (raw && !/[\u4e00-\u9fff]/.test(raw)) return raw;
      if (cc && COUNTRY_EN_BY_CC[cc]) return COUNTRY_EN_BY_CC[cc];
      return COUNTRY_EN_BY_ZH[raw] || raw;
    };

    const countryByCode = (cc: string) => {
      const upper = (cc || '').toUpperCase();
      if (zh && COUNTRY_ZH_BY_CC[upper]) return COUNTRY_ZH_BY_CC[upper];
      return COUNTRY_EN_BY_CC[upper] || upper;
    };

    const continentLabel = (c?: string) => {
      if (!c) return '';
      return zh ? CONTINENT_ZH[c] || c : c;
    };

    const categoryLabel = (cat?: string) => {
      const k = (cat || 'landmark').toLowerCase();
      return zh ? CATEGORY_ZH[k] || cat || '地标' : CATEGORY_EN[k] || cat || 'Landmark';
    };

    const interestLabel = (key: string) => {
      return zh ? INTEREST_ZH[key] || key : key;
    };

    return {
      lang,
      zh,
      setLang,
      toggleLang,
      placeName,
      placeArea,
      placeCity,
      placeCountry,
      countryByCode,
      continentLabel,
      categoryLabel,
      interestLabel,
    };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}

export function LangSwitch({ className = '' }: { className?: string }) {
  const { zh, toggleLang } = useI18n();
  return (
    <button
      type="button"
      className={`lang-switch ${className}`.trim()}
      onClick={toggleLang}
      title={zh ? 'Switch to English' : 'Switch to Chinese'}
      aria-label={zh ? 'Switch language to English' : 'Switch language to Chinese'}
    >
      <span className={zh ? 'on' : ''}>{zh ? '中' : 'ZH'}</span>
      <i>/</i>
      <span className={!zh ? 'on' : ''}>EN</span>
    </button>
  );
}
