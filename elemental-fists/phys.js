// Real physics for everything loose in the world: crates, barrels, fire kegs, pots, boulders, stone pillars and flying rubble.
// Every body has weight, spin and friction. It falls, rolls, topples, slides, floats, stacks, and breaks when it is hit hard.
// half sizes, weight, bounce, grip and toughness
const PHK={
  crate:{h:[.47,.47,.47],m:16,e:.16,mu:.55,hp:2.7,wood:1,c:[0xb98a52,0xe8c08a]},
  barrel:{h:[.41,.56,.41],m:20,e:.24,mu:.42,hp:2.7,round:1,wood:1,c:[0xa87a48,0xd8ac74]},
  keg:{h:[.41,.54,.41],m:18,e:.22,mu:.42,hp:.9,round:1,wood:1,boom:1,c:[0x9a4028,0xd0744a]},
  pot:{h:[.32,.42,.32],m:7,e:.1,mu:.5,hp:.2,frail:4.6,round:1,c:[0x8a4a2c,0xd08a58]},
  rock:{h:[.66,.52,.58],m:90,e:.18,mu:.62,hp:6,ball:1,stone:1},
  pillar:{h:[.56,1.95,.56],m:260,e:.04,mu:.75,hp:5,stone:1}};
const PH_G=22,RUB={f:null};
// the points of a body that can touch something
const phPts=K=>{const [a,b,c]=K.h,o=[];if(K.round)for(const y of [-1,0,1])for(let i=0;i<8;i++){const t=i/8*Math.PI*2,r=y?.86:1;o.push(new THREE.Vector3(Math.cos(t)*a*r,y*b,Math.sin(t)*c*r))}
  else if(K.ball){const g=new THREE.IcosahedronGeometry(1,0).attributes.position,s=new Set();for(let i=0;i<g.count;i++){const k=[g.getX(i),g.getY(i),g.getZ(i)].map(v=>v.toFixed(3)).join();if(s.has(k))continue;s.add(k);o.push(new THREE.Vector3(g.getX(i)*a,g.getY(i)*b,g.getZ(i)*c))}}
  else for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])o.push(new THREE.Vector3(x*a,y*b,z*c));return o};

function makePhysics({scene,fx,B,H,snd,quake,hitFoe,boom,drop,fall}){
  const v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),MAXN=PHONE?26:44,FAR=PHONE?52:75,CN=LOWMEM?60:PHONE?110:TOP?420:200,all=[];let near=[],nearT=0,W=null,acc=0,dirty=true,ice=false,lava=false,clock=0,group=null,sets={},chunkI=0,px=0,pz=0;
  for(const k in PHK)PHK[k].pts=phPts(PHK[k]);
  // ---- looks ----
  const M4=new THREE.Matrix4(),box=(w,h,d,x=0,y=0,z=0)=>[new THREE.BoxGeometry(w,h,d),new THREE.Matrix4().makeTranslation(x,y,z)],lathe=(p,n=16)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),n);
  const wood=canvasTex(256,(x,s)=>{for(let i=0;i<6;i++){const y=i*s/6,v=150+rnd(-26,26)|0;x.fillStyle=`rgb(${v},${v*.93|0},${v*.86|0})`;x.fillRect(0,y,s,s/6);for(let k=0;k<34;k++){const a=rnd(.05,.3);x.strokeStyle=Math.random()<.7?`rgba(40,24,12,${a})`:`rgba(255,235,205,${a*.6})`;x.lineWidth=rnd(.5,1.7);const y0=y+rnd(2,s/6-2);x.beginPath();x.moveTo(0,y0);x.bezierCurveTo(s*.3,y0+rnd(-3,3),s*.6,y0+rnd(-3,3),s,y0+rnd(-1,1));x.stroke()}if(Math.random()<.7){const kx=rnd(20,s-20),ky=y+s/12;for(let r=7;r>1;r-=1.6){x.strokeStyle=`rgba(50,28,14,${.7-r*.07})`;x.lineWidth=1.2;x.beginPath();x.ellipse(kx,ky,r*1.7,r,0,0,7);x.stroke()}}x.fillStyle='rgba(18,9,4,.85)';x.fillRect(0,y,s,2.6)}},1);
  const iron=new THREE.MeshStandardMaterial({color:col(0x54575e),roughness:.42,metalness:.75}),woodM=c=>new THREE.MeshStandardMaterial({map:wood,bumpMap:wood,bumpScale:.018,roughness:.78,color:col(c)}),stoneM=c=>detail(mat(c,{roughness:.92}),{tex:A.stone,scale:.8,color:1,strength:.06,moss:['','1.15,.78,.62','1.45,1.75,2.1','.62,1.35,1.55'][T_i()]});
  const hoop=(y,r)=>[new THREE.CylinderGeometry(r,r,.075,20,1,true),new THREE.Matrix4().makeTranslation(0,y,0)],barrelG=()=>mergeG([[lathe([[.001,-.5],[.33,-.5],[.345,-.56],[.375,-.54],[.405,-.25],[.415,0],[.405,.25],[.375,.54],[.345,.56],[.33,.5],[.001,.5]],18),null]]);
  function looks(){
    const t=.10,b=.47,beams=[];for(const s of [-1,1])for(const q of [-1,1]){beams.push(box(.94,t,t,0,s*(b-t/2),q*(b-t/2)),box(t,.94,t,s*(b-t/2),0,q*(b-t/2)),box(t,t,.94,s*(b-t/2),q*(b-t/2),0))}for(const [a,z] of [[1,1],[-1,-1]]){const g=new THREE.BoxGeometry(1.12,.09,.05),m=new THREE.Matrix4().makeRotationZ(a*.785);m.setPosition(0,0,z*(b-.045));beams.push([g,m])}
    const rk=new THREE.IcosahedronGeometry(1,2),p=rk.attributes.position,n3=(x,y,z)=>Math.sin(x*3.1+y*1.7)*Math.sin(y*2.9-z*2.3)*Math.sin(z*3.7+x);for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.98+.24*n3(x,y,z);p.setXYZ(i,x*.66*k,y*.52*k,z*.58*k)}rk.computeVertexNormals();
    const fl=[];for(let i=0;i<=20;i++){const u=i/20;fl.push([.43-.05*u,-1.5+3*u])}const sh=new THREE.CylinderGeometry(.38,.43,3,16,6);{const q=sh.attributes.position;for(let i=0;i<q.count;i++){const a=Math.atan2(q.getZ(i),q.getX(i)),r=1-.075*Math.pow(Math.abs(Math.sin(a*4)),.6);q.setXYZ(i,q.getX(i)*r,q.getY(i),q.getZ(i)*r)}sh.computeVertexNormals()}
    const pil=mergeG([box(1.12,.22,1.12,0,-1.84,0),box(.98,.2,.98,0,-1.63,0),[sh,null],box(.96,.16,.96,0,1.58,0),box(1.12,.3,1.12,0,1.80,0)]),T=W.T;
    const parts={crate:[[mergeG([box(.86,.86,.86)]),woodM(0xc79a62)],[mergeG(beams),woodM(0x9a6c3c)]],barrel:[[barrelG(),woodM(0xb07c46)],[mergeG([hoop(-.4,.397),hoop(-.17,.42),hoop(.17,.42),hoop(.4,.397)]),iron]],keg:[[barrelG(),woodM(0x8a2f1c)],[mergeG([hoop(-.4,.397),hoop(.4,.397)]),iron],[mergeG([hoop(-.03,.424),hoop(.03,.424)]),new THREE.MeshStandardMaterial({color:col(0x401004),emissive:col(0xff6a18),emissiveIntensity:2.2,roughness:.5})]],
      pot:[[lathe([[.001,-.42],[.17,-.42],[.25,-.3],[.32,-.05],[.30,.14],[.19,.28],[.17,.33],[.22,.42],[.18,.41],[.14,.33],[.12,.2],[.001,.18]],20),new THREE.MeshStandardMaterial({color:col([0xb8683c,0x8a4a34,0x5c86b8,0x8a62c0][T_i()]),roughness:.38,side:2})],[mergeG([[new THREE.TorusGeometry(.315,.022,6,20),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(0,.03,0)],[new THREE.TorusGeometry(.262,.018,6,20),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(0,.2,0)]]),new THREE.MeshStandardMaterial({color:col(0xf0e2c0),roughness:.4})]],
      rock:[[rk,stoneM(T.rock)]],pillar:[[pil,stoneM(T.slab)]]};
    for(const k in parts)sets[k]=parts[k].map(([g,m])=>{if(!g.attributes.uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count*2),2));const I=new THREE.InstancedMesh(g,m,MAXN);I.count=0;I.frustumCulled=false;I.castShadow=true;I.receiveShadow=true;I.userData.keep=true;group.add(I);return I});
    // rubble: one rough chip, many copies
    const cg=new THREE.BoxGeometry(1,1,1,1,1,1).toNonIndexed(),cp=cg.attributes.position;for(let i=0;i<cp.count;i++){const x=cp.getX(i),y=cp.getY(i),z=cp.getZ(i);cp.setXYZ(i,x*(.8+.35*Math.sin(y*5+z*9)),y*(.8+.3*Math.sin(x*7-z*4)),z*(.85+.3*Math.sin(x*3+y*8)))}cg.computeVertexNormals();
    sets.chip=new THREE.InstancedMesh(cg,new THREE.MeshStandardMaterial({roughness:.85}),CN);sets.chip.count=0;sets.chip.frustumCulled=false;sets.chip.castShadow=!PHONE;sets.chip.receiveShadow=true;sets.chip.setColorAt(0,new THREE.Color(1,1,1));group.add(sets.chip)}
  let wi=0;const T_i=()=>wi;

  // ---- bodies ----
  const I1=new THREE.Vector3(),I2=new THREE.Vector3(),I3=new THREE.Vector3(),I4=new THREE.Vector3(),va=v3(),vb=v3(),rel=v3(),tg=v3(),J=v3(),n0=v3(),r0=v3(),r1=v3(),lp=v3(),lc=v3(),cx=v3(),mid=v3(),dq=new THREE.Quaternion();
  const rot=(R,a,o)=>{const x=a.x,y=a.y,z=a.z;return o.set(R[0]*x+R[1]*y+R[2]*z,R[3]*x+R[4]*y+R[5]*z,R[6]*x+R[7]*y+R[8]*z)},inv=(R,a,o)=>{const x=a.x,y=a.y,z=a.z;return o.set(R[0]*x+R[3]*y+R[6]*z,R[1]*x+R[4]*y+R[7]*z,R[2]*x+R[5]*y+R[8]*z)};
  const turnR=b=>{const {x,y,z,w}=b.q,R=b.R;R[0]=1-2*(y*y+z*z);R[1]=2*(x*y-z*w);R[2]=2*(x*z+y*w);R[3]=2*(x*y+z*w);R[4]=1-2*(x*x+z*z);R[5]=2*(y*z-x*w);R[6]=2*(x*z-y*w);R[7]=2*(y*z+x*w);R[8]=1-2*(x*x+y*y)};
  const iw=(b,a,o)=>{inv(b.R,a,I4);I4.x*=b.ii[0];I4.y*=b.ii[1];I4.z*=b.ii[2];return rot(b.R,I4,o)},reach=(b,n)=>{const R=b.R,h=b.h;return Math.abs(R[0]*n.x+R[3]*n.y+R[6]*n.z)*h[0]+Math.abs(R[1]*n.x+R[4]*n.y+R[7]*n.z)*h[1]+Math.abs(R[2]*n.x+R[5]*n.y+R[8]*n.z)*h[2]};
  function body(k,x,z,{y,a=rnd(6.28),s=1,sleep=true,tilt=null}={}){const K=PHK[k],h=K.h.map(v=>v*s),m=K.m*s*s*s,b={k,K,s,h,p:v3(x,y===undefined?H(x,z)+h[1]:y,z),q:new THREE.Quaternion().setFromAxisAngle(v3(0,1,0),a),v:v3(),w:v3(),R:new Float32Array(9),m,im:1/m,ii:[3/(m*(h[1]*h[1]+h[2]*h[2])),3/(m*(h[0]*h[0]+h[2]*h[2])),3/(m*(h[0]*h[0]+h[1]*h[1]))],rad:Math.hypot(...h),pts:K.pts.map(p=>p.clone().multiplyScalar(s)),hp:K.hp*s,sleep,still:0,by:0,sol:[],gone:false,brk:0,hitT:0,sT:0};if(tilt)b.q.multiply(tilt);turnR(b);all.push(b);dirty=true;nearT=0;return b}
  const wake=b=>{if(!b.sleep)return;b.sleep=false;b.still=0;b.en=1;for(const o of near)if(o!==b&&o.sleep&&o.p.distanceToSquared(b.p)<(o.rad+b.rad)**2*.8)wake(o)};
  const push=(b,r,j,k=1)=>{if(b.sleep)return;b.v.addScaledVector(j,b.im*k);iw(b,I1.crossVectors(r,j),I2);b.w.addScaledVector(I2,k)};
  const heft=(b,r,n)=>{if(b.sleep)return 0;iw(b,I1.crossVectors(r,n),I2);return b.im+I3.crossVectors(I2,r).dot(n)};
  // two things touch: they stop going into each other, bounce a little, and rub. b is another body, or a point that moves at vc
  function meet(a,ra,n,b,rb,e,mu,vc){va.crossVectors(a.w,ra).add(a.v);if(b)vb.crossVectors(b.w,rb).add(b.v);else if(vc)vb.copy(vc);else vb.set(0,0,0);rel.subVectors(va,vb);const vn=rel.dot(n);if(vn>=0)return 0;const kn=heft(a,ra,n)+(b?heft(b,rb,n):0),j=-(1+(vn<-1.4?e:0))*vn/kn;tg.copy(rel).addScaledVector(n,-vn);const l=tg.length();J.copy(n).multiplyScalar(j);if(l>1e-4){tg.multiplyScalar(1/l);const kt=heft(a,ra,tg)+(b?heft(b,rb,tg):0);J.addScaledVector(tg,-Math.min(mu*j,l/kt))}push(a,ra,J);if(b)push(b,rb,J,-1);return -vn}
  // a hard landing makes noise, dust, and sometimes breaks the thing
  function knock(b,v,p){if(v>2.6&&clock-b.sT>.12){b.sT=clock;const d=Math.hypot(p.x-px,p.z-pz),k=clamp(1.15-d/30,0,1)*clamp(v*.07,.08,.8);if(k>.03)snd(b.K.stone?'slam':'punch',k*(b.K.stone?.8:.9),b.K.stone?1.15+rnd(.2):b.k==='pot'?1.9:.72+rnd(.16));if(v>4)B.dust(v3(p.x,p.y+.1,p.z),Math.min(9,v*.7|0),b.rad*.5,1);if(b.m>150&&v>3)quake(clamp(v*.05,.1,.5)*clamp(1.2-d/26,0,1))}
    if(b.brk&&v>(b.K.boom?3:6.5)||b.K.frail&&v>b.K.frail)return smash(b);if(v>11){b.hp-=(v-11)*.16;if(b.hp<=0)smash(b)}}
  function smash(b){if(b.gone)return;b.gone=true;dirty=true;for(const o of near)if(o!==b&&o.p.distanceToSquared(b.p)<(o.rad+b.rad+.3)**2)wake(o);const K=b.K,S=b.s,c=K.stone?[col(W.T.rock).multiplyScalar(.7).getHex(),col(W.T.slab).getHex()]:K.c,n=b.k==='pillar'?26:b.k==='rock'?16:b.k==='pot'?11:15;
    for(let i=0;i<n;i++){r0.set(rnd(-1,1)*b.h[0],rnd(-1,1)*b.h[1],rnd(-1,1)*b.h[2]);rot(b.R,r0,r1);const z=K.wood?[rnd(.05,.09),rnd(.28,.62)*S,rnd(.10,.2)]:b.k==='pot'?[rnd(.12,.22),rnd(.03,.05),rnd(.1,.2)]:[rnd(.16,.46)*S,rnd(.14,.36)*S,rnd(.16,.42)*S];chip(b.p.x+r1.x,b.p.y+r1.y,b.p.z+r1.z,b.v.x*.55+r1.x*rnd(2,6)+rnd(-1,1),b.v.y*.4+rnd(1.5,5.5),b.v.z*.55+r1.z*rnd(2,6)+rnd(-1,1),z,c)}
    B.dust(b.p.clone(),K.stone?16:7,b.rad*.7,1.6);snd(K.stone?'slam':'kick',.75,K.stone?.9:b.k==='pot'?1.8:1.15);if(K.stone)quake(.3);if(K.boom)boom(b.p.clone(),b);else drop(b.p.clone(),b.k)}
  // ---- rubble: small chips that fly, bounce, roll and come to rest ----
  const chips=[...Array(CN)].map(()=>({on:0,p:v3(),v:v3(),w:v3(),q:new THREE.Quaternion(),s:v3(1,1,1),r:.1,life:0,c:new THREE.Color()}));
  function chip(x,y,z,vx,vy,vz,s,c,life=rnd(2.6,5)){const q=chips[chunkI=(chunkI+1)%CN];q.on=1;q.p.set(x,y,z);q.v.set(vx,vy,vz);q.w.set(rnd(-14,14),rnd(-14,14),rnd(-14,14));q.q.set(rnd(-1,1),rnd(-1,1),rnd(-1,1),1).normalize();q.s.set(...s);q.r=(s[0]+s[1]+s[2])*.2;q.life=life;q.c.copy(col(c[0])).lerp(col(c[1]),Math.random())}
  function rubble(p,n=8,k=1,c){if(!W)return;c=c||[col(W.T.rock).multiplyScalar(.6).getHex(),W.T.path];n=LOWMEM?n*.5|0:n;for(let i=0;i<n;i++){const a=rnd(6.28),q=rnd(.3,1);chip(p.x+Math.sin(a)*.5*k*q,p.y+.15,p.z+Math.cos(a)*.5*k*q,Math.sin(a)*rnd(1.5,4.6)*k,rnd(3,8.5)*Math.sqrt(k),Math.cos(a)*rnd(1.5,4.6)*k,[rnd(.07,.24)*k,rnd(.06,.18)*k,rnd(.07,.22)*k],c,rnd(1.6,3.4))}}
  RUB.f=rubble;
  function chipsTick(dt){let n=0;const I=sets.chip;for(const q of chips){if(!q.on)continue;q.life-=dt;if(q.life<=0){q.on=0;continue}if(q.on===1){q.v.y-=PH_G*dt;q.p.addScaledVector(q.v,dt);const g=H(q.p.x,q.p.z)+q.r*.6;if(q.p.y<g){q.p.y=g;if(q.v.y<-1.6)q.v.y*=-.36;else q.v.y=0;const f=q.v.y?.7:Math.max(0,1-dt*5);q.v.x*=f;q.v.z*=f;const e=.12;q.v.x+=(H(q.p.x-e,q.p.z)-H(q.p.x+e,q.p.z))*dt*26;q.v.z+=(H(q.p.x,q.p.z-e)-H(q.p.x,q.p.z+e))*dt*26;q.w.set(q.v.z/q.r*.7,q.w.y*.7,-q.v.x/q.r*.7);if(Math.abs(q.v.x)+Math.abs(q.v.z)+Math.abs(q.v.y)<.35)q.on=2}const a=q.w.length();if(a>.01)q.q.premultiply(dq.setFromAxisAngle(cx.copy(q.w).multiplyScalar(1/a),Math.min(a*dt,1))).normalize()}
      r0.copy(q.s).multiplyScalar(Math.min(1,q.life*2.2));I.setMatrixAt(n,M4.compose(q.p,q.q,r0));I.setColorAt(n,q.c);n++}
    if(n||I.count){I.count=n;I.instanceMatrix.needsUpdate=true;I.instanceColor.needsUpdate=true}}

  // ---- one small step of time ----
  function sub(h,chars){const L=near.filter(b=>!b.sleep&&!b.gone);
    for(const b of L){b.v.y-=PH_G*h;
      // water carries wood, lava eats it
      const wet=!ice&&b.p.y-b.h[1]<LIQ&&b.p.y<LIQ+b.rad;if(wet){const u=clamp((LIQ+.12-(b.p.y-b.h[1]))/(2*b.h[1]),0,1);if(!b.wet){b.wet=1;if(b.v.y<-2.5&&!lava)B.splash(v3(b.p.x,LIQ,b.p.z),12,3.5)}if(b.K.wood||b.k==='pot')b.v.y+=PH_G*1.75*u*h;const d=1-h*(1.2+2.2*u);b.v.multiplyScalar(d);b.w.multiplyScalar(d);if(lava&&u>.1){b.hp-=h*1.2;if(b.hp<=0){smash(b);continue}}}else b.wet=0;
      b.p.addScaledVector(b.v,h);const a=b.w.length();if(a>1e-4){if(a>26)b.w.multiplyScalar(26/a);b.q.premultiply(dq.setFromAxisAngle(cx.copy(b.w).multiplyScalar(1/a),Math.min(a,26)*h)).normalize()}turnR(b);b.w.multiplyScalar(1-h*.5);
      // the ground under it, as a slope
      const e=.45,x=b.p.x,z=b.p.z,g=ice?Math.max(H(x,z),LIQ):H(x,z);n0.set(H(x-e,z)-H(x+e,z),2*e,H(x,z-e)-H(x,z+e)).normalize();if(ice&&g<=LIQ)n0.set(0,1,0);let deep=0,hit=0,on=0;
      if(b.p.y-b.rad<g+.6){const nx=n0.x,ny=n0.y,nz=n0.z;let cn=0;mid.set(0,0,0);for(const p of b.pts){rot(b.R,p,r0);if(g-((r0.x*nx+r0.z*nz)/ny)-(b.p.y+r0.y)>-.012){mid.add(r0);cn++}}if(cn>1){r0.copy(mid).multiplyScalar(1/cn);const s=meet(b,r0,n0,null,null,b.K.e,ice&&g<=LIQ?.08:b.K.mu);if(s>hit){hit=s;lp.copy(r0)}}for(let it=0;it<3;it++)for(const p of b.pts){rot(b.R,p,r0);const pen=g-((r0.x*nx+r0.z*nz)/ny)-(b.p.y+r0.y);if(pen>-.004){on=1;if(it===0)deep=Math.max(deep,pen);const s=meet(b,r0,n0,null,null,b.K.e,ice&&g<=LIQ?.08:b.K.mu);if(it===0&&s>hit){hit=s;lp.copy(r0)}}}
        if(deep>.004)b.p.y+=Math.min(deep-.004,.5)*.65;if(on)b.w.multiplyScalar(1-h*(b.K.round||b.K.ball?.9:2.2))}b.tc=on;
      if(hit>2.6)knock(b,hit,lp.add(b.p));if(b.gone)continue;
      // tree trunks and big stones do not move
      for(const s of b.sol){const dx=b.p.x-s.x,dz=b.p.z-s.z,d=Math.hypot(dx,dz)||.01;n0.set(dx/d,0,dz/d);const q=reach(b,n0),pen=s.r+q-d;if(pen>0){b.p.x+=n0.x*pen;b.p.z+=n0.z*pen;r0.copy(n0).multiplyScalar(-q);const v=meet(b,r0,n0,null,null,.34,.4);if(v>3){knock(b,v,r0.add(b.p));if(v>6&&s.r>.5)fall(s.x,s.z,s.r);if(b.gone)break}}}}
    // body against body
    for(const a of L){if(a.gone)continue;for(const b of near){if(b===a||b.gone||!b.sleep&&all.indexOf&&b.id<a.id)continue;const R=a.rad+b.rad;if(a.p.distanceToSquared(b.p)>R*R)continue;touch(a,b);if(a.gone)break;if(!b.gone)touch(b,a);if(a.gone)break}}
    // people and creatures push things out of their way, and get stopped by the heavy ones
    for(const c of chars)for(const b of near){if(b.gone)continue;const dx=b.p.x-c.p.x,dz=b.p.z-c.p.z,R=b.rad+c.r;if(dx*dx+dz*dz>R*R||b.p.y-b.rad>c.p.y+c.h||b.p.y+b.rad<c.p.y+.12)continue;if(c.stand&&c.p.y>b.p.y+reach(b,n0.set(0,1,0))-.3)continue;
      va.set(c.p.x,clamp(b.p.y,c.p.y+Math.min(c.r,c.h*.5),c.p.y+c.h),c.p.z);inv(b.R,rel.subVectors(va,b.p),lc);const ins=Math.abs(lc.x)<b.h[0]&&Math.abs(lc.y)<b.h[1]&&Math.abs(lc.z)<b.h[2];lp.set(clamp(lc.x,-b.h[0],b.h[0]),clamp(lc.y,-b.h[1],b.h[1]),clamp(lc.z,-b.h[2],b.h[2]));rot(b.R,lp,r1);
      n0.set(b.p.x+r1.x-va.x,0,b.p.z+r1.z-va.z);let d=n0.length();if(ins||d<.02){n0.set(dx,0,dz);d=0;if(n0.lengthSq()<1e-4)n0.set(1,0,0)}if(d>c.r)continue;n0.normalize();const pen=c.r-d,cv=c.v.dot(n0),bv=b.v.dot(n0);
      if(bv<cv-5.5&&b.by>0&&c.foe&&clock-b.hitT>.5){b.hitT=clock;const sp=cv-bv;hitFoe(c.foe,sp,b,n0);b.v.multiplyScalar(.35);if(b.brk||b.K.boom||b.K.frail)smash(b);continue}
      const heavy=b.m>c.push;if(cv>.25||bv<-.25)wake(b);if(c.big&&cv>2.2){b.hp-=cv*.35;if(b.hp<=0){smash(b);continue}}
      if(heavy){c.out.x-=n0.x*pen;c.out.z-=n0.z*pen;if(cv>.5&&!b.sleep)meet(b,r1,n0,null,null,0,.2,c.v.clone().multiplyScalar(.25))}else{if(!b.sleep){meet(b,r1,n0,null,null,0,.25,c.v);b.p.x+=n0.x*pen*.7;b.p.z+=n0.z*pen*.7}c.out.x-=n0.x*pen*.3;c.out.z-=n0.z*pen*.3}}
    for(const b of L){const e=b.v.lengthSq()+b.w.lengthSq()*b.rad*b.rad*.35;if(b.p.y<-60)b.gone=true;if(b.tc&&e<.7){const k=1-h*(22-22*e/.7);b.v.x*=k;b.v.z*=k;b.w.multiplyScalar(k)}b.en=b.en===undefined?1:b.en+(e-b.en)*.12;if(b.tc&&b.en<.34){b.still+=h;if(b.still>.35){b.sleep=true;b.v.set(0,0,0);b.w.set(0,0,0);b.by=0}}else b.still=0;b.by=Math.max(0,b.by-h)}}
  // corners of a inside the box of b. The face that a came through gives the direction
  function touch(a,b){inv(b.R,rel.subVectors(a.p,b.p),lc);let ax=0,best=-1e9;const q=[lc.x,lc.y,lc.z];for(let i=0;i<3;i++){const s=Math.abs(q[i])-b.h[i];if(s>best){best=s;ax=i}}const sg=q[ax]<0?-1:1,R=b.R;cx.set(R[ax]*sg,R[3+ax]*sg,R[6+ax]*sg);let deep=0,hit=0,cn=0;mid.set(0,0,0);
    for(let it=0;it<3;it++){if(a.sleep&&b.sleep)break;if(it===1){if(cn<2)continue;r0.copy(mid).multiplyScalar(1/cn);r1.copy(r0).add(a.p).sub(b.p);n0.copy(cx);const s=meet(a,r0,n0,b.sleep?null:b,r1,.1,.55);if(s>hit)hit=s;if(s>.55){if(a.sleep)wake(a);if(b.sleep)wake(b)};continue}for(const p of a.pts){rot(a.R,p,r0);inv(b.R,rel.copy(r0).add(a.p).sub(b.p),lc);const l=[lc.x,lc.y,lc.z],d=b.h[ax]-l[ax]*sg;if(d<-.004||d>.55)continue;let ok=true;for(let i=0;i<3;i++)if(i!==ax&&Math.abs(l[i])>b.h[i]+.055)ok=false;if(!ok)continue;a.tc=b.tc=1;if(it===0){deep=Math.max(deep,d);mid.add(r0);cn++;continue}r1.copy(r0).add(a.p).sub(b.p);n0.copy(cx);const s=meet(a,r0,n0,b.sleep?null:b,r1,.1,.55);if(s>hit)hit=s;if(s>.55){if(a.sleep)wake(a);if(b.sleep)wake(b)}}}
    if(deep>.004){const k=(deep-.004)*.5,ma=a.sleep?0:b.sleep?1:a.im/(a.im+b.im);a.p.addScaledVector(cx,k*ma);if(!b.sleep)b.p.addScaledVector(cx,-k*(1-ma))}
    if(hit>2.6){r1.copy(a.p).lerp(b.p,.5);knock(a,hit,r1.clone());if(!b.gone)knock(b,hit*Math.min(1,a.m/b.m),r1);if(a.by>0)b.by=Math.max(b.by,1)}}

  function tick(dt,chars){if(!W)return;clock+=dt;const me=chars[0];px=me.p.x;pz=me.p.z;nearT-=dt;if((wayT-=dt)<0&&lay){wayT=.7;wayTick()}if(nearT<=0||dirty){if(dirty)for(let i=all.length-1;i>=0;i--)if(all[i].gone)all.splice(i,1);nearT=.35;const o=near;near=all.filter(b=>{const x=b.p.x-px,z=b.p.z-pz;b.d2=x*x+z*z;return b.d2<FAR*FAR});near.sort((a,b)=>a.d2-b.d2);near.length=Math.min(near.length,90);near.forEach((b,i)=>b.id=i);if(o.length!==near.length||o.some((b,i)=>near[i]!==b))dirty=true;for(const b of near)if(!b.sleep||!b.sol.done){b.sol=W.solid.near(b.p.x,b.p.z,b.rad+(b.sleep?1:5));if(b.sleep)b.sol.done=0}}
    for(const c of chars){c.out.set(0,0,0);c.v.y=0}acc=Math.min(acc+dt,.05);const h=1/80;let n=0;const move=near.some(b=>!b.sleep);while(acc>=h){acc-=h;n++;if(n<=4)sub(h,chars)}
    if(move||dirty||near.some(b=>!b.sleep)){dirty=false;const N={};for(const k in PHK)N[k]=0;for(const b of near){if(b.gone){dirty=true;continue}const i=N[b.k]++;if(i>=MAXN)continue;M4.compose(b.p,b.q,r0.set(b.s,b.s,b.s));for(const I of sets[b.k])I.setMatrixAt(i,M4)}for(const k in N)for(const I of sets[k]){I.count=Math.min(N[k],MAXN);I.instanceMatrix.needsUpdate=true}}
    chipsTick(dt)}

  // ---- what the fight does to things ----
  const damage=(b,d)=>{b.hp-=d;if(b.hp<=-1.5)smash(b);else if(b.hp<=0)b.brk=1};
  // a punch, a kick or the axe: hits what stands right in front
  function strike(o,dir,far,dv,dmg,wide=.45){let n=0;for(const b of near){if(b.gone)continue;const x=b.p.x-o.x,z=b.p.z-o.z,l=Math.hypot(x,z);if(l-b.h[0]>far||Math.abs(b.p.y-o.y-.9)>b.rad+1.1||l>.7&&(x*dir.x+z*dir.z)/l<wide)continue;wake(b);b.by=2.5;const m=Math.min(b.m,30);J.set(dir.x*dv+x/(l+.2)*dv*.25,dv*(b.m>80?.1:.2),dir.z*dv+z/(l+.2)*dv*.25).multiplyScalar(m);r0.copy(dir).multiplyScalar(-reach(b,n0.copy(dir)));r0.y=b.k==='pillar'?b.h[1]*.6:rnd(-.1,.32)*b.h[1];r0.x+=rnd(-.12,.12);r0.z+=rnd(-.12,.12);push(b,r0,J);rubble(r1.copy(b.p).add(r0),4,.45,b.K.stone?null:b.K.c);damage(b,dmg);n++}return n}
  // a blast throws everything around it
  function blast(p,r,dv,dmg=1){if(!W)return;for(const b of near){if(b.gone)continue;const x=b.p.x-p.x,z=b.p.z-p.z,l=Math.hypot(x,z);if(l>r+b.rad)continue;wake(b);b.by=2.5;const k=dv*(1-.55*clamp(l/(r+b.rad),0,1))*Math.min(b.m,42);J.set(x/(l+.3)*k,k*.36,z/(l+.3)*k);r0.set(-x/(l+.3)*b.h[0]*.7,(b.k==='pillar'?.5:-.4)*b.h[1],-z/(l+.3)*b.h[2]*.7);push(b,r0,J);if(clock-(b.dT||-9)>.3){b.dT=clock;damage(b,Math.min(dmg,b.K.stone?9:2.4)*(1-.4*l/(r+b.rad)))}}
    for(const s of W.solid.near(p.x,p.z,r+2))if(s.r>.45&&s.r<4)fall(s.x,s.z,s.r)}
  // how high you stand on top of things here, or nothing
  function floor(x,z,y){let t=-1e9;for(const b of near){if(b.gone||b.d2>2500)continue;const dx=x-b.p.x,dz=z-b.p.z;if(dx*dx+dz*dz>b.rad*b.rad*1.3||y<b.p.y)continue;const R=b.R;let ax=-1;for(let i=0;i<3;i++)if(Math.abs(R[3+i])>.88)ax=i;if(ax<0||b.v.lengthSq()>4)continue;inv(R,r0.set(dx,0,dz),lc);const l=[lc.x,lc.y,lc.z];let ok=true;for(let i=0;i<3;i++)if(i!==ax&&Math.abs(l[i])>b.h[i]+.16)ok=false;const top=b.p.y+b.h[ax];if(ok&&y>top-.34)t=Math.max(t,top)}return t}
  // where things stand in each world
  function fill(world,w){clear();W=world;wi=w;ice=w===2;lava=w===1;group=new THREE.Group();scene.add(group);sets={};looks();const ok=(x,z,r=1)=>!W.solid.near(x,z,r).length&&!W.stations.some(s=>Math.hypot(s.x-x,s.z-z)<3.4+r)&&H(x,z)>LIQ+.3,flat=(x,z)=>Math.abs(H(x+.6,z)-H(x-.6,z))+Math.abs(H(x,z+.6)-H(x,z-.6))<.34;
    const stack=(x,z,a)=>{const u=v3(Math.cos(a),0,-Math.sin(a)),y=H(x,z);for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){const t=(j-(2-i)/2)*.99;body('crate',x+u.x*t,z+u.z*t,{y:y+.47+i*.941,a:a+rnd(-.05,.05)})}};
    // camp: a stack to knock over, barrels and pots along the fence
    let done=0;for(let i=0;i<60&&done<9;i++){const a=i*2.399+.6,r=20.5+i%3*1.5,x=Math.sin(a)*r,z=Math.cos(a)*r;if(z<-9&&Math.abs(x)<13||z>14&&Math.abs(x)<5||!ok(x,z,1.7)||!flat(x,z)||all.some(b=>Math.hypot(b.p.x-x,b.p.z-z)<3.2))continue;const q=done%3;if(q===0)stack(x,z,a+1.57);else if(q===1){body('barrel',x,z);body('barrel',x+.95,z+.2);body('pot',x-.8,z+.5,{s:rnd(.9,1.25)})}else{body('pot',x,z,{s:1.2});body('pot',x+.8,z+.1);body('crate',x-.95,z-.2)}done++}
    // every boss ring: pillars to bring down, and fire kegs to kick at the boss
    ARENAS.forEach((A0,i)=>{for(let k=0;k<4;k++){const t=k*1.5708+i*.9+.5,x=A0.x+Math.sin(t)*13.2,z=A0.z+Math.cos(t)*13.2;if(W.trail(x,z)[0]>3&&ok(x,z,.9))body('pillar',x,z,{a:t,s:rnd(.92,1.12)})}for(let k=0;k<3;k++){const t=k*2.094+i*1.7+1.1,r=11.4,x=A0.x+Math.sin(t)*r,z=A0.z+Math.cos(t)*r;if(W.trail(x,z)[0]>2.4&&ok(x,z,.8)&&!all.some(b=>Math.hypot(b.p.x-x,b.p.z-z)<1.6))body(k<2?'keg':'rock',x,z,{s:k<2?1.05:rnd(1,1.35)})}});
    // along the paths of the valley
    let c=0;for(let i=0;i<2600&&c<(LOWMEM?22:40);i++){const a=rnd(6.283),r=Math.sqrt(rnd(.05,1))*195,x=Math.sin(a)*r,z=Math.cos(a)*r,d=W.trail(x,z)[0];if(d>7.5||!W.free(x,z,.4)||!ok(x,z,2)||!flat(x,z)||all.some(b=>Math.hypot(b.p.x-x,b.p.z-z)<9))continue;pile(c++,x,z)}
    // and along the long roads outside: put there when you come near, so that nothing far away costs time
    way=[];ROADS.forEach(({a,b},i)=>{const L=Math.hypot(b.x-a.x,b.z-a.z);for(let d=rnd(8,30);d<L-6;d+=rnd(26,46)){const k=d/L,e=(way.length%2?1:-1)*rnd(4.4,6.8),x=lerp(a.x,b.x,k)+(b.z-a.z)/L*e,z=lerp(a.z,b.z,k)-(b.x-a.x)/L*e;if(dst2(x,z)>205)way.push({x,z,k:way.length+i,l:null})}});
    lay=q=>{const {x,z}=q;return W.trail(x,z)[0]>2.8&&W.free(x,z,.4)&&ok(x,z,1.6)&&flat(x,z)&&!all.some(b=>dst2(b.p.x-x,b.p.z-z)<7)?pile(q.k,x,z):[]}}
  let way=[],lay=null,wayT=0;
  function pile(k,x,z){const q=k%5,n=all.length;if(q===0){body('barrel',x,z);body('keg',x+1,z+.3);body('crate',x-.2,z+1.1)}else if(q===1){for(let k=0;k<3;k++)body('pot',x+k*.8-.8,z+(k%2)*.5,{s:rnd(.85,1.35)})}else if(q===2){body('rock',x,z,{s:rnd(1,1.7)});body('rock',x+1.9,z+.7,{s:rnd(.7,1)})}else if(q===3){body('crate',x,z);body('crate',x+1.05,z+.1);const y=H(x,z);body('crate',x+.5,z+.05,{y:y+1.42})}else{body('keg',x,z);body('barrel',x+1,z-.2)}return all.slice(n)}
  function wayTick(){for(const q of way){const d=dst2(q.x-px,q.z-pz);if(!q.l&&d<FAR+25)q.l=lay(q);else if(q.l&&d>FAR+70){for(const b of q.l)if(dst2(b.p.x-px,b.p.z-pz)>FAR+5)b.gone=dirty=true;q.l=null}}}
  function clear(){all.length=0;near=[];way=[];lay=null;chips.forEach(q=>q.on=0);if(group){scene.remove(group);group.traverse(o=>{if(o.isInstancedMesh){o.geometry.dispose();if(o.material!==iron)o.material.dispose();o.dispose&&o.dispose()}});group=null}W=null}
  return {tick,strike,blast,floor,fill,clear,rubble,body,wake,smash,all,near:()=>near,chips,tall:()=>all.filter(b=>b.k==='pillar'&&!b.gone).map(b=>({x:b.p.x,z:b.p.z,r:.75}))}}
