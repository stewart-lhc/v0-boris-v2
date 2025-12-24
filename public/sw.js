// Service Worker for Volume Shader - Performance Optimization
const CACHE_NAME = 'volumeshader-v1';
const STATIC_CACHE = 'volumeshader-static-v1';
const DYNAMIC_CACHE = 'volumeshader-dynamic-v1';

// Static assets to precache
const PRECACHE_ASSETS = [
  '/',
  '/logo-32.avif',
  '/logo-32.webp',
  '/logo-192.avif',
  '/logo-192.webp',
  '/favicon.ico',
  '/favicon-16x16.png',
  '/favicon-32x32.png',
  '/apple-touch-icon.png',
];

// Cache strategies
const CACHE_STRATEGIES = {
  // Cache first - for static assets
  cacheFirst: async (request, cacheName) => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(request);
    if (cached) return cached;

    try {
      const response = await fetch(request);
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      return new Response('Offline', { status: 503 });
    }
  },

  // Network first - for dynamic content
  networkFirst: async (request, cacheName) => {
    try {
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(cacheName);
        cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await caches.match(request);
      return cached || new Response('Offline', { status: 503 });
    }
  },

  // Stale while revalidate - for API responses
  staleWhileRevalidate: async (request, cacheName) => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(request);

    const fetchPromise = fetch(request).then(response => {
      if (response.ok) {
        cache.put(request, response.clone());
      }
      return response;
    });

    return cached || fetchPromise;
  }
};

// Install event - precache static assets
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames
          .filter(name => name !== STATIC_CACHE && name !== DYNAMIC_CACHE)
          .map(name => caches.delete(name))
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event - handle requests with appropriate strategy
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') return;

  // Skip Chrome extension and non-http requests
  if (!url.protocol.startsWith('http')) return;

  // Skip API requests (except leaderboard which can be cached)
  if (url.pathname.startsWith('/api/') && !url.pathname.includes('/leaderboard')) {
    return;
  }

  // Determine caching strategy based on request type
  let strategy;
  let cacheName;

  // Static assets - cache first
  if (
    url.pathname.match(/\.(js|css|woff2?|png|jpg|jpeg|webp|avif|svg|ico)$/) ||
    url.pathname.startsWith('/_next/static/')
  ) {
    strategy = CACHE_STRATEGIES.cacheFirst;
    cacheName = STATIC_CACHE;
  }
  // Next.js image optimization - cache first
  else if (url.pathname.startsWith('/_next/image')) {
    strategy = CACHE_STRATEGIES.cacheFirst;
    cacheName = STATIC_CACHE;
  }
  // CDN data - stale while revalidate
  else if (url.pathname.startsWith('/cdn/')) {
    strategy = CACHE_STRATEGIES.staleWhileRevalidate;
    cacheName = DYNAMIC_CACHE;
  }
  // HTML pages - network first
  else if (request.headers.get('accept')?.includes('text/html')) {
    strategy = CACHE_STRATEGIES.networkFirst;
    cacheName = DYNAMIC_CACHE;
  }
  // Default - network first
  else {
    strategy = CACHE_STRATEGIES.networkFirst;
    cacheName = DYNAMIC_CACHE;
  }

  event.respondWith(strategy(request, cacheName));
});

// Handle messages from main thread
self.addEventListener('message', event => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting();
  }
});
