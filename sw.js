const CACHE_NAME = 'reproductor-dj-v1';
// Lista de archivos que componen el "cascarón" de la aplicación.
const URLS_TO_CACHE = [
  './REPRODUCTOR.html',
  './manifest.json',
  './icon.png',
  './icon-192.png',
  './icon-512.png',
  // Archivos de terceros (CDN) para que también funcionen offline
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/jsmediatags/3.9.5/jsmediatags.min.js',
  'https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap'
];

// Evento 'install': se dispara cuando el Service Worker se instala.
// Aquí es donde cacheamos los archivos principales de la aplicación.
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Cache abierto, añadiendo archivos principales.');
        return cache.addAll(URLS_TO_CACHE);
      })
      .catch(err => {
        console.error('Falló el cacheo inicial:', err);
      })
  );
});

// Evento 'activate': se dispara cuando el Service Worker se activa.
// Aquí limpiamos cachés antiguos para mantener todo actualizado.
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Service Worker: Limpiando caché antiguo:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Evento 'fetch': intercepta todas las peticiones de red.
// Estrategia: "Cache, y si falla, ve a la red" (Cache First).
self.addEventListener('fetch', event => {
  // Ignoramos peticiones que no son GET para evitar problemas
  if (event.request.method !== 'GET') {
      return;
  }

  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Si la respuesta está en el caché, la devolvemos.
        if (response) {
          return response;
        }
        // Si no, la buscamos en la red.
        return fetch(event.request);
      })
  );
});