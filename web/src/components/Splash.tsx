import { useState } from 'react';
import {
  Camera, Compass, Flower2, Globe2, Landmark, Loader2, MapPin, Moon, Navigation, Plane, ScrollText, Search, Sun, Trees, Waves,
} from 'lucide-react';
import type { Place } from '../types';
import { searchPlaces } from '../api';
import { LangSwitch, useI18n } from '../i18n';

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
};

const PLACE_ICON: Record<string, typeof MapPin> = {
  history: Landmark,
  culture: ScrollText,
  nature: Trees,
  sacred: Flower2,
  landmark: Waves,
  airport: Plane,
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
      <div className="splash-tools">
        <LangSwitch />
        <button
          className="tool"
          onClick={onToggleTheme}
          aria-label={zh ? '切换日夜主题' : 'Switch theme'}
          title={theme === 'dark' ? (zh ? '切换至白昼纸图' : 'Daylight') : zh ? '切换至夜航暗图' : 'Night'}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>

      <div className="splash-in">
        <Compass size={34} color="var(--gold)" />
        <span className="eyebrow" style={{ marginTop: 10 }}>
          {zh ? '别只是路过世界 · 去亲手解锁它' : "Don't just visit the world. Unlock it."}
        </span>
        {zh ? (
          <h1>
            地球上的每一条街巷，都是<em>待你拓荒的地图</em>。
          </h1>
        ) : (
          <h1>
            Every street on Earth is <em>uncharted ground</em>.
          </h1>
        )}

        <div className="rule-row">
          <div className="rule">
            <span className="rule-ico"><Navigation size={17} /></span>
            <b>{zh ? '抵达现场' : 'Go'}</b>
            <span>{zh ? '探索全球真实坐标' : 'anywhere on Earth'}</span>
          </div>
          <span className="rule-arrow" aria-hidden>→</span>
          <div className="rule">
            <span className="rule-ico"><Camera size={17} /></span>
            <b>{zh ? '实地求证' : 'Prove it'}</b>
            <span>{zh ? '完成 AI 考据与寻拍' : 'complete field quests'}</span>
          </div>
          <span className="rule-arrow" aria-hidden>→</span>
          <div className="rule">
            <span className="rule-ico gold"><Compass size={17} /></span>
            <b>{zh ? '拨雾盖章' : 'Unlock'}</b>
            <span>{zh ? '驱散迷雾 · 收集印章' : 'clear fog & collect stamps'}</span>
          </div>
        </div>

        <button className="btn btn-gold btn-wide" style={{ marginTop: 14 }} onClick={() => { setPicking(true); onUseGps(); }}>
          {gpsState === 'asking' || picking ? (
            <>
              <Loader2 size={15} className="spin" /> {zh ? '正在获取 GPS 定位…' : 'Acquiring GPS…'}
            </>
          ) : (
            <>
              <Navigation size={15} /> {zh ? '从我当前的真实 GPS 位置出发' : 'Explore from my real GPS location'}
            </>
          )}
        </button>

        {gpsState === 'denied' && (
          <p className="tiny faint" style={{ marginTop: 8, textAlign: 'center' }}>
            {zh
              ? '未开启 GPS 定位权限 —— 你可以在下方选择任意地点体验模拟探索模式。'
              : 'GPS permission unavailable — simulate standing anywhere in Demo Mode below.'}
          </p>
        )}

        <div className="or">
          <Globe2 size={11} /> {zh ? '或在全球任意坐标开启模拟漫游' : 'or simulate Demo Mode anywhere'}
        </div>

        <div className="add-row" style={{ marginTop: 0, marginBottom: 10 }}>
          <input
            className="field"
            placeholder={
              zh
                ? '搜索全球任意城市、地标或机场（如 京都、长城、SIN）…'
                : 'Search any city or landmark (e.g. Kyoto, Cairo, Peru)…'
            }
            value={query}
            onChange={(e) => { setQuery(e.target.value); if (!e.target.value.trim()) setResults(null); }}
            onKeyDown={(e) => e.key === 'Enter' && void runSearch()}
          />
          <button className="btn btn-sm" disabled={searching || !query.trim()} onClick={() => void runSearch()}>
            {searching ? <Loader2 size={14} className="spin" /> : <Search size={14} />}
          </button>
        </div>

        {results && (
          <div className="pick-list" style={{ marginBottom: 12 }}>
            {results.length === 0 ? (
              <p className="tiny faint" style={{ textAlign: 'center', margin: '6px 0' }}>
                {zh ? '未找到匹配地点，请尝试输入其他城市或地标名称。' : 'No matching places found. Try another city or landmark.'}
              </p>
            ) : (
              results.slice(0, 5).map((r) => (
                <button key={r.placeId} className="pick" onClick={() => onUseDemo(r)}>
                  <span className="pick-ico"><MapPin size={16} /></span>
                  <span style={{ minWidth: 0 }}>
                    <b>{placeName(r)}</b>
                    <span>{[placeCity(r), placeCountry(r)].filter(Boolean).join(zh ? ' · ' : ', ') || r.address}</span>
                  </span>
                  <span className="pick-go" aria-hidden>→</span>
                </button>
              ))
            )}
          </div>
        )}

        {worldDemoLocations.length > 0 && (
          <div className="interest-row" style={{ marginBottom: 8 }}>
            <button className={`interest ${regionTab === 'global' ? 'on' : ''}`} onClick={() => setRegionTab('global')}>
              {zh ? `全球地标 (${worldDemoLocations.length})` : `World (${worldDemoLocations.length})`}
            </button>
            {unescoLocations.length > 0 && (
              <button className={`interest ${regionTab === 'unesco' ? 'on' : ''}`} onClick={() => setRegionTab('unesco')}>
                <Landmark size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
                {zh ? `世界遗产 (${unescoLocations.length})` : `UNESCO (${unescoLocations.length})`}
              </button>
            )}
            {airportLocations.length > 0 && (
              <button className={`interest ${regionTab === 'airports' ? 'on' : ''}`} onClick={() => setRegionTab('airports')}>
                <Plane size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
                {zh ? `全球机场 (${airportLocations.length})` : `Airports (${airportLocations.length})`}
              </button>
            )}
            <button className={`interest ${regionTab === 'singapore' ? 'on' : ''}`} onClick={() => setRegionTab('singapore')}>
              {zh ? `新加坡 (${demoLocations.length})` : `Singapore (${demoLocations.length})`}
            </button>
          </div>
        )}

        <div className="pick-list">
          {shownDemos.map((d) => {
            const Icon = d.unescoRef ? Landmark : PLACE_ICON[d.category || 'landmark'] || MapPin;
            const locLabel = [placeArea(d), placeCity(d), placeCountry(d)]
              .filter((v, i, a) => v && a.indexOf(v) === i)
              .slice(-2)
              .join(zh ? ' · ' : ', ');
            const dispName = placeName(d);
            return (
              <button key={d.placeId} className="pick" onClick={() => onUseDemo(d)}>
                <span className="pick-ico"><Icon size={17} /></span>
                <span style={{ minWidth: 0 }}>
                  <b>{d.iata ? `${d.iata} · ${dispName}` : dispName}</b>
                  <span>
                    {d.unescoRef
                      ? zh
                        ? `世界遗产 #${d.unescoRef} · ${locLabel}`
                        : `UNESCO #${d.unescoRef} · ${locLabel}`
                      : locLabel}
                  </span>
                </span>
                <span className="pick-go" aria-hidden>→</span>
              </button>
            );
          })}
        </div>

        <div className="splash-foot">
          {onResetDemo && (
            <button className="btn btn-ghost btn-sm" onClick={onResetDemo}>
              {zh ? '重置模拟存档' : 'Reset demo progress'}
            </button>
          )}
          {canDismiss && (
            <button className="btn btn-ghost btn-sm" onClick={onDismiss}>
              {zh ? '返回世界地图' : 'Back to map'}
            </button>
          )}
        </div>

        <p className="tiny faint" style={{ marginTop: 12, textAlign: 'center' }}>
          {zh
            ? '模拟漫游模式的探索进度保存在独立存档位中，与真实 GPS 存档互不干扰。'
            : 'Demo Mode keeps simulated progress in a separate save slot from real GPS exploration.'}
        </p>
      </div>
    </div>
  );
}
