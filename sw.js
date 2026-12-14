const root=new URL('./',self.location.href);
const prefix='chemodan-shell-'+root.pathname+'-';
const shell=prefix+'v1';
const guides='chemodan-guides-'+root.pathname;
const files=['index.html','settings.js','catalog-seed.js','orders.js','catalog-ui.js','install.js','episodes.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','assets/masha-phone-still.webp','assets/masha-large-still.webp'];
self.addEventListener('install',event=>event.waitUntil(caches.open(shell).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==shell)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request,u=new URL(req.url);
  if(req.method!=='GET'||u.origin!==root.origin||!u.pathname.startsWith(root.pathname))return;
  if(u.pathname.endsWith('.pdf')){
    event.respondWith(caches.open(guides).then(async cache=>(await cache.match(req.url))||fetch(req)));
    return;
  }
  const main=u.pathname===root.pathname||u.pathname===root.pathname+'index.html';
  if(!main&&!files.some(f=>u.pathname===root.pathname+f)&&!u.pathname.startsWith(root.pathname+'assets/'))return;
  event.respondWith((async()=>{
    const cache=await caches.open(shell);
    const key=main?new URL('index.html',root).href:req;
    if(u.pathname.startsWith(root.pathname+'assets/')){
      const hit=await cache.match(key); if(hit)return hit;
    }
    try{
      const res=await fetch(req);
      if(res.ok)await cache.put(key,res.clone());
      return res;
    }catch{return (await cache.match(key))||Response.error()}
  })());
});
