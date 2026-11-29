import { zagrebYmd } from './time.js';
import { InputError } from './validate.js';

// Prigovori korisnika: tekst se čuva kao običan tekst i prikazuje samo kao tekst. Nije povezan s pretplatom ni adresom.
const TYPES = new Set(['bug', 'idea', 'other']);
const clean = (s, max) => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f<>]/g, ' ').replace(/\r\n?/g, '\n').replace(/\n{3,}/g, '\n\n').trim().slice(0, max);
const DAY_LIMIT = 300;

export function validateFeedback(body) {
  if (!body || typeof body !== 'object') throw new InputError('Neispravan zahtjev');
  if (body.hp) return null; // zamka za robote: tiho prihvaćamo i odbacujemo
  const msg = clean(body.msg, 1000);
  if (msg.length < 5) throw new InputError('Napiši barem nekoliko riječi.');
  const type = TYPES.has(body.type) ? body.type : 'other';
  const contact = clean(body.contact, 120).replace(/\s+/g, ' ');
  const c = body.ctx && typeof body.ctx === 'object' ? body.ctx : {};
  const ctx = {
    tab: c.tab === 'map' ? 'map' : 'main', push: !!c.push, standalone: !!c.standalone,
    cities: Math.max(0, Math.min(50, Number.isFinite(+c.cities) ? Math.trunc(+c.cities) : 0)),
    v: clean(c.v, 20), ua: clean(c.ua, 160), lang: clean(c.lang, 10),
  };
  return { type, msg, contact, ctx };
}

export async function saveFeedback(store, fb, now = new Date()) {
  const dayKey = `stats/fbday/${zagrebYmd(now)}`;
  const n = (await store.getJSON(dayKey))?.n ?? 0;
  if (n >= DAY_LIMIT) throw new InputError('Danas je primljeno previše prijava. Pokušaj sutra.');
  await store.setJSON(dayKey, { n: n + 1 });
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) => b.toString(16).padStart(2, '0')).join('');
  const id = `${now.toISOString().replace(/[-:.TZ]/g, '').slice(0, 17)}-${rand}`;
  await store.setJSON(`fb/${id}`, { id, at: now.toISOString(), status: 'new', ...fb });
  return id;
}

export async function listFeedback(store, { status = null, limit = 200 } = {}) {
  const all = (await store.listValues('fb/')).map(([, v]) => v).filter(Boolean);
  const counts = { new: all.filter((f) => f.status === 'new').length, done: all.filter((f) => f.status === 'done').length };
  const items = all.filter((f) => !status || f.status === status).sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, limit);
  return { counts, items };
}

export async function updateFeedback(store, id, action) {
  if (!/^[0-9]{17}-[a-f0-9]{8}$/.test(String(id))) throw new InputError('Neispravan zapis');
  const key = `fb/${id}`; const f = await store.getJSON(key);
  if (!f) return false;
  if (action === 'delete') await store.del(key);
  else if (action === 'done' || action === 'new') await store.setJSON(key, { ...f, status: action });
  else throw new InputError('Neispravna radnja');
  return true;
}

/** Riješeni prigovori brišu se nakon 30 dana, ostali nakon 180 (minimalno čuvanje podataka). */
export async function cleanupFeedback(store, now = new Date()) {
  for (const [k, f] of await store.listValues('fb/')) {
    const age = (now - new Date(f.at)) / 86400_000;
    if ((f.status === 'done' && age > 30) || age > 180) await store.del(k);
  }
  const old = zagrebYmd(new Date(now.getTime() - 3 * 86400_000));
  for (const k of await store.list('stats/fbday/')) if (k.slice('stats/fbday/'.length) < old) await store.del(k);
}
