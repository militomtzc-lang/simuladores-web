/* ISAC GAMES · service worker (programa que el navegador corre aparte para que el sitio se instale como app y
   abra rápido). Estrategia: las páginas, scripts y JSON van SIEMPRE primero a la red (los retos cambian a diario)
   y solo si no hay internet se usa la última copia guardada; imágenes y tipografías salen de la caché.
   Supabase y cualquier otro dominio NO pasan por aquí. Para forzar a todos a soltar la caché, sube VERSION. */
const VERSION = 'isac-v2';   // v2026-12-04b: páginas y scripts revalidan siempre con el servidor (no-cache)
const BASICOS = ['./', 'index.html', 'isac-progreso.js', 'isac-juegos.js', 'manifest.json', 'icon.svg'];

self.addEventListener('install', ev => {
  ev.waitUntil(caches.open(VERSION).then(c => c.addAll(BASICOS)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', ev => {
  ev.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', ev => {
  const req = ev.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const fuente = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (url.origin !== self.location.origin && !fuente) return;          // Supabase, APIs, etc.: directo a la red
  const estatico = fuente || /\.(webp|png|jpe?g|svg|woff2?)$/i.test(url.pathname);
  if (estatico) {
    ev.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok || res.type === 'opaque') { const copia = res.clone(); caches.open(VERSION).then(c => c.put(req, copia)); }
      return res;
    })));
    return;
  }
  /* no-cache: pregunta al servidor si cambió (respuesta corta 304 si no); así un juego activado se ve al momento */
  ev.respondWith(fetch(req, { cache: 'no-cache' }).then(res => {
    if (res.ok && !url.pathname.endsWith('status.json')) { const copia = res.clone(); caches.open(VERSION).then(c => c.put(req, copia)); }
    return res;
  }).catch(() => caches.match(req).then(hit => hit || caches.match('./'))));
});
