/** A deterministic visual identity per place, so a stamp always looks like itself. */
const PALETTES: Record<string, { ink: string; wash: string; accent: string }> = {
  history: { ink: '#c9a227', wash: '#2a2113', accent: '#e8c86a' },
  culture: { ink: '#c76b4c', wash: '#2b1a15', accent: '#f0a183' },
  nature: { ink: '#6fa06a', wash: '#17241a', accent: '#a8d49f' },
  sacred: { ink: '#9a7bc8', wash: '#211a2d', accent: '#c6aeee' },
  food: { ink: '#d08a3a', wash: '#2a1d10', accent: '#f3bd77' },
  landmark: { ink: '#6a9bc3', wash: '#141f2b', accent: '#a6cdea' },
  airport: { ink: '#4d9de0', wash: '#102033', accent: '#9ed2ff' },
  unesco: { ink: '#d6ae3e', wash: '#271e0d', accent: '#f7df94' },
};

export const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = (h ^ s.charCodeAt(i)) * 16777619;
  return Math.abs(h >>> 0);
};

export type StampSkin = {
  ink: string;
  wash: string;
  accent: string;
  motif: number;
  rotation: number;
  teeth: number;
};

export function skinFor(placeId: string, category = 'landmark', opts?: { unesco?: boolean; airport?: boolean }): StampSkin {
  const h = hash(placeId);
  const key = opts?.airport || category === 'airport' ? 'airport' : opts?.unesco ? 'unesco' : category;
  const p = PALETTES[key] || PALETTES.landmark;
  return { ...p, motif: h % 6, rotation: ((h >> 5) % 11) - 5, teeth: 13 + ((h >> 9) % 4) };
}
