import { useEffect, useMemo, useState } from 'react';
import {
  Aperture,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Grid3x3,
  Loader2,
  MapPin,
  Maximize2,
  Plus,
  UserCheck,
  X,
} from 'lucide-react';
import type { PhotoFraming, PhotoSpot, Place, SpotRefPhoto } from '../types';
import { getPhotoSpots, getPlaceSpotPhotos } from '../api';
import { PERSONAL_XP } from '../constants';
import { useI18n } from '../i18n';

type Props = {
  place: Partial<Place>;
  spots?: PhotoSpot[];
  arrived?: boolean;
  existingTaskTitles?: string[];
  onAddChallenge?: (title: string) => void;
};

const FRAMING_INFO: Record<PhotoFraming, { zh: string; en: string }> = {
  'low-angle': { zh: '低机位仰拍', en: 'Low-angle upward' },
  symmetry: { zh: '中轴对称构图', en: 'Central symmetry' },
  'over-shoulder': { zh: '越肩前景构图', en: 'Over-the-shoulder' },
  silhouette: { zh: '逆光氛围剪影', en: 'Golden-hour silhouette' },
  reflection: { zh: '镜面倒影构图', en: 'Mirror reflection' },
  'candid-walk': { zh: '动态抓拍步态', en: 'Candid stride' },
};

const clientSpotPhotoCache = new Map<string, SpotRefPhoto[][]>();

function buildOptimisticGalleries(place: Partial<Place>, count: number, zh: boolean): SpotRefPhoto[][] {
  const tokens = place.placePhotos?.length
    ? place.placePhotos
    : place.photo
      ? [{ name: place.photo }]
      : [];
  if (!tokens.length || count <= 0) return [];
  const label = zh ? place.nameZh || place.name || '' : place.name || '';
  const items: SpotRefPhoto[] = tokens.map((ph) => ({
    url: `/api/places/photo?name=${encodeURIComponent(ph.name)}&w=960`,
    placeLabel: label,
    author: ph.author || '',
    authorUri: ph.authorUri || '',
    source: 'google-places',
    widthPx: ph.widthPx,
    heightPx: ph.heightPx,
  }));
  return Array.from({ length: count }, (_v, idx) => {
    const off = idx % items.length;
    return [...items.slice(off), ...items.slice(0, off)].slice(0, 5);
  });
}

export default function PhotoGuide({ place, spots: propSpots, arrived = false, existingTaskTitles = [], onAddChallenge }: Props) {
  const { lang, zh, placeName } = useI18n();
  const [fetchedSpots, setFetchedSpots] = useState<PhotoSpot[] | null>(null);
  const [spotGalleries, setSpotGalleries] = useState<SpotRefPhoto[][]>([]);
  const [loadingPhotos, setLoadingPhotos] = useState(false);
  const [brokenUrls, setBrokenUrls] = useState<Set<string>>(() => new Set());
  const [activeIdx, setActiveIdx] = useState(0);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [showGrid, setShowGrid] = useState(true);
  const [zoomed, setZoomed] = useState(false);

  const spots = propSpots && propSpots.length > 0 ? propSpots : fetchedSpots || [];
  const dispPlaceName = placeName(place);
  const placeKey = `${place?.placeId || ''}|${place?.name || ''}|${place?.lat || ''}`;
  const propSpotSig = useMemo(
    () => (propSpots || []).map((s) => s.title).join('|'),
    [propSpots]
  );

  // Reset indices when switching place
  useEffect(() => {
    setActiveIdx(0);
    setPhotoIdx(0);
    setBrokenUrls(new Set());
  }, [placeKey]);

  // Reset sub-photo index when switching spot tab
  useEffect(() => {
    setPhotoIdx(0);
  }, [activeIdx]);

  // Fetch spots + real on-site visitor photos belonging specifically to THIS place
  useEffect(() => {
    if (!place?.name && !place?.placeId) return;
    let cancelled = false;
    const cacheKey = `${placeKey}::${propSpotSig}::${lang}`;

    if (propSpots && propSpots.length > 0) {
      setFetchedSpots(null);
      const cached = clientSpotPhotoCache.get(cacheKey);
      if (cached) {
        setSpotGalleries(cached);
        setLoadingPhotos(false);
        return;
      }
      const optimistic = buildOptimisticGalleries(place, propSpots.length, zh);
      setSpotGalleries(optimistic);
      setLoadingPhotos(optimistic.length === 0);

      getPlaceSpotPhotos(place, propSpots, lang)
        .then((res) => {
          if (cancelled) return;
          if (res.spotPhotos?.length) {
            clientSpotPhotoCache.set(cacheKey, res.spotPhotos);
            setSpotGalleries(res.spotPhotos);
          }
        })
        .catch(() => {})
        .finally(() => {
          if (!cancelled) setLoadingPhotos(false);
        });

      return () => {
        cancelled = true;
      };
    }

    const optimistic = buildOptimisticGalleries(place, 2, zh);
    setSpotGalleries(optimistic);
    setLoadingPhotos(optimistic.length === 0);

    getPhotoSpots(place, lang)
      .then((res) => {
        if (cancelled) return;
        if (res.photoSpots?.length) setFetchedSpots(res.photoSpots);
        if (res.spotPhotos?.length) {
          clientSpotPhotoCache.set(cacheKey, res.spotPhotos);
          setSpotGalleries(res.spotPhotos);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingPhotos(false);
      });

    return () => {
      cancelled = true;
    };
  }, [placeKey, propSpotSig, lang, zh]);

  if (!spots.length) return null;

  const safeIdx = Math.min(activeIdx, spots.length - 1);
  const current = spots[safeIdx];
  const title = (zh ? current.titleZh : current.title) || current.title;
  const spotText = (zh ? current.spotZh : current.spot) || current.spot;
  const angleText = (zh ? current.angleZh : current.angle) || current.angle;
  const poseText = (zh ? current.poseZh : current.pose) || current.pose;
  const framingMeta = FRAMING_INFO[current.framing] || FRAMING_INFO['low-angle'];

  const rawGallery = spotGalleries[safeIdx] || spotGalleries[0] || [];
  const gallery = rawGallery.filter((item) => item?.url && !brokenUrls.has(item.url));
  const safePhotoIdx = gallery.length > 0 ? photoIdx % gallery.length : 0;
  const currentPhoto: SpotRefPhoto | null = gallery[safePhotoIdx] || null;

  const markBroken = (url: string) => {
    setBrokenUrls((prev) => {
      const next = new Set(prev);
      next.add(url);
      return next;
    });
  };

  const stepPhoto = (delta: number) => {
    if (gallery.length <= 1) return;
    setPhotoIdx((prev) => (prev + delta + gallery.length) % gallery.length);
  };

  const challengeTitle = zh ? `打卡机位：${title}` : `Photo spot: ${current.title}`;
  const alreadyAdded = existingTaskTitles.some(
    (t) => t === challengeTitle || t.includes(current.title) || (current.titleZh && t.includes(current.titleZh))
  );

  const rawShotLabel = currentPhoto?.placeLabel || '';
  const shotPlaceLabel = !zh && /[\u4e00-\u9fff]/.test(rawShotLabel) ? dispPlaceName : rawShotLabel || dispPlaceName;

  return (
    <section className="photo-guide" aria-label={zh ? '实地游客实拍与机位姿势参考' : 'On-site visitor photos and pose guide'}>
      <div className="pg-head">
        <div className="pg-head-title">
          <h3>{zh ? '实地游客实拍与机位姿势参考' : 'On-Site Visitor Photos & Pose Guide'}</h3>
          <p className="pg-subline">
            {arrived
              ? zh
                ? `你已抵达${dispPlaceName}附近，可对照下方此地真实游客实拍取景与姿势打卡`
                : `You are on site at ${dispPlaceName} — match the real visitor framing and pose below.`
              : zh
                ? `精选其他游客在「${dispPlaceName}」现场拍摄的真实样片，对照实地环境、焦段与站姿轻松出片`
                : `Real photographs taken at ${dispPlaceName} by visitors — reference the scene, lens, and pose on arrival.`}
          </p>
        </div>
      </div>

      {spots.length > 1 && (
        <div className="seg-control pg-seg" role="tablist">
          {spots.map((s, idx) => {
            const label = (zh ? s.titleZh : s.title) || s.title;
            return (
              <button
                key={idx}
                type="button"
                role="tab"
                aria-selected={idx === safeIdx}
                className={idx === safeIdx ? 'on' : ''}
                onClick={() => setActiveIdx(idx)}
              >
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="pg-showcase">
        {/* Authentic On-Site Visitor Photograph Viewfinder */}
        <div className="pg-photo-frame">
          {currentPhoto ? (
            <img
              key={currentPhoto.url}
              src={currentPhoto.url}
              alt={`${shotPlaceLabel} — ${title}`}
              className="pg-ref-img"
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() => markBroken(currentPhoto.url)}
            />
          ) : loadingPhotos ? (
            <div className="pg-photo-placeholder">
              <Loader2 size={20} className="spin" />
              <span>{zh ? `正在检索「${dispPlaceName}」现场游客实拍…` : `Loading real visitor photos of ${dispPlaceName}…`}</span>
            </div>
          ) : (
            <div className="pg-photo-placeholder">
              <Camera size={20} />
              <span>
                {zh
                  ? `该坐标暂无公开游客实拍图，可参考下方机位构图率先拍下第一张现场样片`
                  : `No public visitor photos found for this exact coordinate yet — follow the framing guide below.`}
              </span>
            </div>
          )}

          {showGrid && currentPhoto && (
            <svg className="pg-reticle" viewBox="0 0 100 125" preserveAspectRatio="none" aria-hidden="true">
              <path d="M33.33 0 V125 M66.67 0 V125 M0 41.67 H100 M0 83.33 H100" stroke="rgba(255,255,255,0.32)" strokeWidth="0.4" />
              <path
                d="M5 13 V5 H13 M87 5 H95 V13 M95 112 V120 H87 M13 120 H5 V112"
                fill="none"
                stroke="rgba(255,255,255,0.82)"
                strokeWidth="0.9"
                strokeLinecap="round"
              />
            </svg>
          )}

          {currentPhoto && (
            <div className="pg-onsite-badge">
              <MapPin size={11} />
              <span>{zh ? `此地实拍 · ${shotPlaceLabel}` : `Shot at ${shotPlaceLabel}`}</span>
            </div>
          )}

          {currentPhoto && (
            <div className="pg-frame-tools">
              <button
                type="button"
                className={`pg-vf-btn ${showGrid ? 'on' : ''}`}
                onClick={() => setShowGrid((g) => !g)}
                title={zh ? '切换九宫格构图线' : 'Toggle composition grid'}
                aria-label={zh ? '切换九宫格构图线' : 'Toggle composition grid'}
              >
                <Grid3x3 size={13} />
              </button>
              <button
                type="button"
                className="pg-vf-btn"
                onClick={() => setZoomed(true)}
                title={zh ? '放大查看此地游客实拍原图' : 'Expand on-site visitor photo'}
                aria-label={zh ? '放大查看此地游客实拍原图' : 'Expand on-site visitor photo'}
              >
                <Maximize2 size={13} />
              </button>
            </div>
          )}

          {gallery.length > 1 && (
            <>
              <button
                type="button"
                className="pg-nav-btn prev"
                onClick={() => stepPhoto(-1)}
                aria-label={zh ? '上一张此地实拍' : 'Previous visitor photo'}
                title={zh ? '上一张此地实拍' : 'Previous visitor photo'}
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                className="pg-nav-btn next"
                onClick={() => stepPhoto(1)}
                aria-label={zh ? '下一张此地实拍' : 'Next visitor photo'}
                title={zh ? '下一张此地实拍' : 'Next visitor photo'}
              >
                <ChevronRight size={15} />
              </button>
            </>
          )}

          {currentPhoto && (
            <div className="pg-photo-caption">
              <Camera size={12} />
              <span className="pg-caption-text">
                {currentPhoto.author ? (
                  currentPhoto.authorUri ? (
                    <a href={currentPhoto.authorUri} target="_blank" rel="noreferrer noopener" className="pg-credit-link">
                      {zh ? `游客实拍：${currentPhoto.author}` : `Photo by ${currentPhoto.author}`} <ExternalLink size={10} />
                    </a>
                  ) : (
                    <span>{zh ? `游客实拍：${currentPhoto.author}` : `Photo by ${currentPhoto.author}`}</span>
                  )
                ) : (
                  <span>{zh ? `${shotPlaceLabel} 现场实景参考` : `On-site photo at ${shotPlaceLabel}`}</span>
                )}
              </span>
              {gallery.length > 1 && (
                <button
                  type="button"
                  className="pg-count-pill"
                  onClick={() => stepPhoto(1)}
                  title={zh ? '点击切换此地其他游客实拍样片' : 'Click to see more visitor photos of this place'}
                >
                  {safePhotoIdx + 1} / {gallery.length}
                </button>
              )}
            </div>
          )}
        </div>

        {/* Camera Specs & Step-by-Step Field Direction */}
        <div className="pg-directions">
          <div className="pg-spec-block">
            <h4 className="pg-title">{title}</h4>
            <p className="pg-spec-line">
              {current.lens} · {zh ? framingMeta.zh : framingMeta.en} · {current.bestLight}
            </p>
          </div>

          <div className="pg-rows">
            <div className="pg-row">
              <span className="pg-row-label">
                <MapPin size={13} /> {zh ? '机位站位' : 'Vantage'}
              </span>
              <p>{spotText}</p>
            </div>
            <div className="pg-row">
              <span className="pg-row-label">
                <Aperture size={13} /> {zh ? '镜头角度' : 'Camera angle'}
              </span>
              <p>{angleText}</p>
            </div>
            <div className="pg-row pose">
              <span className="pg-row-label">
                <UserCheck size={13} /> {zh ? '推荐拍照姿势' : 'Recommended pose'}
              </span>
              <p>{poseText}</p>
            </div>
          </div>

          {onAddChallenge && (
            <div className="pg-foot">
              <button
                type="button"
                className={`btn btn-sm ${alreadyAdded ? 'btn-ghost' : 'btn-gold'}`}
                disabled={alreadyAdded}
                onClick={() => onAddChallenge(challengeTitle)}
              >
                {alreadyAdded ? (
                  <>
                    <Check size={13} /> {zh ? '已加入支线打卡清单' : 'Added to challenges'}
                  </>
                ) : (
                  <>
                    <Plus size={13} /> {zh ? `加入打卡挑战 (+${PERSONAL_XP} XP)` : `Add shot challenge (+${PERSONAL_XP} XP)`}
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {zoomed && currentPhoto && (
        <div className="pg-lightbox" role="dialog" aria-modal="true" onClick={() => setZoomed(false)}>
          <div className="pg-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="pg-lightbox-close"
              onClick={() => setZoomed(false)}
              aria-label={zh ? '关闭预览' : 'Close preview'}
            >
              <X size={16} />
            </button>
            <div className="pg-lightbox-stage">
              <img src={currentPhoto.url} alt={`${shotPlaceLabel} — ${title}`} referrerPolicy="no-referrer" />
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    className="pg-nav-btn prev"
                    onClick={() => stepPhoto(-1)}
                    aria-label={zh ? '上一张此地实拍' : 'Previous visitor photo'}
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    className="pg-nav-btn next"
                    onClick={() => stepPhoto(1)}
                    aria-label={zh ? '下一张此地实拍' : 'Next visitor photo'}
                  >
                    <ChevronRight size={16} />
                  </button>
                </>
              )}
            </div>
            <div className="pg-lightbox-meta">
              <h4>
                {title}{' '}
                {gallery.length > 1 ? `(${safePhotoIdx + 1}/${gallery.length})` : ''}
              </h4>
              <p>
                {zh ? `实拍地点：${shotPlaceLabel} · 姿势建议：${poseText}` : `Shot at ${shotPlaceLabel} · Pose: ${poseText}`}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
