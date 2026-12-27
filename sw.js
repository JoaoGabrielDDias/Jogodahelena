const key='helena-game-v10-1',root=new URL('./',self.location.href).href
const files=['index.html','islands.js','islands.css','manifest.webmanifest','icon-192.png','icon-512.png'].map(x=>root+x)
self.addEventListener('install',event=>event.waitUntil(caches.open(key).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('helena-game-')&&k!==key)await caches.delete(k);await self.clients.claim()})()))
self.addEventListener('fetch',event=>{
const u=new URL(event.request.url);u.search='';const url=u.href===root?files[0]:u.href
if(event.request.method!=='GET'||!files.includes(url))return
event.respondWith((async()=>{const c=await caches.open(key)
try{const response=await fetch(event.request);if(response.ok){await c.put(url,response.clone());return response}return await c.match(url)||response}catch{return await c.match(url)||Response.error()}})())})
