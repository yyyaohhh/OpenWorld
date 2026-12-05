import { useEffect, useId, useState } from 'react';
import { skinFor } from '../lib/stamp';
import { qArtMarkup, resolvePlaceIconKind } from '../lib/mapIcons';

type Props = {
  placeId: string;
  category?: string;
  name: string;
  nameZh?: string;
  city?: string;
  countryCode?: string;
  iata?: string;
  unescoRef?: string;
  photo?: string | null;
  lat?: number;
  lng?: number;
  size?: number;
  date?: number;
  flat?: boolean;
};

/** Shared probe cache so each placeId resolves its stamp landmark photo at most once per session. */
const imageProbeCache = new Map<string, string | null>();
const imagePending = new Map<string, Promise<string | null>>();

function buildStampImageUrl(p: {
  placeId: string;
  photo?: string | null;
  name: string;
  nameZh?: string;
  city?: string;
  lat?: number;
  lng?: number;
}): string {
  // If user uploaded a data URL photo on their own record, we can use it directly!
  if (p.photo && p.photo.startsWith('data:image/')) return p.photo;
  const params = new URLSearchParams();
  if (p.placeId) params.set('placeId', p.placeId);
  if (p.photo) params.set('photo', p.photo);
  if (p.name) params.set('name', p.name);
  if (p.nameZh) params.set('nameZh', p.nameZh);
  if (p.city) params.set('city', p.city);
  if (p.lat != null && Number.isFinite(p.lat)) params.set('lat', String(p.lat));
  if (p.lng != null && Number.isFinite(p.lng)) params.set('lng', String(p.lng));
  return `/api/places/stamp-image?${params.toString()}`;
}

function probeStampImage(key: string, url: string): Promise<string | null> {
  if (imageProbeCache.has(key)) return Promise.resolve(imageProbeCache.get(key) ?? null);
  const existing = imagePending.get(key);
  if (existing) return existing;

  const job = new Promise<string | null>((resolve) => {
    const img = new Image();
    img.onload = () => {
      imageProbeCache.set(key, url);
      imagePending.delete(key);
      resolve(url);
    };
    img.onerror = () => {
      imageProbeCache.set(key, null);
      imagePending.delete(key);
      resolve(null);
    };
    img.src = url;
  });
  imagePending.set(key, job);
  return job;
}

/** Build a classic perforated philatelic postage-stamp path inside an 80x80 viewBox. */
function postagePath(): string {
  // Outer box from 7..73 with semicircular perforation bites along each edge
  const pts: string[] = ['M 9 9'];
  const bites = [18, 29, 40, 51, 62];
  // Top edge (left -> right)
  for (const cx of bites) pts.push(`L ${cx - 2.6} 9 A 2.6 2.6 0 0 0 ${cx + 2.6} 9`);
  pts.push('L 71 9');
  // Right edge (top -> bottom)
  for (const cy of bites) pts.push(`L 71 ${cy - 2.6} A 2.6 2.6 0 0 0 71 ${cy + 2.6}`);
  pts.push('L 71 71');
  // Bottom edge (right -> left)
  for (const cx of [...bites].reverse()) pts.push(`L ${cx + 2.6} 71 A 2.6 2.6 0 0 0 ${cx - 2.6} 71`);
  pts.push('L 9 71');
  // Left edge (bottom -> top)
  for (const cy of [...bites].reverse()) pts.push(`L 9 ${cy + 2.6} A 2.6 2.6 0 0 0 9 ${cy - 2.6}`);
  pts.push('Z');
  return pts.join(' ');
}

const POSTAGE_D = postagePath();

/**
 * Collectible Landmark Stamp:
 * - Resolves real landmark imagery (Wikipedia / Places / player photo) and renders it through an
 *   authentic SVG duotone philatelic-engraving ink filter.
 * - Combines perforated postage frames, octagonal civil-aviation visas, and guilloché medallions
 *   with bespoke Q-version architectural crests and wavy postmark cancellations.
 */
export default function Stamp({
  placeId,
  category = 'landmark',
  name,
  nameZh,
  city,
  countryCode,
  iata,
  unescoRef,
  photo,
  lat,
  lng,
  size = 104,
  date,
  flat = false,
}: Props) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const isAirport = category === 'airport' || Boolean(iata) || placeId.startsWith('seed:airport-');
  const isUnesco = Boolean(unescoRef) || placeId.startsWith('seed:unesco-');
  const s = skinFor(placeId, category, { airport: isAirport, unesco: isUnesco });
  const iconKind = resolvePlaceIconKind({ placeId, name, nameZh, category, iata, unescoRef });

  const cacheKey = `${placeId}|${photo || ''}|${name}`;
  const [imgSrc, setImgSrc] = useState<string | null>(() => imageProbeCache.get(cacheKey) ?? null);

  useEffect(() => {
    let alive = true;
    const url = buildStampImageUrl({ placeId, photo, name, nameZh, city, lat, lng });
    void probeStampImage(cacheKey, url).then((res) => {
      if (alive) setImgSrc(res);
    });
    return () => {
      alive = false;
    };
  }, [cacheKey, placeId, photo, name, nameZh, city, lat, lng]);

  const cleanName = name.trim();
  const shortTitle = /[\u4e00-\u9fff]/.test(cleanName)
    ? cleanName.replace(/（.*?）|\(.*?\)/g, '').slice(0, 6)
    : cleanName.replace(/\(.*?\)/g, '').trim().slice(0, 13).toUpperCase();

  const year = date ? String(new Date(date).getFullYear()) : '';
  const topTag = isAirport
    ? `${iata ? `${iata} · ` : ''}CIVIL AIR`
    : isUnesco
      ? `UNESCO${unescoRef && unescoRef !== 'WHC' ? ` #${unescoRef}` : ''}`
      : [countryCode?.toUpperCase(), city?.slice(0, 10).toUpperCase()].filter(Boolean).join(' · ') || 'TERRA';

  const bottomSub = isAirport
    ? [countryCode?.toUpperCase(), year || 'HUB'].filter(Boolean).join(' · ')
    : [countryCode?.toUpperCase(), year].filter(Boolean).join(' · ');

  const filterId = `etch-${uid}`;
  const clipId = `clip-${uid}`;

  const renderArtwork = (cx: number, cy: number, boxW: number, boxH: number) => {
    if (imgSrc) {
      return (
        <g clipPath={`url(#${clipId})`}>
          <rect x={cx - boxW / 2} y={cy - boxH / 2} width={boxW} height={boxH} fill={s.paper} />
          <image
            href={imgSrc}
            x={cx - boxW / 2}
            y={cy - boxH / 2}
            width={boxW}
            height={boxH}
            preserveAspectRatio="xMidYMid slice"
            filter={`url(#${filterId})`}
          />
          {/* Subtle vintage engraving scanlines over the duotone photo */}
          <rect
            x={cx - boxW / 2}
            y={cy - boxH / 2}
            width={boxW}
            height={boxH}
            fill="none"
            stroke={s.ink}
            strokeWidth="0.6"
            opacity="0.35"
          />
        </g>
      );
    }

    // Crisp Q-version architectural illustration fallback on engraved parchment
    const scale = Math.min(boxW, boxH) / 40;
    return (
      <g clipPath={`url(#${clipId})`}>
        <rect x={cx - boxW / 2} y={cy - boxH / 2} width={boxW} height={boxH} fill={s.paper} />
        <g
          transform={`translate(${cx - 24 * scale}, ${cy - 24 * scale}) scale(${scale})`}
          dangerouslySetInnerHTML={{ __html: qArtMarkup(iconKind) }}
        />
      </g>
    );
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      style={{
        transform: flat ? undefined : `rotate(${s.rotation}deg)`,
        display: 'block',
        filter: 'drop-shadow(0 3px 7px rgba(0,0,0,0.26))',
      }}
      aria-label={`Stamp for ${name}`}
    >
      <defs>
        {/* Authentic duotone philatelic engraving filter */}
        <filter id={filterId} colorInterpolationFilters="sRGB">
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="linear" slope="1.38" intercept="-0.16" />
            <feFuncG type="linear" slope="1.38" intercept="-0.16" />
            <feFuncB type="linear" slope="1.38" intercept="-0.16" />
          </feComponentTransfer>
          <feComponentTransfer>
            <feFuncR type="table" tableValues={s.rTable} />
            <feFuncG type="table" tableValues={s.gTable} />
            <feFuncB type="table" tableValues={s.bTable} />
          </feComponentTransfer>
        </filter>

        <clipPath id={clipId}>
          {s.shape === 'postage' ? (
            <rect x="15.5" y="20" width="49" height="36" rx="3" />
          ) : s.shape === 'octagon' ? (
            <polygon points="40,14 58,21.5 64,38 58,54.5 40,61 22,54.5 16,38 22,21.5" />
          ) : (
            <circle cx="40" cy="37" r="20.5" />
          )}
        </clipPath>
      </defs>

      {s.shape === 'postage' ? (
        /* ---------- Perforated Collector Postage Stamp ---------- */
        <>
          <path d={POSTAGE_D} fill={s.paper} stroke={s.ink} strokeWidth="1.2" />
          <rect x="12.5" y="12.5" width="55" height="55" rx="2" fill="none" stroke={s.ink} strokeWidth="1.15" />
          <rect x="14.2" y="14.2" width="51.6" height="51.6" rx="1.5" fill="none" stroke={s.ink} strokeWidth="0.45" strokeDasharray="1.8 1.4" opacity="0.7" />

          {/* Header micro-banner */}
          <text
            x="40"
            y="18.2"
            textAnchor="middle"
            fill={s.deep}
            fontSize="4.6"
            fontWeight="800"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            letterSpacing="0.75"
          >
            {topTag.slice(0, 18)}
          </text>

          {/* Duotone engraved landmark photograph / Q-illustration */}
          {renderArtwork(40, 38, 49, 36)}
          <rect x="15.5" y="20" width="49" height="36" rx="3" fill="none" stroke={s.ink} strokeWidth="1" />

          {/* Corner Q-badge mini crest when real photo is active */}
          {imgSrc && (
            <g transform="translate(50.5, 42.5) scale(0.31)">
              <circle cx="24" cy="24" r="21" fill={s.paper} stroke={s.deep} strokeWidth="3" />
              <g dangerouslySetInnerHTML={{ __html: qArtMarkup(iconKind) }} />
            </g>
          )}

          {/* Landmark Name & Country/Year */}
          <text
            x="40"
            y="62.2"
            textAnchor="middle"
            fill={s.deep}
            fontSize={/[\u4e00-\u9fff]/.test(shortTitle) ? '6.6' : '5.5'}
            fontWeight="800"
            fontFamily="'Plus Jakarta Sans', 'Noto Serif SC', 'PingFang SC', system-ui, sans-serif"
            letterSpacing={/[\u4e00-\u9fff]/.test(shortTitle) ? '0.5' : '0.6'}
          >
            {shortTitle}
          </text>
          {bottomSub && (
            <text
              x="40"
              y="66.6"
              textAnchor="middle"
              fill={s.ink}
              fontSize="4.2"
              fontWeight="700"
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
              letterSpacing="0.6"
            >
              {bottomSub}
            </text>
          )}

          {/* Wavy philatelic postmark cancellation lines */}
          <g stroke={s.deep} strokeWidth="0.75" fill="none" opacity="0.52">
            <path d="M54 14 Q58 12.5 62 14 T70 14" />
            <path d="M54 16.8 Q58 15.3 62 16.8 T70 16.8" />
          </g>
        </>
      ) : s.shape === 'octagon' ? (
        /* ---------- Octagonal Major Civil Aviation Visa ---------- */
        <>
          <polygon
            points="40,4.5 65,14.8 75.5,40 65,65.2 40,75.5 15,65.2 4.5,40 15,14.8"
            fill={s.paper}
            stroke={s.ink}
            strokeWidth="2"
          />
          <polygon
            points="40,8.2 62.4,17.5 71.8,40 62.4,62.5 40,71.8 17.6,62.5 8.2,40 17.6,17.5"
            fill="none"
            stroke={s.ink}
            strokeWidth="0.7"
            strokeDasharray="2.5 1.8"
          />

          {renderArtwork(40, 37.5, 48, 47)}
          <polygon
            points="40,14 58,21.5 64,38 58,54.5 40,61 22,54.5 16,38 22,21.5"
            fill="none"
            stroke={s.ink}
            strokeWidth="1.2"
          />

          {/* Top aviation tag */}
          <rect x="23" y="9.5" width="34" height="7" rx="3.5" fill={s.deep} />
          <text
            x="40"
            y="14.5"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="4.6"
            fontWeight="800"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            letterSpacing="0.8"
          >
            ✈ CIVIL HUB
          </text>

          {/* Bold IATA badge */}
          <rect x="22" y="55.5" width="36" height="11" rx="3" fill={s.paper} stroke={s.deep} strokeWidth="1.1" />
          <text
            x="40"
            y="63.3"
            textAnchor="middle"
            fill={s.deep}
            fontSize="8.4"
            fontWeight="900"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            letterSpacing="1.6"
          >
            {(iata || shortTitle.slice(0, 3)).toUpperCase()}
          </text>
          {bottomSub && (
            <text
              x="40"
              y="70.8"
              textAnchor="middle"
              fill={s.deep}
              fontSize="4.2"
              fontWeight="700"
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
              letterSpacing="0.6"
            >
              {bottomSub}
            </text>
          )}
        </>
      ) : (
        /* ---------- Ornate Guilloché Medallion Seal ---------- */
        <>
          <circle cx="40" cy="40" r="35" fill={s.paper} stroke={s.ink} strokeWidth="2" />
          <circle cx="40" cy="40" r="32" fill="none" stroke={s.ink} strokeWidth="0.75" strokeDasharray="2.2 1.6" />

          {renderArtwork(40, 37, 42, 42)}
          <circle cx="40" cy="37" r="20.5" fill="none" stroke={s.ink} strokeWidth="1.35" />

          {imgSrc && (
            <g transform="translate(49.5, 44.5) scale(0.29)">
              <circle cx="24" cy="24" r="21" fill={s.paper} stroke={s.deep} strokeWidth="3" />
              <g dangerouslySetInnerHTML={{ __html: qArtMarkup(iconKind) }} />
            </g>
          )}

          {/* Ribbon plate across lower medallion */}
          <rect x="15" y="54.5" width="50" height="11" rx="5.5" fill={s.paper} stroke={s.deep} strokeWidth="1.15" />
          <text
            x="40"
            y="61.9"
            textAnchor="middle"
            fill={s.deep}
            fontSize={/[\u4e00-\u9fff]/.test(shortTitle) ? '6.4' : '5.3'}
            fontWeight="800"
            fontFamily="'Plus Jakarta Sans', 'Noto Serif SC', 'PingFang SC', system-ui, sans-serif"
            letterSpacing="0.45"
          >
            {shortTitle}
          </text>

          <text
            x="40"
            y="13.2"
            textAnchor="middle"
            fill={s.deep}
            fontSize="4.5"
            fontWeight="800"
            fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
            letterSpacing="0.7"
          >
            {topTag.slice(0, 16)}
          </text>
          {bottomSub && (
            <text
              x="40"
              y="70.8"
              textAnchor="middle"
              fill={s.ink}
              fontSize="4.2"
              fontWeight="700"
              fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
              letterSpacing="0.6"
            >
              {bottomSub}
            </text>
          )}
        </>
      )}
    </svg>
  );
}
