// Prebacuje projekt na vlastitu domenu: node scripts/set-domain.mjs moja-domena.hr
// Mijenja adrese u kodu, Androidu i bilješkama, piše docs/CNAME i ispisuje SQL za dopuštene izvore (CORS).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
const host = (process.argv[2] ?? '').trim().toLowerCase();
if (!/^(?=.{4,253}$)([a-z0-9-]+\.)+[a-z]{2,}$/.test(host)) { console.error('Upotreba: node scripts/set-domain.mjs moja-domena.hr'); process.exit(1); }
const OLD_PATH = 'zoooom2308-byte.github.io/desktop-tutorial';
const files = execSync('git ls-files', { encoding: 'utf8' }).split('\n').filter((f) => f && !f.startsWith('docs/') && !f.startsWith('dist/') && !/\.(png|jpg|jpeg|webp|ico|woff2?|aab|apk|jks|keystore|zip)$/.test(f));
let changed = 0;
for (const f of files) {
  if (!existsSync(f)) continue;
  let s; try { s = readFileSync(f, 'utf8'); } catch { continue; }
  if (!s.includes('zoooom2308-byte.github.io')) continue;
  const n = s.replaceAll(`android:host="zoooom2308-byte.github.io" android:pathPrefix="/desktop-tutorial"`, `android:host="${host}"`)
    .replaceAll(OLD_PATH + '/', host + '/').replaceAll(OLD_PATH, host).replaceAll('zoooom2308-byte.github.io', host);
  if (n !== s) { writeFileSync(f, n); changed++; console.log('izmijenjeno:', f); }
}
writeFileSync('public/CNAME', host + '\n');
console.log(`\nGotovo: ${changed} datoteka. Zatim:\n  node scripts/build-api.mjs && node scripts/build-pages.mjs && npm test\n`);
console.log('SQL za Supabase (dopusti novu domenu pozivima prema poslužitelju):');
console.log(`  insert into kv(key, value) values ('config/origins', '{"list":["https://${host}"]}'::jsonb) on conflict (key) do update set value = excluded.value;`);
console.log('\nNe zaboravi: novi poslužiteljski kod treba ponovno postaviti (Claude to radi), a korisnici će morati ponovno uključiti obavijesti (nova domena = novi preglednik).');
