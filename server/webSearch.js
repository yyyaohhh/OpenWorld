/**
 * Universal Live Web Search Grounding for ALL AI Providers & Local LLMs.
 *
 * Queries public, documented JSON search APIs in parallel (Wikipedia full-text search,
 * Wikivoyage travel guides, Wikidata official websites/facts, DuckDuckGo Instant Answer JSON,
 * plus optional Tavily / SearXNG if configured) so every model — OpenAI, DeepSeek, Gemini,
 * Qwen, OpenRouter, Groq, Ollama, LM Studio — receives verified real-time web context and
 * clickable source citations without requiring a separate search API key.
 */

import { dbCacheGet, dbCacheSet } from './db.js';

const UA = 'TerraIncognita/1.0 (https://github.com/yyyaohhh/Terra-Incognita)';

const searchCache = new Map();
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

function stripHtml(raw = '') {
  return String(raw || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchJson(url, options = {}, timeoutMs = 4500) {
  const res = await fetch(url, {
    ...options,
    headers: {
      'User-Agent': UA,
      Accept: 'application/json',
      ...(options.headers || {}),
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/**
 * Search Wikipedia or Wikivoyage via MediaWiki's documented JSON API and return top extracts + URLs.
 */
async function searchMediaWiki({ host, query, limit = 2 }) {
  if (!query.trim()) return [];
  const searchUrl =
    `https://${host}/w/api.php?action=query&list=search` +
    `&srsearch=${encodeURIComponent(query)}&srlimit=${limit}&utf8=1&format=json`;
  const searchData = await fetchJson(searchUrl);
  const hits = searchData?.query?.search || [];
  if (!hits.length) return [];

  const pageIds = hits.map((h) => h.pageid).filter(Boolean).join('|');
  if (!pageIds) return [];

  const detailUrl =
    `https://${host}/w/api.php?action=query&pageids=${encodeURIComponent(pageIds)}` +
    `&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exchars=750&format=json`;
  const detailData = await fetchJson(detailUrl);
  const pages = detailData?.query?.pages || {};

  const results = [];
  for (const h of hits) {
    const p = pages[h.pageid];
    if (!p) continue;
    const text = stripHtml(p.extract || h.snippet || '');
    const uri = p.fullurl || `https://${host}/?curid=${h.pageid}`;
    if (text.length >= 40 && uri) {
      results.push({
        title: `${p.title} — ${host.includes('wikivoyage') ? 'Wikivoyage' : 'Wikipedia'}`,
        uri,
        snippet: text.slice(0, 750),
      });
    }
  }
  return results;
}

/**
 * Query DuckDuckGo's documented Instant Answer JSON API (`format=json`, zero HTML scraping).
 */
async function searchDuckDuckGoInstant(query) {
  if (!query.trim()) return [];
  const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;
  const data = await fetchJson(url, {}, 3800);
  const out = [];
  if (data?.AbstractText && data?.AbstractURL) {
    out.push({
      title: data.Heading ? `${data.Heading} (${data.AbstractSource || 'Web'})` : data.AbstractURL,
      uri: data.AbstractURL,
      snippet: stripHtml(data.AbstractText).slice(0, 650),
    });
  }
  if (Array.isArray(data?.Results)) {
    for (const r of data.Results.slice(0, 2)) {
      if (r?.FirstURL && r?.Text) {
        out.push({
          title: stripHtml(r.Text).slice(0, 70),
          uri: r.FirstURL,
          snippet: stripHtml(r.Text).slice(0, 400),
        });
      }
    }
  }
  return out;
}

/**
 * Query Wikidata's public API for official landmark website URL (P856) and structured description.
 */
async function searchWikidataOfficial(query, lang = 'en') {
  if (!query.trim()) return [];
  const l = lang === 'zh' ? 'zh' : 'en';
  const searchUrl =
    `https://www.wikidata.org/w/api.php?action=wbsearchentities` +
    `&search=${encodeURIComponent(query)}&language=${l}&limit=1&format=json`;
  const s = await fetchJson(searchUrl, {}, 3800);
  const hit = s?.search?.[0];
  if (!hit?.id) return [];

  const entityUrl =
    `https://www.wikidata.org/w/api.php?action=wbgetentities` +
    `&ids=${encodeURIComponent(hit.id)}&props=claims|descriptions|labels&languages=zh|en&format=json`;
  const eData = await fetchJson(entityUrl, {}, 3800);
  const ent = eData?.entities?.[hit.id];
  if (!ent) return [];

  const officialSite = ent?.claims?.P856?.[0]?.mainsnak?.datavalue?.value;
  const inception = ent?.claims?.P571?.[0]?.mainsnak?.datavalue?.value?.time;
  const unesco = ent?.claims?.P757?.[0]?.mainsnak?.datavalue?.value;
  const iata = ent?.claims?.P238?.[0]?.mainsnak?.datavalue?.value;

  const label = ent?.labels?.[l]?.value || ent?.labels?.en?.value || hit.label || query;
  const desc = ent?.descriptions?.[l]?.value || ent?.descriptions?.en?.value || '';

  const facts = [];
  if (desc) facts.push(desc);
  if (inception) facts.push(`Inception/Founded: ${String(inception).replace(/^\+/, '').slice(0, 10)}`);
  if (unesco) facts.push(`UNESCO World Heritage ID: ${unesco}`);
  if (iata) facts.push(`IATA Airport Code: ${iata}`);

  const out = [];
  if (officialSite && typeof officialSite === 'string' && /^https?:\/\//i.test(officialSite)) {
    out.push({
      title: `${label} — Official Website`,
      uri: officialSite,
      snippet: facts.join(' · ') || label,
    });
  } else if (facts.length > 0) {
    out.push({
      title: `${label} — Wikidata`,
      uri: `https://www.wikidata.org/wiki/${hit.id}`,
      snippet: facts.join(' · '),
    });
  }
  return out;
}

/**
 * Optional Tavily or SearXNG JSON search if configured in .env.
 */
async function searchOptionalWebApi(query) {
  const tavilyKey = String(process.env.TAVILY_API_KEY || '').trim();
  if (tavilyKey) {
    const data = await fetchJson(
      'https://api.tavily.com/search',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ api_key: tavilyKey, query, max_results: 4 }),
      },
      5000
    );
    return (data?.results || [])
      .filter((r) => r?.url && r?.content)
      .map((r) => ({
        title: String(r.title || r.url).slice(0, 90),
        uri: r.url,
        snippet: stripHtml(r.content).slice(0, 650),
      }));
  }

  const searxUrl = String(process.env.SEARXNG_URL || '').trim().replace(/\/+$/, '');
  if (searxUrl) {
    const data = await fetchJson(
      `${searxUrl}/search?q=${encodeURIComponent(query)}&format=json`,
      {},
      4500
    );
    return (data?.results || [])
      .slice(0, 4)
      .filter((r) => r?.url && r?.content)
      .map((r) => ({
        title: String(r.title || r.url).slice(0, 90),
        uri: r.url,
        snippet: stripHtml(r.content).slice(0, 650),
      }));
  }

  return [];
}

/**
 * Run parallel live web searches for a real-world place and return consolidated snippets + source links.
 */
export async function searchWebForPlace(place, lang = 'en') {
  const nameEn = String(place?.name || '').trim();
  const nameLocal = lang === 'zh' ? String(place?.nameZh || nameEn).trim() : nameEn;
  const loc = [place?.city, place?.country]
    .filter((v) => v && v !== 'Unknown City' && v !== 'Unknown Country')
    .join(' ');

  const cacheKey = `${lang}:${place?.placeId || ''}:${nameEn}:${loc}`;
  const hit = searchCache.get(cacheKey);
  if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
    return hit.value;
  }
  const dbHit = dbCacheGet('web_search', cacheKey);
  if (dbHit) {
    searchCache.set(cacheKey, { at: Date.now(), value: dbHit });
    return dbHit;
  }

  const primaryQuery = [nameLocal, loc].filter(Boolean).join(' ');
  const enQuery = [nameEn, loc].filter(Boolean).join(' ');

  const tasks = [
    searchOptionalWebApi(`${primaryQuery} history architecture`),
    searchMediaWiki({
      host: lang === 'zh' ? 'zh.wikipedia.org' : 'en.wikipedia.org',
      query: primaryQuery || nameLocal,
      limit: 2,
    }),
    lang === 'zh' && enQuery
      ? searchMediaWiki({ host: 'en.wikipedia.org', query: enQuery, limit: 2 })
      : Promise.resolve([]),
    searchMediaWiki({
      host: lang === 'zh' ? 'zh.wikivoyage.org' : 'en.wikivoyage.org',
      query: primaryQuery || enQuery,
      limit: 1,
    }),
    searchWikidataOfficial(nameLocal || nameEn, lang),
    searchDuckDuckGoInstant(enQuery || primaryQuery),
  ];

  const settled = await Promise.allSettled(tasks);
  const rawItems = [];
  for (const s of settled) {
    if (s.status === 'fulfilled' && Array.isArray(s.value)) {
      rawItems.push(...s.value);
    }
  }

  const seenUris = new Set();
  const deduped = [];
  for (const item of rawItems) {
    if (!item?.uri || seenUris.has(item.uri)) continue;
    seenUris.add(item.uri);
    deduped.push(item);
    if (deduped.length >= 6) break;
  }

  const contextText = deduped
    .map((r, idx) => `[Source ${idx + 1}] ${r.title} (${r.uri})\n${r.snippet}`)
    .join('\n\n');

  const sources = deduped.slice(0, 5).map(({ title, uri }) => ({ title, uri }));
  const value = { contextText, sources, grounded: sources.length > 0 };
  searchCache.set(cacheKey, { at: Date.now(), value });
  if (sources.length > 0) {
    dbCacheSet('web_search', cacheKey, value, CACHE_TTL_MS);
  }
  return value;
}
