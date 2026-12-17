// Pravi sliku za dijeljenje linka (1200x630): node scripts/make-share.cjs  ->  public/share.png
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
const font = (f) => 'file://' + path.resolve('public/fonts', f);
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:B;font-weight:800;src:url(${font('barlow-condensed-latin-800-normal.woff2')});unicode-range:U+0000-00FF}
@font-face{font-family:B;font-weight:800;src:url(${font('barlow-condensed-latin-ext-800-normal.woff2')});unicode-range:U+0100-02BA,U+1E00-1EFF}
@font-face{font-family:B;font-weight:700;src:url(${font('barlow-condensed-latin-700-normal.woff2')});unicode-range:U+0000-00FF}
@font-face{font-family:B;font-weight:700;src:url(${font('barlow-condensed-latin-ext-700-normal.woff2')});unicode-range:U+0100-02BA,U+1E00-1EFF}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#0F172A;font-family:B,sans-serif;color:#fff;position:relative;overflow:hidden}
.stripe{position:absolute;left:0;right:0;bottom:0;height:56px;background:repeating-linear-gradient(135deg,#FACC15 0 28px,#0F172A 28px 56px)}
.wrap{position:absolute;left:80px;top:70px;right:80px}
.brand{display:flex;align-items:center;gap:22px;font-weight:800;font-size:64px;color:#FACC15}
.brand svg{width:84px;height:84px}
h1{margin-top:44px;font-weight:800;font-size:92px;line-height:1.04;letter-spacing:-1px}
h1 span{color:#FACC15}
p{margin-top:30px;font-weight:700;font-size:40px;color:#cbd5e1}
</style>
<div class="wrap">
<div class="brand"><svg viewBox="0 0 40 40"><path d="M20 2 38 20 20 38 2 20Z" fill="#ff6a13" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><rect x="18" y="10" width="4" height="13" rx="2" fill="#1b1b19"/><circle cx="20" cy="28" r="2.6" fill="#1b1b19"/></svg>Najava radova</div>
<h1>Kopaju ispred tvoje kuće?<br><span>Saznaj to prije susjeda.</span></h1>
<p>Obavijest o radovima na struji, vodi i plinu u tvojoj ulici.</p>
</div><div class="stripe"></div>`;
(async () => {
  fs.writeFileSync('/tmp/share.html', html);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
  await p.goto('file:///tmp/share.html'); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: 'public/share.png' }); await b.close();
})();
