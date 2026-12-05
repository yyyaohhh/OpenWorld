import type { Lang } from '../i18n';

const TITLES_EN = [
  'Doorstep Tourist',
  'Wanderer',
  'Pathfinder',
  'Surveyor',
  'Cartographer',
  'Field Historian',
  'Chronicler',
  'Master Cartographer',
];

const TITLES_ZH = [
  '街角初行者',
  '漫游旅人',
  '寻径开拓者',
  '实地测绘师',
  '舆图制图师',
  '田野考据家',
  '风物编年官',
  '传奇大制图师',
];

const CURVE = [0, 120, 320, 620, 1050, 1650, 2500, 3700];

export function levelOf(xp: number, lang: Lang = 'en') {
  let level = 1;
  for (let i = 0; i < CURVE.length; i++) if (xp >= CURVE[i]) level = i + 1;
  const floor = CURVE[level - 1] ?? 0;
  const next = CURVE[level] ?? null;
  const titles = lang === 'zh' ? TITLES_ZH : TITLES_EN;
  return {
    level,
    title: titles[level - 1] ?? titles[titles.length - 1],
    floor,
    next,
    progress: next ? Math.min(1, (xp - floor) / (next - floor)) : 1,
    toNext: next ? next - xp : 0,
  };
}
