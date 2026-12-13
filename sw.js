const base = '/WRluna/';
const prefix = 'wrluna-ui-only-';
const cacheName = prefix + '191fb77d154344e0129f';
const paths = [base, ...['index.html','manifest.webmanifest','luna-192.png','luna-512.png'].map(n=>base+n)];
self.addEventListener('install',e=>e.waitUntil(
  caches.open(cacheName).then(c=>c.addAll(paths.map(p=>new Request(p,{cache:'reload'}))).then(async()=>{
    for(const url of [base,base+'index.html']){
      const page=await c.match(url);
      if(!page||!(await page.text()).includes('WRLuna UI Beta · Phase V</title>'))throw Error('Release still propagating');
    }
    await self.skipWaiting();
  }))
));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const key of await caches.keys()) {
    if(key.startsWith(prefix) && key!==cacheName) await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  const u = new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||!paths.includes(u.pathname)||u.search) return;
  e.respondWith(caches.open(cacheName).then(async c=>(await c.match(e.request))||fetch(e.request)));
});
