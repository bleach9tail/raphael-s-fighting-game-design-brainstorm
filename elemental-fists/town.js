// Villages and towns: places to travel to. Each has houses, people, a fire to rest at, a hunt board and a trader.
// Monsters stand at the gate until you drive them away. From then on it is a safe place, and you can travel back to it.
const PLACES=[['Mossbrook','Fernhollow','Willowmere','Silverspire','Larkfield','Hollowmere','Moonwater','Briarwick','Thornvale','Elarion','Rivergate','Oakhaven','Dawnmeadow'],['Cinderford','Ashwick','Kilnhaven','Emberhold','Sootfell','Brimwick','Karag Dun','Slagmoor','Coalmarch','Khazad Var','Flintgate','Smolderby','Forgewick'],['Snowmelt','Pinefrost','Icewick','Whitecrown','Coldwater','Wolfrun','Highmere','Frostvale','Hailstead','Winterhold','Stonewatch','Glimmerfall','Northgate'],['Moonbrook','Cloudrest','Starfall','Starhaven','Dimmerwood','Comet Rest','Astraleth','Violet Hollow','Nightbloom','Celestine','Skywell','Dreamford','Echo Vale']];
// how strong the monsters are at a spot: boss 1 has its ring close to home and boss 25 far out, and everything around them is as strong as they are
const RINGS=[];const levelAt=(x,z)=>{if(!RINGS.length)ARENAS.forEach(a=>RINGS.push(Math.hypot(a.x,a.z)));const r=Math.hypot(x,z);if(r<=RINGS[0])return 0;for(let i=1;i<25;i++)if(r<RINGS[i])return i-1+(r-RINGS[i-1])/(RINGS[i]-RINGS[i-1]);return 24};
// the houses: how wide and deep (half), and the circles you cannot walk through [across, along, radius]
const HOUSE={cot:[5.1,5.1,[[0,0,4.7]]],towerhouse:[4.6,4.4,[[0,0,4.1],[-2.5,-1.6,2]]],longhouse:[4.9,6.4,[[0,-2,4.4],[0,1.8,4.4]]]};
Object.assign(BLIT,{cart:2.2,wagon:1.15});
// a house at a spot, its front towards the angle "to"
function house({W,w,arc,solid},n,x,z,to,s=1){const c=Math.cos(to),q=Math.sin(to),[,hz,L]=HOUSE[n];arc(n,x,z,to,s,-.08);for(const [u,v,r] of L)solid(x+(u*c+v*q)*s,z+(-u*q+v*c)*s,r*s);
  // light from the door
  (W.doors=W.doors||[]).push([x+q*(hz+.7)*s,z+c*(hz+.7)*s]);
  glowAt(x+q*(hz+.8)*s,H(x,z)+1.6,z+c*(hz+.8)*s,6.5,ARCHC[w][5],.6)}
// the great hall: walls, two towers and a porch you can stand under
function greatHall({w,arc,solid},x,z,a){const c=Math.cos(a),q=Math.sin(a),S=(u,v,r)=>solid(x+u*c+v*q,z-u*q+v*c,r);arc('greathall',x,z,a,1,-.05);for(const v of[-5,0,4.2])S(0,v,5.5);for(const s of[-1,1]){S(s*6.1,9.3,2);S(s*4,7.4,2);if(w!==1){S(s*2.1,12.5,.4);S(s*2.1,10.2,.4)}}
  glowAt(x+q*11.5,H(x,z)+2.5,z+c*11.5,12,ARCHC[w][5],.9)}
// the smith's fire, with smoke from its chimney
function forgeAt({W,AL,at},G,x,z){AL.push(['forge',at(G,x,z)]);const p=new THREE.Vector3(x,7,z).applyMatrix4(at(G,0,0));W.smoke.push([p.x,p.y,p.z])}
// the opening of an arch, as a flat shape (the same curves as in tools/arch/kit.py)
function archShape(w,W,ys,h){const r=W/2,s=new THREE.Shape(),C=[[1.02,.62,.22,.60],0,[1,.5,.52,.82],[1.12,.45,.55,.72]][w];s.moveTo(-r,.05);s.lineTo(r,.05);s.lineTo(r,ys);if(C){s.bezierCurveTo(r*C[0],ys+h*C[1],r*C[2],ys+h*C[3],0,ys+h);s.bezierCurveTo(-r*C[2],ys+h*C[3],-r*C[0],ys+h*C[1],-r,ys)}else for(const [x,y] of[[.8,.46],[.42,1],[-.42,1],[-.8,.46],[-1,0]])s.lineTo(r*x,ys+h*y);return s}
// ---- home: houses stand around the square, all facing the fire ----
function homeVillage(K){const{W,put,arc,solid,wood}=K,L=[[28,'cot',34],[57,'towerhouse',34.5],[85,'longhouse',36.6],[114,'cot',34],[333,'towerhouse',34.5],[276,'longhouse',36.6],[248,'cot',34],[221,'towerhouse',34.5]];
  L.forEach(([d,n,r])=>{const a=d*Math.PI/180;house(K,n,Math.sin(a)*r,Math.cos(a)*r,a+Math.PI)});
  const p=(ch,n,d,r,a,s,sr)=>{const q=d*Math.PI/180,x=Math.sin(q)*r,z=Math.cos(q)*r;put('home'+ch,n,T4(x,H(x,z),z,q+a,s),wood);solid(x,z,sr)};
  {const q=42*Math.PI/180,x=Math.sin(q)*27.8,z=Math.cos(q)*27.8;arc('fountain',x,z,q,.9);solid(x,z,1.7)}p('w','cart',262,28.4,1.75,1,1.1);p('e','wagon',71,28.8,.2,1,1.4);
  // people of your village
  const at=(d,r)=>{const q=d*Math.PI/180;return[Math.sin(q)*r,Math.cos(q)*r]};W.spots[-1]=[{p:at(38,25.2),to:at(42,27.8),act:'watch'},{p:at(262,25.6),to:at(264,28),act:'garden'},{arc:[0,0,28.2,92,126]},{arc:[0,0,28.4,212,244]},{p:at(62,26.2),to:[0,-4],act:'sit'}]}
// the gate of a place, and a stone on each side with its name in letters of light
function nameGate({W,w,root,arc,solid},G,P,name,z,a){const [X,Z]=P(0,z);arc('gate',X,Z,a,1,-.05);for(const s of[-1,1])solid(...P(s*3.75,z),1.05);
  const c=document.createElement('canvas');c.width=1024;c.height=256;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,256);x.strokeStyle='#777';x.lineWidth=5;x.strokeRect(26,26,972,204);x.lineWidth=2;x.strokeRect(40,40,944,176);x.font='700 132px "Grenze Gotisch",Grenze,serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(name,512,136,860);
  const t=new THREE.CanvasTexture(c);t.anisotropy=ANI;W.junk.push(t);const st=W.tabM||(W.tabM=detail(mat(ARCHC[w][1],{roughness:.6}),{tex:A.g_slab,scale:.8,color:.6,strength:.04})),tx=new THREE.MeshStandardMaterial({color:col(ARCHC[w][0]),roughness:.55,emissiveMap:t,emissive:col(ARCHC[w][7]),emissiveIntensity:1.25});
  for(const s of[-1,1]){const g=grp(G,s*6.4,0,z+2.9);g.rotation.y=-s*.35;add(g,new THREE.BoxGeometry(3.4,.3,.8),st,0,.05,0);add(g,new THREE.BoxGeometry(3.1,1.15,.34),[st,st,st,st,tx,tx],0,.75,0).rotation.x=-.1;add(g,new THREE.BoxGeometry(3.3,.14,.5),st,0,1.36,-.06);solid(...P(s*6.4,z+2.9),1.5)}}
// the citadel on its terrace above the city: a grand stair, the keep, tall towers beside it and bridges between them
function citadel(K,s,P){const{W,w,arc,solid,lamp,AL}=K,CITY=s.c,y=s.h+CITY.up,a=s.in,piece=(n,x,z,Y,t=0,k=1)=>{const [X,Z]=P(x,z);AL.push([n,new THREE.Matrix4().compose(new THREE.Vector3(X,Y,Z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),a+t),new THREE.Vector3(k,1,1))])},S=(x,z,r)=>solid(...P(x,z),r),cz=-CITY.at,gx=(x,z)=>H(...P(x,z));
  piece('stairs',0,CITY.foot,s.h);for(let i=0;i<8;i++)for(const q of[-1,1])S(q*3.95,CITY.foot-.5-i*1.5,.75);
  const kz=cz-[0,6,8,0][w];piece('keep',0,kz,y);if(w===1){for(let i=-4;i<=4;i++)S(i*4.6,kz-1,8.2);S(0,kz-1,8.8);for(const q of[-1,1]){S(q*21.5,kz+5,5)}}else S(0,kz,w===2?16.4:10.6);
  const T=[[-27,cz+9,2],[27,cz+9,2],[-24,cz-17,9],[24,cz-17,9]];for(const [x,z,dy] of T){const Y=Math.max(y+dy,gx(x,z)-3);piece('spire',x,z,Y,Math.PI/8);S(x,z,5);
    // a bridge from the keep to every tower
    if(w!==1){const r0=w===2?11:9,r1=4.6,d=Math.hypot(x,z-kz),L=d-r0-r1,m=(r0+L/2)/d;if(L>3)piece('bridge',x*m,kz+(z-kz)*m,y+(w===2?11:16.3),Math.atan2(-(z-kz),x),L/16)}}
  for(const q of[-1,1])for(const [x,z] of[[11.5,cz+10.5],[5.4,CITY.foot+1.5]]){const [X,Z]=P(q*x,z);lamp('c',X,Z,a+(q>0?Math.PI:0),1.35)}
  {const [X,Z]=P(0,cz+13);glowAt(X,y+2,Z,16,ARCHC[w][5],1)}}
// a log to sit on, behind everyone who sits at a fire
function seats(W,root,i){const bm=W.logM||(W.logM=detail(mat(0x4c443a,{roughness:.95}),{tex:A.bark2,scale:1.6,color:.95,strength:.03})),cut=W.cutM||(W.cutM=mat(0x5e4e38,{roughness:1}));
  for(const q of W.spots[i]||[])if(q.act==='sit'){const a=Math.atan2(q.to[0]-q.p[0],q.to[1]-q.p[1]),x=q.p[0]-Math.sin(a)*.45,z=q.p[1]-Math.cos(a)*.45,m=add(root,new THREE.CylinderGeometry(.235,.25,1.7,18),bm,x,H(x,z)+.21,z);m.material=[bm,cut,cut];m.rotation.set(0,a,Math.PI/2,'YXZ');m.receiveShadow=true;solid1(W,x,z,.7)}}
const solid1=(W,x,z,r)=>W.solid.push({x,z,r});
function buildTowns({root,W,w,S}){W.towns=[];W.spots[-1]=W.spots[-1]||[];seats(W,root,-1);
  for(const s of SITES){const K=placeKit({root,W,w}),{wood,stone,put,solid,fire,at,sol,done,arc,lamp,AL}=K,i=s.i,ch='t'+i,G=grp(root,s.x,s.h,s.z),R=s.r,open=!!(S.saved||{})[w+':'+i],st0=W.stations.length,D=Math.PI/180;G.rotation.y=s.in;
    const P=(x,z)=>{const c=Math.cos(s.in),q=Math.sin(s.in);return[s.x+x*c+z*q,s.z-x*q+z*c]},pl=(n,x,z,a=0,t=wood,sc=1,dy=0,r=0)=>{const [X,Z]=P(x,z);put(ch,n,T4(X,H(X,Z)+dy,Z,s.in+a,sc),t);if(r)solid(X,Z,r)},fr=(x,z,h=2.2,k=1)=>{const [X,Z]=P(x,z);fire(X,H(X,Z)+h,Z,k,9)};
    const home=(d,n,front)=>{const a=d*D,r=front+HOUSE[n][1],[X,Z]=P(Math.sin(a)*r,Math.cos(a)*r);house(K,n,X,Z,s.in+a+Math.PI)};
    // the fire in the middle: here you rest
    hearth(W,w,root,s.x,s.h-.04,s.z,s.town?2.65:1.95);const b=s.town?2.1:1.6;put(ch,'brazier',T4(s.x,s.h+.22,s.z,0,b,b*.6));solid(s.x,s.z,s.town?1.9:1.4);fire(s.x,s.h+.22+b*.38,s.z,b,s.town?22:17,1.5);W.hearths.push([s.x,s.h+1,s.z,i]);
    const hub=(x,z,n,sub,id,a,y)=>{const [X,Z]=P(x,z),g=K.hub(X,Z,n,sub,id,s.in+a,y);W.stations[W.stations.length-1].site=i;return g};
    hub(0,0,PLACES[w][i],'Rest and travel','rest',0,s.town?5:4.2);
    const board=(x,z,a)=>{const g=hub(x,z,'Hunt board','Monsters to track down','board',a,3.9);AL.push(['board',at(g,0,-1.5)]);for(const q of[-1,0,1])sol(g,q*.9,-1.5,.55)};
    const trade=(x,z,a)=>{const g=hub(x,z,'Trader','Herbs, treats and weapons','trade',a,3.6);AL.push(['stall',at(g,0,-1.9)]);for(const q of[-.7,.7])sol(g,q,-2,.9);W.sellers.push([...P(x,z),s.in+a,i])};
    // the gate, with fires and banners beside it
    const E=R-1.6;nameGate({W,w,root,arc,solid},G,P,PLACES[w][i],E,s.in);for(const q of[-1,1]){pl('banner',q*5.6,E-.9,q*.12,0xffffff,1.02);
      // a low wall with small lights on both sides of the gate, all around a city
      const f=R+.7,st=4.64/f;for(let k=0;k<(s.town?40:5);k++){const a=q*(5.0/f+st*(k+.5));if(Math.abs(a)>(s.town?2.55:9))break;const X=Math.sin(a)*f,Z=Math.cos(a)*f;/* where the mountain begins there is no need for a wall */if(Math.abs(H(...P(X,Z))-s.h)>.8)continue;arc('balus',...P(X,Z),s.in+a,1,-.1,'w'+i);for(const u of[-1.6,0,1.6])solid(...P(X+Math.cos(a)*u,Z-Math.sin(a)*u),.8)}}
    if(!s.town){const L=[['cot','towerhouse','longhouse','cot','towerhouse'],['towerhouse','cot','longhouse','towerhouse','cot'],['cot','longhouse','towerhouse','longhouse','cot']][i%3];[62,121,180,239,298].forEach((d,k)=>home(d,L[k],10.4));for(const [x,z,q] of[[-6.6,-5.6,.8],[6.6,-5.6,-.8],[8.4,5.2,-2.2],[-8.6,6.2,2.2]])lamp(ch,...P(x,z),s.in+q,1.1);
      board(-4.9,12,.25);trade(5.2,11.4,Math.PI+.6);{const [X,Z]=P(-5.8,3.1);arc('fountain',X,Z,0,.85);solid(X,Z,1.6)}pl('cart',7.4,R+5,.35,wood,1,0,1.1);
      W.spots[i]=[{seller:1},{p:P(2.7,1.6),to:[s.x,s.z],act:'warm'},{p:P(-4.3,1.3),to:P(-5.6,3.1),act:'garden'},{arc:[s.x,s.z,7,s.in/D+75,s.in/D+225]},{p:P(-1.6,-2.7),to:[s.x,s.z],act:'sit'}]}
    else{// the city: the citadel above it, a market temple, watch towers, a smith and a master
      citadel(K,s,P);[[43,'cot'],[73,'towerhouse'],[103,'longhouse'],[134,'cot'],[226,'towerhouse'],[257,'longhouse'],[287,'cot'],[317,'towerhouse']].forEach(([d,n])=>home(d,n,17));for(const q of[-1,1]){const [X,Z]=P(q*8.6,R-4.4);arc('watch',X,Z,s.in);solid(X,Z,2.3);for(const [x,z,u] of[[9,12,-2.4],[12.6,-3,-1.6],[7.4,-14,-.8],[5.2,-22,0]])lamp(ch,...P(q*x,z),s.in+q*u+(q<0?0:0),1.25)}
      {const [X,Z]=P(-10.4,1.2);arc('pavil',X,Z,s.in);const n=w===1?4:8,r=w===1?4.2:3.25;for(let k=0;k<n;k++){const a=(k+.5)/n*TAU+s.in;solid(X+Math.sin(a)*r,Z+Math.cos(a)*r,w===1?.85:.32)}}
      board(-5.6,15.6,.3);trade(6,15,Math.PI+.55);{const [X,Z]=P(-6.4,-9.4);arc('fountain',X,Z,0,1.25);solid(X,Z,2.3)}pl('wagon',5.8,R+6,1.2,wood,1,0,1.5);pl('cart',-15.2,-7,1.1,wood,1,0,1.1);
      let g=hub(9.4,3.4,'Blacksmith','Buy gear with wins','gear',-Math.PI/2);forgeAt(K,g,-1.2,-2.7);put(ch,'anvil',at(g,1.35,.35,.5,.95));put(ch,'rack',at(g,2.6,-1.9,Math.PI/2-.4,1.05),wood);sol(g,-1.2,-2.7,1.5);sol(g,1.35,.35,.45);sol(g,2.6,-1.9,1);
      g=hub(4.6,-10.6,'Master','Learn and power up','master',-.4);put(ch,'banner',at(g,-2,-1.4,.2,.98));put(ch,'banner',at(g,2,-1.4,-.2,.98));
      W.spots[i]=[{seller:1},{p:P(9.3,4.02),to:P(9.05,4.75),act:'hammer',anv:P(9.05,4.75)},{p:P(4.6,-10.6),to:P(2,0),act:'watch'},{arc:[s.x,s.z,6.6,s.in/D+150,s.in/D+330]},{p:P(2.8,2.4),to:[s.x,s.z],act:'sit'}]}
    seats(W,root,i);for(let k=st0;k<W.stations.length;k++)if(!open)W.stations[k].off=1;
    W.towns.push({i,s,fire:done(open)})}
  // five people live in this world's villages. They are always in the place you are close to.
  const own=[['lion','#7a3b2a'],['shinobi','#4a5a38'],['druid','#5a4a8a'],['fox','#8a6a2a'],['lion','#2f4a6a']],F=[{g:'f',face:4,tone:4,build:.2,hair:'braid',hc:'#3a2014',brow:1,eye:2},{g:'m',face:3,tone:7,build:.7,hair:'short1',hc:'#120d0a',beard:'short',brow:4,eye:1},{g:'m',face:1,old:1,tone:2,build:-.1,hair:'short4',hc:'#d8d2c6',beard:'beard',brow:3,eye:6},{g:'f',face:2,tone:8,build:0,hair:'locs',hc:'#1c1210',brow:2,eye:1},{g:'m',face:5,tone:5,build:-.3,hair:'curls',hc:'#6a3416',brow:0,eye:4}];
  W.folk=(LOWMEM?F.slice(0,3):F).map((o,k)=>{const G=grp(root,0,-50,0),n=placeKitNpc(W,G,{...LOOK0,...o,tip:o.hc,beard:o.beard||'none',fit:own[(k+w)%5][0],c1:own[(k+w)%5][1],c2:'',c3:'',neck:'none',wear:'none',mark:0});n.G=G;n.far0=34;n.at=-9;G.visible=false;return n})}
const placeKitNpc=(W,G,o)=>{const h=human({...o,npc:1});G.add(h.g);const n={h,g:h.g,p:newPose(),o:new THREE.Vector3(),t:rnd(9),x:0,z:0,off:1};W.npcs.push(n);return n};
// the people take their places in the village you are close to, look at you when you come near, and some go for a walk
function townTick(W,S,w,t,dt,x,z){if(!W.folk)return;let c=-1,b=Math.hypot(x,z);for(const s of SITES){const d=Math.hypot(x-s.x,z-s.z);if(d<b){b=d;c=s.i}}if(REALM){const d=dst2(x-REALM.x,z-REALM.z);if(d<b){b=d;c=50}}const ok=b<62&&(c<0||c===50||(S.saved||{})[w+':'+c]);
  W.folk.forEach((n,k)=>{const L=W.spots[c]||[],q=ok?L[k]:null;n.off=!q;n.G.visible=!!q;if(!q)return;let X,Z,to=null;n.walk=0;n.act=q.act||'talk';n.anv=q.anv;if(n.tool)n.tool.visible=n.act==='hammer';else if(n.act==='hammer')smithTool(n);const hold=STAY.test(n.act);
    if(q.seller){const s=W.sellers.find(s=>s[3]===c);[X,Z]=s;to=s[2]}
    else if(q.arc){const [cx,cz,r,a0,a1]=q.arc,l=(a1-a0)*Math.PI/180*r,T=l/1.35,u=(t+n.t*7)%(2*T+10),f=u<T?u/T:u<T+5?1:u<2*T+5?1-(u-T-5)/T:0,go=u<T?1:u<T+5?0:u<2*T+5?-1:0,a=(a0+(a1-a0)*f)*Math.PI/180;X=cx+Math.sin(a)*r;Z=cz+Math.cos(a)*r;to=go?a+go*Math.PI/2:a+Math.PI;n.walk=go?1:0}
    else{X=q.p[0];Z=q.p[1];to=Math.atan2(q.to[0]-X,q.to[1]-Z)}
    const d=Math.hypot(x-X,z-Z);if(!n.walk&&!hold&&d<5.5)to=Math.atan2(x-X,z-Z);n.x=X;n.z=Z;n.G.position.set(X,H(X,Z),Z);if(n.at!==c){n.face=to;n.met=0}n.at=c;/* a person near you says something, now and then */if(d<4.4&&!n.walk&&!(t<n.vo)&&!(t<W.voT)&&SND.speak(`p${[0,1,3,4,2][k]}_*`,0,0,1.05-d*.13)){n.vo=t+50;W.voT=t+11}n.face+=wrapTo(to-n.face)*Math.min(1,dt*4);n.g.rotation.y=n.face})}
const wrapTo=a=>Math.atan2(Math.sin(a),Math.cos(a));

// ---- what happens there: monsters at the gate, resting, travel, hunts, the trader, and your creatures at home ----
function makeTowns(X){const {P,foes,fx,B,V,HW,BD}=X,S=()=>X.S(),W=()=>X.W(),w=()=>S().world,key=i=>w()+':'+i,saved=i=>!!S().saved[key(i)],nm=i=>i<0?'Home':i===50?X.king().k.n:PLACES[w()][i],sort=i=>i===50?X.king().rank():SITES[i].town?'City':'Village',R=n=>Math.round(n);
  let cur=-2,zone=0,warnT=0,sg=null,hE=null,hTry=0,puff=0,flyT=0,home=[],homeT=0,seen=0,titleT={};
  const near=(x,z)=>{for(const s of SITES){const d=Math.hypot(x-s.x,z-s.z);if(d<s.r+3)return s}return null};
  // the middle of the safe place you are in: home, or a village you have saved
  const safe=(x,z)=>{if(Math.hypot(x,z)<40)return{x:0,z:0,i:-1};if(X.king().inside(x,z)){const k=X.king().k;return{x:k.x,z:k.z,i:50}}const s=near(x,z);return s&&saved(s.i)?s:null};
  const wins=n=>{S().wins+=n},lvOf=n=>R(FAIR.lvl(n));
  // ---- monsters hold every village until you drive them out ----
  function siege(){const s=SITES.find(s=>!saved(s.i)&&Math.hypot(P.p.x-s.x,P.p.z-s.z)<58);
    if(sg&&(!s||s.i!==sg.i)){if(Math.hypot(P.p.x-sg.x,P.p.z-sg.z)>80){foes.filter(e=>e.siege===sg.i).forEach(e=>e.gone=true);sg=null}return}
    if(!s)return;if(!sg)sg={i:s.i,x:s.x,z:s.z,want:s.town?5:3,n:0,down:0,said:0};
    // they come one after another, so nothing ever stutters
    if(sg.n<sg.want&&X.time()>(sg.t||0)){const k=sg.n,a=s.in+[0,1.25,-1.3,2.4,-2.3][k],r=k?s.r*.42:5.2,q=V(s.x+Math.sin(a)*r,0,s.z+Math.cos(a)*r);W().push(q,1.2);const e=X.mob(q.x,q.z,w()*25+Math.min(24,Math.floor(levelAt(s.x,s.z))+(k?0:1)),!k);sg.t=X.time()+(e?.25:.6);if(e){sg.n++;e.siege=s.i;/* the first village is meant for beginners */if(!k){e.ease=[.6,.8,.9][s.i]||1.15;e.max=0;X.fit(e)}e.post={x:s.x,z:s.z,r:s.r-4}}}
    if(!sg.said&&Math.hypot(P.p.x-s.x,P.p.z-s.z)<s.r+9){sg.said=1;X.UI.place(nm(s.i),'Monsters have taken this '+(s.town?'city':'village')+'. Drive them out!','red')}}
  function save(i){const s=SITES[i],n=w()*25+Math.floor(levelAt(s.x,s.z)),g=(s.town?14:5)+R(n*.5);S().saved[key(i)]=1;S().rest[w()]=i;sg=null;wins(g);W().cheer=1;X.after(.9,()=>{const T=W().towns[i];if(T&&T.fire)T.fire.light();W().stations.forEach(q=>{if(q.site===i)q.off=0});X.snd('fire',.7,.8);const p=V(s.x,s.h+1.2,s.z);B.flash(p,0xffb060,16,.8);fx.burst(p,X.col(0xffa040),50,7,.3,1.2,2,4);X.UI.place(nm(i),`You saved the ${s.town?'town':'village'}! +${g} wins`,'gold');SND.speak('save*',2,1.3);X.sting('win');X.loot(p,[['star',s.town?5:2],['herb',2],['treat',2],['stone',s.town?90:35]],2.4);if(s.town||i===2||i>3)X.dropArm(V(s.x+3,0,s.z+3),newArm(n+3,[0,45,42,13]),1);X.addXp(RULES.mobXp(n)*8);X.heal();cur=i});X.after(6.5,()=>X.tip('town','You can rest at the fire here and travel back any time. The board has monsters to hunt.'));X.store()}
  // ---- hunts: the board shows two monsters. One you can take on now, and one that is a real challenge. ----
  function offers(i){const s=SITES[i],L=levelAt(s.x,s.z);return[0,1].map(k=>{let q=(w()*97+i*31+S().hunts*17+k*7+5)*2654435761>>>0;const rn=()=>{q=(q+0x6D2B79F5)|0;let t=Math.imul(q^q>>>15,1|q);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
      let o=null;for(let t=0;t<300&&!o;t++){const a=rn()*TAU,r=s.r+24+rn()*(k?85:55),x=s.x+Math.sin(a)*r,z=s.z+Math.cos(a)*r;if(Math.hypot(x,z)<62||!W().free(x,z,3)||SITES.some(t=>Math.hypot(x-t.x,z-t.z)<t.r+18)||ARENAS.some(a=>Math.hypot(x-a.x,z-a.z)<24))continue;const l=levelAt(x,z);if(k?l<L-1:l>L+4)continue;o={x:R(x),z:R(z)}}
      if(!o)return null;const lv=clamp(Math.floor(Math.max(levelAt(o.x,o.z),L+(k?3:0)))+(k?3:1),0,24),c=w()*25+((lv+3+k*8+S().hunts*5)%24),n=w()*25+lv;return{w:w(),i,x:o.x,z:o.z,lv,c,hard:k,wins:R((4+n*.5)*(k?1.7:.9)),crys:k?24:12}}).filter(Boolean)}
  const nameH=h=>BD(h.c).name,dist=h=>Math.hypot(h.x-P.p.x,h.z-P.p.z);
  function board(st){const i=st.site,h=S().hunt,here=h&&h.w===w(),L=offers(i),row=(o,b,id)=>X.li(nameH(o),`Level ${lvOf(o.w*25+o.lv)}${o.hard?', very strong':''}. ${R(dist(o))} m from here. Reward: ${o.wins} wins, ${o.crys} crystals${o.hard?' and a rare weapon':''}`,b,false,id,X.thumb(o.c));
    X.open(`<h2>Hunt board</h2><p>${here?'You are on a hunt. Follow the golden lights to find it.':'Choose a monster. Golden lights show you the way to it.'}</p>`+(here?row(h,'Give up','x'):L.map((o,k)=>row(o,'Hunt','h:'+k)).join('')));
    X.on((a,k)=>{if(a==='x'){S().hunt=null;if(hE)hE.gone=true;hE=null;board(st)}else{S().hunt=L[k];hE=null;X.close();X.UI.place(nameH(L[k]),'The hunt is on. Follow the golden lights.','gold');X.snd('roar1',.5,.8);X.store()}})}
  function hunt(dt){const h=S().hunt;if(!h||h.w!==w())return;/* a hunt from an older save can lie inside a mountain now */if(!h.ok){if(!W().free(h.x,h.z)){S().hunt=null;X.UI.toast('The monster you hunted has moved on. Choose a new hunt at a board.','','#ffd66a',6);return}h.ok=1}const d=dist(h);if(hE&&(hE.dead||hE.gone)){if(!hE.dead)hE=null}
    if(!hE&&d<72&&X.time()>hTry){hTry=X.time()+.6;const p=V(h.x,0,h.z);W().push(p,2);const e=X.mob(p.x,p.z,h.w*25+h.lv,1,h.c,h.hard?1.5:1.28);if(e){hE=e;e.hunt=1;e.post={x:h.x,z:h.z,r:15}}}
    // golden lights run ahead of you, always towards the monster
    const T=hE&&!hE.dead?hE.p:h,l=Math.hypot(T.x-P.p.x,T.z-P.p.z);if(l<9||P.down||hE&&hE.on)return;flyT+=dt;const a=Math.atan2(T.x-P.p.x,T.z-P.p.z);
    for(let k=0;k<3;k++){if(Math.random()>dt*26)continue;const u=(flyT*.42+k/3)%1,r=2.2+u*Math.min(9,l-2),q=Math.sin(flyT*2.3+k*2.1)*.9*(1-u*.4),x=P.p.x+Math.sin(a)*r+Math.cos(a)*q,z=P.p.z+Math.cos(a)*r-Math.sin(a)*q;fx.emit(x,Math.max(HW(x,z),LIQ)+.9+Math.sin(flyT*3+k*1.7)*.35,z,Math.sin(a)*1.6,.1,Math.cos(a)*1.6,X.col(k?0xffd060:0xd8ff80),.17*(1-u*.35),.75,0,0,.6)}}
  function died(e){if(e.siege!=null&&sg&&e.siege===sg.i&&!saved(e.siege)){sg.down++;const left=sg.want-sg.down;if(left<=0)save(e.siege);else X.say(left===1?'One more!':`${left} more to go`,1.6)}
    if(e.hunt){const h=S().hunt;hE=null;if(!h)return true;S().hunt=null;S().hunts++;wins(h.wins);X.after(1,()=>{X.UI.place('Hunt complete',`${nameH(h)}: +${h.wins} wins`,'gold');X.sting('win');X.loot(e.p,[['crystal',h.crys],['treat',h.hard?2:1],['stone',h.hard?45:20]],1.4);if(h.hard)X.dropArm(e.p,newArm(h.w*25+h.lv+4,[0,40,44,16],{nm:BD(h.c).name+(BD(h.c).name.endsWith('s')?'’':'’s')}),1)});X.store();return true}return false}
  // ---- resting and travelling between the places you know ----
  const places=()=>[-1,...SITES.map(s=>s.i).filter(saved)];
  const spotOf=i=>{if(i<0)return[0,8,Math.PI];if(i===50)return X.king().gate();const s=SITES[i],r=s.town?6.2:4.9;return[s.x+Math.sin(s.in)*r,s.z+Math.cos(s.in)*r,s.in+Math.PI]};
  function go(i){X.close();X.blink(()=>{const [x,z,y]=spotOf(i);X.moved(x,z,y);if(i!==50)S().rest[w()]=i;cur=i;if(i>=0)X.UI.place(nm(i),sort(i))})}
  const list=here=>(X.king().k?X.li(nm(50),`Your ${X.king().rank().toLowerCase()}`,'Travel',false,'t:50'):'')+places().map(i=>X.li(nm(i),i<0?'Your own village, with the training targets':(SITES[i].town?'City':'Village')+`, ${R(Math.hypot(SITES[i].x,SITES[i].z))} m from home. Monsters around it: level\u00a0${lvOf(w()*25+Math.floor(levelAt(SITES[i].x,SITES[i].z)))}`,i===here?'You are here':'Travel',i===here,'t:'+i)).join('')+(places().length<=SITES.length?`<p class="sm">There ${SITES.length-places().length===0?'is one more place':'are '+(SITES.length+1-places().length)+' more places'} to find in this world.</p>`:'');
  function rest(st){const i=st.site;S().rest[w()]=i;X.heal();X.chime();X.store();X.kneel(st,()=>{X.open(`<h2>${nm(i)}</h2><p>You are rested and your flask is full. If you are defeated, you wake up here.</p>`+list(i));X.on((a,k)=>go(+k))})}
  const wake=(x,z)=>{let i=S().rest[w()]??-1;if(!(i>=0&&saved(i)))i=-1;if(x!=null){const D=k=>{const q=spotOf(k);return dst2(q[0]-x,q[1]-z)};for(let k=-1;k<SITES.length;k++)if((k<0||saved(k))&&D(k)<D(i))i=k;if(X.king().k&&D(50)<D(i))i=50}return spotOf(i)};
  // ---- the trader ----
  function trade(st,again){if(!again)SND.speak('t*');const i=st.site,s=SITES[i],n=w()*25+Math.floor(levelAt(s.x,s.z)),k=1+w(),G=[['herb','Three herbs','Heal you when your flask is empty',2*k,()=>X.gain('herb',3)],['treat','Two treats','Your creature loves them and grows stronger',3*k,()=>X.gain('treat',2)],['crystal','Fifteen crystals','For new powers and better weapons',4*k,()=>X.gain('crystal',15)],['arm','A weapon from '+nm(i),`Rare or better, made for level ${lvOf(n)}`,10+R(n*.7),()=>X.getArm(newArm(n+2,[0,58,34,8]))]];
    X.open(`<h2>Trader of ${nm(i)}</h2><p>You have <b>${X.fmt(S().wins)} wins</b>.</p>`+G.map((g,j)=>X.li(g[1],g[2],g[3]+' wins',S().wins<g[3],'b:'+j)).join(''));X.on((a,j)=>{const g=G[j];if(S().wins<g[3])return;S().wins-=g[3];g[4]();X.chime();X.store();trade(st,1)})}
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
    const s=safe(x,z),c=s?s.i:-2;if(c!==cur){if(c>=0&&c!==50&&t>(titleT[c]||0))X.UI.place(nm(c),sort(c));if(cur>=0)titleT[cur]=t+60;cur=c}
    if(s&&!f&&P.flask<X.flaskMax()){P.flask=X.flaskMax();X.UI.toast('Your flask is full again',X.ico('health-potion'),'#8af0a0')}
    // farther from home the monsters are stronger: a word when you enter a new land, and a warning when it is too much
    if(!s&&!f){const L=levelAt(x,z),q=Math.floor(L/5),best=S().zone[w()]||0;if(q>best){S().zone[w()]=q;X.UI.place('Stronger lands',`Monsters here are level\u00a0${lvOf(w()*25+q*5)} and up. They also drop better things.`)}
      const r=FAIR.pow(w()*25+Math.floor(L))/X.power0();if(r>2.2&&t>warnT&&far>60){warnT=t+110;X.UI.toast('These monsters are much stronger than you. Be careful, or train first.',X.ico('crowned-skull'),'#ff8a60',6)}}
    // smoke from the chimneys, sparks from the fires
    for(const n of W().npcs)if(n.clank){n.clank=0;const a=n.anv,d=a&&Math.hypot(a[0]-x,a[a.length-1]-z);if(a&&d<22){fx.burst(V(a[0],a.length>2?a[1]:H(a[0],a[1])+.95,a[a.length-1]),col(0xffb050),9,3.2,.07,.4,9,1.4);X.snd('slam',.16*(1-d/22),2.3)}}
    if((puff-=dt)<0){puff=.16;for(const q of W().smoke){const d=Math.hypot(q[0]-x,q[2]-z);if(d<85&&Math.random()<.34)fx.emit(q[0]+rnd(-.1,.1),q[1],q[2]+rnd(-.1,.1),rnd(.15,.5),rnd(.8,1.3),rnd(-.15,.15),SMK,rnd(.7,1.2),rnd(3.4,5),-.05,2,.12)}for(const q of W().hearths)if(saved(q[3])&&Math.hypot(q[0]-x,q[2]-z)<48)fx.emit(q[0]+rnd(-.5,.5),q[1]+rnd(.8),q[2]+rnd(-.5,.5),rnd(-.4,.4),rnd(1.4,3),rnd(-.4,.4),B.c.fire,rnd(.09,.19),1.5,-.5,1)}}
  const SMK=X.col(0x9a9a9c);
  // what the round map shows: the hunt, the villages, and a question mark for the nearest one you have not found yet
  function marks(){const l=[],h=S().hunt,un=SITES.filter(s=>!saved(s.i)).sort((a,b)=>Math.hypot(a.x-P.p.x,a.z-P.p.z)-Math.hypot(b.x-P.p.x,b.z-P.p.z))[0];for(const s of SITES)if(saved(s.i))l.push({x:s.x,z:s.z,k:'home'});{const k=X.king().k;if(k)l.push({x:k.x,z:k.z,k:'king'})}if(un)l.push({x:un.x,z:un.z,k:'new',edge:1});if(h&&h.w===w()){const T=hE&&!hE.dead?hE.p:h;l.push({x:T.x,z:T.z,k:'hunt',edge:1,n:nameH(h)})}return l}
  // the next thing to do, when the next boss is still too strong or you have just started
  function goal(weak){const h=S().hunt;if(h&&h.w===w())return['Hunt: '+nameH(h),'Follow the golden lights.'];const L=X.power0(),un=SITES.filter(s=>!saved(s.i)&&FAIR.pow(w()*25+Math.floor(levelAt(s.x,s.z)))<L*1.5)[0];if(un&&(weak||un.i===0&&S().prog[w()]>0))return['Save '+nm(un.i),`Monsters have taken this ${un.town?'city':'village'}. Look for the question mark on the map.`];if(weak&&places().length>1)return['Go on a hunt','Take one from the hunt board in a village. It makes you stronger.'];return null}
  const clear=()=>{home.forEach(o=>{X.scene.remove(o.c.g);o.c.dispose&&o.c.dispose()});home=[];sg=null;hE=null;cur=-2;titleT={}};
  return{safe,level:levelAt,tick,died,marks,goal,wake,clear,rest,board,trade,list,go,places,name:nm,saved,save,near,home:()=>home,siege:()=>sg,hunted:()=>hE,offers,lvOf}}
