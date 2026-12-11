/* Service worker de la app FES. Guarda la estructura de la app para abrirla rápido y sin señal.
   Los datos (Supabase) nunca se guardan acá: siempre se piden a la nube. */
const V='fes-app-v1',SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  if(u.origin!==location.origin){
    // tipografías: se guardan; todo lo demás externo (Supabase, etc.) va directo a la red
    if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(caches.open(V).then(c=>c.match(r).then(m=>m||fetch(r).then(n=>{c.put(r,n.clone());return n}))));
    return;
  }
  // la app: primero la red (para tener siempre la última versión); sin señal, la copia guardada
  e.respondWith(fetch(r).then(n=>{if(n.ok){const k=n.clone();caches.open(V).then(c=>c.put(r,k))}return n}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));
});
