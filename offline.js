const shell='flyway-guide-v1',home=new URL('./',self.registration.scope).href
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
async function guide(){
 const cache=await caches.open(shell)
 try{
  const req=await fetch(home,{cache:'no-store',signal:AbortSignal.timeout(7500)})
  if(!req.ok||!(await req.clone().text()).includes('id="offlineGuide"'))throw Error('guide not published yet')
  await cache.put(home,req.clone())
  return req
 }catch(e){let copy=await cache.match(home);if(copy)return copy;throw e}
}
self.addEventListener('message',event=>{
 if(event.data==='saveGuide')event.waitUntil(guide().then(()=>event.ports[0].postMessage(true),()=>event.ports[0].postMessage(false)))
})
self.addEventListener('fetch',event=>{
 let r=event.request,u=new URL(r.url)
 if(r.method!=='GET'||r.mode!=='navigate'||u.origin!==location.origin)return
 u.search='';u.hash=''
 if(u.href===home||u.href===home+'index.html')event.respondWith(guide().catch(()=>new Response('Connect once to save the trip guide on this device.',{status:503})))
})