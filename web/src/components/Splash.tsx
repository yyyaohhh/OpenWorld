import { useState } from 'react';
import { ArrowUpRight, Compass, Cpu, Loader2, Moon, Navigation, Search, Sun } from 'lucide-react';
import type { Place } from '../types';
import { searchPlaces } from '../api';
import { resolvePlaceGeo } from '../store';
import { LangSwitch, useI18n } from '../i18n';
import { PlaceQIcon } from '../lib/mapIcons';
import CountryFlag, { resolveCountryCode } from './CountryFlag';

type Props = {
  demoLocations: Place[];
  worldDemoLocations?: Place[];
  unescoLocations?: Place[];
  airportLocations?: Place[];
  onUseGps: () => void;
  onUseDemo: (place: Place) => void;
  gpsState: 'idle' | 'asking' | 'denied';
  onResetDemo?: () => void;
  canDismiss?: boolean;
  onDismiss?: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenAiSettings?: () => void;
};

export default function Splash({
  demoLocations,
  worldDemoLocations = [],
  unescoLocations = [],
  airportLocations = [],
  onUseGps,
  onUseDemo,
  gpsState,
  onResetDemo,
  canDismiss,
  onDismiss,
  theme,
  onToggleTheme,
  onOpenAiSettings,
}: Props) {
  const { lang, zh, placeName, placeArea, placeCity, placeCountry } = useI18n();
  const [picking, setPicking] = useState(false);
  const [regionTab, setRegionTab] = useState<'global' | 'unesco' | 'airports' | 'singapore'>('global');
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<Place[] | null>(null);

  const runSearch = async () => {
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    try {
      const out = await searchPlaces(q, undefined, undefined, lang);
      setResults(out.places);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const shownDemos =
    regionTab === 'unesco' && unescoLocations.length > 0
      ? unescoLocations
      : regionTab === 'airports' && airportLocations.length > 0
        ? airportLocations
        : regionTab === 'global' && worldDemoLocations.length > 0
          ? worldDemoLocations
          : demoLocations;

  return (
    <div className="splash">
      {/* Full-bleed atmospheric backdrop + celestial astrolabe rings */}
      <div className="splash-backdrop" aria-hidden="true">
        <img src="/poses/hero-atlas.jpg" alt="" className="splash-hero-photo" />
        <div className="splash-hero-veil" />
        <svg className="splash-astrolabe" viewBox="0 0 1200 700" fill="none">
          <circle cx="600" cy="360" r="290" stroke="currentColor" strokeWidth="1" strokeDasharray="4 8" opacity="0.24" />
          <circle cx="600" cy="360" r="430" stroke="currentColor" strokeWidth="0.9" opacity="0.16" />
          <circle cx="600" cy="360" r="570" stroke="currentColor" strokeWidth="0.8" strokeDasharray="2 10" opacity="0.14" />
          <path d="M120 360 H1080 M600 30 V680" stroke="currentColor" strokeWidth="0.7" opacity="0.12" />
        </svg>
      </div>

      {/* Borderless single-line masthead */}
      <header className="splash-header">
        <div className="splash-brand">
          <span className="splash-brand-mark">
            <Compass size={19} />
          </span>
          <span className="splash-brand-word">{zh ? '未知之地' : 'Terra Incognita'}</span>
        </div>

        <div className="splash-nav-actions">
          {canDismiss && onDismiss && (
            <button type="button" className="splash-return-link" onClick={onDismiss}>
              {zh ? '返回地图' : 'Back to map'}
            </button>
          )}
          {onOpenAiSettings && (
            <button
              type="button"
              className="tool"
              onClick={onOpenAiSettings}
              aria-label={zh ? 'AI 模型与本地大模型设置' : 'AI Provider & Local LLM Settings'}
              title={zh ? '自定义 AI API Key / 本地大模型' : 'Custom AI API Key / Local LLM'}
            >
              <Cpu size={16} />
            </button>
          )}
          <LangSwitch />
          <button
            type="button"
            className="tool"
            onClick={onToggleTheme}
            aria-label={zh ? '切换日夜主题' : 'Switch theme'}
            title={theme === 'dark' ? (zh ? '切换至极昼石白' : 'Mineral light') : zh ? '切换至深海星盘' : 'Pelagic night'}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>

      <main className="splash-stage">
        {/* Monumental centered opening hero */}
        <section className="splash-hero">
          <h1>
            {zh ? '把真实地球变成待你点亮的星盘版图' : 'Turn the real Earth into your living atlas'}
          </h1>
          <p className="splash-sub">
            {zh
              ? '走近身边的古迹、街巷与空港，完成 AI 实地考据，亲手拨开迷雾并收集雕版印章。'
              : 'Explore real monuments, streets, and hub airports to solve field quests, clear the fog, and collect engraved stamps.'}
          </p>

          <div className="splash-cta-wrap">
            <button
              type="button"
              className="btn btn-gold splash-primary-cta"
              onClick={() => {
                setPicking(true);
                onUseGps();
              }}
            >
              {gpsState === 'asking' || picking ? (
                <>
                  <Loader2 size={16} className="spin" />
                  <span>{zh ? '正在连接实时卫星定位…' : 'Connecting live GPS…'}</span>
                </>
              ) : (
                <>
                  <Navigation size={16} />
                  <span>{zh ? '从我的实时位置出发' : 'Start from my live GPS'}</span>
                </>
              )}
            </button>
          </div>

          {gpsState === 'denied' && (
            <p className="splash-gps-hint">
              {zh
                ? '定位权限未开启，可直接在下方任选一座城市或地标开启模拟漫游。'
                : 'GPS permission is off. Pick any city or landmark below to explore in simulated mode.'}
            </p>
          )}
        </section>

        {/* Interactive World Coordinates Workbench */}
        <section className="splash-workbench">
          <div className="splash-wb-head">
            <h2>{zh ? '任选全球坐标开启模拟漫游' : 'Jump into any coordinate worldwide'}</h2>
            <div className="add-row splash-search-row">
              <input
                className="field"
                placeholder={
                  zh
                    ? '搜索全球城市、古迹或民航枢纽（如 京都、长城、威海、HND）…'
                    : 'Search any city, monument, or hub airport (e.g. Kyoto, Great Wall, HND)…'
                }
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  if (!e.target.value.trim()) setResults(null);
                }}
                onKeyDown={(e) => e.key === 'Enter' && void runSearch()}
              />
              <button type="button" className="btn btn-gold btn-sm" disabled={searching || !query.trim()} onClick={() => void runSearch()}>
                {searching ? <Loader2 size={14} className="spin" /> : <Search size={14} />}
                <span>{zh ? '搜索' : 'Find'}</span>
              </button>
            </div>
          </div>

          {results && (
            <div className="splash-search-hits">
              {results.length === 0 ? (
                <p className="muted" style={{ textAlign: 'center', margin: '8px 0' }}>
                  {zh ? '未找到匹配坐标，请换一个城市或地标名称试试。' : 'No matching coordinates found. Try another city or landmark.'}
                </p>
              ) : (
                <div className="pick-grid">
                  {results.slice(0, 6).map((r) => {
                    const geo = resolvePlaceGeo(r);
                    const iso = resolveCountryCode(r.countryCode || geo.countryCode, r.country || geo.country);
                    const sub = [placeCity({ ...r, city: geo.city }), placeCountry({ ...r, country: geo.country, countryCode: iso })]
                      .filter((v, i, a) => v && v !== 'Unknown City' && v !== 'Unknown Country' && a.indexOf(v) === i)
                      .join(zh ? ' · ' : ', ') || r.address;
                    return (
                      <button key={r.placeId} type="button" className="pick" onClick={() => onUseDemo(r)}>
                        <span className="pick-ico">
                          <PlaceQIcon place={r} size={30} />
                        </span>
                        <span className="pick-main">
                          <b>{r.iata ? `${r.iata} · ${placeName(r)}` : placeName(r)}</b>
                          <span>
                            {iso && <CountryFlag code={iso} country={r.country || geo.country} width={14} />}
                            <i>{sub}</i>
                          </span>
                        </span>
                        <ArrowUpRight size={15} className="pick-go" aria-hidden />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {worldDemoLocations.length > 0 && (
            <div className="seg-control splash-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={regionTab === 'global'}
                className={regionTab === 'global' ? 'on' : ''}
                onClick={() => setRegionTab('global')}
              >
                {zh ? `全球地标 (${worldDemoLocations.length})` : `World (${worldDemoLocations.length})`}
              </button>
              {unescoLocations.length > 0 && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={regionTab === 'unesco'}
                  className={regionTab === 'unesco' ? 'on' : ''}
                  onClick={() => setRegionTab('unesco')}
                >
                  {zh ? `世界遗产 (${unescoLocations.length})` : `UNESCO (${unescoLocations.length})`}
                </button>
              )}
              {airportLocations.length > 0 && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={regionTab === 'airports'}
                  className={regionTab === 'airports' ? 'on' : ''}
                  onClick={() => setRegionTab('airports')}
                >
                  {zh ? `大型机场 (${airportLocations.length})` : `Airports (${airportLocations.length})`}
                </button>
              )}
              <button
                type="button"
                role="tab"
                aria-selected={regionTab === 'singapore'}
                className={regionTab === 'singapore' ? 'on' : ''}
                onClick={() => setRegionTab('singapore')}
              >
                {zh ? `新加坡 (${demoLocations.length})` : `Singapore (${demoLocations.length})`}
              </button>
            </div>
          )}

          <div className="pick-grid">
            {shownDemos.map((d) => {
              const geo = resolvePlaceGeo(d);
              const iso = resolveCountryCode(d.countryCode || geo.countryCode, d.country || geo.country);
              const locLabel = [placeArea(d), placeCity({ ...d, city: geo.city }), placeCountry({ ...d, country: geo.country, countryCode: iso })]
                .filter((v, i, a) => v && v !== 'Unknown City' && v !== 'Unknown Country' && a.indexOf(v) === i)
                .slice(-2)
                .join(zh ? ' · ' : ', ');
              const dispName = placeName(d);
              return (
                <button key={d.placeId} type="button" className="pick" onClick={() => onUseDemo(d)}>
                  <span className="pick-ico">
                    <PlaceQIcon place={d} size={30} />
                  </span>
                  <span className="pick-main">
                    <b>{d.iata ? `${d.iata} · ${dispName}` : dispName}</b>
                    <span>
                      {iso && <CountryFlag code={iso} country={d.country || geo.country} width={14} />}
                      <i>
                        {d.unescoRef
                          ? zh
                            ? `世界遗产 #${d.unescoRef} · ${locLabel}`
                            : `UNESCO #${d.unescoRef} · ${locLabel}`
                          : locLabel}
                      </i>
                    </span>
                  </span>
                  <ArrowUpRight size={15} className="pick-go" aria-hidden />
                </button>
              );
            })}
          </div>

          <footer className="splash-foot">
            <p className="muted">
              {zh
                ? '模拟漫游存档独立保存，不会覆盖你的真实 GPS 探索足迹。'
                : 'Simulated progress is stored in its own slot and never overwrites real GPS records.'}
            </p>
            {onResetDemo && (
              <button type="button" className="splash-reset-link" onClick={onResetDemo}>
                {zh ? '重置模拟存档' : 'Reset demo slot'}
              </button>
            )}
          </footer>
        </section>
      </main>
    </div>
  );
}
