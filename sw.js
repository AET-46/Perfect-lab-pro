/* Perfect Lab Pro — service worker (u20261231-116)
   مفيش كاش نهائي: كل طلب بيروح للشبكة على طول.
   الهدف إن التطبيق يبقى قابل للتثبيت بس، وممنوع نخدم نسخة قديمة من التطبيق أو من version.json. */
const SW_VERSION = 'u20261231-116';

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map(function (k) { return caches.delete(k); }));
    } catch (err) {}
    try { await self.clients.claim(); } catch (err) {}
  })());
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;            // أي كتابة تروح للشبكة زي ما هي
  e.respondWith(fetch(e.request, { cache: 'no-store' }));
});
