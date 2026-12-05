import { useEffect, useState } from 'react';
import { ArrowRight, Clock, Compass, Flower2, Landmark, MapPin, Plane, RefreshCw, ScrollText, Sparkles, Trees, Waves, Zap } from 'lucide-react';
import type { Place, Save } from '../types';
import { BUCKETS, INTERESTS } from '../constants';
import { recommend } from '../api';
import { resolvePlaceGeo } from '../store';
import { prettyDistance } from '../lib/geo';
import { LangSwitch, useI18n } from '../i18n';

const CATEGORY_ICON: Record<string, typeof MapPin> = {
  history: Landmark,
  culture: ScrollText,
  nature: Trees,
  sacred: Flower2,
  landmark: Waves,
  airport: Plane,
};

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
            <span className="eyebrow">{zh ? '全球智能探索推荐' : 'Worldwide recommendations'}</span>
            <LangSwitch />
          </div>
          <h1>{zh ? '发现' : 'Discover'}</h1>
          <p className="muted tiny" style={{ margin: 0 }}>
            {zh
              ? '基于你当前位置或地图视野，从 Google Places 真实地理库中为你定制下一站未解锁秘境。'
              : 'Real places around your position or map view from Google Places, curated for your interests.'}
          </p>
        </div>

        <span className="eyebrow">{zh ? '你的探索偏好' : 'What are you into'}</span>
        <div className="interest-row" style={{ marginTop: 8 }}>
          {INTERESTS.map((i) => (
            <button key={i} className={`interest ${save.interests.includes(i) ? 'on' : ''}`} onClick={() => toggle(i)}>
              {interestLabel(i)}
            </button>
          ))}
        </div>

        <span className="eyebrow">{zh ? '可用探索时长' : 'How long have you got'}</span>
        <div className="interest-row" style={{ marginTop: 8 }}>
          {[20, 30, 60, 120].map((m) => (
            <button key={m} className={`interest ${save.minutes === m ? 'on' : ''}`} onClick={() => onMinutes(m)}>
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
              const dispCity = placeCity({ ...p, city: geo.city });
              const dispCountry = placeCountry({ ...p, country: geo.country, countryCode: geo.countryCode });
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
                      : (() => { const I = CATEGORY_ICON[p.category || ''] || MapPin; return <I size={20} />; })()}
                  </span>
                  <span className="rec-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
                      <h4>{placeName(p)}</h4>
                      {loc && <span className="tiny faint" style={{ whiteSpace: 'nowrap' }}>{loc}</span>}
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
              ? '当前按距离与类别排序 —— 在 .env 中配置 GEMINI_API_KEY 可启用 AI 个性化探索推荐语。'
              : 'Sorted by proximity & category — add GEMINI_API_KEY in .env for AI-personalised itinerary hooks.'}
          </p>
        )}
      </div>
    </div>
  );
}
