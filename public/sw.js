const CACHE_NAME = "cero-fallos-v2";

const SHELL_URLS = ["/offline"];

function shouldNeverCache(pathname) {
  if (["/acceder", "/cuenta", "/mi-carnet"].some((root) => pathname === root || pathname.startsWith(`${root}/`))) return true;
  if (pathname.startsWith("/api/")) return true;
  if (pathname.startsWith("/ingest/")) return true;
  return false;
}

function isStaticAsset(pathname) {
  return (
    pathname.startsWith("/_next/static/") ||
    pathname.endsWith(".png") ||
    pathname.endsWith(".ico") ||
    pathname.endsWith(".svg") ||
    pathname.endsWith(".woff2")
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(SHELL_URLS.map((url) => cache.add(url)));
    }),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (shouldNeverCache(url.pathname)) {
    event.respondWith(fetch(request).catch(() => {
      if (request.mode !== "navigate") return Response.error();
      return new Response('<!doctype html><html lang="es"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Sin conexión · Cero Fallos</title><main><h1>Vuelve a conectarte</h1><p>Para proteger tu cuenta, Mi carnet necesita conexión a internet.</p><a href="/mi-carnet">Reintentar</a></main></html>', { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }));
    return;
  }

  // Refresh branding on the next online visit and retain the offline fallback.
  if (
    url.pathname === "/manifest.webmanifest" ||
    url.pathname === "/apple-touch-icon.png" ||
    url.pathname.startsWith("/favicon") ||
    url.pathname.startsWith("/icons/")
  ) {
    event.respondWith(networkFirst(request));
    return;
  }
  if (isStaticAsset(url.pathname)) {
    event.respondWith(cacheFirst(request));
    return;
  }

  const acceptsHtml = request.headers.get("accept")?.includes("text/html");
  if (request.mode === "navigate" || acceptsHtml) {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  event.respondWith(networkFirst(request));
});

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;

  try {
    const response = await fetch(request);
    if (response.ok && !/private|no-store/i.test(response.headers.get("cache-control") ?? "")) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    return cached ?? Response.error();
  }
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok && !/private|no-store/i.test(response.headers.get("cache-control") ?? "")) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    return cached ?? Response.error();
  }
}

async function networkFirstNavigation(request) {
  try {
    const response = await fetch(request);
    if (response.ok && !/private|no-store/i.test(response.headers.get("cache-control") ?? "")) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;

    const offline = await caches.match("/offline");
    if (offline) return offline;

    return Response.error();
  }
}
