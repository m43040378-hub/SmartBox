/**
 * SmartBox — offline app shell (service worker).
 * Precaches the static shell so the web version keeps working without a network.
 * Bump SHELL_VERSION together with APP_VERSION when files change.
 */
const SHELL_VERSION = '0.1.0';
const CACHE_NAME = `smartbox-shell-${SHELL_VERSION}`;

const SHELL_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/styles.css',
  './js/app.js',
  './js/i18n.js',
  './js/store.js',
  './js/core/brand.js',
  './js/core/icons.js',
  './js/core/modal.js',
  './js/core/toast.js',
  './js/core/utils.js',
  './js/providers/base.js',
  './js/providers/gemini.js',
  './js/providers/groq.js',
  './js/providers/nvidia.js',
  './js/providers/openai.js',
  './js/providers/openai-compatible.js',
  './js/providers/openrouter.js',
  './js/providers/registry.js',
  './js/services/simulator.js',
  './js/views/about.js',
  './js/views/chat.js',
  './js/views/history.js',
  './js/views/models.js',
  './js/views/settings.js',
  './assets/favicon.svg',
  './assets/fonts/Vazirmatn-Variable.woff2',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/maskable-512.png',
  './assets/icons/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // API calls and other origins go straight to the network.

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => cached || (request.mode === 'navigate' ? caches.match('./index.html') : undefined));
      return cached || network;
    })
  );
});
