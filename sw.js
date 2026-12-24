const prefix='frostline:'+self.registration.scope+':'
const current=prefix+'f8d7a2c219cb736f'
const path=file=>new URL(file,self.registration.scope).href
const shell=['index.html','app.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png','maskable.png'].map(path)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(current)
 await cache.addAll(shell.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await Promise.all((await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==current).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const url=new URL(e.request.url)
 url.search='';url.hash=''
 const item=url.href===path('./')?shell[0]:url.href
 if(!shell.includes(item))return
 e.respondWith((async()=>{
  const saved=await caches.match(item,{cacheName:current})
  return saved||fetch(e.request)
 })())
})
self.addEventListener('message',e=>{
 if(e.data==='status'&&e.ports[0])e.waitUntil((async()=>{
  const cache=await caches.open(current)
  const items=await Promise.all(shell.map(url=>cache.match(url)))
  e.ports[0].postMessage(items.every(Boolean))
 })())
})
