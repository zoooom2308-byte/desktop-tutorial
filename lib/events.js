import { zagrebYmd, addDaysYmd } from './time.js';

// Anonimni brojači pregleda (bez identifikatora): što ljudi koriste, ne tko. Samo ime događaja i (za pretrage karte) naziv grada.
export const EVENTS = new Set(['tab_main', 'tab_map', 'map_search', 'city_added', 'notice_click', 'push_on', 'install', 'feedback_open', 'feedback_sent', 'diag_run']);
const MAX_KEYS_PER_DAY = 300;
const cityOk = (c) => typeof c === 'string' && /^[\p{L}][\p{L} .'’-]{1,39}$/u.test(c.trim());

export async function recordEvent(store, { name, city } = {}, now = new Date()) {
  if (!EVENTS.has(name)) return false;
  const key = `stats/ev/${zagrebYmd(now)}`;
  const cur = (await store.getJSON(key)) ?? {};
  const keys = [name];
  if ((name === 'map_search' || name === 'city_added') && cityOk(city)) keys.push(`${name}:${city.trim()}`);
  for (const k of keys) {
    if (!(k in cur) && Object.keys(cur).length >= MAX_KEYS_PER_DAY) continue; // zaštita od punjenja baze
    cur[k] = (cur[k] ?? 0) + 1;
  }
  await store.setJSON(key, cur);
  return true;
}

export async function eventSummary(store, days = 14, now = new Date()) {
  const today = zagrebYmd(now), totals = {}, perDay = [];
  for (let i = days - 1; i >= 0; i--) {
    const ymd = addDaysYmd(today, -i);
    const d = (await store.getJSON(`stats/ev/${ymd}`)) ?? {};
    const row = { date: ymd };
    for (const [k, n] of Object.entries(d)) { totals[k] = (totals[k] ?? 0) + n; if (!k.includes(':')) row[k] = n; }
    perDay.push(row);
  }
  const cities = (prefix) => Object.entries(totals).filter(([k]) => k.startsWith(prefix + ':')).map(([k, n]) => ({ city: k.slice(prefix.length + 1), count: n })).sort((a, b) => b.count - a.count).slice(0, 15);
  const names = Object.fromEntries([...EVENTS].map((e) => [e, totals[e] ?? 0]));
  return { names, mapSearches: cities('map_search'), citiesAdded: cities('city_added'), perDay };
}

export async function cleanupEvents(store, now = new Date()) {
  const old = addDaysYmd(zagrebYmd(now), -120);
  for (const k of await store.list('stats/ev/')) if (k.slice('stats/ev/'.length) < old) await store.del(k);
}
