/* Perfect Lab Pro — service worker (u20261231-117)
   كل طلب بيروح للشبكة كل مرة (revalidate): السيرفر بيرد 304 لو ما اتغيرش، فمفيش تحميل زايد.
   الهدف إن التطبيق يبقى قابل للتثبيت بس، وممنوع نخدم نسخة قديمة من التطبيق أو من version.json. */
const SW_VERSION = 'u20261231-117';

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
  // u20261231-117: no-cache = بنسأل السيرفر كل مرة، ولو الملف ما اتغيرش بيرجع 304 وبيستخدم النسخة المخزنة
  // (توفير بيانات على الموبايل) — ومستحيل يشتغل بيلد قديم من غير ما يسأل السيرفر.
  e.respondWith(fetch(e.request, { cache: 'no-cache' }));
});
