// The round map: a painted view of the real ground, with pictures for everything that matters. Up is always where you look.
function makeMap({cv,label,P,W:getW,foes,nodes,next,yaw,tame,time,el,marks}){
  const N=336,C=N/2,R=C-13,SEE=62,k=R/SEE,x=cv.getContext('2d'),path={},I=n=>path[n]||(path[n]=new Path2D(ICON[n]));cv.width=cv.height=N;let img=null,forW=null;const SZ=400,HALF=200;
  const css=h=>'#'+h.toString(16).padStart(6,'0');
  // painted once for each world: hills with light from one side, water, the path, trees and stones
  function paint(W){
    forW=W;const T=W.T,c=document.createElement('canvas');c.width=c.height=SZ;const g=c.getContext('2d'),D=g.createImageData(SZ,SZ),d=D.data,rgb=h=>[h>>16&255,h>>8&255,h&255],mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)],lo=rgb(T.ground),hi=rgb(T.ground2),pa=mix(rgb(T.path),[255,236,196],.45),wa=rgb(T.water[0]),wd=mix(wa,rgb(T.water[1]),.6),s=HALF*2/SZ;
    for(let j=0;j<SZ;j++)for(let i=0;i<SZ;i++){const X=(i+.5)*s-HALF,Z=(j+.5)*s-HALF,o=(j*SZ+i)*4,h=H(X,Z);let q;if(h<LIQ)q=mix(wa,wd,clamp((LIQ-h)/3,0,1));else{const sl=clamp((h-HW(X+1.6,Z+1.6))*.42,-1,1);q=mix(lo,hi,clamp(h*.09,0,1));const t=W.trail?W.trail(X,Z)[0]:9;q=mix(q,pa,(1-smooth(1.6,3.4,t))*.85);const m=.62+sl*.42;q=[q[0]*m,q[1]*m,q[2]*m]}
      d[o]=q[0];d[o+1]=q[1];d[o+2]=q[2];d[o+3]=255*smooth(200,184,Math.hypot(X,Z))}
    g.putImageData(D,0,0);const leaf=css(T.leaf[0]),rock=css(T.rock);for(const q of W.solid){if(q.r>9)continue;const tree=q.r<1.3;g.globalAlpha=.8;g.fillStyle='#0006';g.beginPath();g.arc((q.x+HALF)/s+.5,(q.z+HALF)/s+.8,Math.max(1.1,q.r/s*(tree?2.1:1)),0,TAU);g.fill();g.fillStyle=tree?leaf:rock;g.beginPath();g.arc((q.x+HALF)/s,(q.z+HALF)/s,Math.max(1,q.r/s*(tree?1.8:.95)),0,TAU);g.fill()}
    img=c}
  // a round coin with a picture on it
  function coin(X,Y,r,ring,ic,col,back='#10161cf2'){x.fillStyle='#0009';x.beginPath();x.arc(X,Y+2,r+2,0,TAU);x.fill();x.fillStyle=back;x.beginPath();x.arc(X,Y,r,0,TAU);x.fill();x.lineWidth=3;x.strokeStyle=ring;x.stroke();const s=r*1.42/512;x.save();x.translate(X-256*s,Y-256*s);x.scale(s,s);x.fillStyle=col;x.fill(I(ic));x.restore()}
  const tip=(X,Y,a,s,c)=>{x.save();x.translate(X,Y);x.rotate(a);x.fillStyle=c;x.strokeStyle='#000b';x.lineWidth=3;x.lineJoin='round';x.beginPath();x.moveTo(0,-s);x.lineTo(s*.78,s*.8);x.lineTo(0,s*.36);x.lineTo(-s*.78,s*.8);x.closePath();x.stroke();x.fill();x.restore()};
  let said='';
  function draw(){const W=getW();if(!W)return;if(forW!==W)paint(W);
    const y=yaw(),fx=Math.sin(y),fz=Math.cos(y),px=P.p.x,pz=P.p.z,now=time(),beat=.5+.5*Math.sin(now*6),to=(X,Z)=>{const a=X-px,b=Z-pz;return[(fx*b-fz*a)*k,-(fx*a+fz*b)*k]},dist=(X,Z)=>Math.hypot(X-px,Z-pz);
    x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,N,N);x.save();x.beginPath();x.arc(C,C,R,0,TAU);x.clip();x.fillStyle='#0c1216';x.fillRect(0,0,N,N);x.setTransform(-fz*k,-fx*k,fx*k,-fz*k,C,C);x.imageSmoothingQuality='high';x.drawImage(img,-HALF-px,-HALF-pz,HALF*2,HALF*2);x.setTransform(1,0,0,1,0,0);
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
    // villages, the hunt, and the nearest place you have not found yet
    for(const m of marks()){const d=dist(m.x,m.z);place(m.x,m.z,m.edge,(X,Y,a)=>{if(m.k==='home')coin(X,Y,14,'#ffcf7a','village','#ffe2a8');else if(m.k==='hunt'){if(a!=null)arrow(X,Y,a,'#ffcf3a');x.fillStyle=`rgba(255,200,60,${.12+.2*beat})`;x.beginPath();x.arc(X,Y,25,0,TAU);x.fill();coin(X,Y,16,'#ffcf3a','bullseye','#fff0b0','#3a2a08f2')}else{if(a!=null)arrow(X,Y,a,'#9fd8ff');coin(X,Y,14,'#9fd8ff','village','#9fd8ff00');x.fillStyle='#e4f4ff';x.font='700 25px "Alegreya Sans",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('?',X,Y+1)}});if(m.k==='hunt')hun=`${m.n}, ${Math.round(d)} m`}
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
  return{draw}}
