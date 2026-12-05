/**
 * Raster tiles for the fallback map, so the fog sits on real geography even when the
 * Google Maps JavaScript API is unavailable (no key, blocked referrer, no network to
 * Google). Google Maps is always the primary renderer when a key is configured.
 *
 * Tiles are cached in memory and drawn through a canvas filter that pushes them into the
 * game's palette.
 */
const cache = new Map<string, HTMLImageElement>();
const failed = new Set<string>();
let inflight = 0;
const MAX_INFLIGHT = 6;

export const TILE = 256;

export type TileTheme = 'dark' | 'light';

const FILTER: Record<TileTheme, string> = {
  dark: 'grayscale(1) brightness(0.84) contrast(1.12) sepia(0.55) hue-rotate(166deg) saturate(1.75)',
  light: 'grayscale(0.68) brightness(1.06) contrast(0.95) hue-rotate(188deg) saturate(0.88)',
};

function urlFor(z: number, x: number, y: number) {
  const sub = ['a', 'b', 'c'][(x + y) % 3];
  return `https://${sub}.tile.openstreetmap.org/${z}/${x}/${y}.png`;
}

function tile(z: number, x: number, y: number, onLoad: () => void): HTMLImageElement | null {
  const key = `${z}/${x}/${y}`;
  const hit = cache.get(key);
  if (hit) return hit.complete && hit.naturalWidth ? hit : null;
  if (failed.has(key) || inflight >= MAX_INFLIGHT) return null;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  inflight++;
  img.onload = () => { inflight--; onLoad(); };
  img.onerror = () => { inflight--; failed.add(key); cache.delete(key); };
  img.src = urlFor(z, x, y);
  cache.set(key, img);
  return null;
}

/**
 * Paint the tile mosaic for a camera. `originPx` maps world pixels at this zoom to the
 * canvas, so it stays in step with the marker projection.
 */
export function drawTiles(
  ctx: CanvasRenderingContext2D,
  opts: {
    w: number;
    h: number;
    zoom: number;
    centreWorld: { x: number; y: number }; // project() output, 256-px world
    theme: TileTheme;
    onLoad: () => void;
  }
) {
  const { w, h, zoom, centreWorld, theme, onLoad } = opts;
  const z = Math.max(1, Math.min(19, Math.round(zoom)));
  const worldTiles = 2 ** z;
  const scale = 2 ** (zoom - z); // fractional zoom: stretch the integer-zoom tiles
  const size = TILE * scale;

  // Centre in tile units at integer zoom z.
  const cx = (centreWorld.x / 256) * worldTiles;
  const cy = (centreWorld.y / 256) * worldTiles;

  const firstX = Math.floor(cx - w / 2 / size);
  const lastX = Math.floor(cx + w / 2 / size);
  const firstY = Math.floor(cy - h / 2 / size);
  const lastY = Math.floor(cy + h / 2 / size);

  ctx.save();
  ctx.filter = FILTER[theme];
  for (let ty = firstY; ty <= lastY; ty++) {
    if (ty < 0 || ty >= worldTiles) continue;
    for (let tx = firstX; tx <= lastX; tx++) {
      const wrapped = ((tx % worldTiles) + worldTiles) % worldTiles;
      const img = tile(z, wrapped, ty, onLoad);
      if (!img) continue;
      const px = (tx - cx) * size + w / 2;
      const py = (ty - cy) * size + h / 2;
      ctx.drawImage(img, Math.floor(px), Math.floor(py), Math.ceil(size) + 1, Math.ceil(size) + 1);
    }
  }
  ctx.restore();
}

export const TILE_ATTRIBUTION = '© OpenStreetMap contributors';
export const TILE_ATTRIBUTION_URL = 'https://www.openstreetmap.org/copyright';
