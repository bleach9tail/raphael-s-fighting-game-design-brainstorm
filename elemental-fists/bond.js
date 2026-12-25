// Bonding with a beaten boss: it lowers its head, you hold out your hand, your element flows between you, and it becomes your companion.
function makeBond({flakes,scene,cam,fx,B,P,hero,H,snd,ring,sun,clear,act,near}){
  const N=44,J=3,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),hand=V(),head=V(),mid=V(),at=V(),q=V(),q2=V(),sd=V(),box=new THREE.Box3();let b=null;
  // threads of light between the hand and the forehead
  const col1={value:new THREE.Color()},link={value:0},now={value:0},glow={value:0},pos=new Float32Array(N*J*6),uv=new Float32Array(N*J*4),ix=[];
  for(let j=0;j<J;j++)for(let i=0;i<N;i++){const k=(j*N+i)*2;uv.set([i/(N-1),-1,i/(N-1),1],k*2);if(i<N-1)ix.push(k,k+1,k+2,k+1,k+3,k+2)}
  const tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.BufferAttribute(pos,3));tg.setAttribute('uv',new THREE.BufferAttribute(uv,2));tg.setIndex(ix);
  const light={transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending},vs='varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const thread=new THREE.Mesh(tg,new THREE.ShaderMaterial({...light,uniforms:{c:col1,k:link,t:now,g:glow},vertexShader:vs,fragmentShader:`uniform vec3 c;uniform float k,t,g;varying vec2 u;
    void main(){if(u.x>k)discard;float e=1.-abs(u.y),run=.5+.5*sin(u.x*34.-t*11.),run2=.5+.5*sin(u.x*13.-t*6.+1.7),tip=smoothstep(.10,0.,k-u.x)*step(k,.995);float a=pow(e,2.4)*(.35+.9*run*run2+tip*2.)*smoothstep(0.,.05,u.x);gl_FragColor=vec4((c*1.7+pow(e,9.)*vec3(1.5))*a*(.7+g),1.);}`}));
  thread.frustumCulled=false;thread.renderOrder=6;
  // the circle that draws itself on the ground
  const disc=new THREE.RingGeometry(.02,1,72,9),flat=disc.attributes.position.clone(),rune=new THREE.Mesh(disc,new THREE.ShaderMaterial({...light,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:{c:col1,k:{value:0},t:now,g:glow},vertexShader:'attribute vec2 f;varying vec2 u;void main(){u=f;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 c;uniform float k,t,g;varying vec2 u;
    float ln(float d,float w){float f=fwidth(d)*1.2+.0005;return 1.-smoothstep(w,w+f,abs(d));}
    float poly(vec2 p,float n,float r){float a=atan(p.y,p.x),s=6.28318/n;return cos(floor(.5+a/s)*s-a)*length(p)-r;}
    void main(){float r=length(u),a=atan(u.y,u.x)/6.28318+.5;float on=smoothstep(0.,.06,k*1.08-a);float s=t*.12;vec2 p=mat2(cos(s),-sin(s),sin(s),cos(s))*u,z=mat2(cos(s),sin(s),-sin(s),cos(s))*u;float A=atan(p.y,p.x);
      float l=ln(r-.96,.008)+ln(r-.80,.004)*.8+ln(r-.36,.004)*.7;l+=ln(poly(p,3.,.40),.004)*step(r,.80)+ln(poly(-p,3.,.40),.004)*step(r,.80);l+=ln(poly(z,8.,.86),.003)*.6*step(r,.96);
      float cell=fract(A/6.28318*24.),id=floor(A/6.28318*24.);float m=step(.83,r)*step(r,.93);l+=m*step(.35,cell)*step(cell,.65)*step(.3,fract(sin(id*12.9)*43.7))*.9;
      float soft=(1.-smoothstep(.2,1.,r))*.05+exp(-abs(r-.96)*26.)*.16;gl_FragColor=vec4(c*(l*1.5+soft)*on*(.75+.8*g),1.);}`}));
  disc.setAttribute('f',new THREE.BufferAttribute(Float32Array.from({length:flat.count*2},(_,i)=>i%2?flat.getY(i>>1):flat.getX(i>>1)),2));rune.frustumCulled=false;rune.renderOrder=3;
  const lay=(nx,sx=0,k=3,ny=0)=>{b.c.lay={nx,ny,sx,k}},T=()=>Math.tan(cam.fov*Math.PI/360);
  // where to stand: the sun lights both, nothing stands in front of the camera, and the fighter is nearer to it than the giant
  function frame(o,C,hx,hz,R,h){const tall=innerWidth<innerHeight,w=Math.hypot(hx-C.x,hz-C.z)+R+1.2,D=Math.max(3.7,h*.84/T(),w*.56/(T()*cam.aspect))*(tall?1.05:1)+R*.3;o.D=D;o.m=V(lerp(C.x,hx,.46),0,lerp(C.z,hz,.46));o.y=H(o.m.x,o.m.z)+h*(tall?.1:.27);o.h=1.3+h*.12;return o}
  const eye=(o,out,k=1)=>{out.set(o.m.x+Math.sin(o.az)*o.D*k,0,o.m.z+Math.cos(o.az)*o.D*k);out.y=Math.max(H(out.x,out.z)+.5,H(o.m.x,o.m.z)+o.h);return out};
  function start(d,n,sc,x,z,color){
    const c=creature(d);c.g.scale.setScalar(sc);c.g.position.set(x,H(x,z),z);scene.add(c.g);for(let i=0;i<8;i++)c.live(.05,{speed:0,fly:0});c.g.updateMatrixWorld(true);const s=c.box(box.makeEmpty()).getSize(V()),R=clamp(Math.max(s.x,s.z)*.4,.8,9),far=clamp(Math.max(s.x,s.z)*.5,1,11)+2.3,h=clamp(s.y,1.6,20);
    b={c,d,n,sc,R,h,C:V(x,H(x,z),z),t:0,ph:'wait',pt:0,k:0,big:false,cam:null,to:null,mv:1,small:0,ck:1};col1.value.set(color);
    // try directions round the clock and keep the best one
    const S=sun(),sa=Math.atan2(S.x,S.z);let best=-1e9;for(let i=0;i<16;i++)for(const side of[1,-1]){const az=i/16*TAU,ax=az+side*(Math.PI/2+.42),hx=x+Math.sin(ax)*far,hz=z+Math.cos(ax)*far,o=frame({az},b.C,hx,hz,R,h),e=eye(o,q).clone();let v=clear(V(o.m.x,o.y,o.m.z),e)*6+Math.cos(az-sa)*1.3-Math.max(0,H(e.x,e.z)-H(o.m.x,o.m.z)-2)*.6-Math.abs(H(hx,hz)-b.C.y)*.8;if(clear(V(x,0,z),V(hx,0,hz))<1)v-=5;if(v>best){best=v;b.cam=o;b.hx=hx;b.hz=hz}}
    P.p.set(b.hx,H(b.hx,b.hz),b.hz);P.v.set(0,0,0);P.face=Math.atan2(x-b.hx,z-b.hz);c.g.rotation.y=P.face+Math.PI;b.face=c.g.rotation.y;b.wd=V(Math.sin(b.face+2.2),0,Math.cos(b.face+2.2));if(c.dust)c.dust(1.1,b.wd,col1.value);b.st=P.stand;lay(.62,.16,9);for(let i=0;i<20;i++)c.live(.05,{speed:0,fly:0});
    const r=R*1.12+1;for(let i=0;i<flat.count;i++){const X=x+flat.getX(i)*r,Z=z+flat.getY(i)*r;disc.attributes.position.setXYZ(i,X,H(X,Z)+.07,Z)}disc.attributes.position.needsUpdate=true;rune.material.uniforms.k.value=0;link.value=glow.value=0;scene.add(rune,thread)}
  // yes: big is decided before, so the light can already hint at it
  function go(big,small){b.ph='bond';b.pt=0;b.big=big;b.small=small;snd('wind',.35,.6)}
  const refit=(h,R,C,hx,hz)=>{b.from={m:b.cam.m.clone(),y:b.cam.y,h:b.cam.h,D:b.cam.D*b.ck};b.to=frame({az:b.cam.az},C,hx,hz,R,h);b.mv=0};
  function reveal(){const c=b.c;b.ph='show';b.pt=0;const p=V(b.C.x,b.C.y+b.h*.45,b.C.z);B.flash(p,b.big?0xffd890:col1.value.getHex(),16,.7);B.shock(p,b.R*3+3,.6,b.big?0xffd890:col1.value.getHex(),.8);ring(V(b.C.x,b.C.y+.1,b.C.z),b.R*2.6+2,b.big?0xffd890:col1.value.getHex(),.9);snd('slam',.5,.8);snd('win',.6);
    for(let i=0;i<90;i++){const a=rnd(TAU),r=b.R*rnd(.2,1.1);fx.emit(b.C.x+Math.sin(a)*r,b.C.y+rnd(b.h*.9),b.C.z+Math.cos(a)*r,Math.sin(a)*rnd(1,5),rnd(1,6),Math.cos(a)*rnd(1,5),b.big&&i%2?gold:col1.value,rnd(.07,.16),rnd(.7,1.5),1,0,1)}
    if(b.big){lay(-.4,-.1,6);act({c},'roar',.4,.9);snd('roar0',.9,clamp(2.3/b.R,.7,1.3))}
    else{lay(0,0,6);const f=P.face,s=1.1+b.R*b.small/b.sc*1.3;b.go=V(P.p.x+Math.sin(f)*s,0,P.p.z+Math.cos(f)*s);refit(Math.max(2,b.h*b.small/b.sc),.9,b.go,P.p.x,P.p.z);b.to.y-=.5}}
  const gold=new THREE.Color(0xffcf7a);
  function step(dt,time){if(!b)return;b.t+=dt;b.pt+=dt;now.value=time;const c=b.c,g=c.g,bond=b.ph==='bond',show=b.ph==='show',u=b.pt;let speed=0;
    P.v.set(0,0,0);P.p.y=H(P.p.x,P.p.z);P.stand=0;
    // the fighter: one open hand, held out quietly
    P.cast=bond||show&&u<.35?{t:0,d:9,i:0,s:[],pose:'offer'}:null;
    if(bond){b.k=smooth(.35,1.5,u);link.value=b.k;rune.material.uniforms.k.value=smooth(.2,1.9,u);glow.value=smooth(1.2,2.6,u)*1.3+(b.big?Math.max(0,Math.sin(u*9))*smooth(1.6,2.5,u):0);
      if(b.big&&u>1.7)col1.value.lerp(gold,Math.min(1,dt*3));if(u>.9&&!b.up){b.up=1;lay(.22,.05,1.6);snd('growl',.5,.8)}c.glow(.3+glow.value*2);
      const n=u>1?3:1;for(let i=0;i<n;i++){const a=rnd(TAU),r=b.R*rnd(.5,1.15);fx.emit(b.C.x+Math.sin(a)*r,b.C.y+.1,b.C.z+Math.cos(a)*r,Math.cos(a)*1.4,rnd(1.4,3.4),-Math.sin(a)*1.4,col1.value,rnd(.05,.11),rnd(.8,1.5),-.3,0,.6)}
      if(u>2.75)reveal()}
    else if(show){const f=smooth(0,.7,u);link.value=1-f;b.k=1-f;glow.value=1.4*(1-f);rune.material.uniforms.k.value=1-smooth(.5,1.8,u);c.glow(.3+glow.value*2);
      if(!b.big){const k=smooth(.05,.75,u);g.scale.setScalar(lerp(b.sc,b.small,k));if(u<.8)for(let i=0;i<4;i++){const a=rnd(TAU),r=b.R*(1-k)+.3;fx.emit(b.C.x+Math.sin(a)*r,b.C.y+rnd(b.h*(1-k)+.4),b.C.z+Math.cos(a)*r,-Math.sin(a)*3,rnd(-.5,2),-Math.cos(a)*3,col1.value,rnd(.06,.13),.5,0,0,1)}
        // now it runs over to you
        if(u>1){const dx=b.go.x-g.position.x,dz=b.go.z-g.position.z,l=Math.hypot(dx,dz);if(l>.08&&!b.here){const v=Math.min(l/dt,Math.max(1.4,Math.min(l*2.2,b.R+3.5)));speed=v;g.position.x+=dx/l*v*dt;g.position.z+=dz/l*v*dt;b.face=turnTo(b.face,Math.atan2(dx,dz),dt*9)}else{if(!b.here){b.here=b.pt;act({c},'roar',.35,.35);snd('growl',.5,1.7)}b.face=turnTo(b.face,Math.atan2(P.p.x-g.position.x,P.p.z-g.position.z),dt*5)}g.rotation.y=b.face;P.face=turnTo(P.face,Math.atan2(g.position.x-P.p.x,g.position.z-P.p.z),dt*4)}}}
    g.position.y=H(g.position.x,g.position.z);hero.j.head.getWorldPosition(at);c.live(dt,{speed,look:at,fly:0,rest:b.ph==='wait'&&!b.free});c.steps(()=>{});if(c.seatO){g.updateMatrixWorld(true)}
    // it comes together out of the dust, and if you let it go the wind takes it home
    if(c.dust&&(b.t<2||b.free)){const k=b.free?smooth(.25,1.75,b.ft+=dt):1-smooth(.05,1.6,b.t);c.dust(k*1.06,b.wd,col1.value);if(k>.01&&k<.99)flakes(c,g.position,b.R,b.h,b.wd,k*1.04,(b.R>4?40:26)*(PHONE?.45:1),col1.value,!b.free)}
    // threads
    hero.j.hR.getWorldPosition(hand);c.mouth(head);hand.addScaledVector(q.copy(head).sub(hand).normalize(),.12);thread.visible=link.value>.01;if(thread.visible){const L=hand.distanceTo(head),w=.035+.012*Math.min(6,b.R),am=(.10+.045*L)*(1+.4*glow.value);for(let j=0;j<J;j++)for(let i=0;i<N;i++){const s=i/(N-1),e=Math.sin(s*Math.PI),a=s*7.5-time*2.6+j*TAU/J,pt=(s2,o)=>{const E=Math.sin(s2*Math.PI),A=s2*7.5-time*2.6+j*TAU/J;o.copy(hand).lerp(head,s2);o.y+=E*L*.10+Math.sin(A)*am*E;o.x+=Math.cos(A)*am*E*Math.cos(P.face);o.z-=Math.cos(A)*am*E*Math.sin(P.face);return o};pt(s,q);pt(Math.min(1,s+.02),q2);if(i===N-1)q2.copy(q).add(sd.set(0,.01,0));sd.copy(q2).sub(q).cross(at.copy(cam.position).sub(q)).normalize().multiplyScalar(w*(.4+.6*e)*(1+.25*Math.sin(a*2)));const k=(j*N+i)*6;pos[k]=q.x-sd.x;pos[k+1]=q.y-sd.y;pos[k+2]=q.z-sd.z;pos[k+3]=q.x+sd.x;pos[k+4]=q.y+sd.y;pos[k+5]=q.z+sd.z}tg.attributes.position.needsUpdate=true}
    // the camera: almost still, it only comes a little closer
    const o=b.cam;b.ck=1.05-.10*smooth(0,7,b.t);if(b.to){b.mv=Math.min(1,b.mv+dt/1.9);const k=smooth(0,1,b.mv),f=b.from,t=b.to;o.m.lerpVectors(f.m,t.m,k);o.y=lerp(f.y,t.y,k);o.h=lerp(f.h,t.h,k);o.D=lerp(f.D,t.D,k);b.ck=1}
    const zo=b.zo||1;eye(o,mid,b.ck*zo);cam.position.copy(mid);cam.lookAt(q.set(o.m.x,o.y+(zo-1)*b.h*.35,o.m.z));
    // a head held high never leaves the picture: the camera glides back until it fits, and stays there
    cam.updateMatrixWorld();q.copy(head).project(cam);const ov=Math.max(q.y-.72,Math.abs(q.x)-.9);b.zv=lerp(b.zv||0,ov>0&&zo<1.8?Math.min(.5,ov*1.6):0,Math.min(1,dt*4));b.zo=zo+b.zv*dt;near(Math.max(.4,Math.min(cam.position.distanceTo(P.p),cam.position.distanceTo(g.position)-b.R)*.6))}
  const turnTo=(a,to,k)=>{let d=(to-a+Math.PI)%TAU;if(d<0)d+=TAU;return a+(d-Math.PI)*Math.min(1,k)};
  // no: it stands up, looks at you once more, and turns to dust
  function free(){b.free=true;b.ft=0;lay(-.15,0,3);snd('growl',.6,.9);snd('wind2',.6,.6)}
  function end(){if(!b)return;scene.remove(b.c.g,rune,thread);b.c.dispose&&b.c.dispose();P.cast=null;b=null}
  return{start,go,free,step,end,on:()=>b,done:()=>!!b&&b.ph==='show'&&(b.big?b.pt>1.7:b.here?b.pt>b.here+.8:b.pt>5),mats:()=>[thread.material,rune.material]}}
