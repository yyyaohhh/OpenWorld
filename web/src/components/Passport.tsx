import { useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Award,
  BookMarked,
  Building2,
  CheckCircle2,
  Database,
  Download,
  Globe2,
  Landmark,
  Loader2,
  MapPinned,
  Plane,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { DbStats, Place, Record_, Save } from '../types';
import { achievements, collectionStats, resolvePlaceGeo } from '../store';
import { levelOf } from '../lib/levels';
import { LangSwitch, useI18n } from '../i18n';
import { PlaceQIcon } from '../lib/mapIcons';
import CountryFlag, { resolveCountryCode } from './CountryFlag';
import Stamp from './Stamp';
import RecordSheet from './RecordSheet';

type Props = {
  save: Save;
  suggestions: Place[];
  unescoCatalog?: Place[];
  airportCatalog?: Place[];
  dbStats?: DbStats | null;
  dbSyncing?: boolean;
  onExportBackup?: () => void;
  onImportBackup?: (backup: unknown) => void;
  onChangeRecord: (next: Record_) => void;
  onStart: (place: Place) => void;
  onGoToMapLayer: (layer: 'all' | 'unesco' | 'airport') => void;
  onOpenVisited?: () => void;
  onReplayStamp?: (record: Record_) => void;
  onNote: (m: string, warn?: boolean) => void;
};

type GroupBy = 'country' | 'city' | 'category' | 'date';
type CollectionView = 'all' | 'unesco' | 'airport';

const GROUP_LABELS_EN: Record<GroupBy, string> = {
  country: 'By country',
  city: 'By city',
  category: 'By category',
  date: 'By date',
};

const GROUP_LABELS_ZH: Record<GroupBy, string> = {
  country: '按国家',
  city: '按城市',
  category: '按类别',
  date: '按日期',
};

function formatBytes(bytes = 0): string {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function Passport({
  save,
  suggestions,
  unescoCatalog = [],
  airportCatalog = [],
  dbStats,
  dbSyncing = false,
  onExportBackup,
  onImportBackup,
  onChangeRecord,
  onStart,
  onGoToMapLayer,
  onOpenVisited,
  onReplayStamp,
  onNote,
}: Props) {
  const { lang, zh, placeName, placeCity, placeCountry, categoryLabel } = useI18n();
  const [open, setOpen] = useState<string | null>(null);
  const [groupBy, setGroupBy] = useState<GroupBy>('country');
  const [collection, setCollection] = useState<CollectionView>('all');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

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
    const seen = new Map<string, { label: string; code: string; rawCountry: string }>();
    for (const r of records) {
      const geo = resolvePlaceGeo(r);
      const code = resolveCountryCode(r.countryCode || geo.countryCode, r.country || geo.country);
      const key = code || geo.country;
      if (geo.country && geo.country !== 'Unknown Country' && key && !seen.has(key)) {
        seen.set(key, {
          label: placeCountry({ ...r, country: geo.country, countryCode: code || geo.countryCode }),
          code,
          rawCountry: r.country || geo.country,
        });
      }
    }
    return [...seen.values()];
  }, [records, placeCountry]);

  return (
    <div className="pane">
      <div className="pane-inner">
        <div className="passport-cover">
          <div className="passport-cover-top">
            <span className="passport-seal">
              <BookMarked size={18} />
            </span>
            <LangSwitch />
          </div>
          <h1>{zh ? '探险家数字护照' : "Explorer's Passport"}</h1>
          <p className="passport-rank">
            {lv.title} · {zh ? `第 ${lv.level} 级` : `Level ${lv.level}`}
          </p>
          <div className="pc-stats">
            <div><b>{stats.places}</b><span>{zh ? '已解锁地点' : 'Places'}</span></div>
            <div><b>{stats.countries}</b><span>{zh ? '到访国家' : 'Countries'}</span></div>
            <div><b>{stats.unescoSites}</b><span>{zh ? '世界遗产' : 'UNESCO'}</span></div>
            <div><b>{stats.totalAirports}</b><span>{zh ? '全球机场' : 'Airports'}</span></div>
            <div><b>{tasks}</b><span>{zh ? '完成挑战' : 'Tasks'}</span></div>
            <div><b>{save.xp}</b><span>{zh ? '总经验 XP' : 'Total XP'}</span></div>
          </div>
        </div>

        {onOpenVisited && (
          <button type="button" className="passport-visited-banner" onClick={onOpenVisited}>
            <span className="pvb-icon">
              <Sparkles size={16} />
            </span>
            <span className="pvb-body">
              <b>{zh ? '录入你已经去过的地方 · 解锁地图迷雾' : 'Add Places You Have Already Visited'}</b>
              <span>
                {zh
                  ? '手动搜索或批量输入过往旅行足迹，直接驱散迷雾并加盖专属印章'
                  : 'Search or batch-add past trips to clear fog of war & collect stamps'}
              </span>
            </span>
            <ArrowUpRight size={15} className="pvb-arrow" />
          </button>
        )}

        {dbStats && (
          <div className="db-vault-card">
            <div className="db-vault-main">
              <span className="db-vault-icon">
                <Database size={16} />
              </span>
              <div className="db-vault-copy">
                <div className="db-vault-title-row">
                  <b>{zh ? '本地 SQLite 数据库存储' : 'Local SQLite Database Vault'}</b>
                  <span className="db-vault-pill">
                    {dbSyncing ? <Loader2 size={11} className="spin" /> : <CheckCircle2 size={11} />}
                    <span>
                      {dbSyncing
                        ? zh
                          ? '正在写入…'
                          : 'Saving…'
                        : `SQLite ${dbStats.sqliteVersion} · ${formatBytes(dbStats.sizeBytes)}`}
                    </span>
                  </span>
                </div>
                <p className="db-vault-sub">
                  {zh
                    ? `探索足迹、印章、打卡原图 (${dbStats.photosCount}) 与任务缓存 (${dbStats.cacheCount}) 已自动持久化于 ${dbStats.dbPath}，换浏览器或清缓存不丢档。`
                    : `Stamps, full-res photos (${dbStats.photosCount}) & quest cache (${dbStats.cacheCount}) persist locally in ${dbStats.dbPath} across browsers.`}
                </p>
              </div>
            </div>
            {(onExportBackup || onImportBackup) && (
              <div className="db-vault-actions">
                {onExportBackup && (
                  <button type="button" className="btn btn-sm btn-ghost" onClick={onExportBackup}>
                    <Download size={13} />
                    <span>{zh ? '导出备份' : 'Export Backup'}</span>
                  </button>
                )}
                {onImportBackup && (
                  <>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload size={13} />
                      <span>{zh ? '导入恢复' : 'Import Backup'}</span>
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".json,application/json"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        void file
                          .text()
                          .then((txt) => onImportBackup(JSON.parse(txt)))
                          .catch(() =>
                            onNote(zh ? '无法读取该备份 JSON 文件' : 'Could not parse backup JSON file', true)
                          );
                      }}
                    />
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* World Collection Atlas */}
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

          {/* Card 3: Major Civil Commercial Airports */}
          <div className="atlas-card">
            <div className="atlas-banner airports">
              <span className="atlas-banner-badge">{zh ? '民航飞行志' : 'Civil Flight Log'}</span>
              <Plane size={54} className="atlas-banner-art" />
            </div>
            <div className="atlas-body">
              <div className="atlas-metric"><span>{zh ? '大型民用机场' : 'Major Civil Hubs'}</span><b>{stats.totalAirports}</b></div>
              <div className="atlas-metric">
                <span>{zh ? '全球枢纽图鉴' : 'World Hub Catalog'}</span>
                <b>{stats.totalAirports}{airportCatalog.length ? ` / ${airportCatalog.length}` : ''}</b>
              </div>
              <div className="atlas-metric"><span>{zh ? '通航国家/地区' : 'Hub Nations'}</span><b>{stats.airportCountries}</b></div>
            </div>
            <button className="atlas-cta" onClick={() => onGoToMapLayer('airport')}>
              <span>{zh ? '前往民航机场地图' : 'Go to Airports Map'}</span>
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
            <h3 className="filter-heading">{zh ? '已收集国家与地区旗帜' : 'Flags collected'}</h3>
            <div className="flag-strip">
              {countryFlags.map(({ label, code, rawCountry }) => (
                <span key={`${code}-${label}`} className="flag-chip">
                  <CountryFlag code={code} country={rawCountry} width={20} />
                  {code && <span className="flag-iso">{code}</span>}
                  <span>{label}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Collection switcher: All | UNESCO | Airports */}
        <div className="seg-control" style={{ marginBottom: 14 }}>
          <button className={collection === 'all' ? 'on' : ''} onClick={() => setCollection('all')}>
            <span>{zh ? `全部印章 (${records.length})` : `All Stamps (${records.length})`}</span>
          </button>
          <button className={collection === 'unesco' ? 'on' : ''} onClick={() => setCollection('unesco')}>
            <Landmark size={13} />
            <span>
              {zh
                ? `世界遗产 (${stats.unescoSites}/${unescoCatalog.length || stats.unescoSites})`
                : `UNESCO (${stats.unescoSites}/${unescoCatalog.length || stats.unescoSites})`}
            </span>
          </button>
          <button className={collection === 'airport' ? 'on' : ''} onClick={() => setCollection('airport')}>
            <Plane size={13} />
            <span>
              {zh
                ? `全球机场 (${stats.totalAirports}/${airportCatalog.length || stats.totalAirports})`
                : `Airports (${stats.totalAirports}/${airportCatalog.length || stats.totalAirports})`}
            </span>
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
                    ? '在全球任意地点完成主线探索挑战，或直接录入你已去过的地方，即可将专属印章收入护照。'
                    : 'Unlock a location on the map or log places you have already visited to press stamps into your passport.'}
            </p>
            {onOpenVisited && (
              <button type="button" className="btn btn-gold btn-sm" style={{ marginTop: 12 }} onClick={onOpenVisited}>
                <Sparkles size={13} />
                <span>{zh ? '手动录入已去过的地方' : 'Log Visited Places'}</span>
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="seg-control" style={{ marginBottom: 14 }}>
              {(['country', 'city', 'category', 'date'] as GroupBy[]).map((g) => (
                <button key={g} className={groupBy === g ? 'on' : ''} onClick={() => setGroupBy(g)}>
                  <span>{zh ? GROUP_LABELS_ZH[g] : GROUP_LABELS_EN[g]}</span>
                </button>
              ))}
            </div>

            {groups.map(([label, rs]) => {
              const firstGeo = rs[0] ? resolvePlaceGeo(rs[0]) : null;
              const groupIso =
                groupBy === 'country' && rs[0]
                  ? resolveCountryCode(rs[0].countryCode || firstGeo?.countryCode, rs[0].country || firstGeo?.country)
                  : '';
              return (
                <div key={label}>
                  <div className="group-label">
                    {groupBy === 'country' && rs[0] && (
                      <CountryFlag code={groupIso} country={rs[0].country || firstGeo?.country} width={18} />
                    )}
                    <span>{label} ({rs.length})</span>
                  </div>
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
                          title={`${dispName} · ${dispCity}, ${dispCountry}`}
                        >
                          <Stamp
                            placeId={r.placeId}
                            category={r.category}
                            name={dispName}
                            nameZh={r.nameZh}
                            city={r.city || geo.city}
                            countryCode={resolveCountryCode(r.countryCode || geo.countryCode, r.country || geo.country)}
                            iata={r.iata}
                            unescoRef={r.unescoRef}
                            lat={r.lat}
                            lng={r.lng}
                            size={96}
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
              );
            })}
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
                    <span style={{ opacity: 0.72, filter: 'saturate(0.75)' }}>
                      <PlaceQIcon place={s} size={28} />
                    </span>
                    <span>{s.iata ? `${s.iata} · ${dispName}` : dispName}</span>
                    {sub && <i style={{ fontSize: 12, opacity: 0.78, fontStyle: 'normal' }}>{sub}</i>}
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
