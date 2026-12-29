// The round map: a painted view of the real ground, with pictures for everything that matters. Up is always where you look.
const TREKI={look:'campfire',shrine:'crystal-shine',wonder:'star-prominences'};
function makeMap({cv,label,P,W:getW,foes,nodes,next,yaw,tame,time,el,marks,trek,town}){
  const N=336,C=N/2,R=C-13,SEE=62,k=R/SEE,path={},I=n=>path[n]||(path[n]=new Path2D(ICON[n]));cv.width=cv.height=N;let x=cv.getContext('2d'),img=null,pat=null,forW=null;const PX=GN*2,TP=TC*2;
  const css=h=>'#'+h.toString(16).padStart(6,'0');
  // every tile of land is painted once: hills with light from one side, water, the path, trees and stones. The picture repeats, just like the land around you
  const rgb=h=>[h>>16&255,h>>8&255,h&255],mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];let done=new Map(),g=null,tile=null;
  function paint(W,t){const T=W.T,D=tile||(tile=g.createImageData(TP,TP)),d=D.data,lo=rgb(T.ground),hi=rgb(T.ground2),pa=mix(rgb(T.path),[255,236,196],.45),wa=rgb(T.water[0]),wd=mix(wa,rgb(T.water[1]),.6),rk=rgb(T.rock),s=TS/TP,X0=t.ti*TS,Z0=t.tj*TS,n=TC+1;
    for(let j=0;j<TP;j++)for(let i=0;i<TP;i++){const a=(i+.5)/2,b=(j+.5)/2,I=a|0,J=b|0,u=a-I,v=b-J,o=(j*TP+i)*4,at=(f,q)=>{const p=(J*n+I)*q;return lerp(lerp(f(p),f(p+q),u),lerp(f(p+n*q),f(p+n*q+q),u),v)},h=at(k=>t.h[k],1);let q;if(h<LIQ)q=mix(wa,wd,clamp((LIQ-h)/3,0,1));else{const p=J*n+I,sl=clamp((t.h[p]-t.h[p+n+1])*.36,-1,1);q=mix(lo,hi,clamp(h*.05,0,1));q=mix(q,rk,at(k=>t.k[k+1],4)/255*.7);q=mix(q,pa,smooth(70,170,at(k=>t.k[k],4))*.85);const m=.62+sl*.42;q=[q[0]*m,q[1]*m,q[2]*m]}d[o]=q[0];d[o+1]=q[1];d[o+2]=q[2];d[o+3]=255}
    const ox=mod(t.ti,WN)*TP,oy=mod(t.tj,WN)*TP;g.putImageData(D,ox,oy);g.save();g.beginPath();g.rect(ox,oy,TP,TP);g.clip();const leaf=css(T.leaf[0]),rock=css(T.rock);for(const q of W.solid.near(X0+TS/2,Z0+TS/2,TS*.72)){if(q.r>9)continue;const x=ox+(q.x-X0)/s,y=oy+(q.z-Z0)/s,r=Math.max(1.6,q.r/s*(q.t?1.3:.95));g.globalAlpha=.8;g.fillStyle='#0006';g.beginPath();g.arc(x+.8,y+1.2,r,0,TAU);g.fill();g.fillStyle=q.t?leaf:rock;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()}g.restore()}
  function land(W){if(forW!==W){forW=W;done.clear();if(!img){img=document.createElement('canvas');img.width=img.height=PX;g=img.getContext('2d')}g.fillStyle='#0c1216';g.fillRect(0,0,PX,PX)}
    let n=0;for(const t of LAND.T)if(t&&t.key!==undefined&&done.get(t.sl)!==t.key&&Math.abs((t.ti+.5)*TS-P.p.x)<150&&Math.abs((t.tj+.5)*TS-P.p.z)<150){paint(W,t);done.set(t.sl,t.key);pat=null;if(++n>5)break}if(!pat)pat=x.createPattern(img,'repeat')}
  // a round coin with a picture on it
  function coin(X,Y,r,ring,ic,col,back='#10161cf2'){x.fillStyle='#0009';x.beginPath();x.arc(X,Y+2,r+2,0,TAU);x.fill();x.fillStyle=back;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill();x.lineWidth=3;x.strokeStyle=ring;x.stroke();const s=r*1.42/512;x.save();x.translate(X-256*s,Y-256*s);x.scale(s,s);x.fillStyle=col;x.fill(I(ic));x.restore()}
  const tip=(X,Y,a,s,c)=>{x.save();x.translate(X,Y);x.rotate(a);x.fillStyle=c;x.strokeStyle='#000b';x.lineWidth=3;x.lineJoin='round';x.beginPath();x.moveTo(0,-s);x.lineTo(s*.78,s*.8);x.lineTo(0,s*.36);x.lineTo(-s*.78,s*.8);x.closePath();x.stroke();x.fill();x.restore()};
  let said='';
  function draw(){const W=getW();if(!W)return;land(W);
    const y=yaw(),fx=Math.sin(y),fz=Math.cos(y),px=P.p.x,pz=P.p.z,now=time(),beat=.5+.5*Math.sin(now*6),to=(X,Z)=>{const a=X-px,b=Z-pz;return[(fx*b-fz*a)*k,-(fx*a+fz*b)*k]},dist=(X,Z)=>Math.hypot(X-px,Z-pz);
    x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,N,N);x.save();x.beginPath();x.arc(C,C,R,0,TAU);x.clip();x.fillStyle='#0c1216';x.fillRect(0,0,N,N);x.setTransform(-fz*k,-fx*k,fx*k,-fz*k,C,C);x.imageSmoothingQuality='high';{const q=TS/TP;x.translate(-px,-pz);x.scale(q,q);x.fillStyle=pat;x.fillRect((px-SEE*1.5)/q,(pz-SEE*1.5)/q,SEE*3/q,SEE*3/q)}x.setTransform(1,0,0,1,0,0);
    // what you see in front of you
    let g=x.createRadialGradient(C,C,8,C,C,R);g.addColorStop(0,'#ffffff3a');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.beginPath();x.moveTo(C,C);x.arc(C,C,R,-Math.PI/2-.72,-Math.PI/2+.72);x.closePath();x.fill();
    g=x.createRadialGradient(C,C,R*.72,C,C,R);g.addColorStop(0,'#05080a00');g.addColorStop(1,'#05080ab0');x.fillStyle=g;x.fillRect(0,0,N,N);
    // the places of the bosses you have beaten: a quiet ring
    const nx=next();ARENAS.forEach((a,i)=>{if(i>=nx||dist(a.x,a.z)>SEE+8)return;const[X,Y]=to(a.x,a.z);x.strokeStyle='#f3ecdd70';x.lineWidth=3;x.beginPath();x.arc(C+X,C+Y,17,0,TAU);x.stroke()});
    x.restore();
    // a thing on the map, or at its edge with an arrow when it is further away
    const place=(X,Z,edge,f)=>{const[a,b]=to(X,Z),l=Math.hypot(a,b),m=R-15;if(l<=m){f(C+a,C+b,null);return}if(!edge)return;const u=a/l,v=b/l;f(C+u*m,C+v*m,Math.atan2(u,-v))};
    let text='',tone='',hun='';const far=dist(0,0);
    for(const n of nodes()){const d=dist(n.x,n.z);if(d>SEE)continue;place(n.x,n.z,false,(X,Y)=>{if(n.kind==='chest')chest(X,Y);else if(n.kind==='herb')coin(X,Y,10,'#8fe07a','herbs-bundle','#a8f090');else coin(X,Y,10,ELEMENTS[n.el].css,'crystal-shine',ELEMENTS[n.el].css)})}
    if(far>20)place(0,0,true,(X,Y,a)=>{if(a!=null)arrow(X,Y,a,'#f3ecdd');camp(X,Y)});
    // enemies: an arrow that shows where they look. Grey has not seen you, red is after you.
    let after=0,near=1e9;for(const e of foes){if(e.dead||e.kind==='boss'&&!e.on)continue;const d=dist(e.p.x,e.p.z);if(d>SEE&&!e.on)continue;const hunt=!!e.on;if(hunt){after++;near=Math.min(near,d)}place(e.p.x,e.p.z,hunt,(X,Y)=>{const a=Math.atan2(Math.sin(e.face)*fz-Math.cos(e.face)*fx,Math.sin(e.face)*fx+Math.cos(e.face)*fz),s=e.kind==='boss'?17:e.elite?14:10;if(hunt){x.fillStyle=`rgba(255,60,40,${.16+.24*beat})`;x.beginPath();x.arc(X,Y,s*1.75,0,TAU);x.fill()}tip(X,Y,-a,s,hunt?'#ff4a36':e.elite?'#ffb04a':'#e9e2d2')})}
    for(const r of getW().race||[])if(dist(r.x,r.z)<SEE)place(r.x,r.z,false,(X,Y)=>coin(X,Y,12,'#ffd070','sprint','#ffe6a8'));
    // villages, the hunt, and the nearest place you have not found yet
    for(const m of marks()){const d=dist(m.x,m.z);place(m.x,m.z,m.edge,(X,Y,a)=>{if(m.k==='home')coin(X,Y,14,'#ffcf7a','village','#ffe2a8');else if(m.k==='king')coin(X,Y,16,'#ffe28a','castle','#fff0c0');else if(m.k==='hunt'){if(a!=null)arrow(X,Y,a,'#ffcf3a');x.fillStyle=`rgba(255,200,60,${.12+.2*beat})`;x.beginPath();x.arc(X,Y,25,0,TAU);x.fill();coin(X,Y,16,'#ffcf3a','bullseye','#fff0b0','#3a2a08f2')}else if(TREKI[m.k]){if(a!=null)arrow(X,Y,a,'#c8f0d8');coin(X,Y,12,'#c8f0d8',TREKI[m.k],'#e4fff0')}else{if(a!=null)arrow(X,Y,a,'#9fd8ff');coin(X,Y,14,'#9fd8ff','village','#9fd8ff00');x.fillStyle='#e4f4ff';x.font='700 25px "Alegreya Sans",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('?',X,Y+1)}});if(m.k==='hunt')hun=`${m.n}, ${Math.round(d)} m`}
    const t=tame();if(t&&!P.mounted)place(t.p?t.p.x:t.c.g.position.x,t.p?t.p.z:t.c.g.position.z,false,(X,Y)=>coin(X,Y,10,el(),'paw-print',el()));
    // the next boss
    if(nx<25){const a=ARENAS[nx],b=getW().D.bosses[nx],d=dist(a.x,a.z),bossOn=foes.some(e=>e.kind==='boss'&&e.on&&!e.dead);if(!bossOn){place(a.x,a.z,true,(X,Y,r)=>{if(r!=null)arrow(X,Y,r,'#ff5a40');x.fillStyle=`rgba(255,80,50,${.10+.18*beat})`;x.beginPath();x.arc(X,Y,27,0,TAU);x.fill();coin(X,Y,17,'#ff5a40','crowned-skull','#ffd9b0','#3a0f0cf2')});text=`${b.name}, ${Math.round(d)} m`}}
    if(hun)text=hun;const box=nodes().filter(n=>n.kind==='chest').map(n=>dist(n.x,n.z)).sort((a,b)=>a-b)[0];if(box<45){text=`Treasure, ${Math.round(box)} m`;tone='gold'}
    if(after){text=after===1?`Enemy, ${Math.round(near)} m`:`${after} enemies, ${Math.round(near)} m`;tone='red'}
    tip(C,C+2,0,15,'#ffffff');
    // the rim
    x.lineWidth=9;x.strokeStyle='#0a0e12';x.beginPath();x.arc(C,C,R+4,0,TAU);x.stroke();g=x.createLinearGradient(0,0,N,N);g.addColorStop(0,'#ffe9b8');g.addColorStop(.5,'#b98d49');g.addColorStop(1,'#f0d59d');x.strokeStyle=g;x.lineWidth=4;x.beginPath();x.arc(C,C,R+3,0,TAU);x.stroke();
    if(after&&beat>.5){x.strokeStyle='#ff4a36c0';x.lineWidth=4;x.beginPath();x.arc(C,C,R-3,0,TAU);x.stroke()}
    const s=text+tone;if(s!==said){said=s;label.textContent=text;label.className=tone}}
  const arrow=(X,Y,a,c)=>{x.save();x.translate(X,Y);x.rotate(a);x.fillStyle=c;x.beginPath();x.moveTo(0,-27);x.lineTo(9,-15);x.lineTo(-9,-15);x.closePath();x.fill();x.restore()};
  const chest=(X,Y)=>{x.fillStyle=`rgba(255,214,106,${.18})`;x.beginPath();x.arc(X,Y,20,0,TAU);x.fill();x.fillStyle='#1c1008';x.fillRect(X-13,Y-10,26,20);x.fillStyle='#c98a35';x.fillRect(X-11,Y-8,22,7);x.fillStyle='#a86a22';x.fillRect(X-11,Y+1,22,7);x.fillStyle='#ffe9a0';x.fillRect(X-2.5,Y-3,5,7)};
  const camp=(X,Y)=>{x.fillStyle='#10161cf2';x.beginPath();x.arc(X,Y,15,0,TAU);x.fill();x.lineWidth=3;x.strokeStyle='#f3ecdd';x.stroke();x.fillStyle='#ffcf7a';x.beginPath();x.moveTo(X,Y-9);x.lineTo(X+10,Y+7);x.lineTo(X+3,Y+7);x.lineTo(X,Y);x.lineTo(X-3,Y+7);x.lineTo(X-10,Y+7);x.closePath();x.fill()};
  // ---- the big map of the whole world. What you have not seen yet lies under clouds ----
  let big=null,bigW=null,mist=null,mistN=-1;const BN=1160,SPAN=2300,U=v=>(v+SPAN/2)/SPAN*BN;
  function base(W){if(bigW===W)return;bigW=W;mistN=-1;const T=W.T,c=big||(big=document.createElement('canvas'));c.width=c.height=BN;const g=c.getContext('2d'),D=g.createImageData(BN,BN),d=D.data,lo=rgb(T.ground),hi=rgb(T.ground2),tr=mix(lo,rgb(T.leaf[0]),.55),wa=rgb(T.water[0]),wd=mix(wa,rgb(T.water[1]),.6),rk=mix(rgb(T.rock),[255,255,255],.12),M=FARN+3,O=FARN/2*FARC,F=LAND.FH,L=LAND.FL;
    for(let j=0;j<BN;j++)for(let i=0;i<BN;i++){const X=(i+.5)/BN*SPAN-SPAN/2,Z=(j+.5)/BN*SPAN-SPAN/2,u=(X+O)/FARC,v=(Z+O)/FARC,a=u|0,b=v|0,fu=u-a,fv=v-b,k=(b+1)*M+a+1,o=(j*BN+i)*4,h=lerp(lerp(F[k],F[k+1],fu),lerp(F[k+M],F[k+M+1],fu),fv);let q;
      if(h<LIQ)q=mix(wa,wd,clamp((LIQ-h)/4,0,1));else{const sx=lerp(F[k+1]-F[k-1],F[k+2]-F[k],fu),sz=lerp(F[k+M]-F[k-M],F[k+2*M]-F[k],fv),sl=Math.sqrt(sx*sx+sz*sz)/(2*FARC),l=L[(b*(FARN+1)+a)*3+2]/255,n=(Math.sin(X*.31+Math.sin(Z*.23)*2)*Math.sin(Z*.29+Math.sin(X*.19)*2))*.5+.5;q=mix(mix(lo,hi,clamp(h*.02,0,1)),tr,smooth(.25,.6,l)*(.55+.45*n));q=mix(q,rk,smooth(.42,.95,sl));q=mix(q,[236,240,246],smooth(110,190,h)*(getW().lava?.15:.85));const s=clamp(.78-(sx+sz)*.022,.34,1.28);q=[q[0]*s,q[1]*s,q[2]*s]}d[o]=q[0];d[o+1]=q[1];d[o+2]=q[2];d[o+3]=255}g.putImageData(D,0,0);
    g.lineCap='round';for(const [w,s] of[[7,'#0007'],[3.6,css(T.path)]]){g.lineWidth=w;g.strokeStyle=s;g.beginPath();for(const s of ROADS){g.moveTo(U(s.a.x),U(s.a.z));g.lineTo(U(s.b.x),U(s.b.z))}g.stroke()}}
  function clouds(){const N=FOGN+4,c=mist||(mist=document.createElement('canvas'));if(mistN===trek().news())return;mistN=trek().news();c.width=c.height=N;const g=c.getContext('2d'),D=g.createImageData(N,N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const e=(j*N+i)*4;D.data[e]=20;D.data[e+1]=26;D.data[e+2]=33;D.data[e+3]=trek().known((i-N/2+.5)*FOGC,(j-N/2+.5)*FOGC)?0:255}g.putImageData(D,0,0)}
  function whole(cv,hi){const W=getW();base(W);clouds();const s=cv.width=cv.height=Math.min(1500,Math.max(700,Math.round(cv.clientWidth*(devicePixelRatio||1)))),k0=s/BN,old=x;x=cv.getContext('2d');x.scale(k0,k0);x.imageSmoothingQuality='high';x.drawImage(big,0,0);
    const N=FOGN+4,m=N*FOGC/SPAN*BN,o=(BN-m)/2;x.imageSmoothingEnabled=true;x.globalAlpha=.97;x.drawImage(mist,o,o,m,m);x.globalAlpha=1;
    const kn=q=>trek().known(q.x,q.z),name=(q,t,c='#fff',f=25)=>{x.font=`700 ${f}px "Grenze Gotisch",Grenze,serif`;x.textAlign='center';x.textBaseline='top';x.lineWidth=6;x.lineJoin='round';x.strokeStyle='#0a0e13e0';x.strokeText(t,U(q.x),U(q.z)+19);x.fillStyle=c;x.fillText(t,U(q.x),U(q.z)+19)},ask=(q,c)=>{coin(U(q.x),U(q.z),12,c,'village','#0000');x.fillStyle=c;x.font='700 19px "Alegreya Sans",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('?',U(q.x),U(q.z)+1)},nx=next();
    ARENAS.forEach((a,i)=>{if(i<nx){x.strokeStyle='#f3ecddb0';x.lineWidth=2.5;x.beginPath();x.arc(U(a.x),U(a.z),7,0,TAU);x.stroke()}});
    for(const p of W.trek||[]){const has=trek().has(p)||p.k==='hoard'&&!nodes().some(n=>n.id===p.id);if(!has&&!kn(p))continue;const X=U(p.x),Y=U(p.z);if(p.k==='hoard'){if(!has){x.save();x.translate(X,Y);x.scale(.8,.8);chest(0,0);x.restore()}}else if(p.k==='wonder'){coin(U(WONDER.x),U(WONDER.z),19,'#ffd98a','star-prominences','#ffe9b8');name(WONDER,has?WONDERS[trek().w()]:'?','#ffe9b8')}else coin(X,Y,11,has?'#ffcf7a':'#8fb6cc',p.k==='look'?'campfire':'crystal-shine',has?'#ffd98a':'#8fb6cc')}
    for(const q of SITES){const sv=town().saved(q.i);if(!sv&&!kn(q))continue;if(sv){coin(U(q.x),U(q.z),q.town?19:14,'#ffcf7a',q.town?'crown':'village','#ffe2a8');if(q.town||Math.hypot(q.x,q.z)>230||hi===q.i)name(q,town().name(q.i),'#fff',q.town?29:23)}else ask(q,'#9fd8ff')}
    for(const r of W.race||[])if(kn(r))coin(U(r.x),U(r.z),13,'#ffd070','sprint','#ffe6a8');
    camp(U(0),U(0));name({x:0,z:0},'Home');
    if(nx<25){const a=ARENAS[nx];coin(U(a.x),U(a.z),17,'#ff5a40','crowned-skull','#ffd9b0','#3a0f0cf2')}
    if(REALM){coin(U(REALM.x),U(REALM.z),19,'#ffe28a','castle','#fff0c0');name(REALM,town().name(50),'#ffe9b8',27)}
    for(const m of marks())if(m.k==='hunt')coin(U(m.x),U(m.z),16,'#ffcf3a','bullseye','#fff0b0','#3a2a08f2');
    if(hi!=null){const q=hi<0?{x:0,z:0}:hi===50?REALM:SITES[hi];x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.arc(U(q.x),U(q.z),27,0,TAU);x.stroke()}
    tip(U(P.p.x),U(P.p.z),Math.PI-yaw(),19,'#ffffff');x=old}
  return{draw,whole}}
