import { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Landmark,
  ListPlus,
  Loader2,
  Plane,
  Plus,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { Place, Save } from '../types';
import { searchPlaces } from '../api';
import { resolvePlaceGeo } from '../store';
import { useI18n } from '../i18n';
import { PlaceQIcon } from '../lib/mapIcons';
import CountryFlag, { resolveCountryCode } from './CountryFlag';

export type VisitedUnlockOptions = {
  visitedAt?: number;
  unlockRadiusM: number;
  note: string;
};

type Props = {
  save: Save;
  demoLocations?: Place[];
  worldDemoLocations?: Place[];
  unescoLocations?: Place[];
  airportLocations?: Place[];
  refLat?: number;
  refLng?: number;
  onUnlockPlaces: (places: Place[], opts: VisitedUnlockOptions) => void;
  onClose: () => void;
};

type QuickTab = 'popular' | 'unesco' | 'airports';

const RADIUS_CHOICES: Array<{ value: number; zh: string; en: string; subZh: string; subEn: string }> = [
  { value: 250, zh: '250米', en: '250m', subZh: '地标周边', subEn: 'Landmark' },
  { value: 900, zh: '900米', en: '900m', subZh: '历史街区', subEn: 'District' },
  { value: 2500, zh: '2.5公里', en: '2.5km', subZh: '城市片区', subEn: 'City Zone' },
];

export default function VisitedModal({
  save,
  demoLocations = [],
  worldDemoLocations = [],
  unescoLocations = [],
  airportLocations = [],
  refLat,
  refLng,
  onUnlockPlaces,
  onClose,
}: Props) {
  const { lang, zh, placeName, placeCity, placeCountry } = useI18n();

  const [mode, setMode] = useState<'search' | 'batch'>('search');
  const [query, setQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<Place[] | null>(null);

  const [batchText, setBatchText] = useState('');
  const [batchBusy, setBatchBusy] = useState(false);
  const [batchStatus, setBatchStatus] = useState<string | null>(null);

  const [quickTab, setQuickTab] = useState<QuickTab>('popular');
  const [staged, setStaged] = useState<Place[]>([]);
  const [radiusM, setRadiusM] = useState<number>(900);
  const [dateStr, setDateStr] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [memoryNote, setMemoryNote] = useState<string>('');

  const stagedIds = useMemo(() => new Set(staged.map((p) => p.placeId)), [staged]);

  const toggleStage = (place: Place) => {
    setStaged((prev) =>
      prev.some((x) => x.placeId === place.placeId)
        ? prev.filter((x) => x.placeId !== place.placeId)
        : [...prev, place]
    );
  };

  const runSearch = async () => {
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    try {
      const out = await searchPlaces(q, refLat, refLng, lang);
      setResults(out.places);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  };

  const resolveBatch = async () => {
    const names = batchText
      .split(/[\n,，、;；]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 12);
    if (!names.length) return;

    setBatchBusy(true);
    setBatchStatus(null);
    const matched: Place[] = [];
    const missed: string[] = [];

    for (const item of names) {
      try {
        const out = await searchPlaces(item, refLat, refLng, lang);
        if (out.places && out.places[0]) {
          matched.push(out.places[0]);
        } else {
          missed.push(item);
        }
      } catch {
        missed.push(item);
      }
    }

    if (matched.length) {
      setStaged((prev) => {
        const map = new Map<string, Place>();
        for (const p of prev) map.set(p.placeId, p);
        for (const p of matched) map.set(p.placeId, p);
        return [...map.values()];
      });
    }

    setBatchBusy(false);
    setBatchStatus(
      zh
        ? `已匹配并加入 ${matched.length} 个地点${missed.length ? `（未找到：${missed.join('、')}）` : ''}`
        : `Matched ${matched.length} place${matched.length === 1 ? '' : 's'}${missed.length ? ` (not found: ${missed.join(', ')})` : ''}`
    );
    if (matched.length && !missed.length) setBatchText('');
  };

  const quickCatalog = useMemo(() => {
    if (quickTab === 'unesco') return unescoLocations;
    if (quickTab === 'airports') return airportLocations;
    const map = new Map<string, Place>();
    for (const p of worldDemoLocations) map.set(p.placeId, p);
    for (const p of unescoLocations.slice(0, 6)) map.set(p.placeId, p);
    for (const p of demoLocations.slice(0, 4)) map.set(p.placeId, p);
    return [...map.values()];
  }, [quickTab, worldDemoLocations, unescoLocations, airportLocations, demoLocations]);

  const submitUnlock = () => {
    if (!staged.length) return;
    let visitedAt: number | undefined;
    if (dateStr) {
      const parsed = Date.parse(`${dateStr}T12:00:00`);
      if (Number.isFinite(parsed)) visitedAt = parsed;
    }
    onUnlockPlaces(staged, {
      visitedAt,
      unlockRadiusM: radiusM,
      note: memoryNote,
    });
  };

  return (
    <div className="visited-veil" role="dialog" aria-modal="true" aria-label={zh ? '录入已去过的地方' : 'Log visited places'}>
      <div className="visited-scrim" onClick={onClose} />
      <div className="visited-modal">
        <button className="sheet-close" onClick={onClose} aria-label={zh ? '关闭' : 'Close'}>
          <X size={16} />
        </button>

        <div className="visited-head">
          <h2>{zh ? '点亮你已经去过的地方' : 'Unlock Places You Have Visited'}</h2>
          <p className="muted" style={{ margin: '5px 0 0' }}>
            {zh
              ? '输入任意曾到访过的城市、景点、博物馆或大型民航机场，直接驱散地图迷雾并加盖专属纪念印章。'
              : 'Search or paste cities, landmarks, museums, or major hub airports you have already visited to clear the fog of war and press their stamps.'}
          </p>
        </div>

        <div className="visited-scroll">
          {/* Input Mode Switcher */}
          <div className="seg-control visited-mode-switch">
            <button
              type="button"
              className={mode === 'search' ? 'on' : ''}
              onClick={() => setMode('search')}
            >
              <Search size={12} />
              <span>{zh ? '搜索单个地点' : 'Search Place'}</span>
            </button>
            <button
              type="button"
              className={mode === 'batch' ? 'on' : ''}
              onClick={() => setMode('batch')}
            >
              <ListPlus size={12} />
              <span>{zh ? '批量输入多个去过的地方' : 'Batch Input Places'}</span>
            </button>
          </div>

          {mode === 'search' ? (
            <div className="visited-search-box">
              <div className="add-row" style={{ marginTop: 0 }}>
                <input
                  className="field"
                  autoFocus
                  placeholder={
                    zh
                      ? '输入去过的景点、城市或机场（如 故宫、威海刘公岛、东京浅草寺、羽田机场）…'
                      : 'Type a city, sight, or airport (e.g. Great Wall, Senso-ji, Haneda)…'
                  }
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (!e.target.value.trim()) setResults(null);
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && void runSearch()}
                />
                <button className="btn btn-gold btn-sm" disabled={searching || !query.trim()} onClick={() => void runSearch()}>
                  {searching ? <Loader2 size={14} className="spin" /> : <Search size={14} />}
                  <span>{zh ? '查找' : 'Find'}</span>
                </button>
              </div>

              {results && (
                <div className="visited-results">
                  {results.length === 0 ? (
                    <div className="tiny faint" style={{ padding: '10px 6px', textAlign: 'center' }}>
                      {zh ? '未找到匹配地点，试试更具体的城市或景点名称。' : 'No matching places found. Try a clearer city or landmark name.'}
                    </div>
                  ) : (
                    results.slice(0, 6).map((hit) => {
                      const geo = resolvePlaceGeo(hit);
                      const iso = resolveCountryCode(hit.countryCode || geo.countryCode, hit.country || geo.country);
                      const loc = [
                        placeCity({ ...hit, city: geo.city }),
                        placeCountry({ ...hit, country: geo.country, countryCode: iso }),
                      ]
                        .filter((v, i, a) => v && v !== 'Unknown City' && v !== 'Unknown Country' && a.indexOf(v) === i)
                        .join(zh ? ' · ' : ', ') || hit.address;
                      const picked = stagedIds.has(hit.placeId);
                      const already = Boolean(save.records[hit.placeId]);
                      return (
                        <button
                          key={hit.placeId}
                          type="button"
                          className={`visited-hit ${picked ? 'picked' : ''}`}
                          onClick={() => toggleStage(hit)}
                        >
                          <PlaceQIcon place={hit} size={32} />
                          <span className="visited-hit-main">
                            <b>{hit.iata ? `${hit.iata} · ${placeName(hit)}` : placeName(hit)}</b>
                            <span>
                              {iso && <CountryFlag code={iso} country={hit.country || geo.country} width={14} />}
                              <i>{loc}</i>
                            </span>
                          </span>
                          {already && (
                            <span className="chip moss" style={{ fontSize: 9.5 }}>
                              {zh ? '已点亮' : 'Unlocked'}
                            </span>
                          )}
                          <span className={`visited-add-pill ${picked ? 'on' : ''}`}>
                            {picked ? <Check size={12} /> : <Plus size={12} />}
                            <span>{picked ? (zh ? '已选' : 'Added') : zh ? '加入' : 'Add'}</span>
                          </span>
                        </button>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="visited-batch-box">
              <textarea
                className="field"
                rows={3}
                placeholder={
                  zh
                    ? '一次输入多个去过的地方（用顿号、逗号或换行分隔）：\n例如：慕田峪长城、北京故宫、东京浅草寺、羽田机场、新加坡鱼尾狮'
                    : 'Enter up to 12 visited places separated by commas or new lines:\ne.g. Mutianyu Great Wall, Senso-ji Tokyo, Tokyo Haneda Airport, Louvre Museum'
                }
                value={batchText}
                onChange={(e) => setBatchText(e.target.value)}
              />
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 8 }}>
                <span className="tiny faint">
                  {batchStatus || (zh ? '最多支持单次解析 12 个真实坐标' : 'Resolves up to 12 real coordinates at once')}
                </span>
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  disabled={batchBusy || !batchText.trim()}
                  onClick={() => void resolveBatch()}
                >
                  {batchBusy ? <Loader2 size={13} className="spin" /> : <Sparkles size={13} />}
                  <span>{batchBusy ? (zh ? '正在解析坐标…' : 'Matching…') : zh ? '一键解析加入' : 'Match & Add'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Quick-Pick Curated Footprints */}
          <div className="visited-quick-section">
            <div className="visited-quick-head">
              <h3 className="filter-heading">{zh ? '快速勾选经典地标、世遗与大型机场' : 'Quick-pick landmarks, UNESCO & hub airports'}</h3>
              <div className="seg-control visited-quick-seg">
                <button type="button" className={quickTab === 'popular' ? 'on' : ''} onClick={() => setQuickTab('popular')}>
                  {zh ? '经典地标' : 'Landmarks'}
                </button>
                <button type="button" className={quickTab === 'unesco' ? 'on' : ''} onClick={() => setQuickTab('unesco')}>
                  <Landmark size={12} /> {zh ? '世界遗产' : 'UNESCO'}
                </button>
                <button type="button" className={quickTab === 'airports' ? 'on' : ''} onClick={() => setQuickTab('airports')}>
                  <Plane size={12} /> {zh ? '大型民用机场' : 'Hub Airports'}
                </button>
              </div>
            </div>

            <div className="visited-quick-grid">
              {quickCatalog.map((p) => {
                const picked = stagedIds.has(p.placeId);
                const already = Boolean(save.records[p.placeId]);
                const geo = resolvePlaceGeo(p);
                const iso = resolveCountryCode(p.countryCode || geo.countryCode, p.country || geo.country);
                return (
                  <button
                    key={p.placeId}
                    type="button"
                    className={`visited-quick-chip ${picked ? 'picked' : ''} ${already ? 'already' : ''}`}
                    onClick={() => toggleStage(p)}
                  >
                    <PlaceQIcon place={p} size={22} />
                    <span className="vq-text">
                      <b>{p.iata ? `${p.iata} · ${placeName(p)}` : placeName(p)}</b>
                      <i>
                        {iso && <CountryFlag code={iso} country={p.country || geo.country} width={12} />}
                        <span>{placeCity({ ...p, city: geo.city })}</span>
                      </i>
                    </span>
                    {picked ? (
                      <Check size={12} className="vq-mark" />
                    ) : already ? (
                      <span className="vq-done">{zh ? '已亮' : '✓'}</span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Staged Tray */}
          {staged.length > 0 && (
            <div className="visited-tray">
              <div className="eyebrow" style={{ marginBottom: 7, color: 'var(--gold)' }}>
                {zh ? `待点亮清单（已选 ${staged.length} 处）` : `Selected to Unlock (${staged.length})`}
              </div>
              <div className="visited-chip-list">
                {staged.map((p) => (
                  <span key={p.placeId} className="visited-chip">
                    <PlaceQIcon place={p} size={18} />
                    <span>{p.iata ? `${p.iata} · ${placeName(p)}` : placeName(p)}</span>
                    <button type="button" onClick={() => toggleStage(p)} aria-label={zh ? '移除' : 'Remove'}>
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Fog Radius & Optional Trip Metadata */}
          <div className="visited-options">
            <div className="visited-opt-block">
              <span className="eyebrow">{zh ? '迷雾驱散范围' : 'Fog Clearing Radius'}</span>
              <div className="visited-radius-row">
                {RADIUS_CHOICES.map((rc) => (
                  <button
                    key={rc.value}
                    type="button"
                    className={`visited-radius-btn ${radiusM === rc.value ? 'on' : ''}`}
                    onClick={() => setRadiusM(rc.value)}
                  >
                    <b>{zh ? rc.zh : rc.en}</b>
                    <span>{zh ? rc.subZh : rc.subEn}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="visited-meta-grid">
              <label className="visited-field-label">
                <span className="eyebrow">
                  <Calendar size={10} style={{ verticalAlign: -1, marginRight: 4 }} />
                  {zh ? '到访日期（选填）' : 'Visit Date'}
                </span>
                <input
                  type="date"
                  className="field"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                />
              </label>

              <label className="visited-field-label">
                <span className="eyebrow">{zh ? '旅途一句话回忆（选填）' : 'Short Trip Note (Optional)'}</span>
                <input
                  type="text"
                  className="field"
                  maxLength={140}
                  placeholder={zh ? '如：2024 秋天和朋友看日落…' : 'e.g. Autumn sunset trip with friends…'}
                  value={memoryNote}
                  onChange={(e) => setMemoryNote(e.target.value)}
                />
              </label>
            </div>
          </div>
        </div>

        <div className="visited-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            {zh ? '取消' : 'Cancel'}
          </button>
          <button
            type="button"
            className="btn btn-gold"
            style={{ flex: 1 }}
            disabled={staged.length === 0}
            onClick={submitUnlock}
          >
            <Sparkles size={15} />
            <span>
              {staged.length > 0
                ? zh
                  ? `盖章并驱散 ${staged.length} 处迷雾`
                  : `Stamp & Clear Fog (${staged.length})`
                : zh
                  ? '请先选择或搜索去过的地方'
                  : 'Select visited places above'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
