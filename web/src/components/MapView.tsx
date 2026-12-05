/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from 'react';
import { Crosshair, Globe, Minus, Plus, Map as MapIcon } from 'lucide-react';
import type { LatLng, Place, Record_ } from '../types';
import { metres, metresPerPixel, project, unproject } from '../lib/geo';
import { punchFogRegions, regionsFromRecords } from '../lib/fog';
import { loadGoogleMaps, MAP_STYLE, MAP_STYLE_LIGHT } from '../lib/maps';
import { drawTiles, TILE_ATTRIBUTION, TILE_ATTRIBUTION_URL } from '../lib/tiles';
import { useI18n } from '../i18n';

type Props = {
  mapsKey: string;
  centre: LatLng;
  places: Place[];
  records: Record<string, Record_>;
  activeIds: string[];
  unlockRadiusM: number;
  /** bump to re-centre on the player */
  recentreToken: number;
  /** optional camera fly-to target from global search */
  focusTarget?: { centre: LatLng; zoom?: number; token: number } | null;
  /** placeId whose fog should blow open, with the timestamp that started it */
  reveal: { placeId: string; at: number } | null;
  /** active collection layer filter */
  mapFilter?: 'all' | 'unesco' | 'airport';
  onPick: (place: Place) => void;
  onViewportChange?: (centre: LatLng, zoom: number) => void;
  onMapError?: (message: string) => void;
  theme: 'dark' | 'light';
};

type Cam = { centre: LatLng; zoom: number };
type MarkerKind = 'unknown' | 'active' | 'explored' | 'mastered';

const HIT_PX = 30;

export default function MapView({
  mapsKey,
  centre,
  places,
  records,
  activeIds,
  unlockRadiusM,
  recentreToken,
  focusTarget,
  reveal,
  mapFilter = 'all',
  onPick,
  onViewportChange,
  onMapError,
  theme,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const glRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const { zh, placeName, placeCity } = useI18n();
  const mapRef = useRef<any>(null);
  const [paper, setPaper] = useState(false);
  const camRef = useRef<Cam>({ centre, zoom: 15 });
  const latest = useRef({ places, records, activeIds, unlockRadiusM, centre, reveal, theme, mapFilter, zh, placeName, placeCity, onViewportChange });
  latest.current = { places, records, activeIds, unlockRadiusM, centre, reveal, theme, mapFilter, zh, placeName, placeCity, onViewportChange };

  /* ---------------- Google Maps, or paper ---------------- */
  useEffect(() => {
    let dead = false;
    if (!mapsKey) {
      setPaper(true);
      onMapError?.(latest.current.zh ? '未配置 Google Maps 密钥，已切换为离线纸质海图。' : 'Offline paper map — no Maps key set.');
      return;
    }
    loadGoogleMaps(mapsKey)
      .then((maps) => {
        if (dead || !glRef.current) return;
        mapRef.current = new maps.Map(glRef.current, {
          center: centre,
          zoom: 15,
          minZoom: 2,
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
        mapRef.current.addListener('idle', () => {
          const c = mapRef.current?.getCenter?.();
          const z = mapRef.current?.getZoom?.() ?? 15;
          if (c) latest.current.onViewportChange?.({ lat: c.lat(), lng: c.lng() }, z);
        });
      })
      .catch((err) => {
        if (dead) return;
        setPaper(true);
        onMapError?.(
          err.message ||
            (latest.current.zh ? 'Google 地图暂不可用，已切换为离线纸质海图。' : 'Google Maps unavailable — using the offline paper map.')
        );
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
    latest.current.onViewportChange?.(c, Math.max(14, camRef.current.zoom));
  }, [recentreToken, paper]);

  useEffect(() => {
    if (!focusTarget?.token) return;
    const z = focusTarget.zoom ?? 14;
    if (mapRef.current && !paper) {
      mapRef.current.panTo(focusTarget.centre);
      mapRef.current.setZoom(z);
    }
    camRef.current = { centre: focusTarget.centre, zoom: z };
    latest.current.onViewportChange?.(focusTarget.centre, z);
  }, [focusTarget?.token, paper]);

  // Follow a changed standing-point (demo location switch or GPS jump).
  useEffect(() => {
    if (mapRef.current && !paper) mapRef.current.panTo(centre);
    camRef.current = { ...camRef.current, centre };
  }, [centre.lat, centre.lng, paper]);

  const fittedFor = useRef('');
  useEffect(() => {
    const key = `${centre.lat.toFixed(4)},${centre.lng.toFixed(4)}`;
    if (fittedFor.current === key) return;
    const localPlaces = places.filter((p) => metres(centre, p) < 25000);
    if (!localPlaces.length) return;
    const host = hostRef.current;
    if (!host) return;
    fittedFor.current = key;

    const near = localPlaces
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
    if (mapRef.current && !paper) {
      const nz = Math.min(19, Math.max(2, (mapRef.current.getZoom() ?? 15) + d));
      mapRef.current.setZoom(nz);
    } else {
      const nz = Math.min(19, Math.max(2, camRef.current.zoom + d));
      camRef.current = { ...camRef.current, zoom: nz };
      latest.current.onViewportChange?.(camRef.current.centre, nz);
    }
  };

  const zoomWorldView = () => {
    const c = cam().centre;
    if (mapRef.current && !paper) mapRef.current.setZoom(3);
    else {
      camRef.current = { centre: c, zoom: 3 };
      latest.current.onViewportChange?.(c, 3);
    }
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
      } else if (dragging) {
        latest.current.onViewportChange?.(camRef.current.centre, camRef.current.zoom);
      }
      dragging = false;
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const c = camRef.current;
      const nz = Math.min(19, Math.max(2, c.zoom - Math.sign(e.deltaY) * 0.5));
      camRef.current = { ...c, zoom: nz };
      latest.current.onViewportChange?.(c.centre, nz);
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

    if (paper) drawPaper(ctx, w, h, c, th);

    /* --- fog of war --- */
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
    ctx.restore();

    const fogRegions = regionsFromRecords(rec, R);
    punchFogRegions(ctx, fogRegions, { w, h, mpp, projectPx: P, reveal: rv, now: t });

    /* --- 4-state markers: unknown -> active -> explored -> mastered --- */
    for (const p of pl) {
      const { x, y } = P(p);
      if (x < -40 || x > w + 40 || y < -40 || y > h + 40) continue;
      const r = rec[p.placeId];
      const active = act.includes(p.placeId);
      const kind: MarkerKind = r ? (r.mastered ? 'mastered' : 'explored') : active ? 'active' : 'unknown';
      marker(ctx, x, y, kind, t, p, c.zoom);
    }

    /* --- the player --- */
    const u = P(me);
    if (u.x >= -40 && u.x <= w + 40 && u.y >= -40 && u.y <= h + 40) {
      const pulse = (Math.sin(t / 620) + 1) / 2;
      ctx.save();
      const halo = ctx.createRadialGradient(u.x, u.y, 2, u.x, u.y, 26 + pulse * 10);
      halo.addColorStop(0, 'rgba(90,169,230,0.44)');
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
  }

  function marker(ctx: CanvasRenderingContext2D, x: number, y: number, kind: MarkerKind, t: number, p: Place, zoom: number) {
    const isAirport = p.category === 'airport' || Boolean(p.iata);
    const isUnesco = Boolean(p.unescoRef);
    const r = kind === 'unknown' ? (isAirport || isUnesco ? 14 : 13) : 15;
    const dark = latest.current.theme !== 'light';
    const layerMode = latest.current.mapFilter;
    ctx.save();

    if (kind === 'active' || kind === 'mastered') {
      const pulse = (Math.sin(t / 460) + 1) / 2;
      ctx.beginPath();
      ctx.arc(x, y, r + 4 + pulse * 5, 0, Math.PI * 2);
      ctx.strokeStyle = kind === 'mastered'
        ? `rgba(240,208,137,${0.55 - pulse * 0.3})`
        : `rgba(217,179,92,${0.48 - pulse * 0.28})`;
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle =
      kind === 'mastered' ? 'rgba(217,179,92,0.97)'
      : kind === 'explored' ? (dark ? 'rgba(79,138,87,0.96)' : 'rgba(61,111,69,0.95)')
      : isAirport ? (dark ? 'rgba(16,38,62,0.94)' : 'rgba(236,246,255,0.96)')
      : isUnesco ? (dark ? 'rgba(40,30,14,0.94)' : 'rgba(255,249,232,0.96)')
      : dark ? (kind === 'active' ? 'rgba(26,36,50,0.95)' : 'rgba(22,33,47,0.9)')
      : (kind === 'active' ? 'rgba(255,252,244,0.97)' : 'rgba(250,246,236,0.92)');
    ctx.fill();

    ctx.lineWidth = isAirport || isUnesco ? 1.8 : 1.6;
    ctx.strokeStyle =
      kind === 'mastered' ? (dark ? '#f0d089' : '#8a6414')
      : kind === 'explored' ? (dark ? '#93c898' : '#2a5230')
      : kind === 'active' ? '#b8902f'
      : isAirport ? (dark ? '#6bb8f4' : '#256ba8')
      : isUnesco ? (dark ? '#e6c160' : '#9a7016')
      : dark ? 'rgba(109,128,150,0.82)' : 'rgba(132,116,86,0.78)';
    if (kind === 'unknown' && !isAirport && !isUnesco) ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = `700 ${kind === 'unknown' ? 14 : 15}px 'Lora', Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (kind === 'mastered') {
      ctx.fillStyle = '#1a1405';
      star(ctx, x, y, 7.8, 3.5);
    } else if (kind === 'explored') {
      ctx.strokeStyle = '#f6fbf6';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 4.5, y + 0.3);
      ctx.lineTo(x - 1.2, y + 3.6);
      ctx.lineTo(x + 5, y - 3.4);
      ctx.stroke();
    } else if (kind === 'active') {
      ctx.fillStyle = dark ? '#f0d089' : '#8a6414';
      ctx.fillText('!', x, y + 1);
    } else if (isAirport) {
      // Crisp vector jet silhouette
      ctx.fillStyle = dark ? '#9ed2ff' : '#1e5b94';
      planeGlyph(ctx, x, y);
    } else if (isUnesco) {
      // Crisp vector classical UNESCO temple pediment
      ctx.strokeStyle = dark ? '#f0d089' : '#8a6414';
      templeGlyph(ctx, x, y);
    } else {
      ctx.fillStyle = dark ? 'rgba(147,164,184,0.95)' : 'rgba(120,104,76,0.95)';
      ctx.fillText('?', x, y + 1);
    }

    const showLabel =
      (kind !== 'unknown' && zoom >= 13) ||
      (layerMode !== 'all' && zoom >= 2.5) ||
      ((isAirport || isUnesco) && zoom >= 11);

    if (showLabel) {
      ctx.font = "600 11px 'Plus Jakarta Sans', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif";
      const pName = latest.current.placeName(p);
      const pCity = latest.current.placeCity(p);
      const rawName = p.iata ? `${p.iata} · ${pCity || pName}` : pName;
      const maxLen = latest.current.zh ? 16 : 26;
      const label = rawName.length > maxLen ? `${rawName.slice(0, maxLen - 1)}…` : rawName;
      const wd = ctx.measureText(label).width;
      ctx.fillStyle = dark ? 'rgba(7,12,19,0.86)' : 'rgba(255,252,245,0.94)';
      ctx.beginPath();
      ctx.roundRect(x - wd / 2 - 6, y + r + 5, wd + 12, 18, 9);
      ctx.fill();
      ctx.fillStyle =
        kind === 'mastered' ? (dark ? '#f0d089' : '#7a560b')
        : kind === 'explored' ? (dark ? '#9ed2a3' : '#2f5b36')
        : isAirport ? (dark ? '#9ed2ff' : '#1e5b94')
        : isUnesco ? (dark ? '#f0d089' : '#7a560b')
        : dark ? '#cfdae7' : '#3a3326';
      ctx.fillText(label, x, y + r + 14.5);
    }
    ctx.restore();
  }

  function planeGlyph(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath();
    ctx.moveTo(0, -6.5);
    ctx.lineTo(1.4, -1.8);
    ctx.lineTo(6.5, 1.2);
    ctx.lineTo(6.5, 2.7);
    ctx.lineTo(1.3, 1.1);
    ctx.lineTo(1.1, 4.5);
    ctx.lineTo(3.2, 5.9);
    ctx.lineTo(3.2, 6.9);
    ctx.lineTo(0, 6.0);
    ctx.lineTo(-3.2, 6.9);
    ctx.lineTo(-3.2, 5.9);
    ctx.lineTo(-1.1, 4.5);
    ctx.lineTo(-1.3, 1.1);
    ctx.lineTo(-6.5, 2.7);
    ctx.lineTo(-6.5, 1.2);
    ctx.lineTo(-1.4, -1.8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function templeGlyph(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
    ctx.save();
    ctx.lineWidth = 1.35;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - 2);
    ctx.lineTo(cx, cy - 5.8);
    ctx.lineTo(cx + 6, cy - 2);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 4.5, cy - 2);
    ctx.lineTo(cx - 4.5, cy + 4.2);
    ctx.moveTo(cx - 1.5, cy - 2);
    ctx.lineTo(cx - 1.5, cy + 4.2);
    ctx.moveTo(cx + 1.5, cy - 2);
    ctx.lineTo(cx + 1.5, cy + 4.2);
    ctx.moveTo(cx + 4.5, cy - 2);
    ctx.lineTo(cx + 4.5, cy + 4.2);
    ctx.moveTo(cx - 6, cy + 4.6);
    ctx.lineTo(cx + 6, cy + 4.6);
    ctx.stroke();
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

  function drawPaper(ctx: CanvasRenderingContext2D, w: number, h: number, c: Cam, th: 'dark' | 'light') {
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
        <button className="tool" onClick={zoomWorldView} title={zh ? '全球视野' : 'World atlas view'} aria-label={zh ? '全球视野' : 'World atlas view'}><Globe size={16} /></button>
        <button className="tool" onClick={() => zoomBy(1)} aria-label={zh ? '放大地图' : 'Zoom in'} title={zh ? '放大' : 'Zoom in'}><Plus size={17} /></button>
        <button className="tool" onClick={() => zoomBy(-1)} aria-label={zh ? '缩小地图' : 'Zoom out'} title={zh ? '缩小' : 'Zoom out'}><Minus size={17} /></button>
        <button
          className="tool"
          onClick={() => {
            if (mapRef.current && !paper) { mapRef.current.panTo(latest.current.centre); mapRef.current.setZoom(16); }
            else camRef.current = { centre: latest.current.centre, zoom: 16 };
            latest.current.onViewportChange?.(latest.current.centre, 16);
          }}
          title={zh ? '回到当前所在位置' : 'Recentre on current position'}
          aria-label={zh ? '回到我的位置' : 'Recentre on me'}
        >
          <Crosshair size={17} />
        </button>
      </div>
      {paper && (
        <div className="map-credit">
          <span className="eyebrow"><MapIcon size={12} /> {zh ? '纸质海图' : 'paper map'}</span>
          <a href={TILE_ATTRIBUTION_URL} target="_blank" rel="noreferrer noopener">{TILE_ATTRIBUTION}</a>
        </div>
      )}
    </div>
  );
}
