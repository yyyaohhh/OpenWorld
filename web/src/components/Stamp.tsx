import { skinFor } from '../lib/stamp';

type Props = {
  placeId: string;
  category?: string;
  name: string;
  countryCode?: string;
  iata?: string;
  unescoRef?: string;
  size?: number;
  date?: number;
  flat?: boolean;
};

/**
 * Every unlocked place gets a deterministic stamp:
 * - Airports get an octagonal immigration flight seal with swept aircraft wings & bold 3-letter IATA code.
 * - UNESCO sites get a double-ring classical temple pediment & World Heritage ribbon.
 * - Landmarks get serrated expedition postage seals.
 */
export default function Stamp({
  placeId,
  category = 'landmark',
  name,
  countryCode,
  iata,
  unescoRef,
  size = 104,
  date,
  flat = false,
}: Props) {
  const isAirport = category === 'airport' || Boolean(iata) || placeId.startsWith('seed:airport-');
  const isUnesco = Boolean(unescoRef) || placeId.startsWith('seed:unesco-');
  const s = skinFor(placeId, category, { airport: isAirport, unesco: isUnesco });
  const r = size / 2;
  const teeth = Array.from({ length: s.teeth * 4 }, (_, i) => {
    const a = (i / (s.teeth * 4)) * Math.PI * 2;
    return { cx: r + Math.cos(a) * (r - 3), cy: r + Math.sin(a) * (r - 3) };
  });

  const asciiInitials = name
    .replace(/[^A-Za-z ]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
  const cjkChars = (name.match(/[\u4e00-\u9fff]/g) || []).slice(0, 2).join('');
  const code = (isAirport && iata ? iata.toUpperCase() : '') || asciiInitials || cjkChars || '✦';

  const year = date ? String(new Date(date).getFullYear()) : '';
  const subline = isAirport
    ? ['AIR', countryCode?.toUpperCase(), year].filter(Boolean).join('·')
    : isUnesco
      ? ['UNESCO', countryCode?.toUpperCase()].filter(Boolean).join('·')
      : [countryCode?.toUpperCase(), year].filter(Boolean).join('·');

  const motif = isAirport ? (
    /* Swept-wing jetliner + compass runway line */
    <g key="air">
      <path d="M34 12 L36.4 23 L49 28.5 L49 31.2 L36.4 28.2 L36 36.2 L40.5 39.2 L40.5 41.2 L34 39.5 L27.5 41.2 L27.5 39.2 L32 36.2 L31.6 28.2 L19 31.2 L19 28.5 L31.6 23 Z" />
      <path d="M21 17.5 a17 17 0 0 1 26 0" strokeDasharray="2 2" strokeWidth="1" opacity="0.7" />
    </g>
  ) : isUnesco ? (
    /* Classical UNESCO World Heritage temple pediment + 4 pillars */
    <g key="unesco">
      <path d="M18 22 L34 13.5 L50 22 Z" />
      <path d="M20 22 h28 M19 39 h30 M17 42 h34" />
      <path d="M22.5 22 v17 M30.2 22 v17 M37.8 22 v17 M45.5 22 v17" />
    </g>
  ) : (
    [
      <path key="0" d="M14 40 L26 18 L34 30 L42 12 L54 40 Z" />,
      <g key="1"><circle cx="34" cy="26" r="11" /><path d="M34 37 v14 M24 44 h20" /></g>,
      <g key="2"><path d="M18 44 q16 -30 32 0" /><circle cx="34" cy="22" r="4" /></g>,
      <g key="3"><rect x="20" y="22" width="28" height="22" rx="2" /><path d="M34 22 v-10 M26 14 h16" /></g>,
      <g key="4"><path d="M34 12 v40 M18 32 h32" /><circle cx="34" cy="32" r="13" /></g>,
      <g key="5"><path d="M16 46 L34 14 L52 46 Z" /><path d="M24 36 h20" /></g>,
    ][s.motif]
  );

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 68 68"
      style={{ transform: flat ? undefined : `rotate(${s.rotation}deg)`, display: 'block' }}
      aria-label={`Stamp for ${name}`}
    >
      <circle cx="34" cy="34" r="32" fill={s.wash} />
      {teeth.map((t, i) => (
        <circle key={i} cx={(t.cx / size) * 68} cy={(t.cy / size) * 68} r="1.3" fill="var(--ink-900)" />
      ))}
      {isAirport ? (
        <polygon
          points="34,4.5 54.8,13.2 63.5,34 54.8,54.8 34,63.5 13.2,54.8 4.5,34 13.2,13.2"
          fill="none"
          stroke={s.ink}
          strokeWidth="1.35"
          opacity="0.9"
        />
      ) : (
        <circle cx="34" cy="34" r="29" fill="none" stroke={s.ink} strokeWidth={isUnesco ? '1.45' : '1.1'} opacity="0.88" />
      )}
      <circle
        cx="34"
        cy="34"
        r="26.2"
        fill="none"
        stroke={s.ink}
        strokeWidth="0.6"
        strokeDasharray={isUnesco ? '2.2 1.6' : undefined}
        opacity="0.62"
      />
      <g
        stroke={s.accent}
        strokeWidth="1.45"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.95"
        transform={isAirport || isUnesco ? 'translate(0,1)' : 'translate(0,2)'}
      >
        {motif}
      </g>
      <text
        x="34"
        y="53.8"
        textAnchor="middle"
        fill={s.accent}
        fontSize={isAirport && code.length === 3 ? '9.4' : /[\u4e00-\u9fff]/.test(code) ? '7.8' : '8.2'}
        fontWeight="800"
        fontFamily="'Plus Jakarta Sans', 'Noto Serif SC', 'PingFang SC', system-ui, sans-serif"
        letterSpacing={isAirport ? '1.6' : /[\u4e00-\u9fff]/.test(code) ? '0.8' : '1.3'}
        opacity="0.98"
      >
        {code}
      </text>
      {subline && (
        <text
          x="34"
          y="61.2"
          textAnchor="middle"
          fill={s.ink}
          fontSize="4.8"
          fontWeight="700"
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          letterSpacing="0.65"
          opacity="0.88"
        >
          {subline}
        </text>
      )}
    </svg>
  );
}
