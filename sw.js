const prefix='mega-mini-world-', cacheName=prefix+'v1'
const root=new URL('./',self.location.href)
const files=['./','./index.html','./icon.png','./Nunito.ttf','./manifest.webmanifest','./three.min.js','./game.js','./scene.js','./arcade.js','./catalog.js']
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!event.request.url.startsWith(root.href))return
 event.respondWith((async()=>{
 const store=await caches.open(cacheName)
 return (await store.match(event.request,{ignoreSearch:true}))||fetch(event.request)
 })())
})
