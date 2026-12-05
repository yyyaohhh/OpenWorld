import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BookMarked,
  Building2,
  Globe2,
  Landmark,
  Lock,
  MapPinned,
  Plane,
} from 'lucide-react';
import type { Place, Record_, Save } from '../types';
import { achievements, collectionStats, resolvePlaceGeo } from '../store';
import { levelOf } from '../lib/levels';
import { LangSwitch, useI18n } from '../i18n';
import Stamp from './Stamp';
import RecordSheet from './RecordSheet';

type Props = {
  save: Save;
  suggestions: Place[];
  unescoCatalog?: Place[];
  airportCatalog?: Place[];
  onChangeRecord: (next: Record_) => void;
  onStart: (place: Place) => void;
  onGoToMapLayer: (layer: 'all' | 'unesco' | 'airport') => void;
  onReplayStamp?: (record: Record_) => void;
  onNote: (m: string, warn?: boolean) => void;
};

type GroupBy = 'country' | 'city' | 'category' | 'date';
type CollectionView = 'all' | 'unesco' | 'airport';

const GROUP_LABELS_EN: Record<GroupBy, string> = {
  country: 'by country',
  city: 'by city',
  category: 'by category',
  date: 'by date',
};

const GROUP_LABELS_ZH: Record<GroupBy, string> = {
  country: '按国家',
  city: '按城市',
  category: '按类别',
  date: '按日期',
};

/** Convert ISO-3166-1 alpha-2 country code (e.g. 'SG', 'JP') into its Unicode flag emoji. */
function flagEmoji(cc?: string): string {
  const clean = (cc || '').trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(clean)) return '🏳️';
  return String.fromCodePoint(127397 + clean.charCodeAt(0), 127397 + clean.charCodeAt(1));
}

export default function Passport({
  save,
  suggestions,
  unescoCatalog = [],
  airportCatalog = [],
  onChangeRecord,
  onStart,
  onGoToMapLayer,
  onReplayStamp,
  onNote,
}: Props) {
  const { lang, zh, placeName, placeCity, placeCountry, categoryLabel } = useI18n();
  const [open, setOpen] = useState<string | null>(null);
  const [groupBy, setGroupBy] = useState<GroupBy>('country');
  const [collection, setCollection] = useState<CollectionView>('all');

  const records = useMemo(() => Object.values(save.records).sort((a, b) => b.unlockedAt - a.unlockedAt), [save.records]);
  const stats = useMemo(() => collectionStats(save), [save]);
  const lv = levelOf(save.xp, lang);
  const got = achievements(save, lang);

  const filteredRecords = useMemo(() => {
    if (collection === 'unesco') return records.filter((r) => Boolean(r.unescoRef));
    if (collection === 'airport') return records.filter((r) => r.category === 'airport' || Boolean(r.iata));
    return records;
  }, [records, collection]);

  const groups = useMemo(() => {
    const map = new Map<string, Record_[]>();
    for (const r of filteredRecords) {
      const geo = resolvePlaceGeo(r);
      const dispCity = placeCity({ ...r, city: geo.city });
      const dispCountry = placeCountry({ ...r, country: geo.country, countryCode: geo.countryCode });
      const key =
        groupBy === 'country'
          ? dispCountry
          : groupBy === 'city'
            ? dispCity !== dispCountry
              ? `${dispCity}${zh ? ' · ' : ', '}${dispCountry}`
              : dispCity
            : groupBy === 'category'
              ? categoryLabel(r.category)
              : new Date(r.unlockedAt).toLocaleDateString(zh ? 'zh-CN' : 'en-US', { month: 'long', year: 'numeric' });
      map.set(key, [...(map.get(key) || []), r]);
    }
    return [...map.entries()];
  }, [filteredRecords, groupBy, zh, placeCity, placeCountry, categoryLabel]);

  const tasks = records.reduce((n, r) => n + r.tasksDone, 0);
  const naturalParks = records.filter((r) => r.category === 'nature').length;
  const topSights = records.filter((r) => !r.unescoRef && r.category !== 'airport' && !r.iata).length;

  const lockedCollectionItems = useMemo(() => {
    if (collection === 'unesco') return unescoCatalog.filter((p) => !save.records[p.placeId]);
    if (collection === 'airport') return airportCatalog.filter((p) => !save.records[p.placeId]);
    return suggestions.slice(0, 6);
  }, [collection, unescoCatalog, airportCatalog, suggestions, save.records]);

  const countryFlags = useMemo(() => {
    const seen = new Map<string, { label: string; code: string }>();
    for (const r of records) {
      const geo = resolvePlaceGeo(r);
      if (geo.country && geo.country !== 'Unknown Country' && !seen.has(geo.country)) {
        seen.set(geo.country, {
          label: placeCountry({ ...r, country: geo.country, countryCode: geo.countryCode }),
          code: geo.countryCode || '',
        });
      }
    }
    return [...seen.values()];
  }, [records, placeCountry]);

  return (
    <div className="pane">
      <div className="pane-inner">
        <div className="passport-cover">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', zIndex: 1 }}>
            <BookMarked size={20} color="#f0d089" />
            <LangSwitch />
          </div>
          <h2>{zh ? '探险家数字护照' : "EXPLORER'S PASSPORT"}</h2>
          <div className="eyebrow" style={{ color: '#9eb7a3' }}>
            {lv.title} · {zh ? `第 ${lv.level} 级` : `Level ${lv.level}`}
          </div>
          <div className="pc-stats">
            <div><b>{stats.places}</b><span>{zh ? '已解锁地点' : 'Places'}</span></div>
            <div><b>{stats.countries}</b><span>{zh ? '到访国家' : 'Countries'}</span></div>
            <div><b>{stats.unescoSites}</b><span>{zh ? '世界遗产' : 'UNESCO'}</span></div>
            <div><b>{stats.totalAirports}</b><span>{zh ? '全球机场' : 'Airports'}</span></div>
            <div><b>{tasks}</b><span>{zh ? '完成挑战' : 'Tasks'}</span></div>
            <div><b>{save.xp}</b><span>{zh ? '总经验 XP' : 'Total XP'}</span></div>
          </div>
        </div>

        {/* Places Been–inspired World Collection Atlas */}
        <div className="group-label" style={{ marginTop: 4 }}>
          {zh ? '全球足迹与印章图鉴' : 'World Collection Atlas'}
        </div>
        <div className="atlas-grid">
          {/* Card 1: Continents / Countries / Cities */}
          <div className="atlas-card">
            <div className="atlas-banner cities">
              <span className="atlas-banner-badge">{zh ? '城市与国家' : 'Cities & Nations'}</span>
              <Building2 size={54} className="atlas-banner-art" />
            </div>
            <div className="atlas-body">
              <div className="atlas-metric"><span>{zh ? '大洲' : 'Continents'}</span><b>{stats.continents} / 6</b></div>
              <div className="atlas-metric"><span>{zh ? '国家与地区' : 'Countries'}</span><b>{stats.countries}</b></div>
              <div className="atlas-metric"><span>{zh ? '城市' : 'Cities'}</span><b>{stats.cities}</b></div>
            </div>
            <button className="atlas-cta" onClick={() => onGoToMapLayer('all')}>
              <span>{zh ? '前往城市地图' : 'Go to Cities Map'}</span>
              <ArrowUpRight size={13} />
            </button>
          </div>

          {/* Card 2: UNESCO World Heritage & Sights */}
          <div className="atlas-card">
            <div className="atlas-banner unesco">
              <span className="atlas-banner-badge">{zh ? '世界文化遗产' : 'World Heritage'}</span>
              <Landmark size={54} className="atlas-banner-art" />
            </div>
            <div className="atlas-body">
              <div className="atlas-metric">
                <span>{zh ? 'UNESCO 世遗' : 'UNESCO Sites'}</span>
                <b>{stats.unescoSites}{unescoCatalog.length ? ` / ${unescoCatalog.length}` : ''}</b>
              </div>
              <div className="atlas-metric"><span>{zh ? '自然公园' : 'Parks & Nature'}</span><b>{naturalParks}</b></div>
              <div className="atlas-metric"><span>{zh ? '人文地标' : 'Top Sights'}</span><b>{topSights}</b></div>
            </div>
            <button className="atlas-cta" onClick={() => onGoToMapLayer('unesco')}>
              <span>{zh ? '前往世遗地图' : 'Go to UNESCO Map'}</span>
              <ArrowUpRight size={13} />
            </button>
          </div>

          {/* Card 3: Large & Medium Airports */}
          <div className="atlas-card">
            <div className="atlas-banner airports">
              <span className="atlas-banner-badge">{zh ? '航空飞行志' : 'Flight Log'}</span>
              <Plane size={54} className="atlas-banner-art" />
            </div>
            <div className="atlas-body">
              <div className="atlas-metric"><span>{zh ? '大型枢纽机场' : 'Large Airports'}</span><b>{stats.largeAirports}</b></div>
              <div className="atlas-metric"><span>{zh ? '中型区域机场' : 'Medium Airports'}</span><b>{stats.mediumAirports}</b></div>
              <div className="atlas-metric">
                <span>{zh ? '图鉴收录' : 'Hub Catalog'}</span>
                <b>{stats.totalAirports}{airportCatalog.length ? ` / ${airportCatalog.length}` : ''}</b>
              </div>
            </div>
            <button className="atlas-cta" onClick={() => onGoToMapLayer('airport')}>
              <span>{zh ? '前往机场地图' : 'Go to Airports Map'}</span>
              <ArrowUpRight size={13} />
            </button>
          </div>

          {/* Card 4: % of the World Traveled & Flags */}
          <div className="atlas-card">
            <div className="atlas-banner world">
              <div className="atlas-world-pct">
                <b>{stats.worldPct}%</b>
                <span>{zh ? '全球版图已点亮' : 'of the World unlocked'}</span>
              </div>
              <Globe2 size={54} className="atlas-banner-art" />
            </div>
            <div className="atlas-body">
              <div className="atlas-metric"><span>{zh ? '已点亮国旗' : 'Flags Collected'}</span><b>{countryFlags.length}</b></div>
              <div className="atlas-metric"><span>{zh ? '完美精通' : 'Mastered'}</span><b>{records.filter((r) => r.mastered).length}</b></div>
              <div className="atlas-metric"><span>{zh ? '探险家等级' : 'Explorer Rank'}</span><b>Lv {lv.level}</b></div>
            </div>
            <button
              className="atlas-cta"
              onClick={() => setCollection((c) => (c === 'all' ? 'unesco' : c === 'unesco' ? 'airport' : 'all'))}
            >
              <span>
                {zh
                  ? `筛选：${collection === 'all' ? '全部印章' : collection === 'unesco' ? '世界遗产' : '全球机场'}`
                  : `Filter: ${collection === 'all' ? 'All Stamps' : collection === 'unesco' ? 'UNESCO' : 'Airports'}`}
              </span>
              <ArrowUpRight size={13} />
            </button>
          </div>
        </div>

        {countryFlags.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div className="eyebrow" style={{ marginBottom: 6 }}>{zh ? '已收集国家与地区旗帜' : 'Flags collected'}</div>
            <div className="flag-strip">
              {countryFlags.map(({ label, code }) => (
                <span key={`${code}-${label}`} className="flag-chip">
                  <span>{flagEmoji(code)}</span>
                  <span>{label}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Collection switcher: All | UNESCO | Airports */}
        <div className="interest-row" style={{ marginBottom: 10 }}>
          <button className={`interest ${collection === 'all' ? 'on' : ''}`} onClick={() => setCollection('all')}>
            {zh ? `全部印章 (${records.length})` : `All Stamps (${records.length})`}
          </button>
          <button className={`interest ${collection === 'unesco' ? 'on' : ''}`} onClick={() => setCollection('unesco')}>
            <Landmark size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
            {zh
              ? `世界遗产 (${stats.unescoSites}/${unescoCatalog.length || stats.unescoSites})`
              : `UNESCO (${stats.unescoSites}/{unescoCatalog.length || stats.unescoSites})`}
          </button>
          <button className={`interest ${collection === 'airport' ? 'on' : ''}`} onClick={() => setCollection('airport')}>
            <Plane size={12} style={{ verticalAlign: -1, marginRight: 4 }} />
            {zh
              ? `全球机场 (${stats.totalAirports}/${airportCatalog.length || stats.totalAirports})`
              : `Airports (${stats.totalAirports}/{airportCatalog.length || stats.totalAirports})`}
          </button>
        </div>

        {filteredRecords.length === 0 ? (
          <div className="empty" style={{ padding: '28px 18px' }}>
            {collection === 'unesco' ? <Landmark size={28} /> : collection === 'airport' ? <Plane size={28} /> : <MapPinned size={28} />}
            <h3>
              {collection === 'unesco'
                ? zh
                  ? '尚未收集世界遗产印章'
                  : 'No UNESCO stamps yet'
                : collection === 'airport'
                  ? zh
                    ? '尚未收集机场航空印章'
                    : 'No Airport stamps yet'
                  : zh
                    ? '尚未收集任何印章'
                    : 'No stamps yet'}
            </h3>
            <p className="tiny">
              {collection === 'unesco'
                ? zh
                  ? '点击下方待解锁的世界遗产，或前往世遗地图开启你的第一处世界遗产探索。'
                  : 'Tap any locked UNESCO World Heritage site below or open the UNESCO Map to start collecting.'
                : collection === 'airport'
                  ? zh
                    ? '点击下方国际枢纽机场，或前往机场地图收集你的第一枚 IATA 航空印章。'
                    : 'Tap any hub airport below or open the Airports Map to earn your first IATA flight stamp.'
                  : zh
                    ? '在全球任意地点完成主线探索挑战，即可触发 3D 压印动画将专属印章收入护照。'
                    : 'Unlock a location anywhere in the world and its 3D stamp is pressed into your passport.'}
            </p>
          </div>
        ) : (
          <>
            <div className="interest-row">
              {(['country', 'city', 'category', 'date'] as GroupBy[]).map((g) => (
                <button key={g} className={`interest ${groupBy === g ? 'on' : ''}`} onClick={() => setGroupBy(g)}>
                  {zh ? GROUP_LABELS_ZH[g] : GROUP_LABELS_EN[g]}
                </button>
              ))}
            </div>

            {groups.map(([label, rs]) => (
              <div key={label}>
                <div className="group-label">{label} ({rs.length})</div>
                <div className="stamp-grid">
                  {rs.map((r) => {
                    const geo = resolvePlaceGeo(r);
                    const dispName = placeName(r);
                    const dispCity = placeCity({ ...r, city: geo.city });
                    const dispCountry = placeCountry({ ...r, country: geo.country, countryCode: geo.countryCode });
                    return (
                      <button
                        key={r.placeId}
                        className="stamp-cell collected"
                        onClick={() => setOpen(r.placeId)}
                        title={`${dispName} — ${dispCity}, ${dispCountry}`}
                      >
                        <Stamp
                          placeId={r.placeId}
                          category={r.category}
                          name={dispName}
                          countryCode={r.countryCode}
                          iata={r.iata}
                          unescoRef={r.unescoRef}
                          size={92}
                          date={r.unlockedAt}
                        />
                        <span className="stamp-caption">
                          <b>{r.iata ? `${r.iata} · ${dispCity || dispName}` : dispName}</b>
                          <i>
                            {r.unescoRef
                              ? zh
                                ? `世遗 #${r.unescoRef} · ${dispCity}`
                                : `UNESCO #${r.unescoRef} · ${dispCity}`
                              : dispCity}
                          </i>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </>
        )}

        {lockedCollectionItems.length > 0 && (
          <>
            <div className="group-label">
              {collection === 'unesco'
                ? zh
                  ? `待解锁世界文化遗产 (${lockedCollectionItems.length})`
                  : `Uncollected UNESCO World Heritage (${lockedCollectionItems.length})`
                : collection === 'airport'
                  ? zh
                    ? `待解锁全球航空枢纽 (${lockedCollectionItems.length})`
                    : `Uncollected Global Airports (${lockedCollectionItems.length})`
                  : zh
                    ? '推荐待解锁印章'
                    : 'Recommended unexplored stamps'}
            </div>
            <div className="stamp-grid">
              {lockedCollectionItems.map((s) => {
                const dispName = placeName(s);
                const sub = [placeCity(s), placeCountry(s)]
                  .filter((v, i, a) => v && a.indexOf(v) === i)
                  .join(zh ? ' · ' : ', ');
                return (
                  <button key={s.placeId} className="stamp-cell locked" onClick={() => onStart(s)}>
                    {s.iata ? <Plane size={15} /> : s.unescoRef ? <Landmark size={15} /> : <Lock size={15} />}
                    <span>{s.iata ? `${s.iata} · ${dispName}` : dispName}</span>
                    {sub && <i style={{ fontSize: 9.5, opacity: 0.78, fontStyle: 'normal' }}>{sub}</i>}
                  </button>
                );
              })}
            </div>
          </>
        )}

        <div className="group-label">{zh ? '探险家荣誉勋章' : 'Explorer Achievements'}</div>
        {got.map((a) => (
          <div key={a.id} className="task" style={{ opacity: a.got ? 1 : 0.65 }}>
            <div className="task-row">
              <span className="tick" style={a.got ? { background: 'var(--gold)', borderColor: 'var(--gold)', color: 'var(--ink-900)' } : undefined}>
                <Award size={12} strokeWidth={2.6} />
              </span>
              <span className="task-main">
                <span className="task-title">{a.name}</span>
                <span className="task-desc">{a.hint}</span>
              </span>
              <span className="xp-tag">{a.progress}</span>
            </div>
          </div>
        ))}
      </div>

      {open && save.records[open] && (
        <RecordSheet
          record={save.records[open]}
          onChange={onChangeRecord}
          onReplayStamp={
            onReplayStamp
              ? (rec) => {
                  setOpen(null);
                  onReplayStamp(rec);
                }
              : undefined
          }
          onClose={() => setOpen(null)}
          onNote={onNote}
        />
      )}
    </div>
  );
}
