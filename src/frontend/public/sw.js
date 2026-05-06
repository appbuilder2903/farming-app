const CACHE_NAME = "cropwis-ai-v1";
const STATIC_CACHE = "cropwis-static-v1";
const DYNAMIC_CACHE = "cropwis-dynamic-v1";

// Core assets for offline functionality
const CORE_ASSETS = [
  "/",
  "/index.html", 
  "/manifest.webmanifest",
  "/pwa-192.png",
  "/pwa-512.png",
  "/favicon.ico"
];

// API endpoints to cache
const CACHEABLE_APIS = [
  '/api/weather',
  '/api/market-prices',
  '/api/news'
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys.map((key) => {
            if (key !== STATIC_CACHE && key !== DYNAMIC_CACHE) {
              return caches.delete(key);
            }
            return Promise.resolve();
          })
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== "GET") return;

  // Cache-first strategy for static assets
  if (isStaticAsset(request.url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        
        return fetch(request)
          .then((response) => {
            if (!response || response.status !== 200) return response;
            
            const copy = response.clone();
            caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy));
            return response;
          });
      })
    );
    return;
  }

  // Network-first for API calls with cache fallback
  if (isApiCall(request.url)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (!response || response.status !== 200) return response;
          
          const copy = response.clone();
          caches.open(DYNAMIC_CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => {
          // Return cached version if network fails
          return caches.match(request);
        })
    );
    return;
  }

  // Cache-first for everything else
  event.respondWith(
    caches.match(request)
      .then((cached) => {
        if (cached) {
          // Update cache in background
          updateCacheInBackground(request);
          return cached;
        }

        return fetch(request)
          .then((response) => {
            if (!response || response.status !== 200 || response.type !== "basic") {
              return response;
            }

            const copy = response.clone();
            caches.open(DYNAMIC_CACHE).then((cache) => cache.put(request, copy));
            return response;
          })
          .catch(() => {
            // Return offline page for navigation requests
            if (request.destination === 'document') {
              return caches.match('/') || new Response('Offline - CropWis AI', {
                status: 503,
                statusText: 'Service Unavailable'
              });
            }
          });
      })
  );
});

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  if (event.tag === 'query-history-sync') {
    event.waitUntil(syncQueryHistory());
  }
  if (event.tag === 'offline-actions') {
    event.waitUntil(processOfflineActions());
  }
});

// Push notifications
self.addEventListener('push', (event) => {
  const options = {
    body: event.data ? event.data.text() : 'New agricultural update from CropWis AI',
    icon: '/pwa-192.png',
    badge: '/pwa-192.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'open',
        title: 'Open App',
        icon: '/pwa-192.png'
      },
      {
        action: 'dismiss',
        title: 'Dismiss',
        icon: '/pwa-192.png'
      }
    ]
  };

  event.waitUntil(
    self.registration.showNotification('CropWis AI', options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'open') {
    event.waitUntil(
      clients.openWindow('/')
    );
  }
});

// Helper functions
function isStaticAsset(url) {
  return url.includes('.js') || 
         url.includes('.css') || 
         url.includes('.png') || 
         url.includes('.jpg') || 
         url.includes('.jpeg') || 
         url.includes('.svg') ||
         url.includes('.ico') ||
         url.includes('.woff') ||
         url.includes('.woff2');
}

function isApiCall(url) {
  return CACHEABLE_APIS.some(api => url.includes(api));
}

function updateCacheInBackground(request) {
  fetch(request)
    .then((response) => {
      if (response.ok) {
        caches.open(DYNAMIC_CACHE)
          .then((cache) => cache.put(request, response.clone()));
      }
    })
    .catch(() => {
      // Silently fail cache update
    });
}

async function syncQueryHistory() {
  // Sync offline query history when online
  try {
    const offlineHistory = localStorage.getItem('argi_offline_query_history');
    if (offlineHistory) {
      // Process and sync with server
      console.log('Syncing query history...');
      localStorage.removeItem('argi_offline_query_history');
    }
  } catch (error) {
    console.error('Failed to sync query history:', error);
  }
}

async function processOfflineActions() {
  // Process any offline actions like image uploads
  console.log('Processing offline actions...');
}
