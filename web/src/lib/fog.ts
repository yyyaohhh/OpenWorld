import type { LatLng, Record_ } from '../types';

/**
 * Modular Fog-of-War region model.
 *
 * MVP uses radial circles (`kind: 'circle'`) punched via Canvas `destination-out` so
 * overlapping unlocked areas merge seamlessly without polygon-hole winding bugs.
 *
 * Future H3 hexagonal grid support (`kind: 'h3'`) plugs into the same `FogRegion` union:
 * converting `Record_.h3Cells` to polygon vertices via `h3-js` (`cellToBoundary`) requires
 * only adding the `'h3'` branch inside `punchRegion` / `strokeRegionRim` below.
 */
export type FogRegion =
  | {
      id: string;
      kind: 'circle';
      centre: LatLng;
      radiusM: number;
    }
  | {
      id: string;
      kind: 'h3';
      cells: string[];
      boundaries: LatLng[][];
    };

export function regionsFromRecords(records: Record<string, Record_>, defaultRadiusM: number): FogRegion[] {
  return Object.values(records).map((r) => ({
    id: r.placeId,
    kind: 'circle',
    centre: { lat: r.lat, lng: r.lng },
    radiusM: r.unlockRadiusM || defaultRadiusM,
  }));
}

export function punchFogRegions(
  ctx: CanvasRenderingContext2D,
  regions: FogRegion[],
  opts: {
    w: number;
    h: number;
    mpp: number;
    projectPx: (ll: LatLng) => { x: number; y: number };
    reveal: { placeId: string; at: number } | null;
    now: number;
  }
) {
  const { w, h, mpp, projectPx, reveal, now } = opts;
  const revealT = reveal ? Math.min(1, (now - reveal.at) / 1200) : 1;
  const ease = (x: number) => 1 - (1 - x) ** 3;

  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  for (const reg of regions) {
    const isRevealing = reveal?.placeId === reg.id;
    const factor = isRevealing ? ease(revealT) : 1;
    if (factor <= 0.001) continue;

    if (reg.kind === 'circle') {
      const { x, y } = projectPx(reg.centre);
      const rad = (reg.radiusM / mpp) * factor;
      if (x < -rad - 60 || x > w + rad + 60 || y < -rad - 60 || y > h + rad + 60) continue;
      const g = ctx.createRadialGradient(x, y, rad * 0.55, x, y, rad);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.72, 'rgba(0,0,0,0.97)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    } else {
      for (const poly of reg.boundaries) {
        if (poly.length < 3) continue;
        ctx.fillStyle = 'rgba(0,0,0,1)';
        ctx.beginPath();
        poly.forEach((pt, idx) => {
          const p = projectPx(pt);
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  ctx.restore();

  // Subtle gold expedition rim + shockwave animation on newly unlocked regions
  for (const reg of regions) {
    if (reg.kind !== 'circle') continue;
    const isRevealing = reveal?.placeId === reg.id;
    const factor = isRevealing ? ease(revealT) : 1;
    const { x, y } = projectPx(reg.centre);
    const rad = (reg.radiusM / mpp) * factor;
    if (rad < 3 || x < -rad - 60 || x > w + rad + 60 || y < -rad - 60 || y > h + rad + 60) continue;

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(217,179,92,${isRevealing ? 0.58 : 0.24})`;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([6, 7]);
    ctx.stroke();
    ctx.restore();

    if (isRevealing && revealT < 1) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, rad * (1 + 0.5 * revealT), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(240,208,137,${0.85 * (1 - revealT)})`;
      ctx.lineWidth = 2.6 * (1 - revealT) + 0.6;
      ctx.stroke();
      ctx.restore();
    }
  }
}
