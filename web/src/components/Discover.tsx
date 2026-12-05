import { useEffect, useState } from 'react';
import { ArrowRight, Clock, Compass, RefreshCw, Sparkles, Zap } from 'lucide-react';
import type { Place, Save } from '../types';
import { BUCKETS, INTERESTS } from '../constants';
import { recommend } from '../api';
import { resolvePlaceGeo } from '../store';
import { prettyDistance } from '../lib/geo';
import { LangSwitch, useI18n } from '../i18n';
import { PlaceQIcon } from '../lib/mapIcons';
import CountryFlag, { resolveCountryCode } from './CountryFlag';

type Pick_ = Place & { bucket: string; hook: string; reason: string; minutes: number };

type Props = {
  at: { lat: number; lng: number };
  save: Save;
  onStart: (place: Place) => void;
  onInterests: (next: string[]) => void;
  onMinutes: (n: number) => void;
  onNote: (m: string, warn?: boolean) => void;
};

export default function Discover({ at, save, onStart, onInterests, onMinutes, onNote }: Props) {
  const { lang, zh, placeName, placeCity, placeCountry, interestLabel } = useI18n();
  const [picks, setPicks] = useState<Pick_[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [origin, setOrigin] = useState<string>('');

  const fetchPicks = async () => {
    setBusy(true);
    try {
      const out = await recommend(
        at.lat,
        at.lng,
        Object.keys(save.records),
        {
          interests: save.interests,
          minutes: save.minutes,
          history: Object.values(save.records).map((r) => r.name),
        },
        lang
      );
      setPicks(out.picks as Pick_[]);
      setOrigin(out.origin || '');
      if (out.note) onNote(out.note);
    } catch (e) {
      onNote((e as Error).message || (zh ? '无法获取探索推荐' : 'Could not fetch recommendations'), true);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    void fetchPicks();
  }, [at.lat, at.lng, lang]);

  const toggle = (i: string) =>
    onInterests(save.interests.includes(i) ? save.interests.filter((x) => x !== i) : [...save.interests, i]);

  const byBucket = BUCKETS.map((b) => ({
    ...b,
    items: (picks || []).filter((p) => p.bucket === b.id),
  })).filter((b) => b.items.length);

  return (
    <div className="pane">
      <div className="pane-inner">
        <div className="pane-head">
          <div className="pane-head-top">
            <h1>{zh ? '发现下一站秘境' : 'Discover Next Ground'}</h1>
            <LangSwitch />
          </div>
          <p className="muted" style={{ margin: '4px 0 0' }}>
            {zh
              ? '基于你当前位置或地图视野，从真实地理库中为你定制下一处未解锁坐标。'
              : 'Real places around your position or map view, curated for your exploration style.'}
          </p>
        </div>

        <h3 className="filter-heading">{zh ? '探索偏好（可多选）' : 'Interests'}</h3>
        <div className="interest-row" style={{ marginTop: 8 }}>
          {INTERESTS.map((i) => (
            <button key={i} className={`interest ${save.interests.includes(i) ? 'on' : ''}`} onClick={() => toggle(i)}>
              {interestLabel(i)}
            </button>
          ))}
        </div>

        <h3 className="filter-heading">{zh ? '可用探索时长' : 'Available time'}</h3>
        <div className="seg-control" style={{ marginTop: 8, marginBottom: 14, maxWidth: 420 }}>
          {[20, 30, 60, 120].map((m) => (
            <button key={m} type="button" className={save.minutes === m ? 'on' : ''} onClick={() => onMinutes(m)}>
              {zh ? (m < 60 ? `${m} 分钟` : `${m / 60} 小时`) : m < 60 ? `${m} min` : `${m / 60} hr`}
            </button>
          ))}
        </div>

        <button className="btn btn-sm" style={{ marginBottom: 18 }} disabled={busy} onClick={fetchPicks}>
          <RefreshCw size={13} className={busy ? 'spin' : ''} />{' '}
          {busy ? (zh ? '正在扫描周边区域…' : 'Scanning region…') : zh ? '刷新推荐地点' : 'Refresh recommendations'}
        </button>

        {busy && !picks && (
          <div className="loader">
            <Sparkles size={20} color="var(--gold)" />
            <div className="dots"><i /><i /><i /></div>
            <div className="tiny faint">{zh ? '正在检索该区域的真实探索坐标…' : 'Reading real places around this region…'}</div>
          </div>
        )}

        {picks && picks.length === 0 && (
          <div className="empty">
            <Compass size={28} />
            <h3>{zh ? '附近已全部解锁' : 'Nothing left nearby'}</h3>
            <p className="tiny">
              {zh
                ? '当前范围内的地点都已被你点亮。前往世界地图平移或搜索新城市，开拓未知版图吧。'
                : 'Everything within range is already unlocked. Pan or search any city on the World map to explore somewhere new.'}
            </p>
          </div>
        )}

        {byBucket.map((b) => (
          <div key={b.id}>
            <div className="group-label">{zh ? b.labelZh : b.label}</div>
            {b.items.map((p) => {
              const geo = resolvePlaceGeo(p);
              const iso = resolveCountryCode(p.countryCode || geo.countryCode, p.country || geo.country);
              const dispCity = placeCity({ ...p, city: geo.city });
              const dispCountry = placeCountry({ ...p, country: geo.country, countryCode: iso || geo.countryCode });
              const loc = [dispCity, dispCountry]
                .filter(
                  (v, i, a) =>
                    v &&
                    v !== 'Unknown City' &&
                    v !== 'Unknown Country' &&
                    v !== '未知城市' &&
                    v !== '未知国家' &&
                    a.indexOf(v) === i
                )
                .join(zh ? ' · ' : ', ');
              return (
                <div
                  key={p.placeId}
                  className="rec rec-card"
                  onClick={() => onStart(p)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && onStart(p)}
                >
                  <span className="rec-thumb">
                    {p.photo
                      ? <img src={`/api/places/photo?name=${encodeURIComponent(p.photo)}&w=200`} alt="" loading="lazy" />
                      : <PlaceQIcon place={p} size={38} />}
                  </span>
                  <span className="rec-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <h4>{placeName(p)}</h4>
                      {loc && (
                        <span className="tiny faint" style={{ whiteSpace: 'nowrap', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                          {iso && <CountryFlag code={iso} country={p.country || geo.country} width={14} />}
                          <span>{loc}</span>
                        </span>
                      )}
                    </div>
                    {p.hook && <span className="rec-hook">{p.hook}</span>}
                    {p.reason && <span className="rec-why">{p.reason}</span>}
                    <span className="rec-foot" style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                        {p.distance != null && <span>{prettyDistance(p.distance, lang)}</span>}
                        <span>
                          <Clock size={10} style={{ verticalAlign: -1 }} /> {p.minutes} {zh ? '分钟' : 'min'}
                        </span>
                        <span style={{ color: 'var(--gold)', fontWeight: 600 }}>
                          <Zap size={10} style={{ verticalAlign: -1 }} /> ~{90 + p.minutes} XP
                        </span>
                      </span>
                      <span className="start-cta">
                        {zh ? '开启探索' : 'Start Quest'} <ArrowRight size={11} />
                      </span>
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
        ))}

        <p className="tiny faint" style={{ marginTop: 20, borderTop: '1px solid var(--line)', paddingTop: 12 }}>
          {zh
            ? '地点数据由 Google Places 实时提供，所有推荐坐标均为真实存在的地理实体，绝不由 AI 虚构。'
            : 'Place data powered by Google Places. Destinations are fetched live around your position or map view and never invented by AI.'}
        </p>

        {origin === 'distance-only' && (
          <p className="tiny faint" style={{ marginTop: 10 }}>
            {zh
              ? '当前按距离与类别排序，在顶部 AI 设置或 .env 中配置任意 AI 接口或本地大模型可启用个性化推荐语。'
              : 'Sorted by proximity and category. Configure any AI API key or local LLM in AI Settings (or .env) for tailored hooks.'}
          </p>
        )}
      </div>
    </div>
  );
}
