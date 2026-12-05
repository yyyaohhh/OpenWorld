import { skinFor } from '../lib/stamp';

type Props = { placeId: string; category?: string; name: string; size?: number; date?: number };

/** Every unlocked place gets one of these, and it always looks the same for that place. */
export default function Stamp({ placeId, category = 'landmark', name, size = 104, date }: Props) {
  const s = skinFor(placeId, category);
  const r = size / 2;
  const teeth = Array.from({ length: s.teeth * 4 }, (_, i) => {
    const a = (i / (s.teeth * 4)) * Math.PI * 2;
    return { cx: r + Math.cos(a) * (r - 3), cy: r + Math.sin(a) * (r - 3) };
  });
  const initials = name.replace(/[^A-Za-z ]/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '??';
  const year = date ? new Date(date).getFullYear() : '';

  const motif = [
    <path key="0" d="M14 40 L26 18 L34 30 L42 12 L54 40 Z" />,
    <g key="1"><circle cx="34" cy="26" r="11" /><path d="M34 37 v14 M24 44 h20" /></g>,
    <g key="2"><path d="M18 44 q16 -30 32 0" /><circle cx="34" cy="22" r="4" /></g>,
    <g key="3"><rect x="20" y="22" width="28" height="22" rx="2" /><path d="M34 22 v-10 M26 14 h16" /></g>,
    <g key="4"><path d="M34 12 v40 M18 32 h32" /><circle cx="34" cy="32" r="13" /></g>,
    <g key="5"><path d="M16 46 L34 14 L52 46 Z" /><path d="M24 36 h20" /></g>,
  ][s.motif];

  return (
    <svg width={size} height={size} viewBox="0 0 68 68" style={{ transform: `rotate(${s.rotation}deg)`, display: 'block' }} aria-label={`Stamp for ${name}`}>
      <defs>
        <clipPath id={`c${placeId.replace(/\W/g, '')}`}>
          <circle cx="34" cy="34" r="31" />
        </clipPath>
      </defs>
      <g transform={`scale(${68 / size})`} style={{ transformOrigin: '0 0' }} />
      <circle cx="34" cy="34" r="32" fill={s.wash} />
      {teeth.map((t, i) => (
        <circle key={i} cx={(t.cx / size) * 68} cy={(t.cy / size) * 68} r="1.3" fill="var(--ink-900)" />
      ))}
      <circle cx="34" cy="34" r="29" fill="none" stroke={s.ink} strokeWidth="1.1" opacity="0.85" />
      <circle cx="34" cy="34" r="26.5" fill="none" stroke={s.ink} strokeWidth="0.5" opacity="0.5" />
      <g stroke={s.accent} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.92" transform="translate(0,2)">
        {motif}
      </g>
      <text x="34" y="54.5" textAnchor="middle" fill={s.accent} fontSize="8.5" fontWeight="700" fontFamily="'Plus Jakarta Sans', system-ui, sans-serif" letterSpacing="1.4" opacity="0.95">
        {initials}
      </text>
      {year && (
        <text x="34" y="62" textAnchor="middle" fill={s.ink} fontSize="5.5" fontWeight="600" fontFamily="'Plus Jakarta Sans', system-ui, sans-serif" letterSpacing="0.8" opacity="0.8">
          {year}
        </text>
      )}
    </svg>
  );
}
