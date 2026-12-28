// The camera: what turns a rendered scene into a photograph of one.
// is a colour a broken number? Windows drops the usual "x is not smaller than" test, so on newer graphics the bits themselves are looked at
const BADNUM=gl2=>`bool nf(vec3 c){${gl2?'if(any(equal(floatBitsToUint(c)&uvec3(0x7f800000u),uvec3(0x7f800000u))))return true;':''}return !(c.r+c.g+c.b<1e5);}
`;
// Every surface darkens where things meet, small things throw small shadows, sunlight hangs in the mist
// wherever it really gets through the trees, the eye adapts to light and dark, and colour behaves like film.
const LENSV='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const LENSZ=`uniform highp sampler2D tD;uniform vec4 pj;
float lz(vec2 q){float d=texture2D(tD,q).r;return pj.z*pj.w/(pj.w-d*(pj.w-pj.z));}float lz0(vec2 q){float d=texture2DLodEXT(tD,q,0.).r;return pj.z*pj.w/(pj.w-d*(pj.w-pj.z));}
vec3 vp(vec2 q,float z){return vec3((q*2.-1.)*pj.xy*z,-z);}
float tile(vec2 p){vec2 k=mod(floor(p),4.);float i=k.x+k.y*4.;return fract(i*.4375+.03125);}`;
const LENSPX={value:new THREE.Vector2(1/800,1/400)};
// 0 is day, 1 is the darkness of an eclipse
const NIGHT={value:0};
class Lens{
  constructor(R,scene,cam,sun,coarse){this.scene=scene;this.cam=cam;this.sun=sun;this.on=true;const HF=THREE.HalfFloatType,L=THREE.LinearFilter,rt=(o={})=>new THREE.WebGLRenderTarget(4,4,{minFilter:L,magFilter:L,format:THREE.RGBAFormat,type:HF,depthBuffer:false,stencilBuffer:false,...o});
    const gl2=R.capabilities.isWebGL2;this.rt=rt({depthBuffer:true});if(gl2){const d=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);d.minFilter=d.magFilter=THREE.NearestFilter;this.rt.depthTexture=d}else this.on=false;
    this.ao=rt();this.ao2=rt();this.vol=rt();this.vol2=rt();if(TOP){this.gi=rt();this.gi2=rt()}this.snap=rt();this.ex=[rt({minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),rt({minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter})];this.ex.forEach(x=>x.setSize(1,1));this.xi=0;this.first=true;
    const N=coarse?8:ULTRA?30:TOP?22:14,C=coarse?7:ULTRA?24:TOP?18:12,V=coarse?12:ULTRA?54:TOP?40:22,mk=(uni,fs,tm)=>new THREE.FullScreenQuad(new THREE.ShaderMaterial({uniforms:uni,vertexShader:LENSV,fragmentShader:'varying vec2 u;'+BADNUM(gl2)+fs,depthTest:false,depthWrite:false,...tm}));
    const pj={value:new THREE.Vector4()},tD={value:this.rt.depthTexture||null},sn={value:new THREE.Vector3()},px=LENSPX;this.pj=pj;this.sn=sn;this.px=px;
    this.qA=mk({tD,pj,sn,px},`uniform vec3 sn;uniform vec2 px;${LENSZ}
vec2 on(vec2 q){return (floor(q/px+.02)+.5)*px;}
void main(){vec2 u0=on(u);float z=lz(u0);if(z>170.){gl_FragColor=vec4(1.,1.,z,1.);return;}vec3 p=vp(u0,z);
vec2 ex=vec2(px.x,0.),ey=vec2(0.,px.y);float l=lz(u0-ex),r=lz(u0+ex),b=u0.y<px.y?1e5:lz(u0-ey),t=u0.y>1.-px.y?1e5:lz(u0+ey);
vec3 dx=abs(l-z)<abs(r-z)?p-vp(u0-ex,l):vp(u0+ex,r)-p,dy=abs(b-z)<abs(t-z)?p-vp(u0-ey,b):vp(u0+ey,t)-p;vec3 n=normalize(cross(dx,dy));
float k=tile(gl_FragCoord.xy),R=min(1.25,.22+z*.12)+z*.012;vec2 pr=min(R/(z*pj.xy*2.),vec2(.16));float s=0.;
for(int i=0;i<${N};i++){float a=(float(i)+.3+k*.7)/${N}.,g=float(i)*2.39996+k*6.2832;vec2 q=on(u0+vec2(cos(g),sin(g))*a*pr);float zz=lz0(q);vec3 v=vp(q,zz)-p;float d=dot(v,v);vec2 o=step(vec2(0.),q)*step(q,vec2(1.));s+=max(dot(v,n)-.012*z*.5-.012,0.)/(d+.02*R)*(1.-smoothstep(R*R*.25,R*R*2.2,d))*R*o.x*o.y;}
float ao=clamp(1.-s*${(1.9/N).toFixed(4)},0.,1.);
// a short walk toward the sun: anything in the way within an arm's length throws a shadow
float c=1.,nl=dot(n,sn);if(z<55.&&nl>.02){float len=.16+z*.03;for(int i=1;i<=${C};i++){vec3 q=p+n*(.004+.0012*z)+sn*len*(float(i)-.6+k*.6)/${C}.;vec2 w=q.xy/(-q.z)/pj.xy*.5+.5;if(w.x<0.||w.y<0.||w.x>1.||w.y>1.)break;float dz=-q.z-lz0(w);if(dz>.006+.0022*z&&dz<len*.9+.05){c=.0+.35*float(i)/${C}.;break;}}c=mix(c,1.,smoothstep(30.,55.,z));}
gl_FragColor=vec4(ao,c,z,1.);}`);
    // light that bounces: what you see glowing or standing in the sun colours the things around it (fire on walls, grass on stone, lava on boots)
    if(TOP)this.qG=mk({tD,pj,px,tC:{value:this.rt.texture}},`uniform vec2 px;uniform sampler2D tC;${LENSZ}
vec2 on(vec2 q){return (floor(q/px+.02)+.5)*px;}
void main(){vec2 u0=on(u);float z=lz(u0);if(z>120.){gl_FragColor=vec4(0.,0.,0.,z);return;}vec3 p=vp(u0,z);
vec2 ex=vec2(px.x,0.),ey=vec2(0.,px.y);float l=lz(u0-ex),r=lz(u0+ex),b=u0.y<px.y?1e5:lz(u0-ey),t=u0.y>1.-px.y?1e5:lz(u0+ey);
vec3 dx=abs(l-z)<abs(r-z)?p-vp(u0-ex,l):vp(u0+ex,r)-p,dy=abs(b-z)<abs(t-z)?p-vp(u0-ey,b):vp(u0+ey,t)-p;vec3 n=normalize(cross(dx,dy));
float k=tile(gl_FragCoord.xy),R=min(5.5,1.+z*.45)+z*.03;vec2 pr=min(R/(z*pj.xy*2.),vec2(.34));float rw=pr.x*z*pj.x*2.;vec3 s=vec3(0.);
for(int i=0;i<${ULTRA?22:14};i++){float a=(float(i)+.2+k*.8)/${ULTRA?22:14}.,g=float(i)*2.39996+k*6.2832;a*=a;vec2 q=on(u0+vec2(cos(g),sin(g))*a*pr);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)continue;float zz=lz0(q);if(zz>150.)continue;vec3 v=vp(q,zz)-p;float d=dot(v,v),e=sqrt(d)+1e-4,co=dot(v,n)/e;if(co<.02)continue;
// the size of the patch this sample stands for grows with the distance from the middle
vec3 L=texture2DLodEXT(tC,q,0.).rgb;if(nf(L))continue;L=min(max(L,0.),vec3(9.));s+=L*co*min(a*sqrt(a)*rw*rw*(zz*zz)/(z*z)/(d+.05*rw*rw),2.4);}
gl_FragColor=vec4(s*${(4*.5/(ULTRA?22:14)).toFixed(4)},z);}`);
    this.qH=mk({tA:{value:null},ap:{value:new THREE.Vector2()}},`uniform sampler2D tA;uniform vec2 ap;void main(){vec4 c=texture2D(tA,u);float w=.001;vec3 s=vec3(0.);for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec4 q=texture2D(tA,u+(vec2(float(i),float(j))-1.5)*ap);float k=1./(.03+abs(q.a-c.a)/max(c.a*.04,.05));s+=q.rgb*k;w+=k;}gl_FragColor=vec4(s/w,c.a);}`);
    // the pattern repeats every four pixels, so four soft samples clean it up exactly
    this.qB=mk({tA:{value:null},ap:{value:new THREE.Vector2()}},`uniform sampler2D tA;uniform vec2 ap;void main(){vec4 c=texture2D(tA,u);float w=.001;vec2 s=vec2(0.);for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec4 q=texture2D(tA,u+(vec2(float(i),float(j))*2.-1.)*ap);float k=1./(.04+abs(q.z-c.z)/max(c.z*.04,.05));s+=q.xy*k;w+=k;}gl_FragColor=vec4(s/w,c.z,1.);}`);
    this.qV=mk({tD,pj,tH:{value:null},sm:{value:new THREE.Matrix4()},iv:{value:new THREE.Matrix4()},cp:{value:new THREE.Vector3()},airS:{value:AIR.s},airK:{value:AIR.k}},`uniform sampler2D tH;uniform mat4 sm,iv;uniform vec3 cp,airS;uniform vec4 airK;${LENSZ}
#include <packing>
void main(){float z=min(lz(u),62.);vec3 w=(iv*vec4(vp(u,1.),0.)).xyz;float ml=length(w);vec3 d=w/ml;float D=z*ml,k=tile(gl_FragCoord.xy),st=D/${V}.,s=0.,tr=1.;
for(int i=0;i<${V};i++){float t=(float(i)+k)/${V}.;t=t*t*(1.6-.6*t);vec3 p=cp+d*D*t;float ds=st*(.35+1.3*t);float dn=airK.x*3.*exp(-clamp((p.y-airK.z)*airK.y*2.2,-.5,9.))+airK.w;vec4 q=sm*vec4(p,1.);q.xyz/=q.w;float lit=.55;vec2 e=abs(q.xy-.5);if(max(e.x,e.y)<.49&&q.z<1.){float h=unpackRGBAToDepth(texture2DLodEXT(tH,q.xy,0.));lit=mix(step(q.z-.0025,h),.55,smoothstep(.40,.49,max(e.x,e.y)));}s+=lit*dn*ds*tr;tr*=exp(-dn*ds*.7);}
float g=max(dot(d,airS),0.);gl_FragColor=vec4(s*(.16+.5*pow(g,3.)+1.5*pow(g,14.)),0.,z,1.);}`);
    this.qS=mk({d:{value:null},tD,pj},(gl2?LENSZ:'float lz(vec2 q){return 1e3;}')+'uniform sampler2D d;void main(){vec3 c=texture2D(d,u).rgb;if(nf(c))c=vec3(.1);gl_FragColor=vec4(min(c,vec3(12.)),lz(u));}');
    this.qE=mk({d:{value:this.snap.texture},o:{value:null},k:{value:.05}},`uniform sampler2D d,o;uniform float k;void main(){float s=0.,w=0.;for(int j=0;j<5;j++)for(int i=0;i<7;i++){vec2 q=(vec2(float(i),float(j))+.5)/vec2(7.,5.);float a=1.-.7*length(q-vec2(.5,.45));s+=log(.02+dot(min(texture2D(d,q).rgb,vec3(4.)),vec3(.25,.6,.15)))*a;w+=a;}float m=exp(s/w);gl_FragColor=vec4(mix(texture2D(o,vec2(.5)).r,m,k),0.,0.,1.);}`);
    this.qC=mk({d:{value:this.rt.texture},tA:{value:this.ao2.texture},tV:{value:this.vol2.texture},tD,pj,ap:{value:new THREE.Vector2()},airG:{value:AIR.g},vk:{value:1},ak:{value:1},...(TOP?{tG:{value:this.gi2.texture},gk:{value:1}}:{})},`uniform sampler2D d,tA,tV${TOP?',tG;uniform float gk':''};uniform vec2 ap;uniform vec3 airG;uniform float vk,ak;${LENSZ}
void main(){vec3 c=texture2D(d,u).rgb;if(nf(c))c=texture2D(d,u+ap*1.5).rgb;if(nf(c))c=vec3(.2);/* a mirror-smooth spot in the sun can be a thousand times too bright, and that made coloured specks */c=max(c,0.);c*=min(1.,30./max(max(c.r,max(c.g,c.b)),1.));float z=lz(u);if(z<170.){vec2 s=vec2(0.);float w=.0001;for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec4 q=texture2D(tA,u+(vec2(float(i),float(j))-.5)*ap);float k=1./(.02+abs(q.z-z)/max(z*.03,.04));s+=q.xy*k;w+=k;}s/=w;float l=max(c.r,max(c.g,c.b)),f=(1.-smoothstep(60.,170.,z))*ak,g=1.-smoothstep(1.1,2.6,l);float a=mix(1.,s.x,f*mix(.35,1.,g));
c*=mix(vec3(a),pow(vec3(a),vec3(.82,.95,1.12)),.6);c*=mix(1.,.42+.58*s.y,g*f);${TOP?`{vec3 gi=vec3(0.);float gw=.0001;for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec4 q=texture2D(tG,u+(vec2(float(i),float(j))-.5)*ap*1.3);float k=1./(.02+abs(q.a-z)/max(z*.03,.04));gi+=q.rgb*k;gw+=k;}gi/=gw;/* how much a surface gives back is read from its own colour */float mx=max(c.r,max(c.g,c.b));vec3 al=c/(mx+.05);c+=al*gi*gk*(.25+.75*s.x)*(1.-smoothstep(60.,120.,z))*(1.-smoothstep(1.2,3.,mx));}`:''}}
c+=airG*texture2D(tV,u).r*vk;gl_FragColor=vec4(c,1.);}`);
    const P=this.pass=new THREE.Pass();P.needsSwap=false;P.lens=this;P.scene=scene;P.camera=cam;P.setSize=(w,h)=>this.setSize(w,h);P.render=(R,wb,rb)=>this.render(R,rb);this.k=ULTRA?.85:TOP?.7:.5;this.kv=coarse?.25:ULTRA?.5:TOP?.4:.33}
  setSize(w,h){w=Math.floor(w);h=Math.floor(h);const z=(t,k)=>t.setSize(Math.max(2,w*k|0),Math.max(2,h*k|0));this.rt.setSize(w,h);z(this.ao,this.k);z(this.ao2,this.k);z(this.vol,this.kv);z(this.vol2,this.kv);if(this.gi){z(this.gi,.5);z(this.gi2,.5)}z(this.snap,ULTRA?.85:TOP?.6:.4);this.px.value.set(1/w,1/h);this.w=w;this.h=h}
  render(R,out){const cam=this.cam,ac=R.autoClear,go=(q,t)=>{R.setRenderTarget(t);q.render(R)};R.autoClear=false;const pe=cam.projectionMatrix.elements,p8=pe[8],p9=pe[9],SD=this.steady;DOTS.value=0;if(SD&&SD.on){DOTS.value=5.588238*(this.dn=((this.dn||0)+1)%64);SD.next(cam,this.w,this.h);pe[8]-=2*SD.j.x/this.w;pe[9]-=2*SD.j.y/this.h}R.setRenderTarget(this.rt);R.clear(true,true,false);R.render(this.scene,cam);pe[8]=p8;pe[9]=p9;
    const t=Math.tan(cam.fov*Math.PI/360)/cam.zoom,b=q=>q.material.uniforms,full=this.on&&!cam.view?.enabled;this.pj.value.set(t*cam.aspect,t,cam.near,cam.far);b(this.qC).vk.value=0;b(this.qC).ak.value=0;if(this.gi)b(this.qC).gk.value=0;
    if(full){this.sn.value.copy(SUNV.value);go(this.qA,this.ao);b(this.qB).tA.value=this.ao.texture;b(this.qB).ap.value.set(1/this.ao.width,1/this.ao.height);go(this.qB,this.ao2);b(this.qC).ak.value=1;b(this.qC).ap.value.set(1/this.ao.width,1/this.ao.height);if(this.gi){go(this.qG,this.gi);b(this.qH).tA.value=this.gi.texture;b(this.qH).ap.value.set(1/this.gi.width,1/this.gi.height);go(this.qH,this.gi2);b(this.qC).gk.value=this.bounce??.5}
      const sh=this.sun.shadow;if(sh.map&&this.vk!==0){const U=b(this.qV);U.tH.value=sh.map.texture;U.sm.value.copy(sh.matrix);U.iv.value.copy(cam.matrixWorld);U.cp.value.setFromMatrixPosition(cam.matrixWorld);go(this.qV,this.vol);b(this.qB).tA.value=this.vol.texture;b(this.qB).ap.value.set(1/this.vol.width,1/this.vol.height);go(this.qB,this.vol2);b(this.qC).vk.value=.6*(this.vk??1)}}
    b(this.qS).d.value=this.rt.texture;go(this.qS,this.snap);const E=b(this.qE),i=this.xi^=1;E.o.value=this.ex[i^1].texture;E.k.value=this.first?1:.045;this.first=false;go(this.qE,this.ex[i]);if(this.exU)this.exU.value=this.ex[i].texture;
    go(this.qC,out);R.autoClear=ac}
  // the last pass: clean edges, film response, a breath of grain
  grade(coarse){this.exU={value:null};return new THREE.ShaderPass({uniforms:{tDiffuse:{value:null},ex:{value:.95},tint:{value:new THREE.Color(1,1,1)},hurt:{value:0},tS:{value:this.snap.texture},sunP:{value:new THREE.Vector3()},rayC:{value:new THREE.Vector3(1,1,1)},lo:{value:new THREE.Vector3()},hi:{value:new THREE.Vector3(1,1,1)},tE:{value:null},px:this.px,tm:TIME,sat:{value:1},adapt:{value:1},con:{value:1.8},xk:{value:1.08},vv:{value:.62},nt:{value:0},aa:{value:1}},vertexShader:LENSV,fragmentShader:`uniform sampler2D tDiffuse,tS,tE;uniform float ex,hurt,tm,sat,adapt,con,xk,vv,nt,aa;uniform vec3 tint,sunP,rayC,lo,hi;uniform vec2 px;varying vec2 u;float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float lu(vec3 c){float l=dot(c,vec3(.299,.587,.114));return l/(1.+l);}vec3 S(vec2 q){return texture2D(tDiffuse,q).rgb;}
vec3 agx(vec3 v){v=mat3(.842479062,.0423282423,.0423756550,.0784336,.878468636,.0784336,.0792237451,.0791661275,.879142974)*max(v,1e-6);v=clamp((log2(max(v,1e-10))+12.47393)/16.5,0.,1.);vec3 a=v*v,b=a*a;return 15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232;}
void main(){vec3 m=S(u),a=S(u+px*vec2(-1.,-1.)),b=S(u+px*vec2(1.,-1.)),c=S(u+px*vec2(-1.,1.)),e=S(u+px);float lm=lu(m),la=lu(a),lb=lu(b),lc=lu(c),le=lu(e),lo1=min(lm,min(min(la,lb),min(lc,le))),hi1=max(lm,max(max(la,lb),max(lc,le)));vec3 o=m,av=(a+b+c+e)*.25;
if(aa<.5)o=m;else if(hi1-lo1>max(.03,hi1*.12)){vec2 d=vec2(-((la+lb)-(lc+le)),(la+lc)-(lb+le));float rd=max((la+lb+lc+le)*.03,.0078);d=clamp(d/(min(abs(d.x),abs(d.y))+rd),-6.,6.)*px;vec3 A=.5*(S(u-d*.1667)+S(u+d*.1667)),B=A*.5+.25*(S(u-d*.5)+S(u+d*.5));float l=lu(B);o=l<lo1||l>hi1?A:B;}else o=max(m+(m-av)*.32,min(m,av)*.8);
if(sunP.z>.01){vec2 d=(sunP.xy-u)*${coarse?'.09':'.045'},q=u+d*hh(u*917.);float w=1.;vec3 s=vec3(0.);for(int i=0;i<${coarse?8:18};i++){s+=min(max(texture2D(tS,q).rgb-.95,0.),vec3(3.))*w;w*=.93;q+=d;}o+=s*rayC*sunP.z*${coarse?'.07':'.034'};}
float av0=texture2D(tE,vec2(.5)).r,ev=mix(1.,clamp(pow(.2/max(av0,.02),.4),.74,1.22),adapt);o*=ex*tint*ev*mix(vec3(1.),vec3(.34,.27,.62),nt);float dd=length((u-.5)*vec2(1.,.86));o*=1.-smoothstep(.36,.86,dd)*.46;
float mx=max(o.r,max(o.g,o.b)),mn=min(o.r,min(o.g,o.b)),hs=smoothstep(.55,.95,1.-mn/max(mx,1e-4))*smoothstep(.75,2.2,mx)*vv;vec3 hp=pow(1.-exp(-o*1.15),vec3(.60));vec3 g=agx(o*1.55*xk);float l=dot(g,vec3(.2126,.7152,.0722));g=pow(max(g,0.),vec3(con));l=dot(g,vec3(.2126,.7152,.0722));g=l+(g-l)*1.25*sat;g=g*mix(vec3(1.),hi,l)+lo*(1.-l)*(1.-l)*.6;
g=mat3(1.196879005,-.0528968518,-.0529716355,-.0980208811,1.15190313,-.0980434501,-.0990297441,-.0989611768,1.15107367)*g;g+=(hh(u+fract(tm))-.5)*.016*(1.-l*.6)*aa;g=mix(g,hp,hs);gl_FragColor=vec4(clamp(g,0.,1.),1.);}`})}
  // from the size the scene was drawn at to the real pixels of the screen, following edges instead of blurring
  // across them (after AMD FidelityFX Super Resolution 1.0, MIT licence, (c) 2021 Advanced Micro Devices, Inc.)
  sharp(){return new THREE.ShaderPass({uniforms:{tDiffuse:{value:null},px:this.px},vertexShader:LENSV,fragmentShader:`uniform sampler2D tDiffuse;uniform vec2 px;varying vec2 u;
float L(vec3 c){return c.b*.5+(c.r*.5+c.g);}
void S(inout vec2 dir,inout float len,float w,float a,float b,float c,float d,float e){float x=d-b,y=e-a;dir+=vec2(x,y)*w;float lx=clamp(abs(x)/max(max(abs(d-c),abs(c-b)),1e-5),0.,1.),ly=clamp(abs(y)/max(max(abs(e-c),abs(c-a)),1e-5),0.,1.);len+=(lx*lx+ly*ly)*w;}
void T(inout vec3 ac,inout float aw,vec2 o,vec2 dir,vec2 ln,float lob,float clp,vec3 c){vec2 v=vec2(o.x*dir.x+o.y*dir.y,o.y*dir.x-o.x*dir.y)*ln;float d=min(dot(v,v),clp);float wb=.4*d-1.,wa=lob*d-1.;wb*=wb;wa*=wa;wb=1.5625*wb-.5625;float w=wb*wa;ac+=c*w;aw+=w;}
#define G(x,y) texture2D(tDiffuse,(fp+vec2(x,y)+.5)*px).rgb
void main(){vec2 pp=u/px-.5,fp=floor(pp);pp-=fp;vec3 b=G(0.,-1.),c=G(1.,-1.),e=G(-1.,0.),f=G(0.,0.),g=G(1.,0.),h=G(2.,0.),i=G(-1.,1.),j=G(0.,1.),k=G(1.,1.),l=G(2.,1.),n=G(0.,2.),o=G(1.,2.);
float bL=L(b),cL=L(c),eL=L(e),fL=L(f),gL=L(g),hL=L(h),iL=L(i),jL=L(j),kL=L(k),lL=L(l),nL=L(n),oL=L(o);vec2 dir=vec2(0.);float len=0.;
S(dir,len,(1.-pp.x)*(1.-pp.y),bL,eL,fL,gL,jL);S(dir,len,pp.x*(1.-pp.y),cL,fL,gL,hL,kL);S(dir,len,(1.-pp.x)*pp.y,fL,iL,jL,kL,nL);S(dir,len,pp.x*pp.y,gL,jL,kL,lL,oL);
float r=dot(dir,dir);dir=r<3e-5?vec2(1.,0.):dir*inversesqrt(r);len*=.5;len*=len;float st=1./max(abs(dir.x),abs(dir.y));vec2 ln=vec2(1.+(st-1.)*len,1.-.5*len);float lob=.5-.29*len,clp=1./lob;vec3 ac=vec3(0.);float aw=0.;
T(ac,aw,vec2(0.,-1.)-pp,dir,ln,lob,clp,b);T(ac,aw,vec2(1.,-1.)-pp,dir,ln,lob,clp,c);T(ac,aw,vec2(-1.,1.)-pp,dir,ln,lob,clp,i);T(ac,aw,vec2(0.,1.)-pp,dir,ln,lob,clp,j);T(ac,aw,-pp,dir,ln,lob,clp,f);T(ac,aw,vec2(-1.,0.)-pp,dir,ln,lob,clp,e);T(ac,aw,vec2(1.,1.)-pp,dir,ln,lob,clp,k);T(ac,aw,vec2(2.,1.)-pp,dir,ln,lob,clp,l);T(ac,aw,vec2(2.,0.)-pp,dir,ln,lob,clp,h);T(ac,aw,vec2(1.,0.)-pp,dir,ln,lob,clp,g);T(ac,aw,vec2(1.,2.)-pp,dir,ln,lob,clp,o);T(ac,aw,vec2(0.,2.)-pp,dir,ln,lob,clp,n);
vec3 mn=min(min(f,g),min(j,k)),mx=max(max(f,g),max(j,k)),q=ac/aw,soft=mix(mix(f,g,pp.x),mix(j,k,pp.x),pp.y);vec3 rg=(mx-mn)*.18;gl_FragColor=vec4(clamp(q+(q-soft)*.75+(q-(b+c+e+h+i+l+n+o)*.125)*.10,mn-rg,mx+rg),1.);}`})}
}
// Because many frames are added up, every texture may be read half a step finer than usual without flickering.
// Adds that half step to each plain texture2D(a,b) of a lit surface. Shadows and reflections have their own rules and stay as they are.
function finer(src,k='-.55'){let o='',i=0;for(;;){const a=src.indexOf('texture2D(',i);if(a<0)return o+src.slice(i);let d=1,c=0,j=a+10;for(;j<src.length&&d;j++){const x=src[j];if(x==='(')d++;else if(x===')')d--;else if(x===','&&d===1)c++}const q=src.slice(a+10,j-1);o+=src.slice(i,a)+'texture2D('+(c===1&&!/shadow|depths|envMap/i.test(q)?finer(q,k)+','+k:c===1?q:finer(q,k))+')';i=j}}
function finerTextures(R){const g=R.getContext(),f=g.shaderSource;if(!R.capabilities.isWebGL2||g.finer)return;g.finer=1;g.shaderSource=function(s,t){return f.call(this,s,t.includes('#define STANDARD')&&t.includes('gl_FragColor')?finer(t.replace(/texture2D\s*\(/g,'texture2D(')):t)}}
// The steady picture. The camera trembles by less than one dot, differently every frame, and the frames are added up at the
// real size of the screen. So leaves, grass and scales get finer than one single frame could be, and nothing flickers.
// Where a thing was a moment ago is worked out from its depth and the camera; the hero and the creatures bring their own steps along.
const MOVERS=6,halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
class Steady{
  constructor(lens){this.lens=lens;this.on=false;this.n=0;this.cut=true;this.j=new THREE.Vector2();this.VP=new THREE.Matrix4();this.pVP=new THREE.Matrix4();this.lp=new THREE.Vector3();this.ld=new THREE.Vector3();this.lv=false;
    const rt=()=>new THREE.WebGLRenderTarget(4,4,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:THREE.HalfFloatType,depthBuffer:false,stencilBuffer:false});this.h=[rt(),rt()];this.i=0;
    this.mc=[];this.md=[];for(let i=0;i<MOVERS;i++){this.mc.push(new THREE.Vector4(0,0,0,0));this.md.push(new THREE.Vector3())}
    const mk=(uni,fs)=>new THREE.FullScreenQuad(new THREE.ShaderMaterial({uniforms:uni,vertexShader:LENSV,fragmentShader:'precision highp float;varying vec2 u;'+fs,depthTest:false,depthWrite:false}));
    this.q=mk({c:{value:null},tD:{value:lens.rt.depthTexture},o:{value:null},px:lens.px,os:{value:new THREE.Vector2()},j:{value:this.j},M:{value:new THREE.Matrix4()},iV:{value:new THREE.Matrix4()},pV:{value:this.pVP},mc:{value:this.mc},md:{value:this.md},cut:{value:1},sc:{value:1}},`uniform sampler2D c,o;uniform highp sampler2D tD;uniform vec2 px,os,j;uniform mat4 M,iV,pV;uniform vec4 mc[${MOVERS}];uniform vec3 md[${MOVERS}];uniform float cut,sc;
vec3 Y(vec3 a){return vec3(dot(a,vec3(.25,.5,.25)),dot(a,vec3(.5,0.,-.5)),dot(a,vec3(-.25,.5,-.25)));}vec3 iY(vec3 a){float t=a.x-a.z;return vec3(t+a.y,a.x+a.z,t-a.y);}
vec4 old(vec2 q){vec2 p=q*os,a=floor(p-.5)+.5,f=p-a,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2,t0=(a-1.)/os,t3=(a+2.)/os,t12=(a+w2/w12)/os;
vec4 r=texture2D(o,vec2(t12.x,t0.y))*w12.x*w0.y+texture2D(o,vec2(t0.x,t12.y))*w0.x*w12.y+texture2D(o,t12)*w12.x*w12.y+texture2D(o,vec2(t3.x,t12.y))*w3.x*w12.y+texture2D(o,vec2(t12.x,t3.y))*w12.x*w3.y;float w=w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y;return r/w;}
void main(){vec2 q=u/px,k=floor(q+j)+.5;vec3 s=vec3(0.),s1=s,m1=vec3(0.),m2=vec3(0.),mn=vec3(9.),mx=vec3(-9.),m3=mn,x3=mx;float ws=0.,w1=0.,dn=1.,wm=0.;vec2 dk=k;
for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=k+vec2(float(x),float(y)),d=g-j-q;vec3 a=Y(texture2D(c,g*px).rgb);float w=exp(-1.9*dot(d,d)*sc);s+=a*w;ws+=w;{float v=exp(-1.1*dot(d,d));s1+=a*v;w1+=v;}wm=max(wm,w);m1+=a;m2+=a*a;m3=min(m3,a);x3=max(x3,a);if(abs(float(x))+abs(float(y))<1.5){mn=min(mn,a);mx=max(mx,a);}float z=texture2D(tD,g*px).r;if(z<dn){dn=z;dk=g;}}
s/=ws;s1/=w1;m1/=9.;vec3 sg=sqrt(max(m2/9.-m1*m1,0.));
vec4 n4=vec4(((dk-j)*px)*2.-1.,dn*2.-1.,1.),pc=M*n4,w4=iV*n4;vec3 wp=w4.xyz/w4.w;for(int i=0;i<${MOVERS};i++){vec3 e=wp-mc[i].xyz;if(mc[i].w>0.&&dot(e,e)<mc[i].w*mc[i].w){pc+=pV*vec4(md[i]*w4.w,0.);break;}}
vec2 mv=(pc.xy/pc.w-n4.xy)*.5,h=u+mv;float sp=length(mv*os);vec4 H=old(h);float N=clamp(H.a,0.,1.)*32.;vec3 b=Y(max(H.rgb,0.));
float mo=clamp(sp*.25,0.,1.),ga=mix(2.4,1.15,mo);mn=min((mn+m3)*.5,s);mx=max((mx+x3)*.5,s);vec3 lo=max(m1-sg*ga,mn),hi=min(m1+sg*ga,mx),ce=(lo+hi)*.5,ex=(hi-lo)*.5+.0015,v=b-ce,t=abs(v)/ex;float mt=max(t.x,max(t.y,t.z));if(mt>1.){b=ce+v/mt;N*=mix(1.,.45,clamp((mt-1.)*.6,0.,1.));}
if(cut>.5||h.x<0.||h.y<0.||h.x>1.||h.y>1.||pc.w<=0.)N=0.;N=min(N,mix(20.,9.,clamp(sp*.05,0.,1.)));float few=1.-smoothstep(1.,7.,N),cw=mix(max(wm,.03),.62,few);s=mix(s,s1,few);vec3 r=mix(b,s,cw/(N+cw));gl_FragColor=vec4(clamp(iY(r),0.,1.),min(N+cw,20.)/32.);}`);
    this.f=mk({c:{value:null},os:{value:this.q.material.uniforms.os.value},tm:TIME,sh:{value:.8}},`uniform sampler2D c;uniform vec2 os;uniform float tm,sh;float hh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 p=1./os;vec3 e=texture2D(c,u).rgb,b=texture2D(c,u-vec2(0.,p.y)).rgb,h=texture2D(c,u+vec2(0.,p.y)).rgb,d=texture2D(c,u-vec2(p.x,0.)).rgb,f=texture2D(c,u+vec2(p.x,0.)).rgb;vec3 mn=min(min(b,d),min(f,h)),mx=max(max(b,d),max(f,h)),lo=min(mn,e)/(4.*mx+1e-4),hi=(1.-max(mx,e))/(4.*mn-4.-1e-4),l3=max(-lo,hi);float l=max(-.1875,min(max(l3.r,max(l3.g,l3.b)),0.))*sh;vec3 r=(l*(b+d+f+h)+e)/(4.*l+1.);r+=(hh(u+fract(tm))-.5)*.013*(1.-dot(r,vec3(.2,.7,.1))*.6);gl_FragColor=vec4(clamp(r,0.,1.),1.);}`);
    const P=this.pass=new THREE.Pass();P.needsSwap=false;P.setSize=()=>{};P.render=(R,wb,rb)=>this.render(R,rb)}
  size(w,h){if(!this.on)w=h=4;for(const t of this.h)t.setSize(w,h);this.q.material.uniforms.os.value.set(w,h);this.cut=true}
  // before the scene is drawn: this frame's tremble, and whether the camera has jumped to another place
  next(cam,w,h){const U=this.q.material.uniforms,os=U.os.value,k=os.x/w,len=Math.min(48,Math.max(8,Math.ceil(8*k*k)));this.n=this.n%len+1;this.j.set(halton(this.n,2)-.5,halton(this.n,3)-.5);cam.updateMatrixWorld();const p=cam.position,f=new THREE.Vector3(0,0,-1).applyQuaternion(cam.quaternion),v=!!cam.view?.enabled;
    if(p.distanceTo(this.lp)>3||f.dot(this.ld)<.93||v!==this.lv)this.cut=true;this.lp.copy(p);this.ld.copy(f);this.lv=v;this.pVP.copy(this.VP);this.VP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);U.iV.value.copy(this.VP).invert();U.M.value.multiplyMatrices(this.pVP,U.iV.value);U.sc.value=Math.min(2.2,Math.max(1,k*k))}
  // who has moved how far since the last picture
  move(L){for(let i=0;i<MOVERS;i++){const m=L[i];if(!m){this.mc[i].w=0;continue}const o=m.o;if(!o.stp)o.stp=o.p.clone();this.mc[i].set(o.p.x,o.p.y+m.r*.55,o.p.z,m.r);this.md[i].copy(o.stp).sub(o.p);if(this.md[i].lengthSq()>4)this.md[i].set(0,0,0);o.stp.copy(o.p)}}
  render(R,rb){const t=this.h[this.i^=1],U=this.q.material.uniforms,ac=R.autoClear;R.autoClear=false;U.c.value=rb.texture;U.o.value=this.h[this.i^1].texture;U.cut.value=this.cut?1:0;this.cut=false;R.setRenderTarget(t);this.q.render(R);this.f.material.uniforms.c.value=t.texture;R.setRenderTarget(null);this.f.render(R);R.autoClear=ac}
}
