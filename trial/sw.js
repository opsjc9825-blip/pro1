const current='pro1trial-7a7e88a13b3ca200';
const assets=['./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(current);
    await cache.addAll(assets.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    for(const key of await caches.keys())if(key.startsWith('pro1trial-')&&key!==current)await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==self.location.origin)return;
  const scope=self.registration.scope,index=new URL('index.html',scope);
  const isStart=request.mode==='navigate'&&(url.pathname===new URL(scope).pathname||url.pathname===index.pathname);
  const asset=assets.find(path=>new URL(path,scope).pathname===url.pathname);
  if(!isStart&&!asset)return;
  event.respondWith((async()=>{
    const cache=await caches.open(current);
    return await cache.match(isStart?index:new URL(asset,scope))||fetch(request);
  })());
});
