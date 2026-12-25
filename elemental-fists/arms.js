// Weapons: six kinds that each fight their own way, four colours of rarity, bonuses, an element if you want one, and what it costs to make them better.
const RARE=[{n:'Common',c:'#d5dbe2',m:1,cap:4,t:[1,1,1]},{n:'Rare',c:'#62b5ff',m:1.22,cap:6,t:[.72,.92,1.25]},{n:'Epic',c:'#c894ff',m:1.5,cap:8,t:[.98,.74,1.3]},{n:'Legendary',c:'#ffc34d',m:1.9,cap:10,t:[1.5,1.08,.46]}];
// mo: a move and three moments of it (start, hit, end). m: how hard, r: how far, arc: a wide cut or straight ahead, st: stamina.
// s: size, g: the spot on the handle where the fist sits, len: from there to the tip, bk: how it hangs on the back (or on the belt)
const ARMS={
  axe:{n:'Storm axe',ic:'battle-axe',d:'Good at everything, and it flies the furthest.',s:.88,g:0,len:.62,crack:1.15,thr:1.3,snd:[1,.95],bk:[.02,-.04,-.205,.06,0,-.62],
    sw:[{mo:['sword',.02,.2,.42],d:.46,hit:.15,m:1.8,r:3.3,arc:1,roll:-.32,dir:1,st:8},{mo:['hook',.02,.2,.46],d:.46,hit:.15,m:1.8,r:3.3,arc:1,roll:.3,dir:-1,st:8}],hv:{mo:['over',.5,.84,1.3],d:.74,hit:.26,m:3.9,r:3.6,arc:0,roll:Math.PI/2,dir:1,st:17}},
  hammer:{n:'War hammer',ic:'warhammer',d:'Slow, but it breaks guards and shakes the ground.',s:1.02,g:-.04,len:.9,crack:1.75,thr:1.1,snd:[.75,.7],bk:[-.20,-.26,-.20,.05,0,-.6],
    sw:[{mo:['sword',.0,.2,.42],d:.68,hit:.27,m:2.9,r:3.7,arc:1,roll:-.2,dir:1,st:12},{mo:['hook',.0,.2,.46],d:.68,hit:.27,m:2.9,r:3.7,arc:1,roll:.2,dir:-1,st:12}],hv:{mo:['over',.36,.84,1.35],d:1,hit:.42,m:6.2,r:4.3,arc:0,roll:Math.PI/2,dir:1,st:24,boom:1}},
  mace:{n:'Mace',ic:'spiked-mace',d:'Every hit stuns small creatures.',s:1,g:.0,len:.8,crack:1.4,thr:1.05,stun:.55,snd:[.9,.85],bk:[-.17,-.21,-.20,.05,0,-.6],
    sw:[{mo:['sword',.02,.2,.42],d:.52,hit:.18,m:2.1,r:3.2,arc:1,roll:-.3,dir:1,st:9},{mo:['hook',.02,.2,.46],d:.52,hit:.18,m:2.1,r:3.2,arc:1,roll:.3,dir:-1,st:9}],hv:{mo:['over',.5,.84,1.3],d:.8,hit:.3,m:4.4,r:3.6,arc:0,roll:Math.PI/2,dir:1,st:18}},
  estoc:{n:'Long sword',ic:'broadsword',d:'Reaches further than anything else.',s:1,g:-.02,len:1.14,crack:1,thr:1,blade:1,snd:[1.15,1.1],bk:[-.17,.27,-.175,.05,0,-2.55],
    sw:[{mo:['sword',.02,.2,.42],d:.48,hit:.16,m:1.8,r:4.5,arc:1,roll:-.34,dir:1,st:8},{mo:['hook',.02,.2,.46],d:.48,hit:.16,m:1.8,r:4.5,arc:1,roll:.34,dir:-1,st:8}],hv:{mo:['cross',.18,.36,.8],d:.66,hit:.2,m:3.7,r:5.6,arc:0,thrust:1,roll:0,dir:1,st:15}},
  katana:{n:'Katana',ic:'katana',d:'Fast, and it often lands critical hits.',s:1.04,g:-.13,len:.96,crack:.85,thr:1,crit:.12,blade:1,snd:[1.3,1.25],bk:[-.17,.30,-.175,.05,0,-2.55],
    sw:[{mo:['sword',.05,.2,.38],d:.34,hit:.11,m:1.25,r:3.9,arc:1,roll:-.45,dir:1,st:6},{mo:['hook',.06,.2,.4],d:.34,hit:.11,m:1.25,r:3.9,arc:1,roll:.25,dir:-1,st:6},{mo:['sword',.05,.2,.38],d:.34,hit:.11,m:1.4,r:3.9,arc:1,roll:.1,dir:1,st:6}],hv:{mo:['over',.55,.84,1.2],d:.58,hit:.2,m:3.2,r:4.2,arc:0,roll:Math.PI/2,dir:1,st:14}},
  dagger:{n:'Twin daggers',ic:'daggers',d:'The fastest of all. Many small cuts add up.',s:1.06,g:-.03,len:.5,crack:.7,thr:.8,two:1,crit:.06,blade:1,snd:[1.55,1.5],bk:[.245,.0,.0,2.7,0,.16],
    sw:[{mo:['cross',.2,.35,.6],d:.24,hit:.08,m:.88,r:2.9,arc:1,roll:-.2,dir:1,st:4},{mo:['jab',.12,.26,.5],d:.24,hit:.08,m:.88,r:2.9,arc:1,roll:.2,dir:-1,st:4},{mo:['hook',.06,.2,.4],d:.26,hit:.09,m:1,r:2.9,arc:1,roll:.4,dir:-1,st:4}],hv:{mo:['cross',.12,.36,.85],d:.46,hit:.14,m:2.5,r:4,arc:0,thrust:1,roll:0,dir:1,st:11}}
};
// bonuses of rare and better weapons: [text, icon, how much, written with a % sign]
const ARMST={hp:['more health','heart-plus',.06,1],crit:['chance of a critical hit','bullseye',.04,1],pos:['more guard breaking','cracked-shield',.12,1],find:['more crystals','crystal-shine',.15,1],xp:['more XP','eye-of-horus',.10,1],suck:['health back for every hit','heart-drop',.004,1],cdr:['faster powers','hourglass',.05,1],stm:['more stamina','muscle-up',10,0]};
const armNow=()=>S.arms[S.arm]||S.arms[0];
const armPow=a=>Math.round((12+1.15*a.t)*RARE[a.r].m*(1+.09*a.lv)),armBonus=(a,[k,q])=>ARMST[k][2]*q*(1+.06*a.lv);
const armName=a=>(a.nm?a.nm+' ':'')+(a.nm?ARMS[a.k].n.toLowerCase():ARMS[a.k].n);
const armText=(a,s)=>{const [n,,,pc]=ARMST[s[0]],v=armBonus(a,s);return pc?`+${+(v*100).toFixed(v<.02?1:0)}% ${n}`:`+${Math.round(v)} ${n}`};
const armCost=a=>a.lv>=RARE[a.r].cap?null:Math.round((4+2*a.lv)*(1+a.t/50)*(1+.15*a.r)),armScrap=a=>Math.round((3+a.t/14)*(1+a.r*1.1)+(a.sp||0)*.5),ARMEL=12,ARMMAX=24;
// t: how deep in the four worlds it was found (0 to 99), w: chances of the four colours
function newArm(t,w,{k,nm}={}){let q=Math.random()*w.reduce((a,b)=>a+b),r=0;while(r<3&&(q-=w[r])>0)r++;const l=Object.keys(ARMST),st=[],all=Object.keys(ARMS);for(let i=0;i<r;i++)st.push([l.splice(Math.random()*l.length|0,1)[0],+(.8+Math.random()*.5).toFixed(2)]);
  return {k:k||all[Math.random()*all.length|0],r,t:Math.round(Math.max(0,Math.min(99,t))),lv:0,el:null,st,nm:nm||['Forest','Ember','Frost','Sky'][Math.min(3,t/25|0)],fresh:1}}
const firstArm=(el,t=0,r=0)=>({...newArm(t,[0,1,2,3].map(i=>+(i===r)),{k:'axe'}),nm:'',el,fresh:0});
// the best other weapon in the bag, if it beats the one you carry
const armBetter=()=>{const p=armPow(armNow());return S.arms.some(a=>a.fresh&&armPow(a)>p)};
function takeArm(a){if(S.arms.length>=ARMMAX){let i=-1;S.arms.forEach((b,k)=>{if(k!==S.arm&&!b.lv&&(i<0||armPow(b)<armPow(S.arms[i])))i=k});if(i<0||armPow(S.arms[i])>=armPow(a)){const n=armScrap(a);S.items.crystal+=n;return n}S.items.crystal+=armScrap(S.arms[i]);S.arms.splice(i,1);if(S.arm>i)S.arm--}S.arms.push(a);return 0}

// ----- shapes and surfaces, fetched when a weapon is first seen -----
const ARMK={};let ARMB=null;
const armTex=(f,srgb)=>new Promise((ok,no)=>new THREE.TextureLoader().load('assets/'+f,t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANI;t.flipY=false;if(srgb)t.encoding=THREE.sRGBEncoding;ok(t)},undefined,()=>no(new Error(f))));
// the handle of the storm axe is bent and thick: around the fist it becomes slim and sits in the middle
function slimAxe(){const q=BASE.axe,P=new Float32Array(q.P),z=.88,X=[-.017,-.018,.01,.026,.035,.0465,.05,.0545,.05,.04,.02];for(let i=0;i<q.v;i++){const y=(P[i*3+1]-.27)*z,u=clamp((y+.24)/.04,0,9.99),c=lerp(X[u|0],X[(u|0)+1],u-(u|0))/z,k=lerp(.66,1,smooth(.05,.16,y));P[i*3]=c+(P[i*3]-c)*k-.05/z;P[i*3+1]-=.27;P[i*3+2]*=k}BASE.saxe={...q,P};BLIT.saxe=1.7}
const armLoad=k=>{if(ARMK[k])return ARMK[k].p;const o=ARMK[k]={};return o.p=(async()=>{if(k==='axe'){slimAxe();o.geo=baseGeo([['saxe',new THREE.Matrix4()]])}else{await(ARMB||(ARMB=grabData('arms').then(gunzip).then(unpackBase)));[o.map,o.nrm]=await Promise.all([armTex('w_'+k+'.webp',1),armTex('w_'+k+'_n.webp')]);BLIT[k]=1.45;o.geo=baseGeo([[k,new THREE.Matrix4()]])}})().catch(e=>{delete ARMK[k];if(!BASE.mace)ARMB=null;throw e})};
// edge: the light of the element on it, tint: the colour of the metal
const armMesh=(k,edge,tint)=>{const o=ARMK[k],m=new THREE.Mesh(o.geo,baseMat(0,{melt:false,edge,tint,map:o.map,nrm:o.nrm}));m.castShadow=true;m.frustumCulled=false;return m};
