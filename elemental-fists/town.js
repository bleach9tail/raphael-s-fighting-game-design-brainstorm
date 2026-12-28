// Villages and towns: places to travel to. Each has houses, people, a fire to rest at, a hunt board and a trader.
// Monsters stand at the gate until you drive them away. From then on it is a safe place, and you can travel back to it.
const SITES=[[74,305,18],[112,66,18],[130,176,18],[178,322,25]].map(([d,a,r],i)=>{a*=Math.PI/180;return{x:Math.sin(a)*d,z:Math.cos(a)*d,r,i,h:0,in:0,town:i===3}}),
 PLACES=[['Mossbrook','Fernhollow','Willowmere','Oakenhall'],['Cinderford','Ashwick','Kilnhaven','Emberhold'],['Snowmelt','Pinefrost','Icewick','Winterhall'],['Moonbrook','Cloudrest','Starfall','Thunderhall']];
// how strong the monsters are at a spot: boss 1 has its ring close to home and boss 25 far out, and everything around them is as strong as they are
const RINGS=[];const levelAt=(x,z)=>{if(!RINGS.length)ARENAS.forEach(a=>RINGS.push(Math.hypot(a.x,a.z)));const r=Math.hypot(x,z);if(r<=RINGS[0])return 0;for(let i=1;i<25;i++)if(r<RINGS[i])return i-1+(r-RINGS[i-1])/(RINGS[i]-RINGS[i-1]);return 24};
// half width, half depth, the way the front looks, the top of the chimney
const HOUSE={houseb:[2.1,4.93,0,[-.75,7.9,-2.2]],housec:[5.1,2.23,0,[-2.3,9.3,-1.1]],housed:[4.05,3.49,Math.PI,[-2.4,9.7,1]],housee:[3.4,3.39,0,[.3,8.8,-2.9]],tower:[1.6,2.36,0,null],ware:[6.6,4.18,0,null]};
Object.assign(BLIT,{ware:1.6,houseb:1.2,housec:1.2,housed:1.3,housee:3,tower:1.2,pavil:1.9,well:1.3,board:2.3,cart:2.2,wagon:1.15});
const PAINT=[0xffffff,0xf4e6d2,0xe2ebf0,0xf6dfd6];
// a house at a spot, its front towards the angle "to"
function house({W,put,solid},ch,n,x,z,to,tint,s=1){const [hx,hz,fr,ch0]=HOUSE[n],a=to+fr,c=Math.cos(a),q=Math.sin(a),y=H(x,z)-.12,L=Math.max(hx,hz)*s,R=Math.min(hx,hz)*s*1.03,k=Math.max(1,Math.ceil(L/R));
  put(ch,n,T4(x,y,z,a,s),tint);for(let i=0;i<k;i++){const t=k>1?(i/(k-1)*2-1)*(L-R):0;solid(x+(hx>hz?c:q)*t,z+(hx>hz?-q:c)*t,R)}
  if(ch0)W.smoke.push([x+(ch0[0]*c+ch0[2]*q)*s,y+ch0[1]*s,z+(-ch0[0]*q+ch0[2]*c)*s]);
  // light from the door
  glowAt(x+Math.sin(to)*(hz+1)*s,y+1.6,z+Math.cos(to)*(hz+1)*s,6.5,0xffa24a,.55)}
const mixHex=(a,b)=>{const p=new THREE.Color(a),q=new THREE.Color(b);return p.multiply(q).getHex()};
// ---- home: your warriors' camp has grown into a small village. Houses stand around the square, all facing the fire. ----
function homeVillage({W,w,put,fire,solid,wood}){const K={W,put,solid},L=[[28,'housee',34],[56,'houseb',35.5],[84,'housec',33.5],[113,'housed',34.5],[333,'housec',33.5],[277,'houseb',35.5],[251,'housee',34],[224,'housed',34.5]];
  L.forEach(([d,n,r],i)=>{const a=d*Math.PI/180;house(K,'home'+(d<180?'e':'w'),n,Math.sin(a)*r,Math.cos(a)*r,a+Math.PI,mixHex(PAINT[(i+w)%4],wood),n==='housee'?1:.94)});
  const p=(ch,n,d,r,a,t=wood,s=1,dy=0,sr=1)=>{const q=d*Math.PI/180,x=Math.sin(q)*r,z=Math.cos(q)*r;put('home'+ch,n,T4(x,H(x,z)+dy,z,q+a,s),t);if(sr)solid(x,z,sr)};
  p('e','well',42,27.6,.6,0xffffff,1,-.5,1.25);p('w','cart',264,28.4,1.75,wood,1,0,1.1);p('e','wagon',70,28.8,.2,wood,1,0,1.4);
  // people of your village
  const at=(d,r)=>{const q=d*Math.PI/180;return[Math.sin(q)*r,Math.cos(q)*r]};W.spots[-1]=[{p:at(38,25.4),to:at(42,27.6),act:'watch'},{p:at(262,25.6),to:at(264,28),act:'garden'},{arc:[0,0,28.4,92,128]},{arc:[0,0,28.6,212,248]},{p:at(62,26.2),to:[0,-4],act:'sit'}]}
// a gate of two trunks and a painted board with the name of the place on it
function nameGate(W,root,G,name,z){const bm=W.gateM||(W.gateM=detail(mat(0x7c6450,{roughness:.9}),{tex:A.bark2,scale:1.1,color:.9,strength:.02})),c=document.createElement('canvas');c.width=1024;c.height=192;const x=c.getContext('2d'),g=grp(G,0,0,z);
  const gr=x.createLinearGradient(0,0,0,192);gr.addColorStop(0,'#6b4a2c');gr.addColorStop(.5,'#83603a');gr.addColorStop(1,'#573a21');x.fillStyle=gr;x.fillRect(0,0,1024,192);for(let i=0;i<70;i++){x.strokeStyle=`rgba(${i%2?'30,16,6':'190,140,90'},${.05+.12*Math.random()})`;x.lineWidth=1+Math.random()*3;const y=Math.random()*192;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(300,y+rnd(-9,9),700,y+rnd(-9,9),1024,y);x.stroke()}
  x.strokeStyle='#e2b566';x.lineWidth=7;x.strokeRect(13,13,998,166);x.font='700 128px "Grenze Gotisch",Grenze,serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#1c0f05';x.fillText(name,512,105,900);x.fillStyle='#ffe3a6';x.fillText(name,512,100,900);
  const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=ANI;W.junk.push(t);const wood=new THREE.MeshStandardMaterial({map:t,roughness:.8,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.16});
  for(const s of[-1,1]){add(g,new THREE.CylinderGeometry(.2,.27,5.4,12),bm,s*3.3,2.6,0);const b=add(g,new THREE.CylinderGeometry(.1,.1,1.5,8),bm,s*2.75,4.5,0);b.rotation.z=s*.8}
  add(g,new THREE.CylinderGeometry(.19,.19,8,12),bm,0,5.15,0).rotation.z=Math.PI/2;add(g,new THREE.BoxGeometry(4.5,.84,.1),wood,0,4.42,.02).material=[bm,bm,bm,bm,wood,wood];for(const s of[-1,1])add(g,new THREE.CylinderGeometry(.03,.03,.36,6),bm,s*1.8,4.98,.02);
  for(const s of[-1,1]){const p=new THREE.Vector3(s*3.3,0,z).applyMatrix4(G.matrix.compose(G.position,G.quaternion,G.scale));W.solid.push({x:p.x,z:p.z,r:.5})}}
// a log to sit on, behind everyone who sits at a fire
function seats(W,root,i){const bm=W.logM||(W.logM=detail(mat(0x4c443a,{roughness:.95}),{tex:A.bark2,scale:1.6,color:.95,strength:.03})),cut=W.cutM||(W.cutM=mat(0x8f7650,{roughness:.95}));
  for(const q of W.spots[i]||[])if(q.act==='sit'){const a=Math.atan2(q.to[0]-q.p[0],q.to[1]-q.p[1]),x=q.p[0]-Math.sin(a)*.45,z=q.p[1]-Math.cos(a)*.45,m=add(root,new THREE.CylinderGeometry(.235,.25,1.7,18),bm,x,H(x,z)+.21,z);m.material=[bm,cut,cut];m.rotation.set(0,a,Math.PI/2,'YXZ');m.receiveShadow=true;solid1(W,x,z,.7)}}
const solid1=(W,x,z,r)=>W.solid.push({x,z,r});
function buildTowns({root,W,w,S}){W.towns=[];W.spots[-1]=W.spots[-1]||[];seats(W,root,-1);
  for(const s of SITES){const K=placeKit({root,W,w}),{wood,stone,bm,st,put,solid,fire,at,sol,done}=K,i=s.i,ch='t'+i,G=grp(root,s.x,s.h,s.z),R=s.r,open=!!(S.saved||{})[w+':'+i],st0=W.stations.length,D=Math.PI/180;G.rotation.y=s.in;
    const P=(x,z)=>{const c=Math.cos(s.in),q=Math.sin(s.in);return[s.x+x*c+z*q,s.z-x*q+z*c]},pl=(n,x,z,a=0,t=wood,sc=1,dy=0,r=0)=>{const [X,Z]=P(x,z);put(ch,n,T4(X,H(X,Z)+dy,Z,s.in+a,sc),t);if(r)solid(X,Z,r)},fr=(x,z,h=2.2,k=1)=>{const [X,Z]=P(x,z);fire(X,H(X,Z)+h,Z,k,9)};
    const home=(d,n,front,k,sc=1)=>{const a=d*D,[hx,hz]=HOUSE[n],r=front+hz*sc,[X,Z]=P(Math.sin(a)*r,Math.cos(a)*r);house(K,ch,n,X,Z,s.in+a+Math.PI,mixHex(PAINT[(k+w+i)%4],wood),sc)};
    // the fire in the middle: here you rest
    const D0=add(root,new THREE.CylinderGeometry(s.town?2.6:1.9,s.town?2.85:2.1,.34,24),st,s.x,s.h+.08,s.z);D0.castShadow=false;const b=s.town?2.1:1.6;put(ch,'brazier',T4(s.x,s.h+.22,s.z,0,b,b*.6));solid(s.x,s.z,s.town?1.9:1.4);fire(s.x,s.h+.22+b*.38,s.z,b,s.town?22:17,1.5);W.hearths.push([s.x,s.h+1,s.z,i]);
    const hub=(x,z,n,sub,id,a,y)=>{const [X,Z]=P(x,z),g=K.hub(X,Z,n,sub,id,s.in+a,y);W.stations[W.stations.length-1].site=i;return g};
    hub(0,0,PLACES[w][i],'Rest and travel','rest',0,s.town?5:4.2);
    const board=(x,z,a)=>{const g=hub(x,z,'Hunt board','Monsters to track down','board',a,3.9);put(ch,'board',at(g,0,-1.5),wood);for(const q of[-1,0,1])sol(g,q*.9,-1.5,.55)};
    const trade=(x,z,a)=>{const g=hub(x,z,'Trader','Herbs, treats and weapons','trade',a,3.6);put(ch,'stall',at(g,0,-1.9,-Math.PI/2,1),wood);for(const q of[-.7,.7])sol(g,q,-2,.9);W.sellers.push([...P(x,z),s.in+a,i])};
    // the gate, with fires and banners beside it
    const E=R-1.6;G.updateMatrix();nameGate(W,root,G,PLACES[w][i],E);for(const q of[-1,1]){pl('pillar',q*5.1,E+.2,0,stone,1,-.05,.8);fr(q*5.1,E+.2);pl('banner',q*6.9,E-.2,q*.12,0xffffff,1.02);
      // sharpened logs on both sides of the gate, all around a town
      for(let k=0;k<(s.town?16:3);k++){const a=q*(s.town?23+k*10.6:33+k*14.2)*D;if(s.town&&q>0&&k>15)break;const f=R+.7,X=Math.sin(a)*f,Z=Math.cos(a)*f;/* where the mountain begins there is no need for a fence */if(Math.abs(H(...P(X,Z))-s.h)>.8)continue;pl('fence',X,Z,a+Math.PI/2+(k%2?Math.PI:0),wood,1,-.2);for(const u of[-1.6,0,1.6])solid(...P(X+Math.cos(a)*u,Z-Math.sin(a)*u),.8)}}
    if(!s.town){const L=[['houseb','housec','housed','housee','houseb'],['housed','housee','houseb','housec','housee'],['housee','houseb','housec','housed','housec']][i];[64,120,180,240,296].forEach((d,k)=>home(d,L[k],8.6,k));
      board(-4.7,11.2,.25);trade(5,10.6,Math.PI+.6);pl('well',-5.6,3.1,.5,0xffffff,1,-.5,1.25);pl('cart',5.4,R+5,.35,wood,1,0,1.1);
      W.spots[i]=[{seller:1},{p:P(2.7,1.6),to:[s.x,s.z],act:'warm'},{p:P(-4.3,1.3),to:P(-5.6,3.1),act:'garden'},{arc:[s.x,s.z,7,s.in/D+75,s.in/D+225]},{p:P(-1.6,-2.7),to:[s.x,s.z],act:'sit'}]}
    else{// the town: a hall with a clock tower, a market roof, watch towers, a smith and a master
      home(180,'ware',13.4,0,1.08);[[42,'housed'],[74,'housee'],[104,'houseb'],[133,'housec'],[227,'housee'],[256,'housec'],[288,'housed'],[319,'houseb']].forEach(([d,n],k)=>home(d,n,14.6,k));for(const q of[-1,1])home(q*13.5,'tower',R-3.4,q>0?1:0);
      pl('pavil',-10.2,1.5,Math.PI/2,wood,.82,-.42);for(const q of[-1,1])for(let k=0;k<5;k++)solid(...P(-10.2+q*2.3,1.5+(k-2)*2.1),.3);
      board(-5.6,15.6,.3);trade(6,15,Math.PI+.55);pl('well',5.2,-5.4,.4,0xffffff,1,-.5,1.25);pl('wagon',5.8,R+6,1.2,wood,1,0,1.5);pl('cart',-7,-9.5,1.1,wood,1,0,1.1);
      let g=hub(9.4,3.4,'Blacksmith','Buy gear with wins','gear',-Math.PI/2);put(ch,'forge',at(g,-1.2,-2.6,-Math.PI/2,1.02),wood);put(ch,'anvil',at(g,1.35,.35,.5,.95));put(ch,'rack',at(g,2.6,-1.9,Math.PI/2-.4,1.05),wood);sol(g,-1.2,-2.7,1.5);sol(g,1.35,.35,.45);sol(g,2.6,-1.9,1);
      g=hub(4.6,-10.6,'Master','Learn and power up','master',-.4);put(ch,'banner',at(g,-2,-1.4,.2,.98));put(ch,'banner',at(g,2,-1.4,-.2,.98));
      W.spots[i]=[{seller:1},{p:P(9.3,4.02),to:P(9.05,4.75),act:'hammer',anv:P(9.05,4.75)},{p:P(4.6,-10.6),to:P(2,0),act:'watch'},{arc:[s.x,s.z,6.6,s.in/D+150,s.in/D+330]},{p:P(2.8,2.4),to:[s.x,s.z],act:'sit'}]}
    seats(W,root,i);for(let k=st0;k<W.stations.length;k++)if(!open)W.stations[k].off=1;
    W.towns.push({i,s,fire:done(open)})}
  // five people live in this world's villages. They are always in the place you are close to.
  const own=[['lion','#7a3b2a'],['shinobi','#4a5a38'],['druid','#5a4a8a'],['fox','#8a6a2a'],['lion','#2f4a6a']],F=[{g:'f',face:4,tone:4,build:.2,hair:'braid',hc:'#3a2014',brow:1,eye:2},{g:'m',face:3,tone:7,build:.7,hair:'short1',hc:'#120d0a',beard:'short',brow:4,eye:1},{g:'m',face:1,old:1,tone:2,build:-.1,hair:'short4',hc:'#d8d2c6',beard:'beard',brow:3,eye:6},{g:'f',face:2,tone:8,build:0,hair:'locs',hc:'#1c1210',brow:2,eye:1},{g:'m',face:5,tone:5,build:-.3,hair:'curls',hc:'#6a3416',brow:0,eye:4}];
  W.folk=(LOWMEM?F.slice(0,3):F).map((o,k)=>{const G=grp(root,0,-50,0),n=placeKitNpc(W,G,{...LOOK0,...o,tip:o.hc,beard:o.beard||'none',fit:own[(k+w)%5][0],c1:own[(k+w)%5][1],c2:'',c3:'',neck:'none',wear:'none',mark:0});n.G=G;n.far0=34;n.at=-9;G.visible=false;return n})}
const placeKitNpc=(W,G,o)=>{const h=human({...o,npc:1});G.add(h.g);const n={h,g:h.g,p:newPose(),o:new THREE.Vector3(),t:rnd(9),x:0,z:0,off:1};W.npcs.push(n);return n};
// the people take their places in the village you are close to, look at you when you come near, and some go for a walk
function townTick(W,S,w,t,dt,x,z){if(!W.folk)return;let c=-1,b=Math.hypot(x,z);for(const s of SITES){const d=Math.hypot(x-s.x,z-s.z);if(d<b){b=d;c=s.i}}const ok=b<62&&(c<0||(S.saved||{})[w+':'+c]);
  W.folk.forEach((n,k)=>{const L=W.spots[c]||[],q=ok?L[k]:null;n.off=!q;n.G.visible=!!q;if(!q)return;let X,Z,to=null;n.walk=0;n.act=q.act||'talk';n.anv=q.anv;if(n.tool)n.tool.visible=n.act==='hammer';else if(n.act==='hammer')smithTool(n);const hold=STAY.test(n.act);
    if(q.seller){const s=W.sellers.find(s=>s[3]===c);[X,Z]=s;to=s[2]}
    else if(q.arc){const [cx,cz,r,a0,a1]=q.arc,l=(a1-a0)*Math.PI/180*r,T=l/1.35,u=(t+n.t*7)%(2*T+10),f=u<T?u/T:u<T+5?1:u<2*T+5?1-(u-T-5)/T:0,go=u<T?1:u<T+5?0:u<2*T+5?-1:0,a=(a0+(a1-a0)*f)*Math.PI/180;X=cx+Math.sin(a)*r;Z=cz+Math.cos(a)*r;to=go?a+go*Math.PI/2:a+Math.PI;n.walk=go?1:0}
    else{X=q.p[0];Z=q.p[1];to=Math.atan2(q.to[0]-X,q.to[1]-Z)}
    const d=Math.hypot(x-X,z-Z);if(!n.walk&&!hold&&d<5.5)to=Math.atan2(x-X,z-Z);n.x=X;n.z=Z;n.G.position.set(X,H(X,Z),Z);if(n.at!==c){n.face=to;n.met=0}n.at=c;n.face+=wrapTo(to-n.face)*Math.min(1,dt*4);n.g.rotation.y=n.face})}
const wrapTo=a=>Math.atan2(Math.sin(a),Math.cos(a));

// ---- what happens there: monsters at the gate, resting, travel, hunts, the trader, and your creatures at home ----
function makeTowns(X){const {P,foes,fx,B,V,HW,BD}=X,S=()=>X.S(),W=()=>X.W(),w=()=>S().world,key=i=>w()+':'+i,saved=i=>!!S().saved[key(i)],nm=i=>i<0?'Home':PLACES[w()][i],R=n=>Math.round(n);
  let cur=-2,zone=0,warnT=0,sg=null,hE=null,hTry=0,puff=0,flyT=0,home=[],homeT=0,seen=0,titleT={};
  const near=(x,z)=>{for(const s of SITES){const d=Math.hypot(x-s.x,z-s.z);if(d<s.r+3)return s}return null};
  // the middle of the safe place you are in: home, or a village you have saved
  const safe=(x,z)=>{if(Math.hypot(x,z)<40)return{x:0,z:0,i:-1};const s=near(x,z);return s&&saved(s.i)?s:null};
  const wins=n=>{S().wins+=n},lvOf=n=>R(FAIR.lvl(n));
  // ---- monsters hold every village until you drive them out ----
  function siege(){const s=SITES.find(s=>!saved(s.i)&&Math.hypot(P.p.x-s.x,P.p.z-s.z)<58);
    if(sg&&(!s||s.i!==sg.i)){if(Math.hypot(P.p.x-sg.x,P.p.z-sg.z)>80){foes.filter(e=>e.siege===sg.i).forEach(e=>e.gone=true);sg=null}return}
    if(!s)return;if(!sg)sg={i:s.i,x:s.x,z:s.z,want:s.town?5:3,n:0,down:0,said:0};
    // they come one after another, so nothing ever stutters
    if(sg.n<sg.want&&X.time()>(sg.t||0)){const k=sg.n,a=s.in+[0,1.25,-1.3,2.4,-2.3][k],r=k?s.r*.42:5.2,q=V(s.x+Math.sin(a)*r,0,s.z+Math.cos(a)*r);W().push(q,1.2);const e=X.mob(q.x,q.z,w()*25+Math.min(24,Math.floor(levelAt(s.x,s.z))+(k?0:1)),!k);sg.t=X.time()+(e?.25:.6);if(e){sg.n++;e.siege=s.i;/* the first village is meant for beginners */if(!k){e.ease=[.6,.8,.9,1.15][s.i];e.max=0;X.fit(e)}e.post={x:s.x,z:s.z,r:s.r-4}}}
    if(!sg.said&&Math.hypot(P.p.x-s.x,P.p.z-s.z)<s.r+9){sg.said=1;X.UI.place(nm(s.i),'Monsters have taken this '+(s.town?'town':'village')+'. Drive them out!','red')}}
  function save(i){const s=SITES[i],n=w()*25+Math.floor(levelAt(s.x,s.z)),g=(s.town?14:5)+R(n*.5);S().saved[key(i)]=1;S().rest[w()]=i;sg=null;wins(g);W().cheer=1;X.after(.9,()=>{const T=W().towns[i];if(T&&T.fire)T.fire.light();W().stations.forEach(q=>{if(q.site===i)q.off=0});X.snd('fire',.7,.8);const p=V(s.x,s.h+1.2,s.z);B.flash(p,0xffb060,16,.8);fx.burst(p,X.col(0xffa040),50,7,.3,1.2,2,4);X.UI.place(nm(i),`You saved the ${s.town?'town':'village'}! +${g} wins`,'gold');X.sting('win');X.loot(p,[['star',s.town?5:2],['herb',2],['treat',2]],2.4);if(s.town||i===2)X.dropArm(V(s.x+3,0,s.z+3),newArm(n+3,[0,45,42,13]),1);X.addXp(RULES.mobXp(n)*8);X.heal();cur=i});X.after(6.5,()=>X.tip('town','You can rest at the fire here and travel back any time. The board has monsters to hunt.'));X.store()}
  // ---- hunts: the board shows two monsters. One you can take on now, and one that is a real challenge. ----
  function offers(i){const s=SITES[i],L=levelAt(s.x,s.z);return[0,1].map(k=>{let q=(w()*97+i*31+S().hunts*17+k*7+5)*2654435761>>>0;const rn=()=>{q=(q+0x6D2B79F5)|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
      let o=null;for(let t=0;t<300&&!o;t++){const a=rn()*TAU,r=s.r+24+rn()*(k?85:55),x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r;if(Math.hypot(x,z)<62||Math.hypot(x,z)>192||!W().free(x,z,3)||SITES.some(t=>Math.hypot(x-t.x,z-t.z)<t.r+18)||ARENAS.some(a=>Math.hypot(x-a.x,z-a.z)<24))continue;const l=levelAt(x,z);if(k?l<L-1:l>L+4)continue;o={x:R(x),z:R(z)}}
      if(!o)return null;const lv=clamp(Math.floor(Math.max(levelAt(o.x,o.z),L+(k?3:0)))+(k?3:1),0,24),c=w()*25+((lv+3+k*8+S().hunts*5)%24),n=w()*25+lv;return{w:w(),i,x:o.x,z:o.z,lv,c,hard:k,wins:R((4+n*.5)*(k?1.7:.9)),crys:k?24:12}}).filter(Boolean)}
  const nameH=h=>BD(h.c).name,dist=h=>Math.hypot(h.x-P.p.x,h.z-P.p.z);
  function board(st){const i=st.site,h=S().hunt,here=h&&h.w===w(),L=offers(i),row=(o,b,id)=>X.li(nameH(o),`Level ${lvOf(o.w*25+o.lv)}${o.hard?', very strong':''}. ${R(dist(o))} m from here. Reward: ${o.wins} wins, ${o.crys} crystals${o.hard?' and a rare weapon':''}`,b,false,id,X.thumb(o.c));
    X.open(`<h2>Hunt board</h2><p>${here?'You are on a hunt. Follow the golden lights to find it.':'Choose a monster. Golden lights show you the way to it.'}</p>`+(here?row(h,'Give up','x'):L.map((o,k)=>row(o,'Hunt','h:'+k)).join('')));
    X.on((a,k)=>{if(a==='x'){S().hunt=null;if(hE)hE.gone=true;hE=null;board(st)}else{S().hunt=L[k];hE=null;X.close();X.UI.place(nameH(L[k]),'The hunt is on. Follow the golden lights.','gold');X.snd('roar1',.5,.8);X.store()}})}
  function hunt(dt){const h=S().hunt;if(!h||h.w!==w())return;const d=dist(h);if(hE&&(hE.dead||hE.gone)){if(!hE.dead)hE=null}
    if(!hE&&d<72&&X.time()>hTry){hTry=X.time()+.6;const p=V(h.x,0,h.z);W().push(p,2);const e=X.mob(p.x,p.z,h.w*25+h.lv,1,h.c,h.hard?1.5:1.28);if(e){hE=e;e.hunt=1;e.post={x:h.x,z:h.z,r:15}}}
    // golden lights run ahead of you, always towards the monster
    const T=hE&&!hE.dead?hE.p:h,l=Math.hypot(T.x-P.p.x,T.z-P.p.z);if(l<9||P.down||hE&&hE.on)return;flyT+=dt;const a=Math.atan2(T.x-P.p.x,T.z-P.p.z);
    for(let k=0;k<3;k++){if(Math.random()>dt*26)continue;const u=(flyT*.42+k/3)%1,r=2.2+u*Math.min(9,l-2),q=Math.sin(flyT*2.3+k*2.1)*.9*(1-u*.4),x=P.p.x+Math.sin(a)*r+Math.cos(a)*q,z=P.p.z+Math.cos(a)*r-Math.sin(a)*q;fx.emit(x,Math.max(HW(x,z),LIQ)+.9+Math.sin(flyT*3+k*1.7)*.35,z,Math.sin(a)*1.6,.1,Math.cos(a)*1.6,X.col(k?0xffd060:0xd8ff80),.17*(1-u*.35),.75,0,0,.6)}}
  function died(e){if(e.siege!=null&&sg&&e.siege===sg.i&&!saved(e.siege)){sg.down++;const left=sg.want-sg.down;if(left<=0)save(e.siege);else X.say(left===1?'One more!':`${left} more to go`,1.6)}
    if(e.hunt){const h=S().hunt;hE=null;if(!h)return true;S().hunt=null;S().hunts++;wins(h.wins);X.after(1,()=>{X.UI.place('Hunt complete',`${nameH(h)}: +${h.wins} wins`,'gold');X.sting('win');X.loot(e.p,[['crystal',h.crys],['treat',h.hard?2:1]],1.4);if(h.hard)X.dropArm(e.p,newArm(h.w*25+h.lv+4,[0,40,44,16],{nm:BD(h.c).name+(BD(h.c).name.endsWith('s')?'’':'’s')}),1)});X.store();return true}return false}
  // ---- resting and travelling between the places you know ----
  const places=()=>[-1,...SITES.map(s=>s.i).filter(saved)];
  const spotOf=i=>{if(i<0)return[0,8,Math.PI];const s=SITES[i],r=s.town?6.2:4.9;return[s.x+Math.sin(s.in)*r,s.z+Math.cos(s.in)*r,s.in+Math.PI]};
  function go(i){X.close();X.blink(()=>{const [x,z,y]=spotOf(i);X.moved(x,z,y);S().rest[w()]=i;cur=i;if(i>=0)X.UI.place(nm(i),SITES[i].town?'Town':'Village')})}
  const list=here=>places().map(i=>X.li(nm(i),i<0?'Your own village, with the training targets':(SITES[i].town?'Town':'Village')+`, ${R(Math.hypot(SITES[i].x,SITES[i].z))} m from home. Monsters around it: level\u00a0${lvOf(w()*25+Math.floor(levelAt(SITES[i].x,SITES[i].z)))}`,i===here?'You are here':'Travel',i===here,'t:'+i)).join('')+(places().length<5?`<p class="sm">There ${5-places().length===1?'is one more place':'are '+(5-places().length)+' more places'} to find in this world.</p>`:'');
  function rest(st){const i=st.site;S().rest[w()]=i;X.heal();X.chime();X.store();X.kneel(st,()=>{X.open(`<h2>${nm(i)}</h2><p>You are rested and your flask is full. If you are defeated, you wake up here.</p>`+list(i));X.on((a,k)=>go(+k))})}
  const wake=()=>{const i=S().rest[w()]??-1;return spotOf(i>=0&&saved(i)?i:-1)};
  // ---- the trader ----
  function trade(st){const i=st.site,s=SITES[i],n=w()*25+Math.floor(levelAt(s.x,s.z)),k=1+w(),G=[['herb','Three herbs','Heal you when your flask is empty',2*k,()=>X.gain('herb',3)],['treat','Two treats','Your creature loves them and grows stronger',3*k,()=>X.gain('treat',2)],['crystal','Fifteen crystals','For new powers and better weapons',4*k,()=>X.gain('crystal',15)],['arm','A weapon from '+nm(i),`Rare or better, made for level ${lvOf(n)}`,10+R(n*.7),()=>X.getArm(newArm(n+2,[0,58,34,8]))]];
    X.open(`<h2>Trader of ${nm(i)}</h2><p>You have <b>${X.fmt(S().wins)} wins</b>.</p>`+G.map((g,j)=>X.li(g[1],g[2],g[3]+' wins',S().wins<g[3],'b:'+j)).join(''));X.on((a,j)=>{const g=G[j];if(S().wins<g[3])return;S().wins-=g[3];g[4]();X.chime();X.store();trade(st)})}
  // ---- your tamed creatures live at home. They walk around, look at you, and gather crystals while you are away. ----
  function pets(dt,far){const want=far<62?S().pets.filter((p,i)=>i!==S().pet).slice(-5):[];
    for(let i=home.length-1;i>=0;i--)if(!want.includes(home[i].q)||far>70){X.scene.remove(home[i].c.g);home[i].c.dispose&&home[i].c.dispose();home.splice(i,1)}
    if((homeT-=dt)<0){homeT=.8;const q=want.find(q=>!home.some(h=>h.q===q));if(q){const d=BD(q.n);if(X.bodyOk(d)){const c=X.creature(d),a=rnd(TAU),sc=q.big?Math.min(1.05,X.petScale(q)*.62):X.petScale(q),o={q,c,d,sc,r:c.R*sc,p:V(Math.sin(a)*23,0,Math.cos(a)*23),face:rnd(TAU),t:0,gv:0,sp:0,rest:0,ty:0};c.g.scale.setScalar(sc);W().push(o.p,o.r+.4);X.scene.add(c.g);X.prep(c.g);home.push(o)}else X.getBody(d)}}
    for(const o of home){const d=Math.hypot(P.p.x-o.p.x,P.p.z-o.p.z);o.t-=dt;
      if(o.t<0){if(o.to&&Math.random()<.6){o.to=null;o.t=rnd(4,11);o.rest=Math.random()<.45?1+(Math.random()*2|0):0}else{const a=rnd(TAU),r=rnd(15,31);o.to=[Math.sin(a)*r,Math.cos(a)*r];if(o.to[1]<-11&&Math.abs(o.to[0])<14)o.to[1]*=-1;o.t=rnd(6,14);o.rest=0}}
      let go=0;if(d<4.5+o.r){X.steer(o,Math.atan2(P.p.x-o.p.x,P.p.z-o.p.z),dt,2.6,4);o.rest=0;if(o.t<1)o.t=1}else if(o.to){const x=o.to[0]-o.p.x,z=o.to[1]-o.p.z;if(Math.hypot(x,z)<1.4)o.t=0;else{X.steer(o,Math.atan2(x,z),dt,2.4,3.6);go=1.5*Math.max(.15,Math.cos(Math.min(1.5,o.off||0)))}}
      o.gv+=clamp(go-o.gv,-3*dt,2.4*dt);const ox=o.p.x,oz=o.p.z,of=o.face;o.p.x+=Math.sin(o.face)*o.gv*dt;o.p.z+=Math.cos(o.face)*o.gv*dt;for(const h of home)if(h!==o){const x=o.p.x-h.p.x,z=o.p.z-h.p.z,l=Math.hypot(x,z)||1,m=o.r+h.r+.3;if(l<m){o.p.x+=x/l*(m-l)*.5;o.p.z+=z/l*(m-l)*.5}}W().push(o.p,Math.min(1.2,o.r)+.25);if(o.to&&Math.hypot(o.p.x-ox,o.p.z-oz)<go*dt*.25)o.st=(o.st||0)+dt;else o.st=0;if(o.st>1)o.t=o.st=0;
      o.p.y=HW(o.p.x,o.p.z);o.sp+=(Math.hypot(o.p.x-ox,o.p.z-oz)/Math.max(dt,.001)-o.sp)*Math.min(1,dt*8);const L=o.r*1.1,s=Math.sin(o.face)*L,c=Math.cos(o.face)*L,hf=HW(o.p.x+s,o.p.z+c),hb=HW(o.p.x-s,o.p.z-c);o.c.g.position.copy(o.p);o.c.g.rotation.set(clamp(Math.atan2(hb-hf,2*L),-.3,.3),o.face,0);o.c.g.visible=o.c.g.visible||false;
      o.c.live(dt,{speed:o.sp,look:d<9?(o.eye||(o.eye=V())).set(P.p.x,P.p.y+1.4,P.p.z):null,rest:o.rest,fly:0,far:d>30})}
    // crystals pile up while you are out in the world
    const n=Math.min(5,S().pets.length-(S().pet>=0?1:0));if(far>45&&n>0)S().gat=Math.min(50,(S().gat||0)+dt*n/70);if(far<24&&S().gat>=3&&!X.fight()){const g=Math.floor(S().gat);S().gat=0;X.after(.6,()=>{X.UI.toast(`Your creatures gathered ${g} crystals while you were away`,X.ico('paw-print'),'#ffd66a',5);X.loot(V(P.p.x+2,0,P.p.z+1),[['crystal',g]],.8)})}}
  function tick(dt){const x=P.p.x,z=P.p.z,far=Math.hypot(x,z),t=X.time(),f=X.fight();pets(dt,far);if(!f){siege();hunt(dt)}
    // coming into a place
    const s=safe(x,z),c=s?s.i:-2;if(c!==cur){if(c>=0&&t>(titleT[c]||0))X.UI.place(nm(c),SITES[c].town?'Town':'Village');if(cur>=0)titleT[cur]=t+60;cur=c}
    if(s&&!f&&P.flask<X.flaskMax()){P.flask=X.flaskMax();X.UI.toast('Your flask is full again',X.ico('health-potion'),'#8af0a0')}
    // farther from home the monsters are stronger: a word when you enter a new land, and a warning when it is too much
    if(!s&&!f){const L=levelAt(x,z),q=Math.floor(L/5),best=S().zone[w()]||0;if(q>best){S().zone[w()]=q;X.UI.place('Stronger lands',`Monsters here are level\u00a0${lvOf(w()*25+q*5)} and up. They also drop better things.`)}
      const r=FAIR.pow(w()*25+Math.floor(L))/X.power0();if(r>2.2&&t>warnT&&far>60){warnT=t+110;X.UI.toast('These monsters are much stronger than you. Be careful, or train first.',X.ico('crowned-skull'),'#ff8a60',6)}}
    // smoke from the chimneys, sparks from the fires
    for(const n of W().npcs)if(n.clank){n.clank=0;const a=n.anv,d=a&&Math.hypot(a[0]-x,a[a.length-1]-z);if(a&&d<22){fx.burst(V(a[0],a.length>2?a[1]:H(a[0],a[1])+.95,a[a.length-1]),col(0xffb050),9,3.2,.07,.4,9,1.4);X.snd('slam',.16*(1-d/22),2.3)}}
    if((puff-=dt)<0){puff=.16;for(const q of W().smoke){const d=Math.hypot(q[0]-x,q[2]-z);if(d<85&&Math.random()<.34)fx.emit(q[0]+rnd(-.1,.1),q[1],q[2]+rnd(-.1,.1),rnd(.15,.5),rnd(.8,1.3),rnd(-.15,.15),SMK,rnd(.7,1.2),rnd(3.4,5),-.05,2,.12)}for(const q of W().hearths)if(saved(q[3])&&Math.hypot(q[0]-x,q[2]-z)<48)fx.emit(q[0]+rnd(-.5,.5),q[1]+rnd(.8),q[2]+rnd(-.5,.5),rnd(-.4,.4),rnd(1.4,3),rnd(-.4,.4),B.c.fire,rnd(.09,.19),1.5,-.5,1)}}
  const SMK=X.col(0x9a9a9c);
  // what the round map shows: the hunt, the villages, and a question mark for the nearest one you have not found yet
  function marks(){const l=[],h=S().hunt,un=SITES.filter(s=>!saved(s.i)).sort((a,b)=>Math.hypot(a.x-P.p.x,a.z-P.p.z)-Math.hypot(b.x-P.p.x,b.z-P.p.z))[0];for(const s of SITES)if(saved(s.i))l.push({x:s.x,z:s.z,k:'home'});if(un)l.push({x:un.x,z:un.z,k:'new',edge:1});if(h&&h.w===w()){const T=hE&&!hE.dead?hE.p:h;l.push({x:T.x,z:T.z,k:'hunt',edge:1,n:nameH(h)})}return l}
  // the next thing to do, when the next boss is still too strong or you have just started
  function goal(weak){const h=S().hunt;if(h&&h.w===w())return['Hunt: '+nameH(h),'Follow the golden lights.'];const L=X.power0(),un=SITES.filter(s=>!saved(s.i)&&FAIR.pow(w()*25+Math.floor(levelAt(s.x,s.z)))<L*1.5)[0];if(un&&(weak||un.i===0&&S().prog[w()]>0))return['Save '+nm(un.i),`Monsters have taken this ${un.town?'town':'village'}. Look for the question mark on the map.`];if(weak&&places().length>1)return['Go on a hunt','Take one from the hunt board in a village. It makes you stronger.'];return null}
  const clear=()=>{home.forEach(o=>{X.scene.remove(o.c.g);o.c.dispose&&o.c.dispose()});home=[];sg=null;hE=null;cur=-2;titleT={}};
  return{safe,level:levelAt,tick,died,marks,goal,wake,clear,rest,board,trade,list,go,places,name:nm,saved,save,near,home:()=>home,siege:()=>sg,hunted:()=>hE,offers,lvOf}}
