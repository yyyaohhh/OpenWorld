import { useState } from 'react';

const COUNTRY_NAME_TO_ISO: Array<[RegExp, string]> = [
  [/^(singapore|新加坡)$/i, 'SG'],
  [/^(japan|日本)$/i, 'JP'],
  [/^(china|people's republic of china|prc|中国|中华人民共和国)$/i, 'CN'],
  [/^(hong kong|中国香港|香港)$/i, 'HK'],
  [/^(macau|macao|中国澳门|澳门)$/i, 'MO'],
  [/^(taiwan|中国台湾|台湾)$/i, 'TW'],
  [/^(south korea|republic of korea|korea|韩国|大韩民国)$/i, 'KR'],
  [/^(united kingdom|uk|great britain|england|scotland|wales|英国)$/i, 'GB'],
  [/^(france|法国)$/i, 'FR'],
  [/^(italy|意大利)$/i, 'IT'],
  [/^(germany|德国)$/i, 'DE'],
  [/^(spain|西班牙)$/i, 'ES'],
  [/^(greece|希腊)$/i, 'GR'],
  [/^(switzerland|瑞士)$/i, 'CH'],
  [/^(netherlands|holland|荷兰)$/i, 'NL'],
  [/^(portugal|葡萄牙)$/i, 'PT'],
  [/^(austria|奥地利)$/i, 'AT'],
  [/^(belgium|比利时)$/i, 'BE'],
  [/^(ireland|爱尔兰)$/i, 'IE'],
  [/^(sweden|瑞典)$/i, 'SE'],
  [/^(norway|挪威)$/i, 'NO'],
  [/^(denmark|丹麦)$/i, 'DK'],
  [/^(finland|芬兰)$/i, 'FI'],
  [/^(iceland|冰岛)$/i, 'IS'],
  [/^(poland|波兰)$/i, 'PL'],
  [/^(czechia|czech republic|捷克)$/i, 'CZ'],
  [/^(turkey|türkiye|土耳其)$/i, 'TR'],
  [/^(united states|united states of america|usa|u\.s\.|美国)$/i, 'US'],
  [/^(canada|加拿大)$/i, 'CA'],
  [/^(mexico|墨西哥)$/i, 'MX'],
  [/^(peru|秘鲁)$/i, 'PE'],
  [/^(brazil|巴西)$/i, 'BR'],
  [/^(argentina|阿根廷)$/i, 'AR'],
  [/^(chile|智利)$/i, 'CL'],
  [/^(australia|澳大利亚|澳洲)$/i, 'AU'],
  [/^(new zealand|新西兰)$/i, 'NZ'],
  [/^(egypt|埃及)$/i, 'EG'],
  [/^(morocco|摩洛哥)$/i, 'MA'],
  [/^(south africa|南非)$/i, 'ZA'],
  [/^(united arab emirates|uae|dubai|阿联酋|阿拉伯联合酋长国)$/i, 'AE'],
  [/^(qatar|卡塔尔)$/i, 'QA'],
  [/^(saudi arabia|沙特阿拉伯|沙特)$/i, 'SA'],
  [/^(india|印度)$/i, 'IN'],
  [/^(cambodia|柬埔寨)$/i, 'KH'],
  [/^(thailand|泰国)$/i, 'TH'],
  [/^(malaysia|马来西亚)$/i, 'MY'],
  [/^(indonesia|印度尼西亚|印尼)$/i, 'ID'],
  [/^(vietnam|越南)$/i, 'VN'],
  [/^(philippines|菲律宾)$/i, 'PH'],
  [/^(nepal|尼泊尔)$/i, 'NP'],
  [/^(sri lanka|斯里兰卡)$/i, 'LK'],
];

export function resolveCountryCode(code?: string, country?: string): string {
  const clean = (code || '').trim().toUpperCase();
  if (/^[A-Z]{2}$/.test(clean)) return clean;
  const name = (country || '').trim();
  if (!name) return '';
  for (const [re, iso] of COUNTRY_NAME_TO_ISO) {
    if (re.test(name)) return iso;
  }
  return '';
}

/**
 * Crisp inline vector flags for the most-visited countries so Windows Chrome/Edge
 * (which lacks Unicode flag emojis and renders "JP" / "SG" letters) always displays
 * razor-sharp real flags offline and online, with flagcdn SVG fallback for all 250 ISO codes.
 */
function renderInlineFlag(cc: string): React.ReactNode | null {
  switch (cc) {
    case 'JP':
      return (
        <>
          <rect width="28" height="20" fill="#ffffff" />
          <circle cx="14" cy="10" r="5.6" fill="#bc002d" />
        </>
      );
    case 'SG':
      return (
        <>
          <rect width="28" height="10" fill="#ef3340" />
          <rect y="10" width="28" height="10" fill="#ffffff" />
          <circle cx="7.4" cy="5" r="3.4" fill="#ffffff" />
          <circle cx="8.6" cy="5" r="3.1" fill="#ef3340" />
          <circle cx="9.6" cy="3.2" r="0.65" fill="#ffffff" />
          <circle cx="11.2" cy="4.4" r="0.65" fill="#ffffff" />
          <circle cx="10.6" cy="6.3" r="0.65" fill="#ffffff" />
          <circle cx="8.6" cy="6.3" r="0.65" fill="#ffffff" />
          <circle cx="8.0" cy="4.4" r="0.65" fill="#ffffff" />
        </>
      );
    case 'CN':
      return (
        <>
          <rect width="28" height="20" fill="#de2910" />
          <polygon points="5.5,2.6 6.3,5.1 8.9,5.1 6.8,6.6 7.6,9.1 5.5,7.5 3.4,9.1 4.2,6.6 2.1,5.1 4.7,5.1" fill="#ffde00" />
          <circle cx="10.5" cy="2.6" r="0.8" fill="#ffde00" />
          <circle cx="12.1" cy="4.5" r="0.8" fill="#ffde00" />
          <circle cx="12.0" cy="7.1" r="0.8" fill="#ffde00" />
          <circle cx="10.3" cy="8.9" r="0.8" fill="#ffde00" />
        </>
      );
    case 'HK':
      return (
        <>
          <rect width="28" height="20" fill="#de2910" />
          <circle cx="14" cy="10" r="4.8" fill="none" stroke="#ffffff" strokeWidth="1.6" strokeDasharray="3.8 2.2" />
          <circle cx="14" cy="10" r="1.4" fill="#de2910" />
        </>
      );
    case 'KR':
      return (
        <>
          <rect width="28" height="20" fill="#ffffff" />
          <circle cx="14" cy="10" r="4.6" fill="#cd2e3a" />
          <path d="M9.4,10 A4.6,4.6 0 0,0 18.6,10 A2.3,2.3 0 0,0 14,10 A2.3,2.3 0 0,1 9.4,10 Z" fill="#0047a0" />
          <g stroke="#111" strokeWidth="1.1" strokeLinecap="round">
            <line x1="6.2" y1="4.5" x2="8.4" y2="6.8" />
            <line x1="19.6" y1="6.8" x2="21.8" y2="4.5" />
            <line x1="6.2" y1="15.5" x2="8.4" y2="13.2" />
            <line x1="19.6" y1="13.2" x2="21.8" y2="15.5" />
          </g>
        </>
      );
    case 'FR':
      return (
        <>
          <rect width="9.34" height="20" fill="#002395" />
          <rect x="9.33" width="9.34" height="20" fill="#ffffff" />
          <rect x="18.66" width="9.34" height="20" fill="#ed2939" />
        </>
      );
    case 'IT':
      return (
        <>
          <rect width="9.34" height="20" fill="#009246" />
          <rect x="9.33" width="9.34" height="20" fill="#ffffff" />
          <rect x="18.66" width="9.34" height="20" fill="#ce2b37" />
        </>
      );
    case 'DE':
      return (
        <>
          <rect width="28" height="6.67" fill="#111111" />
          <rect y="6.67" width="28" height="6.67" fill="#dd0000" />
          <rect y="13.33" width="28" height="6.67" fill="#ffce00" />
        </>
      );
    case 'ES':
      return (
        <>
          <rect width="28" height="5" fill="#aa151b" />
          <rect y="5" width="28" height="10" fill="#f1bf00" />
          <rect y="15" width="28" height="5" fill="#aa151b" />
        </>
      );
    case 'GB':
      return (
        <>
          <rect width="28" height="20" fill="#012169" />
          <path d="M0,0 L28,20 M28,0 L0,20" stroke="#ffffff" strokeWidth="4" />
          <path d="M0,0 L28,20 M28,0 L0,20" stroke="#c8102e" strokeWidth="2" />
          <path d="M14,0 V20 M0,10 H28" stroke="#ffffff" strokeWidth="6.2" />
          <path d="M14,0 V20 M0,10 H28" stroke="#c8102e" strokeWidth="3.6" />
        </>
      );
    case 'US':
      return (
        <>
          <rect width="28" height="20" fill="#ffffff" />
          {[0, 2, 4, 6, 8, 10, 12].map((i) => (
            <rect key={i} y={(i * 20) / 13} width="28" height={20 / 13} fill="#b22234" />
          ))}
          <rect width="12" height="10.8" fill="#3c3b6e" />
          <circle cx="3" cy="2.8" r="0.7" fill="#fff" />
          <circle cx="6" cy="2.8" r="0.7" fill="#fff" />
          <circle cx="9" cy="2.8" r="0.7" fill="#fff" />
          <circle cx="4.5" cy="5.4" r="0.7" fill="#fff" />
          <circle cx="7.5" cy="5.4" r="0.7" fill="#fff" />
          <circle cx="3" cy="8" r="0.7" fill="#fff" />
          <circle cx="6" cy="8" r="0.7" fill="#fff" />
          <circle cx="9" cy="8" r="0.7" fill="#fff" />
        </>
      );
    case 'TH':
      return (
        <>
          <rect width="28" height="20" fill="#a51931" />
          <rect y="3.3" width="28" height="13.4" fill="#f4f5f8" />
          <rect y="6.6" width="28" height="6.8" fill="#2d2a4a" />
        </>
      );
    case 'AE':
      return (
        <>
          <rect x="7" width="21" height="6.67" fill="#00732f" />
          <rect x="7" y="6.67" width="21" height="6.67" fill="#ffffff" />
          <rect x="7" y="13.33" width="21" height="6.67" fill="#111111" />
          <rect width="7" height="20" fill="#ff0000" />
        </>
      );
    case 'CH':
      return (
        <>
          <rect width="28" height="20" fill="#da291c" />
          <rect x="12" y="4.5" width="4" height="11" fill="#ffffff" />
          <rect x="8.5" y="8" width="11" height="4" fill="#ffffff" />
        </>
      );
    case 'GR':
      return (
        <>
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <rect key={i} y={(i * 20) / 9} width="28" height={20 / 9} fill={i % 2 === 0 ? '#0d5eaf' : '#ffffff'} />
          ))}
          <rect width="11.2" height="11.2" fill="#0d5eaf" />
          <rect x="4.4" width="2.4" height="11.2" fill="#ffffff" />
          <rect y="4.4" width="11.2" height="2.4" fill="#ffffff" />
        </>
      );
    case 'IN':
      return (
        <>
          <rect width="28" height="6.67" fill="#ff9933" />
          <rect y="6.67" width="28" height="6.67" fill="#ffffff" />
          <rect y="13.33" width="28" height="6.67" fill="#138808" />
          <circle cx="14" cy="10" r="2.3" fill="none" stroke="#000080" strokeWidth="1" />
          <circle cx="14" cy="10" r="0.6" fill="#000080" />
        </>
      );
    case 'EG':
      return (
        <>
          <rect width="28" height="6.67" fill="#ce1126" />
          <rect y="6.67" width="28" height="6.67" fill="#ffffff" />
          <rect y="13.33" width="28" height="6.67" fill="#111111" />
          <circle cx="14" cy="10" r="1.5" fill="#c09300" />
        </>
      );
    case 'PE':
      return (
        <>
          <rect width="9.34" height="20" fill="#d91023" />
          <rect x="9.33" width="9.34" height="20" fill="#ffffff" />
          <rect x="18.66" width="9.34" height="20" fill="#d91023" />
        </>
      );
    case 'KH':
      return (
        <>
          <rect width="28" height="5" fill="#032ea1" />
          <rect y="5" width="28" height="10" fill="#e00025" />
          <rect y="15" width="28" height="5" fill="#032ea1" />
          <path d="M9.5 13 H18.5 L17.5 9.5 L15.8 11 L14 7.5 L12.2 11 L10.5 9.5 Z" fill="#ffffff" />
        </>
      );
    case 'AU':
      return (
        <>
          <rect width="28" height="20" fill="#00008b" />
          <path d="M0,0 L14,10 M14,0 L0,10" stroke="#ffffff" strokeWidth="2.2" />
          <path d="M7,0 V10 M0,5 H14" stroke="#ffffff" strokeWidth="3.2" />
          <path d="M7,0 V10 M0,5 H14" stroke="#ff0000" strokeWidth="1.8" />
          <circle cx="7" cy="15" r="1.7" fill="#ffffff" />
          <circle cx="21" cy="5" r="1" fill="#ffffff" />
          <circle cx="23.5" cy="9.2" r="1" fill="#ffffff" />
          <circle cx="18.5" cy="9.8" r="1" fill="#ffffff" />
          <circle cx="21" cy="15" r="1.1" fill="#ffffff" />
        </>
      );
    default:
      return null;
  }
}

export default function CountryFlag({
  code,
  country,
  width = 20,
}: {
  code?: string;
  country?: string;
  width?: number;
}) {
  const [cdnErr, setCdnErr] = useState(false);
  const cc = resolveCountryCode(code, country);
  const height = Math.round((width * 20) / 28);
  const inline = cc ? renderInlineFlag(cc) : null;

  if (inline) {
    return (
      <svg
        width={width}
        height={height}
        viewBox="0 0 28 20"
        style={{
          borderRadius: 3,
          boxShadow: '0 0 0 1px rgba(128,128,128,0.32)',
          flex: 'none',
          display: 'inline-block',
          verticalAlign: 'middle',
        }}
        aria-label={country || cc}
      >
        {inline}
      </svg>
    );
  }

  if (cc && !cdnErr) {
    return (
      <img
        src={`https://flagcdn.com/${cc.toLowerCase()}.svg`}
        alt={country || cc}
        width={width}
        height={height}
        onError={() => setCdnErr(true)}
        style={{
          width,
          height,
          objectFit: 'cover',
          borderRadius: 3,
          boxShadow: '0 0 0 1px rgba(128,128,128,0.32)',
          flex: 'none',
          display: 'inline-block',
          verticalAlign: 'middle',
        }}
      />
    );
  }

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 28 20"
      style={{
        borderRadius: 3,
        boxShadow: '0 0 0 1px rgba(128,128,128,0.32)',
        flex: 'none',
        display: 'inline-block',
        verticalAlign: 'middle',
      }}
      aria-hidden="true"
    >
      <rect width="28" height="20" fill="#223247" />
      <circle cx="14" cy="10" r="5.5" fill="none" stroke="#d9b35c" strokeWidth="1.3" />
      <ellipse cx="14" cy="10" rx="2.6" ry="5.5" fill="none" stroke="#d9b35c" strokeWidth="1" />
      <line x1="8.5" y1="10" x2="19.5" y2="10" stroke="#d9b35c" strokeWidth="1" />
    </svg>
  );
}
