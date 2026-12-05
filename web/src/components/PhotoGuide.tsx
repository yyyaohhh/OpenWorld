import { useEffect, useState } from 'react';
import { Aperture, Camera, Check, MapPin, Plus, Sparkles, SunMedium, UserCheck } from 'lucide-react';
import type { PhotoFraming, PhotoSpot, Place } from '../types';
import { getPhotoSpots } from '../api';
import { PERSONAL_XP } from '../constants';
import { useI18n } from '../i18n';

type Props = {
  place: Partial<Place>;
  spots?: PhotoSpot[];
  arrived?: boolean;
  existingTaskTitles?: string[];
  onAddChallenge?: (title: string) => void;
};

const FRAMING_LABEL: Record<PhotoFraming, { zh: string; en: string }> = {
  'low-angle': { zh: '低机位仰拍', en: 'Low-Angle Upward' },
  symmetry: { zh: '中轴对称构图', en: 'Symmetrical Frame' },
  'over-shoulder': { zh: '越肩前景构图', en: 'Over-the-Shoulder' },
  silhouette: { zh: '逆光氛围剪影', en: 'Backlit Silhouette' },
  reflection: { zh: '镜面倒影构图', en: 'Mirror Reflection' },
  'candid-walk': { zh: '动态抓拍步态', en: 'Candid Stride' },
};

/** Mini camera viewfinder diagram illustrating rule-of-thirds & framing style. */
function ViewfinderThumb({ framing }: { framing: PhotoFraming }) {
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" className="pg-viewfinder" aria-hidden="true">
      {/* Rule of thirds grid */}
      <path d="M19 6 v44 M37 6 v44 M6 19 h44 M6 37 h44" stroke="currentColor" strokeWidth="0.55" opacity="0.24" />
      {/* Viewfinder corner brackets */}
      <path
        d="M6 13 V6 H13 M43 6 H50 V13 M50 43 V50 H43 M13 50 H6 V43"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.75"
      />
      {framing === 'low-angle' && (
        <g stroke="currentColor" fill="none" strokeWidth="1.4" strokeLinecap="round">
          <path d="M12 46 L24 12 M44 46 L32 12" opacity="0.55" />
          <circle cx="28" cy="24" r="3.2" />
          <path d="M28 27.5 v11 M24 46 l4 -7.5 l4 7.5 M23 31 l5 -2 l5 3" />
        </g>
      )}
      {framing === 'symmetry' && (
        <g stroke="currentColor" fill="none" strokeWidth="1.4" strokeLinecap="round">
          <path d="M13 44 V24 a15 15 0 0 1 30 0 V44" opacity="0.55" />
          <circle cx="28" cy="27" r="3" />
          <path d="M28 30.5 v13.5 M24 35 h8" />
        </g>
      )}
      {framing === 'over-shoulder' && (
        <g stroke="currentColor" fill="none" strokeWidth="1.4" strokeLinecap="round">
          <path d="M28 13 L35 25 H21 Z" opacity="0.6" />
          <circle cx="18" cy="31" r="4.2" />
          <path d="M10 47 c1 -7 5 -11 12 -11 c5 0 8 3 9 11" />
        </g>
      )}
      {framing === 'silhouette' && (
        <g stroke="currentColor" fill="none" strokeWidth="1.4" strokeLinecap="round">
          <circle cx="38" cy="17" r="5" opacity="0.65" />
          <path d="M8 42 q20 -6 40 0" opacity="0.45" />
          <circle cx="23" cy="25" r="3" fill="currentColor" />
          <path d="M23 28 v13 M19 33 l4 -3 l5 2" />
        </g>
      )}
      {framing === 'reflection' && (
        <g stroke="currentColor" fill="none" strokeWidth="1.35" strokeLinecap="round">
          <path d="M18 28 L28 13 L38 28" />
          <path d="M8 29 h40" opacity="0.6" />
          <path d="M18 30 L28 45 L38 30" strokeDasharray="2 2" opacity="0.55" />
        </g>
      )}
      {framing === 'candid-walk' && (
        <g stroke="currentColor" fill="none" strokeWidth="1.4" strokeLinecap="round">
          <path d="M10 44 L44 18" opacity="0.4" />
          <circle cx="28" cy="21" r="3.1" />
          <path d="M28 24.5 l-1 10 M27 34.5 l-5 9.5 M27 34.5 l6 9 M23 29 l5 -3 l5 4" />
        </g>
      )}
    </svg>
  );
}

export default function PhotoGuide({ place, spots: propSpots, arrived = false, existingTaskTitles = [], onAddChallenge }: Props) {
  const { zh, toggleLang } = useI18n();
  const [fetched, setFetched] = useState<PhotoSpot[] | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const spots = propSpots && propSpots.length > 0 ? propSpots : fetched || [];

  useEffect(() => {
    setActiveIdx(0);
    if (propSpots && propSpots.length > 0) {
      setFetched(null);
      return;
    }
    if (!place?.name) return;
    let cancelled = false;
    getPhotoSpots(place)
      .then((res) => {
        if (!cancelled && res.photoSpots?.length) setFetched(res.photoSpots);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [place?.placeId, place?.name, propSpots]);

  if (!spots.length) return null;

  const current = spots[Math.min(activeIdx, spots.length - 1)];
  const title = (zh ? current.titleZh : current.title) || current.title;
  const spotText = (zh ? current.spotZh : current.spot) || current.spot;
  const angleText = (zh ? current.angleZh : current.angle) || current.angle;
  const poseText = (zh ? current.poseZh : current.pose) || current.pose;
  const framingInfo = FRAMING_LABEL[current.framing] || FRAMING_LABEL['low-angle'];

  const challengeTitle = zh ? `打卡机位：${title}` : `Photo spot: ${current.title}`;
  const alreadyAdded = existingTaskTitles.some(
    (t) => t === challengeTitle || t.includes(current.title) || (current.titleZh && t.includes(current.titleZh))
  );

  return (
    <div className="photo-guide">
      <div className="pg-head">
        <div className="pg-head-left">
          <span className="pg-icon"><Camera size={14} /></span>
          <div>
            <div className="pg-kicker">
              {zh ? '网红打卡机位 · 角度与姿势' : 'Viral Photo Spots & Pose Guide'}
              {arrived && (
                <span className="pg-arrived">
                  <Sparkles size={9} /> {zh ? '已到达机位附近' : 'On-site'}
                </span>
              )}
            </div>
          </div>
        </div>
        <button className="pg-lang" onClick={toggleLang} type="button" title="Switch language">
          {zh ? '中文 / EN' : 'EN / 中文'}
        </button>
      </div>

      {spots.length > 1 && (
        <div className="pg-tabs" role="tablist">
          {spots.map((s, idx) => {
            const label = (zh ? s.titleZh : s.title) || s.title;
            return (
              <button
                key={idx}
                type="button"
                className={`pg-tab ${idx === activeIdx ? 'on' : ''}`}
                onClick={() => setActiveIdx(idx)}
              >
                <span className="pg-tab-num">#{idx + 1}</span>
                <span className="pg-tab-txt">{label}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="pg-card">
        <div className="pg-card-top">
          <ViewfinderThumb framing={current.framing} />
          <div style={{ minWidth: 0, flex: 1 }}>
            <h4 className="pg-title">{title}</h4>
            <div className="pg-chips">
              <span className="pg-chip"><Aperture size={10} /> {current.lens}</span>
              <span className="pg-chip">{zh ? framingInfo.zh : framingInfo.en}</span>
              <span className="pg-chip"><SunMedium size={10} /> {current.bestLight}</span>
            </div>
          </div>
        </div>

        <div className="pg-rows">
          <div className="pg-row">
            <span className="pg-tag"><MapPin size={11} /> {zh ? '机位' : 'Spot'}</span>
            <p>{spotText}</p>
          </div>
          <div className="pg-row">
            <span className="pg-tag"><Aperture size={11} /> {zh ? '角度' : 'Angle'}</span>
            <p>{angleText}</p>
          </div>
          <div className="pg-row pose">
            <span className="pg-tag"><UserCheck size={11} /> {zh ? '姿势' : 'Pose'}</span>
            <p>{poseText}</p>
          </div>
        </div>

        {onAddChallenge && (
          <div className="pg-foot">
            <button
              type="button"
              className={`btn btn-sm ${alreadyAdded ? 'btn-ghost' : ''}`}
              disabled={alreadyAdded}
              onClick={() => onAddChallenge(challengeTitle)}
            >
              {alreadyAdded ? (
                <><Check size={13} /> {zh ? '已加入支线打卡挑战' : 'Added to challenges'}</>
              ) : (
                <><Plus size={13} /> {zh ? `设为打卡挑战 (+${PERSONAL_XP} XP)` : `Try this shot (+${PERSONAL_XP} XP)`}</>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
