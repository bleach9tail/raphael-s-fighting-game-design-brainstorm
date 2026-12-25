// Only in the version for websites and iPads (made by web/make.mjs). On claude.ai this file is not used.

// The dark element and the falcon travel in a locked box. Only the owner's secret code opens it. The key it makes is remembered on this device.
async function openNight(code){
  const NK='elemental-fists-night',C=crypto.subtle,box=new Uint8Array(await grab('night.bin','arrayBuffer')),salt=box.slice(0,16),iv=box.slice(16,28);let k;
  if(code)k=new Uint8Array(await C.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:400000},await C.importKey('raw',new TextEncoder().encode(code.toUpperCase().replace(/[^A-Z0-9]/g,'')),'PBKDF2',false,['deriveBits']),256));
  else k=Uint8Array.from(atob(localStorage.getItem(NK)||''),c=>c.charCodeAt(0));
  const b=await C.decrypt({name:'AES-GCM',iv},await C.importKey('raw',k,'AES-GCM',false,['decrypt']),box.slice(28)),n=new DataView(b).getUint32(0,true),list=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));
  try{localStorage.setItem(NK,btoa(String.fromCharCode(...k)))}catch(e){}
  for(const [f,at,len,type] of list)PACK[f]=async kind=>new Response(new Blob([new Uint8Array(b,4+n+at,len)],{type}))[kind]();
  const u=URL.createObjectURL(await PACK['dark.js']('blob'));
  await new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=no;document.head.append(s)});URL.revokeObjectURL(u)}

// Saves stay put, new versions arrive by themselves, and what you have played once also works without internet (see sw.js).
navigator.storage?.persist?.().catch(()=>{});
navigator.serviceWorker?.register('sw.js').catch(()=>{});
navigator.serviceWorker?.ready.then(async r=>{await new Promise(ok=>setTimeout(ok,2e4));r.active?.postMessage(performance.getEntriesByType('resource').map(e=>e.name).filter(u=>u.startsWith(location.origin)).concat(location.href.split('#')[0]))}).catch(()=>{});
// Safari on iPad and iPhone hides its bars only for a Home Screen app, and it may clear the saves of a page nobody opened for a week.
{const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
  if(ios&&!navigator.standalone){const p=document.createElement('p');p.className='sm';p.id='addH';p.textContent='To play full screen and keep your progress safe: tap Share, then Add to Home Screen, and start the game from there.';document.querySelector('#start').append(p)}}
