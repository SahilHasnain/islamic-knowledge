import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDirectory = path.join(repositoryRoot, "out");
const publicSwPath = path.join(repositoryRoot, "public", "sw.js");
const outSwPath = path.join(outDirectory, "sw.js");

function walk(directory, prefix = "") {
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...walk(full, relative));
    else files.push({ relative, full });
  }
  return files;
}

function toUrlPath(relative) {
  return `/${relative.split(path.sep).join("/")}`;
}

function isPrecacheAsset(file) {
  const url = toUrlPath(file.relative);
  if (url === "/sw.js") return false;
  if (url.endsWith(".map")) return false;
  return (
    url === "/" ||
    url === "/index.html" ||
    url === "/index.txt" ||
    url === "/offline.html" ||
    url === "/manifest.webmanifest" ||
    url === "/favicon.ico" ||
    url === "/icon.png" ||
    url === "/twa-icon.svg" ||
    url === "/404.html" ||
    url === "/_not-found.html" ||
    url === "/_not-found.txt" ||
    url.startsWith("/icons/") ||
    url.startsWith("/fonts/") ||
    url.startsWith("/_next/static/") ||
    url.startsWith("/__next.")
  );
}

function buildVersion(files) {
  const hash = createHash("sha1");
  for (const file of files) {
    hash.update(file.url);
    hash.update("\0");
    hash.update(String(statSync(file.full).size));
    hash.update("\0");
  }
  return hash.digest("hex").slice(0, 12);
}

const files = walk(outDirectory).map((file) => ({ ...file, url: toUrlPath(file.relative) }));
const precacheFiles = files.filter(isPrecacheAsset).sort((a, b) => a.url.localeCompare(b.url));
const version = buildVersion(precacheFiles);
const precacheUrls = Array.from(new Set(["/", "/offline.html", ...precacheFiles.map((file) => file.url)])).sort();

const sw = `const VERSION = ${JSON.stringify(version)};
const SHELL_CACHE = \`dar-al-kutub-shell-\${VERSION}\`;
const RUNTIME_CACHE = \`dar-al-kutub-runtime-\${VERSION}\`;
const OFFLINE_URL = "/offline.html";
const PRECACHE_URLS = ${JSON.stringify(precacheUrls)};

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
  const htmlCandidate = requestPath === "/" ? "/index.html" : (requestPath.endsWith(".html") ? requestPath : \`\${requestPath}.html\`);
  const candidates = [
    request,
    normalized.toString(),
    requestPath,
    htmlCandidate,
    requestPath.endsWith(".txt") ? requestPath : \`\${requestPath}.txt\`,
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
`;

writeFileSync(publicSwPath, sw, "utf8");
writeFileSync(outSwPath, sw, "utf8");
console.log(`Generated service worker (${precacheUrls.length} precached URLs, version ${version})`);
