// Minimální service worker: aplikace jde nainstalovat; data vždy živě ze serveru.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
