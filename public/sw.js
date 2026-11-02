// Install support only: nothing is cached, so users always get the latest deployment.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

// Some browsers require a fetch handler before offering install; requests go straight to the network.
self.addEventListener('fetch', () => {});
