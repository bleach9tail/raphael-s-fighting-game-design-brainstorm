// Asset loading and surface shaders.
const A={};
// Phones with little memory get big pictures at half size. iPads do not say how much memory they have, so the game watches for itself:
// RUN counts starts that never ended properly. That is how it looks when the browser closed a page that used too much memory, and then the next start is a light one.
const RUN='elemental-fists-run',LIGHT='elemental-fists-light',LOWMEM=(()=>{let l=(navigator.deviceMemory||8)<=4;if(window.DESK)return l;try{if(+localStorage.getItem(RUN)>=(window===top?1:2)){localStorage.setItem(LIGHT,'1');localStorage.removeItem(RUN)}l=l||localStorage.getItem(LIGHT)==='1'}catch(e){}return l})();
// a computer with a real graphics card: no holding back
const COARSE=!window.DESK&&matchMedia('(pointer:coarse)').matches,TOP=!LOWMEM&&!COARSE,ANI=TOP?16:8;
// the name of the graphics card, asked before anything is built, and whether it is a strong one: then grass, fur, shadows and light get another level
const CARD=TOP?window.G3GPU||(()=>{try{const g=document.createElement('canvas').getContext('webgl2',{powerPreference:'high-performance'}),x=g.getExtension('WEBGL_debug_renderer_info'),s=x?String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)):'';g.getExtension('WEBGL_lose_context')?.loseContext();return s}catch(e){return''}})():'',
  ULTRA=/RTX (20[78]0|30[6-9]0|40[5-9]0|50[5-9]0|A[45]\d00)|RX (6[6-9]|7[6-9]|90)\d0|Arc.{0,8}B5[78]0/.test(CARD);
function watchRun(){let n=0;try{n=+localStorage.getItem(RUN)||0}catch(e){}const set=on=>{try{on?localStorage.setItem(RUN,n+1):localStorage.removeItem(RUN)}catch(e){}if(!on)n=0};set(!document.hidden);document.addEventListener('visibilitychange',()=>set(!document.hidden));addEventListener('pagehide',()=>set(false))}
if(LOWMEM&&window.createImageBitmap){const load=THREE.TextureLoader.prototype.load;THREE.TextureLoader.prototype.load=function(u,ok,pr,no){return load.call(this,u,async t=>{const i=t.image;
  if(i.width>=1024)try{t.image=await createImageBitmap(i,{premultiplyAlpha:'none',colorSpaceConversion:'none',imageOrientation:t.flipY?'flipY':'none',resizeWidth:i.width>>1,resizeHeight:i.height>>1,resizeQuality:'high'});t.flipY=false;t.needsUpdate=true}catch(e){}
  ok&&ok(t)},pr,no)}}
// A download that fails is tried again: after half a second, two seconds and five seconds.
const WAITS=[500,2000,5000],again=async(f,n=0)=>{try{return await f()}catch(e){if(n>2)throw e;await new Promise(r=>setTimeout(r,WAITS[n]));return again(f,n+1)}};
{const load=THREE.ImageLoader.prototype.load;THREE.ImageLoader.prototype.load=function(u,ok,pr,no,n=0){return load.call(this,u,ok,pr,e=>n>2?no&&no(e):setTimeout(()=>this.load(u,ok,pr,no,n+1),WAITS[n]))}}
// PACK holds files that came out of the owner's locked box (see web/web.js).
const PACK={},grab=(f,kind)=>PACK[f]?PACK[f](kind):again(async()=>{const r=await fetch('assets/'+f);if(!r.ok)throw new Error(f);return r[kind]()});
// Shapes and moves are packed bytes written as text (base64 in a .json file), because a public page only serves known file types.
const grabData=async f=>{const s=await grab(f+'.json','json');if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s).buffer;const t=atob(s),a=new Uint8Array(t.length);for(let i=0;i<a.length;i++)a[i]=t.charCodeAt(i);return a.buffer};
async function loadAssets(progress){
  const L=new THREE.TextureLoader(),tex=(n,f,srgb=true)=>new Promise((ok,no)=>L.load('assets/'+f,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANI;if(srgb)t.encoding=THREE.sRGBEncoding;if(/^(base|vil)/.test(n))t.flipY=false;A[n]=t;ok()},undefined,()=>no(new Error(f))));
  const bin=async(n,to=n)=>{A[to]=await grabData(n)};
  const list=[...['dirt','stone','bark','bark2'].map(n=>tex(n,n+'.jpg')),...['g_grass','g_soil','g_path','g_rock','g_slab','g_flag'].map(n=>tex(n,n+'.webp',false)),...['g_grass_n','g_path_n','g_rock_n','g_slab_n','g_flag_n'].map(n=>tex(n,n+'.webp',false)),tex('runes','runes.webp',false),...['d_scale','d_wart','d_fur','d_plate'].map(n=>tex(n,n+'.webp',false)),tex('water_n','water_n.jpg',false),tex('lava','lava.jpg'),...['oak','ash','pine','aspen'].map(n=>tex(n,n+'.webp')),tex('smoke','smoke.png',false),bin('hero'),bin('moves'),...(TOP?[bin('clouds')]:[]),bin('trees'),bin('nature'),bin('base','basebin'),tex('base',LOWMEM?'b_base_s.webp':'b_base.webp'),tex('base_n','b_base_n.webp',false),bin('vil','vilbin'),(()=>{let w=0;try{w=JSON.parse(localStorage.getItem('elemental-fists-save')).world|0}catch(e){}return archLoad(clamp(w,0,3)).p})(),tex('vil',LOWMEM||PHONE?'b_vil_s.webp':'b_vil.webp'),tex('vil_n','b_vil_n.webp',false)];
  let k=0;await Promise.all(list.map(p=>p.then(()=>progress(++k/list.length))));
  A.H=unpackMoves(await gunzip(A.moves));if(TOP)A.clouds=new Uint8Array(await gunzip(A.clouds));A.Q=unpackHero(await gunzip(A.hero));A.hero=A.moves=null;A.T=unpackTrees(A.trees);unpackNature(await gunzip(A.nature));unpackBase(await gunzip(A.basebin));unpackBase(await gunzip(A.vilbin),1);A.basebin=A.vilbin=null}
const readHead=b=>{const n=new DataView(b).getUint32(0,true);return [JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),4+n]};
function unpackTrees(b){const [m,o0]=readHead(b),out={};for(const n in m){out[n]={};for(const k of'bl'){let [o,v,ic]=m[n][k];o+=o0;const g=new THREE.BufferGeometry(),p=new Float32Array(b.slice(o,o+v*12)),u=new Float32Array(b.slice(o+v*12,o+v*20));g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('uv',new THREE.BufferAttribute(u,2));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(b.slice(o+v*20,o+v*24)),4,true));g.setIndex(new THREE.BufferAttribute(new Uint32Array(b.slice(o+v*24,o+v*24+ic*4)),1));out[n][k]=g}}return out}
// Adds texture detail that sticks to a body as it bends, with no UVs needed.
const TIME={value:0};
// things that melt away do it dot by dot; with the steady picture the dots change every frame and add up to real see-through
const DOTS={value:0};
function detail(m,o){m.onBeforeCompile=s=>{s.uniforms.dT={value:o.tex};s.uniforms.dH={value:o.bump||o.tex};s.uniforms.dP={value:new THREE.Vector4(o.scale||2,o.color??.6,o.strength??.02,o.rim||0)};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vR,vRN;'+(o.shell?'attribute float shell;varying float vS;':'')).replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position;vRN=normal;'+(o.shell?`vS=shell;transformed+=normal*shell*${o.shell.toFixed(3)};transformed.y-=shell*shell*${(o.shell*.45).toFixed(3)};`:''));
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vR,vRN;uniform sampler2D dT,dH;uniform vec4 dP;${o.shell?'varying float vS;':''}
vec3 triW(){vec3 w=pow(abs(normalize(vRN)),vec3(4.));return w/(w.x+w.y+w.z);}
vec4 tri(sampler2D t,vec3 p,vec3 w){return texture2D(t,p.zy)*w.x+texture2D(t,p.xz)*w.y+texture2D(t,p.xy)*w.z;}
float h31(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
${o.shell?`vec3 q=vR*dP.x*40.;float fw=smoothstep(.25,.8,length(fwidth(q)));vec3 cq=floor(q);float hh=mix(h31(cq),.5,fw);float dd=length(fract(q)-.5-(vec3(h31(cq+3.),h31(cq+7.),h31(cq+11.))-.5)*.4);if(vS>.01&&(fw>.6?vS>.55:(hh<vS*.92||dd>.62*(1.-vS*.75))))discard;diffuseColor.rgb*=.5+.75*vS+.3*(hh-.5);`:''}
vec3 tw=triW();vec4 tt=tri(dT,vR*dP.x,tw);${o.moss?`{vec3 q0=tt.rgb;float ye=smoothstep(.22,.55,(min(q0.r,q0.g)-q0.b)/(max(q0.r,q0.g)+.02))*smoothstep(.84,1.0,q0.g/(q0.r+.01));tt.rgb=mix(q0,vec3(${o.moss})*dot(q0,vec3(.35,.5,.15)),ye);}`:''}diffuseColor.rgb*=mix(vec3(1.),tt.rgb*1.9,dP.y);`)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
${o.shell?'':`{float hgt=dot(tri(dH,vR*dP.x,tw).rgb,vec3(.333));vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);vec3 kA=cross(sy,normal),kB=cross(normal,sx);float dt=dot(sx,kA);vec3 gr=sign(dt)*(dFdx(hgt)*kA+dFdy(hgt)*kB);normal=normalize(abs(dt)*normal-dP.z*gr);}`}`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
if(dP.w>0.){float fr=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);totalEmissiveRadiance+=diffuseColor.rgb*fr*dP.w;}`)};
  m.customProgramCacheKey=()=>'detail'+(o.shell||0)+(o.moss||'');return m}

