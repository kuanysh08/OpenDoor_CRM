
const CACHE='opendoor-modern-v1';
const ASSETS=[
  './','./index.html','./styles.css','./app.js',
  './manifest.webmanifest','./assets/icon-192.png','./assets/icon-512.png',
  './apple-touch-icon.png','./apple-touch-icon-1024.png',
  './docs/kp-template.html','./docs/invoice-template.html','./docs/nakladnaya-template.html'
];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)))});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',e=>{e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
