const CACHE_NAME = 'insta-saver-v1';
// List the files that should be cached on installation
const urlsToCache = [
  '/',
  '/index.html',
  '/style.css',
  '/script.js',
  '/manifest.json',
  // Add placeholder icons here if you create them later
  // '/icon-192x192.png', 
  // '/icon-512x512.png' 
];

// Install event: Cache essential files
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Opened cache, caching essential files.');
        return cache.addAll(urlsToCache);
      })
      .then(() => self.skipWaiting()) // Activate new service worker immediately
  );
});

// Activate event: Clean up old caches
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim()) // Take control of all open pages
  );
});

// Fetch event: Serve cached content first, then fallback to network
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Cache hit - return the resource from the cache
        if (response) {
          return response;
        }
        // Not in cache - fetch from network
        return fetch(event.request).then(
          networkResponse => {
            // Check if we received a valid response
            if(!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
              return networkResponse;
            }
            
            // Clone the response, use one for the cache, and one for the browser
            const responseToCache = networkResponse.clone();
            
            caches.open(CACHE_NAME)
              .then(cache => {
                // IMPORTANT: We only cache successful network responses that aren't opaque (like CORS errors)
                cache.put(event.request, responseToCache);
              });

            return networkResponse;
          }
        );
      }).catch(error => {
          // Optional: Serve an offline page if fetching fails completely
          console.error('Fetch failed:', error);
          // return caches.match('/offline.html'); // Uncomment if you create an offline.html file
          return new Response(null, { status: 404 });
      })
  );
});