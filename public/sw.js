const VERSION = "48e6b93c627b";
const SHELL_CACHE = `dar-al-kutub-shell-${VERSION}`;
const RUNTIME_CACHE = `dar-al-kutub-runtime-${VERSION}`;
const OFFLINE_URL = "/offline.html";
const PRECACHE_URLS = ["/","/404.html","/__next.__PAGE__.txt","/__next._full.txt","/__next._tree.txt","/_next/static/chunks/0cz1d0mv5g_q7.js","/_next/static/chunks/0fsc5nj7f09jd.js","/_next/static/chunks/0umf92h1sb77c.js","/_next/static/chunks/1-9dyrc39prri.js","/_next/static/chunks/1_x8w0rrhyon3.js","/_next/static/chunks/1r-6lny_1q_5o.css","/_next/static/chunks/1x6obpmlu1_c2.js","/_next/static/chunks/2b7pwudxu337m.js","/_next/static/chunks/2khxl0v1q4i6n.js","/_next/static/chunks/2n5qeheznvl4u.js","/_next/static/chunks/2r4s4h5xul1n-.js","/_next/static/chunks/turbopack-3-ry682tkyiqk.js","/_next/static/media/20aee433927f7d4b-s.22-vwy_zcz7be.woff2","/_next/static/media/256e1f7f180674ba-s.3_q_pmj-3v7pv.woff2","/_next/static/media/292081311a6a8abc-s.3z1vcboutudqk.woff2","/_next/static/media/68d403cf9f2c68c5-s.p.012bmydply3go.woff2","/_next/static/media/753b6407f468151f-s.11jlrhjosin9v.woff2","/_next/static/media/830f78e214d3db4d-s.25-okjhyu-v8d.woff2","/_next/static/media/b0db33b4a6649cdd-s.p.0y0w7afv-0ok6.woff2","/_next/static/media/be3bf58b83159894-s.0kupvvif_223v.woff2","/_next/static/media/f7390eb5cfa0b4e3-s.27u35dp__llqx.woff2","/_next/static/tTT6aNG6iSm-e51ekY-41/_buildManifest.js","/_next/static/tTT6aNG6iSm-e51ekY-41/_clientMiddlewareManifest.js","/_next/static/tTT6aNG6iSm-e51ekY-41/_ssgManifest.js","/_not-found.html","/_not-found.txt","/fonts/noto-naskh-arabic.ttf","/icon.png","/icons/icon-192.png","/icons/icon-512.png","/icons/icon-maskable-512.png","/index.html","/index.txt","/manifest.webmanifest","/offline.html","/twa-icon.svg"];

const PRECACHE_URL_SET = new Set(PRECACHE_URLS);

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await cache.addAll(PRECACHE_URLS);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => (key.startsWith("dar-al-kutub-shell-") || key.startsWith("dar-al-kutub-runtime-")) && key !== SHELL_CACHE && key !== RUNTIME_CACHE)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

function isCacheableAsset(pathname) {
  return pathname.startsWith("/_next/static/")
    || pathname.startsWith("/fonts/")
    || pathname.startsWith("/icons/")
    || pathname.startsWith("/covers/")
    || pathname.startsWith("/book-data/")
    || pathname === "/manifest.webmanifest"
    || pathname === "/icon.png"
    || pathname === "/twa-icon.svg"
    || pathname === "/favicon.ico";
}

async function networkFirstNavigation(event) {
  const request = event.request;
  const cache = await caches.open(SHELL_CACHE);
  const normalized = new URL(request.url);
  normalized.hash = "";
  const requestPath = normalized.pathname.endsWith("/") && normalized.pathname !== "/"
    ? normalized.pathname.slice(0, -1)
    : normalized.pathname;
  const htmlCandidate = requestPath === "/" ? "/index.html" : (requestPath.endsWith(".html") ? requestPath : `${requestPath}.html`);
  const candidates = [
    request,
    normalized.toString(),
    requestPath,
    htmlCandidate,
    requestPath.endsWith(".txt") ? requestPath : `${requestPath}.txt`,
  ];

  let cachedResponse;
  for (const candidate of candidates) {
    cachedResponse = await cache.match(candidate, { ignoreSearch: true });
    if (cachedResponse) break;
  }

  const networkPromise = fetch(request).then(async (response) => {
    if (response && response.ok) {
      await cache.put(request, response.clone());
      if (htmlCandidate !== normalized.toString()) await cache.put(htmlCandidate, response.clone());
    }
    return response;
  }).catch(() => undefined);

  if (cachedResponse) {
    event.waitUntil(networkPromise.then(() => undefined));
    return cachedResponse;
  }

  const response = await networkPromise;
  if (response) return response;

  const offline = await cache.match(OFFLINE_URL);
  if (offline) return offline;
  return new Response("You are offline.", {
    status: 503,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

async function staleWhileRevalidateAsset(event) {
  const request = event.request;
  const url = new URL(request.url);
  const shellCache = await caches.open(SHELL_CACHE);
  const runtimeCache = await caches.open(RUNTIME_CACHE);
  const cached = (await shellCache.match(request)) || (await runtimeCache.match(request));
  const networkPromise = fetch(request).then(async (response) => {
    if (response && (response.ok || response.type === "opaque")) {
      const target = PRECACHE_URL_SET.has(url.pathname) ? shellCache : runtimeCache;
      await target.put(request, response.clone());
    }
    return response;
  }).catch(() => undefined);

  if (cached) {
    event.waitUntil(networkPromise.then(() => undefined));
    return cached;
  }

  const response = await networkPromise;
  if (response) return response;
  return cached || new Response("", { status: 504 });
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(event));
    return;
  }

  if (isCacheableAsset(url.pathname) || PRECACHE_URL_SET.has(url.pathname)) {
    event.respondWith(staleWhileRevalidateAsset(event));
  }
});
