import test from 'node:test';
import assert from 'node:assert/strict';
import { validateFeedback, saveFeedback, listFeedback, updateFeedback, cleanupFeedback } from '../lib/feedback.js';
import { recordEvent, eventSummary, EVENTS } from '../lib/events.js';
import { adminLogoutAll, adminSetup, adminLogin, adminAuth, setupRecord, computeStats } from '../lib/admin.js';
import { InputError } from '../lib/validate.js';
import { memoryStore } from '../lib/store.js';

test('prigovor: provjera unosa, čišćenje i ograničenja', () => {
  assert.throws(() => validateFeedback({ msg: 'ne' }), InputError);
  assert.throws(() => validateFeedback(null), InputError);
  assert.equal(validateFeedback({ msg: 'Ne radi mi obavijest', hp: 'robot' }), null); // honeypot
  const f = validateFeedback({ type: 'bug', msg: '  Ne radi <script>alert(1)</script> karta\u0000\n\n\n\nkraj  ', contact: 'a@b.hr', ctx: { tab: 'map', push: 1, cities: 999, ua: 'x'.repeat(500), v: 'ide', evil: 'x' } });
  assert.equal(f.type, 'bug'); assert.ok(!/[<>\u0000]/.test(f.msg)); assert.ok(!f.msg.includes('\n\n\n'));
  assert.equal(f.ctx.cities, 50); assert.equal(f.ctx.ua.length, 160); assert.equal(f.ctx.tab, 'map'); assert.ok(!('evil' in f.ctx));
  assert.equal(validateFeedback({ type: 'nesto', msg: 'ok poruka ovdje' }).type, 'other');
  assert.equal(validateFeedback({ msg: 'x'.repeat(5000) }).msg.length, 1000);
});

test('prigovor: spremanje, popis, označavanje riješenim, brisanje, dnevno ograničenje, čišćenje', async () => {
  const store = memoryStore(); const now = new Date('2026-11-29T10:00:00Z');
  const id = await saveFeedback(store, validateFeedback({ msg: 'Karta ne prikazuje Zagreb' }), now);
  await saveFeedback(store, validateFeedback({ msg: 'Druga prijava za provjeru' }), new Date(now.getTime() + 1000));
  let l = await listFeedback(store); assert.equal(l.items.length, 2); assert.equal(l.counts.new, 2); assert.ok(l.items[0].at > l.items[1].at);
  assert.equal(await updateFeedback(store, id, 'done'), true);
  l = await listFeedback(store); assert.deepEqual(l.counts, { new: 1, done: 1 });
  assert.equal((await listFeedback(store, { status: 'done' })).items.length, 1);
  await assert.rejects(() => updateFeedback(store, '../../x', 'delete'), InputError);
  await assert.rejects(() => updateFeedback(store, id, 'nesto'), InputError);
  await cleanupFeedback(store, new Date('2026-12-31T10:00:00Z')); // riješeni stariji od 30 dana brišu se
  assert.equal((await listFeedback(store)).items.length, 1);
  assert.equal(await updateFeedback(store, id, 'delete'), false);
  for (let i = 0; i < 300; i++) await store.setJSON('stats/fbday/2026-11-29', { n: 300 });
  await assert.rejects(() => saveFeedback(store, validateFeedback({ msg: 'previše danas' }), now), InputError);
});

test('događaji: samo dopuštena imena, gradovi samo za pretrage, ograničen broj ključeva, sažetak', async () => {
  const store = memoryStore(); const now = new Date('2026-11-29T10:00:00Z');
  assert.equal(await recordEvent(store, { name: 'hack' }, now), false);
  for (const n of ['tab_map', 'tab_map', 'map_search']) await recordEvent(store, { name: n, city: n === 'map_search' ? 'Rijeka' : undefined }, now);
  await recordEvent(store, { name: 'map_search', city: '<b>zlo</b>' }, now); // neispravan grad se ne bilježi
  await recordEvent(store, { name: 'tab_main', city: 'Zagreb' }, now); // grad se ignorira osim za pretrage
  const s = await eventSummary(store, 3, now);
  assert.equal(s.names.tab_map, 2); assert.equal(s.names.map_search, 2); assert.deepEqual(s.mapSearches, [{ city: 'Rijeka', count: 1 }]);
  assert.ok(EVENTS.has('push_on'));
  for (let i = 0; i < 400; i++) await recordEvent(store, { name: 'city_added', city: `Grad${'abcdefghij'[i % 10]}${'abcdefghij'[Math.floor(i / 10) % 10]}${'abcdefghij'[Math.floor(i / 100)]}` }, now);
  const day = await store.getJSON('stats/ev/2026-11-29'); assert.ok(Object.keys(day).length <= 300);
});

test('odjava sa svih uređaja poništava sve prijave; statistika ima prigovore i događaje', async () => {
  const store = memoryStore(); const IP = '5.5.5.5', PW = 'ovo-je-dobra-lozinka-42';
  await store.setJSON('admin/setup', setupRecord('kod123456789012345678901')); await adminSetup(store, IP, { code: 'kod123456789012345678901', password: PW });
  const a = await adminLogin(store, IP, { password: PW }), b = await adminLogin(store, IP, { password: PW });
  assert.equal(await adminLogoutAll(store), 2);
  assert.equal(await adminAuth(store, a.token), false); assert.equal(await adminAuth(store, b.token), false);
  await saveFeedback(store, validateFeedback({ msg: 'Prijava za statistiku' }));
  await recordEvent(store, { name: 'tab_map' });
  const st = await computeStats(store);
  assert.equal(st.feedback.new, 1); assert.equal(st.events.names.tab_map, 1);
});
