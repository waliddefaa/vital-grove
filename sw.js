// Cache only the application shell. Journal data never passes through this worker.
const version='vital-grove-3ffcb349a99c12';
const home=new URL('./',self.location.href).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.add(new Request(home,{cache:'reload'}));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys()) if(key.startsWith('vital-grove-')&&key!==version)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.mode!=='navigate'||![home,home+'index.html'].includes(url.origin+url.pathname))return;
 event.respondWith((async()=>{
 const cache=await caches.open(version);
 try {
 const res=await fetch(event.request);
 if(res.ok){await cache.put(home,res.clone());return res}
 return await cache.match(home)||res;
 }catch{return await cache.match(home)||Response.error()}
 })());
});
