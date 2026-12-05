/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from 'react';
import { Crosshair, Globe, Minus, Plus, Map as MapIcon } from 'lucide-react';
import type { LatLng, Place, Record_ } from '../types';
import { metres, metresPerPixel, project, unproject } from '../lib/geo';
import { punchFogRegions, regionsFromRecords } from '../lib/fog';
import { loadGoogleMaps, MAP_STYLE, MAP_STYLE_LIGHT } from '../lib/maps';
import { drawTiles, TILE_ATTRIBUTION, TILE_ATTRIBUTION_URL } from '../lib/tiles';
import { getMapPinSprite, resolvePlaceIconKind } from '../lib/mapIcons';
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

const HIT_PX = 38;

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

  const { lang, zh, placeName, placeCity } = useI18n();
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
    loadGoogleMaps(mapsKey, lang)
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
    const w = host.clientWidth;
    const h = host.clientHeight;
    const clickPx = toPx(ll, c, w, h);
    let best: Place | null = null;
    let bestD = Infinity;
    for (const p of latest.current.places) {
      const pt = toPx(p, c, w, h);
      // Match both the exact coordinate tip (pt.x, pt.y) and the Q-icon medallion face above it (pt.x, pt.y - 18)
      const dTip = Math.hypot(clickPx.x - pt.x, clickPx.y - pt.y);
      const dFace = Math.hypot(clickPx.x - pt.x, clickPx.y - (pt.y - 18));
      const d = Math.min(dTip, dFace);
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

    /* --- fog of war with subtle celestial astrolabe graticule --- */
    ctx.save();
    const grd = ctx.createLinearGradient(0, 0, 0, h);
    if (th === 'light') {
      grd.addColorStop(0, 'rgba(218, 228, 238, 0.80)');
      grd.addColorStop(1, 'rgba(205, 218, 232, 0.76)');
    } else {
      grd.addColorStop(0, 'rgba(4, 13, 22, 0.85)');
      grd.addColorStop(1, 'rgba(7, 20, 32, 0.79)');
    }
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, w, h);

    // Subtle cartographic graticule & astrolabe ring etched into the fog
    ctx.strokeStyle = th === 'light' ? 'rgba(30, 58, 90, 0.065)' : 'rgba(120, 190, 225, 0.055)';
    ctx.lineWidth = 1;
    const step = 110;
    const ox = ((-project(c.centre).x * (2 ** c.zoom)) % step + step) % step;
    const oy = ((-project(c.centre).y * (2 ** c.zoom)) % step + step) % step;
    ctx.beginPath();
    for (let gx = ox; gx < w; gx += step) {
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
    }
    for (let gy = oy; gy < h; gy += step) {
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
    }
    ctx.stroke();
    ctx.restore();

    const fogRegions = regionsFromRecords(rec, R);
    punchFogRegions(ctx, fogRegions, { w, h, mpp, projectPx: P, reveal: rv, now: t });

    /* --- 4-state Q-version markers: unknown -> active -> explored -> mastered --- */
    const rankOf = (k: MarkerKind) => (k === 'mastered' ? 3 : k === 'explored' ? 2 : k === 'active' ? 1 : 0);
    const visibleItems: Array<{ p: Place; x: number; y: number; kind: MarkerKind }> = [];
    for (const p of pl) {
      const { x, y } = P(p);
      if (x < -56 || x > w + 56 || y < -64 || y > h + 56) continue;
      const r = rec[p.placeId];
      const active = act.includes(p.placeId);
      const kind: MarkerKind = r ? (r.mastered ? 'mastered' : 'explored') : active ? 'active' : 'unknown';
      visibleItems.push({ p, x, y, kind });
    }
    // Paint unknown first, active/explored/mastered on top
    visibleItems.sort((a, b) => rankOf(a.kind) - rankOf(b.kind));
    for (const it of visibleItems) {
      marker(ctx, it.x, it.y, it.kind, t, it.p, c.zoom);
    }

    // Draw non-overlapping labels in priority order (highest rank first)
    const placedBoxes: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    const byPriority = [...visibleItems].sort((a, b) => rankOf(b.kind) - rankOf(a.kind));
    for (const it of byPriority) {
      markerLabel(ctx, it.x, it.y, it.kind, it.p, c.zoom, placedBoxes);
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
    const dark = latest.current.theme !== 'light';
    const iconKind = resolvePlaceIconKind(p);
    const baseW = zoom < 6 ? 32 : kind === 'unknown' ? 38 : 43;
    const pw = baseW;
    const ph = Math.round(pw * (64 / 56));
    const drawX = x - pw / 2;
    const drawY = y - ph * 0.9;
    const faceCy = drawY + ph * 0.42;

    ctx.save();
    if (kind === 'active' || kind === 'mastered') {
      const pulse = (Math.sin(t / 480) + 1) / 2;
      ctx.beginPath();
      ctx.arc(x, faceCy, pw * 0.44 + pulse * 5, 0, Math.PI * 2);
      ctx.strokeStyle =
        kind === 'mastered'
          ? `rgba(240,208,137,${0.6 - pulse * 0.34})`
          : `rgba(229,177,67,${0.55 - pulse * 0.32})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    const sprite = getMapPinSprite(iconKind, kind, dark);
    if (sprite.complete && sprite.naturalWidth > 0) {
      ctx.drawImage(sprite, drawX, drawY, pw, ph);
    } else {
      ctx.beginPath();
      ctx.arc(x, faceCy, pw * 0.36, 0, Math.PI * 2);
      ctx.fillStyle = dark ? '#182433' : '#fbf7ee';
      ctx.fill();
      ctx.strokeStyle = '#d9b35c';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  function markerLabel(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    kind: MarkerKind,
    p: Place,
    zoom: number,
    placedBoxes: Array<{ x1: number; y1: number; x2: number; y2: number }>
  ) {
    const isAirport = p.category === 'airport' || Boolean(p.iata);
    const isUnesco = Boolean(p.unescoRef);
    const dark = latest.current.theme !== 'light';
    const layerMode = latest.current.mapFilter;

    const showLabel =
      (kind !== 'unknown' && zoom >= 12.5) ||
      (layerMode !== 'all' && zoom >= 2.5) ||
      ((isAirport || isUnesco) && zoom >= 10) ||
      (kind === 'unknown' && zoom >= 14.3);

    if (!showLabel) return;

    ctx.save();
    ctx.font = "600 11.5px 'Plus Jakarta Sans', 'PingFang SC', 'Microsoft YaHei', system-ui, sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const pName = latest.current.placeName(p);
    const pCity = latest.current.placeCity(p);
    const rawName = p.iata ? `${p.iata} · ${pName}` : pName || pCity;
    const maxLen = latest.current.zh ? 15 : 25;
    const label = rawName.length > maxLen ? `${rawName.slice(0, maxLen - 1)}…` : rawName;
    const wd = ctx.measureText(label).width;
    const boxW = wd + 14;
    const boxH = 19;
    const boxX = x - boxW / 2;
    const boxY = y + 3;
    const candidate = { x1: boxX - 3, y1: boxY - 2, x2: boxX + boxW + 3, y2: boxY + boxH + 2 };

    const collides = placedBoxes.some(
      (b) => !(candidate.x2 < b.x1 || candidate.x1 > b.x2 || candidate.y2 < b.y1 || candidate.y1 > b.y2)
    );
    if (collides) {
      ctx.restore();
      return;
    }
    placedBoxes.push(candidate);

    ctx.fillStyle = dark ? 'rgba(9,15,24,0.90)' : 'rgba(255,252,246,0.95)';
    ctx.strokeStyle = dark ? 'rgba(217,179,92,0.28)' : 'rgba(120,100,64,0.24)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 9.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle =
      kind === 'mastered'
        ? dark
          ? '#f0d089'
          : '#7a560b'
        : kind === 'explored'
          ? dark
            ? '#9ed2a3'
            : '#285730'
          : isAirport
            ? dark
              ? '#9ed2ff'
              : '#1b558a'
            : isUnesco
              ? dark
                ? '#f0d089'
                : '#7a560b'
              : dark
                ? '#e2eaf3'
                : '#2f291e';
    ctx.fillText(label, x, boxY + boxH / 2 + 0.5);
    ctx.restore();
  }

  function drawPaper(ctx: CanvasRenderingContext2D, w: number, h: number, c: Cam, th: 'dark' | 'light') {
    ctx.save();
    ctx.fillStyle = th === 'light' ? '#eaf0f6' : '#091826';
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
          <a href={TILE_ATTRIBUTION_URL} target="_blank" rel="noreferrer noopener">
            <MapIcon size={11} style={{ verticalAlign: -1, marginRight: 4 }} />
            {TILE_ATTRIBUTION}
          </a>
        </div>
      )}
    </div>
  );
}
