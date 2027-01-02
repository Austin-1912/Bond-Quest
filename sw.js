// Fresh files first; the saved copy is only used when there is no internet.
const NAME = 'bond-quest-3d-17';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('bond-quest') && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request, e.request.mode === 'navigate' ? {cache:'no-cache'} : undefined).then(r => { if (r.ok) { const c = r.clone(); e.waitUntil(caches.open(NAME).then(q => q.put(e.request, c))); } return r; }).catch(() => caches.match(e.request, {ignoreSearch:true}).then(r => r || Response.error()))); });
