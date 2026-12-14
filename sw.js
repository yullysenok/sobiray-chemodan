// Retire the worker shipped by earlier versions and clear this site's old caches.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  const path = new URL('./', self.location.href).pathname;
  for (const name of await caches.keys()) {
    if (name.startsWith('chemodan-shell-' + path + '-') || name === 'chemodan-guides-' + path) await caches.delete(name);
  }
  await self.registration.unregister();
})()));
