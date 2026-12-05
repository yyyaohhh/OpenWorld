import { useEffect, useRef, useState } from 'react';
import { BookMarked, Landmark, Plane, RotateCcw, Sparkles, X } from 'lucide-react';
import type { Record_ } from '../types';
import { resolvePlaceGeo } from '../store';
import { localizeQuestTitle, useI18n } from '../i18n';
import Stamp from './Stamp';

type Props = {
  record: Record_;
  isReplay?: boolean;
  onClose: () => void;
  onOpenPassport?: () => void;
};

/** Synthesize a tactile physical rubber-and-brass passport stamp thud via Web Audio API. */
function playStampThud() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.16);
    gain.gain.setValueAtTime(0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);

    const bufferSize = Math.floor(ctx.sampleRate * 0.07);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(950, now);
    filter.Q.setValueAtTime(1.4, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.26, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 500);
  } catch {
    // Audio blocked or unsupported — visual animation still runs cleanly.
  }
}

const PARTICLES = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  const dist = 76 + (i % 3) * 18;
  return {
    dx: `${Math.round(Math.cos(angle) * dist)}px`,
    dy: `${Math.round(Math.sin(angle) * dist)}px`,
    size: 4 + (i % 3) * 2,
  };
});

export default function StampPress3D({ record, isReplay = false, onClose, onOpenPassport }: Props) {
  const { zh, placeName, placeCity, placeCountry, categoryLabel } = useI18n();
  const [runKey, setRunKey] = useState(0);
  const [impacted, setImpacted] = useState(false);
  const [tilt, setTilt] = useState<{ rx: number; ry: number; gx: number; gy: number }>({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 35,
  });
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setImpacted(false);
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 35 });
    const tImpact = window.setTimeout(() => {
      setImpacted(true);
      playStampThud();
      if (navigator.vibrate) {
        try { navigator.vibrate([28, 30, 14]); } catch { /* ignore */ }
      }
    }, 640);
    return () => window.clearTimeout(tImpact);
  }, [runKey, record.placeId]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!impacted || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const ry = (nx - 0.5) * 24;
    const rx = (0.5 - ny) * 22;
    setTilt({
      rx: Math.max(-15, Math.min(15, rx)),
      ry: Math.max(-15, Math.min(15, ry)),
      gx: Math.round(nx * 100),
      gy: Math.round(ny * 100),
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 35 });

  const geo = resolvePlaceGeo(record);
  const dispName = placeName(record);
  const dispCity = placeCity({ ...record, city: geo.city });
  const dispCountry = placeCountry({ ...record, country: geo.country, countryCode: geo.countryCode });
  const where = [dispCity, dispCountry]
    .filter(
      (v, i, a) =>
        v &&
        v !== 'Unknown City' &&
        v !== 'Unknown Country' &&
        v !== '未知城市' &&
        v !== '未知国家' &&
        a.indexOf(v) === i
    )
    .join(zh ? ' · ' : ', ');
  const isAirport = record.category === 'airport' || Boolean(record.iata);
  const isUnesco = Boolean(record.unescoRef);

  return (
    <div
      className="unlock-veil stamp3d-veil"
      onClick={(e) => {
        if (e.target === e.currentTarget && impacted) onClose();
      }}
    >
      <div className="rays" />

      <div className="stamp3d-dialog" onClick={(e) => e.stopPropagation()}>
        <button className="stamp3d-close" onClick={onClose} aria-label={zh ? '关闭' : 'Close'}>
          <X size={16} />
        </button>

        <div className="stamp3d-scene">
          <div
            key={runKey}
            ref={cardRef}
            className={`stamp3d-card ${impacted ? 'is-stamped' : ''}`}
            style={
              impacted
                ? ({
                    transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                    '--glare-x': `${tilt.gx}%`,
                    '--glare-y': `${tilt.gy}%`,
                  } as React.CSSProperties)
                : undefined
            }
            onPointerMove={handlePointerMove}
            onPointerLeave={resetTilt}
          >
            <div className="stamp3d-glare" />
            <div className="stamp3d-stitch" />

            <div className="stamp3d-page-head">
              <span>{zh ? 'TERRA INCOGNITA · 探险家护照签注' : 'TERRA INCOGNITA · PASSPORT VISA'}</span>
              <span>
                {new Date(record.unlockedAt).toLocaleDateString(zh ? 'zh-CN' : 'en-US', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
            </div>

            <div className="stamp3d-badges">
              {isUnesco && (
                <span className="stamp3d-pill unesco">
                  <Landmark size={11} /> {zh ? `世界遗产 #${record.unescoRef}` : `UNESCO #${record.unescoRef}`}
                  {record.unescoYear ? ` · ${record.unescoYear}` : ''}
                </span>
              )}
               {isAirport && (
                <span className="stamp3d-pill airport">
                  <Plane size={11} /> {record.iata ? `${record.iata} · ` : ''}
                  {zh ? '大型民用航空枢纽印章' : 'MAJOR CIVIL HUB'}
                </span>
              )}
              {!isUnesco && !isAirport && (
                <span className="stamp3d-pill landmark">
                  <Sparkles size={11} />{' '}
                  {zh ? `${categoryLabel(record.category)}专属印鉴` : `${record.category.toUpperCase()} SEAL`}
                </span>
              )}
            </div>

            <div className="stamp3d-target">
              <div className="stamp3d-guide-ring" />
              <div className="stamp3d-shadow" />
              <div className="stamp3d-shockwave" />

              {PARTICLES.map((p, idx) => (
                <i
                  key={idx}
                  className="stamp3d-spark"
                  style={
                    {
                      '--dx': p.dx,
                      '--dy': p.dy,
                      width: p.size,
                      height: p.size,
                    } as React.CSSProperties
                  }
                />
              ))}

              <div className="stamp3d-imprint">
                <Stamp
                  placeId={record.placeId}
                  category={record.category}
                  name={dispName}
                  nameZh={record.nameZh}
                  city={record.city || geo.city}
                  countryCode={record.countryCode || geo.countryCode}
                  iata={record.iata}
                  unescoRef={record.unescoRef}
                  photo={record.photos?.[0]}
                  lat={record.lat}
                  lng={record.lng}
                  size={162}
                  date={record.unlockedAt}
                />
                <div className="stamp3d-foil-sheen" />
              </div>

              <div className="stamp3d-press" aria-hidden="true">
                <div className="stamp3d-rubber" />
                <div className="stamp3d-brass-plate" />
                <div className="stamp3d-brass-collar" />
                <div className="stamp3d-wood-stem" />
                <div className="stamp3d-wood-knob">
                  <div className="stamp3d-knob-cap" />
                </div>
              </div>
            </div>

            <div className="stamp3d-page-foot">
              <div className="stamp3d-loc">{where || (zh ? '全球探索坐标已核验' : 'Global Coordinates Verified')}</div>
              <div className="stamp3d-hint">
                {impacted
                  ? zh
                    ? '移动光标或手指倾斜欣赏 3D 烫金印鉴'
                    : 'Move cursor or touch to tilt 3D stamp'
                  : zh
                    ? '正在将专属印鉴压印至护照…'
                    : 'Pressing seal into passport…'}
              </div>
            </div>
          </div>
        </div>

        <div className="stamp3d-caption">
          <span className="eyebrow" style={{ color: 'var(--gold)' }}>
            {isReplay
              ? zh
                ? '护照典藏 · 3D 印鉴重放'
                : 'Passport Archive · 3D Seal'
              : zh
                ? `迷雾已拨开${where ? ` · ${where}` : ''}`
                : `Fog Cleared${where ? ` · ${where}` : ''}`}
          </span>
          <h2>{dispName}</h2>
          <p className="muted" style={{ margin: '2px 0 0', fontSize: 13.5 }}>{localizeQuestTitle(record.questTitle, zh)}</p>
          {!isReplay && (
            <div className="unlock-xp">
              {zh ? `+${record.xp} XP · 专属印章已压印至你的探索护照` : `+${record.xp} XP · Stamp embossed in your passport`}
            </div>
          )}
          {record.simulated && <div className="demo-flag" style={{ marginTop: 10 }}>{zh ? '模拟模式' : 'simulated'}</div>}

          <div className="stamp3d-actions">
            <button
              className="btn btn-sm"
              onClick={() => setRunKey((k) => k + 1)}
              title={zh ? '重新播放 3D 盖章动画' : 'Replay the 3D stamp press animation'}
            >
              <RotateCcw size={14} /> {zh ? '重放 3D 盖章' : 'Replay 3D Stamp'}
            </button>
            {onOpenPassport && (
              <button className="btn btn-sm" onClick={onOpenPassport}>
                <BookMarked size={14} /> {zh ? '查看护照' : 'View Passport'}
              </button>
            )}
            <button className="btn btn-gold btn-sm" onClick={onClose}>
              {zh ? '继续探索' : 'Continue'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
