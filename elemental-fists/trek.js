// Things to find out in the wide world: lookout towers that uncover the map, shrines, guarded treasure, and one wonder in every world.
const WONDERS=['The World Tree','The Fire Mountain','The Crown of Ice','The Fallen Star'],TREKN={look:'Lookout',shrine:'Old shrine',hoard:'Ruins',wonder:'Wonder'};
// where they are. The same places every time, always close enough to a road that you can walk there.
function treksOf(w){const at=LAND.g.at,rn=dice(w*7717+41),L=[],P=[],far=(x,z,d)=>P.every(p=>Math.hypot(p.x-x,p.z-z)>d);
  for(const s of ROADS){const l=Math.sqrt(s.l);for(let t=16;t<l-10;t+=34)for(const q of[-1,1]){const d=24+rn()*46,x=s.a.x+s.ux*t/l-s.uz/l*q*d,z=s.a.z+s.uz*t/l+s.ux/l*q*d,o=at(x,z),h=o.h;if(o.r<262||o.r>EDGE-70||h<LIQ+1.4||o.td<16||o.ad<36||o.vd<30||Math.hypot(x-WONDER.x,z-WONDER.z)<150)continue;
      let m=0,e=0;for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]]){e=Math.max(e,Math.abs(at(x+a*4,z+b*4).h-h)/4);m+=at(x+a*38,z+b*38).h}if(e>.5)continue;L.push({x,z,h,e,up:h-m/4,s,t:t/l})}}
  // can you walk from the road to this spot?
  const walk=c=>{const x0=c.s.a.x+c.s.ux*c.t,z0=c.s.a.z+c.s.uz*c.t,n=Math.ceil(Math.hypot(c.x-x0,c.z-z0)/1.5);let h=at(x0,z0).h;for(let i=1;i<=n;i++){const y=at(lerp(x0,c.x,i/n),lerp(z0,c.z,i/n)).h;if(y-h>1.35||y<LIQ+.2)return false;h=y}return true};
  const pick=(k,n,own,gap,M)=>{let c=0;for(const q of M){if(c>=n)break;if(!far(q.x,q.z,gap)||P.some(p=>p.k===k&&Math.hypot(p.x-q.x,p.z-q.z)<own)||!walk(q))continue;const x0=q.s.a.x+q.s.ux*q.t,z0=q.s.a.z+q.s.uz*q.t;P.push({k,i:c++,x:q.x,z:q.z,h:q.h,a:Math.atan2(x0-q.x,z0-q.z),d:Math.hypot(x0-q.x,z0-q.z)})}};
  pick('look',9,230,80,[...L].sort((a,b)=>b.up-a.up));const F=L.filter(q=>q.e<.3).map(q=>[rn(),q]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);pick('shrine',8,200,74,F);pick('hoard',14,110,70,F);
  const f=WONDER.foot,q=WONDER;P.push({k:'wonder',i:0,x:f.x,z:f.z,h:at(f.x,f.z).h,a:Math.atan2(f.x-q.x,f.z-q.z)});return P}
const TREKR={look:5,shrine:8,hoard:13,wonder:9};
// no trees there, and none in front of it: you can see it from the road
const trekAt=(p,x,z)=>{x-=p.x;z-=p.z;const l=x*x+z*z;if(l<TREKR[p.k]**2)return true;if(!p.d||l>7000)return false;const c=Math.cos(p.a),q=Math.sin(p.a),u=x*c-z*q,v=x*q+z*c;return v>0&&v<p.d&&Math.abs(u)<4+v*.06};
const beamGeo=new THREE.CylinderGeometry(1,1.6,120,20,1,true);
const beamMat=c=>new THREE.ShaderMaterial({uniforms:{t:TIME,c:{value:V3(c)}},vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-q.xyz;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform float t;uniform vec3 c;varying vec2 u;varying vec3 n,v;void main(){float f=pow(abs(dot(normalize(n.xz),normalize(v.xz))),2.6);float s=.65+.35*sin(u.x*43.98+sin(u.y*9.-t*.7)*2.)*sin(u.y*60.-t*3.);float a=f*s*(pow(1.-u.y,3.)*.9+.05*(1.-u.y));gl_FragColor=vec4(c*a,1.);}',transparent:true,side:2,depthWrite:false,blending:THREE.AdditiveBlending});
function buildTreks({root,W,w,S,rm,cg}){const K=placeKit({root,W,w}),{arc,solid,lamp,done,AL}=K,found=S.found||(S.found={});W.beamM=beamMat([0x7dffb0,0xff9a3c,0x8fd8ff,0xd79cff][w]);W.junk.push(W.beamM);
  for(const p of W.trek){const c=Math.cos(p.a),q=Math.sin(p.a),at=(x,z)=>[p.x+x*c+z*q,p.z-x*q+z*c],id=p.id=w+':'+p.k[0]+p.i,open=!!found[id];
    // lamps lead from the road to it
    if(p.d)for(let z=p.d-3.4,k=0;z>(p.k==='hoard'?9:12);z-=11,k++)lamp('k'+p.i+p.k[0],...at(k%2?-1.7:1.7,z),p.a+(k%2?0:Math.PI),1.05);
    if(p.k==='look'){arc('watch',p.x,p.z,p.a,1.55,-.5);solid(p.x,p.z,3.4);p.top=H(p.x,p.z)+[21,20,22,21][w];for(const s of[-1,1])lamp('k'+p.i,...at(s*3.2,5.4),p.a+(s>0?0:Math.PI),1.15);if(open)lit(W,p,root)}
    else if(p.k==='shrine'){arc('pavil',p.x,p.z,p.a,1.25,-.12);const n=w===1?4:8,r=w===1?5.2:4.1;for(let k=0;k<n;k++){const a=(k+.5)/n*TAU+p.a;solid(p.x+Math.sin(a)*r,p.z+Math.cos(a)*r,w===1?1:.4)}for(const s of[-1,1])lamp('k'+p.i,...at(s*3.4,7.4),p.a+(s>0?0:Math.PI),1.1);
      if(!open){const m=p.gem=solo(NAT.crystal0,cg,T4(0,0,0,0,.62));const g=grp(root,p.x,H(p.x,p.z)+1.5,p.z);g.add(m);p.g=g;glowAt(p.x,p.h+2,p.z,14,col(W.T.crystal[0]),1.1)}}
    else if(p.k==='hoard'){/* a great ruin behind the chest, two smaller ones beside it */for(const [u,v,s,k] of[[0,-9.5,17,p.i],[-7.6,-1.5,8.5,p.i+1],[7.8,.6,7.5,p.i+2]]){const [x,z]=at(u,v),j=k%3,o=solo(NAT['ruin'+j],rm[j],T4(x,H(x,z)-.09*s,z,p.a+(u?-u*.16:0)+(k%4)*.2,s));o.castShadow=o.receiveShadow=true;root.add(o);(W.near=W.near||[]).push({o,x,z,d:PHONE?90:260});solid(x,z,.3*s)}lamp('k'+p.i,...at(2.4,-1.6),p.a,1.05)}
    else{arc('gate',p.x,p.z,p.a,1.7,-.1);for(const s of[-1,1]){solid(...at(s*6.4,0),1.8);lamp('kw',...at(s*8.4,4.6),p.a+(s>0?0:Math.PI),1.4)}}}
  // great gates where the roads go through the mountains
  for(const s of ROADS)if(s.pass){const l=Math.sqrt(s.l);let t=.5,b=1e9;for(let k=0;k<=40;k++){const r=Math.abs(Math.hypot(s.a.x+s.ux*k/40,s.a.z+s.uz*k/40)-224);if(r<b){b=r;t=k/40}}const x=s.a.x+s.ux*t,z=s.a.z+s.uz*t,a=Math.atan2(-s.ux,-s.uz),c=Math.cos(a),q=Math.sin(a);arc('gate',x,z,a,2.1,-.35);for(const u of[-1,1]){solid(x+c*u*7.9,z-q*u*7.9,2.3);const X=x+c*u*10+q*7,Z=z-q*u*10+c*7;lamp('kp',X,Z,a+(u>0?0:Math.PI),1.6)}}
  done()}
// a lookout that burns sends a light into the sky that you can see from far away
function lit(W,p,root){const m=p.beam=new THREE.Mesh(beamGeo,W.beamM);m.userData.keep=true;m.position.set(p.x,p.top+58,p.z);m.scale.set(1.3,1,1.3);(root||W.root).add(m)}

// ---- what happens there ----
const FOGN=22,FOGC=100;// the map is uncovered in squares of 100 m
function makeTreks(X){const {P,foes,fx,B,V,HW}=X,S=()=>X.S(),W=()=>X.W(),w=()=>S().world,has=p=>!!S().found[p.id],G=new Map();let t1=0,news=1;
  const fog=()=>(S().fog[w()]||(S().fog[w()]=Array(FOGN).fill(0))),bit=(x,z)=>[Math.floor(x/FOGC)+FOGN/2,Math.floor(z/FOGC)+FOGN/2],known=(x,z)=>{const [i,j]=bit(x,z);return Math.hypot(x,z)<230||!!(fog()[j]>>i&1)};
  // uncover the map around a spot
  function see(x,z,r){const f=fog(),n=Math.ceil(r/FOGC);const [i0,j0]=bit(x,z);for(let j=j0-n;j<=j0+n;j++)for(let i=i0-n;i<=i0+n;i++){if(i<0||j<0||i>=FOGN||j>=FOGN||Math.hypot((i+.5-FOGN/2)*FOGC-x,(j+.5-FOGN/2)*FOGC-z)>r)continue;if(!(f[j]>>i&1)){f[j]|=1<<i;news++}}}
  const lvl=p=>w()*25+Math.min(24,Math.floor(levelAt(p.x,p.z)));
  function find(p){if(has(p))return;S().found[p.id]=1;/* you learn from what you can already beat, not from running far */const n=lvl(p),m=Math.min(n,w()*25+X.next()+2),c=V(p.x,p.k==='look'?p.top:H(p.x,p.z)+2.2,p.z),wn=Math.round((p.k==='wonder'?40:4)+m*(p.k==='wonder'?1.2:.25));S().wins+=wn;X.sting(p.k==='look'?'get':'win');X.addXp(RULES.mobXp(m)*(p.k==='wonder'?20:4));
    if(p.k==='look'){see(p.x,p.z,330);lit(W(),p);B.flash(c,0xffd890,14,1);X.snd('fire',.6,.8);fx.burst(c,X.col(0xffd890),50,8,.3,1.3,2,4);X.UI.place('Lookout','The map around here is uncovered. Its light shows the way. +'+wn+' wins','gold')}
    else if(p.k==='shrine'){S().shr=(S().shr||0)+1;const g=p.g;p.g=null;if(g)X.show(g,1.6,(o,t)=>{o.position.y+=.012+t*.05;o.rotation.y+=.05+t*.3;o.scale.setScalar(Math.max(.01,1-t*t))});X.heal();B.flash(c,0xbff4ff,12,1);B.shock(c.clone(),7,.8,0xbff4ff,.9);fx.burst(c,X.col(W().T.crystal[0]),70,7,.26,1.5,-1,3);X.loot(c,[['star',2]],1);X.UI.place('Old shrine','Your health grows by 1% forever. +'+wn+' wins','gold')}
    else if(p.k==='wonder'){see(p.x,p.z,420);X.quake(.3);B.shock(V(p.x,H(p.x,p.z)+.4,p.z),26,1.6,0xffe2a0,1);X.loot(c,[['star',6],['treat',4],['herb',3]],3);X.dropArm(V(p.x+2,0,p.z+2),newArm(n+5,[0,0,40,60]),1);X.UI.place(WONDERS[w()],'You found the wonder of this world! +'+wn+' wins','gold');SND.speak('won',2,1.4)}
    X.store()}
  // guards stand at shrines and treasures until you beat them
  function guard(p,d){let g=G.get(p.id);if(d>125){if(g){foes.forEach(e=>{if(e.trek===p.id)e.gone=true});G.delete(p.id)}return}
    if(d>66||X.fight())return;if(!g)G.set(p.id,g={n:0,want:p.k==='shrine'?1:p.i%3===0?1:3,t:0});if(g.n<g.want&&X.time()>g.t&&foes.length<14){const el=g.want===1,a=p.a+[0,1.9,-1.9][g.n],r=p.k==='shrine'?8.5:4.5,q=V(p.x+Math.sin(a)*r,0,p.z+Math.cos(a)*r);W().push(q,1.3);const e=X.mob(q.x,q.z,lvl(p),el);g.t=X.time()+(e?.3:.7);if(e){g.n++;e.trek=p.id;e.post={x:p.x,z:p.z,r:11}}}}
  function tick(dt){const T=W().trek;if(!T)return;const x=P.p.x,z=P.p.z,f=X.fight();if((t1-=dt)<0){t1=.5;if(!f)see(x,z,120)}
    for(const p of T){const d=dst2(p.x-x,p.z-z);if(p.g){p.g.visible=d<260;p.g.rotation.y+=dt*.7;p.g.position.y=p.h+1.5+Math.sin(X.time()*1.3)*.14}if(d>170||f)continue;const open=has(p)||p.k==='hoard'&&S().opened[p.id];if(open)continue;if(p.k==='shrine'||p.k==='hoard')guard(p,d);if(p.k==='hoard'||P.down)continue;
      if(d<(p.k==='look'?6.4:p.k==='wonder'?7:3.1)+(P.mounted?1.5:0)&&P.p.y-HW(x,z)<5){if(p.k==='shrine'&&foes.some(e=>e.trek===p.id&&!e.dead)){X.tip('shr','First beat the guard of this shrine. Then its crystal is yours.');continue}find(p)}
      else if(d<34&&p.k==='shrine'&&Math.random()<dt*9)fx.emit(p.x+rnd(-2,2),p.h+rnd(.3,3),p.z+rnd(-2,2),rnd(-.2,.2),rnd(.4,1),rnd(-.2,.2),X.col(W().T.crystal[0]),rnd(.1,.22),1.6,-.1,0)}}
  // what the round map shows: everything near that you have not found yet
  const marks=()=>(W().trek||[]).filter(p=>!has(p)&&p.k!=='hoard'&&dst2(p.x-P.p.x,p.z-P.p.z)<150).map(p=>({x:p.x,z:p.z,k:p.k,edge:1}));
  return{w,tick,marks,see,known,find,has,news:()=>news,clear(){G.clear()},hoards:()=>(W().trek||[]).filter(p=>p.k==='hoard'),left:()=>{const l={look:[0,0],shrine:[0,0],hoard:[0,0]};for(const p of W().trek||[])if(l[p.k]){l[p.k][1]++;if(has(p)||S().opened[p.id])l[p.k][0]++}return l}}}
