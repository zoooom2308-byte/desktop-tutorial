# Marketing handoff: Najava radova

Za novu sesiju Claudea u drugom repozitoriju (s vlasnikovim marketing/social vještinama). Vlasnik ne zna tehničke stvari: objašnjavaj jednostavno, na hrvatskom, korak po korak. Nema tajni u ovoj datoteci.

## Što promoviramo
**Najava radova**: besplatna hrvatska aplikacija (web + Android) koja javi obavijest kad su u tvom gradu ili ulici najavljeni radovi na struji, vodi, plinu, grijanju ili cestama. Slogan: "Kopaju ispred tvoje kuće? Saznaj prije nego ostaneš bez struje, vode ili plina."
- Živo: https://zoooom2308-byte.github.io/desktop-tutorial/ (uskoro vlastita domena, vlasnik je kupuje; do tada koristi ovu adresu i javi se ako se promijenila).
- Bez računa, bez lokacije, bez praćenja; cijela Hrvatska; karta radova; Google Maps poveznice; jutarnji sažetak; prigovori preko oblačića u aplikaciji.
- Ciljna publika: stanari i vlasnici kuća, uprave zgrada, iznajmljivači, lokalne grupe kvartova, obrtnici (kasnije kao partneri/oglašivači).
- Ton: jasan, prijateljski, kratak; gradilišni humor (žuto-crna traka, narančasta), bez pretjerivanja i bez obećanja koja ne možemo ispuniti.

## Materijali (u repozitoriju zoooom2308-byte/desktop-tutorial, javan, grana claude/pensive-wozniak-pbkv7p)
- `poster/poster.pdf` i `poster/poster.png` (A4 s QR kodom), generira se `scripts/make-poster.mjs <https-adresa>`.
- `store/feature-graphic-1024x500.png`, `store/icon-512.png`, `store/screenshots/`, tekst oglasa `store/listing-hr.md`.
- `notes/screens/*.png` snimke zaslona (popis, karta, gradovi, mobitel).
- Boje: narančasta #ff6a13, žuta #ffd21a, crna #1b1b19, krem #fffef7, voda #1f7fd6, struja #e23b2e, plin #f2b705, grijanje #c63a8d. Fontovi: Barlow Condensed (naslovi), Barlow (tekst).
- Raw datoteke: https://raw.githubusercontent.com/zoooom2308-byte/desktop-tutorial/claude/pensive-wozniak-pbkv7p/<putanja>

## Plan promocije (prijedlog, vlasnik odobrava)
1. Domena pa novi poster s QR-om (stari QR vodi na github.io adresu).
2. Objave za Facebook grupe kvartova i lokalne portale (Rijeka, Zagreb prvo; pitaj vlasnika koji grad), Instagram/TikTok kratki videi "što kopaju u tvojoj ulici".
3. Popis lokalnih partnera u Google Sheetu (uprave zgrada, obrtnici); nacrti mailova koje vlasnik odobri prije slanja.
4. Mjeri samo što je legitimno: admin stranica aplikacije pokazuje brojače; ne izmišljaj brojke korisnika ni recenzije.

## Pravila
- Ništa se ne objavljuje, ne šalje ni ne plaća bez vlasnikova izričitog odobrenja.
- Bez neželjene masovne pošte (GDPR/e-privatnost); poslovni kontakti pojedinačno i personalizirano, uz odjavu.
- Bez lažnih recenzija, lažnih korisnika ni lažnog predstavljanja. Ne tvrditi da radi na svim uređajima: stvarna dostava push obavijesti na nekim računalima još nije potvrđena, iPhone nije testiran.
- Lozinke i ključeve upisuje vlasnik, nikad Claude. Tehnički rad na aplikaciji ostaje u izvornom repozitoriju (vidi `HANDOFF.md` tamo).
