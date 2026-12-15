// Cache only the public files in this app. Personal records stay in IndexedDB.
'use strict';

const prefix = 'vital-grove-';
const version = prefix + '16c95cb733f16a14';
const assets = [
  "index.html",
  "css/style.css",
  "css/simple.css",
  "js/lang.js",
  "js/ui.js",
  "js/storage.js",
  "js/report.js",
  "js/simple.js",
  "js/app.js",
  "images/heart.svg",
  "images/drop.svg",
  "images/landscape.svg",
  "images/icon.svg",
  "images/report.svg"
];
const home = self.registration.scope;
const files = new Set(assets.map(file => new URL(file, home).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    const requests = [...files].map(url => new Request(url, { cache: 'reload' }));
    await cache.addAll(requests);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const obsolete = keys.filter(key => key.startsWith(prefix) && key !== version);
    await Promise.all(obsolete.map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  url.hash = '';
  const key = url.href === home ? new URL('index.html', home).href : url.href;
  if (!files.has(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(version);
    return await cache.match(key) || fetch(event.request);
  })());
});
