// SEO-Prüfung der fertigen Seiten. Aufruf: node tests/seotest.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..'), SITE = 'https://cececonsult.com/', bad = [];
const P = { en: '', de: 'de/', it: 'it/', nl: 'nl/' }, seen = new Set();
for (const [l, d] of Object.entries(P)) {
  const h = fs.readFileSync(path.join(R, d, 'index.html'), 'utf8'), e = m => bad.push(`/${d}: ${m}`), one = (re, n) => { const m = [...h.matchAll(re)]; if (m.length !== 1) e(`${n}: ${m.length}x statt 1x`); return m[0] ? m[0][1] : ''; };
  if (!h.includes(`<html lang="${l}">`)) e('lang falsch');
  const t = one(/<title>(.*?)<\/title>/g, 'title'), ds = one(/<meta name="description" content="(.*?)">/g, 'description'); one(/<h1[ >]/g, 'h1');
  if (t.length > 65) e(`title zu lang (${t.length})`); if (ds.length > 165 || ds.length < 90) e(`description Länge ${ds.length}`);
  if (seen.has(t) || seen.has(ds)) e('title/description doppelt'); seen.add(t).add(ds);
  if (one(/<link rel="canonical" href="(.*?)">/g, 'canonical') !== SITE + d) e('canonical falsch');
  for (const [x, y] of Object.entries(P)) if (!h.includes(`hreflang="${x}" href="${SITE + y}"`)) e('hreflang fehlt: ' + x);
  for (const m of h.matchAll(/<img [^>]*>/g)) {
    const a = (m[0].match(/ alt="([^"]*)"/) || [])[1]; if (!a) e('Alttext fehlt: ' + m[0].slice(0, 90));
    if (!m[0].includes('id="lbimg"') && !/ width="\d+" height="\d+"/.test(m[0])) e('Maße fehlen: ' + m[0].slice(0, 90));
  }
  for (const m of h.matchAll(/(?:src|href|poster)="((?!https?:|data:|#|tel:|mailto:)[^"]+)"/g)) { const f = path.join(R, d, m[1]); if (!fs.existsSync(f)) e('Datei fehlt: ' + m[1]); }
  try { JSON.parse(one(/<script type="application\/ld\+json">(.*?)<\/script>/g, 'JSON-LD')); } catch (x) { e('JSON-LD ungültig'); }
}
for (const f of ['sitemap.xml', 'robots.txt']) if (!fs.existsSync(path.join(R, f))) bad.push(f + ' fehlt');
if (bad.length) { console.error('FEHLER\n' + bad.join('\n')); process.exit(1); }
console.log('OK: SEO-Prüfung bestanden (4 Sprachen).');
