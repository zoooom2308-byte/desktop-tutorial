// Anonimni brojači korištenja: samo ime događaja (i grad za pretrage karte), bez identifikatora. Poštuje "Do Not Track" i "Global Privacy Control".
const API = (globalThis.NR_CONFIG?.api ?? '/api').replace(/\/$/, '');
const optedOut = () => navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true;
export function track(name, city) {
  if (optedOut()) return;
  try { fetch(`${API}/event`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(city ? { name, city } : { name }), keepalive: true }).catch(() => {}); } catch { /* */ }
}
