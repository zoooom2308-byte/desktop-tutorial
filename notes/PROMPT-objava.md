# Prompt: objava i sigurnosna provjera (kopiraj i pošalji Claudeu)

Radiš na repozitoriju zoooom2308-byte/desktop-tutorial (aplikacija "Najava radova"). Ne diraj projekte Represted (Netlify 7c55b706…, Supabase vtaxypufrkcrqdvlzjuu) ni Supabase aogxczwhohtzvencxocs. Lozinke i API ključeve upisujem ja, nikad ti. Ne objavljuj ništa što sadrži tajne.

## A. Prebacivanje na domenu
Moja domena je: `<UPIŠI DOMENU>`.
1. Pokreni `node scripts/set-domain.mjs <domena>`, zatim `node scripts/build-api.mjs`, `node scripts/build-pages.mjs`, `npm test`.
2. Preko Supabase konektora (projekt dqfukfvhatuiaziviloc) dodaj domenu u `kv` ključ `config/origins` (SQL koji ispiše skripta) i ponovno postavi funkciju `api` (shim na novi commit).
3. Commit i push na granu za razvoj. Reci mi točne korake za GitHub Pages "Custom domain" i Cloudflare ako ih još nisam napravio.
4. Provjeri uživo: stranica se učitava, `/config` odgovara s nove domene (CORS), obavijest "Pošalji probnu", karta, oblačić za prigovore.

## B. Sigurnosna provjera (svaka 3 mjeseca)
1. `npm audit`, pretraga tajni u repozitoriju i povijesti (run_secret_scanning).
2. Supabase: `get_advisors` (security i performance), RLS na svim tablicama, pregled logova funkcije `api` za greške i sumnjive obrasce (mnogo 401/429).
3. Provjeri da su CSP i zaglavlja na živoj domeni (`curl -I`), da `admin.html` ima `noindex`, da CORS ne dopušta tuđe izvore.
4. Provjeri rate limiting i da prigovori i događaji ne bilježe osobne podatke.
5. Izvezi sažetak: što je u redu, što nije, što predlažeš. Ništa ne mijenjaj bez mog odobrenja osim očitih popravaka s testovima.

## C. Tajne
Ako je potrebna lozinka, token ili ključ, reci mi gdje ga upisujem. Nemoj ga tražiti u razgovoru.
