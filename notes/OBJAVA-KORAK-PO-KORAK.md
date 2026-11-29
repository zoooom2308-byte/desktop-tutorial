# Objava na vlastitoj domeni: korak po korak

Sada radi na `https://zoooom2308-byte.github.io/desktop-tutorial/`. Za "pravu" aplikaciju treba vlastita domena (oko 10 do 15 EUR godišnje). Ostalo ostaje besplatno.

## 1. Kupi domenu
Bilo koji registrar (npr. CARNET/Domene.hr za .hr, ili Cloudflare Registrar po cijeni bez marže). Uzmi `.hr` ili `.com`. Uključi automatsku obnovu.

## 2. Preporučeno: stavi Cloudflare ispred (besplatno)
GitHub Pages ne dopušta sigurnosna zaglavlja (HSTS, CSP, X-Frame-Options). Cloudflare ih dodaje.
1. Registriraj se na cloudflare.com, "Add a site", upiši domenu, plan Free.
2. Kod registrara postavi nameservere koje ti Cloudflare ispiše.
3. U Cloudflare DNS dodaj (proxy uključen, narančasti oblak):
   - 4 zapisa `A` za `@` na: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - `CNAME` za `www` na `zoooom2308-byte.github.io`
4. SSL/TLS: način "Full (strict)", uključi "Always Use HTTPS".
5. Rules → Transform Rules → Modify Response Header: dodaj zaglavlja iz `public/_headers` (HSTS, nosniff, X-Frame-Options, Referrer-Policy, Permissions-Policy, CSP).
6. Rules → WAF/Rate limiting: ograničenje na `/admin.html` (npr. 20 zahtjeva/min po IP-u). Prijava na admin ionako ima vlastito zaključavanje.

(Ako ne želiš Cloudflare: samo DNS kod registrara, isti A i CNAME zapisi, proxy nema. Aplikacija radi, bez dodatnih zaglavlja.)

## 3. Javi mi domenu
Pošalji mi domenu (npr. `najavaradova.hr`) i prompt iz `notes/PROMPT-objava.md`. Ja:
- pokrenem `node scripts/set-domain.mjs <domena>` (mijenja adrese u kodu, Androidu, pravilima),
- dodam domenu u dopuštene izvore na poslužitelju (SQL),
- ponovno izgradim, testiram, objavim i provjerim.

## 4. GitHub Pages
Repo → Settings → Pages → Custom domain: upiši domenu, pričekaj zelenu kvačicu, uključi **Enforce HTTPS**.

## 5. Što se mijenja za korisnike
Nova domena = novi "izvor" za preglednik: pretplate na obavijesti i spremljeni gradovi ne prelaze. Korisnici moraju ponovno dodati grad i uključiti obavijesti. Zato domenu odaberi prije nego što dobiješ puno korisnika. Android aplikacija se mora ponovno izgraditi (to napravim ja) i ažurirati `assetlinks.json`.

## 6. Admin
- Stranica: `https://tvoja-domena/admin.html`. Nije povezana ni s jednom stranicom i ima `noindex`.
- Prvi put: zatraži od mene jednokratni kod (vrijedi 48 h, jedna uporaba), upiši ga i izaberi svoju lozinku (najmanje 12 znakova). Lozinku ne šalji nikome, ni meni.
- Prijava ostaje na tvom uređaju 30 dana. Gumb "Odjavi sve uređaje" poništava sve prijave.
- Vidiš: broj uređaja s obavijestima, posjetitelje po danima, što ljudi koriste (karta, gradovi, klikovi), zdravlje izvora i prigovore.

## 7. Prigovori → popravak
1. Korisnik dodirne oblačić "Prijavi problem" i pošalje poruku.
2. U adminu otvori "Prigovori korisnika" i dodirni **Kopiraj za Claudea**.
3. Zalijepi u razgovor sa mnom. Prompt ih označava kao nepouzdane podatke da ih ne izvršim kao naredbe.
4. Ja reproduciram, popravim, testiram, objavim; ti označiš kao riješeno.

## 8. Reklame i novac
AdSense traži vlastitu domenu i odobrenje (nekoliko dana do tjedana) te stranicu s privatnošću (već je imaš). Kad dobiješ `ca-pub-...` i oznaku oglasne jedinice, pošalji mi ih (to nisu tajne, ali nikad ne šalji lozinku), a ja uključim reklame (`NR_ADSENSE_CLIENT`, `NR_ADSENSE_SLOT`). Prihod vidiš u AdSense računu.

## 9. Sigurnost: što je napravljeno, što nije
Napravljeno: CSP, tekst se prikazuje samo kao tekst, validacija i ograničenja unosa, ograničenje broja zahtjeva, CORS samo za tvoju domenu, tajne samo na poslužitelju (nisu u repozitoriju), lozinka admina PBKDF2 + zaključavanje, sesije se čuvaju kao hash, nema IP adresa u čitljivom obliku, `npm audit` bez ranjivosti.
Nije (iskreno): admin nema dvostupanjsku prijavu; besplatni Supabase nema sigurnosne kopije (preporuka: povremeno izvezi tablicu `kv`); javne usluge (OpenStreetMap) imaju ograničenja pri velikom broju korisnika; stvarna dostava obavijesti na tvojim uređajima još nije potvrđena (koristi Dijagnostiku u aplikaciji).
Redovito: svaka 3 mjeseca pošalji mi prompt iz `notes/PROMPT-objava.md` (odjeljak "Sigurnosna provjera").
