/* Mavrični prijatelji · service worker (offline)
   Ob vsaki spremembi datotek aplikacije povečaj VERZIJA, da se lupina osveži. */
const VERZIJA = 'v1.6.0';
const LUPINA = 'mp-lupina-' + VERZIJA;
const ZVOK = 'mp-zvok-v1'; // posnetki ostanejo shranjeni tudi ob novi verziji lupine

const DATOTEKE = [
  './',
  'index.html',
  'mavricni_travnik.html',
  'manifest.json',
  'css/fonts.css',
  'css/igra.css',
  'css/app.css',
  'css/predstran.css',
  'js/predstran.js',
  'img/pobarvano-01.jpg',
  'img/diploma.jpg',
  'js/app.js',
  'js/barvanje.js',
  'js/diploma.js',
  'js/dosezki.js',
  'js/spomin.js',
  'js/kartica.js',
  'img/liki/rubi.png',
  'img/liki/oli.png',
  'img/liki/lulu.png',
  'img/liki/pino.png',
  'img/liki/milo.png',
  'img/liki/bruno.png',
  'js/admin.js',
  'img/liki.jpg',
  'img/og.jpg',
  'img/diploma-primer.jpg',
  'img/kartica-primer.jpg',
  'img/qr/qr_predstran.png',
  'img/qr/qr_zgodba_01.png',
  'img/qr/qr_zgodba_02.png',
  'img/qr/qr_zgodba_03.png',
  'img/qr/qr_zgodba_04.png',
  'img/qr/qr_zgodba_05.png',
  'img/qr/qr_zgodba_06.png',
  'img/qr/qr_zgodba_07.png',
  'img/qr/qr_zgodba_08.png',
  'img/qr/qr_zgodba_09.png',
  'img/qr/qr_zgodba_10.png',
  'img/naslovnice/01.jpg',
  'img/pobarvanke/01.jpg',
  'js/podatki.js',
  'js/besedila-sl.js',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
    'fonts/fredoka-latin-500-normal.woff2',
    'fonts/fredoka-latin-600-normal.woff2',
    'fonts/fredoka-latin-700-normal.woff2',
    'fonts/fredoka-latin-ext-500-normal.woff2',
    'fonts/fredoka-latin-ext-600-normal.woff2',
    'fonts/fredoka-latin-ext-700-normal.woff2',
    'fonts/nunito-latin-600-normal.woff2',
    'fonts/nunito-latin-700-normal.woff2',
    'fonts/nunito-latin-800-normal.woff2',
    'fonts/nunito-latin-ext-600-normal.woff2',
    'fonts/nunito-latin-ext-700-normal.woff2',
    'fonts/nunito-latin-ext-800-normal.woff2',
  '/assets/rx-cloud/rx-cloud.js'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(LUPINA)
      .then((c) => Promise.all(DATOTEKE.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('mp-lupina-') && k !== LUPINA).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.tip === 'POSODOBI_LUPINO') {
    e.waitUntil(caches.open(LUPINA).then((c) =>
      Promise.all(DATOTEKE.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => null)))));
  }
});

// Posnetek iz predpomnilnika z odgovorom 206 (Safari/iOS predvaja zvok samo z Range odgovori)
async function rangeOdgovor(req, cached) {
  const range = req.headers.get('range');
  const blob = await cached.blob();
  if (!range) {
    return new Response(blob, { status: 200, headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': blob.size, 'Accept-Ranges': 'bytes' } });
  }
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  let start = m[1] ? parseInt(m[1], 10) : 0;
  let end = m[2] ? parseInt(m[2], 10) : blob.size - 1;
  if (!m[1] && m[2]) { start = Math.max(0, blob.size - parseInt(m[2], 10)); end = blob.size - 1; }
  end = Math.min(end, blob.size - 1);
  if (start >= blob.size || start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + blob.size } });
  }
  return new Response(blob.slice(start, end + 1), {
    status: 206,
    headers: { 'Content-Type': 'audio/mpeg', 'Content-Length': end - start + 1, 'Content-Range': 'bytes ' + start + '-' + end + '/' + blob.size, 'Accept-Ranges': 'bytes' }
  });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Supabase, Google, CDN – vedno splet

  // Zvok: najprej shranjena kopija, sicer splet
  if (url.pathname.endsWith('.mp3')) {
    e.respondWith(
      caches.match(url.origin + url.pathname).then((hit) => hit ? rangeOdgovor(req, hit) : fetch(req))
    );
    return;
  }

  // Strani (tudi ?zgodba=3 iz QR kode): splet najprej (sveža verzija), brez povezave shranjena kopija
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((r) => {
        if (r.ok) { const copy = r.clone(); caches.open(LUPINA).then((c) => c.put(url.pathname.endsWith('/') ? 'index.html' : url.pathname, copy)); }
        return r;
      }).catch(() =>
        caches.match(req, { ignoreSearch: true })
          .then((hit) => hit || caches.match(url.pathname.endsWith('/') ? 'index.html' : url.pathname, { ignoreSearch: true }))
          .then((hit) => hit || caches.match('index.html'))
      )
    );
    return;
  }

  // Ostalo (CSS, JS, pisave, ikone): predpomnilnik najprej, v ozadju osvežimo
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      const net = fetch(req).then((r) => {
        if (r.ok && r.type === 'basic') { const copy = r.clone(); caches.open(LUPINA).then((c) => c.put(req, copy)); }
        return r;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
