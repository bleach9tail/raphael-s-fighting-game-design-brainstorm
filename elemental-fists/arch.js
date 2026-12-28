// Buildings: every world has its own people and its own architecture. Shapes come from tools/arch, the surfaces are made here.
// Each point knows what it is made of: 0 block stone, 1 carved stone, 2 metal, 3 roof, 4 window, 5 crystal, 6 door, 7 band of light.
const ARCHN=['a_elf','a_dwarf','a_king','a_star'],ARCH=[],ARCHU={},
 // stone, carved stone, metal, roof, second roof colour, window light, crystal, band of light, door
 ARCHC=[[0xf6f1e4,0xfffaf0,0xffcc74,0x3f9d95,0x8fdcc4,0xffb45c,0x8ff4ff,0x6fffe0,0x6a4426],[0x94827a,0xb4a096,0xe09a48,0x5a4c50,0x8a6c6c,0xff8a2c,0xff7a1c,0xff6a14,0x3a231a],[0xeef2f8,0xfbfdff,0xb8c2d6,0x3d5f98,0x6f95cc,0xffb866,0xa8e4ff,0x6cb8ff,0x4a3222],[0xdcd2f2,0xf4eeff,0xf0e4ff,0x5f3cb4,0xb27cf0,0xd89cff,0xa8f0ff,0x74e8ff,0x33224c]],
 // how much pearl and glitter, how strong the windows, roof kind (0 leaves, 1 slates, 2 slabs, 3 crystal), what lies on top and how much
 ARCHK=[[.8,.95,0,.34],[.0,1.25,2,.30],[.22,1.05,1,.80],[1.,1.1,3,.16]];
// the first world is ready before you start, the others arrive while you play
const archLoad=w=>ARCH[w]||(ARCH[w]={p:grabData(ARCHN[w]).then(gunzip).then(b=>{const [m,o0]=readHead(b),B=new Uint8Array(b),out=ARCH[w].g={};for(const n in m){const q=m[n],v=q.v;let o=o0+q.o;
  const b16=(k,sg)=>{const a=sg?new Int16Array(v*k):new Uint16Array(v*k);for(let c=0;c<k;c++){let x=0;for(let i=0;i<v;i++){const j=o+c*v+i;x=x+(B[j]|B[j+v*k]<<8)&65535;a[i*k+c]=x}}o+=v*k*2;return a},b8=(k,to,sg)=>{const a=sg?new Int8Array(v*to):new Uint8Array(v*to);for(let c=0;c<k;c++){let x=0;for(let i=0;i<v;i++){x=x+B[o+c*v+i]&255;a[i*to+c]=x}}o+=v*k;return a};
  const p=b16(3),P=new Float32Array(v*3);for(let i=0;i<v*3;i++)P[i]=q.lo[i%3]+p[i]*q.s;const U=b16(2,1),N=b8(3,4,1),K=b8(4,4),I=v>65535?new Uint32Array(q.i):new Uint16Array(q.i);let x=0;for(let i=0;i<q.i;i++){const z=B[o+i]|B[o+q.i+i]<<8|B[o+q.i*2+i]<<16;x+=z&1?-(z+1)/2:z/2;I[i]=x}
  out[n]={P,N,U,K,I,v,lod:q.lod,R:q.R,h:q.h}}return out})});
// one geometry with three levels: everything, without the fine things, only the big shapes. They share all their points.
function archGeo(P,N,U,K,I,lod){const at=[['position',new THREE.BufferAttribute(P,3)],['normal',new THREE.BufferAttribute(N,4,true)],['uv',new THREE.BufferAttribute(U,2)],['aK',new THREE.BufferAttribute(K,4)]],ix=new THREE.BufferAttribute(I,1);let bs=null;
  return[2,1,0].map(l=>{const g=new THREE.BufferGeometry();for(const [n,a] of at)g.setAttribute(n,a);g.setIndex(ix);g.setDrawRange(0,lod[l]);if(!bs){g.computeBoundingSphere();bs=g.boundingSphere}g.boundingSphere=bs;return g})}
const archPiece=(w,n)=>{const q=ARCH[w].g[n];return q.G||(q.G=archGeo(q.P,q.N,q.U,q.K,q.I,q.lod))};
// many small pieces (walls, lamps) become one
function archJoin(w,L){let v=0;const c=[0,0,0];for(const [n] of L){const q=ARCH[w].g[n];v+=q.v;for(let k=0;k<3;k++)c[k]+=q.lod[k]-(k?q.lod[k-1]:0)}const P=new Float32Array(v*3),N=new Int8Array(v*4),U=new Int16Array(v*2),K=new Uint8Array(v*4),I=v>65535?new Uint32Array(c[0]+c[1]+c[2]):new Uint16Array(c[0]+c[1]+c[2]),t=new THREE.Vector3(),nm=new THREE.Matrix3(),o=[0,c[0],c[0]+c[1]];let a=0;
  for(const [n,M] of L){const q=ARCH[w].g[n];nm.getNormalMatrix(M);for(let i=0;i<q.v;i++){t.set(q.P[i*3],q.P[i*3+1],q.P[i*3+2]).applyMatrix4(M).toArray(P,(a+i)*3);t.set(q.N[i*4],q.N[i*4+1],q.N[i*4+2]).applyMatrix3(nm).normalize();N[(a+i)*4]=t.x*127;N[(a+i)*4+1]=t.y*127;N[(a+i)*4+2]=t.z*127}U.set(q.U,a*2);K.set(q.K,a*4);for(let k=0;k<3;k++){const s=k?q.lod[k-1]:0;for(let i=s;i<q.lod[k];i++)I[o[k]++]=q.I[i]+a}a+=q.v}
  return archGeo(P,N,U,K,I,[c[0],c[0]+c[1],c[0]+c[1]+c[2]])}
function archMat(w){if(ARCHU[w])return ARCHU[w];const C=ARCHC[w],k=ARCHK[w],m=new THREE.MeshStandardMaterial({map:A.g_slab,normalMap:A.g_slab_n,roughness:1,metalness:1});m.userData.melt=1;m.userData.keep=true;
  const V=h=>({value:V3(h)});return ARCHU[w]=patch(m,'arch',{kS:V(C[0]),kT:V(C[1]),kM:V(C[2]),kR:V(C[3]),kQ:V(C[4]),kG:V(C[5]),kC:V(C[6]),kI:V(C[7]),kW:V(C[8]),kk:{value:new THREE.Vector4(...k)},kTop:{value:V3([0x4f6a22,0x1a1514,0xdfeaf8,0x3a6a6c][w])},wT:TIME},
  [['#include <common>','#include <common>\nattribute vec4 aK;varying vec4 vK;varying vec2 vB;varying vec3 vW,vWN;'],['#include <begin_vertex>','#include <begin_vertex>\nvK=aK;vB=uv*.005;vW=(modelMatrix*vec4(position,1.)).xyz;vWN=mat3(modelMatrix)*normal;']],
  [['#include <common>',`#include <common>\nvarying vec4 vK;varying vec2 vB;varying vec3 vW,vWN;uniform vec3 kS,kT,kM,kR,kQ,kG,kC,kI,kW,kTop;uniform vec4 kk;uniform float wT;float bRg,bMt,bOc;vec3 bEm;vec2 bN;${NOI}
float hs(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
// cut blocks: colour change per block, how deep the joint is, and which way its edges lean
vec4 blocks(vec2 p,float rw,vec2 bw){float j=floor(p.y/rw),h=hs(vec2(j,3.)),w=mix(bw.x,bw.y,h),x=p.x/w+h*7.3,i=floor(x);vec2 f=vec2(fract(x)*w,fract(p.y/rw)*rw),e=min(f,vec2(w,rw)-f),fw=max(fwidth(p)*.8,vec2(.0015));float vis=smoothstep(.16,.05,max(fw.x,fw.y));vec2 q=1.-smoothstep(vec2(.006)-fw*.5,vec2(.030)+fw,e);vec2 s=sign(f-vec2(w,rw)*.5);return vec4(hs(vec2(i,j)),max(q.x,q.y)*vis,q*s*vis*.55);}
// tiles that lie over each other. x,y: lean, z: tile number, w: shadow of the tile above
vec4 tiles(vec2 p,vec2 c,float k){p/=c;float j=floor(p.y),t=p.y-j;float x=fract(p.x+.5*mod(j,2.))-.5,w=k<.5?.56*pow(t,.62):k<1.5?(t<.04?0.:.48):.5*min(1.,t*2.2);float inn=step(abs(x),w),sh=0.;vec2 id=vec2(floor(p.x+.5*mod(j,2.)),j);if(inn<.5){sh=smoothstep(.16,0.,abs(x)-w);j-=1.;t+=1.;x=fract(p.x+.5*mod(j,2.))-.5;id=vec2(floor(p.x+.5*mod(j,2.)),j);}float fw=max(fwidth(p.x),fwidth(p.y)),vis=smoothstep(.75,.25,fw);return vec4(vec2(x*(k>2.5?1.6*sign(abs(x)):1.1),-.34+.1*t)*vis,hs(id),mix(.16,sh,vis));}`],
  ['#include <map_fragment>',''],
  ['#include <color_fragment>',`{int id=int(vK.x+.5);float ao=vK.y/255.,pr=vK.z/255.,hg=vK.w*.1;vec4 a=texture2D(map,vB*.31),a2=texture2D(map,vB*1.35+.3);vec3 n1=texture2D(normalMap,vB*.31).xyz*2.-1.,n2=texture2D(normalMap,vB*1.35+.3).xyz*2.-1.;float g=dot(a.rgb,vec3(.33)),g2=dot(a2.rgb,vec3(.33)),big=vn(vW.xz*.23+vW.y*.31),mid=vn(vW.xz*1.3+vW.y*1.1);
  vec3 c;bEm=vec3(0.);bMt=0.;bRg=.7;bN=vec2(0.);bOc=ao;
  if(id<=1){c=id==0?kS:kT;float dk=kk.z>1.5&&kk.z<2.5?1.:0.;bN=n1.xy*(id==0?.75:.30)+n2.xy*(id==0?.55:.30);c*=mix(vec3(1.),vec3(g*2.35),id==0?.55:.28)*mix(.88,1.10,g2*1.7);
    if(id==0){vec4 b=blocks(vB,dk>.5?.92:.52,dk>.5?vec2(1.5,2.6):vec2(.8,1.35));float hv=dk>.5?1.:.5;c*=1.+(b.x-.5)*.30*hv;c=mix(c,c*vec3(1.04,.985,.92),step(.7,fract(b.x*7.)));c*=1.-.62*b.y*hv;bN+=b.zw*(.5+.5*hv);bRg=mix(.68,.9,b.y);}else bRg=.46+.25*g2;
    /* rain has run down here for a thousand years, and moss or soot sits low */
    float st=vn(vec2(vB.x*2.3,vB.y*.16))*vn(vec2(vB.x*7.,vB.y*.35));c*=1.-(id==0?.30:.16)*smoothstep(.22,.62,st)*(1.-ao*.4);c*=mix(vec3(.62,.60,.52),vec3(1.),smoothstep(0.,1.6,hg+mid*1.2-.3));c*=mix(.72,1.,smoothstep(.1,.65,ao));
    bRg-=.14*kk.x;}
  else if(id==2){c=kM*(.72+.5*g2)*mix(.45,1.,smoothstep(.15,.7,ao));bMt=1.;bRg=.24+.34*g2+.16*mid;bN=n2.xy*.35;}
  else if(id==3){vec4 b=tiles(vB,kk.z<.5?vec2(.34,.30):kk.z<1.5?vec2(.30,.26):kk.z<2.5?vec2(1.3,.62):vec2(.42,.52),kk.z);c=mix(kR,kQ,b.z*b.z*.42+.38*smoothstep(.35,.8,big));c*=.86+.26*b.z;c*=1.-.6*b.w;c*=.85+.45*g2;c=mix(c,kM*.8,(kk.z<.5?.35:0.)*step(.93,b.z));bN=b.xy*(kk.z>1.5&&kk.z<2.5?.5:1.)+n2.xy*.28;bMt=kk.z<.5?.42:kk.z<1.5?.08:kk.z<2.5?.25:.55;bRg=mix(.34,.52,g2)-.1*step(2.5,kk.z);c*=mix(.6,1.,smoothstep(.1,.6,ao));}
  else if(id==4){/* small panes in lead, a different glow behind each window */vec2 q=vec2(vB.x+vB.y*.62,vB.x-vB.y*.62)/.17,f=abs(fract(q)-.5),fw=fwidth(q);float vis=smoothstep(.7,.2,max(fw.x,fw.y)),ld=smoothstep(.44-max(fw.x,fw.y),.47,max(f.x,f.y))*vis;float h=hs(floor(q)),on=smoothstep(.10,.34,pr+h*.12);vec3 t=mix(kG,mix(kI,kC,h),step(.80,h)*vis*.75);float fl=.80+.20*vn(vec2(wT*.7+pr*40.,pr*17.));c=vec3(.022,.026,.032)+t*.05;bEm=t*(.35+.65*h)*(1.-ld)*mix(.22,1.,on)*fl*kk.y;c=mix(c,vec3(.03),ld);bRg=mix(.10,.5,ld);bN=vec2(sin(h*40.),cos(h*31.))*.05*vis;bMt=ld*.6;}
  else if(id==5){c=kC*.25;float fr=pow(1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),1.5);bEm=kC*(1.05+.35*sin(wT*1.7+vW.x+vW.z)+1.1*fr);bRg=.12;}
  else if(id==6){float pk=vB.x/.21,e=abs(fract(pk)-.5),fw=fwidth(pk);float jn=smoothstep(.43-fw,.49,e)*smoothstep(.8,.3,fw);c=kW*(.6+.5*hs(vec2(floor(pk),2.)))*(.55+.9*vn(vec2(vB.x*26.,vB.y*1.7)));c*=1.-.75*jn;bN=vec2(sign(fract(pk)-.5)*jn*.5,0.)+n2.xy*.25;bRg=.62;c*=mix(.5,1.,ao);}
  else{/* a vine of light runs along the band, or molten metal */if(kk.z>1.5&&kk.z<2.5){float l=fb(vec2(vB.x*1.1-wT*.10,vB.y*.9+big*3.)),h=smoothstep(.36,.66,l+(mid-.5)*.25);c=mix(vec3(.035,.022,.02),kI*.6,h);bEm=mix(kI*.10,mix(kI,vec3(1.,.62,.22),h*h),h)*(1.15*h+.08);bRg=.75;}
    else{float x=vB.x*2.4,y=vB.y*2.-1.,s=sin(x*3.1416)*.42,ln=smoothstep(.16,.05,abs(y-s)),e=fract(x)-.5,lf=smoothstep(1.,.7,length(vec2(e*2.6+.2*y,(y+s*.9)*2.1))),p=max(ln,lf)*smoothstep(1.,.85,abs(y));float fw=fwidth(x);p=mix(p,.38,smoothstep(.3,.9,fw));float rn=pow(.5+.5*sin(vB.x*.55-wT*.9),6.);c=mix(kT*.72,kI*.5,p);bEm=kI*p*(.42+1.0*rn);bRg=.35;}}
  /* under a roof: painted boards in the light of the lamps */if(id==3||id==6){float un=smoothstep(-.12,-.45,normalize(vWN).y),pk=vB.x/.24,e=abs(fract(pk)-.5),fw=fwidth(pk);vec3 wd=mix(kW*1.9,kT*.42,.35)*(.75+.35*hs(vec2(floor(pk),5.)))*(1.-.6*smoothstep(.42-fw,.49,e)*smoothstep(.8,.3,fw))*(.8+.4*g2);c=mix(c,wd,un);bMt*=1.-un;bRg=mix(bRg,.7,un);bEm+=wd*mix(kG,vec3(1.),.45)*un*(.10+.22*ao);bOc=mix(bOc,max(bOc,.6),un);}
  /* what falls from the sky stays on top */
  {float up=normalize(vWN).y,tq=(id==4||id==5||id==7)?0.:smoothstep(.45,.9,up+(mid-.5)*.7)*kk.w*(id==2?.35:1.)*(id==3?.75:1.);c=mix(c,kTop*(.6+.8*g2),tq);bRg=mix(bRg,.93,tq);bMt*=1.-tq;}
  /* mother of pearl: the stone itself shimmers when you walk past */
  if(id<=1||id==3){vec3 vd=normalize(vViewPosition),nn=normalize(vNormal);float fr=1.-abs(dot(vd,nn));vec3 pe=.5+.5*cos(6.283*(fr*1.1+big*.7+vec3(0.,.33,.67)));c*=mix(vec3(1.),.72+.56*pe,kk.x*.5*(.35+fr));vec3 cq=floor(vW*46.);float h=hs(cq.xy+cq.z*17.3),tw=smoothstep(.93,1.,sin(h*913.+dot(cameraPosition,vec3(3.1,2.3,2.7))*(1.+h)+wT*.6));bEm+=(.35+.65*pe)*pow(max(fr,0.),2.6)*.16*kk.x*ao;bEm+=(.6+.4*pe)*step(.982,h)*tw*kk.x*.9*smoothstep(22.,6.,vViewPosition.z)*ao;}
  /* pale stone is never quite dark */if(id<=3)bEm+=c*(kk.z>1.5&&kk.z<2.5?vec3(.20,.13,.11):mix(vec3(.13,.14,.17),vec3(.24,.23,.22),kk.x))*(id==2?.75:id==3?.7:1.)*(.4+.6*ao);
  diffuseColor.rgb=c;}`],
  ['float roughnessFactor = roughness;','float roughnessFactor=clamp(bRg,.06,1.);'],['float metalnessFactor = metalness;','float metalnessFactor=bMt*.94;'],
  ['#include <normal_fragment_maps>','{vec3 mN=normalize(vec3(bN,1.));vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vB),s1=dFdy(vB);vec3 qa=cross(q1,normal),qb=cross(normal,q0),tT=qa*s0.x+qb*s1.x,tB=qa*s0.y+qb*s1.y;float dm=max(dot(tT,tT),dot(tB,tB)),sc=dm==0.?0.:inversesqrt(dm);normal=normalize(tT*(mN.x*sc)+tB*(mN.y*sc)+normal*mN.z);}'],
  ['#include <emissivemap_fragment>','totalEmissiveRadiance+=bEm;'],
  ['#include <aomap_fragment>','reflectedLight.indirectDiffuse*=mix(.25,1.,bOc);reflectedLight.indirectSpecular*=mix(.12,1.,bOc);reflectedLight.directDiffuse*=mix(.72,1.,bOc);']])}
// ---- putting them into a world ----
// L: [piece, matrix, own mesh?]. Walls and lamps of one place are joined.
function archPlace(W,w,root,L){const go=()=>{if(W.gone||!ARCH[w].g)return;const m=archMat(w),one={},put=(G,M,small)=>{const o=new THREE.Mesh(G[0],m);o.G=G;o.castShadow=o.receiveShadow=true;o.matrixAutoUpdate=false;if(M)o.matrix.copy(M);root.add(o);o.updateMatrixWorld(true);const s=G[0].boundingSphere,c=s.center.clone().applyMatrix4(o.matrix);W.arch.push({o,G,x:c.x,z:c.z,R:s.radius*o.matrix.getMaxScaleOnAxis(),l:0,small})};
    for(const [n,M,ch] of L)if(ch)(one[ch]=one[ch]||[]).push([n,M]);else put(archPiece(w,n),M);for(const k in one)put(archJoin(w,one[k]),null,1)};
  if(ARCH[w]&&ARCH[w].g)go();else (W.archP=W.archP||[]).push(archLoad(w).p.then(go))}
// far away the fine things are left out
function archTick(W,x,z){const k=PHONE?.45:ULTRA?1.5:1;for(const a of W.arch){const d=Math.hypot(a.x-x,a.z-z)-a.R,l=d>(a.small?34:46+a.R*1.2)*k?2:d>(a.small?16:15+a.R*.5)*k?1:0;if(l!==a.l){a.l=l;a.o.geometry=a.G[l]}a.o.visible=d<(a.small?260*k:a.R*110)}}
