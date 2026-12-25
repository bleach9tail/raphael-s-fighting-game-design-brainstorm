// Always asks the internet first, so a new version of the game shows up by itself. Without internet it uses the copy from last time.
const BOX='elemental-fists-1',SLOW=9000;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(n=>n!==BOX).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const mine=u=>new URL(u).origin===self.location.origin;
const keep=async(r,a)=>{try{if(a.status===200)await(await caches.open(BOX)).put(r,a)}catch(e){}};
async function answer(e,r){
  const old=await(await caches.open(BOX)).match(r.mode==='navigate'?r.url.split(/[?#]/)[0]:r);
  const net=fetch(r).then(a=>{const b=a.redirected?new Response(a.body,{status:a.status,headers:a.headers}):a;e.waitUntil(keep(r.mode==='navigate'?r.url.split(/[?#]/)[0]:r,b.clone()));return b});
  if(!old)return net;
  return Promise.race([net.then(a=>a.status>=500?old:a),new Promise(ok=>setTimeout(ok,SLOW,old))]).catch(()=>old)}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method==='GET'&&mine(r.url)&&!r.headers.has('range'))e.respondWith(answer(e,r))});
// the very first visit: the page tells which files it loaded before this helper was awake
self.addEventListener('message',e=>{if(Array.isArray(e.data))e.waitUntil((async()=>{const c=await caches.open(BOX);for(const u of new Set(e.data))if(mine(u)&&!await c.match(u))await c.add(u).catch(()=>{})})())});
