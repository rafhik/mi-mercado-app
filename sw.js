/* Mi mercado v2.0.3 - solo caché de código, no de respuestas de Firebase. */
"use strict";
const scope=self.registration.scope;
const prefix="mi-mercado-shell:"+scope+":";
const cacheName=prefix+"2.0.3";
const shell=new URL("index.html",scope).href;
const sdk="https://www.gstatic.com/firebasejs/13.5.1/";
self.addEventListener("install",event=>{
 event.waitUntil((async()=>{
   const cache=await caches.open(cacheName);
   const response=await fetch(shell,{cache:"reload"});
   if(!response.ok)throw Error("La interfaz todavía no está publicada");
   await cache.put(shell,response);
   await self.skipWaiting();
 })())
});
self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{
   for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
   await self.clients.claim()
 })())
});
async function navigation(request){
 const cache=await caches.open(cacheName);
 try{const response=await fetch(request);if(response.ok)await cache.put(shell,response.clone());return response}
 catch(e){return await cache.match(shell)||Response.error()}
}
async function code(request){
 const cache=await caches.open(cacheName);
 const cached=await cache.match(request);if(cached)return cached;
 const response=await fetch(request);
 if(response.ok)await cache.put(request,response.clone());
 return response
}
self.addEventListener("fetch",event=>{
 const request=event.request,u=new URL(request.url),s=new URL(scope);
 if(request.method!=="GET")return;
 // No cachear autenticación, Firestore, ni ninguna respuesta con datos.
 if(request.mode==="navigate"&&u.origin===s.origin&&(u.pathname===s.pathname||u.pathname===new URL(shell).pathname)){
   event.respondWith(navigation(request));return
 }
 if(request.url.startsWith(sdk)&&u.pathname.endsWith(".js")){
   event.respondWith(code(request));return
 }
 if(u.href===new URL("icono.png",scope).href)event.respondWith(code(request))
});
