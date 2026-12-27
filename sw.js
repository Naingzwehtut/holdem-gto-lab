/**
 * Offline support. Requests go to the network first, so visitors always get the latest version;
 * the saved copy is used only when the network fails or takes too long.
 * tests/offline.test.js checks that FILES lists every file the app needs.
 */
const PREFIX = 'holdem-gto-lab-';
const CACHE = PREFIX + 'v1';
const TIMEOUT = 4000;
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];
const FILES = [
  'index.html',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'samples/ggpoker-6max.txt',
  'samples/pokerstars-6max.txt',
  'src/data/notes.js',
  'src/data/spots.js',
  'src/engine/cards.js',
  'src/engine/equity.js',
  'src/engine/evaluator.js',
  'src/engine/ranges.js',
  'src/main.js',
  'src/review/handHistory.js',
  'src/review/handText.js',
  'src/review/scanner.js',
  'src/styles.css',
  'src/ui/analyzerView.js',
  'src/ui/cardTyping.js',
  'src/ui/dom.js',
  'src/ui/equityView.js',
  'src/ui/learnView.js',
  'src/ui/nav.js',
  'src/ui/practiceView.js',
  'src/ui/rangesView.js',
  'src/ui/reviewView.js',
];
const urls = new Set(FILES.map((f) => new URL(f, self.registration.scope).href));
const HOME = new URL('index.html', self.registration.scope).href;

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll([...urls].map((u) => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  // Other sites share this origin on GitHub Pages, so only remove this app's old caches.
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const isFont = FONT_HOSTS.includes(url.hostname);
  let key = isFont ? url.href : url.origin + url.pathname;
  if (key === self.registration.scope) key = HOME;
  if (isFont || urls.has(key)) e.respondWith(networkFirst(e, key));
});

async function networkFirst(event, key) {
  const cache = await caches.open(CACHE);
  const isApp = urls.has(key);
  const network = fetch(event.request, isApp ? { cache: 'no-cache' } : {}).then(async (reply) => {
    const res = isApp && reply.ok ? alwaysCheck(reply) : reply;
    // Font stylesheets are cross-origin, so their responses are opaque.
    if (res.ok || res.type === 'opaque') await cache.put(key, res.clone()).catch(() => {});
    return res;
  });
  event.waitUntil(network.catch(() => {}));
  const saved = await cache.match(key);
  if (!saved) return network;
  let timer;
  const late = new Promise((resolve) => (timer = setTimeout(() => resolve(saved), TIMEOUT)));
  const res = await Promise.race([network.catch(() => saved), late]);
  clearTimeout(timer);
  return res.status >= 500 ? saved : res;
}

/**
 * GitHub Pages lets browsers reuse files for 10 minutes, which can mix old and new files after an update.
 * This makes the page check for a newer copy every time instead.
 */
function alwaysCheck(res) {
  const headers = new Headers(res.headers);
  headers.set('Cache-Control', 'no-cache');
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}
