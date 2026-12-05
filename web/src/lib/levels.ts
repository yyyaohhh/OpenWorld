const TITLES = [
  'Doorstep Tourist',
  'Wanderer',
  'Pathfinder',
  'Surveyor',
  'Cartographer',
  'Field Historian',
  'Chronicler',
  'Master Cartographer',
];
const CURVE = [0, 120, 320, 620, 1050, 1650, 2500, 3700];

export function levelOf(xp: number) {
  let level = 1;
  for (let i = 0; i < CURVE.length; i++) if (xp >= CURVE[i]) level = i + 1;
  const floor = CURVE[level - 1] ?? 0;
  const next = CURVE[level] ?? null;
  return {
    level,
    title: TITLES[level - 1] ?? TITLES[TITLES.length - 1],
    floor,
    next,
    progress: next ? Math.min(1, (xp - floor) / (next - floor)) : 1,
    toNext: next ? next - xp : 0,
  };
}
