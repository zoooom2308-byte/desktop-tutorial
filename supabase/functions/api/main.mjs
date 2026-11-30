import './env-shim.mjs';
import config from '../../../netlify/functions/config.mjs';
import geocode from '../../../netlify/functions/geocode.mjs';
import match from '../../../netlify/functions/match.mjs';
import subscribe from '../../../netlify/functions/subscribe.mjs';
import unsubscribe from '../../../netlify/functions/unsubscribe.mjs';
import testPush from '../../../netlify/functions/test-push.mjs';
import { openStore } from '../../../lib/store.js';
import { syncSources } from '../../../lib/sync.js';
import { runNotifications } from '../../../lib/notify.js';
import { loadActiveAnnouncements } from '../../../lib/sync.js';
import { isDp } from '../../../lib/region.js';
import { matchAnnouncement } from '../../../lib/match.js';
import { buildMapLinks } from '../../../lib/maps.js';
import { rateLimit } from '../../../lib/store.js';
import { adminConfigured, adminSetup, adminLogin, adminAuth, adminLogout, adminLogoutAll, computeStats } from '../../../lib/admin.js';
import { readJson, InputError } from '../../../lib/validate.js';
import { validateFeedback, saveFeedback, listFeedback, updateFeedback, cleanupFeedback } from '../../../lib/feedback.js';
import { recordEvent, cleanupEvents } from '../../../lib/events.js';
import { recordTick, recordSync, cleanupStats, freezeVisitors } from '../../../lib/stats.js';
import { zagrebYmd, addDaysYmd, zagrebToDate } from '../../../lib/time.js';

const ROUTES = { '/config': config, '/geocode': geocode, '/match': match, '/subscribe': subscribe, '/unsubscribe': unsubscribe, '/test-push': testPush };
// Dopuštena podrijetla (stranice koje smiju zvati API iz preglednika). Popis je u bazi (config/origins) da se domena može dodati bez nove objave.
const DEFAULT_ORIGINS = ['https://zoooom2308-byte.github.io'];
let originsCache = { at: 0, list: DEFAULT_ORIGINS };
async function allowedOrigins(store) {
  if (Date.now() - originsCache.at < 60_000) return originsCache.list;
  try { const v = await store.getJSON('config/origins'); originsCache = { at: Date.now(), list: Array.isArray(v?.list) && v.list.length ? v.list : DEFAULT_ORIGINS }; } catch { originsCache.at = Date.now(); }
  return originsCache.list;
}
const isLocal = (o) => /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
function makeCors(origin, allowed) {
  const ok = !!origin && (allowed.includes(origin) || isLocal(origin));
  const base = { 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type, authorization', 'access-control-max-age': '600', vary: 'Origin', 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' };
  if (ok) base['access-control-allow-origin'] = origin;
  return (res) => { const h = new Headers(res.headers); for (const [k, v] of Object.entries(base)) h.set(k, v); return new Response(res.body, { status: res.status, headers: h }); };
}

// Usporedba tajne bez curenja vremena (konstantno trajanje za jednake duljine).
function sameSecret(a, b) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let d = x.length ^ y.length;
  for (let i = 0; i < y.length; i++) d |= (x[i] ?? 0) ^ y[i];
  return d === 0;
}

Deno.serve(async (req) => {
  const origin = req.headers.get('origin');
  const withCors = makeCors(origin, await allowedOrigins(await openStore()));
  const text = (s, status) => withCors(new Response(JSON.stringify({ error: s }), { status, headers: { 'content-type': 'application/json' } }));
  if (req.method === 'OPTIONS') return withCors(new Response(null, { status: 204 }));
  const path = new URL(req.url).pathname.replace(/^\/(?:functions\/v1\/)?api/, '') || '/';
  // IP za ograničenja: cf-connecting-ip postavlja rub mreže (klijent ga ne može lažirati); lijevi dio x-forwarded-for klijent može upisati sam, pa se koristi samo zadnji (dodao ga je posrednik).
  const xff = (req.headers.get('x-forwarded-for') ?? '').split(',').map((x) => x.trim()).filter(Boolean);
  const ip = req.headers.get('cf-connecting-ip')?.trim() || xff[xff.length - 1] || 'unknown';
  try {
    if (path === '/tick') {
      const store = await openStore();
      const secret = (await store.getJSON('config/cron'))?.s;
      if (!secret || !sameSecret(req.headers.get('x-cron-secret') ?? '', secret)) return text('Zabranjeno', 401);
      const t0 = Date.now();
      const sync = await syncSources(store, { maxRequests: 40, maxMs: 50000 });
      const notify = await runNotifications(store);
      await recordSync(store, sync); await freezeVisitors(store); await cleanupStats(store); await cleanupFeedback(store); await cleanupEvents(store);
      await recordTick(store, { ms: Date.now() - t0, notify, requestsLeft: sync.requestsLeft });
      console.log('tick', JSON.stringify({ sync, notify }));
      return withCors(new Response(JSON.stringify({ sync, notify }), { headers: { 'content-type': 'application/json' } }));
    }
    if (path === '/feedback' && req.method === 'POST') {
      const store = await openStore();
      if (!(await rateLimit(store, ip, 'fb', 3, 600_000))) return text('Previše prijava. Pokušaj za nekoliko minuta.', 429);
      const fb = validateFeedback(await readJson(req, 4096));
      if (fb) { await saveFeedback(store, fb); await recordEvent(store, { name: 'feedback_sent' }); }
      return withCors(new Response(JSON.stringify({ ok: true }), { headers: { 'content-type': 'application/json' } }));
    }
    if (path === '/event' && req.method === 'POST') {
      const store = await openStore();
      if (!(await rateLimit(store, ip, 'ev', 60))) return text('Previše upita', 429);
      await recordEvent(store, await readJson(req, 512));
      return withCors(new Response(null, { status: 204 }));
    }
    if (path.startsWith('/admin/')) {
      const store = await openStore();
      const json = (data, status = 200) => withCors(new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } }));
      const bearer = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '');
      if (path === '/admin/status' && req.method === 'GET') return json({ configured: await adminConfigured(store) });
      if (path === '/admin/setup' && req.method === 'POST') { const r = await adminSetup(store, ip, await readJson(req, 2048)); return json(r.ok ? { ok: true } : { error: r.error }, r.ok ? 200 : r.status); }
      if (path === '/admin/login' && req.method === 'POST') { const r = await adminLogin(store, ip, await readJson(req, 2048)); return json(r.ok ? { ok: true, token: r.token, exp: r.exp } : { error: r.error }, r.ok ? 200 : r.status); }
      if (path === '/admin/logout' && req.method === 'POST') { await adminLogout(store, bearer); return json({ ok: true }); }
      if (path === '/admin/logout-all' && req.method === 'POST') { if (!(await adminAuth(store, bearer))) return json({ error: 'Nisi prijavljen.' }, 401); return json({ ok: true, sessions: await adminLogoutAll(store) }); }
      if (path === '/admin/feedback' && req.method === 'GET') { if (!(await adminAuth(store, bearer))) return json({ error: 'Nisi prijavljen.' }, 401); const st = new URL(req.url).searchParams.get('status'); return json(await listFeedback(store, { status: st === 'new' || st === 'done' ? st : null })); }
      if (path === '/admin/feedback/update' && req.method === 'POST') { if (!(await adminAuth(store, bearer))) return json({ error: 'Nisi prijavljen.' }, 401); const b = await readJson(req, 512); return json({ ok: await updateFeedback(store, b.id, b.action) }); }
      if (path === '/admin/stats' && req.method === 'GET') { if (!(await adminAuth(store, bearer))) return json({ error: 'Nisi prijavljen.' }, 401); return json(await computeStats(store)); }
      return json({ error: 'Nepoznata adresa' }, 404);
    }
    if (path === '/widget') {
      // Danas i sutra za jedan grad: za widget (Scriptable na iPhoneu) i druge male klijente
      const sp = new URL(req.url).searchParams;
      const region = sp.get('region'), city = (sp.get('city') ?? '').replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, 60);
      const parts = (sp.get('parts') ?? '').split(',').map((x) => x.replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, 60)).filter(Boolean).slice(0, 20);
      if (!isDp(region) || city.length < 2) return text('Neispravan upit', 400);
      const store = await openStore();
      if (!(await rateLimit(store, ip, 'widget', 40))) return text('Previše upita', 429);
      const now = new Date(), today = zagrebYmd(now), tomorrow = addDaysYmd(today, 1), limit = zagrebToDate(addDaysYmd(today, 2), '00:00');
      const entry = { kind: 'area', city, region, parts, strict: false };
      const hhmm = (d) => new Intl.DateTimeFormat('hr-HR', { timeZone: 'Europe/Zagreb', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(d);
      const items = (await loadActiveAnnouncements(store, now, [region])).filter((a) => new Date(a.start) < limit && matchAnnouncement(a, entry)).slice(0, 12).map((a) => {
        const l = buildMapLinks(a, entry).links[0], st = new Date(a.start), ymd = zagrebYmd(st);
        return { type: a.type, source: a.sourceName, day: ymd === today ? 'danas' : ymd === tomorrow ? 'sutra' : ymd, time: a.allDay ? 'cijeli dan' : `${hhmm(st)}–${hhmm(new Date(a.end))}`, where: l?.label ?? a.place ?? '', maps: l?.url ?? null };
      });
      await store.setJSON(`demand/${region}`, { at: now.toISOString() });
      return withCors(new Response(JSON.stringify({ updated: now.toISOString(), city, count: items.length, items }), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=300' } }));
    }
    if (path === '/places') {
      // Nazivi mjesta/dijelova grada koji se stvarno pojavljuju u aktualnim najavama regije (za izbor dijelova grada)
      const region = new URL(req.url).searchParams.get('region');
      if (!isDp(region)) return text('Nepoznato područje', 400);
      const store = await openStore();
      const names = new Set();
      for (const a of await loadActiveAnnouncements(store, new Date(Date.now() - 86400_000), [region])) {
        for (const n of String(a.place ?? '').split(/[,;]/)) { const t = n.replace(/[.]+$/, '').replace(/\s+/g, ' ').trim(); if (t && t.length <= 60) names.add(t); }
        if (a.areaIsStreet || /^naselja:/i.test(a.streets ?? '')) for (const n of String(a.streets).replace(/^naselja:\s*/i, '').split(/[,;]/)) { const t = n.trim(); if (t && t.length <= 60) names.add(t); }
      }
      return withCors(new Response(JSON.stringify({ places: [...names].sort((x, y) => x.localeCompare(y, 'hr')).slice(0, 200) }), { headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=300' } }));
    }
    const handler = ROUTES[path];
    if (!handler) return text('Nepoznata adresa', 404);
    return withCors(await handler(req, { ip }));
  } catch (e) {
    if (e instanceof InputError) return text(e.message, 400);
    console.error('greška', e?.stack || e);
    return text('Greška na serveru', 500);
  }
});
