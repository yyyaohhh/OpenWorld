import type { Place } from '../types';

export type PlaceIconKind =
  | 'great-wall'
  | 'palace'
  | 'museum'
  | 'monument'
  | 'bridge'
  | 'harbor'
  | 'pagoda'
  | 'dome'
  | 'cathedral'
  | 'ruins'
  | 'fortress'
  | 'opera'
  | 'statue'
  | 'street'
  | 'mountain'
  | 'park'
  | 'airport'
  | 'unesco'
  | 'landmark';

export type PinState = 'unknown' | 'active' | 'explored' | 'mastered';

/**
 * Match any real-world place to a distinctive Q-version (chibi / cute illustrated) architectural
 * or landscape icon — checking specific famous landmarks & keywords first, then POI types/category.
 */
export function resolvePlaceIconKind(
  p: Pick<Place, 'placeId' | 'name' | 'nameZh' | 'types' | 'category' | 'iata' | 'unescoRef' | 'kind'>
): PlaceIconKind {
  const pid = (p.placeId || '').toLowerCase();
  const text = `${p.name || ''} ${p.nameZh || ''} ${p.kind || ''} ${pid}`.toLowerCase();
  const types = (p.types || []).join(' ').toLowerCase();

  if (p.category === 'airport' || p.iata || pid.startsWith('seed:airport-')) return 'airport';

  // 1. Specific landmark & architectural keyword matching (Chinese + English)
  if (/great wall|mutianyu|badaling|simatai|jinshanling|shanhaiguan|jiayuguan|长城|慕田峪|八达岭|居庸关|司马台|山海关|嘉峪关/.test(text)) {
    return 'great-wall';
  }
  if (/forbidden city|imperial palace|summer palace|palace museum|故宫|紫禁城|太和殿|皇宫|王宫|颐和园|沈阳故宫|布达拉宫/.test(text)) {
    return 'palace';
  }
  if (/opera house|concert hall|esplanade|歌剧院|大剧院|音乐厅|艺术中心/.test(text)) {
    return 'opera';
  }
  if (/colosseum|roman forum|acropolis|parthenon|stonehenge|machu picchu|giza|sphinx|pyramid|pompeii|petra|斗兽场|古罗马|卫城|帕特农|巨石阵|马丘比丘|狮身人面|金字塔|圆明园|兵马俑|遗址|石窟|莫高窟/.test(text)) {
    return 'ruins';
  }
  if (/statue of liberty|merlion|statue|sculpture|自由女神|鱼尾狮|虎豹别墅|雕像|塑像|铜像/.test(text)) {
    return 'statue';
  }
  if (/tower bridge|golden gate|brooklyn bridge|bridge|pont |塔桥|大桥|断桥|拱桥|廊桥|金门大桥/.test(text)) {
    return 'bridge';
  }
  if (/mosque|masjid|kampong glam|taj mahal|sultan|blue mosque|清真寺|回教堂|甘榜格南|泰姬陵/.test(text)) {
    return 'dome';
  }
  if (/cathedral|church|basilica|sacré-cœur|sacre-coeur|montmartre|notre[- ]dame|duomo|sagrada|教堂|大教堂|圣心|圣母院/.test(text)) {
    return 'cathedral';
  }
  if (/senso-ji|sensō-ji|asakusa|kiyomizu|angkor|temple|shrine|pagoda|monastery|wat |torii|寺|庙|祠|观|禅院|神社|鸟居|雷门|浅草|清水寺|伏见稻荷|吴哥|妈祖|天福宫|灵隐|大雁塔|雷峰塔/.test(text)) {
    return 'pagoda';
  }
  if (/museum|gallery|louvre|smithsonian|british museum|metropolitan|barracks|博物馆|博物院|美术馆|展览馆|纪念馆|陈列馆|艺术馆|卢浮宫|大英博物馆/.test(`${text} ${types}`)) {
    return 'museum';
  }
  if (/fort |fortress|castle|citadel|wall of |battery|炮台|要塞|城堡|福康宁|卫城墙|古城墙|山城|军营/.test(text)) {
    return 'fortress';
  }
  if (/monument|memorial|obelisk|tower|skytree|eiffel|pagoda|cenotaph|纪念塔|纪念碑|电视塔|东京塔|晴空塔|埃菲尔|铁塔|东方明珠|广州塔|钟楼|鼓楼|定远/.test(`${text} ${types}`)) {
    return 'monument';
  }
  if (/harbor|harbour|port |bay |beach|island|coast|pier|wharf|lighthouse|bund|weihaiwei|liugong|港|海湾|海滨|沙滩|海岸|岛|刘公岛|幸福门|外滩|维多利亚港|渔人码头|灯塔|水岸|湖畔|西湖/.test(text)) {
    return 'harbor';
  }
  if (/chinatown|kreta ayer|old street|market|bazaar|alley|hutong|food|hawker|shophouse|牛车水|唐人街|老街|古街|步行街|胡同|巷|坊|夜市|美食|巴刹|宽窄巷子|锦里|南锣鼓巷/.test(`${text} ${types}`)) {
    return 'street';
  }
  if (/mountain|mount |peak|ridge|cliff|canyon|volcano|fuji|hiking|山|峰|岭|岗|顶|峡谷|富士山|黄山|泰山/.test(`${text} ${types}`)) {
    return 'mountain';
  }
  if (/park|garden|botanic|reserve|forest|meadow|grove|woods|公园|植物园|花园|自然保护区|森林|绿地|御苑/.test(`${text} ${types}`)) {
    return 'park';
  }

  // 2. Category / collection fallbacks
  if (p.unescoRef) return 'unesco';
  if (p.category === 'culture') return 'museum';
  if (p.category === 'sacred') return 'pagoda';
  if (p.category === 'nature') return 'park';
  if (p.category === 'food') return 'street';
  if (p.category === 'history') return 'monument';
  return 'landmark';
}

/** Cute Q-version inner artwork SVG markup (48x48 coordinate space, centered around 24,24). */
export function qArtMarkup(kind: PlaceIconKind): string {
  switch (kind) {
    case 'great-wall':
      return `
        <circle cx="24" cy="24" r="16" fill="#fef3d6"/>
        <path d="M9 32 Q17 24 26 28 T40 24 L40 37 L9 37 Z" fill="#7ab87a"/>
        <path d="M10 31 Q18 26 27 29 T39 25" fill="none" stroke="#d99b52" stroke-width="5" stroke-linecap="round"/>
        <path d="M10 31 Q18 26 27 29 T39 25" fill="none" stroke="#f4c77b" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="3 2.5"/>
        <rect x="16" y="15" width="16" height="14" rx="2.5" fill="#d97a4a" stroke="#6b341a" stroke-width="1.6"/>
        <path d="M15 15 H18.5 V12 H22 V15 H26 V12 H29.5 V15 H33 V18 H15 Z" fill="#e89464" stroke="#6b341a" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M21.5 29 V22.5 A2.5 2.5 0 0 1 26.5 22.5 V29 Z" fill="#4d2412"/>
        <circle cx="34" cy="14" r="2.6" fill="#f6c453"/>
      `;

    case 'palace':
      return `
        <circle cx="24" cy="24" r="16" fill="#fdebd2"/>
        <rect x="11" y="30" width="26" height="4.5" rx="1.8" fill="#f7f4ee" stroke="#7c4b2b" stroke-width="1.4"/>
        <rect x="13.5" y="21.5" width="21" height="9" rx="1.5" fill="#d1493f" stroke="#681f1a" stroke-width="1.5"/>
        <path d="M9.5 22 Q24 17.5 38.5 22 L35.5 18 Q24 15 12.5 18 Z" fill="#f0b43c" stroke="#681f1a" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M12.5 17.5 Q24 13.5 35.5 17.5 L32 13 Q24 10.8 16 13 Z" fill="#f7cb59" stroke="#681f1a" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M21.8 30.5 V25.5 A2.2 2.2 0 0 1 26.2 25.5 V30.5 Z" fill="#f7cb59" stroke="#681f1a" stroke-width="1.2"/>
        <line x1="18" y1="22.5" x2="18" y2="30" stroke="#f7cb59" stroke-width="1.3"/>
        <line x1="30" y1="22.5" x2="30" y2="30" stroke="#f7cb59" stroke-width="1.3"/>
      `;

    case 'museum':
      return `
        <circle cx="24" cy="24" r="16" fill="#e8f1fa"/>
        <rect x="11" y="31.5" width="26" height="3.8" rx="1.6" fill="#dce4ee" stroke="#3c526b" stroke-width="1.5"/>
        <rect x="13" y="21" width="22" height="10.8" fill="#f9f6ef" stroke="#3c526b" stroke-width="1.5"/>
        <rect x="15" y="21.5" width="2.8" height="10" rx="1" fill="#d9e4f0"/>
        <rect x="22.6" y="21.5" width="2.8" height="10" rx="1" fill="#d9e4f0"/>
        <rect x="30.2" y="21.5" width="2.8" height="10" rx="1" fill="#d9e4f0"/>
        <path d="M18.8 31.5 V26 A2.2 2.2 0 0 1 21.8 26 V31.5 Z" fill="#c9934b"/>
        <path d="M26.2 31.5 V26 A2.2 2.2 0 0 1 29.2 26 V31.5 Z" fill="#c9934b"/>
        <path d="M18.5 17 A5.5 5.5 0 0 1 29.5 17 Z" fill="#7aaed6" stroke="#3c526b" stroke-width="1.4"/>
        <path d="M10.5 21.2 L24 13.5 L37.5 21.2 Z" fill="#f2d488" stroke="#3c526b" stroke-width="1.6" stroke-linejoin="round"/>
        <circle cx="24" cy="18.2" r="1.6" fill="#fff" stroke="#3c526b" stroke-width="1.2"/>
      `;

    case 'monument':
      return `
        <circle cx="24" cy="24" r="16" fill="#eef4fb"/>
        <path d="M12 34.5 H36" stroke="#47586b" stroke-width="2" stroke-linecap="round"/>
        <rect x="15.5" y="30.5" width="17" height="4" rx="1.5" fill="#d7cfc0" stroke="#47586b" stroke-width="1.5"/>
        <path d="M19.2 30.5 L21 15.5 H27 L28.8 30.5 Z" fill="#fbf7ee" stroke="#47586b" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M21 15.5 L24 10.2 L27 15.5 Z" fill="#f0c15a" stroke="#47586b" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="24" cy="21" r="2" fill="#e8b246" stroke="#47586b" stroke-width="1.2"/>
        <line x1="24" y1="24.5" x2="24" y2="28" stroke="#8a7a5c" stroke-width="1.4" stroke-linecap="round"/>
        <circle cx="15" cy="16" r="1.5" fill="#f0c15a"/>
        <circle cx="33.5" cy="18" r="1.2" fill="#7eb6e6"/>
      `;

    case 'bridge':
      return `
        <circle cx="24" cy="24" r="16" fill="#e4f3fb"/>
        <path d="M10 33 Q17 31 24 33 T38 33 L38 37 L10 37 Z" fill="#5aa9e6"/>
        <rect x="14.5" y="15" width="4.2" height="17" rx="1.2" fill="#e07a5f" stroke="#5a2c22" stroke-width="1.5"/>
        <rect x="29.3" y="15" width="4.2" height="17" rx="1.2" fill="#e07a5f" stroke="#5a2c22" stroke-width="1.5"/>
        <path d="M10 27 H38" stroke="#5a2c22" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M16.6 16 Q24 25 31.4 16" fill="none" stroke="#c95b42" stroke-width="1.6"/>
        <path d="M10 25 Q13.5 21 16.6 16 M31.4 16 Q34.5 21 38 25" fill="none" stroke="#c95b42" stroke-width="1.5"/>
        <path d="M13 34.5 Q18 33 23 34.5 T35 34.5" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>
      `;

    case 'harbor':
      return `
        <circle cx="24" cy="24" r="16" fill="#e2f4fa"/>
        <path d="M9.5 31.5 Q16.5 28.5 24 31.5 T38.5 31.5 L38.5 37.5 L9.5 37.5 Z" fill="#49a6d8"/>
        <path d="M19.5 31 L21 16.5 H27 L28.5 31 Z" fill="#ffffff" stroke="#2c4b63" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M20.4 22 H27.6 L28 25.8 H20 Z" fill="#e85d56"/>
        <rect x="20.5" y="13.5" width="7" height="3.2" rx="1" fill="#ffd166" stroke="#2c4b63" stroke-width="1.3"/>
        <path d="M19.5 13.5 L24 9.8 L28.5 13.5 Z" fill="#e85d56" stroke="#2c4b63" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M12.5 33.8 Q18 31.8 24 33.8 T35.5 33.8" fill="none" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M32 23 L36 28 H31 Z" fill="#ffffff" stroke="#2c4b63" stroke-width="1.1" stroke-linejoin="round"/>
      `;

    case 'pagoda':
      return `
        <circle cx="24" cy="24" r="16" fill="#fdefe4"/>
        <line x1="24" y1="9.5" x2="24" y2="13.5" stroke="#7a261d" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M15 17.5 Q24 13 33 17.5 L30 14 H18 Z" fill="#d9483b" stroke="#691e16" stroke-width="1.4" stroke-linejoin="round"/>
        <rect x="17.5" y="17.5" width="13" height="4.5" fill="#faf3e8" stroke="#691e16" stroke-width="1.3"/>
        <path d="M12.5 24.5 Q24 19.5 35.5 24.5 L32 21 H16 Z" fill="#d9483b" stroke="#691e16" stroke-width="1.4" stroke-linejoin="round"/>
        <rect x="15.5" y="24.5" width="17" height="7.5" rx="1" fill="#e45c4e" stroke="#691e16" stroke-width="1.4"/>
        <circle cx="24" cy="28" r="2.8" fill="#ffb703" stroke="#691e16" stroke-width="1.2"/>
        <rect x="12" y="32" width="24" height="3" rx="1.4" fill="#d9c8b4" stroke="#691e16" stroke-width="1.3"/>
      `;

    case 'dome':
      return `
        <circle cx="24" cy="24" r="16" fill="#fcf1d8"/>
        <rect x="12" y="25" width="24" height="9" rx="1.8" fill="#fbf7ee" stroke="#6c4d1b" stroke-width="1.5"/>
        <path d="M16.5 25 C15.5 18 20.5 15 24 11.8 C27.5 15 32.5 18 31.5 25 Z" fill="#f2bf49" stroke="#6c4d1b" stroke-width="1.5" stroke-linejoin="round"/>
        <line x1="24" y1="9.5" x2="24" y2="12" stroke="#6c4d1b" stroke-width="1.5" stroke-linecap="round"/>
        <rect x="11" y="16.5" width="3.2" height="17.5" rx="1.2" fill="#fbf7ee" stroke="#6c4d1b" stroke-width="1.3"/>
        <rect x="33.8" y="16.5" width="3.2" height="17.5" rx="1.2" fill="#fbf7ee" stroke="#6c4d1b" stroke-width="1.3"/>
        <path d="M21.5 34 V28.5 A2.5 2.5 0 0 1 26.5 28.5 V34 Z" fill="#5aa9e6" stroke="#6c4d1b" stroke-width="1.2"/>
      `;

    case 'cathedral':
      return `
        <circle cx="24" cy="24" r="16" fill="#ede9fb"/>
        <rect x="14" y="19" width="6" height="15" rx="1" fill="#f7f2e9" stroke="#4a3c68" stroke-width="1.5"/>
        <rect x="28" y="19" width="6" height="15" rx="1" fill="#f7f2e9" stroke="#4a3c68" stroke-width="1.5"/>
        <path d="M13.5 19 L17 11.5 L20.5 19 Z" fill="#9a82d4" stroke="#4a3c68" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M27.5 19 L31 11.5 L34.5 19 Z" fill="#9a82d4" stroke="#4a3c68" stroke-width="1.4" stroke-linejoin="round"/>
        <rect x="18.5" y="21" width="11" height="13" fill="#fcf9f2" stroke="#4a3c68" stroke-width="1.5"/>
        <circle cx="24" cy="25" r="2.7" fill="#f28482" stroke="#4a3c68" stroke-width="1.2"/>
        <path d="M21.8 34 V29.8 A2.2 2.2 0 0 1 26.2 29.8 V34 Z" fill="#7c6354"/>
      `;

    case 'ruins':
      return `
        <circle cx="24" cy="24" r="16" fill="#faeed7"/>
        <path d="M11.5 33.5 H36.5" stroke="#6e502a" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M13 33.5 V19.5 Q13 16 17 16 H27 L31 20 H35 V33.5 Z" fill="#ecc88c" stroke="#6e502a" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M16.2 24 V20.5 A1.8 1.8 0 0 1 19.8 20.5 V24 Z" fill="#6e502a"/>
        <path d="M22.2 24 V20.5 A1.8 1.8 0 0 1 25.8 20.5 V24 Z" fill="#6e502a"/>
        <path d="M16.2 33.5 V28.5 A1.8 1.8 0 0 1 19.8 28.5 V33.5 Z" fill="#6e502a"/>
        <path d="M22.2 33.5 V28.5 A1.8 1.8 0 0 1 25.8 28.5 V33.5 Z" fill="#6e502a"/>
        <path d="M28.2 33.5 V28.5 A1.8 1.8 0 0 1 31.8 28.5 V33.5 Z" fill="#6e502a"/>
      `;

    case 'fortress':
      return `
        <circle cx="24" cy="24" r="16" fill="#edf2e6"/>
        <line x1="24" y1="10.5" x2="24" y2="16" stroke="#48523e" stroke-width="1.5"/>
        <path d="M24 10.8 L30 12.8 L24 14.8 Z" fill="#e76f51"/>
        <rect x="13" y="18.5" width="22" height="15" rx="2" fill="#d8cfc0" stroke="#48523e" stroke-width="1.6"/>
        <path d="M12 19 V15.2 H16.5 V18 H20 V15.2 H24 V18 H28 V15.2 H31.5 V18 H36 V19 Z" fill="#e6dfd2" stroke="#48523e" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M20.5 33.5 V26.5 A3.5 3.5 0 0 1 27.5 26.5 V33.5 Z" fill="#5c4738" stroke="#48523e" stroke-width="1.3"/>
      `;

    case 'opera':
      return `
        <circle cx="24" cy="24" r="16" fill="#e3f2fd"/>
        <path d="M10 32.5 Q24 30.5 38 32.5 L38 36.5 L10 36.5 Z" fill="#4ea8de"/>
        <path d="M12 31 Q14 18 23 15.5 Q21 24 23 31 Z" fill="#ffffff" stroke="#355070" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M19 31 Q22 17 31 14.5 Q28.5 23.5 30 31 Z" fill="#faf7f0" stroke="#355070" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M27 31 Q30 21 36.5 20 Q34.5 26 35.5 31 Z" fill="#f3ece0" stroke="#355070" stroke-width="1.5" stroke-linejoin="round"/>
        <rect x="11" y="30.5" width="26" height="2.8" rx="1.2" fill="#e6ccb2" stroke="#355070" stroke-width="1.3"/>
      `;

    case 'statue':
      return `
        <circle cx="24" cy="24" r="16" fill="#e4f6f0"/>
        <rect x="16.5" y="29.5" width="15" height="5" rx="1.5" fill="#d9cfc1" stroke="#2f5d56" stroke-width="1.5"/>
        <path d="M20 29.5 L21.5 18.5 H26.5 L28 29.5 Z" fill="#74c6b8" stroke="#2f5d56" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="24" cy="15.5" r="3" fill="#8ad6c8" stroke="#2f5d56" stroke-width="1.4"/>
        <line x1="27" y1="19" x2="30.5" y2="12.5" stroke="#2f5d56" stroke-width="1.7" stroke-linecap="round"/>
        <circle cx="31" cy="11.2" r="2.3" fill="#ffb703"/>
      `;

    case 'street':
      return `
        <circle cx="24" cy="24" r="16" fill="#feecd8"/>
        <path d="M11.5 17.5 Q24 13.5 36.5 17.5 L34 14 H14 Z" fill="#d9483b" stroke="#69231b" stroke-width="1.5" stroke-linejoin="round"/>
        <line x1="15.5" y1="17.5" x2="15.5" y2="34" stroke="#b83b2e" stroke-width="2.6" stroke-linecap="round"/>
        <line x1="32.5" y1="17.5" x2="32.5" y2="34" stroke="#b83b2e" stroke-width="2.6" stroke-linecap="round"/>
        <rect x="18" y="17.5" width="12" height="4" rx="1" fill="#f4c44e" stroke="#69231b" stroke-width="1.3"/>
        <ellipse cx="19.5" cy="25.5" rx="2.5" ry="3" fill="#ef476f" stroke="#69231b" stroke-width="1.2"/>
        <ellipse cx="28.5" cy="25.5" rx="2.5" ry="3" fill="#ef476f" stroke="#69231b" stroke-width="1.2"/>
        <line x1="19.5" y1="28.5" x2="19.5" y2="31" stroke="#f4a261" stroke-width="1.3"/>
        <line x1="28.5" y1="28.5" x2="28.5" y2="31" stroke="#f4a261" stroke-width="1.3"/>
      `;

    case 'mountain':
      return `
        <circle cx="24" cy="24" r="16" fill="#e5f4ef"/>
        <path d="M9.5 33.5 L19.5 16.5 L28.5 33.5 Z" fill="#5da98b" stroke="#264e3e" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M18.5 33.5 L28.5 14.5 L38.5 33.5 Z" fill="#469276" stroke="#264e3e" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M25.6 20 L28.5 14.5 L31.4 20 L29.5 21.2 L28.5 19.6 L27.3 21.2 Z" fill="#ffffff"/>
        <rect x="13" y="13" width="9" height="4.2" rx="2.1" fill="#ffffff" opacity="0.92"/>
        <circle cx="17" cy="13" r="2.6" fill="#ffffff" opacity="0.92"/>
      `;

    case 'park':
      return `
        <circle cx="24" cy="24" r="16" fill="#e8f6e5"/>
        <ellipse cx="24" cy="33.5" rx="12.5" ry="3.2" fill="#95d58c"/>
        <rect x="16.8" y="25" width="2.8" height="8" rx="1" fill="#8d5b3c"/>
        <circle cx="18.2" cy="21.5" r="6" fill="#52b765" stroke="#255430" stroke-width="1.5"/>
        <rect x="27.2" y="24" width="3" height="9" rx="1" fill="#8d5b3c"/>
        <circle cx="28.7" cy="19.5" r="7" fill="#67c779" stroke="#255430" stroke-width="1.5"/>
        <circle cx="26.5" cy="17.2" r="1.8" fill="#b7efc5"/>
        <circle cx="23.5" cy="32" r="2" fill="#ffd166"/>
      `;

    case 'airport':
      return `
        <circle cx="24" cy="24" r="16" fill="#dff0fe"/>
        <ellipse cx="17" cy="31" rx="6" ry="2.6" fill="#ffffff" opacity="0.92"/>
        <g transform="translate(24,23.5) rotate(-32)">
          <path d="M-11 -2 L11 -2 Q14 0 11 2 L-11 2 Z" fill="#ffffff" stroke="#1e5288" stroke-width="1.6" stroke-linejoin="round"/>
          <path d="M-2 -2 L-6 -12.5 L-2.5 -12.5 L3.5 -2 Z" fill="#5aa9e6" stroke="#1e5288" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="M-2 2 L-6 12.5 L-2.5 12.5 L3.5 2 Z" fill="#5aa9e6" stroke="#1e5288" stroke-width="1.5" stroke-linejoin="round"/>
          <path d="M-9 -2 L-12.5 -6.8 L-9.5 -6.8 L-6.5 -2 Z" fill="#8ac6f5" stroke="#1e5288" stroke-width="1.3" stroke-linejoin="round"/>
          <circle cx="6.5" cy="0" r="1.1" fill="#1e5288"/>
        </g>
      `;

    case 'unesco':
      return `
        <circle cx="24" cy="24" r="16" fill="#fdf3d7"/>
        <path d="M12.5 20.5 L24 13 L35.5 20.5 Z" fill="#f1c557" stroke="#6e4f12" stroke-width="1.6" stroke-linejoin="round"/>
        <rect x="13.5" y="31" width="21" height="3.2" rx="1.2" fill="#ecd28b" stroke="#6e4f12" stroke-width="1.4"/>
        <rect x="15.8" y="21" width="2.6" height="10" rx="1" fill="#fffaf0" stroke="#6e4f12" stroke-width="1.3"/>
        <rect x="22.7" y="21" width="2.6" height="10" rx="1" fill="#fffaf0" stroke="#6e4f12" stroke-width="1.3"/>
        <rect x="29.6" y="21" width="2.6" height="10" rx="1" fill="#fffaf0" stroke="#6e4f12" stroke-width="1.3"/>
      `;

    default:
      return `
        <circle cx="24" cy="24" r="16" fill="#f7eed8"/>
        <circle cx="24" cy="24" r="10.5" fill="#fffaf0" stroke="#6b5124" stroke-width="1.6"/>
        <path d="M24 14.5 L26.8 21.2 L33.5 24 L26.8 26.8 L24 33.5 L21.2 26.8 L14.5 24 L21.2 21.2 Z" fill="#e6b043" stroke="#6b5124" stroke-width="1.3" stroke-linejoin="round"/>
        <circle cx="24" cy="24" r="2.2" fill="#ffffff"/>
      `;
  }
}

/** Build a complete standalone 56x64 map-pin SVG string for crisp Canvas sprite caching. */
function buildPinSvg(kind: PlaceIconKind, state: PinState, dark: boolean): string {
  const ringStroke =
    state === 'mastered'
      ? '#f0c85a'
      : state === 'explored'
        ? '#5dbb6d'
        : state === 'active'
          ? '#e5b143'
          : dark
            ? '#8aa0b8'
            : '#9c8a6b';

  const shellFill =
    state === 'mastered'
      ? '#2b2109'
      : state === 'explored'
        ? dark
          ? '#152b1a'
          : '#eef9f0'
        : state === 'active'
          ? dark
            ? '#241d10'
            : '#fff9eb'
          : dark
            ? '#162231'
            : '#fbf7ee';

  const badgeFill =
    state === 'mastered'
      ? '#f3c852'
      : state === 'explored'
        ? '#4ba85b'
        : state === 'active'
          ? '#e5a93b'
          : dark
            ? '#2d4057'
            : '#8d7a59';

  const badgeGlyph =
    state === 'mastered'
      ? `<path d="M44 7.2 L45.3 9.9 L48.2 10.3 L46.1 12.3 L46.6 15.2 L44 13.8 L41.4 15.2 L41.9 12.3 L39.8 10.3 L42.7 9.9 Z" fill="#1f1604"/>`
      : state === 'explored'
        ? `<path d="M40.7 11.5 L43 13.8 L47.5 9.2" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`
        : state === 'active'
          ? `<text x="44" y="15.2" text-anchor="middle" font-family="system-ui, sans-serif" font-size="11.5" font-weight="900" fill="#1f1604">!</text>`
          : `<text x="44" y="15" text-anchor="middle" font-family="system-ui, sans-serif" font-size="10.5" font-weight="800" fill="#ffffff">?</text>`;

  const artOpacity = state === 'unknown' ? '0.88' : '1';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="64" viewBox="0 0 56 64">
    <ellipse cx="28" cy="59.5" rx="9" ry="2.8" fill="rgba(0,0,0,0.28)"/>
    <path d="M28 58 L21.5 47 H34.5 Z" fill="${ringStroke}"/>
    <circle cx="28" cy="27" r="21.5" fill="${shellFill}" stroke="${ringStroke}" stroke-width="${state === 'unknown' ? '2.2' : '2.8'}"/>
    <g transform="translate(4,3)" opacity="${artOpacity}">
      ${qArtMarkup(kind)}
    </g>
    <circle cx="44" cy="11.5" r="7.5" fill="${badgeFill}" stroke="${dark ? '#0d1520' : '#ffffff'}" stroke-width="1.8"/>
    ${badgeGlyph}
  </svg>`;
}

const spriteCache = new Map<string, HTMLImageElement>();

/** Retrieve (or lazily rasterize once) a crisp SVG map-pin sprite for 60fps Canvas drawing. */
export function getMapPinSprite(kind: PlaceIconKind, state: PinState, dark: boolean): HTMLImageElement {
  const key = `${kind}|${state}|${dark ? 'd' : 'l'}`;
  const hit = spriteCache.get(key);
  if (hit) return hit;

  const img = new Image();
  const svg = buildPinSvg(kind, state, dark);
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  spriteCache.set(key, img);
  return img;
}

/** Inline React component for rendering the Q-version place icon inside cards, search, and modals. */
export function PlaceQIcon({
  place,
  size = 34,
}: {
  place: Pick<Place, 'placeId' | 'name' | 'nameZh' | 'types' | 'category' | 'iata' | 'unescoRef' | 'kind'>;
  size?: number;
}) {
  const kind = resolvePlaceIconKind(place);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      style={{ flex: 'none', display: 'block' }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: qArtMarkup(kind) }}
    />
  );
}
