/* Las 12 uvas · servicio para jugar sin conexión.
   La página va guardando los archivos (js/ajustes.js, guardarParaSinConexion); aquí solo se sirven:
   - sonidos e iconos: primero lo guardado (no cambian);
   - página, estilos y código: primero la red, para recibir las mejoras, y lo guardado si no hay conexión. */
const CACHE='uvas12v2-c1';
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.indexOf('uvas12v2-')==0&&k!=CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!='GET')return;const u=new URL(r.url);if(u.origin!=location.origin)return;
  const fijo=/\/(audio|iconos)\//.test(u.pathname);
  if(fijo){e.respondWith(caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true}).then(g=>g||fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res}))));return}
  e.respondWith(fetch(r).then(res=>{if(res.ok){const copia=res.clone();caches.open(CACHE).then(c=>c.put(r,copia))}return res}).catch(()=>caches.open(CACHE).then(c=>c.match(r,{ignoreSearch:true}).then(g=>g||(r.mode=='navigate'?c.match('index.html'):undefined)))))});
