// Cache only public application shell and static libraries, never API/auth responses.
const CACHE='vinyl-shell-v1';
const HOME=new URL('./',self.location.href).href;
const STATIC=[
 'https://cdn.tailwindcss.com',
 ...['app','auth','firestore'].map(x=>'https://www.gstatic.com/firebasejs/11.6.1/firebase-'+x+'.js'),
 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',
 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap'
];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.add(new Request(HOME,{cache:'reload'}));
 await Promise.allSettled(STATIC.map(async url=>{let r;try{r=await fetch(url,{mode:'cors',credentials:'omit',cache:'reload'});}catch(e){if(url!=='https://cdn.tailwindcss.com')throw e;r=await fetch(url,{mode:'no-cors',credentials:'omit',cache:'reload'});}if(r.ok||r.type==='opaque')await cache.put(url,r);}));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('vinyl-shell-')&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET')return;
 if(req.mode==='navigate'&&u.origin===self.location.origin&&(u.pathname===new URL(HOME).pathname||u.pathname===new URL('index.html',HOME).pathname)){
   event.respondWith((async()=>{const c=await caches.open(CACHE);try{const r=await fetch(req,{signal:AbortSignal.timeout(7000)});if(r.ok&&!u.search)await c.put(HOME,r.clone());return r;}catch(e){return await c.match(HOME)||Response.error();}})());return;
 }
 if(!(u.hostname==='cdn.tailwindcss.com'||u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/11.6.1/')||['cdn.jsdelivr.net','unpkg.com'].includes(u.hostname)&&u.pathname.includes('three@0.160.0/')||['fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname)))return;
 if(!['script','style','font'].includes(req.destination))return;
 event.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(req);if(hit)return hit;const r=await fetch(req);if(r.ok||r.type==='opaque')await c.put(req,r.clone());return r;})());
});
