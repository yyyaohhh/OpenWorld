/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from 'react';
import { Crosshair, Minus, Plus, Map as MapIcon } from 'lucide-react';
import type { LatLng, Place, Record_ } from '../types';
import { metres, metresPerPixel, project, unproject } from '../lib/geo';
import { loadGoogleMaps, MAP_STYLE, MAP_STYLE_LIGHT } from '../lib/maps';
import { drawTiles, TILE_ATTRIBUTION, TILE_ATTRIBUTION_URL } from '../lib/tiles';

type Props = {
  mapsKey: string;
  centre: LatLng;
  places: Place[];
  records: Record<string, Record_>;
  activeIds: string[];
  unlockRadiusM: number;
  /** bump to re-centre on the player */
  recentreToken: number;
  /** placeId whose fog should blow open, with the timestamp that started it */
  reveal: { placeId: string; at: number } | null;
  onPick: (place: Place) => void;
  onMapError?: (message: string) => void;
  theme: 'dark' | 'light';
};

type Cam = { centre: LatLng; zoom: number };

const HIT_PX = 30;

export default function MapView({
  mapsKey, centre, places, records, activeIds, unlockRadiusM, recentreToken, reveal, onPick, onMapError, theme,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const glRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const mapRef = useRef<any>(null);
  const [paper, setPaper] = useState(false);          // fallback map, no Google tiles
  const camRef = useRef<Cam>({ centre, zoom: 15 });   // authoritative only in paper mode
  const latest = useRef({ places, records, activeIds, unlockRadiusM, centre, reveal, theme });
  latest.current = { places, records, activeIds, unlockRadiusM, centre, reveal, theme };

  /* ---------------- Google Maps, or paper ---------------- */
  useEffect(() => {
    let dead = false;
    if (!mapsKey) {
      setPaper(true);
      onMapError?.('Offline paper map — no Maps key set.');
      return;
    }
    loadGoogleMaps(mapsKey)
      .then((maps) => {
        if (dead || !glRef.current) return;
        mapRef.current = new maps.Map(glRef.current, {
          center: centre,
          zoom: 15,
          minZoom: 3,
          disableDefaultUI: true,
          gestureHandling: 'greedy',
          clickableIcons: false,
          keyboardShortcuts: false,
          styles: theme === 'light' ? MAP_STYLE_LIGHT : MAP_STYLE,
        });
        mapRef.current.addListener('click', (e: any) => {
          const ll = { lat: e.latLng.lat(), lng: e.latLng.lng() };
          hitTest(ll);
        });
      })
      .catch((err) => {
        if (dead) return;
        setPaper(true);
        onMapError?.(err.message || 'Google Maps unavailable — using the offline paper map.');
      });
    return () => { dead = true; };
  }, [mapsKey]);

  useEffect(() => {
    mapRef.current?.setOptions?.({ styles: theme === 'light' ? MAP_STYLE_LIGHT : MAP_STYLE });
  }, [theme]);

  /* ---------------- camera ---------------- */
  const cam = (): Cam => {
    const m = mapRef.current;
    if (m && !paper) {
      const c = m.getCenter?.();
      if (c) return { centre: { lat: c.lat(), lng: c.lng() }, zoom: m.getZoom() ?? 15 };
    }
    return camRef.current;
  };

  useEffect(() => {
    if (!recentreToken) return;
    const c = latest.current.centre;
    if (mapRef.current && !paper) {
      mapRef.current.panTo(c);
      if ((mapRef.current.getZoom() ?? 15) < 14) mapRef.current.setZoom(15);
    }
    camRef.current = { ...camRef.current, centre: c, zoom: Math.max(14, camRef.current.zoom) };
  }, [recentreToken, paper]);

  // Follow a changed standing-point (demo location switch).
  useEffect(() => {
    if (mapRef.current && !paper) mapRef.current.panTo(centre);
    camRef.current = { ...camRef.current, centre };
  }, [centre.lat, centre.lng, paper]);

  /**
   * First impression matters: once the nearby places land, frame the camera so the
   * player and the closest few quests are all on screen. Only once per standing point —
   * after that the camera is the player's.
   */
  const fittedFor = useRef('');
  useEffect(() => {
    const key = `${centre.lat.toFixed(4)},${centre.lng.toFixed(4)}`;
    if (fittedFor.current === key) return;
    if (!places.length) return;
    const host = hostRef.current;
    if (!host) return;
    fittedFor.current = key;

    const near = places
      .map((p) => metres(centre, p))
      .sort((a, b) => a - b)
      .slice(0, 4);
    const far = Math.max(300, near[near.length - 1] ?? 600);
    const side = Math.min(host.clientWidth, host.clientHeight) || 375;
    const mpp = far / (0.36 * side);
    const worldMpp = 156543.03392 * Math.cos((centre.lat * Math.PI) / 180);
    const z = Math.min(16, Math.max(12, Math.log2(worldMpp / mpp)));

    if (mapRef.current && !paper) mapRef.current.setZoom(Math.round(z));
    else camRef.current = { centre, zoom: z };
  }, [places, centre.lat, centre.lng, paper]);

  const zoomBy = (d: number) => {
    if (mapRef.current && !paper) mapRef.current.setZoom(Math.min(19, Math.max(3, (mapRef.current.getZoom() ?? 15) + d)));
    else camRef.current = { ...camRef.current, zoom: Math.min(19, Math.max(3, camRef.current.zoom + d)) };
  };

  /* ---------------- pixel projection ---------------- */
  const toPx = (ll: LatLng, c: Cam, w: number, h: number) => {
    const scale = 256 * 2 ** c.zoom;
    const o = project(c.centre);
    const p = project(ll);
    return { x: (p.x - o.x) * (scale / 256) + w / 2, y: (p.y - o.y) * (scale / 256) + h / 2 };
  };

  const hitTest = (ll: LatLng) => {
    const host = hostRef.current;
    if (!host) return;
    const c = cam();
    const mpp = metresPerPixel(c.centre.lat, c.zoom);
    let best: Place | null = null;
    let bestD = Infinity;
    for (const p of latest.current.places) {
      const d = metres(ll, p) / mpp;
      if (d < bestD) { bestD = d; best = p; }
    }
    if (best && bestD <= HIT_PX) onPick(best);
  };

  /* ---------------- paper-mode gestures ---------------- */
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv || !paper) return;
    let dragging = false;
    let moved = 0;
    let last = { x: 0, y: 0 };

    const down = (e: PointerEvent) => { dragging = true; moved = 0; last = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - last.x;
      const dy = e.clientY - last.y;
      moved += Math.abs(dx) + Math.abs(dy);
      last = { x: e.clientX, y: e.clientY };
      const c = camRef.current;
      const scale = 2 ** c.zoom;
      const o = project(c.centre);
      camRef.current = { ...c, centre: unproject({ x: o.x - dx / scale, y: o.y - dy / scale }) };
    };
    const up = (e: PointerEvent) => {
      if (dragging && moved < 6) {
        const r = cv.getBoundingClientRect();
        const c = camRef.current;
        const scale = 2 ** c.zoom;
        const o = project(c.centre);
        hitTest(unproject({ x: o.x + (e.clientX - r.left - r.width / 2) / scale, y: o.y + (e.clientY - r.top - r.height / 2) / scale }));
      }
      dragging = false;
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const c = camRef.current;
      camRef.current = { ...c, zoom: Math.min(19, Math.max(3, c.zoom - Math.sign(e.deltaY) * 0.5)) };
    };

    cv.addEventListener('pointerdown', down);
    cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerup', up);
    cv.addEventListener('wheel', wheel, { passive: false });
    return () => {
      cv.removeEventListener('pointerdown', down);
      cv.removeEventListener('pointermove', move);
      cv.removeEventListener('pointerup', up);
      cv.removeEventListener('wheel', wheel);
    };
  }, [paper]);

  /* ---------------- the draw loop ---------------- */
  useEffect(() => {
    let raf = 0;
    const tick = () => {
      draw();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  });

  function draw() {
    const cv = canvasRef.current;
    const host = hostRef.current;
    if (!cv || !host) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.width = `${w}px`;
      cv.style.height = `${h}px`;
    }
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const c = cam();
    const { places: pl, records: rec, activeIds: act, unlockRadiusM: R, centre: me, reveal: rv, theme: th } = latest.current;
    const mpp = metresPerPixel(c.centre.lat, c.zoom);
    const t = performance.now();
    const P = (ll: LatLng) => toPx(ll, c, w, h);

    if (paper) drawPaper(ctx, w, h, c, mpp, th);

    /* --- fog --- */
    const unlocked = Object.values(rec);
    const revealT = rv ? Math.min(1, (t - rv.at) / 1200) : 1;
    const ease = (x: number) => 1 - (1 - x) ** 3;

    ctx.save();
    const grd = ctx.createLinearGradient(0, 0, 0, h);
    if (th === 'light') {
      grd.addColorStop(0, 'rgba(232, 223, 204, 0.80)');
      grd.addColorStop(1, 'rgba(216, 206, 184, 0.76)');
    } else {
      grd.addColorStop(0, 'rgba(5,9,15,0.84)');
      grd.addColorStop(1, 'rgba(7,13,21,0.78)');
    }
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, w, h);

    ctx.globalCompositeOperation = 'destination-out';
    for (const r of unlocked) {
      const isRevealing = rv?.placeId === r.placeId;
      const factor = isRevealing ? ease(revealT) : 1;
      if (factor <= 0.001) continue;
      const { x, y } = P(r);
      const rad = (R / mpp) * factor;
      if (x < -rad - 60 || x > w + rad + 60 || y < -rad - 60 || y > h + rad + 60) continue;
      const g = ctx.createRadialGradient(x, y, rad * 0.55, x, y, rad);
      g.addColorStop(0, 'rgba(0,0,0,1)');
      g.addColorStop(0.72, 'rgba(0,0,0,0.97)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    /* --- rims of cleared ground --- */
    for (const r of unlocked) {
      const isRevealing = rv?.placeId === r.placeId;
      const factor = isRevealing ? ease(revealT) : 1;
      const { x, y } = P(r);
      const rad = (R / mpp) * factor;
      if (rad < 3) continue;
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(217,179,92,${isRevealing ? 0.55 : 0.22})`;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([6, 7]);
      ctx.stroke();
      ctx.restore();

      if (isRevealing && revealT < 1) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, rad * (1 + 0.5 * revealT), 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(240,208,137,${0.8 * (1 - revealT)})`;
        ctx.lineWidth = 2.5 * (1 - revealT) + 0.6;
        ctx.stroke();
        ctx.restore();
      }
    }

    /* --- markers --- */
    for (const p of pl) {
      const { x, y } = P(p);
      if (x < -40 || x > w + 40 || y < -40 || y > h + 40) continue;
      const done = Boolean(rec[p.placeId]);
      const active = act.includes(p.placeId);
      if (done) marker(ctx, x, y, 'done', t, p.name, c.zoom);
      else if (active) marker(ctx, x, y, 'active', t, p.name, c.zoom);
      else marker(ctx, x, y, 'unknown', t, p.name, c.zoom);
    }

    /* --- the player --- */
    const u = P(me);
    const pulse = (Math.sin(t / 620) + 1) / 2;
    ctx.save();
    const halo = ctx.createRadialGradient(u.x, u.y, 2, u.x, u.y, 26 + pulse * 10);
    halo.addColorStop(0, 'rgba(90,169,230,0.42)');
    halo.addColorStop(1, 'rgba(90,169,230,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(u.x, u.y, 26 + pulse * 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(u.x, u.y, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#5aa9e6';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = 'rgba(232,238,246,0.95)';
    ctx.stroke();
    ctx.restore();
  }

  function marker(ctx: CanvasRenderingContext2D, x: number, y: number, kind: 'done' | 'active' | 'unknown', t: number, name: string, zoom: number) {
    const r = kind === 'unknown' ? 13 : 15;
    ctx.save();

    if (kind === 'active') {
      const p = (Math.sin(t / 420) + 1) / 2;
      ctx.beginPath();
      ctx.arc(x, y, r + 5 + p * 5, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(240,208,137,${0.5 - p * 0.3})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    const dark = latest.current.theme !== 'light';
    ctx.fillStyle = kind === 'done' ? 'rgba(217,179,92,0.96)'
      : dark ? (kind === 'active' ? 'rgba(26,36,50,0.95)' : 'rgba(22,33,47,0.9)')
      : (kind === 'active' ? 'rgba(255,252,244,0.97)' : 'rgba(250,246,236,0.92)');
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = kind === 'done' ? (dark ? '#f0d089' : '#9a7a28') : kind === 'active' ? '#b8902f' : dark ? 'rgba(109,128,150,0.8)' : 'rgba(132,116,86,0.75)';
    if (kind === 'unknown') ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = `700 ${kind === 'unknown' ? 14 : 15}px 'Lora', Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (kind === 'done') {
      ctx.fillStyle = '#1a1405';
      star(ctx, x, y, 7.6, 3.4);
    } else if (kind === 'active') {
      ctx.fillStyle = '#f0d089';
      ctx.fillText('!', x, y + 1);
    } else {
      ctx.fillStyle = dark ? 'rgba(147,164,184,0.95)' : 'rgba(120,104,76,0.95)';
      ctx.fillText('?', x, y + 1);
    }

    if (kind !== 'unknown' && zoom >= 13.5) {
      ctx.font = "600 11px 'Plus Jakarta Sans', Inter, system-ui, sans-serif";
      const label = name.length > 26 ? `${name.slice(0, 25)}…` : name;
      const wd = ctx.measureText(label).width;
      ctx.fillStyle = dark ? 'rgba(7,12,19,0.82)' : 'rgba(255,252,244,0.9)';
      ctx.beginPath();
      ctx.roundRect(x - wd / 2 - 6, y + r + 5, wd + 12, 18, 9);
      ctx.fill();
      ctx.fillStyle = dark ? (kind === 'done' ? '#e8c86a' : '#cfdae7') : '#4a3f28';
      ctx.fillText(label, x, y + r + 14.5);
    }
    ctx.restore();
  }

  function star(ctx: CanvasRenderingContext2D, cx: number, cy: number, outer: number, inner: number) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 ? inner : outer;
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const px = cx + Math.cos(a) * rr;
      const py = cy + Math.sin(a) * rr;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  /**
   * Stand-in for the Google Maps renderer: real raster tiles tinted into the game's
   * palette, so the fog always sits on actual streets and coastline.
   */
  function drawPaper(ctx: CanvasRenderingContext2D, w: number, h: number, c: Cam, mpp: number, th: 'dark' | 'light') {
    ctx.save();
    ctx.fillStyle = th === 'light' ? '#efe8d8' : '#101a26';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    drawTiles(ctx, { w, h, zoom: c.zoom, centreWorld: project(c.centre), theme: th, onLoad: () => {} });

  }

  return (
    <div className="map-host" ref={hostRef}>
      {!paper && <div className="map-gl" ref={glRef} />}
      <canvas ref={canvasRef} className={paper ? 'paper-canvas' : 'fog-canvas'} />
      <div className="map-vignette" />
      <div className="map-tools">
        <button className="tool" onClick={() => zoomBy(1)} aria-label="Zoom in"><Plus size={17} /></button>
        <button className="tool" onClick={() => zoomBy(-1)} aria-label="Zoom out"><Minus size={17} /></button>
        <button
          className="tool"
          onClick={() => {
            if (mapRef.current && !paper) { mapRef.current.panTo(latest.current.centre); mapRef.current.setZoom(16); }
            else camRef.current = { centre: latest.current.centre, zoom: 16 };
          }}
          aria-label="Recentre on me"
        >
          <Crosshair size={17} />
        </button>
      </div>
      {paper && (
        <div className="map-credit">
          <span className="eyebrow"><MapIcon size={12} /> paper map</span>
          <a href={TILE_ATTRIBUTION_URL} target="_blank" rel="noreferrer noopener">{TILE_ATTRIBUTION}</a>
        </div>
      )}
    </div>
  );
}
