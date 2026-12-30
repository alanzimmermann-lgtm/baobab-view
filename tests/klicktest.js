// Klicktest: prüft mit echten Mausklicks, dass Sprachmenü, Links und Knöpfe erreichbar sind,
// und dass keine offenen Platzhalter sichtbar sind.
// Aufruf: node tests/klicktest.js   (Exit-Code 1 bei Fehlern)
const path = require('path');
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.woff2': 'font/woff2', '.xml': 'text/xml', '.txt': 'text/plain' };
const server = http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(e ? '' : d); });
});
let URL;
const PAGE = { en: '', de: 'de/', it: 'it/', nl: 'nl/' };
const SIZES = [[1470, 745], [820, 1100], [390, 800]];

async function run(browser, [width, height]) {
  const bad = [];
  const ctx = await browser.newContext({ viewport: { width, height }, locale: 'de-DE', reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  p.on('pageerror', e => bad.push('JavaScript-Fehler: ' + e.message));
  p.on('response', r => { if (r.status() >= 400) bad.push('Datei fehlt: ' + r.url().replace(URL, '')); });
  await p.route(u => !u.href.startsWith(URL), r => r.abort());
  await p.goto(URL); // deutscher Browser landet automatisch auf /de/
  await p.waitForURL(URL + 'de/').catch(() => bad.push('Automatische Sprachwahl führt nicht nach /de/'));
  await p.waitForTimeout(800);

  // 1. Sprachmenü im Kopfbereich und in der mitlaufenden Leiste
  for (const sel of ['.lsw.lh', '#sbar .lsw']) {
    const w = p.locator(sel).first();
    for (const l of ['en', 'it', 'nl', 'de']) {
      if (sel.startsWith('#')) { // Leiste erscheint nur beim Hochscrollen
        await p.evaluate(() => scrollTo({ top: 3000, behavior: 'instant' })); await p.waitForTimeout(250);
        await p.evaluate(() => scrollTo({ top: 2700, behavior: 'instant' })); await p.waitForTimeout(600);
      }
      const b = await w.locator('.lsb').boundingBox();
      await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
      await p.waitForTimeout(350);
      const o = await w.locator(`[data-l=${l}]`).boundingBox();
      await Promise.all([p.waitForNavigation({ waitUntil: 'load', timeout: 5000 }).catch(() => {}), p.mouse.click(o.x + o.width / 2, o.y + o.height / 2)]);
      await p.waitForTimeout(300);
      const got = await p.evaluate(() => document.documentElement.lang);
      if (got !== l) bad.push(`Sprachmenü ${sel}: Klick auf ${l} ergibt ${got}`);
    }
  }

  // 2. Jeder sichtbare Link und Knopf muss den Klick selbst bekommen, in allen Sprachen
  for (const l of ['de', 'en', 'it', 'nl']) {
    await p.goto(URL + PAGE[l]); await p.waitForTimeout(400);
    bad.push(...await p.evaluate(async l => {
      const out = [];
      const ph = document.body.innerText.match(/\[[A-ZÄÖÜ][^\]]*\]|platzhalter|placeholder|segnaposto/i);
      if (ph) out.push(`offener Platzhalter (${l}): ${ph[0]}`);
      const wait = ms => new Promise(r => setTimeout(r, ms));
      const fixed = e => { for (; e; e = e.parentElement) if (getComputedStyle(e).position === 'fixed') return true; return false; };
      for (const e of document.querySelectorAll('a[href],button,summary')) {
        if (fixed(e) || e.closest('.lsl') || !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
        e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
        await wait(15);
        const r = e.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
        if (!r.width || x < 0 || x >= innerWidth || y < 0 || y >= innerHeight) continue;
        const stack = document.elementsFromPoint(x, y).filter(h => !fixed(h));
        const hit = stack[0];
        if (hit && !e.contains(hit) && !hit.contains(e)) out.push(`verdeckt (${l}): "${(e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 40)}" von <${hit.tagName.toLowerCase()} class="${hit.className}">`);
        else if (hit && hit !== e && hit.contains(e)) out.push(`nicht klickbar (${l}): "${(e.innerText || e.getAttribute('aria-label') || '').trim().slice(0, 40)}"`);
      }
      return out;
    }, l));
  }
  await ctx.close();
  return bad.map(b => `${width}px: ${b}`);
}

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); URL = `http://127.0.0.1:${server.address().port}/`;
  const browser = await chromium.launch();
  const bad = (await Promise.all(SIZES.map(s => run(browser, s)))).flat();
  await browser.close(); server.close();
  if (bad.length) { console.error('FEHLER\n' + [...new Set(bad)].join('\n')); process.exit(1); }
  console.log('OK: Sprachmenü, Links und Knöpfe reagieren in allen Größen und Sprachen.');
})();
