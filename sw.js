// otpclicenses.mn — утсанд (нүүр дэлгэцэнд нэмсэн апп) push мэдэгдэл үзүүлэх service worker
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  const title = d.title || 'Premium';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '',
    tag: d.tag || 'premium',
    renotify: true,
    icon: 'icon-192.png',
    badge: 'favicon-64.png',
    data: { url: d.url || '/' },
    vibrate: [180, 80, 180]
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || '/', self.location.origin).href;
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) {
      if (new URL(c.url).origin === self.location.origin) { await c.focus(); try { await c.navigate(url); } catch {} return; }
    }
    await self.clients.openWindow(url);
  })());
});
