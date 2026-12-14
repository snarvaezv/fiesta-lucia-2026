// Guarda la invitación en el celular para que abra sin señal. Cambia VERSION cuando publiques cambios.
const VERSION = 'fiesta-2026-1.5';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './logo-blanco.png', './icon-180.png', './icon-192.png', './icon-512.png',
  './fonts/BebasNeue-Regular.ttf', './fonts/PermanentMarker-Regular.ttf'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // el Apps Script y el mapa nunca se guardan en caché
  if (u.pathname.endsWith('.mp3') || e.request.headers.has('range')) return; // la música va directo (el iPhone la pide por pedazos)
  // Primero la red (así la hora nueva llega apenas la publiques); sin señal, lo guardado
  e.respondWith(fetch(e.request).then(r => { const copia = r.clone(); caches.open(VERSION).then(c => c.put(e.request, copia)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('./index.html'))));
});
