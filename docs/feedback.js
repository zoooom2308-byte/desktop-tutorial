// Oblačić "Prijavi problem": poruka ide na admin stranicu. Ne šalje adrese ni pretplatu; tehnički podaci su neobavezni.
import { track } from './track.js';
const $ = (id) => document.getElementById(id);
const API = (globalThis.NR_CONFIG?.api ?? '/api').replace(/\/$/, '');

function context() {
  let cities = 0; try { cities = (JSON.parse(localStorage.getItem('nr.addresses')) ?? []).length; } catch { /* */ }
  return {
    tab: $('view-map')?.hidden === false ? 'map' : 'main',
    push: 'Notification' in window && Notification.permission === 'granted',
    standalone: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
    cities, v: String(globalThis.NR_CONFIG?.version ?? ''), ua: navigator.userAgent.slice(0, 160), lang: navigator.language,
  };
}
const say = (t, bad = false) => { const m = $('fb-msg'); m.hidden = !t; m.textContent = t || ''; m.className = 'small ' + (bad ? 'error' : 'okmsg'); };
function open() { $('fb-panel').hidden = false; $('fb-btn').setAttribute('aria-expanded', 'true'); say(''); $('fb-text').focus(); track('feedback_open'); }
function close() { $('fb-panel').hidden = true; $('fb-btn').setAttribute('aria-expanded', 'false'); $('fb-btn').focus(); }

$('fb-btn').addEventListener('click', () => ($('fb-panel').hidden ? open() : close()));
$('fb-close').addEventListener('click', close);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('fb-panel').hidden) close(); });
$('fb-text').addEventListener('input', () => { $('fb-count').textContent = `${$('fb-text').value.length}/1000`; });
$('fb-form').addEventListener('submit', async (ev) => {
  ev.preventDefault(); say('');
  const msg = $('fb-text').value.trim();
  if (msg.length < 5) return say('Napiši barem nekoliko riječi.', true);
  const btn = $('fb-send'); btn.disabled = true;
  try {
    const res = await fetch(`${API}/feedback`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ type: $('fb-type').value, msg, contact: $('fb-contact').value.trim(), hp: $('fb-hp').value, ...($('fb-tech').checked ? { ctx: context() } : {}) }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Slanje nije uspjelo. Pokušaj ponovno.');
    $('fb-text').value = ''; $('fb-count').textContent = '0/1000'; say('Hvala! Prijava je poslana.');
    setTimeout(close, 1800);
  } catch (e) { say(e.message, true); }
  finally { btn.disabled = false; }
});
