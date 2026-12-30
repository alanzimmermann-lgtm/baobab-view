// Baut aus src/ die fertigen Seiten: / (Englisch), /de/, /it/, /nl/ sowie sitemap.xml, robots.txt und .htaccess.
// Aufruf: node tools/build.js          -> Vorschau, für Suchmaschinen gesperrt
//         LIVE=1 node tools/build.js   -> für den Start unter cececonsult.com freigegeben
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8'), js = f => JSON.parse(rd(f));
const LIVE = process.env.LIVE === '1', SITE = 'https://cececonsult.com/';
const T = js('src/texte.json'), INV = js('src/inventar.json'), B = js('src/bilder.json'), M = js('src/bildmasse.json');
const src = rd('src/index.html'), LANGS = ['de', 'en', 'it', 'nl'], DIR = { en: '', de: 'de/', it: 'it/', nl: 'nl/' };
const LOC = { en: 'en_KE', de: 'de_DE', it: 'it_IT', nl: 'nl_NL' };
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), att = s => esc(s).replace(/"/g, '&quot;');
const META = {
  en: ['Studio Apartments for Sale in Diani Beach, Kenya | Baobab View', 'New 54 m² studio apartments for sale in Diani Beach, Kenya, from KES 6.5M. Pool, gym, roof terraces and 24/7 security. Request the brochure or book a viewing.'],
  de: ['Studio-Apartments kaufen in Diani Beach, Kenia | Baobab View', 'Neue Studio-Apartments mit 54 m² in Diani Beach, Kenia, ab KES 6,5 Mio. Mit Pool, Fitness, Dachterrassen und 24/7-Security. Exposé oder Besichtigung anfragen.'],
  it: ['Monolocali in vendita a Diani Beach, Kenya | Baobab View', 'Nuovi monolocali di 54 m² in vendita a Diani Beach, Kenya, da KES 6,5 mln. Piscina, palestra, terrazze sul tetto e sicurezza 24/7. Richiedi la brochure.'],
  nl: ['Studio-appartement kopen in Diani Beach, Kenia | Baobab View', 'Nieuwe studio-appartementen van 54 m² te koop in Diani Beach, Kenia, vanaf KES 6,5 mln. Zwembad, fitness, dakterrassen en 24/7 beveiliging. Vraag de brochure aan.'] };
const NAV = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7'];
const abs = k => `${SITE}img/${B[k][0]}.webp`;

function inventory(l) {
  const x = LANGS.indexOf(l);
  return INV.map(c => `<div><p>${esc(c[0][x])}</p><ul>` + c[1].map(i => { const q = i[4].split('|'); return `<li><span>${esc(i[x])}</span><b>${esc(q[x] || q[0])}</b></li>`; }).join('') + '</ul></div>').join('');
}
function jsonld(l) {
  const cece = { '@type': 'RealEstateAgent', '@id': SITE + '#cece-consult', name: 'Cece Consult Ltd', url: SITE, telephone: '+254113056580', email: 'info@cececonsult.com',
    image: SITE + 'img/baobab-view-diani-vorschau.jpg', address: { '@type': 'PostalAddress', postOfficeBoxNumber: '5716', postalCode: '80401', addressLocality: 'Diani Beach', addressRegion: 'Kwale County', addressCountry: 'KE' },
    areaServed: 'Diani Beach, Kenya', sameAs: ['https://www.instagram.com/cececonsult'] };
  const complex = { '@type': 'ApartmentComplex', '@id': SITE + '#baobab-view', name: 'Baobab View', description: META[l][1], url: SITE + DIR[l], numberOfAccommodationUnits: 12,
    image: ['anlage-front', 'anlage-seite', 'bau-aussen', 'bau-innen'].map(abs), hasMap: 'https://www.google.com/maps/place/Baobab+View+Studio+Apartments/@-4.329533,39.5624103,15z',
    address: { '@type': 'PostalAddress', streetAddress: 'Lotfa–Mvindeni Road', addressLocality: 'Diani Beach', addressRegion: 'Kwale County', addressCountry: 'KE' },
    amenityFeature: ['c2', 'gymEb', 'c3', 'a2'].map(k => ({ '@type': 'LocationFeatureSpecification', name: T[l][k], value: true })) };
  const offer = { '@type': 'Offer', url: SITE + DIR[l] + '#apartments', price: 6500000, priceCurrency: 'KES', businessFunction: 'http://purl.org/goodrelations/v1#Sell', seller: { '@id': cece['@id'] },
    itemOffered: { '@type': 'Apartment', name: T[l].g1h + ' · Baobab View', description: T[l].fpTxt, image: abs('bau-innen'), floorSize: { '@type': 'QuantitativeValue', value: 54, unitCode: 'MTK' }, containedInPlace: { '@id': complex['@id'] } } };
  const page = { '@type': 'WebPage', '@id': SITE + DIR[l] + '#page', url: SITE + DIR[l], name: META[l][0], description: META[l][1], inLanguage: l, about: { '@id': complex['@id'] }, isPartOf: { '@type': 'WebSite', '@id': SITE + '#website', url: SITE, name: 'Baobab View by Cece Consult', publisher: { '@id': cece['@id'] } } };
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': [page, complex, offer, cece] }).replace(/</g, '\\u003c');
}
function head(l, base) {
  const [t, d] = META[l], u = SITE + DIR[l], og = SITE + 'img/baobab-view-diani-vorschau.jpg', hero = B['stimmung-pool'][0];
  const redirect = l === 'en' ? `<script>try{var l=localStorage.getItem('bv-lang')||(navigator.language||'').slice(0,2).toLowerCase();if(/^(de|it|nl)$/.test(l))location.replace(l+'/')}catch(e){}</script>\n` : '';
  return `${redirect}<title>${esc(t)}</title>
<meta name="description" content="${att(d)}">
<meta name="robots" content="${LIVE ? 'index,follow,max-image-preview:large' : 'noindex,nofollow'}">
<link rel="canonical" href="${u}">
${['en', 'de', 'it', 'nl'].map(x => `<link rel="alternate" hreflang="${x}" href="${SITE + DIR[x]}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Baobab View by Cece Consult">
<meta property="og:title" content="${att(t)}"><meta property="og:description" content="${att(d)}">
<meta property="og:url" content="${u}"><meta property="og:locale" content="${LOC[l]}">
<meta property="og:image" content="${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${att(B['anlage-front'][LANGS.indexOf(l) + 1])}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#062F5B">
<link rel="preload" as="image" type="image/webp" href="${base}img/${hero}.webp" imagesrcset="${base}img/${hero}-800.webp 800w, ${base}img/${hero}.webp 1600w" imagesizes="100vw" fetchpriority="high">
<link rel="preload" as="font" type="font/woff2" href="${base}fonts/montserrat.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="${base}fonts/bodoni-moda.woff2" crossorigin>
<script type="application/ld+json">${jsonld(l)}</script>`;
}
const EXTRA = `function langGo(o){try{localStorage.setItem('bv-lang',o.dataset.l);let b=null;document.querySelectorAll('section[id]').forEach(s=>{if(s.getBoundingClientRect().top<innerHeight*.4)b=s});if(b&&scrollY>200)sessionStorage.setItem('bv-pos',JSON.stringify([b.id,-b.getBoundingClientRect().top/b.offsetHeight]))}catch(e){}}
if(window.BVPOS){const go=()=>{const s=document.getElementById(BVPOS[0]);if(s)window.scrollTo({top:s.getBoundingClientRect().top+scrollY+BVPOS[1]*s.offsetHeight,behavior:'instant'})};go();window.addEventListener('load',go)}
(function(){const f=document.getElementById('anfrage'),err=document.getElementById('anfrageErr');f.addEventListener('submit',e=>{e.preventDefault();const v=n=>f.elements[n].value.trim();err.hidden=!!v('name');if(!v('name')){f.elements.name.focus();return}
const t=['Baobab View',f.elements.want.selectedOptions[0].textContent,'Name: '+v('name'),v('email')&&'E-Mail: '+v('email'),v('tel')&&'Tel.: '+v('tel')].filter(Boolean).join('\\n');
if(e.submitter&&e.submitter.value==='mail')location.href='mailto:info@cececonsult.com?subject='+encodeURIComponent('Baobab View')+'&body='+encodeURIComponent(t);else window.open('https://wa.me/254113056580?text='+encodeURIComponent(t),'_blank','noopener')})})();
document.querySelectorAll('video[data-play]').forEach(v=>{if(!('IntersectionObserver' in window)){v.play();return}new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)v.play().catch(()=>{});else v.pause()}),{rootMargin:'200px'}).observe(v)});`;

for (const l of LANGS) {
  const d = T[l], x = LANGS.indexOf(l), base = l === 'en' ? '' : '../';
  let h = src.replace('<html lang="de">', `<html lang="${l}">`).replace('<!--HEAD-->', () => head(l, base)).replace('%FONTS%', () => rd('src/fonts.css').trim());
  h = h.replace('<body>', () => `<body><script>try{var BVPOS=JSON.parse(sessionStorage.getItem('bv-pos'));sessionStorage.removeItem('bv-pos')}catch(e){}</script>`);
  if (!h.includes('var BVPOS')) throw Error('body-Tag nicht gefunden');
  // Texte und Beschriftungen fest in die Seite schreiben
  h = h.replace(/<(\w+)([^>]*?) data-t="(\w+)"([^>]*)>[^<]*<\/\1>/g, (m, t, a, k, b) => { if (!(k in d)) throw Error(`Text fehlt: ${l}.${k}`); return `<${t}${a} data-t="${k}"${b}>${esc(d[k])}</${t}>`; });
  h = h.replace(/<[^>]* data-ta="([\w-]+):(\w+)"[^>]*>/g, (m, a, k) => { if (!(k in d)) throw Error(`Text fehlt: ${l}.${k}`); return m.replace(new RegExp(` ${a}="[^"]*"`), () => ` ${a}="${att(d[k])}"`); });
  // Feste deutsche Schreibweisen anpassen
  if (l !== 'de') {
    const F = { en: ['KES 6.5M', 'Indian Ocean', 'Gallery', 'Phases', 'Email'], it: ['KES 6,5 mln', 'Oceano Indiano', 'Galleria', 'Fasi', 'E-mail'], nl: ['KES 6,5 mln', 'Indische Oceaan', 'Galerij', 'Fasen', 'E-mail'] }[l];
    h = h.replace(/KES 6,5 Mio\./g, F[0]).replace(/>Indischer Ozean</g, `>${F[1]}<`).replace(/"Galerie"/g, `"${F[2]}"`).replace(/"Phasen"/g, `"${F[3]}"`).replace(/>E-Mail</g, `>${F[4]}<`);
    if (l === 'en') h = h.replace(/>(\d),(\d) km</g, '>$1.$2 km<').replace('>4,85 ★<', '>4.85 ★<');
  }
  h = h.replace('id="inv" class="ivg"></div>', () => `id="inv" class="ivg">${inventory(l)}</div>`);
  // Bilder: Alttext, Maße, passende Größe, spätes Laden
  let first = true;
  h = h.replace(/<img ([^>]*?)src="img\/([\w-]+)\.jpg"([^>]*)>/g, (m, a, k, b) => {
    const hero = first; first = false; const s = M[k], n = `${base}img/${B[k][0]}`;
    const rest = (a + b).replace(/ ?(alt|data-ta|loading)="[^"]*"/g, '').trim();
    return `<img src="${n}.webp"${s.s ? ` srcset="${n}-800.webp 800w, ${n}.webp ${s.w}w" sizes="${hero ? '100vw' : '(max-width:900px) 100vw, 60vw'}"` : ''} width="${s.w}" height="${s.h}" alt="${att(B[k][x + 1])}" ${hero ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'} ${rest}>`;
  });
  h = h.replace(/(["'])img\/([\w-]+)\.jpg\1/g, (m, q, k) => `${q}${base}img/${B[k][0]}.webp${q}`).replace(/src="img\//g, `src="${base}img/`).replace(/%BASE%/g, base);
  for (const o of LANGS) h = h.split(`%L_${o}%`).join(o === l ? './' : base + DIR[o] || './');
  h = h.split(`data-l="${l}"`).join(`data-l="${l}" aria-current="true"`).replace(/(<span class="lsc">)\w+/g, `$1${l.toUpperCase()}`);
  const keys = [...new Set([...h.matchAll(/['"]((?:i\w+L)|(?:p\d+))['"]\]/g)].map(m => m[1]))];
  const run = Object.fromEntries(LANGS.map(o => [o, Object.fromEntries((o === l ? [...NAV, ...keys] : NAV).map(k => [k, T[o][k]]))]));
  h = h.replace('%T%', () => JSON.stringify(run)).replace('%EXTRA%', () => EXTRA);
  h = h.replace(/ data-ta="[^"]*"/g, '');
  const left = h.match(/%[A-Z_]{1,8}\w*%|src\/img|\.jpg"(?=[^>]*class)/); if (left) throw Error('Rest: ' + left[0]);
  fs.mkdirSync(path.join(R, DIR[l]), { recursive: true }); fs.writeFileSync(path.join(R, DIR[l], 'index.html'), h);
}
const today = new Date().toISOString().slice(0, 10), alt = ['en', 'de', 'it', 'nl'].map(x => `<xhtml:link rel="alternate" hreflang="${x}" href="${SITE + DIR[x]}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}"/>`;
fs.writeFileSync(path.join(R, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n` +
  ['en', 'de', 'it', 'nl'].map(l => `<url><loc>${SITE + DIR[l]}</loc><lastmod>${today}</lastmod>${alt}${l === 'en' ? Object.keys(B).map(k => `<image:image><image:loc>${abs(k)}</image:loc></image:image>`).join('') : ''}</url>`).join('\n') + '\n</urlset>\n');
fs.writeFileSync(path.join(R, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
fs.writeFileSync(path.join(R, '.htaccess'), `# erzeugt von tools/build.js
Options -Indexes
AddType image/webp .webp
AddType font/woff2 .woff2
<IfModule mod_rewrite.c>
RewriteEngine On
${LIVE ? `RewriteCond %{REQUEST_URI} !^/\\.well-known/
RewriteCond %{HTTPS} !=on [OR]
RewriteCond %{HTTP_HOST} !^cececonsult\\.com$ [NC]
RewriteRule ^(.*)$ https://cececonsult.com/$1 [R=301,L]
` : ''}# Adressen der alten Website
RewriteCond %{HTTP_HOST} cececonsult\\.com$ [NC]
RewriteRule ^(for-sale|baobab-view|rentals|reno-house|sastom-house|sample-page)/?$ https://cececonsult.com/ [R=301,L]
</IfModule>
<IfModule mod_deflate.c>
AddOutputFilterByType DEFLATE text/html text/css application/javascript application/json application/xml image/svg+xml
</IfModule>
<IfModule mod_expires.c>
ExpiresActive On
ExpiresByType text/html "access plus 0 seconds"
ExpiresByType image/webp "access plus 6 months"
ExpiresByType image/jpeg "access plus 6 months"
ExpiresByType video/mp4 "access plus 6 months"
ExpiresByType font/woff2 "access plus 1 year"
</IfModule>
`);
console.log(`Gebaut: ${LANGS.map(l => '/' + DIR[l]).join(' ')} (${LIVE ? 'LIVE, für Google freigegeben' : 'Vorschau, noindex'})`);
