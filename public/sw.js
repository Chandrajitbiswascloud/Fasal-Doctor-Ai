/**
 * Service Worker for Fasal Doctor (ফসল ডাক্তার)
 * Static app shell caching with strict privacy protection.
 * NEVER caches API responses, authenticated routes, diagnosis images, or external API calls.
 */

const CACHE_NAME = "fasal-doctor-shell-v2";

const STATIC_APP_SHELL = [
  "/",
  "/offline",
  "/manifest.webmanifest",
  "/icon-192.svg",
  "/icon-512.svg",
];

const EXCLUDED_PATTERNS = [
  /\/api\//,
  /\/auth\//,
  /\/dashboard/,
  /\/profile/,
  /\/settings/,
  /\/history/,
  /\/my-crops/,
  /storage\.objects/,
  /supabase\.co/,
  /generativelanguage\.googleapis\.com/,
  /api\.data\.gov\.in/,
  /api\.open-meteo\.com/,
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_APP_SHELL).catch(() => {
        // Ignore precache failures during offline install
      });
    })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
          return undefined;
        })
      );
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  // Bypass non-GET, cross-origin, Authorization-bearing, and sensitive routes
  const isExcluded =
    EXCLUDED_PATTERNS.some((p) => p.test(url.pathname) || p.test(url.href)) ||
    event.request.method !== "GET" ||
    url.origin !== self.location.origin ||
    event.request.headers.has("authorization");

  if (isExcluded) {
    return;
  }

  // Navigation requests: Network first, fallback to /offline (never cache authenticated pages)
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(() => caches.match("/offline"))
    );
    return;
  }

  // Same-origin static assets only
  if (
    url.pathname.startsWith("/_next/static/") ||
    url.pathname.endsWith(".svg") ||
    url.pathname.endsWith(".png") ||
    url.pathname.endsWith(".css") ||
    url.pathname.endsWith(".woff2")
  ) {
    event.respondWith(
      caches.match(event.request).then((cached) => {
        const fetchPromise = fetch(event.request)
          .then((networkResponse) => {
            const cacheControl = networkResponse.headers.get("cache-control") || "";
            if (
              networkResponse &&
              networkResponse.status === 200 &&
              networkResponse.type === "basic" &&
              !cacheControl.includes("no-store") &&
              !cacheControl.includes("private")
            ) {
              const responseClone = networkResponse.clone();
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(event.request, responseClone);
              });
            }
            return networkResponse;
          })
          .catch(() => cached);

        return cached || fetchPromise;
      })
    );
  }
});
