/**
 * Deterministic philatelic / passport-ink visual identity per place, including RGB lookup tables
 * for real-photo duotone engraving filters inside SVG stamps.
 */
export type StampPalette = {
  ink: string;
  deep: string;
  paper: string;
  wash: string;
  accent: string;
  /** Normalized [0..1] RGB triples for SVG feComponentTransfer duotone tableValues: [deep, ink, paper] */
  rTable: string;
  gTable: string;
  bTable: string;
};

function hexTo01(hex: string): [number, number, number] {
  const c = hex.replace('#', '');
  const n = parseInt(c, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function makePalette(deep: string, ink: string, paper: string, wash: string, accent: string): StampPalette {
  const [dr, dg, db] = hexTo01(deep);
  const [ir, ig, ib] = hexTo01(ink);
  const [pr, pg, pb] = hexTo01(paper);
  const f = (v: number) => v.toFixed(3);
  return {
    ink,
    deep,
    paper,
    wash,
    accent,
    rTable: `${f(dr)} ${f(ir)} ${f(pr)}`,
    gTable: `${f(dg)} ${f(ig)} ${f(pg)}`,
    bTable: `${f(db)} ${f(ib)} ${f(pb)}`,
  };
}

const PALETTES: Record<string, StampPalette> = {
  history: makePalette('#5c3809', '#b57b1e', '#fcf5e3', '#271e10', '#f0c969'),
  culture: makePalette('#6b1f18', '#c44536', '#fdf3eb', '#2a1614', '#f49a86'),
  nature: makePalette('#164528', '#2f8550', '#eef8ef', '#142419', '#97d8a3'),
  sacred: makePalette('#3b2261', '#7c52b8', '#f5effc', '#1e162b', '#c9aef2'),
  food: makePalette('#6b330c', '#c96d24', '#fdf4e7', '#291a0e', '#f5b971'),
  landmark: makePalette('#153b63', '#2c6ea8', '#edf5fc', '#121f2d', '#96ccf5'),
  airport: makePalette('#0f3661', '#2274bd', '#eaf4fe', '#0e1d30', '#9cd0ff'),
  unesco: makePalette('#5e3f08', '#c49122', '#fdf6e2', '#261c0b', '#f7db86'),
};

const EXTRA_INKS: StampPalette[] = [
  makePalette('#6e1d1b', '#c83e37', '#fdf2ed', '#2a1514', '#f59c90'), // Cinnabar Vermilion
  makePalette('#143c5e', '#286da1', '#ecf5fc', '#121f2c', '#98ccf2'), // Prussian Blue
  makePalette('#194a32', '#2e8759', '#edf8f0', '#13241a', '#96dbb0'), // Imperial Jade
  makePalette('#5c3b0e', '#b87d24', '#fcf5e4', '#261c0f', '#f0c86e'), // Antique Ochre
];

export const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = (h ^ s.charCodeAt(i)) * 16777619;
  return Math.abs(h >>> 0);
};

export type StampShape = 'postage' | 'seal' | 'octagon';

export type StampSkin = StampPalette & {
  motif: number;
  rotation: number;
  teeth: number;
  shape: StampShape;
};

export function skinFor(
  placeId: string,
  category = 'landmark',
  opts?: { unesco?: boolean; airport?: boolean }
): StampSkin {
  const h = hash(placeId);
  const isAirport = Boolean(opts?.airport || category === 'airport');
  const isUnesco = Boolean(opts?.unesco);
  const base = isAirport
    ? PALETTES.airport
    : isUnesco
      ? PALETTES.unesco
      : PALETTES[category] || EXTRA_INKS[h % EXTRA_INKS.length];

  const shape: StampShape = isAirport ? 'octagon' : isUnesco || h % 2 === 0 ? 'postage' : 'seal';

  return {
    ...base,
    motif: h % 6,
    rotation: ((h >> 5) % 9) - 4,
    teeth: 12 + ((h >> 9) % 4),
    shape,
  };
}
