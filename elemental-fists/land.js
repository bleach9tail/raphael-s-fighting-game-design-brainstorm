// The land. A wide world with roads, mountains, lakes and cities, built in square tiles around you while you travel.
// Tiles near you are fine enough to walk on. Everything further away is one light model of the whole world.
const PHONE=COARSE,LIQ=-2.6,TS=50,TC=PHONE?25:32,CELL=TS/TC,WN=12,GN=TC*WN,WIN=TS*WN,EDGE=1060,FARC=PHONE?16:10,FARN=PHONE?200:330;
const dst2=(a,b)=>Math.sqrt(a*a+b*b);// much faster than Math.hypot
const mod=(a,n)=>((a%n)+n)%n,polar=(d,a)=>{a*=Math.PI/180;return{x:Math.sin(a)*d,z:Math.cos(a)*d,h:0}};
// the battle circles: twelve in the valley around your home, then the road leads out through the mountains
const ARENAS=[];{let a=0;for(let i=0;i<12;i++){const r=72+62*a/TAU;ARENAS.push({x:Math.sin(a)*r,z:Math.cos(a)*r,h:0});a+=58/r}let r=292;for(let i=12;i<25;i++){ARENAS.push({x:Math.sin(a)*r,z:Math.cos(a)*r,h:0});const s=150+(i-12)*7,q=r+48;a+=Math.sqrt(s*s-2304)/((r+q)/2);r=q}}
// villages and cities: distance from home, direction, size, kind (1 city, 2 great city)
const SITES=[[74,305,20],[112,66,20],[130,176,20],[178,322,29,1],[372,8,20],[500,88,20],[610,126,29,1],[655,166,20],[770,203,20],[925,272,29,2],[430,291,20],[650,335,20],[560,238,20]].map(([d,a,r,t=0],i)=>({...polar(d,a),r,i,in:0,town:t>0,great:t>1}));
// a city's citadel stands on a terrace. foot = where the stair begins, at = how far back the middle of the terrace is, r = its size, up = how high
const CITY={foot:-28,at:55,r:17.5,up:6},GREAT={foot:-28,at:62,r:24.5,up:6};SITES.forEach(s=>{if(s.town)s.c=s.great?GREAT:CITY});
// one wonder in every world that you can see from everywhere
const WONDER=polar(800,50);
function noise2(seed){const K=new Float64Array(1<<18).fill(NaN),V=new Float64Array(1<<18),h=(X,Y)=>{const i=(X&511)|(Y&511)<<9,k=X*65536+Y;if(K[i]===k)return V[i];K[i]=k;const s=Math.sin(X*127.1+Y*311.7+seed*74.7)*43758.5453;return V[i]=s-Math.floor(s)},n=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y);let u=x-X,v=y-Y;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=h(X,Y),c=h(X,Y+1),p=a+(h(X+1,Y)-a)*u;return p+(c+(h(X+1,Y+1)-c)*u-p)*v};return (x,y)=>n(x,y)*.55+n(x*2.1+9,y*2.1)*.28+n(x*4.3,y*4.3+5)*.17}
// where a spot is, seen from the middle of a city: x across, z towards the gate
const inCity=(s,x,z)=>{const dx=x-s.x,dz=z-s.z,c=Math.cos(s.in),q=Math.sin(s.in);return[dx*c-dz*q,dx*q+dz*c]};
// ---- roads ----
const ROADS=(()=>{const road=(a,b,pass)=>({a,b,ux:b.x-a.x,uz:b.z-a.z,l:(b.x-a.x)**2+(b.z-a.z)**2,pass:!!pass}),L=[road({x:0,z:22,h:0},ARENAS[0])];for(let i=0;i<24;i++)L.push(road(ARENAS[i],ARENAS[i+1],i===11));
  // a side road to a place leaves the nearest road where it comes closest
  const side=i=>{const s=SITES[i];let a={x:-19.7,z:13.8,h:0},b=1e9;if(i)for(const q of L){const t=clamp(((s.x-q.a.x)*q.ux+(s.z-q.a.z)*q.uz)/q.l,0,1),x=q.a.x+q.ux*t,z=q.a.z+q.uz*t,d=Math.hypot(x-s.x,z-s.z);if(d<b){b=d;a={x,z,h:0,on:q,t}}}s.in=Math.atan2(a.x-s.x,a.z-s.z);L.push(road(a,s))},line=(P,s)=>{for(let k=0;k+1<P.length;k++)L.push(road(P[k],P[k+1],k===0&&s!=null&&Math.hypot(P[0].x,P[0].z)<200));if(s!=null){const a=P[P.length-2],q=SITES[s];q.in=Math.atan2(a.x-q.x,a.z-q.z)}};
  [0,1,2,3,4,5,6,7,8,9].forEach(side);
  const p1=polar(236,288),p2=polar(345,293),p3=polar(560,331),q1=polar(236,229),q2=polar(405,233);
  line([ARENAS[8],p1,p2,SITES[10]],10);line([p2,polar(455,316),p3,SITES[11]],11);line([p3,polar(490,351),polar(440,17),ARENAS[12]]);line([ARENAS[6],q1,q2,SITES[12]],12);line([q2,polar(520,225),polar(660,222),ARENAS[22]]);
  // the road to the wonder ends at its foot
  {let a=null,b=1e9;for(const q of L){const t=clamp(((WONDER.x-q.a.x)*q.ux+(WONDER.z-q.a.z)*q.uz)/q.l,0,1),x=q.a.x+q.ux*t,z=q.a.z+q.uz*t,d=Math.hypot(x-WONDER.x,z-WONDER.z);if(d<b){b=d;a={x,z,h:0,on:q,t}}}WONDER.foot={x:WONDER.x+(a.x-WONDER.x)/b*82,z:WONDER.z+(a.z-WONDER.z)/b*82,h:0};L.push(road(a,WONDER.foot))}
  return L})();
// what lies near a spot, sorted into squares of 100 m
const NEAR=(()=>{const N=36,G=[...Array(N*N)].map(()=>({S:[],A:[],V:[]})),none={S:[],A:[],V:[]},R=130+71;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i-N/2+.5)*100,z=(j-N/2+.5)*100,c=G[j*N+i];for(const s of ROADS){const t=clamp(((x-s.a.x)*s.ux+(z-s.a.z)*s.uz)/s.l,0,1);if(Math.hypot(x-s.a.x-s.ux*t,z-s.a.z-s.uz*t)<R)c.S.push(s)}for(const a of ARENAS)if(Math.hypot(x-a.x,z-a.z)<R)c.A.push(a);for(const s of SITES)if(Math.hypot(x-s.x,z-s.z)<R+(s.town?200:20))c.V.push(s)}
  return (x,z)=>{const i=Math.floor(x/100)+N/2,j=Math.floor(z/100)+N/2;return i<0||j<0||i>=N||j>=N?none:G[j*N+i]}})();

// the land of your own kingdom in this world: {x,z,h,r, P: its paths [ax,az,bx,bz], F: circles with a building on them}
let REALM=null;
// the grass on your land is kept short
const mown=q=>q.kd<3?lerp(.45,1,smooth(-3,3,q.kd)):1;
// how much of a spot is path or under a building (0..1)
const realmPath=(x,z)=>{const R=REALM;let d=dst2(x-R.x,z-R.z)-4.6;for(const [ax,az,bx,bz] of R.P){const ux=bx-ax,uz=bz-az,t=clamp(((x-ax)*ux+(z-az)*uz)/(ux*ux+uz*uz+.001),0,1);d=Math.min(d,dst2(x-ax-ux*t,z-az-uz*t))}for(const [u,v,r] of R.F)d=Math.min(d,dst2(x-u,z-v)-r+1.6);return d};
// the shape of one world: at(x,z) works out one spot
function landOf(w){const n=noise2(w*13+3),amp=[17,20,22,20][w],q={h:0,td:0,th:0,ad:0,vd:0,hill:0,kd:0};
  // highlands far from home
  const high=(x,z)=>smooth(.42,.7,n(x*.0021+31,z*.0021+77))*34*smooth(225,330,Math.hypot(x,z));
  const base=(x,z)=>Math.max(LIQ+1.7,(n(x*.02,z*.02)-.36)*9+high(x,z)*.85);
  const seen=new Set();[...ARENAS,...SITES,...ROADS.flatMap(s=>[s.a,s.b])].forEach(a=>{if(seen.has(a)||a.on)return;seen.add(a);a.h=Math.hypot(a.x,a.z)<30?0:base(a.x,a.z)});ROADS.forEach(({a})=>{if(a.on)a.h=lerp(a.on.a.h,a.on.b.h,smooth(0,1,a.t))});
  function at(x,z){const r=dst2(x,z),c=NEAR(x,z),o=smooth(225,330,r);let h=(n(x*.02,z*.02)-.44)*amp;
    const tm=smooth(.42,.62,n(x*.012+40,z*.012+7)),st=3.4,f=h/st,fl=Math.floor(f);h=lerp(h,(fl+smooth(.52,.92,f-fl))*st,tm);h+=(n(x*.16,z*.16)-.5)*.9;
    h=lerp(h,LIQ-3.4,smooth(.40,.27,n(x*.017+77,z*.017+31)));q.hill=0;
    if(o>0){// the wide lands: highlands, mountain chains and lakes
      const mk=smooth(.5,.7,n(x*.0017+5,z*.0017+60))*o*smooth(EDGE+90,EDGE-60,r),rg=1-Math.abs(n(x*.0056+2,z*.0056+9)*2-1),r2=1-Math.abs(n(x*.021+9,z*.021)*2-1),lk=smooth(.37,.29,n(x*.0032+90,z*.0032+12))*o*(1-mk)*smooth(EDGE-20,EDGE-90,r);q.hill=mk;
      h+=high(x,z);if(mk>0)h+=mk*(Math.pow(rg,3)*150+rg*r2*r2*26);h=lerp(h,LIQ-4.8,lk);
      const dw=dst2(x-WONDER.x,z-WONDER.z);if(w===1){if(dw<330)h=lerp(h,Math.max(h,-6+285*Math.pow(clamp(1-dw/330,0,1),1.5)*(.86+.28*r2)-(dw<34?(34-dw)*1.5:0)),smooth(330,270,dw))}else if(dw<150)h=lerp(12+r2*3,h,smooth(60,150,dw))}
    let ad=1e3,ah=0;for(const a of c.A){const d=dst2(x-a.x,z-a.z);if(d<ad){ad=d;ah=a.h}}
    let td=1e3,th=0,pd=1e3,W=0,Y=0;for(const s of c.S){let t=((x-s.a.x)*s.ux+(z-s.a.z)*s.uz)/s.l;t=t<0?0:t>1?1:t;const X=x-s.a.x-s.ux*t,Z=z-s.a.z-s.uz*t,e2=X*X+Z*Z;if(o===0&&e2>=td*td&&!s.pass)continue;const e=Math.sqrt(e2),y=s.a.h+(s.b.h-s.a.h)*t*t*(3-2*t);if(e<td){td=e;th=y}if((s.pass||r>245)&&e<pd)pd=e;if(o>0&&e<130){const f=1-e/130,k=f*f/((e2+6)*(e2+6));W+=k;Y+=k*y}}
    if(o>0&&W>0)th=lerp(th,Y/W,o);
    const wide=(a,b,m,y)=>o>0?lerp(a,clamp(a+Math.abs(h-y)*m,a,b),o):a;
    if(td<130)h=lerp(th,h,smooth(3,wide(16,100,1.5,th),td));if(ad<130)h=lerp(ah,h,smooth(17,wide(31,95,1.1,ah),ad));
    let vd=1e3,vs=null;for(const s of c.V){const d=dst2(x-s.x,z-s.z)-s.r;if(d<vd){vd=d;vs=s}}if(vs&&vd<110)h=lerp(vs.h,h,smooth(1,wide(14,90,1.2,vs.h),vd));
    if(r<78){h=lerp(0,h,smooth(40,60,r));const an=Math.atan2(x,z),rv=51+1.6*Math.sin(an*3+1.3+w)+.9*Math.sin(an*7+w*2),cut=smooth(8.5,3.2,Math.abs(r-rv))*smooth(3.2,8.5,td)*smooth(16,24,ad)*smooth(1,8,vd);h=lerp(h,LIQ-1.5,cut);h=lerp(h,0,smooth(25,15,Math.sqrt(x*x+(z<-36?((z+36)*.8)**2:(z+36)**2))))}
    // the ring of mountains around the valley, open where a road leads out, and the wall at the end of the world
    if(r>186&&r<420||r>EDGE-120){const rg=1-Math.abs(n(x*.021+9,z*.021)*2-1),lg=n(x*.03+3,z*.03+51)*9,rr=r+lg-4.5+(n(x*.11,z*.11)-.5)*7;
      if(r>245)pd=Math.min(pd,ad-17,vd);if(r<420){const k=smooth(13,46,pd+(n(x*.05,z*.05)-.5)*12)*smooth(360,262,r+(n(x*.013,z*.013+5)-.5)*70);h+=((smooth(202,211,rr)*.42+smooth(213,221,rr)*.3+smooth(222,240,rr)*.28)*(30+rg*rg*58)+smooth(196,206,r)*2)*k}
      else{const big=smooth(.3,.7,n(x*.0024+21,z*.0024+4));h+=smooth(EDGE-40,EDGE+60,r+lg*3)*(42+rg*rg*30)+smooth(EDGE-10,EDGE+260,r+lg*6)*(30+big*190+Math.pow(1-Math.abs(n(x*.0062+3,z*.0062+8)*2-1),2)*(70+150*big))}}
    // a city: a crag behind it, a terrace with a cliff in front, and a ramp for the stair
    if(vs&&vs.town){const s=vs,C=s.c,[lx,lz]=inCity(s,x,z);if(lz<0&&lz>-300&&Math.abs(lx)<200){const S=s.h,hp=S+C.up,dP=dst2(lx,lz+C.at);
        if(s.i>3){const r2=1-Math.abs(n(x*.021+9,z*.021)*2-1);h+=smooth(s.great?165:125,15,dst2(lx*.85,lz+C.at+62))*(s.great?78:52)*(.62+.75*r2)*smooth(-24,-62,lz)}
        if(lz>-120&&Math.abs(lx)<76){const dc=dst2(lx,lz+Math.min(C.at,Math.max(0,-lz)));let k=lz>-C.at?lerp(hp,S,smooth(C.r,C.r+2.4,dP)):hp;const rt=clamp((C.foot-lz)/10.8,0,1);if(lz<C.foot+1&&lz>-C.at)k=lerp(S+C.up*rt-.12,k,rt<1?smooth(3.9,5.2,Math.abs(lx)):1);if(lz<-s.r*.7){h=lerp(k,h,smooth(C.r+4.5,C.r+22.5,dc));vd=Math.min(vd,dP-C.r)}}}}
    // your kingdom lies on level ground
    q.kd=1e3;if(REALM){const d=q.kd=dst2(x-REALM.x,z-REALM.z)-REALM.r;if(d<34)h=lerp(REALM.h,h,smooth(1,34,d))}
    q.h=h;q.td=td;q.th=th;q.ad=ad;q.vd=vd;q.r=r;return q}
  return{w,n,at,base}}

// ---- the tiles ----
const TXH={value:null},TXK={value:null},TXD={value:null},TXW={value:null},WINC={value:{x:0,y:0}};
// how a glowing thing lights its surroundings: one small picture that wraps around you
const GLB=PHONE?25:32,GLN=GLB*WN,GLT=new THREE.DataTexture(new Uint8Array(GLN*GLN*4),GLN,GLN,THREE.RGBAFormat,THREE.UnsignedByteType);GLT.magFilter=GLT.minFilter=THREE.LinearFilter;GLT.wrapS=GLT.wrapT=THREE.RepeatWrapping;GLT.clone=()=>GLT;GLT.needsUpdate=true;
const LAND={w:-1,g:null,T:[],cx:0,cz:0,R:null,todo:null,on:null,off:null,far:null};
const tkey=(i,j)=>(i+512)*1024+j+512,slotOf=(i,j)=>mod(j,WN)*WN+mod(i,WN);
let LQ1=null;// the last spot asked for outside the tiles
function H(x,z){const u=x/CELL,v=z/CELL,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,ti=Math.floor(i/TC),tj=Math.floor(j/TC),t=LAND.T[slotOf(ti,tj)];// exactly the two triangles you see, so feet stand on the picture and not next to it
  if(t&&t.key===tkey(ti,tj)){const h=t.h,k=(j-tj*TC)*(TC+1)+i-ti*TC,p=h[k+1],q=h[k+TC+1];if(a+b<=1){const o=h[k];return o+a*(p-o)+b*(q-o)}const o=h[k+TC+2];return o+(1-a)*(q-o)+(1-b)*(p-o)}
  const c=LQ1;if(!c||c.i!==i||c.j!==j||c.g!==LAND.g){const f=(X,Z)=>LAND.g?LAND.g.at(X*CELL,Z*CELL).h:0;LQ1={i,j,g:LAND.g,o:f(i,j),p:f(i+1,j),q:f(i,j+1),e:f(i+1,j+1)}}const {o,p,q,e}=LQ1;return a+b<=1?o+a*(p-o)+b*(q-o):e+(1-a)*(q-e)+(1-b)*(p-e)}
// where feet stand: the bed of the land, waist-deep in water, on top of ice, a finger deep in the crust of lava
let FLD=.8;const HW=(x,z)=>Math.max(H(x,z),LIQ-FLD);
// how steep the land is and which way it rises
const grade=(x,z)=>[(H(x+.8,z)-H(x-.8,z))/1.6,(H(x,z+.8)-H(x,z-.8))/1.6];

// how the ground looks at a spot: path, rock, wood (0..1), from the numbers of at()
const looks=(n,q,x,z,ny)=>{const r=q.r;return[Math.max(q.td<9?smooth(3.6,1.5,q.td+n(x*.2,z*.2)*2-1)*.9:0,q.ad<19?smooth(18.5,14,q.ad)*.8:0,q.vd<7?smooth(2.5,-4,q.vd+n(x*.17,z*.17)*7-3.5)*.85:0,q.kd<40?smooth(2.3,1.1,realmPath(x,z)+n(x*.2,z*.2)*1.6-.8)*.88:0,r<44?smooth(38.5,31,r+n(x*.17,z*.17)*9-4.5)*.8:0,r<62?smooth(14,11.5,Math.abs(x))*smooth(-9,-13,z)*smooth(-59,-55,z)*.9:0),1-smooth(.66,.88,ny),smooth(.38,.6,n(x*.016+11,z*.016+90))]};
{const N=TC+1,B=TC+7,V=N*N+4*N;
  // three levels of detail that share their points, each with a skirt that hides the seams
  const IX=[1,2,4].filter(s=>TC%s===0).map(s=>{const I=[],p=(i,j)=>j*N+i;for(let j=0;j<TC;j+=s)for(let i=0;i<TC;i+=s){const a=p(i,j),b=p(i+s,j),c=p(i,j+s),d=p(i+s,j+s);I.push(a,c,b,b,c,d)}
    [[i=>p(i,0),1],[i=>p(i,TC),0],[i=>p(0,i),0],[i=>p(TC,i),1]].forEach(([f,rev],e)=>{for(let i=0;i<TC;i+=s){const a=f(i),b=f(i+s),c=N*N+e*N+i,d=c+s;rev?I.push(a,b,c,b,d,c):I.push(a,c,b,b,c,d)}});return new THREE.BufferAttribute(new Uint16Array(I),1)});
  const HB=new Float32Array(B*B),PB=new Float32Array(N*N*4);
  // works one tile out, a few rows at a time, so nothing ever stutters
  function* make(ti,tj,again){const g=LAND.g,n=g.n;for(let j=0;j<B;j++){for(let i=0;i<B;i++){const x=(ti*TC+i-3)*CELL,z=(tj*TC+j-3)*CELL,q=g.at(x,z);HB[j*B+i]=q.h;if(i>2&&j>2&&i<B-3&&j<B-3){const k=((j-3)*N+i-3)*4;const l=looks(n,q,x,z,1);PB[k]=l[0];PB[k+1]=l[2];PB[k+2]=q.r<25.5||q.vd<-6||z<-12&&z>-60&&Math.abs(x)<12.5?0:mown(q);PB[k+3]=n(x*.05,z*.05)}}if(j%3===2)yield}
    const sl=slotOf(ti,tj);let t=LAND.T[sl];if(!t){const G=new THREE.BufferGeometry();t=LAND.T[sl]={h:new Float32Array(N*N),k:new Uint8Array(N*N*4),G,o:null,l:-1,sl};const A=(nm,a,s,u)=>{const b=new THREE.BufferAttribute(a,s,u);b.setUsage(THREE.DynamicDrawUsage);G.setAttribute(nm,b)};A('position',new Float32Array(V*3),3);A('normal',new Int16Array(V*4),4,true);A('color',new Uint8Array(V*3),3,true);A('mk',new Uint8Array(V*4),4,true);G.boundingSphere=new THREE.Sphere();G.setIndex(IX[0]);const m=new THREE.Mesh(G,LAND.mat);m.receiveShadow=true;m.matrixAutoUpdate=false;m.userData.keep=true;t.o=m;LAND.root.add(m)}
    else if(LAND.off&&t.key!==undefined&&!again)LAND.off(t);
    const P=t.G.attributes.position.array,M=t.G.attributes.normal.array,C=t.G.attributes.color.array,K=t.G.attributes.mk.array;let lo=1e9,hi=-1e9;
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,b=(j+3)*B+i+3,h=HB[b],x=(ti*TC+i)*CELL,z=(tj*TC+j)*CELL;t.h[k]=h;lo=Math.min(lo,h);hi=Math.max(hi,h);let nx=HB[b-1]-HB[b+1],nz=HB[b-B]-HB[b+B],ny=2*CELL;const l=1/Math.hypot(nx,ny,nz);nx*=l;ny*=l;nz*=l;
      const ao=clamp(.5+(h-(HB[b-3]+HB[b+3]+HB[b-3*B]+HB[b+3*B])/4)*.09,.3,.62),c=ao*(.86+.28*PB[k*4+3])*255,path=PB[k*4],rock=1-smooth(.66,.88,ny),wood=PB[k*4+1],grow=(1-smooth(.15,.5,path))*(1-smooth(.25,.6,rock))*smooth(LIQ+.35,LIQ+.9,h)*PB[k*4+2];
      P[k*3]=x;P[k*3+1]=h;P[k*3+2]=z;M[k*4]=nx*32767;M[k*4+1]=ny*32767;M[k*4+2]=nz*32767;C[k*3]=c;C[k*3+1]=c;C[k*3+2]=c*.98;t.k[k*4]=K[k*4]=path*255;t.k[k*4+1]=K[k*4+1]=rock*255;t.k[k*4+2]=K[k*4+2]=wood*255;K[k*4+3]=/* 0 on your own land: no lava runs there */PB[k*4+2]?clamp((PB[k*4+2]-.45)/.55,0,1)*255:255;t.k[k*4+3]=grow*255}
    for(let e=0;e<4;e++)for(let i=0;i<N;i++){const s=e===0?i:e===1?TC*N+i:e===2?i*N:i*N+TC,d=N*N+e*N+i;P[d*3]=P[s*3];P[d*3+1]=P[s*3+1]-4;P[d*3+2]=P[s*3+2];for(let c=0;c<4;c++){M[d*4+c]=M[s*4+c];K[d*4+c]=K[s*4+c];if(c<3)C[d*3+c]=C[s*3+c]}}
    for(const a in t.G.attributes)t.G.attributes[a].needsUpdate=true;const s=t.G.boundingSphere;s.center.set((ti+.5)*TS,(lo+hi)/2-2,(tj+.5)*TS);s.radius=Math.hypot(TS*.71,(hi-lo)/2+2);t.key=tkey(ti,tj);t.ti=ti;t.tj=tj;
    yield;// the same numbers for the graphics chip: heights, what grows, and how deep the water is
    const oi=mod(ti,WN)*TC,oj=mod(tj,WN)*TC,D=LAND.D,S=LAND.S;for(let j=0;j<TC;j++)for(let i=0;i<TC;i++){const k=j*N+i,d=(oj+j)*GN+oi+i,e=j*TC+i,h=t.h[k],dp=clamp((LIQ-h)/6,0,1)*255;D.h[d]=S.h[e]=h;D.d[d]=S.d[e]=dp;for(let c=0;c<4;c++)D.k[d*4+c]=S.k[e*4+c]=t.k[k*4+c]}
    if(LAND.live)for(const [a,b] of[['h',TXH],['k',TXK],['d',TXD]]){const x=LAND.X[a];LAND.R.copyTextureToTexture({x:oi,y:oj},x,b.value)}
    mask();yield;if(LAND.on)yield* LAND.on(t);if(LAND.live)for(let j=-1;j<2;j++)for(let i=-1;i<2;i++)DIM.add(tkey(ti+i,tj+j))}
  // which tiles are there: the light model of the world is not drawn in their place
  const mask=()=>{const M=LAND.D.w;M.fill(0);for(const t of LAND.T)if(t&&Math.abs(t.ti+.5-LAND.cx)<WN/2&&Math.abs(t.tj+.5-LAND.cz)<WN/2)M[t.sl]=255;TXW.value.needsUpdate=true;WINC.value.x=LAND.cx*TS;WINC.value.y=LAND.cz*TS};
  const tex=(a,n,f,ty,fi)=>{const t=new THREE.DataTexture(a,n,n,f,ty);t.minFilter=t.magFilter=fi;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.needsUpdate=true;return t};
  LAND.open=(w,R,root,mats)=>{if(!LAND.D){const q=TC*TC;LAND.D={h:new Float32Array(GN*GN),k:new Uint8Array(GN*GN*4),d:new Uint8Array(GN*GN),w:new Uint8Array(WN*WN)};LAND.S={h:new Float32Array(q),k:new Uint8Array(q*4),d:new Uint8Array(q)};const D=LAND.D,S=LAND.S,F=THREE.FloatType,U=THREE.UnsignedByteType,NF=THREE.NearestFilter,LF=THREE.LinearFilter;
      TXH.value=tex(D.h,GN,THREE.RedFormat,F,NF);TXK.value=tex(D.k,GN,THREE.RGBAFormat,U,LF);TXD.value=tex(D.d,GN,THREE.LuminanceFormat,U,LF);TXW.value=tex(D.w,WN,THREE.LuminanceFormat,U,NF);LAND.X={h:tex(S.h,TC,THREE.RedFormat,F,NF),k:tex(S.k,TC,THREE.RGBAFormat,U,LF),d:tex(S.d,TC,THREE.LuminanceFormat,U,LF),g:tex(new Uint8Array(GLB*GLB*4),GLB,THREE.RGBAFormat,U,LF)}}
    LAND.close();LAND.w=w;LAND.R=R;LAND.root=root;LAND.mat=mats[0];LAND.g=landOf(w);LAND.live=false;LAND.far=far(mats[1]);root.add(LAND.far)};
  LAND.close=()=>{for(const t of LAND.T)if(t){t.G.setIndex(null);t.G.dispose()}LAND.T=[];LAND.todo=null;LAND.on=LAND.off=null;LAMPS.clear();DIM.clear();PNT.clear();if(LAND.far){LAND.far.children.forEach(m=>m.geometry.dispose());LAND.far=null}};
  // everything around a spot at once: when a world opens or you travel
  LAND.fill=(x,z,r=1e9)=>{if(LAND.todo)while(!LAND.todo.next().done);LAND.cx=Math.round(x/TS);LAND.cz=Math.round(z/TS);LAND.todo=null;for(let j=-WN/2;j<WN/2;j++)for(let i=-WN/2;i<WN/2;i++){const a=LAND.cx+i,b=LAND.cz+j,t=LAND.T[slotOf(a,b)];if(t&&t.key===tkey(a,b)||Math.hypot((a+.5)*TS-x,(b+.5)*TS-z)>r)continue;for(const _ of make(a,b));}mask()};
  // a little more land every frame, the nearest missing tile first
  LAND.tick=(x,z,ms=1.6)=>{const T0=performance.now();if(Math.abs(x/TS-LAND.cx)>.65||Math.abs(z/TS-LAND.cz)>.65){const far=Math.hypot(x/TS-LAND.cx,z/TS-LAND.cz)>3;LAND.cx=Math.round(x/TS);LAND.cz=Math.round(z/TS);if(far)LAND.fill(x,z,130);mask()}
    do{if(!LAND.todo){let b=null,bd=1e9;for(let j=-WN/2;j<WN/2;j++)for(let i=-WN/2;i<WN/2;i++){const a=LAND.cx+i,c=LAND.cz+j,t=LAND.T[slotOf(a,c)];if(t&&t.key===tkey(a,c))continue;const d=Math.hypot((a+.5)*TS-x,(c+.5)*TS-z);if(d<bd){bd=d;b=[a,c]}}if(!b)break;LAND.todo=make(...b)}if(LAND.todo.next().done)LAND.todo=null}while(performance.now()-T0<ms);
    for(let n=0;DIM.size&&n<2;){const k=DIM.values().next().value,t=LAND.T.find(t=>t&&t.key===k);DIM.delete(k);if(t){glowTile(t);n++}}LAND.painted();
    const k=PHONE?.5:ULTRA?1.35:1;for(const t of LAND.T)if(t){const d=Math.hypot(clamp(x,t.ti*TS,t.ti*TS+TS)-x,clamp(z,t.tj*TS,t.tj*TS+TS)-z),l=Math.min(IX.length-1,d>150*k?2:d>75*k?1:0);if(l!==t.l){t.l=l;t.G.setIndex(IX[l])}}
    return!!LAND.todo};
  // the paths have changed: paint the tiles around a spot again, one a frame
  const PNT=new Set();LAND.paint=(x,z,r)=>{for(const t of LAND.T)if(t&&t.key!==undefined&&dst2(clamp(x,t.ti*TS,t.ti*TS+TS)-x,clamp(z,t.tj*TS,t.tj*TS+TS)-z)<r)PNT.add(t)};
  LAND.painted=()=>{const t=PNT.values().next().value;if(!t)return false;PNT.delete(t);if(t.key===undefined)return true;const g=LAND.g,K=t.G.attributes.mk,a=K.array;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i,x=(t.ti*TC+i)*CELL,z=(t.tj*TC+j)*CELL,q=g.at(x,z),path=looks(g.n,q,x,z,1)[0],rock=t.k[k*4+1]/255;t.k[k*4]=a[k*4]=path*255;t.k[k*4+3]=(1-smooth(.15,.5,path))*(1-smooth(.25,.6,rock))*smooth(LIQ+.35,LIQ+.9,t.h[k])*(q.r<25.5||q.vd<-6?0:mown(q))*255}
    for(let e=0;e<4;e++)for(let i=0;i<N;i++)a[(N*N+e*N+i)*4]=a[(e===0?i:e===1?TC*N+i:e===2?i*N:i*N+TC)*4];K.needsUpdate=true;
    const oi=mod(t.ti,WN)*TC,oj=mod(t.tj,WN)*TC,D=LAND.D.k,S=LAND.S.k;for(let j=0;j<TC;j++)for(let i=0;i<TC;i++)for(let c=0;c<4;c++)D[((oj+j)*GN+oi+i)*4+c]=S[(j*TC+i)*4+c]=t.k[(j*N+i)*4+c];if(LAND.live)LAND.R.copyTextureToTexture({x:oi,y:oj},LAND.X.k,TXK.value);return true};
  // the shape of the land has changed: build the tiles there again at once, and the light model too
  LAND.redo=(x,z,r)=>{if(LAND.todo)while(!LAND.todo.next().done);LAND.todo=null;for(const t of LAND.T)if(t&&t.key!==undefined&&dst2(clamp(x,t.ti*TS,t.ti*TS+TS)-x,clamp(z,t.tj*TS,t.tj*TS+TS)-z)<r){LAND.off&&LAND.off(t);for(const _ of make(t.ti,t.tj,1));}LQ1=null;
    for(const m of LAND.far.children){const p=m.geometry.attributes.position,a=p.array;let c=0;for(let i=0;i<a.length;i+=3)if(Math.abs(a[i]-x)<r&&Math.abs(a[i+2]-z)<r){a[i+1]=LAND.g.at(a[i],a[i+2]).h-1.4;c=1}if(c)p.needsUpdate=true}};
  // the whole world as one light model
  function far(mat){const g=LAND.g,n=g.n,F=FARC,W=FARN,HF=new Float32Array((W+3)**2),L=new Uint8Array((W+1)**2*3),O=W/2*F,G=new THREE.Group(),Q=25,ix=[];for(let j=-1;j<=W+1;j++)for(let i=-1;i<=W+1;i++){const x=i*F-O,z=j*F-O,q=g.at(x,z);HF[(j+1)*(W+3)+i+1]=q.h;if(i>=0&&j>=0&&i<=W&&j<=W){const l=looks(n,q,x,z,1),k=(j*(W+1)+i)*3;L[k]=l[0]*160;L[k+2]=l[2]*255}}
    for(let j=0;j<Q;j++)for(let i=0;i<Q;i++){const a=j*(Q+1)+i,b=a+Q+1;ix.push(a,b,a+1,a+1,b,b+1)}const I=new THREE.BufferAttribute(new Uint16Array(ix),1);
    for(let J=0;J+Q<=W;J+=Q)for(let I0=0;I0+Q<=W;I0+=Q){if(Math.hypot((I0+Q/2)*F-O,(J+Q/2)*F-O)>O*1.06)continue;const v=(Q+1)**2,P=new Float32Array(v*3),M=new Int16Array(v*4),C=new Uint8Array(v*3),K=new Uint8Array(v*4);for(let j=0;j<=Q;j++)for(let i=0;i<=Q;i++){const k=j*(Q+1)+i,a=I0+i,b=J+j,c=(b+1)*(W+3)+a+1,h=HF[c];let nx=HF[c-1]-HF[c+1],nz=HF[c-W-3]-HF[c+W+3];const l=1/Math.hypot(nx,2*F,nz),ny=2*F*l,ao=clamp(.5+(h-(HF[c-1]+HF[c+1]+HF[c-W-3]+HF[c+W+3])/4)*.03,.34,.62)*255;
        P[k*3]=a*F-O;P[k*3+1]=h-1.4;P[k*3+2]=b*F-O;M[k*4]=nx*l*32767;M[k*4+1]=ny*32767;M[k*4+2]=nz*l*32767;C[k*3]=C[k*3+1]=ao;C[k*3+2]=ao*.98;const s=(b*(W+1)+a)*3;K[k*4]=L[s];K[k*4+1]=(1-smooth(.66,.88,ny))*255;K[k*4+2]=L[s+2];K[k*4+3]=255}
      const B=new THREE.BufferGeometry();B.setAttribute('position',new THREE.BufferAttribute(P,3));B.setAttribute('normal',new THREE.BufferAttribute(M,4,true));B.setAttribute('color',new THREE.BufferAttribute(C,3,true));B.setAttribute('mk',new THREE.BufferAttribute(K,4,true));B.setIndex(I);const m=new THREE.Mesh(B,mat);m.receiveShadow=false;m.matrixAutoUpdate=false;m.userData.keep=true;G.add(m)}
    LAND.FH=HF;LAND.FL=L;G.userData.keep=true;return G}}

// ---- magic light: every glowing thing in a world is poured into one small map, and every surface nearby is lit by it ----
// lamps that always stay, sorted by tile. A tile's own crystals and mushrooms are in its list "wl". DIM: tiles whose light has to be poured again
const LAMPS=new Map(),DIM=new Set();
const lampOf=(x,y,z,r,c,k)=>{c=c.isColor?c:col(c);return{x,y,z,r,k,a:c.r,b:c.g,c:c.b}};
function glowAt(x,y,z,r,c,k=1){const L=lampOf(x,y,z,r,c,k);for(let j=Math.floor((z-r)/TS);j<=Math.floor((z+r)/TS);j++)for(let i=Math.floor((x-r)/TS);i<=Math.floor((x+r)/TS);i++){const q=tkey(i,j),l=LAMPS.get(q);l?l.push(L):LAMPS.set(q,[L]);if(LAND.live)DIM.add(q)}return L}
// take a light away again
function glowOff(L){LAMPS.forEach((l,q)=>{const i=l.indexOf(L);if(i>=0){l.splice(i,1);if(LAND.live)DIM.add(q)}})}
const GLS=new Float32Array(GLB*GLB*5),NONE=[];
function glowTile(t){GLS.fill(0);const s=TS/GLB,X=t.ti*TS,Z=t.tj*TS,pour=L=>{const u=(L.x-X)/s-.5,v=(L.z-Z)/s-.5,R=L.r/s;if(u<-R||v<-R||u>GLB-1+R||v>GLB-1+R)return;for(let j=Math.max(0,Math.ceil(v-R));j<=Math.min(GLB-1,v+R);j++)for(let i=Math.max(0,Math.ceil(u-R));i<=Math.min(GLB-1,u+R);i++){const d2=((i-u)**2+(j-v)**2)/(R*R);if(d2>=1)continue;const w=(1-d2)**2/(1+d2*5)*L.k,o=(j*GLB+i)*5;GLS[o]+=L.a*w;GLS[o+1]+=L.b*w;GLS[o+2]+=L.c*w;GLS[o+3]+=w;GLS[o+4]+=L.y*w}};
  (LAMPS.get(t.key)||NONE).forEach(pour);for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=LAND.T[slotOf(t.ti+i,t.tj+j)];if(q&&q.wl&&q.key===tkey(t.ti+i,t.tj+j))q.wl.forEach(pour)}
  const S=LAND.X.g.image.data,D=GLT.image.data,oi=mod(t.ti,WN)*GLB,oj=mod(t.tj,WN)*GLB,q=TC/GLB;for(let j=0;j<GLB;j++)for(let i=0;i<GLB;i++){const o=(j*GLB+i)*5,e=(j*GLB+i)*4,d=((oj+j)*GLN+oi+i)*4;for(let c=0;c<3;c++)S[e+c]=D[d+c]=Math.min(255,Math.sqrt(GLS[o+c]/4)*255);const w=GLS[o+3],y=w>.01?GLS[o+4]/w:t.h[(j*q|0)*(TC+1)+(i*q|0)];S[e+3]=D[d+3]=clamp((y+10)/70,0,1)*255}
  if(LAND.live)LAND.R.copyTextureToTexture({x:oi,y:oj},LAND.X.g,GLT)}
// a world is complete: pour all its light, and from now on the land grows around you
function glowDone(){for(const t of LAND.T)if(t)glowTile(t);GLT.needsUpdate=TXH.value.needsUpdate=TXK.value.needsUpdate=TXD.value.needsUpdate=true;DIM.clear();LAND.live=true}
// ---- everything you cannot walk through, sorted into squares, so only what is near has to be looked at ----
function solids(){const G=new Map(),C=24,PAD=3,key=(i,j)=>(i+512)*1024+j+512,each=(o,f)=>{const R=o.r+PAD;for(let j=Math.floor((o.z-R)/C);j<=Math.floor((o.z+R)/C);j++)for(let i=Math.floor((o.x-R)/C);i<=Math.floor((o.x+R)/C);i++)f(key(i,j))};
  return{all(){const S=new Set();G.forEach(l=>l.forEach(o=>S.add(o)));return[...S]},push(o){each(o,k=>{const l=G.get(k);l?l.push(o):G.set(k,[o])})},pull(o){each(o,k=>{const l=G.get(k),i=l?l.indexOf(o):-1;if(i>=0)l.splice(i,1)})},
    // everything that could touch a circle of up to 3 m here
    at:(x,z)=>G.get(key(Math.floor(x/C),Math.floor(z/C)))||NONE,
    near(x,z,r){const S=new Set();for(let j=Math.floor((z-r)/C);j<=Math.floor((z+r)/C);j++)for(let i=Math.floor((x-r)/C);i<=Math.floor((x+r)/C);i++)for(const o of G.get(key(i,j))||NONE)if((o.x-x)**2+(o.z-z)**2<(o.r+r)**2)S.add(o);return[...S]}}}
// for shaders: heights, plants and light come from pictures that repeat every WIN metres. near1(p) says whether a spot is on the fine tiles.
const WINF=`uniform vec2 wnC;uniform sampler2D tW;float near1(vec2 p){vec2 d=abs(p-wnC);return max(d.x,d.y)<${WIN/2}.?texture2D(tW,p*${(1/WIN).toFixed(8)}).r:0.;}`;
