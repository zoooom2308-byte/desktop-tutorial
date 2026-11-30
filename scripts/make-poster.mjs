// Poster A4 s QR kodom: node scripts/make-poster.mjs [adresa]  -> poster/poster.pdf, poster/poster.html, poster/qr.svg
// Treba paket "qrcode" (QR_PATH=putanja do node_modules) i Playwright (PW_PATH).
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const require = createRequire(import.meta.url);
const QR = require(path.join(process.env.QR_PATH, 'qrcode')); const { chromium } = require(process.env.PW_PATH);
const url = process.argv[2] || 'https://zoooom2308-byte.github.io/desktop-tutorial/';
if (!/^https:\/\/[a-z0-9.-]+(\/[^\s"'<>]*)?$/i.test(url)) { console.error('Adresa mora počinjati s https://'); process.exit(1); }
const shown = url.replace(/^https:\/\//, '').replace(/\/$/, '');
const svg = await QR.toString(url, { type: 'svg', errorCorrectionLevel: 'H', margin: 1, color: { dark: '#1b1b19', light: '#ffffff' } });
fs.mkdirSync('poster', { recursive: true }); fs.writeFileSync('poster/qr.svg', svg);
const font = (f) => path.resolve('public/fonts', f);
const html = `<!doctype html><html lang="hr"><meta charset="utf-8"><title>Najava radova: poster</title><style>
@font-face{font-family:BC;font-weight:800;unicode-range:U+0000-00FF,U+0131;src:url(file://${font('barlow-condensed-latin-800-normal.woff2')})}
@font-face{font-family:BC;font-weight:700;unicode-range:U+0000-00FF,U+0131;src:url(file://${font('barlow-condensed-latin-700-normal.woff2')})}
@font-face{font-family:B;font-weight:500;unicode-range:U+0000-00FF,U+0131;src:url(file://${font('barlow-latin-500-normal.woff2')})}
@font-face{font-family:B;font-weight:700;unicode-range:U+0000-00FF,U+0131;src:url(file://${font('barlow-latin-700-normal.woff2')})}
@font-face{font-family:BC;font-weight:800;unicode-range:U+0100-02AF,U+1E00-1EFF;src:url(file://${font('barlow-condensed-latin-ext-800-normal.woff2')})}
@font-face{font-family:BC;font-weight:700;unicode-range:U+0100-02AF,U+1E00-1EFF;src:url(file://${font('barlow-condensed-latin-ext-700-normal.woff2')})}
@font-face{font-family:B;font-weight:500;unicode-range:U+0100-02AF,U+1E00-1EFF;src:url(file://${font('barlow-latin-ext-500-normal.woff2')})}
@font-face{font-family:B;font-weight:700;unicode-range:U+0100-02AF,U+1E00-1EFF;src:url(file://${font('barlow-latin-ext-700-normal.woff2')})}
@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0}
body{width:210mm;height:297mm;font-family:B,Arial,sans-serif;color:#1b1b19;background:#fffef7;position:relative;overflow:hidden}
.top{height:12mm;background:repeating-linear-gradient(135deg,#ffd21a 0 10mm,#1b1b19 10mm 20mm)}
.bot{position:absolute;left:0;right:0;bottom:0;height:12mm;background:repeating-linear-gradient(135deg,#ffd21a 0 10mm,#1b1b19 10mm 20mm)}
.in{padding:10mm 16mm 0;text-align:center}
.pipes{display:flex;justify-content:center;gap:4mm;margin:0 0 6mm}.pipes i{display:block;width:30mm;height:5mm;border:.7mm solid #1b1b19;border-radius:3mm}
h1{font:800 31mm/.92 BC,Arial Narrow,sans-serif;margin:0;text-transform:uppercase;letter-spacing:-.3mm}h1 em{font-style:normal;background:#ff6a13;color:#fff;padding:0 3mm;display:inline-block;transform:rotate(-1.5deg)}
.sub{font:700 9mm/1.1 BC,sans-serif;margin:7mm 0 0}
.q{margin:6mm auto 0;width:96mm;padding:5mm;background:#fff;border:1.2mm solid #1b1b19;border-radius:4mm;box-shadow:3mm 3mm 0 #ff6a13}.q svg{display:block;width:100%;height:auto}
.scan{font:800 12mm/1 BC,sans-serif;margin:8mm 0 0;text-transform:uppercase}.url{font:700 6.5mm/1.2 B,sans-serif;margin:2mm 0 0;word-break:break-all}
.row{display:flex;justify-content:center;gap:5mm;margin:6mm 0 0}.row b{font:700 6mm/1.15 B,sans-serif;border:.9mm solid #1b1b19;border-radius:3mm;padding:3mm 5mm;background:#8fd3f5}
.row b:nth-child(2){background:#ffd21a}.row b:nth-child(3){background:#ffc4e5}
.small{position:absolute;left:0;right:0;text-align:center;padding:0 16mm;bottom:15mm;font:500 4.4mm/1.3 B,sans-serif;color:#5a5148}</style>
<div class="top"></div><div class="in">
<div class="pipes"><i style="background:#1f7fd6"></i><i style="background:#e23b2e"></i><i style="background:#f2b705"></i><i style="background:#c63a8d"></i></div>
<h1>Kopaju ispred<br>tvoje <em>kuće?</em></h1>
<p class="sub">Saznaj prije nego ostaneš bez struje, vode ili plina.</p>
<div class="q">${svg.replace(/<\?xml[^>]*>/, '')}</div>
<p class="scan">Skeniraj i uključi obavijesti</p><p class="url">${shown}</p>
<div class="row"><b>Besplatno</b><b>Bez računa</b><b>Cijela Hrvatska</b></div></div>
<p class="small">Najava radova javlja kad su u tvojoj ulici najavljeni radovi na struji, vodi, plinu, grijanju i cestama.</p>
<div class="bot"></div></html>`;
fs.writeFileSync('poster/poster.html', html);
const b = await chromium.launch(); const p = await b.newPage();
await p.goto('file://' + path.resolve('poster/poster.html')); await p.waitForTimeout(500);
await p.pdf({ path: 'poster/poster.pdf', format: 'A4', printBackground: true }); await p.screenshot({ path: 'poster/poster.png', fullPage: true }); await b.close();
console.log('Gotovo: poster/poster.pdf za ispis;', url);
