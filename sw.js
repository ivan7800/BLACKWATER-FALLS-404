
const CACHE='blackwater-gold-1.0.0';
const ASSETS=['./','./index.html','./style.css','./src/main.js','./src/world.js','./src/render.js','./src/audio.js','./src/characters.js','./src/camera.js','./src/gamepad.js','./src/interiors.js','./src/phenomena.js','./src/investigation.js','./src/soundscape.js','./src/presentation.js','./src/storage.js','./manifest.webmanifest','./icon.svg'];
const scope=self.registration.scope,known=new Set(ASSETS.map(a=>new URL(a,scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(a=>new Request(new URL(a,scope),{cache:'reload'}))))));
// Do not replace an active version mid-game. Normal lifecycle waits for old clients.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('blackwater-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const req=e.request,u=new URL(req.url);if(req.method!=='GET'||u.origin!==self.location.origin||!req.url.startsWith(scope))return;const canonical=new URL(u.href);canonical.search='';canonical.hash='';if(!known.has(canonical.href))return;e.respondWith(caches.open(CACHE).then(async c=>{const cached=await c.match(canonical.href);return cached||fetch(req);}));});
