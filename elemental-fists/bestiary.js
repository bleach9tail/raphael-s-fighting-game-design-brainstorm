// The 100 mythical creatures: which artist-made body each one wears, its colours, its extra parts, and how it moves.
const GEO={},geo=(k,f)=>GEO[k]||(GEO[k]=f());
function mergeG(L){const P=[],N=[],U=[],I=[];let o=0;for(const [g,m] of L){const q=g.clone();if(m)q.applyMatrix4(m);const p=q.attributes.position,n=q.attributes.normal,u=q.attributes.uv;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));U.push(u?u.getX(i):0,u?u.getY(i):0)}const x=q.index?q.index.array:[...Array(p.count).keys()];for(let i=0;i<x.length;i++)I.push(x[i]+o);o+=p.count;q.dispose()}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g}
// a tapered horn along a curve, with growth rings
function hornGeo(pts,r,rings=16,seg=26,rad=10,amp=.09){const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),fr=c.computeFrenetFrames(seg),P=[],U=[],I=[];for(let i=0;i<=seg;i++){const t=i/seg,q=c.getPointAt(t),R=r*Math.pow(1-t,.75)*(1+amp*Math.sin(t*rings*TAU)*(1-t))+r*.015;for(let k=0;k<=rad;k++){const a=k/rad*TAU,s=Math.sin(a)*R,e=Math.cos(a)*R,n=fr.normals[i],b=fr.binormals[i];P.push(q.x+n.x*e+b.x*s,q.y+n.y*e+b.y*s,q.z+n.z*e+b.z*s);U.push(k/rad*2,t*4)}}for(let i=0;i<seg;i++)for(let k=0;k<rad;k++){const a=i*(rad+1)+k,b=a+rad+1;I.push(a,a+1,b,b,a+1,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return g}
const HORN={
  back:()=>hornGeo([[0,0,0],[.12,.35,-.12],[.22,.62,-.45],[.24,.72,-.9]],.105),
  bull:()=>hornGeo([[0,0,0],[.34,.06,.02],[.62,.24,.14],[.66,.62,.3]],.115,12),
  ram:()=>hornGeo([[0,0,0],[.14,.24,-.18],[.32,.12,-.5],[.42,-.22,-.44],[.46,-.34,-.1],[.54,-.18,.14]],.14,24,40),
  up:()=>hornGeo([[0,0,0],[.06,.3,.06],[.02,.62,.02],[-.04,.95,-.1]],.09,10),
  uni:()=>hornGeo([[0,0,0],[0,.4,.1],[0,.8,.2],[0,1.2,.3]],.07,14,30,12,.12),
  tusk:()=>hornGeo([[0,0,0],[.1,.06,.16],[.17,.22,.24],[.16,.42,.2]],.07,4,16,8,.03),
  antler:()=>mergeG([[hornGeo([[0,0,0],[.2,.4,-.2],[.52,.8,-.24],[.62,1.35,.04]],.062,5,30,8,.05)],[hornGeo([[.05,.1,-.05],[.1,.26,.18],[.12,.5,.32]],.036,3,12,6)],[hornGeo([[.22,.42,-.2],[.3,.62,.06],[.3,.9,.2]],.036,3,12,6)],[hornGeo([[.42,.68,-.24],[.66,.82,-.34],[.88,1.12,-.34]],.034,3,12,6)],[hornGeo([[.55,.9,-.2],[.44,1.12,-.06],[.36,1.42,.02]],.03,3,12,6)],[hornGeo([[.6,1.1,-.1],[.78,1.3,-.1],[.88,1.55,.0]],.026,3,12,6)]])};
const hornMat=(c,gl,k)=>{const m=new THREE.MeshStandardMaterial({color:col(c),roughness:.42,side:2}),u={hG:{value:col(gl)},hK:{value:k},hT:WAVE};m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);nearCut(s,m);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vHu;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHu=uv;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vHu;uniform vec3 hG;uniform float hK,hT;').replace('#include <color_fragment>','float ht=vHu.y*.25,hr=abs(fract(vHu.y*3.)-.5)*2.;diffuseColor.rgb*=mix(.35,1.25,ht)*(.82+.25*hr);').replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=diffuseColor.rgb*(.12+.5*max(dot(normal,vec3(-.42,.52,.744)),0.))+hG*hK*(smoothstep(.45,1.,ht)*1.5+smoothstep(.82,1.,hr)*.7*(1.-ht))*(.75+.25*sin(hT*2.-ht*9.));`)};m.customProgramCacheKey=()=>'hornglow2';return m};

// ---- the bodies: ar what kind of fighter, k size, R how wide it counts, det its skin, seat along the spine (0 hips, 1 shoulders) ----
const BODY={
  wolf:{ar:'wolf',k:2.3,R:1.6,det:'fur',leap:1},hell:{ar:'wolf',k:2.3,R:1.6,det:'wart',leap:1},fox:{ar:'wolf',k:2.2,R:1.5,det:'fur',leap:1},lion:{ar:'lion',k:2.45,R:1.7,det:'fur',leap:1},tiger:{ar:'lion',k:2.45,R:1.7,det:'fur',leap:1},cat:{ar:'lion',k:2.35,R:1.6,det:'fur',leap:1},
  cow:{ar:'bull',k:2.6,R:1.8,det:'fur'},pig:{ar:'bull',k:2.6,R:1.8,det:'fur'},deer:{ar:'horse',k:2.2,R:1.5,det:'fur'},moose:{ar:'horse',k:2.4,R:1.7,det:'fur'},horsew:{ar:'horse',k:2.4,R:1.6,det:'fur'},rabbit:{ar:'wolf',k:2.1,R:1.5,det:'fur',leap:1},
  lizard:{ar:'rex',k:3.1,R:1.9,det:'scale'},predator:{ar:'rex',k:2.9,R:1.9,det:'wart',leap:1},rex:{ar:'rex',k:3.1,R:1.9,det:'wart'},turtle:{ar:'rex',k:2.6,R:2.2,det:'wart'},
  wyvern:{ar:'dragon',k:2.9,R:2,det:'scale',wings:1},euro:{ar:'dragon',k:2.6,R:2,det:'scale',wings:1},drake:{ar:'dragon',k:3,R:2.1,det:'scale',wings:1},falcias:{ar:'dragon',k:2.3,R:2.1,det:'scale',wings:1},demon:{ar:'dragon',k:2.6,R:1.9,det:'wart',wings:1},
  falcon:{ar:'eagle',k:2.3,R:1.5,seat:[0,1.005,.27],det:'fur',wings:1,fowl:1,leap:1},eagle:{ar:'eagle',k:2.1,R:1.6,det:'fur',bird:1,leap:1},phoenix:{ar:'eagle',k:2.4,R:1.6,det:'fur',bird:1,leap:1},quetz:{ar:'eagle',k:2.9,R:1.7,det:'fur',bird:1,leap:1},levi:{ar:'eagle',k:2.9,R:1.8,det:'wart',bird:1,leap:1},spaced:{ar:'eagle',k:2.8,R:1.6,det:'scale',bird:1,leap:1},
  snake:{ar:'snake',k:2.6,R:1.8,det:'scale'},spider:{ar:'spider',k:2.9,R:1.9,det:'wart',leap:1},scorpion:{ar:'spider',k:3,R:1.9,det:'plate'},crab:{ar:'spider',k:2.4,R:2,det:'plate',leap:1},
  troll:{ar:'giant',k:2.7,R:1.7,det:'wart'},ogre:{ar:'giant',k:2.8,R:1.7,det:'wart'},lava:{ar:'giant',k:2.8,R:1.8,det:'plate'},ice:{ar:'giant',k:2.8,R:1.8,det:'plate'},brute:{ar:'giant',k:2.7,R:1.7,det:'fur'},skel:{ar:'giant',k:2.7,R:1.4,det:'plate'},lord:{ar:'giant',k:2.8,R:1.4,det:'plate'},mino:{ar:'giant',k:2.8,R:1.6,det:'fur'},forest:{ar:'giant',k:2.8,R:1.8,det:'wart'},tree:{ar:'giant',k:3,R:1.5,det:'wart'}};
// hair length (l) and where it grows longer: chest, tail, front half (front), a crest (back), kept on the legs (leg)
// e: where the eye sits in the resting body (how far forward, how high) and how big it is; s: size of the single hairs
const FUR={wolf:{l:.036,chest:1.9,tail:1.8,e:[.8245,.847,.017]},fox:{l:.032,chest:1.7,tail:2.3,s:2.6,e:[.8695,.851,.0135]},lion:{l:.017,chest:1.3,e:[.922,.914,.0165]},tiger:{l:.022,chest:1.9,e:[.922,.914,.0165]},cat:{l:.017,chest:1.2,e:[.833,.623,.02]},cow:{l:.026,chest:2,front:2.4,nz:.17,fc:.42,e:[.906,.68,.024]},pig:{l:.05,chest:1.5,front:1.5,e:[.731,.678,.019]},deer:{l:.018,top:1.64,chest:2.6,tail:2,e:[.63,1.497,.03]},moose:{l:.026,chest:3.4,tail:1.6,e:[.702,1.17,.026]},horsew:{l:.008,leg:.9,e:[.805,1.316,.024]},rabbit:{l:.036,chest:1.9,tail:1.6,e:[.834,1.134,.046]},brute:{l:.06},mino:{l:.022,leg:1,horn:.13}};
// b body · c [main, back, belly, marks] · k how far these cover the painted coat · g glow, gl its colour · p pattern (f how fine, amt how strong) · kit what it wears
const LOOK={
 'Jackalope King':{b:'rabbit',even:.9,c:['#b8763c','#6e3f1c','#f0dcc0','#f4e4b8'],gl:'#8dff6a',k:.8,kit:[['antlers','#e8d49a',.62],['ruff',.1]]},
 'Kodama Giant':{b:'forest',c:['#8d9a6a','#4c6a34','#d8d8a8','#7fd07a'],gl:'#7dffb0',k:.45,g:.9},
 'Barghest':{b:'wolf',c:['#3a3650','#17142a','#6a5a78','#7a2838'],gl:'#ff4a30',k:.95,g:.8,kit:[['ridge','#1a1628','#ff4a30',.2,.6]]},
 'Blueflame Dragon':{b:'wyvern',c:['#1c49a8','#0c2260','#7fb4dc','#36a0ff'],gl:'#4fc4ff',k:.9,g:.9,big:1.1},
 'Forest Troll':{b:'troll',c:['#6d8a4a','#3c5426','#b8b878','#5a7a30'],gl:'#a0ff50',k:.55,g:.25,kit:[['horns','ram','#b8a47a',.36]]},
 'Kelpie':{b:'horsew',c:['#1f6a78','#0e3a4c','#a8e0d0','#46c0b0'],gl:'#50ffe0',k:.92,g:.6,wet:.8,p:3,amt:.5,kit:[['mane','#0f4a48','#58d8b8',.3,.9],['taily','#0f4a48','#58d8b8',.34]]},
 'Basilisk':{b:'lizard',c:['#3f9a34','#1c5428','#e8dc80','#e8c030'],gl:'#c8ff40',k:.75,g:.6,p:1,f:14,amt:.6,kit:[['crown','#e8c040',.5],['ridge','#e8a020','#fff080',.18,.5]]},
 'Stymphalian Bird':{b:'eagle',c:['#a8703a','#5c3416','#e8c890','#f0b048'],gl:'#ffb040',k:.85,g:.5,metal:1,rough:.32},
 'Arachne':{b:'spider',c:['#5a3a78','#2a1840','#b088c0','#e060c0'],gl:'#e070ff',k:.85,g:.7,p:2,f:6,amt:.6},
 'Nemean Lion':{b:'lion',k:.12,gl:'#ffd060',c:['#c08a3c','#8a5a24','#e8cc94','#c08a3c'],g:.1,big:1.08,kit:[['mane','#3a2010','#a87838',.27,1.1],['tuft','#4a2a14']]},
 'Leshy':{b:'tree',k:.15,gl:'#a8ff60',c:['#6a5434','#3a4a20','#a89060','#6a8a30'],g:.5},
 'Erymanthian Boar':{b:'pig',c:['#4a3222','#22160e','#7a5c42','#3a2416'],gl:'#ff8040',k:.96,g:.25,big:1.1,kit:[['tusks',.62],['bristle','#2a1a10','#7a5434',.17,1]]},
 'Amphisbaena':{b:'snake',c:['#7a5a9a','#3e2a58','#e0c0a0','#e0b84a'],gl:'#ffd060',k:.85,g:.4,p:2,f:9,amt:.7,heads:[[1.1,.05,.95,.4]],yaw:-.55},
 'Griffin':{b:'lion',k:.2,c:['#a87a3c','#6a4a22','#dcc494','#a87a3c'],gl:'#ffe0a0',g:.1,nohead:1,kit:[['head','eagle',[0,.97,.62],[.05,0,0],1.5],['ruff2','#f4ead8','#b89468',.13,[.84,.5,.2]],['wings','eagle',.82],['tuft','#5a3414']]},
 'Minotaur':{b:'mino',k:.5,c:['#6a4630','#3c2416','#a07a5a','#4a2c1c'],gl:'#ff9040',g:.2,fat:1.24,headS:1.3,kit:[['hide','#3a2214','#6a4228'],['hips',.16]]},
 'Ceryneian Hind':{b:'deer',even:.5,c:['#a8743c','#6a4420','#e8d4ac','#f4e6c0'],gl:'#ffd860',k:.72,g:.35,p:2,f:9,amt:.35,kit:[]},
 'Hippogriff':{b:'horsew',k:.6,c:['#8a7054','#5a4632','#d8c8a8','#8a7054'],gl:'#e0f0ff',g:.1,nohead:1,kit:[['head','eagle',[0,1.4,.74],[.1,0,0],1.3],['ruff2','#f2eadc','#a08a70',.13,[1.2,.62,.22]],['wings','eagle',.86],['taily','#4a3624','#8a7050',.34]]},
 'Jorogumo':{b:'spider',c:['#c09a18','#1c1810','#e0c040','#14110c'],gl:'#ffe040',k:.95,g:.5,p:1,f:12,amt:.9},
 'Cyclops':{b:'ogre',k:.45,c:['#b0826a','#7a5240','#d8b498','#8a5a48'],gl:'#80ffb0',g:.12,kit:[['cyclops']]},
 'Qilin':{b:'deer',even:.85,c:['#3f9a88','#1c5a58','#f0dca0','#ffd048'],gl:'#ffd860',k:.9,g:.6,p:3,amt:.6,det:'scale',kit:[['mane','#d08a20','#ffe890',.24,.8],['taily','#d08a20','#ffe890',.26]]},
 'Lindworm':{b:'rex',c:['#3f7a50','#1a3c26','#c0c080','#1a3a24'],gl:'#a0ffb0',k:.85,g:.4,p:1,f:9,amt:.6,kit:[['ridge','#24382a','#b8d890',.26,.5],['horns','back','#c8b890',.3]]},
 'Manticore':{b:'lion',k:.75,c:['#9a4028','#5a1e14','#d0a080','#9a4028'],gl:'#ff6040',g:.25,notail:1,kit:[['mane','#2c1210','#8a2a18',.27,1.1],['wings','euro',.62,['#7a2a20','#3a1410','#b05a40','#4a1a14']],['part','scorpion','tail',[0,.86,-.62],[-.1,0,0],.95,['#6a2418','#3a1410','#a05a40','#ff9040']]]},
 'Thunderbird':{b:'eagle',c:['#28406a','#101c38','#a8b8d0','#ffd848'],gl:'#60b0ff',k:.85,g:.9,big:1.15,kit:[['ridge','#ffd040','#fff8c0',.22,.8]]},
 'Green Man':{b:'forest',k:.75,c:['#465a2c','#26361a','#9aa468','#5e7c3a'],gl:'#c0ff60',g:.4,kit:[['antlers','#7a5c38',.5],['leaves','#2c5a18','#a0d048']]},
 'Lernaean Hydra':{b:'snake',c:['#2f6a5a','#123428','#c8c880','#0e2c1c'],gl:'#90ff80',k:.88,g:.5,p:1,f:9,amt:.6,big:1.12,heads:[[.62,.1,.92,.25],[-.62,.1,.92,.5],[1.25,.3,.84,.75],[-1.25,.3,.84,1]]},

 'Salamander':{b:'lizard',c:['#241c1a','#0c0908','#7a3a18','#ff7a18'],gl:'#ff7a20',k:.95,g:1.5,p:2,f:5,amt:.8},
 'Hellhound':{b:'hell',k:.1,c:['#2a2024','#120c0e','#5a3028','#ff5a20'],gl:'#ff5a18',g:.8},
 'Flame Imp Lord':{b:'demon',k:.35,c:['#a03020','#4a100c','#d88040','#ffb030'],gl:'#ffa030',g:.9},
 'Karkinos':{b:'crab',k:.88,p:3,amt:.55,c:['#5c2018','#1c0e10','#c8703c','#ff8a3c'],gl:'#ff9040',g:.4,wet:.4},
 'Kasha':{b:'cat',k:.7,c:['#4a2c50','#1e1028','#a06a80','#ff7a28'],gl:'#ff8a30',g:.8,p:1,f:9,amt:.4,tails:[[.5,.5,1,.3]],tailUp:.4,kit:[['ridge','#c04a18','#ffd060',.26,1]]},
 'Cherufe':{b:'lava',k:.1,c:['#2a2220','#120e0c','#4a3830','#ff7020'],gl:'#ff6a18',g:1.4},
 'Firebird':{b:'quetz',c:['#e0702c','#8a2410','#ffd880','#ffe060'],gl:'#ffb030',k:.92,g:1.1,flame:1,kit:[['neckmane','#ff9020','#fff0a0',.16]]},
 'Orthrus':{b:'wolf',c:['#5a3a2c','#241612','#a8785a','#ff7a30'],gl:'#ff7030',k:.95,g:.5,heads:[[.95,.05,.96,.35]],yaw:-.45,kit:[['ruff',.13]]},
 'Zmey':{b:'euro',k:.85,even:.5,c:['#7a4038','#36181a','#d09060','#ff9a40'],gl:'#ff9040',g:.6,heads:[[1,-.1,.92,.3],[-1,-.1,.92,.6]]},
 'Oni':{b:'troll',k:.85,c:['#b03428','#6a1612','#d8806a','#4a0a08'],gl:'#ffc040',g:.3,kit:[['horns','up','#f0dca8',.34]]},
 'Girtablilu':{b:'scorpion',k:.6,c:['#8a5430','#40220f','#d8a868','#ffb040'],gl:'#ffc050',g:.6,big:1.1},
 'Chimera':{b:'lion',k:.45,c:['#a86434','#6a3818','#e0b888','#a86434'],gl:'#ff8040',g:.2,notail:1,kit:[['mane','#3a1a10','#c05a20',.27,1.1],['goat'],['part','snake','neck',[0,.86,-.62],[0,Math.PI,0],.5,['#5a7a34','#2c401a','#c0c070','#d0a030']]]},
 'Khalkotauroi':{b:'cow',even:1,c:['#a86c34','#5a3214','#e0a860','#ffc060'],gl:'#ff8a30',k:.97,g:1,metal:1,rough:.3,p:3,amt:.3,headS:1.12,kit:[['horns','bull','#f0c878',.52],['bristle','#8a4412','#ffc860',.17,1]]},
 'Mushussu':{b:'predator',k:.7,c:['#4a6a8a','#1e3450','#d8b870','#f0b040'],gl:'#ffd060',g:.4,p:1,f:9,amt:.5,kit:[['horns','up','#e0c890',.2],['ridge','#f0a030','#fff0a0',.2,.6]]},
 'Cacus':{b:'ogre',k:.6,c:['#7a4034','#38180f','#b87a58','#ff7a30'],gl:'#ff7a28',g:.9,flame:1,kit:[['ridge','#2a120c','#ff8a30',.24,.8]]},
 'Vermilion Bird':{b:'phoenix',k:.55,c:['#d0283c','#7a0f28','#ffb0a0','#ffd060'],gl:'#ff6a70',g:.7,flame:1},
 'Nian':{b:'lion',k:.95,c:['#c0301c','#7a140c','#f0c860','#f0c040'],gl:'#ffd040',g:.4,p:2,f:6,amt:.5,kit:[['mane','#a85a0c','#ffcf40',.27,1.1],['horns','up','#ffe090',.3],['tuft','#e0a020'],['ridge','#ffb020','#fff0a0',.16,.6]]},
 'Ifrit':{b:'lava',k:.35,c:['#5a1c10','#240a06','#a04a20','#ffa030'],gl:'#ffa028',g:1.8,flame:1,big:1.05,kit:[['horns','back','#2a1410',.5]]},
 'Balaur':{b:'drake',k:.7,c:['#6a4424','#2c1a0e','#d0a868','#ffb040'],gl:'#ffa840',g:.6,p:1,f:8,amt:.4,heads:[[.75,-.1,.9,.25],[-.75,-.1,.9,.5],[1.4,.05,.8,.75]],yaw:0},
 'Talos':{b:'skel',even:.6,c:['#b07a38','#6a441c','#e0b070','#ffb050'],gl:'#ff9a40',k:.92,g:.7,metal:1,rough:.28,big:1.12},
 'Cerberus':{b:'hell',k:.5,c:['#2a1c1c','#0f0a0a','#6a3a30','#ff4a20'],gl:'#ff4020',g:1,big:1.15,heads:[[.75,0,.92,.3,[.1,0,-.04]],[-.75,0,.92,.6,[-.1,0,-.04]]],kit:[]},
 'Phoenix':{b:'phoenix',k:.05,c:['#e05a10','#8a2408','#ffc860','#ffe060'],gl:'#ffb030',g:1.5,flame:1,big:1.15},
 'Typhon':{b:'wyvern',k:.85,c:['#4a3a5a','#1e1428','#c08060','#ff7a30'],gl:'#ff7a30',g:1.1,big:1.12,heads:[[1.1,-.3,.92,.3],[-1.1,-.3,.92,.6]]},
 'Surtr':{b:'lord',k:.3,c:['#3a2a26','#160f0d','#8a4a28','#ff7a20'],gl:'#ff6a14',g:1.8,flame:1,big:1.2,kit:[['ridge','#ff7a18','#ffe080',.3,1]]},
 'Fafnir':{b:'drake',k:.7,c:['#8a2a1c','#3a0f0c','#e0b060','#ffb030'],gl:'#ffa020',g:.9,big:1.15},

 'Ratatoskr':{b:'fox',c:['#8a4a1e','#5a2a10','#f0e0c0','#8a4a1e'],gl:'#ffd890',k:.85,g:.08,tails:[[.35,1.25,1.25,.3]],tailUp:1.2,kit:[['ruff',.09],['eartips','#5a2a10']]},
 'Yeti':{b:'troll',k:.88,c:['#b8c4d0','#8a9ab0','#dfe8f0','#c4d0dc'],gl:'#80c8ff',g:.1,noclub:1,det:'fur',fur:{l:.05,s:2.6,leg:1},big:1.05,kit:[['hide','#c4d0dc','#ffffff',1.6]]},
 'Qiqirn':{b:'cat',c:['#b0a8a8','#7a7276','#dcd4cc','#5a5254'],gl:'#a0e0ff',k:.9,g:.3,p:2,f:7,amt:.4},
 'Tizheruk':{b:'snake',c:['#2f6a88','#123448','#b8dce0','#70d0e0'],gl:'#80f0ff',k:.92,g:.5,wet:.7,p:3,amt:.5,kit:[]},
 'Tsuchigumo':{b:'spider',c:['#7a4a2c','#2a1a12','#d8c4a0','#e8e0d0'],gl:'#c0f0ff',k:.7,g:.3,p:1,f:9,amt:.6,big:1.1,det:'fur',fur:{l:.02,leg:.8},kit:[['hide','#4a3020','#d8c4a0',.8]]},
 'Amarok':{b:'wolf',c:['#6a6058','#2e2a2a','#d0c8bc','#4a4440'],gl:'#c0e8ff',k:.95,g:.15,big:1.18},
 'Vedrfolnir':{b:'eagle',c:['#b0b8c4','#707c90','#f0f4f8','#d8e4f0'],gl:'#b0e0ff',k:.85,g:.3},
 'Ice Golem':{b:'ice',k:.1,c:['#6aa6c0','#4a86a4','#d0ecf8','#c0ecff'],gl:'#a0e8ff',g:.5,rough:.25},
 'Gullinbursti':{b:'pig',c:['#c8942c','#8a5a14','#ffe8a0','#ffe080'],gl:'#ffd850',k:.95,g:.7,metal:1,rough:.35,big:1.1,kit:[['tusks',.62],['bristle','#e0a020','#fff4b0',.24,1,'#ffd040',.8]]},
 'Tatzelwurm':{b:'lizard',c:['#7a8aa0','#3e4a60','#e8ecf0','#a8d0e0'],gl:'#a0e8ff',k:.9,g:.3,p:3,amt:.5,kit:[['mane','#c8d4e0','#ffffff',.16,.8],['horns','up','#dfe8f0',.2]]},
 'Grendel':{b:'ogre',k:.8,c:['#4a6a62','#1e322e','#9ab0a0','#2c4a44'],gl:'#80ffd0',g:.35,wet:.7,kit:[['ridge','#1e302a','#80c0a0',.22,.8]]},
 'Eikthyrnir':{b:'moose',c:['#8a98ac','#4a566a','#dfe8f0','#c0dcec'],gl:'#90e8ff',k:.85,g:.7,big:1.08,kit:[]},
 'Draugr King':{b:'skel',even:.6,k:.4,c:['#5a6e78','#28343a','#a8bcc4','#5ab0c0'],gl:'#70f0ff',g:.9,kit:[['crown','#d0b060',.47],['cape','#101c26','#2c4654']]},
 'Snow Lion':{b:'lion',even:.6,c:['#e4e8ec','#b4c0cc','#ffffff','#e4e8ec'],fur:{l:.032,chest:1.6},gl:'#60e0ff',k:.9,g:.15,kit:[['mane','#1f8a9a','#90f0f0',.27,1.1],['tuft','#2f9aa8']]},
 'Akhlut':{b:'predator',k:.95,c:['#1c2228','#0a0d10','#f0f4f6','#f0f4f6'],gl:'#a0e8ff',g:.2,wet:.9,p:3,f:4,amt:.8,kit:[['fin','#12171c']]},
 'Hraesvelgr':{b:'eagle',c:['#44546a','#1c2638','#c0d8e8','#90d0f0'],gl:'#90e8ff',k:.9,g:.6,big:1.25,kit:[['ridge','#8ac8e8','#ffffff',.22,.8]]},
 'Audhumla':{b:'cow',even:1,c:['#e4dccc','#b8b0a4','#ffffff','#8a98a8'],gl:'#b0e8ff',k:.85,g:.25,big:1.2,p:3,amt:.35,headS:1.1,fur:{l:.05,front:2.2},kit:[['horns','bull','#dfe8f0',.6]]},
 'Frost Jotunn':{b:'troll',k:.85,c:['#6a90b0','#36546e','#b8d4e4','#d8ecf8'],gl:'#a0f0ff',g:.5,big:1.1,kit:[['frost','#a8e0f8','#ffffff']]},
 'Lyngbakr':{b:'turtle',k:.55,c:['#4a6a80','#24404e','#b0ccc8','#6ab0a0'],gl:'#80ffe0',g:.4,wet:.4,big:1.12,kit:[['leaves','#2a5a3a','#80c070',.8]]},
 'Cetus':{b:'levi',k:.6,c:['#345a84','#16304c','#c8e0e8','#70c0e0'],gl:'#70e0ff',g:.8,wet:.8,big:1.15},
 'Sleipnir':{b:'horsew',even:.6,c:['#a8b0bc','#5e6878','#eef2f6','#c8d4e4'],gl:'#a0d8ff',k:.9,g:.3,big:1.08,limbs:[['FL',0,-.12,0,[0,0,-.2],.22],['FR',0,-.12,0,[0,0,-.2],.22],['HL',0,.12,0,[0,0,.2],.22],['HR',0,.12,0,[0,0,.2],.22]],kit:[['mane','#d0dcec','#ffffff',.3,1],['taily','#c0ccdc','#ffffff',.36]]},
 'Garm':{b:'hell',k:.8,c:['#6a3a34','#2c1614','#c0a090','#a8e8ff'],gl:'#90e0ff',g:.7,det:'fur',fur:{l:.032,chest:1.7,tail:1.5},kit:[]},
 'Hrimthurs':{b:'ice',k:.7,c:['#4a6a94','#22385a','#a8c8e8','#c0ecff'],gl:'#80c0ff',g:.9,big:1.1,rough:.3,kit:[['frost','#6aa8e8','#e0f4ff']]},
 'Nidhogg':{b:'wyvern',c:['#2c4a50','#0e1c22','#a8c0b8','#50c0c0'],gl:'#60f0f0',k:.9,g:.8,big:1.15,heads:[[1.1,-.3,.92,.3],[-1.1,-.3,.92,.6]],kit:[['ridge','#16262c','#80f0f0',.24,.6]]},
 'Fenrir':{b:'hell',k:.75,c:['#4a5664','#1a222c','#a8b8c4','#80e0ff'],gl:'#60d0ff',g:1.1,big:1.25,det:'fur',fur:{l:.045,chest:2,tail:1.8},kit:[['ridge','#80c8f0','#ffffff',.26,.8]]},

 'Raiju':{b:'wolf',c:['#2c4a94','#101c48','#b0c8f0','#80c0ff'],gl:'#80d0ff',k:.9,g:1.2,kit:[['ridge','#70b8ff','#ffffff',.26,1]]},
 'Gargoyle King':{b:'demon',c:['#7a7684','#403e4a','#b0acb8','#a070d0'],gl:'#c080ff',k:.96,g:.7,det:'plate',big:1.08},
 'Nue':{b:'tiger',c:['#8a6034','#4a2e18','#d8bc90','#2a1a10'],gl:'#ffd060',k:.6,g:.15,notail:1,kit:[['mane','#2a1810','#6a4424',.22,.9],['part','snake','neck',[.03,.86,-.62],[0,2.5,0],.5,['#6a5a2c','#322a14','#d0c080','#e0a030']],['part','snake','neck',[-.03,.84,-.62],[0,-2.5,0],.42,['#6a5a2c','#322a14','#d0c080','#e0a030']]]},
 'Anzu':{b:'eagle',c:['#6a5a8a','#2e2448','#e0c898','#e0b050'],gl:'#ffd860',k:.85,g:.4,nohead:1,kit:[['head','lion',[0,.76,.62],[0,0,0],.92],['ruff2','#e0a838','#6a3a14',.2,[.78,.6,.2]]]},
 'Pixiu':{b:'lion',c:['#4aa088','#1e5a50','#e8f0d0','#ffd050'],gl:'#ffe070',k:.92,g:.4,p:3,amt:.5,kit:[['mane','#a8700c','#ffe070',.25,1],['wings','euro',.6,['#d0a038','#7a5414','#ffe8a0','#4aa088']],['horns','up','#ffe8a0',.28],['tuft','#d09a20']]},
 'Tengu':{b:'quetz',c:['#2c2c3c','#101018','#c84030','#a02a24'],gl:'#ff6050',k:.85,g:.35,big:1.05},
 'Ophiotaurus':{b:'cow',even:.8,c:['#4a7a90','#1e3c50','#d8e0c0','#e0c050'],gl:'#60e0ff',k:.95,g:.4,det:'scale',p:2,f:8,amt:.4,notail:1,kit:[['part','snake','neck',[0,1.02,-.78],[0,Math.PI,0],.62,['#4a7a90','#1e3c50','#d8e0c0','#e0c050']],['bristle','#1e3c50','#60d0e0',.16,1]]},
 'Sphinx':{b:'lion',k:.35,c:['#c89a4c','#8a6a30','#f0dcaa','#c89a4c'],gl:'#ffe080',g:.15,kit:[['mane','#101a3c','#3a62c8',.21,1],['crown','#e8b840',.62],['wings','eagle',.85,['#d8b060','#2a4a9a','#f0e0b0','#3a6ac0']],['tuft','#2a4a86']]},
 'Garuda':{b:'eagle',c:['#d08a28','#8a3a18','#ffe8b0','#ffd040'],gl:'#ffd050',k:.8,g:.7,big:1.12,kit:[['crown','#ffd048',.34],['ridge','#e04a20','#ffe080',.2,.7]]},
 'Black Tortoise':{b:'turtle',c:['#2f4440','#121e1c','#90b0a0','#50c090'],gl:'#60ffc0',k:.7,g:.6,big:1.05,kit:[['part','snake','neck',[0,1.0,-.3],[0,.5,0],.62,['#3a6a58','#16302a','#c0d8a8','#50c090']]]},
 'Amaru':{b:'snake',c:['#3a7ab8','#1c3c70','#ffe0a0','#ff9a40'],gl:'#70e0ff',k:.9,g:.6,p:1,f:20,amt:.7,flies:1,kit:[['wings','eagle',1,['#3a9ac0','#c04a30','#ffe0a0','#ffb040']]]},
 'Lamassu':{b:'cow',even:1,c:['#b89a70','#8a6c48','#e0cca4','#4a78a8'],gl:'#80c0ff',k:.93,g:.4,kit:[['wings','eagle',1,['#c8a878','#3a6090','#f0dcb0','#5a90c0']],['crown','#e8b840',.6]]},
 'Gorgon':{b:'snake',c:['#5a8a50','#243c2c','#e0d0a0','#a040b0'],gl:'#d070ff',k:.85,g:.7,p:2,f:6,amt:.7,big:1.05,heads:[[.8,.05,.92,.3],[-.8,.05,.92,.6]]},
 'White Tiger':{b:'tiger',k:.0,gain:1,sat:.08,c:['#f0f0f0','#d8dce0','#ffffff','#15161a'],gl:'#60b8ff',g:.35,big:1.08},
 'Argus':{b:'ogre',k:.7,c:['#8a7a9a','#443a58','#d0c0d0','#ffd860'],gl:'#ffe070',g:.3,kit:[['eyes',26]]},
 'Simurgh':{b:'phoenix',c:['#3a6ac0','#4a1f7a','#ffd070','#50e0c0'],gl:'#80ffe0',k:.88,g:.7,p:1,f:9,amt:.5,big:1.1},
 'Scylla':{b:'snake',c:['#3c5490','#18224c','#b8d8e0','#60c0d0'],gl:'#60e8ff',k:.9,g:.7,wet:.7,big:1.15,p:3,amt:.5,heads:[[.62,.1,.92,.25],[-.62,.1,.92,.5],[1.25,.3,.84,.75],[-1.25,.3,.84,1]],kit:[]},
 'Nine-Tailed Fox':{b:'fox',c:['#f0e4d8','#e8b890','#ffffff','#ff7030'],gl:'#ff8a50',k:.75,g:.3,big:1.08,tailUp:.75,tails:[[.4,.75,1.2,.2],[-.4,.75,1.2,.4],[.8,.65,1.2,.6],[-.8,.65,1.2,.8],[1.2,.45,1.15,1],[-1.2,.45,1.15,1.2],[.2,1.15,1.2,.5],[-.2,1.15,1.2,.9]],kit:[['ruff',.11]]},
 'Bakunawa':{b:'spaced',k:.6,c:['#2c3c78','#10163c','#a0b8e0','#8090ff'],gl:'#90a8ff',g:1,wet:.5,big:1.15},
 'Roc':{b:'eagle',c:['#7a5434','#3a2616','#e8dcc0','#c89a50'],gl:'#ffe0a0',k:.5,g:.1,big:1.4},
 'Hecatoncheires':{b:'troll',k:.85,c:['#8a8578','#4a463e','#c8c0ac','#b0a888'],gl:'#ffd890',g:.2,det:'plate',noclub:1,big:1.12,limbs:[['AL',.15,-.55,0,[0,-.13,-.06],.4,.9],['AR',-.15,-.55,0,[0,-.13,-.06],.4,.9],['AL',.3,-1.15,0,[-.02,-.24,-.1],.8,.8],['AR',-.3,-1.15,0,[.02,-.24,-.1],.8,.8]]},
 'Kirin':{b:'horsew',c:['#4a5ab0','#202a68','#f0e0a8','#ffd848'],gl:'#ffe870',k:.93,g:.9,p:3,amt:.6,det:'scale',kit:[['antlers','#ffe890',.5],['mane','#f0b030','#fffbd0',.3,1],['taily','#f0b030','#fffbd0',.34]]},
 'Azure Dragon':{b:'wyvern',c:['#2a9ab8','#125068','#f0e8b0','#60f0e0'],gl:'#70fff0',k:.9,g:.9,big:1.12,kit:[['neckmane','#e8d890','#ffffff',.15]]},
 'Ziz':{b:'quetz',c:['#3a5ab8','#1a2468','#ffd878','#ffc040'],gl:'#ffd860',k:.9,g:.8,big:1.35,kit:[]},
 'Bahamut':{b:'falcias',c:['#2c2848','#100e20','#8a80b0','#6a50c0'],gl:'#b080ff',k:.93,g:1.2,big:1.3}};

// ---- what they wear: hair, feathers, horns, grafted heads, wings and tails ----
const WAY=(m,js)=>{const T=new Uint8Array(m.nj);js.forEach(j=>T[j]=1);return i=>{let w=0;for(let q=0;q<4;q++)if(T[m.si[i*4+q]])w+=m.sw[i*4+q];return w/255}};
const goldMat=c=>new THREE.MeshStandardMaterial({color:col(c),roughness:.3,metalness:.35,emissive:col(c),emissiveIntensity:.16});
// the eye looks along +z: only the front of the ball carries the picture
const EYEGEO=()=>geo('eyeball',()=>{const g=new THREE.SphereGeometry(1,20,14),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getZ(i)>0?.5+p.getX(i)*.62:.02,p.getZ(i)>0?.5+p.getY(i)*.62:.02);return g});
// an animal's eye: a wide shining iris round a dark pupil, wet and a little lit from inside
const IRIS=(open=0)=>{const nm='iris'+open;if(A[nm])return A[nm];const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#0c0806';g.fillRect(0,0,128,128);const r=g.createRadialGradient(64,64,16,64,64,54);r.addColorStop(0,'#fff');r.addColorStop(.45,'#d8d0c0');r.addColorStop(.85,'#6a6458');r.addColorStop(1,'#0c0806');g.fillStyle=r;g.beginPath();g.arc(64,64,54,0,TAU);g.fill();g.strokeStyle='rgba(20,14,8,.4)';g.lineWidth=1.5;for(let i=0;i<54;i++){const a=i/54*TAU+Math.sin(i*7)*.05;g.beginPath();g.moveTo(64+Math.cos(a)*22,64+Math.sin(a)*22);g.lineTo(64+Math.cos(a)*(40+i%5*3),64+Math.sin(a)*(40+i%5*3));g.stroke()}g.fillStyle='#040302';g.beginPath();g.ellipse(64,66,15,24,0,0,TAU);g.fill();/* the lid: half closed, so it glares instead of staring */if(!open){const q=g.createLinearGradient(0,78,0,128);q.addColorStop(0,'rgba(10,7,5,0)');q.addColorStop(.16,'rgba(10,7,5,.96)');q.addColorStop(1,'rgba(10,7,5,1)');g.save();g.scale(1,-1);g.translate(0,-128);g.fillStyle=q;g.fillRect(0,0,128,128);g.restore()}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return A[nm]=t};
// the eye's place on the skin, found once per body
function eyeSpot(m,e){if(m.eye)return m.eye;const [z,y]=e,P=m.pos,I=m.I;let bx=-9,n=null;for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,d=(P[b+2]-P[a+2])*(P[c+1]-P[a+1])-(P[c+2]-P[a+2])*(P[b+1]-P[a+1]);if(Math.abs(d)<1e-9)continue;const u=((z-P[a+2])*(P[c+1]-P[a+1])-(P[c+2]-P[a+2])*(y-P[a+1]))/d,v=((P[b+2]-P[a+2])*(y-P[a+1])-(z-P[a+2])*(P[b+1]-P[a+1]))/d;if(u<0||v<0||u+v>1)continue;const x=P[a]+(P[b]-P[a])*u+(P[c]-P[a])*v;if(x>bx&&x<.4){bx=x;const N=m.nor;n=[N[a]+N[b]+N[c],N[a+1]+N[b+1]+N[c+1],N[a+2]+N[b+2]+N[c+2]]}}
  // the other eye is its mirror picture, also when the resting head looks a little to one side
  const h=m.X[m.S.head],o=spots(m).nose,v=new THREE.Vector3(...(n||[1,0,0])).normalize(),p=new THREE.Vector3(bx,y,z);let t=Math.atan2(o[0]-h[0],o[2]-h[2]);if(Math.abs(t)<.1)t=0;const l=new THREE.Vector3(Math.cos(t),0,-Math.sin(t)),f=new THREE.Vector3(Math.sin(t),0,Math.cos(t)),k=2*((p.x-h[0])*l.x+(p.z-h[2])*l.z);return m.eye=[{p,n:v,f},{p:p.clone().addScaledVector(l,-k),n:v.clone().addScaledVector(l,-2*v.dot(l)),f}]}
function lookOut(b,S,e,M){const m=b.m,r=e[2],Z=new THREE.Vector3(0,0,1);for(const E of eyeSpot(m,e)){const x=new THREE.Mesh(EYEGEO(),M),d=E.n.clone();d.y*=.4;d.addScaledVector(E.f,.5).normalize();x.quaternion.setFromUnitVectors(Z,d);x.scale.setScalar(r*1.12);const p=E.p.clone().addScaledVector(E.n,-r*.55);b.hold(x,m.S.head,[p.x,p.y,p.z],S);(b.wear=b.wear||[]).push(x)}}
const KIT={
  // rough hair over the neck and shoulders; on cats it frames the whole face
  mane({m,S,hair,grow},c0,c1,len){const neck=S.neck||[],sh=S.spine[S.spine.length-1],cat=m.geoName==='tiger',W=WAY(m,[...neck.flatMap(j=>m.dsc(j)).filter(j=>cat||!m.dsc(S.head).includes(j)||j===S.head),sh]),hx=m.X[S.head];
    const sel=cat?(x,y,z,nx,ny,nz,i)=>z>.44&&z<(Math.abs(x)>.1?.82:.78)&&(ny>-.75||z>.6)&&!(y>1.03&&z>.71)?W(i)*(z>.55?1:.6):0:(x,y,z,nx,ny,nz,i)=>(z>m.X[neck[0]??sh][2]-.12&&z<hx[2]+(m.n==='horsew'?.05:-.05)&&(Math.abs(x)<.055||ny>.75)&&ny>-.1)?W(i)*2:0;
    if(cat){grow('mane',sel,len*.36);hair('mane'+len,sel,3300,{len:len*1.04,wide:.105,seg:4,lift:.6,flow:[0,-.7,-1],drop:.3,size:(x,y,z)=>(z>.7?.62:1)*(y<.72?.85:1)*(z<.58?.85:1),spread:.03},c0,c1)}
    else hair('mane'+len,sel,760,{len,wide:.125,seg:4,lift:.3,flow:[0,-.8,-.5],drop:.5,spread:.03},c0,c1)},
  neckmane({m,S,hair},c0,c1,len){const W=WAY(m,[...S.neck,...S.spine]);hair('nm'+len,(x,y,z,nx,ny,nz,i)=>ny>.55?W(i):0,420,{len,wide:.24,lift:.55,flow:[0,.1,-1],drop:.2},c0,c1)},
  // a thick collar of its own fur
  ruff({m,S,grow},len){const hz=m.X[S.head][2],n0=m.X[(S.neck||[S.head])[0]],W=WAY(m,[...(S.neck||[]),S.head,S.spine[S.spine.length-1]]);grow('ruff',(x,y,z,nx,ny,nz,i)=>z>n0[2]-.12&&z<Math.min(n0[2]+.16,hz-.03)?W(i):0,len)},
  // feathers over the seam where another animal's head begins: at = [height, depth, reach]
  ruff2({m,S,hair},c0,c1,len,at){const hd=WAY(m,m.dsc(S.head));hair('rf'+len,(x,y,z,nx,ny,nz,i)=>{const d=Math.hypot(y-at[0],z-at[1]);return hd(i)<.3&&d<at[2]*1.35&&Math.abs(x)<.3?1.2-d/at[2]*.7:0},1000,{len:len*.86,wide:.24,lift:.3,leaf:1,flow:[0,-.75,-.75],drop:.1,size:(x,y,z)=>.75+.4*Math.max(0,at[1]-z)/at[2]},c1,c0)},
  // stiff spines or crystals along the back
  ridge({m,S,hair,C,furry,grow},c0,c1,len,wide){if(furry)return KIT.bristle({m,S,hair,C,grow},c0,c1,len*.62,1,C.gl,.7);const tail=(S.tail||[]),W=WAY(m,[...S.spine,...(S.neck||[]),...tail]),z0=m.X[S.head][2]-.08,sn=m.n==='snake';hair('ridge'+len+wide,(x,y,z,nx,ny,nz,i)=>ny>.62&&(sn||Math.abs(x)<.05+.03*wide&&z<z0)?W(i)*(sn?(y>.35?1:.15):1):0,64,{len:len*.8,hard:1,wide:.05*wide+.07,lift:.9,flow:[0,.3,-1],size:(x,y,z)=>.4+.75*Math.max(0,1-Math.abs(z-.2)*1.1),spread:.01},c0,c1,C.gl,.55)},
  // a crest of stiff hair down the back
  bristle({m,S,hair,grow},c0,c1,len,_,gl,gk){const W=WAY(m,[...S.spine,...(S.neck||[]),S.head]),z1=m.X[S.head][2]+(m.n==='pig'?.1:0),sel=(x,y,z,nx,ny,nz,i)=>ny>.35&&Math.abs(x)<.1&&z<z1?W(i)*(Math.abs(x)<.05?3:.5):0;grow('bris',(x,y,z,nx,ny,nz,i)=>sel(x,y,z,nx,ny,nz,i)*(1-Math.abs(x)*9),len*.4);hair('bris'+len,sel,620,{len,wide:.14,lift:.5,flow:[0,.1,-1],drop:.15,size:(x,y,z)=>(Math.abs(x)<.05?1.1:.6)*(.55+.45*clamp((z+.5)*1.4,0,1))},c0,c1,gl,gk)},
  shag({m,S,hair},c0,c1,len){const W=WAY(m,Object.values(m.limb).flatMap(l=>m.dsc(l[1])));hair('shag'+len,(x,y,z,nx,ny,nz,i)=>y<.45&&y>.12&&nz<.3?W(i):0,300,{len,wide:.24,lift:.3,flow:[0,-.7,-.6]},c0,c1)},
  // long hair on the end of a tail
  taily({m,S,hair},c0,c1,len){const T=S.tail.filter(j=>!S.spine.includes(j)),W=WAY(m,T);hair('tl'+len,(x,y,z,nx,ny,nz,i)=>W(i)>.5?1:0,170,{len,wide:.17,seg:4,lift:.18,flow:[0,-1,-.25],drop:.3},c0,c1)},
  tuft({m,S,hair},c0){const T=S.tail[S.tail.length-1],W=WAY(m,[T]);hair('tuft',(x,y,z,nx,ny,nz,i)=>W(i)>.6?1:0,110,{len:.14,wide:.26,lift:.35,flow:[0,-.6,-1]},c0,c0)},
  eartips({m,S,hair},c0){const W=WAY(m,m.dsc(S.head));hair('ear',(x,y,z,nx,ny,nz,i)=>y>1.0?W(i):0,60,{len:.07,wide:.26,lift:.2,flow:[0,1,-.2],spread:.01},c0,c0)},
  // shaggy hide for the big two-legged ones
  hide({m,S,hair,furry,grow},c0,c1,k=1){const L=m.limb,g=m.n==='mino',W=WAY(m,g?[...m.dsc(L.LL[0]),...m.dsc(L.LR[0]),...(S.neck||[]),S.spine[S.spine.length-1],L.AL[0],L.AR[0]]:m.par.map((_,j)=>j)),hd=WAY(m,m.dsc(S.head)),hn=WAY(m,m.n==='spider'?[]:[L.AL,L.AR].flatMap(l=>m.dsc(l[l.length-1])));
    const sel=(x,y,z,nx,ny,nz,i)=>{if(hd(i)>.35||hn(i)>.3||m.n==='troll'&&m.si[i*4]===42)return 0;if(m.n==='spider')return ny>0?1:.2;if(y<.1)return 0;return g?(y<.95&&y>.1?1:y>1.4?(nz>.4&&Math.abs(x)<.12?1.6:.9):0)*W(i):1};if(furry)return grow('hide',sel,k*.1);
    hair('hide'+k,sel,g?620:Math.round(900*k),{len:g?.14:.15,wide:.5,lift:.22,flow:[0,-1,-.12],drop:.15,spread:.05},c0,c1)},
  // thick fur round the hips
  hips({m,S,grow},len){const y0=m.X[m.limb.LL[0]][1],W=WAY(m,[...S.spine,m.limb.LL[0],m.limb.LR[0],...m.dsc(m.limb.LL[0]),...m.dsc(m.limb.LR[0])]);grow('hips',(x,y,z,nx,ny,nz,i)=>Math.abs(y-y0+.06)<.2&&Math.abs(x)<.26?W(i)*(1-Math.abs(y-y0+.06)*3):0,len)},
  leaves({m,S,hair},c0,c1,k=1){const W=WAY(m,[...S.spine,...Object.values(m.limb).map(l=>l[0])]);hair('leaf'+k,(x,y,z,nx,ny,nz,i)=>ny>.15&&y>.8*k?W(i)*(ny+.2):0,340,{len:.13,wide:.42,lift:.5,leaf:1,flow:[0,-.6,-.6],spread:.06},c0,c1)},
  frost({m,S,hair,C},c0,c1){const W=WAY(m,[...S.spine,...['AL','AR'].flatMap(k=>m.limb[k]?m.limb[k].slice(0,2):[])]);hair('frost',(x,y,z,nx,ny,nz,i)=>ny>.4&&y>1&&nz<.5?W(i):0,46,{len:.27,hard:1,wide:.2,lift:1.1,flow:[0,.5,-.7],spread:.02},c0,c1,C.gl,.4)},
  cape({m,S,hair},c0,c1){const y0=m.X[S.neck?S.neck[0]:S.head][1]-.1;hair('cape',(x,y,z,nx,ny,nz,i)=>y>y0-.14&&y<y0+.05&&nz<-.3&&Math.abs(x)<.26?1:0,230,{len:.62,wide:.2,lift:.07,seg:4,flow:[0,-1,-.16],spread:.05},c0,c1)},
  antlers({top2,put},c,s){const [x,y,z]=top2();put('antler',[x,y,z],[-.1,0,0],s)},
  horns({top2,put},kind,c,s){const [x,y,z]=top2();put(kind,[x,y,z],[0,0,0],s)},
  tusks({m,S,sp,put},s){put('tusk',[.062,sp.nose[1]-.05,sp.nose[2]-.07],[0,.3,0],s*.42)},
  crown({m,sp,S,solid},c,s){const G=geo('crown',()=>{const L=[[new THREE.CylinderGeometry(.21,.19,.07,24,1,true)],[new THREE.TorusGeometry(.2,.014,8,28),new THREE.Matrix4().makeRotationX(Math.PI/2).setPosition(0,-.035,0)]];for(let i=0;i<9;i++){const a=i/9*TAU,h=i%3?.13:.22,q=new THREE.Matrix4().makeRotationY(-a).setPosition(Math.cos(a)*.205,.03+h/2,Math.sin(a)*.205);L.push([new THREE.ConeGeometry(.045,h,4),q]);L.push([new THREE.SphereGeometry(.018,8,6),new THREE.Matrix4().makeTranslation(Math.cos(a)*.212,.035+h,Math.sin(a)*.212)])}return mergeG(L)});const f=m.n==='snake'?1:0;solid(G,goldMat(c),S.head,[f?sp.top[0]:0,sp.top[1]-(m.n==='skel'?.05:.02),m.X[S.head][2]*(f?1:0)+(f?0:(m.n==='skel'?m.X[S.head][2]+.02:sp.top[2]))],[m.n==='lizard'?.15:0,0,0],s)},
  // a tall horned cap with a gold band
  // one great eye under a heavy brow of its own skin
  cyclops({S,solid,C}){const M=new THREE.MeshStandardMaterial({map:IRIS(),color:col('#ffb84a'),roughness:.06,emissive:col('#ff9a30'),emissiveMap:IRIS(),emissiveIntensity:.5}),K=new THREE.MeshStandardMaterial({color:col(C.c[1]),roughness:.8,bumpMap:A.d_wart,bumpScale:.02});solid(EYEGEO(),M,S.head,[.027,1.383,.445],[-.05,.05,0],.098);solid(geo('brow',()=>{const g=new THREE.TorusGeometry(1,.26,10,30),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,p.getZ(i)+(y>0?.30*y:0));p.setY(i,y*(y>0?.74:.8))}g.computeVertexNormals();return g}),K,S.head,[.027,1.383,.492],[-.12,.05,0],.094)},
  eyes({m,S,solid},n){const P=m.pos,N=m.nor,M=new THREE.MeshStandardMaterial({map:IRIS(1),color:col('#ffd860'),roughness:.08,emissive:col('#ffc040'),emissiveMap:IRIS(1),emissiveIntensity:.7}),v=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler();const got=[];let sd=11;for(let t=0;t<900&&got.length<n;t++){sd=(sd*16807)%2147483647;const i=sd%m.v,p=[P[i*3],P[i*3+1],P[i*3+2]];if(p[1]<.45||m.si[i*4]===S.head&&p[1]>1.1&&p[2]>.3)continue;if(got.some(g=>Math.hypot(g[0]-p[0],g[1]-p[1],g[2]-p[2])<.17))continue;if(m.sw[i*4]<150||p[1]>1.62||!m.area&&0)continue;got.push(p);v.set(N[i*3],N[i*3+1],N[i*3+2]).normalize();const rr=.022+.014*(got.length%3);p[0]-=v.x*rr*.45;p[1]-=v.y*rr*.45;p[2]-=v.z*rr*.45;q.setFromUnitVectors(new THREE.Vector3(0,0,1),v);e.setFromQuaternion(q);solid(EYEGEO(),M,m.si[i*4],p,[e.x,e.y,e.z],rr)}},
  fin({m,sp,S,solid,C},c){const G=geo('fin',()=>{const s=new THREE.Shape();s.moveTo(-.22,0);s.quadraticCurveTo(-.05,.42,-.3,.62);s.quadraticCurveTo(.16,.5,.26,0);s.lineTo(-.22,0);const g=new THREE.ExtrudeGeometry(s,{depth:.02,bevelEnabled:true,bevelSize:.012,bevelThickness:.02,bevelSegments:2,curveSegments:12});g.translate(0,0,-.01);g.rotateY(-Math.PI/2);return g});solid(G,new THREE.MeshStandardMaterial({color:col(c),roughness:.25}),sp.bj,[0,sp.back[1]-.07,sp.back[2]-.02],[-.25,0,0],.5)},
  head({graft},n,at,rot,s){graft(n,m=>[...m.dsc(n==='eagle'?m.S.head:m.S.neck[m.S.neck.length-1])],{at,rot,s,kind:'head',root:n==='eagle'?m=>m.S.head:m=>m.S.neck[m.S.neck.length-1],paint:n==='eagle'?{c:['#fff','#fff','#fff','#fff'],k:0,gl:'#ffe090'}:{c:['#d8a448','#9a6420','#f4dcaa','#d8a448'],k:.5,gl:'#ffd860'},det:'fur'})},
  goat({graft,m,S}){graft('deer',q=>q.dsc(q.S.neck[0]),{at:[.1,.95,.3],rot:[-.25,.42,0],s:.62,kind:'head',root:q=>q.S.neck[0],paint:{c:['#e0d8cc','#a89c8c','#ffffff','#e0d8cc'],k:.85,gl:'#ff8040'},det:'fur',j:S.spine[S.spine.length-1],clip:(i,P)=>P[i+1]>1.565&&Math.abs(P[i])>.055||P[i+1]>1.63,horn:['ram',[.05,1.55,.62],.4]})},
  part({graft},n,which,at,rot,s,c){graft(n,m=>which==='tail'?m.dsc(m.S.tail[0]):m.dsc(m.S.neck[3]),{at,rot,s,kind:'tail',root:m=>which==='tail'?m.S.tail[0]:m.S.neck[3],paint:c?{c,k:.9,p:which==='neck'?2:0,f:8,amt:.5}:null,det:n==='snake'?'scale':'plate'})},
  wings({graft,sp,m,S},n,s,c){const bird=n==='eagle';graft(n,q=>{spots(q);return q.wing},{at:m.n==='snake'?m.X[S.neck[8]].slice():[0,sp.back[1]-(bird?.06:.05),lerp(m.X[S.spine[S.spine.length-1]][2],sp.back[2],.35)],rot:[m.n==='snake'?0:bird?-.1:0,0,0],s,kind:'wing',j:m.n==='snake'?S.neck[8]:S.spine[S.spine.length-1],root:q=>{const r=q.wing.filter(j=>!q.wing.includes(q.par[j]));return r},paint:c?{c,k:.85}:bird?{c:['#a87a44','#5a3c20','#e8d4ac','#7a5630'],k:.55}:null,det:bird?'fur':'wart'})}
};
function bodyOf(d){if(d.look)return d.look;if(d.raw)return d.look={ar:BODY[d.raw].ar,L:{b:d.raw,k:0},A:BODY[d.raw],C:{c:['#888','#888','#888','#888'],gl:'#fff',k:0},need:[d.raw],flame:0};
  const L=LOOK[d.name]||{b:d.type==='g'?'troll':d.type==='b'?'eagle':d.type==='c'?'spider':d.type==='s'?'snake':'wolf'},A=BODY[L.b],hex=(h,k,w=0)=>'#'+new THREE.Color(h).multiplyScalar(k).lerp(new THREE.Color(1,1,1),w).getHexString();
  const C={c:L.c||[hex(d.c,.8),hex(d.c,.42),hex(d.c,.9,.16),hex(d.a,.85)],gl:L.gl||hex(d.a,1),k:L.k??.8,sat:L.sat,gain:L.gain,p:L.p,f:L.f,amt:L.amt,seed:d.name.length*1.7,even:L.even};
  return d.look={ar:A.ar,L,A,C,need:[...new Set([L.b,...(L.kit||[]).flatMap(q=>q[0]==='wings'||q[0]==='head'||q[0]==='part'?[q[1]]:q[0]==='goat'?['deer']:[])])],flame:d.flame||!!L.flame}}
// A saddle that is made to measure: the body is cut into slices, so blanket, seat and belt lie on its real shape
function girthOf(m,sp,k){if(m.cinch)return m.cinch;const L=m.n==='snake'?0:2,B=2-L,P=m.pos,I=m.geo.index.array,T=new Uint8Array(m.nj),[z0,y0]=[sp.back[L],sp.back[1]];m.S.spine.forEach(j=>T[j]=1);T[sp.bj]=1;if(m.n==='snake')(m.S.neck||[]).forEach(j=>T[j]=1);
  const core=new Uint8Array(m.v);let lo=1e9,hi=-1e9;for(let i=0;i<m.v;i++){let w=0;for(let q=0;q<4;q++)if(T[m.si[i*4+q]])w+=m.sw[i*4+q];core[i]=w>110?1:0;if(core[i]&&Math.abs(P[i*3+L]-z0)<.16/k&&Math.abs(P[i*3+B])<.22/k){lo=Math.min(lo,P[i*3+1]);hi=Math.max(hi,P[i*3+1])}}
  if(!(hi-lo>.08/k))lo=y0-.7/k,hi=y0;const cy=(lo+hi)/2,NA=48,NZ=15,ZL=.72/k,R=[],full=[],far=(hi-lo)*.5;
  for(let s=0;s<NZ;s++){const z=z0+(s/(NZ-1)*2-1)*ZL,r=new Float32Array(NA),sg=[];for(let t=0;t<I.length;t+=3){const v=[I[t],I[t+1],I[t+2]];if(core[v[0]]+core[v[1]]+core[v[2]]<2)continue;const c=[];for(let e=0;e<3;e++){const p=v[e]*3,q=v[(e+1)%3]*3,za=P[p+L]-z,zb=P[q+L]-z;if(za<0===zb<0)continue;const f=za/(za-zb);c.push([P[p+B]+(P[q+B]-P[p+B])*f,P[p+1]+(P[q+1]-P[p+1])*f-cy])}if(c.length===2)sg.push(c)}
    for(let a=0;a<NA;a++){const dx=Math.sin(a/NA*TAU),dy=Math.cos(a/NA*TAU);for(const [p,q] of sg){const ex=q[0]-p[0],ey=q[1]-p[1],D=dx*ey-dy*ex;if(Math.abs(D)<1e-9)continue;const t=(p[0]*ey-p[1]*ex)/D,f=(p[0]*dy-p[1]*dx)/D;if(f>=-.001&&f<=1.001&&t>r[a])r[a]=t}}
    // gaps (a leg or a wing begins there) are bridged from their neighbours, and nothing may stick out like a shoulder
    const ok=[...r].filter(x=>x>0).sort((a,b)=>a-b),md=ok.length>8?ok[ok.length>>1]:far;full.push(ok.length>26&&md>far*.55);for(let a=0;a<NA;a++){if(r[a]>0){r[a]=Math.min(r[a],md*1.4);continue}let i=1,j=1;while(i<NA&&!(r[(a+NA-i)%NA]>0))i++;while(j<NA&&!(r[(a+j)%NA]>0))j++;r[a]=i<NA?lerp(r[(a+NA-i)%NA],Math.min(r[(a+j)%NA],md*1.4),i/(i+j)):md}
    R.push(r.map((x,a)=>Math.max(x,(r[(a+1)%NA]+r[(a+NA-1)%NA])*.5)))}
  let a0=7,a1=7;while(a0>0&&full[a0-1])a0--;while(a1<NZ-1&&full[a1+1])a1++;return m.cinch={L,B,cy,z0,ZL,len:clamp((Math.min(7-a0,a1-7)+.6)/7*.72,.34,.64),at(a,z){const u=((a/TAU%1+1)%1)*NA,i=Math.floor(u),f=u-i,w=clamp((z/ZL+1)*.5,0,1)*(NZ-1),s=Math.min(NZ-2,Math.floor(w)),g=w-s,q=t=>lerp(R[t][i%NA],R[t][(i+1)%NA],f);return lerp(q(s),q(s+1),g)}}}
function saddleOn(m,sp,k,seatO,hide,gold,cloth,up=0){const g=girthOf(m,sp,k),G=new THREE.Group(),e=1/k,rs=g.at(0,0);
  // a sheet over the body: na steps around, nz along; lift(a,z) is its height above the skin
  const sheet=(na,nz,half,len,lift,paint,round=0)=>{const p=[],c=[],ix=[];for(let j=0;j<=nz;j++)for(let i=0;i<=na;i++){const v=i/na*2-1,w=j/nz*2-1,z=w*len*(1-round*v*v),a=v*half,r=g.at(a,z)+lift(v,w)+up*e,q=[0,g.cy+Math.cos(a)*r-sp.back[1],0];q[g.B]=Math.sin(a)*r-sp.back[g.B];q[g.L]=z;p.push(...q);const t=paint?paint(v,w):[1,1,1];c.push(...t);if(i&&j){const o=j*(na+1)+i;ix.push(o,o-1,o-na-1,o-1,o-na-2,o-na-1)}}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('color',new THREE.Float32BufferAttribute(c,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(p.length?Array.from({length:p.length/3*2},(_,i)=>i%2?Math.floor(i/2/(na+1))/nz*3:(i/2%(na+1))/na*4):[],2));q.setIndex(ix);q.computeVertexNormals();return q},
    put=(q,mt)=>{const x=new THREE.Mesh(q,mt);x.castShadow=x.receiveShadow=true;G.add(x);return x},H=new THREE.Color(hide),C=new THREE.Color(cloth),Au=new THREE.Color(gold),lin=x=>[x.r,x.g,x.b],mix3=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t)),arc=s=>Math.min(2.5,s*e/rs);H.convertSRGBToLinear();C.convertSRGBToLinear();Au.convertSRGBToLinear();
  const lea=new THREE.MeshStandardMaterial({vertexColors:true,side:2,roughness:.52,bumpMap:TEX.fur,bumpScale:.012*e}),wool=new THREE.MeshStandardMaterial({vertexColors:true,side:2,roughness:.95,bumpMap:TEX.fur,bumpScale:.03*e}),mt=new THREE.MeshStandardMaterial({color:gold,metalness:.85,roughness:.32});
  // blanket with a gold hem, then the seat with its high front and back, then the belt right around the body
  put(sheet(44,20,arc(.74),g.len*e,(v,w)=>(.018+.01*Math.cos(v*9)*Math.cos(w*7))*e,(v,w)=>{const d=Math.max(Math.abs(v),Math.abs(w));return d>.86&&d<.955?lin(Au):mix3(lin(C),lin(C).map(x=>x*.55),Math.abs(v)*.6)},.05),wool);
  const st=(v,w)=>{const m0=1-v*v;return(.045+.055*Math.pow(Math.max(0,m0),1.5)*(1-.35*w*w)+(.21*smooth(-.45,-.98,w)+.17*smooth(.55,.98,w))*Math.pow(Math.max(0,1-Math.abs(v)*1.45),.8))*e*(1-.55*smooth(.86,1,Math.max(Math.abs(v),Math.abs(w))))};
  put(sheet(40,30,arc(.50),Math.min(.47,g.len*.86)*e,st,(v,w)=>{const d=Math.max(Math.abs(v),Math.abs(w)*1.0),h=lin(H);return d>.9&&d<.94?mix3(h,lin(Au),.7):mix3(h,h.map(x=>x*.5),.25+.5*smooth(.35,1,Math.abs(v)))},.16),lea);
  const band=(z,w,o)=>{const q=sheet(72,4,Math.PI,w,(v,s)=>(o+.012*(1-s*s))*e,(v,s)=>lin(H).map(x=>x*(.62+.12*(1-s*s))));return put(q,lea)};band(0,.055*e,.012);
  for(const s of[-1,1]){const a=s*Math.min(2.2,arc(.50)+.22*e/rs),r=g.at(a,0)+(.032+up)*e,b=put(new THREE.TorusGeometry(.055*e,.012*e,8,20),mt);b.position.set(0,g.cy+Math.cos(a)*r-sp.back[1],0);b.position.setComponent(g.B,Math.sin(a)*r-sp.back[g.B]);const n=new THREE.Vector3(0,Math.cos(a),0);n.setComponent(g.B,Math.sin(a));b.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),n)}
  G.traverse(o=>o.userData.own=true);seatO.add(G);return G}
const ready=d=>bodyOf(d).need.every(n=>BST[n]&&!BST[n].then);
const loadBody=d=>Promise.all(bodyOf(d).need.map(n=>BST[n]?BST[n]:(BST[n]=loadBeast(n).catch(e=>{delete BST[n];throw e})))).then(r=>{pruneBeasts();return r});
// spots worked out once per body: its back, its mouth, the top of its head
function spots(m){if(m.sp)return m.sp;const S=m.S,sp=S.spine,P=m.pos,near=(js,f)=>{const T=new Uint8Array(m.nj);js.forEach(j=>T[j]=1);let b=-1e9,r=0;for(let i=0;i<m.v;i++){let w=0;for(let q=0;q<4;q++)if(T[m.si[i*4+q]])w+=m.sw[i*4+q];if(w<150)continue;const z=f(P[i*3],P[i*3+1],P[i*3+2]);if(z>b){b=z;r=i}}return [P[r*3],P[r*3+1],P[r*3+2]]};
  const a=m.X[sp[0]],b=m.X[S.neck&&S.neck[0]!==undefined?S.neck[0]:sp[sp.length-1]],h=S.head,hx=m.X[h],hs=[h,...(S.jaw!=null?m.dsc(S.jaw):[])],mz=a[2]+(b[2]-a[2])*.55,back=(BODY[m.n]||{}).seat||near(sp,(x,y,z)=>y-6*Math.abs(z-mz)-4*Math.abs(x));back[0]=0;
  let bj=sp[0],bd=9;sp.forEach(j=>{const e=Math.abs(m.X[j][2]-back[2]);if(e<bd){bd=e;bj=j}});const F=m.n==='snake'?[1,0,0]:[0,0,1],nose=near(hs,(x,y,z)=>(x-hx[0])*F[0]+(z-hx[2])*F[2]-.25*(y-hx[1])),top=near([h],(x,y,z)=>y);
  m.wing=(()=>{const T=new Set([...sp,...(S.neck||[]).flatMap(m.dsc),...m.dsc(h),...(S.tail||[]).flatMap(j=>sp.includes(j)?[]:m.dsc(j)),...Object.values(m.limb).flatMap(l=>m.dsc(l[0]))]);return m.par.map((_,j)=>j).filter(j=>!T.has(j))})();
  const U=new Set([...(S.neck||[]).flatMap(m.dsc),...m.dsc(h),...(S.tail||[]).flatMap(j=>sp.includes(j)?[]:m.dsc(j))]);m.upper=[...U];
  return m.sp={back,bj,nose,top,h}}
const wrapA=a=>{a=(a+Math.PI)%TAU;return a<0?a+Math.PI:a-Math.PI};
// a spring that settles: s[i] place, s[i+1] speed
const spr=(s,i,to,f,z,dt)=>{const w=f*TAU,n=Math.max(1,Math.ceil(dt*w*1.2)),h=dt/n;for(let k=0;k<n;k++){s[i+1]+=(w*w*(to-s[i])-2*z*w*s[i+1])*h;s[i]+=s[i+1]*h}};

function beast(d,fine=true){
  if(!ready(d))return null;const {ar,L,C,A,flame}=bodyOf(d),m=BST[L.b],sp=spots(m),S=m.S,k=A.k*(L.big||1),g=new THREE.Group();g.rotation.order='YXZ';
  const glow=L.g??(fine?.3:.2),mo={det:L.det||A.det,glow,wet:L.wet,rough:L.rough,metal:L.metal,fine:L.fine},mat=beastMat(m,C,mo),mats=[mat],kit=[],hide=[];
  if(L.nohead)hide.push(...m.dsc(S.head));if(L.notail)hide.push(...(S.tail||[]).filter(j=>!S.spine.includes(j)).flatMap(m.dsc));if(L.noclub&&m.n==='troll')hide.push(42);if(L.nofly&&A.wings)hide.push(...m.wing);const b=new Beast(m,mat,{scale:L.headS?[[S.head,L.headS]]:0,hide});b.G.scale.set(k*(L.fat||1),k,k*(L.fat||1));g.add(b.G);
  const neck=S.neck&&S.neck.length?S.neck:[S.head],tail=(S.tail||[]).filter((j,i,a)=>a.indexOf(j)===i&&!S.spine.includes(j));
  const eyeM=FUR[L.b]&&FUR[L.b].e&&!L.nohead?new THREE.MeshStandardMaterial({map:IRIS(),color:col(L.eye||C.gl).lerp(new THREE.Color(1,.62,.2),L.eye?0:.35),roughness:.08,emissive:col(L.eye||C.gl),emissiveMap:IRIS(),emissiveIntensity:.25+glow*.7}):null;if(eyeM){mats.push(eyeM);lookOut(b,b.main,FUR[L.b].e,eyeM)}
  if(L.heads&&m.n==='snake')b.wig=neck;(L.heads||[]).forEach(([yaw,pitch,scale=1,lag=.2,move])=>{const x=b.extra({root:neck[0],chain:neck,yaw,pitch,scale,lag,move,w:neck.length>4&&m.n!=='snake'?neck.map((_,i,a)=>[.4,.25,.15,.1,.1][i]||0):0});if(eyeM)lookOut(b,x,FUR[L.b].e,eyeM)});
  (L.tails||[]).forEach(([yaw,pitch,scale=1,lag=.2,move])=>b.extra({root:tail[0],chain:tail.slice(0,Math.max(1,tail.length>>1)),yaw,pitch,scale,lag,move}));
  (L.limbs||[]).forEach(([key,yaw,pitch,roll,move,lag=.2,scale=1])=>b.extra({root:m.limb[key][0],yaw,pitch,roll,move,lag,scale}));
  const hc=(L.kit||[]).find(q=>q[0]==='horns'||q[0]==='antlers'),hm=hornMat(hc?hc[hc[0]==='horns'?2:1]:'#d8c8a0',C.gl,L.hg??Math.min(.8,glow*.8));mats.push(hm);
  const solid=(gm,M,j,p,r=[0,0,0],s=1,keep)=>{const x=new THREE.Mesh(gm,M);x.castShadow=true;x.rotation.set(...r);x.scale.setScalar(s);if(!mats.includes(M))mats.push(M);b.hold(x,j,p);return x};
  const sway=new THREE.Vector3(),SW=new Float32Array(6),grow=[],furry=L.fur!==0&&mo.det==='fur'&&!L.metal&&!!(L.fur||FUR[L.b]);// spots where a kit wants longer fur
  const X={m,sp,b,S,C,L,solid,furry,
    // pairs of horns: right and left are mirror pictures
    put:(kind,p,r,s)=>{for(const e of[1,-1]){const x=new THREE.Mesh(geo('h'+kind,HORN[kind]),hm);x.castShadow=true;x.rotation.set(r[0],r[1]*e,r[2]*e);x.scale.set(s*e,s,s);b.hold(x,S.head,[p[0]*e,p[1],p[2]])}},
    // a good place for horns: the top of the skull, a little to the side
    top2:()=>{if(m.tp2)return m.tp2;const W=WAY(m,[S.head]),P=m.pos;let bs=-9,o=[.07,sp.top[1],sp.top[2]];const w=m.hornAt||(m.n==='troll'?.085:.065),z0=m.n==='troll'?.13:m.X[S.head][2]+(sp.nose[2]-m.X[S.head][2])*.3;for(let i=0;i<m.v;i++){if(W(i)<.6)continue;const x=P[i*3],y=P[i*3+1],z=P[i*3+2];const v=y-2.2*Math.abs(Math.abs(x)-w)-1.4*Math.abs(z-z0);if(v>bs&&x>0){bs=v;o=[x,y-.012,z]}}return m.tp2=o},
    grow:(k,sel,len)=>grow.push({k:k+len,sel,len}),
    hair:(key,sel,n,o,c0,c1,gl,gk)=>{const q=fine&&!LOWMEM?PHONE?.8:TOP?1.45:1:.5,M=tuftMat(c0,c1,gl,(gk||0)*Math.min(1.6,.5+glow),sway);mats.push(M);b.worn(tufts(m,key+q,sel,Math.round(n*q),o),M)},
    // a living piece of another creature, pinned to this one
    graft:(n,js,o)=>{const m2=BST[n];spots(m2);const J=js(m2),r=o.root(m2),rs=[].concat(r),P=o.paint?{gl:C.gl,...o.paint}:C,M=beastMat(m2,P,{...mo,det:o.det||mo.det,glow:glow*.7,metal:o.kind==='head'?0:mo.metal}),wing=o.kind==='wing';mats.push(M);
      const b2=new Beast(m2,M,{only:J,clip:o.clip,freeze:wing||o.kind==='head'?m2.par.map((_,j)=>j).filter(j=>!J.includes(j)):null}),G=b2.G;if(o.kind==='head'){b2.sample(m2.clips.idle,0,b2.q,b2.x);b2.solve(b2.main,m2.clips.idle,0);const p=m2.par[rs[0]]*8;b2.iceQ=b2.main.W.slice(p,p+4)}G.rotation.set(...o.rot);G.scale.setScalar(o.s);b.hold(G,o.j??(o.kind==='tail'?S.spine[0]:wing?S.spine[S.spine.length-1]:m.par[S.head]>=0?m.par[S.head]:S.head),o.at);const h=b.held[b.held.length-1];h.flat=wing&&m.n==='snake';const bird=wing&&n==='eagle';
      if(o.kind==='head'&&FUR[n]&&FUR[n].e){const q=new THREE.MeshStandardMaterial({map:IRIS(),color:col('#ffb040'),roughness:.08,emissive:col(C.gl),emissiveMap:IRIS(),emissiveIntensity:.4});mats.push(q);lookOut(b2,b2.main,FUR[n].e,q)}
      if(o.horn)for(const e of[1,-1]){const x=new THREE.Mesh(geo('h'+o.horn[0],HORN[o.horn[0]]),hm);x.scale.set(o.horn[2]*e,o.horn[2],o.horn[2]);x.castShadow=true;b2.hold(x,m2.S.head,[o.horn[1][0]*e,o.horn[1][1],o.horn[1][2]])}let t0=0,up=0,ph=Math.random()*3;if(bird){const c=m2.clips.idle;if(m2.wt==null){let bs=-9;for(let i=0;i<24;i++){b2.sample(c,i/24*c.d,b2.q,b2.x);b2.solve(b2.main,c,0);const y=b2.main.W[J.reduce((a,j)=>b2.main.W[j*8+5]>b2.main.W[a*8+5]?j:a,J[0])*8+5];if(y>bs){bs=y;m2.wt=i/24*c.d}}}t0=b2.t=m2.wt}
      if(o.kind==='head'&&FUR[n]&&(o.det||mo.det)==='fur'){const f2=furMat(m2,M,{});mats.push(f2);b2.furry(furLen(m2,n,FUR[n]),f2)}
      kit.push({b:b2,kind:o.kind,live(dt,q){if(b2.furM)b2.fluff(b.furU||1);ph+=dt;b2.detail(q.far);if(wing){const fl=q.air||q.v==='run'&&q.spd>1.6;if(bird&&!fl){if(up){up=0;b2.melt(.6)}b2.t=t0+Math.sin(ph*1.1)*.018*m2.clips.idle.d;b2.add.fill(0);for(const j of rs){const s=m2.X[j][0]>0?1:-1;b2.add[j*3+1]=s*(.75+Math.sin(ph*.8)*.05);b2.add[j*3+2]=s*.12}b2.tick(dt,{clip:'idle',rate:0})}else{if(!up){up=1;b2.melt(.35);b2.add.fill(0)}b2.tick(dt,{clip:fl?'fly':'idle',rate:fl?q.heavy*1.15:.8})}}
          else b2.tick(dt,{clip:'idle',rate:.9});
          const W=b2.main.W;let x=0,y=0,z=0;for(const j of rs){x+=W[j*8+4]/rs.length;y+=W[j*8+5]/rs.length;z+=W[j*8+6]/rs.length}FV.set(x,y,z).multiplyScalar(o.s).applyEuler(G.rotation);h.L.compose(FV.negate(),G.quaternion,G.scale);b.place(h)}})}};
  for(const [f,...a] of L.kit||[])if(KIT[f])KIT[f](X,...a);
  if(furry){const fu={...FUR[L.b],...L.fur};fu.fine=fu.s;fu.mv=sway;const fm=furMat(m,mat,fu);mats.push(fm);b.furry(furLen(m,L.b+JSON.stringify(L.fur||0)+grow.map(q=>q.k).join(),fu,grow),fm)}
  const all=[b,...kit.map(q=>q.b)],seatO=new THREE.Object3D();b.hold(seatO,sp.bj,[sp.back[0],sp.back[1],sp.back[2]]);
  const sc={x:0,z:0,y:0},LS=new Float32Array(12);const gs=[0,0,1,-1];let hip=0,up=false,upT=9,beat=0,gy0=0,climb=0,fly=A.bird?1:0,clock=(d.name||'').length*.7,yaw0=0,x0=0,z0=0,vx=0,vz=0,wr=0,sp0=0,first=true,clip='idle',skip=0,acc=0,dead=false;
  const n=m.nj,add=b.add,nk=neck.concat(neck.includes(S.head)?[]:[S.head]),v0=new THREE.Vector3(),ws0=()=>g.scale.x*k;
  const top=(m.gaits.length?m.gaits[m.gaits.length-1].v:2)*1.65;
  const LY=[0,0,0];const c={g,b,ar,body:L.b,lay:null,k,H:Math.max(sp.top[1],sp.back[1])*k,R:A.R*(L.big||1),seat:sp.back[1]*k,mats,pace:(m.gaits.length>1?m.gaits[1].v:m.gaits.length?m.gaits[0].v:1.5)*k*(m.gaits.length>2?1.4:.9),dash:clamp((m.gaits.length?m.gaits[m.gaits.length-1].v:3)*k*1.95,5.5,14),leaps:!!A.leap,flies:!!A.bird,wings:!!(A.wings&&!L.nofly||A.bird||L.flies),flyH:A.bird?.9:1.7,flyAt:3,soar:!!(A.wings&&!L.nofly||A.bird||L.flies||(L.kit||[]).some(k=>k[0]==='wings')),lean:[0,0],beat(){beat=.9},flame,base:glow,seatO,dead:false,
    seatAt:v=>{seatO.updateWorldMatrix(true,false);return v.setFromMatrixPosition(seatO.matrixWorld)},
    saddle:(hide,gold,cloth)=>saddleOn(m,sp,k,seatO,hide,gold,cloth,A.det==='fur'&&!A.fowl?.05:0),
    mouth:v=>b.G.localToWorld(b.spot(v,S.head,sp.nose)),
    // any joint of the body, for sparks and flames
    any:v=>{const j=Math.random()*n|0,W=b.main.W;return b.G.localToWorld(v.set(W[j*8+4],W[j*8+5],W[j*8+6]))},
    box(B3){const W=b.main.W;for(let j=0;j<n;j++)B3.expandByPoint(b.G.localToWorld(v0.set(W[j*8+4],W[j*8+5],W[j*8+6])));if(A.fowl)B3.max.y+=(B3.max.y-B3.min.y)*.4;return B3},
    nape:v=>b.G.localToWorld(b.spot(v,S.neck&&S.neck[0]!=null?S.neck[0]:m.par[S.head]>=0?m.par[S.head]:S.head,m.X[S.neck&&S.neck[0]!=null?S.neck[0]:m.par[S.head]>=0?m.par[S.head]:S.head])),
    move(q,at,hold){if(dead)return false;const nm=m.clips[q]?q:q==='charge'?'':'bite';if(!nm)return false;const over=!A.bird&&(clip==='fly'||clip==='glide');b.play(nm,{at,over,hold});kit.forEach(x=>{const w=x.kind==='wing'?nm==='roar'||nm==='leap'||nm==='slam':x.kind==='tail'?nm==='bite'||nm==='sweep'||nm==='roar':1;if(w&&x.b.has(nm))x.b.play(nm,{at,hold})});return true},
    live(dt,q){skip=(skip+1)%(q.far>70?3:q.far>38?2:1);acc+=dt;if(skip)return;dt=Math.min(acc,.1);acc=0;if(dt<=0&&!first)return;const ws=ws0(),v=q.speed/ws,y=g.rotation.y,px=g.position.x,pz=g.position.z,cs=Math.cos(y),sn=Math.sin(y);
      let dx=px-x0,dz=pz-z0,dw=wrapA(y-yaw0);if(first||Math.hypot(dx,dz)>4){dx=dz=dw=0}first=false;x0=px;z0=pz;yaw0=y;if(Math.hypot(dx,dz)<q.speed*dt*.04){dx=sn*q.speed*dt;dz=cs*q.speed*dt}
      if(dt>0){const e=1-Math.exp(-dt*11);vx+=(dx/dt-vx)*e;vz+=(dz/dt-vz)*e;wr+=(clamp(dw/dt,-7,7)-wr)*(1-Math.exp(-dt*9))}
      const spd=Math.hypot(vx,vz),fw=vx*sn+vz*cs,ac=dt>0?(fw-sp0)/dt:0,heavy=1/Math.sqrt(clamp(ws/2.4,.4,3));sp0=fw;clock+=dt;
      // height: birds hover, dragons take off when they hurry, everything comes down in the end
      const want=dead?fly:A.bird?Math.max(1,q.fly||0)*c.flyH:c.wings&&!q.ride?Math.max(q.fly>.5?(q.fly>1?0:c.flyH*.4):0,v>c.flyAt*(up?.55:.75)?c.flyH*.6:0):0;fly+=(want-fly)*Math.min(1,dt*2.4);
      const air=c.wings&&!A.bird&&m.clips.fly&&(fly>.25||q.lift>.2||!!q.air);if(dt>0){climb+=((g.position.y-gy0)/dt-climb)*Math.min(1,dt*6);if(Math.abs(climb)>30)climb=0}gy0=g.position.y;upT+=dt;beat-=dt;
      // which gait, and how fast its feet go so they stay where they land
      let rate=1,cl='idle',step=0;if(A.bird){cl=spd>1.2&&m.clips.fly?'fly':'idle';rate=heavy*clamp(.85+spd*.03,.8,1.35)}else if(air){cl='fly';rate=heavy*1.05;
        // the big ones too: beat when they climb or slow down, then hang on spread wings
        if(!A.fowl&&b.cur===m.clips.fly){const u=spd/ws,D=b.cur.d,f0=(b.t/D%1+1)%1,W=b.main.W;let w=0;for(let j=0;j<n;j++){const x=Math.abs(W[j*8+4]);if(x>w)w=x}if(w>gs[0]){gs[0]=w;gs[1]=f0}if(f0<gs[2]){gs[3]=gs[1];gs[0]=0}gs[2]=f0;const hard=climb>.7||beat>0||u<1.1||upT<1.6||gs[3]<0;if(!hard&&(climb<-.6||clock%7.5>3.2)){const q0=((gs[3]-f0)%1+1)%1;rate=q0<.05||q0>.95?Math.sin(clock*1.6)*.05:heavy*Math.min(1,.25+q0*1.6)}else rate=heavy*(hard?1.12:.85)}
        if(!A.fowl&&!up){up=true;upT=0}
        // birds that also walk: a few beats, then a long glide; hard work when climbing or hanging in the air
        if(A.fowl){const u=spd/ws,hard=climb>.8||beat>0||u<1.3||upT<1.4;cl=hard||clock%7<2.6?'fly':'glide';rate=cl==='glide'?1:heavy*(hard?1:.72)}}else{const G=m.gaits,u=spd/ws,turn=Math.abs(wr)>.45&&u<.12;if(G.length&&(u>.07||turn)){let i=0;while(i<G.length-1&&u>Math.sqrt(G[i].v*G[i+1].v)*(clip===G[i+1].k?.9:1.12))i++;cl=G[i].k;rate=turn?Math.min(1,Math.abs(wr)*.5)*heavy:clamp(u/G[i].v,.45,2);step=clamp(u*4-.25,0,1)}else rate=(q.rest?.6:1)*(q.rage>1?1.25:1)*(.6+.4*heavy)}
      if(!air&&!A.fowl)up=false;if(q.air&&!air&&!A.bird){cl=m.clips.run?'run':cl;rate=.35}
      if(A.fowl&&air!==up&&upT>.5){up=air;upT=0;b.play(up?'take':'land',{fade:.16});if(up){b.act.t=.17;b.cur=m.clips.fly;b.t=.43-.73*rate}}
      clip=cl;const actn=b.act&&!b.act.over;
      // what it watches
      let ty=0,tp=0;if(q.look){b.G.updateWorldMatrix(true,false);b.G.localToWorld(v0.set(sp.top[0],m.X[S.head][1],m.X[S.neck&&S.neck[0]!=null?S.neck[0]:S.head][2]));const lx=q.look.x-v0.x,lyy=q.look.y-v0.y,lz=q.look.z-v0.z,f=lx*sn+lz*cs,s=lx*cs-lz*sn,h=Math.hypot(lx,lz);if(h>.5){ty=clamp(Math.atan2(s,f),-1.15,1.15);if(f<0)ty*=.4;tp=clamp(-Math.atan2(lyy,h),-.5,.6)}}else if(q.ride){ty=clamp(wr*.35,-.7,.7);tp=clamp(-climb*.03,-.25,.25)}else if(!q.calm){ty=Math.sin(clock*.37)*Math.sin(clock*.23)*.5}
      const ly=c.lay;if(ly){const e=1-Math.exp(-dt*ly.k);LY[0]+=(ly.nx-LY[0])*e;LY[1]+=(ly.ny-LY[1])*e;LY[2]+=(ly.sx-LY[2])*e;if(ly.off&&Math.abs(LY[0])+Math.abs(LY[1])+Math.abs(LY[2])<.004){c.lay=null;LY.fill(0)}}
      const kk=ly&&!ly.off?0:actn?.35:1;spr(LS,0,ty*kk,1.6*heavy,.8,dt);spr(LS,2,tp*kk*.8+(q.rest?.22:0),1.6*heavy,.85,dt);
      // weight: leans into turns, sits back to brake, tail follows late, blows push it about
      const gd=air||A.bird,hi=gd||c.soar&&!!q.air;spr(LS,4,hi?clamp(-Math.atan(wr*spd*.05),-.8,.8):clamp(-wr*spd*.014,-.22,.22),(hi?.95:1.3)*heavy,.68,dt);spr(LS,6,(hi?clamp(spd*.01,0,.16)-clamp(climb*.055,-.42,.5)-clamp(ac*.006,-.12,.12):clamp(-ac*.0065,-.1,.13)),(hi?.9:1.5)*heavy,hi?.75:.5,dt);spr(LS,8,clamp(-wr*.32,-.9,.9),1.1*heavy,.35,dt);spr(LS,10,0,2.4*heavy,.28,dt);
      // hair hangs back when it runs, swings on when it stops, and bounces with every step
      if(dt>0){const hy=b.main.W[S.spine[0]*8+5],bob=clamp((hy-hip)/dt,-4,4);hip=hy;spr(SW,0,clamp(-(vx*cs-vz*sn)*.05-wr*.10,-.7,.7),2.1*heavy,.32,dt);spr(SW,2,clamp(-bob*.35-climb*.05,-.7,.7),2.6*heavy,.3,dt);spr(SW,4,clamp(-fw*.055-(LS[2]+LS[10])*.5,-.9,.5),2*heavy,.32,dt);sway.set(clamp(SW[0],-1,1),clamp(SW[2],-1,1),clamp(SW[4],-1,1))}
      add.fill(0);const N=nk.length;for(let i=0;i<N;i++){const j=nk[i]*3;add[j]+=(LS[2]+LS[10]*.8+LY[0])/N;add[j+1]+=(LS[0]+LY[1]+(L.yaw||0))/N}
      const T=tail.length;for(let i=0;i<T;i++){const j=tail[i]*3;if(L.tailUp&&i<T/2)add[j]+=L.tailUp/T*2;add[j+1]+=LS[8]*(1+i/T)/T+Math.sin(clock*1.3-i*.7)*.05;add[j]+=Math.sin(clock*.9-i*.5)*.03-LS[10]*.6/T}
      if(S.spine.length>1){const j=S.spine[S.spine.length-1]*3;add[j]+=LS[10]*.35+LY[2]+(gd?0:LS[2]*.12);add[j+2]+=LS[11]*.01;add[j+1]+=clamp(wr*.085,-.24,.24)*(gd?.5:1)}
      // stand along the slope
      let sx=0,sz=0;if(!gd&&!q.stage&&typeof LAND!=='undefined'&&LAND.g&&g.parent&&!g.parent.parent&&!g.rotation.x&&ar!=='giant'){const r=ws*.62,hf=HW(px+sn*r,pz+cs*r),hb=HW(px-sn*r,pz-cs*r),hr=HW(px+cs*r*.4,pz-sn*r*.4),hl=HW(px-cs*r*.4,pz+sn*r*.4);sx=clamp(Math.atan2(hb-hf,2*r),-.42,.42);sz=clamp(Math.atan2(hr-hl,.8*r),-.3,.3)}
      const e=1-Math.exp(-dt*7);sc.x+=(sx-sc.x)*e;sc.z+=(sz-sc.z)*e;
      b.G.position.y=(fly+(q.lift||0));b.G.rotation.set(LS[6]+sc.x,0,LS[4]+sc.z);c.lean[0]=b.G.rotation.x;c.lean[1]=b.G.rotation.z;
      b.detail(q.far>(PHONE?30:TOP?120:55)?1:0);if((q.far||0)<45&&!q.stage){b.G.updateWorldMatrix(true,false);const p=b.pl=b.pl||{};p.on=!gd&&fly<.04&&!(q.lift>.02)&&!q.air&&Math.abs(wr)<4;p.dt=dt;p.ws=ws;p.hw=typeof LAND!=='undefined'&&LAND.g&&g.parent&&!g.parent.parent?HW:null}else b.pl=null;if(b.furM)b.fluff(ws/2.45*(PHONE?13:TOP?34:20)/Math.max(4,q.fd??q.far??0));b.tick(dt,{clip:cl,rate,step,fade:air||cl==='fly'?.45:.26});for(const x of kit)x.live(dt,{air:gd||q.lift>.2||q.air,spd:spd/ws,rate,heavy,v:cl,far:b.lod});c.moving=spd>.3&&!gd},
    top:()=>c.wings?16:clamp(top*ws0(),6,15),
    steps(f){if(!c.moving)return;const W=b.main.W,F=m.feet;for(let i=0;i<F.length;i++){const a=F[i]*8,dn=b.pl&&b.fs?b.fs[i].dn:W[a+5]<m.X[F[i]][1]+.05;if(dn&&!b.foot[i])f(b.G.localToWorld(v0.set(W[a+4],0,W[a+6])));b.foot[i]=dn?1:0}},
    flash:v=>mats.forEach(q=>q.userData.u&&q.userData.u.fl.value.setRGB(v,v*.8,v*.6)),glow:v=>mats.forEach(q=>q.userData.u&&(q.userData.u.glo.value=v)),
    flinch(x,z,p){LS[11]+=-z*p*5.5;LS[5]+=-x*p*2.2;LS[1]+=x*p*3},
    // beaten: one last look up at the sky, then the wind takes it away
    die(){dead=c.dead=true;b.play('hurt');c.lay={nx:-.5,ny:0,sx:-.1,k:1.5}},ash:[col(C.c[0]),col(C.c[1]),col(C.c[2])],
    // k: 0 whole, 1 gone. w: where the wind blows to
    dust(k,w,hot){const ws=ws0(),R=Math.max(c.R*1.25,c.H*.62)*ws,A=DU.dzA.value,l=.5/R/Math.hypot(w.x,.45,w.z);DU.dzC.value.set(g.position.x,g.position.y+fly*ws+c.H*.45*ws,g.position.z);A.set(-w.x*l,-.45*l,-w.z*l,k<=0?0:k);DU.dzK.value.copy(hot);const s=k<.5;if(s!==shade){shade=s;b.held.forEach(h=>h.o.castShadow=s)}},
    dispose(){all.forEach(q=>q.dispose());mats.forEach(q=>q.dispose());seatO.traverse(o=>{if(o.isMesh&&o.userData.own){o.geometry.dispose();o.material.dispose()}})}};
  const DU={dzA:{value:new THREE.Vector4(0,0,0,0)},dzC:{value:new THREE.Vector3()},dzK:{value:new THREE.Color()}},dep=dustDepth(DU);let shade=true;
  for(const q of mats){q.userData.dust=DU;if(!Object.prototype.hasOwnProperty.call(q,'onBeforeCompile')&&!q.isShaderMaterial){q.onBeforeCompile=s=>nearCut(s,q);q.customProgramCacheKey=()=>'dz'}}
  for(const x of all)for(const s of x.skins)s.M.customDepthMaterial=dep;for(const x of all)for(const s of x.wear||[])s.customDepthMaterial=dep;
  c.live(.001,{speed:0});return c}

// always gives back something to fight: the real body, else a body that is already here in its colours, else a will-o'-the-wisp
function creature(d,fine=true){const c=beast(d,fine);if(c)return c;const n=Object.keys(BST).find(k=>BST[k].geo),l=bodyOf(d);if(n){const L={...l.L,b:n,kit:[],heads:0,tails:0,limbs:0,nohead:0,notail:0,noclub:0};return beast({name:d.name,look:{...l,ar:BODY[n].ar,L,A:BODY[n],need:[n]}},fine)}
  const g=new THREE.Group(),m=glowMat(d.a,1.5),o=new THREE.Mesh(SPH,m),s=new THREE.Object3D(),no=()=>{};o.position.y=1.8;s.position.y=2.6;g.add(o,s);let t=0;return{g,ar:'eagle',k:1,H:3,R:1.4,seat:2.6,mats:[m],pace:3,leaps:false,flies:true,wings:true,flyAt:9,flyH:0,flame:0,base:.3,seatO:s,seatAt:v=>s.getWorldPosition(v),mouth:v=>o.getWorldPosition(v),any:v=>o.getWorldPosition(v),box:b=>b.expandByObject(o),move:()=>true,live:dt=>{t+=dt;o.position.y=1.8+Math.sin(t*2)*.2},top:()=>16,steps:no,flash:no,glow:no,flinch:no,die:()=>o.scale.setScalar(.4),dispose:()=>m.dispose()}}
// the artists whose models the creatures are built from (all CC BY 4.0; recoloured, re-animated and combined for this game): name, artist, Sketchfab id
const ARTISTS=[["Magic Wolf","alice.duarte13","2b183ca4a3984c1385856ca864c7508c"],["Hell Wolf","Fubbi","551f8788eb3f4b09b644ddf9b6f76db8"],["Fox","Alexei Ostapenko","4e37c303f8a241aaa2511bd9f3019273"],["Tiger","Nyilonelycompany","51ed5186afb04487ae6adb51f8ffd09b"],["Tiger attack eat v01","Unity (shehab house)","0233b8f7235643d6ba0c1b911bc0325d"],["Modified big cat - animated","gbarzu","e2fe596cf22c4bb9b78fb979a2697c7c"],["Cow frame test","Nyilonelycompany","c5782e43dcf442718a25b49bed00f582"],["Pig","BojanBabic","6d78fe9cec03483ba6d3e4ff30dc6265"],["Low Poly: Reindeer - Anim Test","Ulrik Langvandsbråten","d0a1d64d2ecc40ec8930731fc3a3e830"],["Low Poly: Moose - Anim Test","Ulrik Langvandsbråten","5d274fcdbf2d4e59b6bdc5b9afa66839"],["horse","victory_mirosya","6b16309d6dfc4ed1978e1748ebcf4530"],["Animated Rigged Horse With Saddle","Ayan","b08743c2c4734fb98a4e0a2f5767c318"],["Rabbit","victory_mirosya","ce07bc73ca66435680e227767725f3f8"],["Lizard","Froggreen","2405fa5c4338474ebb646a21aaf81f2d"],["Four Legged Predator","Timsblends","7f68f9daa698433299092bfecaae4e9e"],["Animated Tyrannosaurus Rex Dinosaur Running Loop","LasquetiSpice","38007d947ae74dea83988cb0b08ee053"],["fire dragon","chengzijieczj","cf745691e2734c94b7f416232c3d6955"],["Dragon","Dreamwasabducted","0f481b684b75485885926f0bb3e7a49c"],["European Dragon","Nonexistent 101","82f393a2e6c048ad80c171ce3b3a7b87"],["Falcias","mozyapene","53f9c1344c2d4451a9a173bfd068a963"],["RedDragon","wvsohksu98","ccb34ca411cb4a098f58b7e74be77bac"],["animated EAGLE","Asim3d","8fb150270adb45aa9653e857f3fa351b"],["Phoenix","NORBERTO-3D","243fea4f846f44d18d37bf371272b7ec"],["Mythic Dragon Variant Rig","DM-913","d3c0e3495b5d40d087a7f82d1690b9cb"],["Leviathan","lightwarrior","bf6525e0fe5147fc8aaacdfdbd54b845"],["Space Dragon","lightwarrior","0aac213de13643e3b14066e612fec337"],["Animated Spider","Shadocks","af87017501fc44e39a33c220f2435100"],["Scorpion","anthonyvanoo","4c0fd62d33ab4d2592ee0a1d985a480d"],["Turtle- Free","animated3d.us","4e3fa4ffa1b94165b76c9fd50ac2c2d0"],["Dancing Crab - Uca Mjoebergi","Bohdan Lvov","280863886fee409ab3c8168f07caa89f"],["Snake","Magnus_Furberg","c8ce54d20c8e4169b0a8f0975e90f254"],["Troll","SJunior3d","bceb1cb47186457c8571a23e6aff1b8e"],["Troll","Timsblends","59e679e0da5c4906935b8841aefe6dc0"],["Fire Elemental","InaLaAtzu","05fe96ef7fca472ba0bf753686216002"],["Ice Elemental","InaLaAtzu","aad46bfde099472481b1536428a122ae"],["Skeleton Lord","DJMaesen","a3f7b44275cf4c489ad62c535268ac16"],["Overlord","DJMaesen","4e61da8bb7f3440db3df42ee26c4b797"],["Minotaur Walking Animation","Mads.Stenberg","fdb47e3496ef4cf5901313ea76ca23dd"],["Walking Giant","Dooby","597f42d6823045ed91bed412e02a8ed8"],["Treeman","DJMaesen","e3a094316a8c4820a94d271afffe497c"]];
