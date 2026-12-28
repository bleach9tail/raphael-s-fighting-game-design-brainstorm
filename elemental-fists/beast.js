// The creature engine: artist-made bodies with baked moves, played by one small, fast pose machine.
const BST={},WAVE={value:0},SUNV={value:new THREE.Vector3(0,1,0)};
const gunzip=async b=>new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
async function hideTex(f,srgb){let im;const z=LOWMEM?{resizeWidth:512,resizeHeight:512,resizeQuality:'high'}:{},b=await grab(f,'blob');
  try{im=await createImageBitmap(b,{premultiplyAlpha:'none',colorSpaceConversion:'none',...z})}catch(e){im=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=URL.createObjectURL(b)})}
  const t=new THREE.Texture(im);t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=LOWMEM?2:TOP?16:6;if(srgb)t.encoding=THREE.sRGBEncoding;t.onUpdate=()=>{im.close&&im.close();t.onUpdate=null};t.needsUpdate=true;return t}
// points that sit in the same place count as one
function welded(m){if(!m.weld){const H=new Map(),w=m.weld=new Uint16Array(m.v),P=m.pos;for(let i=0;i<m.v;i++){const k=Math.round(P[i*3]*2e3)+','+Math.round(P[i*3+1]*2e3)+','+Math.round(P[i*3+2]*2e3);let a=H.get(k);if(a===undefined)H.set(k,a=i);w[i]=a}}return m.weld}
function smoothN(m,P){const w=welded(m),I=m.I,N=new Float32Array(m.v*3),o=new Int8Array(m.v*3);for(let i=0;i<I.length;i+=3){const a=w[I[i]]*3,b=w[I[i+1]]*3,c=w[I[i+2]]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of[a,b,c]){N[k]+=x;N[k+1]+=y;N[k+2]+=z}}for(let i=0;i<m.v;i++){const k=w[i]*3,l=127/(Math.hypot(N[k],N[k+1],N[k+2])||1);for(let e=0;e<3;e++)o[i*3+e]=N[k+e]*l}return o}
// some points of the snake's head hang on its tail by a few percent (a slip in the original model), which pulled spikes out of its jaw
function unstray(m){const {si:J,sw:W,pos:P,X,par}=m,n=m.nj,up=j=>{const r=[];for(;j>=0;j=par[j])r.push(j);return r},U=X.map((_,j)=>up(j)),D=new Uint8Array(n*n);for(let a=0;a<n;a++)for(let b=0;b<n;b++){const i=U[a].findIndex(j=>U[b].includes(j));D[a*n+b]=i<0?99:Math.min(99,i+U[b].indexOf(U[a][i]))}
  for(let i=0;i<m.v;i++){let d=0;for(let e=1;e<4;e++)if(W[i*4+e]>W[i*4+d])d=e;const a=J[i*4+d],far=j=>Math.hypot(P[i*3]-X[j][0],P[i*3+1]-X[j][1],P[i*3+2]-X[j][2]);let s=0;for(let e=0;e<4;e++){const w=W[i*4+e],j=J[i*4+e];if(e!==d&&w&&w<46&&D[a*n+j]>4&&far(j)>Math.max(.35,far(a)*2.2)){W[i*4+e]=0;s+=w}}W[i*4+d]+=s}}
async function loadBeast(n){
  const src=n==='lion'?'tiger':n,[b,tc,tn]=await Promise.all([grabData('m_'+src).then(gunzip),hideTex('m_'+n+'.webp',true),hideTex('m_'+src+'_n.jpg')]);
  const dv=new DataView(b),hl=dv.getUint32(0,true),nt=dv.getUint32(4,true),m=JSON.parse(new TextDecoder().decode(new Uint8Array(b,8,hl))),v=m.v;let o=8+hl;
  const cut=(T,c)=>{const a=new T(b,o,c);o+=Math.ceil(c*T.BYTES_PER_ELEMENT/4)*4;return a},weave=(a,k,T=a.constructor)=>{const r=new T(a.length);for(let i=0;i<v;i++)for(let q=0;q<k;q++)r[i*k+q]=a[q*v+i];return r};
  const p=weave(cut(Uint16Array,v*3),3,Float32Array);for(let i=0;i<v*3;i++)p[i]=m.lo[i%3]+p[i]*m.sc;
  const N=weave(cut(Int8Array,v*3),3),u=weave(cut(Uint16Array,v*2),2,Float32Array);for(let i=0;i<v*2;i++)u[i]=(u[i]-8192)/16383;
  const J=weave(cut(Uint8Array,v*4),4),W=weave(cut(Uint8Array,v*4),4),C=weave(cut(Uint8Array,v*4),4),I=cut(Uint16Array,m.i),I2=cut(Uint16Array,m.j),lo=cut(Uint8Array,nt*2);
  const mk=ix=>{const g=new THREE.BufferGeometry();for(const [k,a] of at)g.setAttribute(k,a);g.setIndex(new THREE.BufferAttribute(ix,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),3.6);return g},B=(a,s,z)=>new THREE.BufferAttribute(a,s,z),at=[['position',B(p,3)],['normal',B(N,3,true)],['uv',B(u,2)],['skinIndex',B(J,4)],['skinWeight',B(W,4,true)],['aC',B(C,4,true)]];
  Object.assign(m,{n,geoName:src,pos:p,nor:N,si:J,sw:W,col:C,last:performance.now(),I:I.slice(),I2:I2.slice(),tc,tn,nj:m.par.length,used:0,subs:{}});m.geo=mk(m.I);m.geo2=mk(m.I2);m.mk=mk;
  // moves: turns of every joint against its parent, picture by picture
  let t=0;const rd=()=>{const z=lo[t]|lo[nt+t]<<8;t++;return z>>>1^-(z&1)},nj=m.nj,nf=m.free.length;
  for(const k in m.clips){const c=m.clips[k],F=c.f,q=new Int16Array(F*nj*4),x=new Float32Array(F*nf*3);for(let j=0;j<nj*4;j++)q[j]=rd();for(let j=0;j<nj;j++)for(let a=0;a<4;a++){let z=q[j*4+a];if(c.a[j]==='1')for(let f=1;f<F;f++)q[(f*nj+j)*4+a]=z+=rd();else for(let f=1;f<F;f++)q[(f*nj+j)*4+a]=z}
    for(let j=0;j<nf;j++)for(let a=0;a<3;a++){let z=0;for(let f=0;f<F;f++)x[(f*nf+j)*3+a]=(z+=rd())/(m.xs||8000)}c.q=q;c.x=x;delete c.a}
  m.X=[];m.par.forEach((q,i)=>{m.X[i]=q<0?m.O[i].slice():m.O[i].map((z,a)=>z+m.X[q][a])});m.kids=m.par.map((_,j)=>m.par.map((q,i)=>q===j?i:-1).filter(i=>i>=0));m.dsc=j=>[j,...m.kids[j].flatMap(m.dsc)];
  m.fr=new Int16Array(nj).fill(-1);m.free.forEach((j,i)=>m.fr[j]=i);m.gaits=['walk','trot','run'].filter(k=>m.clips[k]&&m.clips[k].v).map(k=>({k,v:m.clips[k].v})).sort((a,b)=>a.v-b.v);m.legs=[...new Set([...m.free,...Object.keys(m.limb).filter(k=>/^[HLFfhg]/.test(k)).flatMap(k=>m.dsc(m.limb[k][0]))])];m.stand=Object.keys(m.limb).filter(k=>/^[HLFfhg]/.test(k)).map(k=>{const c=m.limb[k],e=Math.max(2,c.length>3?c.length-2:c.length-1),D=(a,b)=>Math.hypot(...m.X[a].map((v,i)=>v-m.X[b][i]));return c.length<3?null:{t:c[c.length-1],a:c[e],h:c[0],k:c[1],len:D(c[0],c[1])+D(c[1],c[e]),H:m.dsc(c[0]),K:m.dsc(c[1]),A:m.dsc(c[e])}});m.feet=Object.keys(m.limb).filter(k=>/^[HLFfhg]/.test(k)).map(k=>m.limb[k][m.limb[k].length-1]);
  if(n==='snake')unstray(m);
  if(n==='cow'){const p2=p.slice(),L=new Uint8Array(nj);Object.values(m.limb).forEach(l=>m.dsc(l[0]).forEach(j=>L[j]=1));const w=welded(m),leg=i=>{let k=0;for(let q=0;q<4;q++)if(L[J[i*4+q]])k+=W[i*4+q];return k/255},nb=new Map();
    for(let i=0;i<v;i++)if(w[i]===i){const x=Math.abs(p[i*3]+.015),y=p[i*3+1],z=p[i*3+2];if(y<.61&&y>.2&&z<-.2&&(z>-.66&&x<.2&&leg(i)<.75||z>-.78&&x<.088))nb.set(i,[])}for(let i=0;i<m.i;i+=3)for(let e=0;e<3;e++){const x=w[I[i+e]],y=w[I[i+(e+1)%3]];if(nb.has(x))nb.get(x).push(y);if(nb.has(y))nb.get(y).push(x)}
    for(let t=0;t<200;t++)for(const [i,l] of nb){let x=0,y=0,z=0;for(const j of l){x+=p2[j*3];y+=p2[j*3+1];z+=p2[j*3+2]}const k=l.length||1;p2[i*3]=x/k;p2[i*3+1]=y/k;p2[i*3+2]=z/k}for(let i=0;i<v;i++)for(let e=0;e<3;e++)p2[i*3+e]=p2[w[i]*3+e];
    for(let i=0;i<v;i++)if(Math.abs(p[i*3]+.015)<.075&&p[i*3+1]<.43&&p[i*3+2]<-.45&&p[i*3+2]>-.7)p2.set([-.015,.72,-.55],i*3);
    const S=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};for(let i=0;i<v;i++){const x=p2[i*3]+.015,y=p2[i*3+1],z=p2[i*3+2],g=(c,d)=>Math.exp(-(((z-c)/d)**2)),t=1-leg(i)*S(.75,.5,y);p2[i*3]=x*(1+(.30*g(.3,.26)-.13*S(-.1,-.6,z))*t)-.015;p2[i*3+1]=y+(.15*g(.2,.24)*S(.55,1.1,y)-.07*g(.42,.2)*S(.75,.45,y)*(1-leg(i))-.05*S(-.2,-.7,z)*S(.6,1.1,y))*t}
    p.set(p2);N.set(smoothN(m,p2))}
  // a snake rests with its front reared up: "back" and "belly" have to follow the bend of the spine
  if(n==='snake'){const U=[],Z=new Float32Array(v);m.X.forEach((x,j)=>{const q=m.par[j],a=m.X[Math.max(0,q)],k=m.kids[j].slice().sort((p,q)=>m.dsc(q).length-m.dsc(p).length)[0],c=k===undefined?x:m.X[k],t=[0,1,2].map(e=>c[e]-a[e]),l=Math.hypot(...t)||1,u=q<0?[0,1,0]:U[q],d=(u[0]*t[0]+u[1]*t[1]+u[2]*t[2])/l/l,r=u.map((z,e)=>z-d*t[e]),h=Math.hypot(...r)||1;U[j]=r.map(z=>z/h)});
    for(let i=0;i<v;i++){const u=[0,0,0];for(let q=0;q<4;q++){const w=W[i*4+q],c=U[J[i*4+q]];if(w)for(let e=0;e<3;e++)u[e]+=c[e]*w}const l=Math.hypot(...u)||1;Z[i]=(N[i*3]*u[0]+N[i*3+1]*(u[1]-l)+N[i*3+2]*u[2])/l/127}const b=B(Z,1);at.push(['aZ',b]);m.geo.setAttribute('aZ',b);m.geo2.setAttribute('aZ',b)}
  return BST[n]=m}
// bodies nobody is using go first when memory runs short
function pruneBeasts(){const L=Object.values(BST).filter(m=>m.geo&&!m.used).sort((a,b)=>a.last-b.last),n=Object.values(BST).filter(m=>m.geo).length,max=LOWMEM?6:PHONE?9:TOP?34:16,old=performance.now()-2e4;for(let i=0;i<n-max&&i<L.length;i++){const m=L[i];if(m.last>old)break;[m.geo,m.geo2,...Object.values(m.subs),...Object.values(m.shelf||{}).flat()].forEach(g=>g&&g.dispose());m.tc.dispose();m.tn.dispose();delete BST[m.n]}}
// only the triangles carried by some joints (a second head, a fan of tails, a pair of wings)
function partOf(m,js,lite,other,clip){const k=(lite?'L':'')+(other?'!':'')+(clip?'c':'')+js.join();if(m.subs[k])return m.subs[k];const S=new Uint8Array(m.nj);js.forEach(j=>S[j]=1);const w=i=>{let s=0;for(let q=0;q<4;q++)if(S[m.si[i*4+q]])s+=m.sw[i*4+q];return s},I=lite?m.I2:m.I,o=[];for(let i=0;i<I.length;i+=3){const s=w(I[i])+w(I[i+1])+w(I[i+2]);if(clip&&clip(I[i]*3,m.pos))continue;if(other?s<200:s>60)o.push(I[i],I[i+1],I[i+2])}return m.subs[k]=m.mk(new Uint16Array(o))}

// ---- skin ----
const VNOISE=`float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// the colour of the coat at a spot of the resting body: main, back, belly, and its stripes, spots or blotches
const WIG=[1,1];
const COAT=`vec3 hide=mix(cB,cD,smoothstep(.0,.85,dz+(n1-.5)*.6));hide=mix(hide,cL,smoothstep(-.05,-.75,dz+(n2-.5)*.35));
float mk=0.;if(pat.x>.5&&pat.x<1.5)mk=smoothstep(.1,.5,sin(vR.z*pat.y*3.+(n1-.5)*5.+dz*1.2)-.2+dz*.3)*smoothstep(-.6,.1,dz);
else if(pat.x>1.5&&pat.x<2.5)mk=smoothstep(.56,.68,vn(vR*pat.y+pat.w*3.))*smoothstep(-.4,.3,dz);
else if(pat.x>2.5)mk=smoothstep(.42,.72,n1*.6+n2*.4+dz*.12);
hide=mix(hide,cP,mk*pat.z);`;
const DET={fur:['d_fur',2.9,.5,.34,1],scale:['d_scale',2.1,.7,.45,.8],wart:['d_wart',1.6,.85,.42,.85],plate:['d_plate',1.9,.8,.45,.8]};
function beastMat(m,c,o={}){
  const dt=DET[o.det||'fur'],K=x=>x&&x.isColor?x:col(x||'#808080'),cut=m.al==='cut';
  const M=new THREE.MeshStandardMaterial({skinning:true,roughness:o.rough??dt[4],metalness:m.al==='metal'||o.metal?1:0,side:THREE.DoubleSide,map:m.tc,alphaTest:cut?.42:0});
  const U=M.userData.u={tN:{value:m.tn},tD:{value:A[dt[0]]},dS:{value:new THREE.Vector4(dt[1]*(o.fine||1),dt[2],dt[3],o.wet||0)},cB:{value:K(c.c[0])},cD:{value:K(c.c[1])},cL:{value:K(c.c[2])},cP:{value:K(c.c[3])},cG:{value:K(c.gl)},rc:{value:new THREE.Vector4(c.k??.8,1/(m.lum||.2),c.sat??1,c.gain??1)},pat:{value:new THREE.Vector4(c.p||0,c.f||9,c.amt??.6,c.seed||1)},glo:{value:o.glow||0},fl:{value:new THREE.Color(0,0,0)},rimC:{value:AIR.g},sunV:SUNV,uT:WAVE,nS:{value:o.ns??1},uF:{value:c.even||0},nz4:{value:m.n==='cow'?new THREE.Vector4(...spots(m).nose,.2):new THREE.Vector4(0,-9,0,.01)}};
  M.onBeforeCompile=s=>{Object.assign(s.uniforms,U);nearCut(s,M);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aC;attribute float aZ;varying float vZ;varying vec4 vC;varying vec3 vR,vBN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvC=aC;vZ=aZ;vR=position;vBN=normal;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vC;varying float vZ;varying vec3 vR,vBN;uniform sampler2D tN,tD;uniform vec3 cB,cD,cL,cP,cG,fl,sunV,rimC;uniform vec4 dS,rc,pat;uniform float glo,uT,nS,uF;uniform vec4 nz4;float dh,xA,rL;vec3 gB,sN;
${VNOISE}`)
    .replace('#include <map_fragment>',`vec4 tx=mapTexelToLinear(texture2D(map,vUv));xA=tx.a;sN=texture2D(tN,vUv).xyz;
float dz=normalize(vBN).y+vZ,n1=vn(vR*3.1+pat.w),n2=vn(vR*9.+pat.w*2.);
{vec3 bw=pow(abs(normalize(vBN)),vec3(5.));bw/=bw.x+bw.y+bw.z;vec3 dp=vR*dS.x;vec3 dX=mix(texture2D(tD,dp.zy).rgb,texture2D(tD,dp.yz).grb,vC.w),dY=texture2D(tD,dp.zx).rgb,dZ=texture2D(tD,dp.yx).rgb;dh=dX.b*bw.x+dY.b*bw.y+dZ.b*bw.z;dX=dX*2.-1.;dY=dY*2.-1.;dZ=dZ*2.-1.;gB=vec3(0.,dX.y,dX.x)*bw.x+vec3(dY.y,0.,dY.x)*bw.y+vec3(dZ.y,dZ.x,0.)*bw.z;}
rL=clamp(dot(tx.rgb,vec3(.3,.59,.11))*rc.y,0.,4.);rL=mix(rL,.62+.3*min(rL,1.4),uF*vC.y);
${COAT}vec3 rcd=hide*pow(rL,.85);
// the painting keeps its own small colour changes under the new coat
vec3 ow=tx.rgb*rc.y;ow=ow/max(dot(ow,vec3(.3,.59,.11)),.02);rcd*=mix(vec3(1.),clamp(ow,.4,2.2),.28*(1.-uF));
float kp=vC.y;vec3 body=mix(tx.rgb,rcd,rc.x*kp);{float lm=dot(body,vec3(.3,.59,.11));body=max(mix(vec3(lm),body,rc.z),vec3(.003))*mix(1.,rc.w,kp);}
float mo=smoothstep(.28,.72,vn(vR*2.3+pat.w*5.)*.6+n2*.4);body*=mix(vec3(1.),mix(vec3(.80,.81,.90),vec3(1.16,1.1,1.),mo),kp);
body*=mix(1.,mix(1.-dS.z,1.16,smoothstep(.06,.55,dh)),kp);
// a dark, wet nose
float wn=smoothstep(nz4.w,nz4.w*.45,distance(vR,nz4.xyz)+(n2-.5)*.07);body=mix(body,vec3(.035,.028,.03)*(.7+dh),wn*.93);
diffuseColor=vec4(body*mix(.3,1.,vC.x),${cut?'xA':'1.'});`)
    .replace('#include <roughnessmap_fragment>',`float roughnessFactor=clamp(mix(sN.z*roughness+.06,roughness,.25)*mix(1.12,.86,dh),.08,1.);roughnessFactor=mix(mix(roughnessFactor,.2,dS.w),.3,wn);`)
    .replace('#include <metalnessmap_fragment>',`float metalnessFactor=${m.al==='metal'?'(1.-xA)*.85':o.metal?o.metal.toFixed(2)+'*vC.y':'0.'};`)
    .replace('#include <normal_fragment_maps>',`{vec3 mN=vec3((sN.xy*2.-1.)*nS,0.);mN.z=sqrt(max(.06,1.-dot(mN.xy,mN.xy)));vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vUv),s1=dFdy(vUv);vec3 Nn=normal,p1=cross(q1,Nn),p0=cross(Nn,q0);vec3 Tt=p1*s0.x+p0*s1.x,Bt=p1*s0.y+p0*s1.y;float dt=max(dot(Tt,Tt),dot(Bt,Bt));float sc=dt==0.?0.:faceDirection*inversesqrt(dt);normal=normalize(Tt*(mN.x*sc)+Bt*(mN.y*sc)+Nn*mN.z);}
{vec3 P=-vViewPosition,sx=dFdx(P),sy=dFdy(P),bx=dFdx(vR),by=dFdy(vR);vec2 dH=vec2(dot(gB,bx),dot(gB,by))*dS.y*vC.y*length(sx)/max(length(bx),1e-6);vec3 R1=cross(sy,normal),R2=cross(normal,sx);float dt=dot(sx,R1)*faceDirection;normal=normalize(abs(dt)*normal-sign(dt)*(dH.x*R1+dH.y*R2));}`)
    .replace('#include <emissivemap_fragment>',`float fr=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);
totalEmissiveRadiance+=diffuseColor.rgb*(.10+.62*pow(max(dot(normal,vec3(-.42,.52,.744)),0.),1.3))*.85*mix(1.,.38,smoothstep(.12,.6,dot(diffuseColor.rgb,vec3(.3,.59,.11))))*mix(.45,1.,vC.x)+fl*(.22+2.4*fr)+rimC*fr*smoothstep(-.45,.6,dot(normal,sunV))*(.10+diffuseColor.rgb*1.3)*vC.x;
totalEmissiveRadiance+=diffuseColor.rgb*vC.z*pow(max(dot(-normal,sunV),0.),1.2)*1.1;
${m.al==='glow'?'totalEmissiveRadiance+=mix(tx.rgb*1.6,cG*(.35+rL),.72)*(1.-xA)*(.8+.35*sin(uT*2.4+vR.z*4.))*(.7+glo);':''}
if(glo>0.){float ck=smoothstep(.34,.06,dh)*smoothstep(.44,.66,n1*.65+n2*.35)*1.3,pu=.65+.35*sin(uT*2.6+vR.z*4.-n1*6.);totalEmissiveRadiance+=cG*glo*vC.y*(ck*pu*smoothstep(-.9,.3,dz)+fr*.32*vC.x);}`)};
  M.customProgramCacheKey=()=>'bst'+m.al+(o.metal||0);return M}

// ---- fur ----
// Real depth: the body is drawn a few more times, each copy a little further out, and only the hairs stay.
// How long the hair is at every spot is worked out once per body: short on the face and legs, long on the chest, the tail and the mane.
const FURMAX=.3,FURN=()=>LOWMEM?6:PHONE?11:ULTRA?38:TOP?28:18;
const strandTex=()=>{if(A.strand)return A.strand;const n=256,h=new Uint8Array(n*n*4);let sd=5;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};for(let k=0;k<2500;k++){const x=R()*n,y=R()*n,L=.42+.58*R(),r=2.3+1.9*R(),c=R()*255|0,q=Math.ceil(r);for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++){const X=Math.floor(x)+i,Y=Math.floor(y)+j,d=Math.hypot(X+.5-x,Y+.5-y)/r;if(d>=1)continue;const v=255*L*(1-d*d*.92),a=((Y+n)%n*n+(X+n)%n)*4;if(v>h[a]){h[a]=v;h[a+1]=c;h[a+3]=255}}}
  const t=new THREE.DataTexture(h,n,n,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=LOWMEM?1:TOP?16:4;t.needsUpdate=true;return A.strand=t};
// neighbours share their value, so hair length never jumps
function evenOut(m,f,n){const w=welded(m),I=m.I,a=new Float32Array(m.v),c=new Float32Array(m.v);for(let i=0;i<m.v;i++)if(w[i]!==i)f[w[i]]=Math.min(f[w[i]],f[i]);for(let k=0;k<n;k++){a.fill(0);c.fill(0);for(let i=0;i<I.length;i+=3)for(let e=0;e<3;e++){const x=w[I[i+e]],y=w[I[i+(e+1)%3]];a[x]+=f[y];a[y]+=f[x];c[x]++;c[y]++}for(let i=0;i<m.v;i++)if(w[i]===i&&c[i])f[i]=f[i]*.4+.6*a[i]/c[i]}for(let i=0;i<m.v;i++)f[i]=f[w[i]];return f}
function furLen(m,key,o,more){const K='f'+key;if(m.furs&&m.furs[K])return m.furs[K];const {S,pos:P,nor:N,col:C}=m,sp=spots(m),ns=sp.nose,W=js=>WAY(m,js),hd=W(m.dsc(S.head)),nk=W((S.neck||[]).flatMap(j=>m.dsc(j)).filter(j=>!m.dsc(S.head).includes(j))),tl=W((S.tail||[]).filter(j=>!S.spine.includes(j)).flatMap(m.dsc)),L=Object.values(m.limb),lo=W(L.flatMap(l=>m.dsc(l[Math.min(2,l.length-1)]))),up=W(L.flatMap(l=>m.dsc(l[0]))),f=new Float32Array(m.v),st=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},zs=m.X[S.spine[S.spine.length-1]][2];
  for(let i=0;i<m.v;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],ny=N[i*3+1]/127,h=hd(i),leg=up(i);let l=o.l*(1+(o.chest||1)*nk(i)-nk(i))*(1+((o.tail||1)-1)*tl(i));l*=1-h*(1-st(o.nz||.10,o.nz?o.nz*2.6:.34,Math.hypot(x-ns[0],y-ns[1],z-ns[2]))*(o.fc||.8)-(o.nz?.02:.08));l*=1-.62*lo(i)*(o.leg?1-o.leg:1);if(m.n!=='brute'&&m.n!=='mino')l*=st(.03,.1,y);l*=1+.35*st(.3,-.8,ny)*(1-leg)*(1-h);if(o.front)l*=1+(o.front-1)*st(zs-.32,zs+.02,z)*(1-h*.6)*(1-leg*.6);if(o.back)l+=o.back*st(.55,.95,ny)*st(.12,.0,Math.abs(x))*(1-leg)*(1-h*.7);
    if(more)for(const q of more)l=Math.max(l,q.len*clamp(q.sel(x,y,z,N[i*3]/127,ny,N[i*3+2]/127,i),0,1));
    if(h>.4&&(o.top&&y>o.top||o.horn&&Math.abs(x)>o.horn&&y>m.X[S.head][1]))l=0;
    if(o.e)l*=st(o.e[2]*1.05,o.e[2]*2.6,Math.hypot(y-o.e[1],z-o.e[0])+(h<.3?1:0));
    l*=st(.35,.75,C[i*4+1]/255)*(1-.75*st(.35,.8,C[i*4+2]/255)*h);f[i]=l}
  evenOut(m,f,4);const u=new Uint8Array(m.v);for(let i=0;i<m.v;i++)u[i]=clamp(f[i]/FURMAX,0,1)*255;return (m.furs=m.furs||{})[K]=new THREE.BufferAttribute(u,1,true)}
// one instanced copy of a body part; they go back on a shelf when their creature leaves
let furIx=null;function shellGeo(g,fl,m){const k='s'+g.id+'_'+fl.uid,P=(m.shelf=m.shelf||{})[k]=m.shelf[k]||[];if(P.length)return P.pop();const q=new THREE.InstancedBufferGeometry();for(const a in g.attributes)q.setAttribute(a,g.attributes[a]);q.setAttribute('aL',fl);q.setAttribute('aI',furIx=furIx||new THREE.InstancedBufferAttribute(new Float32Array(24).map((_,i)=>i),1));q.setIndex(g.index);q.boundingSphere=g.boundingSphere;q.shelf=P;return q}
let furId=0;
function furMat(m,body,o={}){const M=new THREE.MeshLambertMaterial({skinning:true,map:m.tc}),B=body.userData.u,U=M.userData.u={tS:{value:strandTex()},fN:{value:8},fS:{value:o.fine||3.3},cT:{value:o.tip?col(o.tip):new THREE.Color(1,1,1)},tK:{value:o.tip?o.tipK??.6:0},mv:{value:o.mv||new THREE.Vector3()}};for(const k of['cB','cD','cL','cP','cG','rc','pat','glo','fl','rimC','sunV','uT','uF'])U[k]=B[k];
  M.onBeforeCompile=s=>{Object.assign(s.uniforms,U);nearCut(s,M);
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
attribute float aL,aI;attribute vec4 aC;varying vec3 vR,vBN,vHc,vLt;varying vec4 vF;uniform vec3 cB,cD,cL,cP,sunV;uniform vec3 mv;uniform vec4 pat;uniform float fN,uT;
${VNOISE}`).replace('#include <begin_vertex>',`#include <begin_vertex>
vR=position;vBN=normal;float fl_=aL*${FURMAX.toFixed(2)},ft=(fN-aI)/fN,dz=normal.y,n1=vn(position*3.1+pat.w),n2=vn(position*9.+pat.w*2.);${COAT}
vHc=hide*mix(vec3(.84,.85,.92),vec3(1.12,1.08,1.),smoothstep(.28,.72,vn(position*2.3+pat.w*5.)*.6+n2*.4));vF=vec4(ft,fl_,aC.x,aC.y);
{vec3 fd=vec3(sin(position.z*31.+position.y*17.)*.25,-.55+.3*n1,-1.+.3*n2);fd-=normal*dot(fd,normal);transformed+=normal*(fl_*ft*(1.-.28*ft))+fd*(fl_*ft*ft*.62)+vec3(sin(uT*1.6+position.z*5.+position.y*3.),0.,cos(uT*1.3+position.y*5.))*(fl_*ft*ft*.08)+(mv-normal*min(0.,dot(mv,normal)))*(fl_*ft*ft);}`)
     .replace('#include <lights_lambert_vertex>',`#include <lights_lambert_vertex>
{vec3 fNn=normalize(transformedNormal),fV=normalize(-mvPosition.xyz);float fr=1.-max(dot(fNn,fV),0.);vLt=vec3((.12+.62*pow(max(dot(fNn,vec3(-.42,.52,.744)),0.),1.3))*.85,fr*fr*smoothstep(-.5,.6,dot(fNn,sunV)),max(0.,(dot(fNn,sunV)+.5)/1.5-max(dot(fNn,sunV),0.)));}`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vR,vBN,vHc,vLt;varying vec4 vF;uniform sampler2D tS;uniform vec3 fl,rimC,cG,cT;uniform vec4 rc;uniform float fS,uF,glo,tK;`)
     .replace('#include <map_fragment>',`if(vF.y<.0035)discard;vec3 dp=vR*fS,gx=dFdx(dp),gy=dFdy(dp),an=abs(vBN);vec4 hr=an.x>an.y&&an.x>an.z?texture2DGradEXT(tS,dp.zy,gx.zy,gy.zy):an.y>an.z?texture2DGradEXT(tS,dp.zx+.37,gx.zx,gy.zx):texture2DGradEXT(tS,dp.yx+.71,gx.yx,gy.yx);
if(vF.x>hr.r*1.12+.03)discard;vec3 tx=mapTexelToLinear(texture2D(map,vUv)).rgb;float rL=clamp(dot(tx,vec3(.3,.59,.11))*rc.y,0.,4.);rL=mix(rL,.62+.3*min(rL,1.4),uF*vF.w);
vec3 rcd=vHc*pow(rL,.85),ow=tx*rc.y;ow=ow/max(dot(ow,vec3(.3,.59,.11)),.02);rcd*=mix(vec3(1.),clamp(ow,.4,2.2),.28*(1.-uF));vec3 body=mix(tx,rcd,rc.x*vF.w);{float lm=dot(body,vec3(.3,.59,.11));body=max(mix(vec3(lm),body,rc.z),vec3(.003))*mix(1.,rc.w,vF.w);}
float dpth=smoothstep(.0,.09,vF.y);body=mix(body,cT*(.55+.45*min(rL,1.6)),tK*dpth);body*=mix(mix(.62,.30,dpth),mix(1.1,1.22,dpth),vF.x)*(.80+.42*hr.g);diffuseColor.rgb=body*mix(.4,1.,vF.z);`)
     .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=diffuseColor.rgb*vLt.x*mix(.5,1.,vF.z)+fl*(.22+2.2*vF.x)+rimC*vLt.y*vF.x*(.10+diffuseColor.rgb*1.5)*vF.z+diffuseColor.rgb*vLt.z*vF.x*.8+cG*glo*vLt.y*vF.x*.25;`)};
  M.customProgramCacheKey=()=>'fur';return M}

// ---- the pose machine ----
// blades of hair or feathers planted where sel() says, lying along the body
function tufts(m,key,sel,n,o){const K='t'+key;if(m.subs[K])return m.subs[K];const P=m.pos,N=m.nor;if(!m.area){const a=m.area=new Float32Array(m.v),I=m.I;for(let i=0;i<I.length;i+=3){const x=I[i]*3,y=I[i+1]*3,z=I[i+2]*3,ux=P[y]-P[x],uy=P[y+1]-P[x+1],uz=P[y+2]-P[x+2],vx=P[z]-P[x],vy=P[z+1]-P[x+1],vz=P[z+2]-P[x+2],A=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);a[I[i]]+=A;a[I[i+1]]+=A;a[I[i+2]]+=A}}const cum=[],id=[];let t=0,sd=7;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};for(let i=0;i<m.v;i++){const w=sel(P[i*3],P[i*3+1],P[i*3+2],N[i*3]/127,N[i*3+1]/127,N[i*3+2]/127,i);if(w>0){t+=w*(m.area[i]+1e-6);cum.push(t);id.push(i)}}
  const p=[],q=[],u=[],ji=[],w=[],c=[],I=[],a=new THREE.Vector3(),b=new THREE.Vector3(),d=new THREE.Vector3(),e=new THREE.Vector3(),f=new THREE.Vector3(...(o.flow||[0,-.45,-1])).normalize();
  for(let k=0;k<n&&id.length;k++){const r=R()*t;let lo=0,hi=cum.length-1;while(lo<hi){const z=lo+hi>>1;cum[z]<r?lo=z+1:hi=z}const i=id[lo];a.set(P[i*3],P[i*3+1],P[i*3+2]);b.set(N[i*3],N[i*3+1],N[i*3+2]).normalize();const ja=o.spread??.03;a.x+=(R()-.5)*ja;a.y+=(R()-.5)*ja;a.z+=(R()-.5)*ja;
    const L=o.len*(.6+.7*R())*(o.size?o.size(a.x,a.y,a.z):1),W=L*(o.wide||.2)*(.8+.5*R());d.copy(f);if(!o.leaf&&!o.hard)d.x+=(R()-.5)*.6,d.y+=(R()-.5)*.3,d.z+=(R()-.5)*.4;d.addScaledVector(b,-d.dot(b)*.7).normalize();e.crossVectors(b,d).normalize();const lift=(o.lift??.45)*(.7+.6*R()),rr=R(),base=p.length/3,sg=o.seg||3,tw=(R()-.5)*.9,sh=.75+.5*R();e.addScaledVector(b,tw).normalize();
    for(let s=0;s<=sg;s++){const x=s/sg,wd=W*(o.leaf?Math.sin(Math.PI*(.12+.88*x)*.98)*.9+.06:o.hard?Math.pow(1-x,.8)+.01:(1+.35*x)*(1-.35*x*x)),h=L*(x*(1-lift*.0)),y=Math.sin(x*Math.PI*.62)*L*lift-.015*(1-x),dr=(o.drop||0)*x*x*L;for(const z of s<sg||!o.leaf&&!o.hard?[-1,0,1]:[0]){p.push(a.x+d.x*h+b.x*y+e.x*z*wd,a.y+d.y*h+b.y*y+e.y*z*wd-dr,a.z+d.z*h+b.z*y+e.z*z*wd);if(z===0){p[p.length-3]+=b.x*wd*.45;p[p.length-2]+=b.y*wd*.45;p[p.length-1]+=b.z*wd*(o.hard?1.1:.45)}{const nw=o.leaf||o.hard?.8:.34;q.push(b.x+e.x*z*nw,b.y+e.y*z*nw,b.z+e.z*z*nw)}u.push(z*.5+.5,x);c.push(sh*(.4+.68*x),x,rr,o.leaf?.33:o.hard?.66:1);for(let v=0;v<4;v++){ji.push(m.si[i*4+v]);w.push(m.sw[i*4+v])}}}
    for(let s=0;s<sg;s++){const A=base+s*3,B=A+3;if(s<sg-1||!o.leaf&&!o.hard)I.push(A,A+1,B,B,A+1,B+1,A+1,A+2,B+1,B+1,A+2,B+2);else I.push(A,A+1,B,A+1,A+2,B)}}
  const g=new THREE.BufferGeometry(),at=(k,x,s,T=Float32Array,z)=>g.setAttribute(k,new THREE.BufferAttribute(new T(x),s,z));at('position',p,3);at('normal',q,3);at('uv',u,2);at('skinIndex',ji,4,Uint8Array);at('skinWeight',w,4,Uint8Array,true);at('aH',c,4);g.setIndex(I);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),3.6);return m.subs[K]=g}
// four painted locks of hair side by side: many fine strands that meet in a point
const lockTex=()=>{if(A.locks)return A.locks;const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');let sd=9;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};x.fillStyle='#000';x.fillRect(0,0,512,256);x.lineCap='round';for(let v=0;v<4;v++){const tip=64+(R()-.5)*36,sw=(R()-.5)*50;for(let i=0;i<120;i++){const e=i/119,a=10+108*R(),g=92+e*150*(.55+.45*R())|0,y1=256*(.52+.48*Math.sqrt(R())),k=.35+.65*(1-Math.abs(a-64)/64),m=y1*.5;x.strokeStyle=`rgb(${g},${g},${g})`;for(let s=0;s<7;s++){const t0=s/7,t1=(s+1)/7,f=t=>{const u=1-t,X=u*u*a+2*u*t*(a+sw*.6)+t*t*(tip+(a-64)*.34+sw*.2);return [v*128+clamp(X,3,125),t*y1]},[X0,Y0]=f(t0),[X1,Y1]=f(t1);x.lineWidth=Math.max(.45,(2.5-2.1*t1)*(.7+.5*k));x.beginPath();x.moveTo(X0,Y0);x.lineTo(X1,Y1);x.stroke()}}}
  const t=new THREE.CanvasTexture(c);t.flipY=false;t.anisotropy=LOWMEM?1:TOP?16:4;return A.locks=t};
function tuftMat(c0,c1,gl='#000',gk=0,mv=new THREE.Vector3()){const M=new THREE.MeshStandardMaterial({skinning:true,roughness:.62,side:2}),U=M.userData.u={cA:{value:col(c0)},cE:{value:col(c1)},cG:{value:col(gl)},glo:{value:gk},fl:{value:new THREE.Color(0,0,0)},rimC:{value:AIR.g},sunV:SUNV,uT:WAVE,tL:{value:lockTex()},mv:{value:mv}};M.onBeforeCompile=s=>{Object.assign(s.uniforms,U);nearCut(s,M);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aH;varying vec4 vH;varying vec2 vU2;uniform float uT;uniform vec3 mv;').replace('#include <begin_vertex>','#include <begin_vertex>\nvH=aH;vU2=uv;transformed+=vec3(sin(uT*1.7+aH.z*9.+position.z*3.),.4*sin(uT*2.3+aH.z*7.),cos(uT*1.3+aH.z*5.))*.018*aH.y*aH.y+(mv-normalize(normal)*min(0.,dot(mv,normalize(normal))))*(.11*aH.y*aH.y*step(.8,aH.w));');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vH;varying vec2 vU2;uniform vec3 cA,cE,cG,fl,rimC,sunV;uniform float glo,uT;uniform sampler2D tL;float hK=0.;').replace('#include <color_fragment>',`float yy=vH.y,sd=vH.x;if(vH.w>.8){float q=texture2D(tL,vec2((floor(vH.z*3.99)+clamp(vU2.x,.02,.98))*.25,yy*.985+.004)).r;float gp=texture2D(tL,vec2(fract(vU2.x*.37+vH.z*3.1),yy*.55+.02)).r;if(q<.2||gp<mix(.0,.5,smoothstep(.25,.95,yy)))discard;hK=smoothstep(.22,.92,q);sd*=.60+.66*hK;}
else if(vH.w<.5){float e=abs(vU2.x-.5)*2.,bb=yy*46.-e*9.+vH.z*20.,nt=fract(sin(floor(bb/4.)*17.3+vH.z*91.)*43.7);if(e>.93-.42*nt*smoothstep(.62,.98,fract(bb/4.))-.10*smoothstep(.3,.7,abs(fract(bb)-.5)*2.))discard;sd*=mix(1.12,.88+.12*sin(bb*6.283),smoothstep(.04,.1,e))*mix(.62,1.05,smoothstep(.0,.55,yy))*(1.-.18*smoothstep(.6,1.,e));}else sd*=.8+.3*smoothstep(0.,.5,abs(vU2.x-.5)*2.);diffuseColor.rgb=mix(cA,cE,smoothstep(.1,1.,yy+(vH.z-.5)*.5))*sd*(vH.w>.8?.9+.2*vH.z:.8+.42*vH.z);`).replace('#include <emissivemap_fragment>',`float fr=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);totalEmissiveRadiance+=diffuseColor.rgb*(.12+.6*pow(max(dot(normal,vec3(-.42,.52,.744)),0.),1.3))*.85+fl+rimC*fr*smoothstep(-.45,.6,dot(normal,sunV))*(.08+diffuseColor.rgb)+cG*glo*smoothstep(.45,1.,vH.y)*(.7+.3*sin(uT*3.+vH.z*20.));
// the soft band of shine that runs across combed hair, and sun shining through the tips
if(vH.w>.8){vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition),T=normalize(q1*dFdx(vU2.y)+q0*dFdy(vU2.y)+1e-5),hv=normalize(sunV+normalize(vViewPosition));vec3 Tt=normalize(q0*dFdy(vU2.x)-q1*dFdx(vU2.x)+normal*(hK-.5)*.5+1e-5);float td=dot(Tt,hv);totalEmissiveRadiance+=(diffuseColor.rgb*.9+.03)*pow(max(0.,1.-td*td),14.)*max(0.,dot(normal,sunV)*.7+.3)*hK*.55+diffuseColor.rgb*max(0.,-dot(normal,sunV))*yy*.35;}`)};M.customProgramCacheKey=()=>'tuft3';return M}
// whatever comes too close to the camera melts away, so a wing or a tail never blocks your view
// Every creature material: fades right in front of the camera, and can crumble to dust (dzA: direction and how much, dzC: middle, dzK: colour of the glowing edge).
const NODUST={dzA:{value:new THREE.Vector4(0,0,0,0)},dzC:{value:new THREE.Vector3()},dzK:{value:new THREE.Color()}};
const nearCut=(s,M)=>{Object.assign(s.uniforms,M.userData.dust||NODUST,{dJ:DOTS});s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 dzP;').replace('#include <project_vertex>','#include <project_vertex>\ndzP=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 dzP;uniform float dJ;uniform vec4 dzA;uniform vec3 dzC,dzK;float dzN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);
#define DH(o) fract(sin(dot(i+o,vec3(12.99,78.23,37.72)))*43758.5)
return mix(mix(mix(DH(e.xxx),DH(e.yxx),f.x),mix(DH(e.xyx),DH(e.yyx),f.x),f.y),mix(mix(DH(e.xxy),DH(e.yxy),f.x),mix(DH(e.xyy),DH(e.yyy),f.x),f.y),f.z);}`)
  .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
{float nd=1./gl_FragCoord.w;if(nd<2.6&&fract(52.9829189*fract(dot(gl_FragCoord.xy+dJ,vec2(.06711056,.00583715))))>smoothstep(1.1,2.6,nd))discard;}
float dzE=9.;if(dzA.w>0.){vec3 q=dzP-dzC;float k=length(dzA.xyz)*25.;dzE=clamp(dot(q,dzA.xyz)+.5,0.,1.)*.62+(dzN(q*k)*.6+dzN(q*k*2.9)*.4)*.38-dzA.w;if(dzE<0.)discard;}`)
  .replace('#include <tonemapping_fragment>',`if(dzE<1.){float e=smoothstep(.055,0.,dzE);gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*.16+.01,smoothstep(.20,.03,dzE))+dzK*e*e*2.6;}
#include <tonemapping_fragment>`)};
// its shadow thins out together with it
const dustDepth=u=>{const m=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,skinning:true});m.onBeforeCompile=s=>{s.uniforms.dzA=u.dzA;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec4 dzA;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(dzA.w>0.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<dzA.w)discard;')};m.customProgramCacheKey=()=>'dzdepth';return m};
class Beast{
  constructor(m,mats,o={}){this.m=m;const n=m.nj;m.used++;this.q=new Float32Array(n*4);this.x=new Float32Array(m.free.length*3);this.off=new Float32Array(n*4);this.ox=new Float32Array(m.free.length*3);for(let j=0;j<n;j++)this.off[j*4+3]=this.q[j*4+3]=1;this.ow=0;this.od=.25;
    this.add=new Float32Array(n*3);this.sk=new Float32Array(n).fill(1);this.G=new THREE.Group();this.lod=0;this.cur=null;this.t=0;this.act=null;this.skins=[];this.held=[];this.foot=new Uint8Array(m.feet.length);this.mat=mats;
    for(const [j,s] of o.scale||[])this.sk[j]=s;
    const hide=this.gone=o.hide||[],only=o.only;this.ice=o.freeze;this.main=this.skin(only?partOf(m,only,0,0,o.clip):hide.length?partOf(m,hide,0,1):m.geo,only?partOf(m,only,1,0,o.clip):hide.length?partOf(m,hide,1,1):m.geo2,mats)}
  // extra hair, bristles or feathers that move with the same joints
  worn(g,mat){const M=new THREE.SkinnedMesh(g,mat);M.bindMode='detached';M.skeleton=this.main.M.skeleton;M.castShadow=!PHONE;M.receiveShadow=true;this.G.add(M);(this.wear=this.wear||[]).push(M);return M}
  // fur over every drawn part: fl = hair length per point, mt = its material
  furry(fl,mt){this.furM=mt;this.furL=fl;if(!fl.uid)fl.uid=++furId;this.furN=FURN();for(const S of this.skins)this.coat(S)}
  coat(S){const M=S.F=new THREE.SkinnedMesh(shellGeo(LOWMEM?S.g2:S.g,this.furL,this.m),this.furM);M.bindMode='detached';M.skeleton=S.M.skeleton;M.receiveShadow=true;M.castShadow=false;M.renderOrder=1;this.G.add(M);this.fluff(this.furU||1)}
  // fewer layers when it is small on the screen
  fluff(k){this.furU=k;const n=k<.12?0:Math.max(4,Math.round(this.furN*Math.min(1,k)));this.furM.userData.u.fN.value=Math.max(1,n);for(const S of this.skins)if(S.F){S.F.visible=n>0;S.F.geometry.instanceCount=n}}
  // one drawn copy of the body (or of a part of it) with its own joint sheet
  skin(g,g2,mat,x){const n=this.m.nj,s=Math.max(4,THREE.MathUtils.ceilPowerOfTwo(Math.sqrt(n*4))),B=new Float32Array(s*s*4),t=new THREE.DataTexture(B,s,s,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;const M=new THREE.SkinnedMesh(g,mat);M.bindMode='detached';M.skeleton={bones:{length:n},boneMatrices:B,boneTexture:t,boneTextureSize:s,frame:-1,update(){},dispose(){t.dispose()}};M.castShadow=true;M.receiveShadow=true;this.G.add(M);
    const S={M,B,t,g,g2,W:new Float32Array(n*8),q:x?new Float32Array(n*4):null,x};this.skins.push(S);if(this.furM)this.coat(S);return S}
  // a copy of some joints' part, turned away at its root: x={root,yaw,pitch,roll,move,scale,lag}
  extra(x){const m=this.m,js=m.dsc(x.root).filter(j=>!this.gone.includes(j));x.set=new Uint8Array(m.nj);js.forEach(j=>x.set[j]=1);x.k=[...(x.chain||[x.root])];return this.skin(partOf(m,js,0),partOf(m,js,1),x.mat||this.mat,x)}
  hold(obj,j,p,S=this.main){obj.matrixAutoUpdate=false;this.G.add(obj);this.held.push({o:obj,j,p,S,L:obj.matrix.clone().compose(obj.position,obj.quaternion,obj.scale)});return obj}
  has(k){return !!this.m.clips[k]}
  sample(c,t,q,x){const n=this.m.nj*4,F=c.f,f=c.l?((t/c.d%1+1)%1)*(F-1):Math.min(Math.max(t/c.d,0),1)*(F-1),i=Math.min(f|0,F-2),u=(f-i)/8191,w=(1-f+i)/8191,a=i*n,b=a+n,Q=c.q;for(let j=0;j<n;j++)q[j]=Q[a+j]*w+Q[b+j]*u;
    if(x){const k=x.length,X=c.x,a2=i*k,z=f-i;for(let j=0;j<k;j++)x[j]=X[a2+j]*(1-z)+X[a2+k+j]*z}}
  // remember the gap between the old pose and the new one, then let it melt away: no pops, one pose per frame
  melt(d){this.od=d;this.fresh=1}
  play(k,o={}){const c=this.m.clips[k];if(!c)return false;const h=c.h||c.d*.4,at=o.at||h;this.act={k,c,h,at,t:0,over:o.over,w:0,hold:o.hold||0};this.melt(o.fade||Math.min(.16,at*.4));return true}
  when(a){const {h,at,t}=a;if(t>=at){const r=t-at;return r<a.hold?h+.035*Math.sin(r*17)*Math.min(1,(a.hold-r)*5):h+r-a.hold}if(at<=h)return h-(at-t)*Math.min(h/at,2.6);const s=h*.3,L=h-s,A=at-s;if(t>A)return h-(at-t);return L*(1-Math.pow(1-t/A,A/L))}
  tick(dt,s){const m=this.m,n=m.nj,q=this.q,A=this.act;let c=m.clips[s.clip]||m.clips.idle;
    if(this.cur!==c){if(this.cur){if(!A||A.over)this.melt(s.fade||.28);this.t=this.t/this.cur.d%1*c.d}this.cur=c}
    this.t+=dt*(s.rate??1);let act=null;
    if(A){A.t+=dt;A.ct=this.when(A);if(A.ct>=A.c.d&&!A.c.o){this.act=null;this.melt(.3)}else act=A}
    if(act&&!act.over){this.sample(act.c,act.ct,q,this.x);
      // it bites and roars with its upper body, but as long as it moves its legs keep walking: nothing glides
      if(s.step>.02){const T=this.tmp=this.tmp||new Float32Array(n*4),Y=this.tx=this.tx||new Float32Array(this.x.length),L=m.legs,w=s.step;this.sample(c,this.t,T,Y);for(let i=0;i<L.length;i++){const a=L[i]*4,g=q[a]*T[a]+q[a+1]*T[a+1]+q[a+2]*T[a+2]+q[a+3]*T[a+3]<0?-w:w;for(let e=0;e<4;e++)q[a+e]=q[a+e]*(1-w)+T[a+e]*g}for(let i=0;i<Y.length;i++)this.x[i]+=(Y[i]-this.x[i])*w}}else{this.sample(c,this.t,q,this.x);if(act){const T=this.tmp=this.tmp||new Float32Array(n*4);this.sample(act.c,act.ct,T,null);const k=m.upper;for(let i=0;i<k.length;i++){const a=k[i]*4;for(let e=0;e<4;e++)q[a+e]=T[a+e]}}}
    if(this.ice){for(const j of this.ice){const a=j*4;q[a]=q[a+1]=q[a+2]=0;q[a+3]=1}this.x.fill(0);if(this.iceQ)for(let e=0;e<4;e++)q[e]=this.iceQ[e]}
    const off=this.off,last=this.last||(this.last=q.slice()),lx=this.lx||(this.lx=this.x.slice());
    if(this.fresh){this.fresh=0;this.ow=1;for(let j=0;j<n;j++){const i=j*4;let ax=last[i],ay=last[i+1],az=last[i+2],aw=last[i+3],bx=-q[i],by=-q[i+1],bz=-q[i+2],bw=q[i+3];const l=1/Math.hypot(bx,by,bz,bw)||1;bx*=l;by*=l;bz*=l;bw*=l;let x=aw*bx+ax*bw+ay*bz-az*by,y=aw*by-ax*bz+ay*bw+az*bx,z=aw*bz+ax*by-ay*bx+az*bw,w=aw*bw-ax*bx-ay*by-az*bz;if(w<0){x=-x;y=-y;z=-z;w=-w}off[i]=x;off[i+1]=y;off[i+2]=z;off[i+3]=w}for(let i=0;i<lx.length;i++)this.ox[i]=lx[i]-this.x[i]}
    else if(this.ow>0)this.ow=Math.max(0,this.ow-dt/this.od);
    const u=this.ow,k=u*u*u*(u*(u*6-15)+10);
    for(let j=0;j<n;j++){const i=j*4;let bx=q[i],by=q[i+1],bz=q[i+2],bw=q[i+3];if(k>0){const ax=off[i]*k,ay=off[i+1]*k,az=off[i+2]*k,aw=1+(off[i+3]-1)*k;const x=aw*bx+ax*bw+ay*bz-az*by,y=aw*by-ax*bz+ay*bw+az*bx,z=aw*bz+ax*by-ay*bx+az*bw,w=aw*bw-ax*bx-ay*by-az*bz;bx=x;by=y;bz=z;bw=w}const l=1/Math.sqrt(bx*bx+by*by+bz*bz+bw*bw);last[i]=q[i]=bx*l;last[i+1]=q[i+1]=by*l;last[i+2]=q[i+2]=bz*l;last[i+3]=q[i+3]=bw*l}
    for(let i=0;i<lx.length;i++)lx[i]=this.x[i]+=this.ox[i]*k;
    for(const S of this.skins)this.solve(S,act?act.c:c,act?act.ct:this.t);
    for(const h of this.held)this.place(h)}
  // A foot that is down stays where it landed, on the ground it stands on; the leg bends to make up for it. If the body moves too far, the foot takes a small step.
  plant(W){const m=this.m,P=this.pl,L=m.stand,F=this.fs=this.fs||m.feet.map(()=>({on:0,wait:0,x:0,z:0,wx:0,wz:0,y:0,dn:0})),E=this.G.matrixWorld.elements,s2=1/(P.ws*P.ws);
    for(let f=0;f<L.length;f++){const l=L[f],s=F[f];if(!l){s.dn=W[m.feet[f]*8+5]<m.X[m.feet[f]][1]+.05;continue}const t=l.t*8,tx=W[t+4],ty=W[t+5],tz=W[t+6],dn=ty<m.X[l.t][1]+.05,x=E[0]*tx+E[4]*ty+E[8]*tz+E[12],z=E[2]*tx+E[6]*ty+E[10]*tz+E[14],max=l.len*P.ws*.4;s.dn=dn;
      if(dn&&P.on){if(!s.on&&!s.wait){s.on=1;s.x=x+s.wx;s.z=z+s.wz}}else s.on=s.wait=0;
      if(s.on){s.wx=s.x-x;s.wz=s.z-z;if(Math.hypot(s.wx,s.wz)>max){s.on=0;s.wait=1}}
      let up=0;if(!s.on){const k=Math.exp(-P.dt*(s.wait?9:11)),q=Math.hypot(s.wx,s.wz);if(q>max*1.6)s.wx*=max*1.6/q,s.wz*=max*1.6/q;s.wx*=k;s.wz*=k;if(s.wait){up=Math.min(max*.3,q*.4);if(q<max*.2)s.wait=0}}
      let gy=0;if(P.on&&P.hw)gy=clamp(P.hw(x+s.wx,z+s.wz)-(E[1]*tx+E[9]*tz+E[13]),-max*.6,max*.6);s.y+=(gy-s.y)*Math.min(1,P.dt*14);
      const wy=s.y+up;if(Math.abs(s.wx)+Math.abs(s.wz)+Math.abs(wy)<max*.004)continue;
      this.bend(W,l,(E[0]*s.wx+E[1]*wy+E[2]*s.wz)*s2,(E[4]*s.wx+E[5]*wy+E[6]*s.wz)*s2,(E[8]*s.wx+E[9]*wy+E[10]*s.wz)*s2)}}
  // hip and knee: bring the ankle to a new place and keep the foot flat
  bend(W,l,dx,dy,dz){const h=l.h*8+4,k=l.k*8+4,a=l.a*8+4,ax=W[a],ay=W[a+1],az=W[a+2],tx=ax+dx,ty=ay+dy,tz=az+dz,R=(J,p,ex,ey,ez,g)=>{const s=Math.sin(g/2),x=ex*s,y=ey*s,z=ez*s,w=Math.cos(g/2),px=W[p],py=W[p+1],pz=W[p+2];for(let i=0;i<J.length;i++){const o=J[i]*8,qx=W[o],qy=W[o+1],qz=W[o+2],qw=W[o+3],vx=W[o+4]-px,vy=W[o+5]-py,vz=W[o+6]-pz,ux=2*(y*vz-z*vy),uy=2*(z*vx-x*vz),uz=2*(x*vy-y*vx);W[o]=w*qx+x*qw+y*qz-z*qy;W[o+1]=w*qy-x*qz+y*qw+z*qx;W[o+2]=w*qz+x*qy-y*qx+z*qw;W[o+3]=w*qw-x*qx-y*qy-z*qz;W[o+4]=px+vx+w*ux+y*uz-z*uy;W[o+5]=py+vy+w*uy+z*ux-x*uz;W[o+6]=pz+vz+w*uz+x*uy-y*ux}};
    const keep=KEEP;let n=0;for(let i=0;i<l.A.length;i++){const o=l.A[i]*8;for(let e=0;e<7;e++)keep[n++]=W[o+e]}
    const ux=W[h]-W[k],uy=W[h+1]-W[k+1],uz=W[h+2]-W[k+2],vx=ax-W[k],vy=ay-W[k+1],vz=az-W[k+2],A=Math.hypot(ux,uy,uz)||1e-4,B=Math.hypot(vx,vy,vz)||1e-4,D=clamp(Math.hypot(tx-W[h],ty-W[h+1],tz-W[h+2]),Math.abs(A-B)+.02*(A+B),(A+B)*.998);
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx,nl=Math.hypot(nx,ny,nz);if(nl<A*B*.02){nx=1;ny=nz=0;nl=1}const now=Math.acos(clamp((ux*vx+uy*vy+uz*vz)/A/B,-1,1)),to=Math.acos(clamp((A*A+B*B-D*D)/(2*A*B),-1,1));R(l.K,k,nx/nl,ny/nl,nz/nl,to-now);
    const px=W[a]-W[h],py=W[a+1]-W[h+1],pz=W[a+2]-W[h+2],qx=tx-W[h],qy=ty-W[h+1],qz=tz-W[h+2];let cx=py*qz-pz*qy,cy=pz*qx-px*qz,cz=px*qy-py*qx;const cl=Math.hypot(cx,cy,cz),dt=px*qx+py*qy+pz*qz;if(cl>1e-7)R(l.H,h,cx/cl,cy/cl,cz/cl,Math.atan2(cl,dt));
    const mx=W[a]-ax,my=W[a+1]-ay,mz=W[a+2]-az;n=0;for(let i=0;i<l.A.length;i++){const o=l.A[i]*8;for(let e=0;e<4;e++)W[o+e]=keep[n++];W[o+4]=keep[n++]+mx;W[o+5]=keep[n++]+my;W[o+6]=keep[n++]+mz}}
  solve(S,c,t){const m=this.m,n=m.nj,W=S.W,B=S.B,O=m.O,X=m.X,par=m.par,sk=this.sk,add=this.add,x=S.x,M0=this.main.W;let q=this.q;if(x&&x.lag){q=S.q;this.sample(c,t-x.lag*(c.l?1:.35),q,null)}
    for(let j=0;j<n;j++){const a=j*8,i=j*4,p=par[j];if(x&&!x.set[j]){for(let e=0;e<8;e++)W[a+e]=M0[a+e]}
      else{let bx=q[i],by=q[i+1],bz=q[i+2],bw=q[i+3];if(q!==this.q){const l=1/Math.hypot(bx,by,bz,bw);bx*=l;by*=l;bz*=l;bw*=l}let qx=bx,qy=by,qz=bz,qw=bw,ox=O[j][0],oy=O[j][1],oz=O[j][2],s=sk[j];const f=m.fr[j];if(f>=0){ox+=this.x[f*3];oy+=this.x[f*3+1];oz+=this.x[f*3+2]}
        let ex=add[j*3],ey=add[j*3+1],ez=add[j*3+2];if(this.wig){const L=this.wig.length,z=this.wig.indexOf(j);if(z>=0){const f=z/(L-1),T=WAVE.value*1.15+(x?x.lag*11:0)-f*3.4;ex+=(1.9*Math.cos(f*Math.PI)+.6*Math.sin(T))/L*WIG[0];ey+=.75*Math.sin(T*.8+1.3)/L*WIG[1];ez+=.6*Math.sin(T*.7+(x?x.lag*5:0))/L}}if(x){const z=x.k.indexOf(j);if(z>=0){const w=x.w?x.w[z]:1/x.k.length;ex+=(x.pitch||0)*w;ey+=(x.yaw||0)*w;ez+=(x.roll||0)*w}if(j===x.root){if(x.move){ox+=x.move[0];oy+=x.move[1];oz+=x.move[2]}s*=x.scale||1}}
        if(p<0){W[a+4]=ox;W[a+5]=oy;W[a+6]=oz}else{const b=p*8,px=W[b],py=W[b+1],pz=W[b+2],pw=W[b+3],ps=W[b+7];qx=pw*bx+px*bw+py*bz-pz*by;qy=pw*by-px*bz+py*bw+pz*bx;qz=pw*bz+px*by-py*bx+pz*bw;qw=pw*bw-px*bx-py*by-pz*bz;s*=ps;const tx=2*(py*oz-pz*oy),ty=2*(pz*ox-px*oz),tz=2*(px*oy-py*ox);W[a+4]=W[b+4]+ps*(ox+pw*tx+py*tz-pz*ty);W[a+5]=W[b+5]+ps*(oy+pw*ty+pz*tx-px*tz);W[a+6]=W[b+6]+ps*(oz+pw*tz+px*ty-py*tx)}
        if(ex||ey||ez){const h=Math.hypot(ex,ey,ez),r=Math.sin(h/2)/h,ax=ex*r,ay=ey*r,az=ez*r,aw=Math.cos(h/2),X1=aw*qx+ax*qw+ay*qz-az*qy,Y1=aw*qy-ax*qz+ay*qw+az*qx,Z1=aw*qz+ax*qy-ay*qx+az*qw,W1=aw*qw-ax*qx-ay*qy-az*qz;qx=X1;qy=Y1;qz=Z1;qw=W1}
        W[a]=qx;W[a+1]=qy;W[a+2]=qz;W[a+3]=qw;W[a+7]=s}}
    if(S===this.main&&this.pl)this.plant(W);
    for(let j=0;j<n;j++){const a=j*8,qx=W[a],qy=W[a+1],qz=W[a+2],qw=W[a+3],s=W[a+7],e=j*16,xx=2*qx*qx,yy=2*qy*qy,zz=2*qz*qz,xy=2*qx*qy,xz=2*qx*qz,yz=2*qy*qz,wx=2*qw*qx,wy=2*qw*qy,wz=2*qw*qz,A=X[j],a0=A[0],a1=A[1],a2=A[2];
      const c0=s*(1-yy-zz),c1=s*(xy+wz),c2=s*(xz-wy),c4=s*(xy-wz),c5=s*(1-xx-zz),c6=s*(yz+wx),c8=s*(xz+wy),c9=s*(yz-wx),c10=s*(1-xx-yy);B[e]=c0;B[e+1]=c1;B[e+2]=c2;B[e+4]=c4;B[e+5]=c5;B[e+6]=c6;B[e+8]=c8;B[e+9]=c9;B[e+10]=c10;B[e+12]=W[a+4]-c0*a0-c4*a1-c8*a2;B[e+13]=W[a+5]-c1*a0-c5*a1-c9*a2;B[e+14]=W[a+6]-c2*a0-c6*a1-c10*a2;B[e+15]=1}
    S.t.needsUpdate=true}
  // where a spot of the resting body is now (inside the creature's own space)
  spot(v,j,p,S=this.main){const e=j*16,B=S.B;return v.set(B[e]*p[0]+B[e+4]*p[1]+B[e+8]*p[2]+B[e+12],B[e+1]*p[0]+B[e+5]*p[1]+B[e+9]*p[2]+B[e+13],B[e+2]*p[0]+B[e+6]*p[1]+B[e+10]*p[2]+B[e+14])}
  place(h){const e=h.j*16,B=h.S.B,M=h.o.matrix;if(h.flat)M.identity();else for(let i=0;i<16;i++)M.elements[i]=B[e+i];M.elements[3]=M.elements[7]=M.elements[11]=0;if(h.p){const v=this.spot(FV,h.j,h.p,h.S);M.elements[12]=v.x;M.elements[13]=v.y;M.elements[14]=v.z}M.multiply(h.L);h.o.matrixWorldNeedsUpdate=true}
  detail(far){if(this.lod===far)return;this.lod=far;if(this.wear)this.wear.forEach(w=>w.visible=!far);for(const S of this.skins)S.M.geometry=far?S.g2:S.g}
  dispose(){this.m.used--;this.m.last=performance.now();this.skins.forEach(S=>{S.t.dispose();if(S.F)S.F.geometry.shelf.push(S.F.geometry)})}
}
const FV=new THREE.Vector3(),KEEP=new Float32Array(400);
