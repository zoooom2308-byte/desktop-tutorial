# Handoff: Najava radova (stanje: 2026-12-03)

Ovo je za novu sesiju Claudea. Pročitaj cijelo prije rada. Vlasnik (korisnik) NE zna tehničke stvari: objašnjavaj jednostavno, na hrvatskom, korak po korak, strpljivo; traži snimke ekrana kad zapne. Nema tajni u ovoj datoteci i nikad ih ne upisuj u repozitorij (javan je).

## Projekt
Hrvatski PWA "Najava radova": Web Push obavijesti kad su najavljeni radovi (struja, voda, plin, grijanje, ceste) u gradu/ulici korisnika; karta radova; admin stranica; oblačić za prigovore.

Pravila vlasnika: samo besplatne razine; lozinke i API ključeve upisuje vlasnik, nikad Claude; NE DIRATI projekte Represted (Netlify 7c55b706…, Supabase vtaxypufrkcrqdvlzjuu) ni Supabase aogxczwhohtzvencxocs.

## Gdje što živi
- Repo: zoooom2308-byte/desktop-tutorial (javan), grana `claude/pensive-wozniak-pbkv7p`. Commit s `-c user.email=noreply@anthropic.com -c user.name=Claude` i trailerima `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` + `Claude-Session: https://claude.ai/code/session_01KFuDQYRXts61ebbFhZF2od`.
- Frontend: GitHub Pages iz `docs/` (gradi se `node scripts/build-pages.mjs` iz `public/`). Živo: https://zoooom2308-byte.github.io/desktop-tutorial/ (admin: `/admin.html`).
- Backend: Supabase projekt `dqfukfvhatuiaziviloc`, edge funkcija `api` (zadnja verzija 11) = tanki shim koji importira `dist/api.mjs` s jsDelivr-a na TOČAN commit SHA (zadnji: 07f7ca13e7648f976cb3003e57aad60d0eb51c2d). Redeploy: `node scripts/build-api.mjs`, commit + push, pa `deploy_edge_function` (name `api`, entry `index.ts`, verify_jwt false) s novim SHA u URL-u shima.
- Pohrana: tablica `kv` (RLS uključen, anon/authenticated nemaju pristup). pg_cron "najava-tick" svakih 10 min zove `/tick` s tajnom (u kv `config/cron`).
- Android: TWA u `android/`, GitHub Actions gradi APK (release `android-latest`).
- Poster s QR-om: `scripts/make-poster.mjs <https-adresa>` (treba paket qrcode i Playwright), izlaz u `poster/` (poster.pdf za ispis). Trenutni QR vodi na github.io adresu.
- Bilješke: `notes/OBJAVA-KORAK-PO-KORAK.md` (vodič za domenu), `PROMPT-objava.md`, `PROMPT-prigovori.md`, `notes/izvori.md` (izvori podataka). Skripta za domenu: `scripts/set-domain.mjs <domena>`.
- Testovi: `node --test test/*.test.js` (161 prolazi). E2E skripte u `scripts/e2e-*.mjs` (headed Chromium pod xvfb-run).
- Mrežne napomene: Node treba `NODE_USE_ENV_PROXY=1`; javni geokoderi blokiraju Supabase IP-ove pa se geokodira u pregledniku.

## Stanje
- Napravljeno i objavljeno: izvori + parseri, usporedba adresa, grad → dijelovi grada, više gradova, push, Google Maps poveznice, karta (tabovi Radovi/Karta), widget upute, Android TWA, pravne stranice, reklame (isključene dok nema AdSensea), admin stranica (statistika, prigovori, "Kopiraj za Claudea", "Odjavi sve uređaje"), oblačić za prigovore, anonimni brojači (poštuju DNT/GPC), poster.
- **Admin je aktiviran** (u kv postoji `admin/cred`, nema `admin/setup`). Lozinku zna samo vlasnik. NE postavljaj ni ne testiraj admin prijavu na živom sustavu sam. Ako vlasnik izgubi lozinku: generiraj novi jednokratni kod (`node scripts/admin-setup-code.mjs`, SQL preko execute_sql, obriši `admin/cred`), kod daj vlasniku u razgovoru (vrijedi 48 h) i NE upisuj ga u datoteke ni commit.
- Sigurnosna provjera napravljena 2026-12-03: popravljeno lažiranje IP-a za rate limit (koristi cf-connecting-ip, inače zadnji x-forwarded-for) i usporedba tajne konstantnog trajanja; npm audit 0, tajni nema, kv nije javno čitljiv.

## Sljedeći koraci
1. **Domena.** Vlasnik kupuje domenu na Cloudflare Registrar (plaća sam); preporučeno jeftino (cilj < 7 €): `najavaradova.fyi` (5,20 $/god, ista obnova). Provjereno: .com 11,17 $, .org prva godina 8,50 $ pa 11,20 $; izbjegavati .online/.tech/.cloud (skupa obnova). Kad javi domenu:
   - upute vlasniku: DNS u Cloudflareu (4× A za @ na 185.199.108.153/109.153/110.153/111.153; CNAME `www` → zoooom2308-byte.github.io), GitHub Settings → Pages → Custom domain + Enforce HTTPS, 2FA na GitHub/Supabase/Cloudflare;
   - ti: `node scripts/set-domain.mjs <domena>`, build-api, build-pages, testovi, commit/push, redeploy shima, SQL za `config/origins` (vrijednost `{"list":["https://<domena>"]}`), provjera uživo (CORS, stranica, probna obavijest), novi poster i rebuild Androida (assetlinks).
   - upozori: nova domena = korisnici ponovno dodaju grad i uključuju obavijesti.
2. Reklame: nakon domene i AdSense odobrenja (vlasnik otvara račun); ti uključiš `NR_ADSENSE_CLIENT` / `NR_ADSENSE_SLOT` pri buildu.
3. Promocija/zarada (opcije su opisane vlasniku): popis lokalnih partnera u Google Sheetu, objave, nacrti mailova (vlasnik odobrava slanje). Ne slati neželjenu masovnu poštu (GDPR).
4. Povremeno: sigurnosna provjera (vidi `notes/PROMPT-objava.md`, odjeljak B).

## Poznata ograničenja (budi iskren)
- Stvarna dostava push obavijesti na vlasnikovom Windows Chromeu NIJE potvrđena (server šalje, push servis prima; uzrok nepoznat; u aplikaciji je gumb Dijagnostika).
- Ceste i usporen promet nemaju strukturiran izvor podataka.
- Nije testirano na iPhoneu ni Androidu; QR poster nije skeniran na pravom mobitelu.
- Admin nema 2FA (savjet: Cloudflare Access nakon domene); besplatni Supabase nema sigurnosne kopije; OSM/Nominatim imaju limite pri većem prometu.
- Claude u cloud sesiji ne može upravljati vlasnikovim Chromeom; plaćanja i DNS klikove radi vlasnik uz upute.
- Shopify alat za domene ne pokriva .hr, a njegovi signupUrl vode na otvaranje Shopify trgovine (ne davati ih).
