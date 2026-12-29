// your own kingdom: plant the banner, build, turn, move, take down, walls that join, growing, what people bring, saving. node king.js world
const w=+process.argv[2]||0;require('./kit')(w,async p=>{await p.evaluate(async()=>{const P=G3.P,S=G3.S(),W=()=>G3.W.sk?G3.W:G3.W(),K=G3.KING,q=KSPOT[S.world];S.king={};S.items.stone=0;P.inv=1e6;
 at(q[0],q[1],0);LAND.fill(q[0],q[1],150);at(q[0],q[1],0);const r=K.room(q[0],q[1]);ok('a good meadow near home',!r.s&&r.m>=40,`${r.s||'room for '+r.m.toFixed(0)+' m'}, ${(r.rough||0).toFixed(1)} m of hills`);
 ok('not in the middle of a road or a village',!!K.room(SITES[0].x+20,SITES[0].z).s&&!!K.room(ARENAS[2].x,ARENAS[2].z).s,K.room(SITES[0].x+20,SITES[0].z).s);
 const s=K.found();ok('banner planted',!s,s);await zz(700);const k=K.k;go(.5);let lo=1e9,hi=-1e9;for(let a=0;a<6.3;a+=.2)for(let d=0;d<k.r;d+=3){const h=H(k.x+Math.sin(a)*d,k.z+Math.cos(a)*d);lo=Math.min(lo,h);hi=Math.max(hi,h)}ok('the land is level',hi-lo<.25,`${k.n}, ${(hi-lo).toFixed(2)} m, reaches ${k.r.toFixed(0)} m`);
 ok('no trees or rocks on it',W().solid.near(k.x,k.z,k.r-2).filter(o=>dst2(o.x-k.x,o.z-k.z)>3.4).length===0,JSON.stringify(W().solid.near(k.x,k.z,k.r-2).filter(o=>dst2(o.x-k.x,o.z-k.z)>3.4).map(o=>[+(dst2(o.x-k.x,o.z-k.z)).toFixed(1),+o.r.toFixed(1),o.t])));
 go(3.6);ok('building starts',K.on&&!document.getElementById('kb').hidden);S.items.stone=5000;
 // stand in the middle, look around and place houses
 const look=(x,z)=>{const d=dst2(x-k.x,z-k.z)||1;let D=look.d||14;for(let j=0;j<3;j++){const b=[x+(k.x-x)/d*D,z+(k.z-z)/d*D];P.inv=1e6;G3.setYaw(Math.atan2(x-b[0],z-b[1]),.34);for(let i=0;i<4;i++){P.p.set(b[0],k.h,b[1]);P.v.set(0,0,0);go(.07)}D=dst2(K.raw[0]-P.p.x,K.raw[1]-P.p.z)}look.d=D};window.look=look;
 const put=(t,a,d)=>{K.show(t);look(k.x+Math.sin(a)*d,k.z+Math.cos(a)*d);const g=K.ghost,n=k.b.length;K.place();go(.3);return k.b.length>n?null:g.why||'?'};window.put=put;
 const res=[];for(const [t,a] of[['cot',1.2],['towerhouse',2.4],['cot',3.6],['stall',4.6],['bed',5.6]]){let e='x';for(let d=0;d<14&&e;d++)e=put(t,a+d*.17,16);res.push(t+(e?' '+e:''))}ok('five buildings stand',k.b.length===5,res.join(', '));go(1.5);
 const o=K.L[0];ok('you cannot walk through a house',W().solid.near(o.d[1],o.d[2],1).length>0);const t0=k.b.length;K.place();go(.3);ok('nothing on top of something else',k.b.length===t0||!K.ghost.why,K.ghost.why);
 const pth=LAND.g.at(o.d[1]+Math.sin(o.d[3])*7,o.d[2]+Math.cos(o.d[3])*7),l=looks(LAND.g.n,pth,o.d[1]+Math.sin(o.d[3])*7,o.d[2]+Math.cos(o.d[3])*7,1)[0];ok('a path leads to the door',l>.4,l.toFixed(2));
 // take one down: all the stone comes back
 {look(o.d[1],o.d[2]);const a=K.ghost.aim,n=k.b.length,st=S.items.stone;K.remove();go(.3);ok('taken down, stone back',a&&k.b.length===n-1&&S.items.stone===st+BLD[a.d[0]].q,a&&a.d[0]+' '+(S.items.stone-st))}
 // move one
 {const b=K.L[1];look(b.d[1],b.d[2]);const n=k.b.length,v=k.v,st=S.items.stone;K.lift();go(.3);const up=k.b.length===n-1;K.lift();go(.3);ok('picked up and put back',up&&k.b.length===n&&S.items.stone===st&&k.v===v)}
 // walls join
 {for(const b of[...K.L])if(b.d[0]!=='x'){}K.show('cwall');const A=Math.PI*.1;let e='x';for(let d=0;d<30&&e;d++)e=put('cwall',A+d*.2,19);const a=K.L[K.L.length-1].d;const c=Math.cos(a[3]),z=Math.sin(a[3]);K.show('cwall');look(a[1]+c*8.6,a[2]-z*8.6);const g=K.ghost;K.place();go(.3);const b=K.L[K.L.length-1].d;const gap=Math.abs(dst2(a[1]-b[1],a[2]-b[2])-8);ok('the next wall joins',a!==b&&gap<.05,`${gap.toFixed(3)} m off ${g.why}`)}
 });
 await p.evaluate(async()=>{const P=G3.P,S=G3.S(),K=G3.KING,k=K.k,W=()=>G3.W.sk?G3.W:G3.W();
 // growing: great wall, hall, keep
 S.items.stone=1e5;const why=[];let late=0;for(let i=0;i<60&&k.lv<4;i++){const T=['longhouse','watch','spire','greathall','keep','fountain','pavil','forge','cot','towerhouse','bed','stall'].filter(t=>k.lv>=BLD[t].k&&!(BLD[t].one&&k.b.some(b=>b[0]===t))).sort((a,b)=>BLD[b].q-BLD[a].q);let done=0;for(const t of T){for(let d=10;d<k.r-3&&!done;d+=2.5)for(let a=0;a<6.28&&!done;a+=3/d){const x=k.x+Math.sin(a)*d,z=k.z+Math.cos(a)*d;if(!K.fits(t,x,z,a+Math.PI)){const o0=K.on,e=K.at(t,x,z,a+Math.PI);if(!e)done=1;else if(why.length<3)why.push(t+' '+e+' '+o0+' '+K.on+' i'+i)}}if(done)break}go(.3);if(k.b.length&&k.v>=(KRANK[k.lv+1]||[0,0,1e9])[2]||!done){go(1.6);await zz(330);go(.5)}if(!K.on)K.build();if(!done&&!late){late=1;continue}late=0;if(!done){why.push('full at '+k.b.length);break}}
 why.push(JSON.stringify({on:K.on,r:dst2(P.p.x-k.x,P.p.z-k.z)|0,foes:G3.foes.filter(e=>e.on&&!e.dead&&!e.gone).map(e=>e.kind+' '+(dst2(e.p.x-P.p.x,e.p.z-P.p.z)|0)),down:!!P.down,m:P.mounted}));const cn={};k.b.forEach(b=>cn[b[0]]=(cn[b[0]]||0)+1);why.push(JSON.stringify(cn));ok('grows to a kingdom',k.lv===4,`rank ${k.lv}, ${k.b.length} buildings, ${k.v} stone, reaches ${k.r.toFixed(0)} m of ${k.m} ${why}`);await zz(400);go(1);if(!K.on)K.build();
 K.show('ring');go(.5);const n=k.b.length,wy=K.ghost.why;K.place();go(1.5);ok('great wall around everything',k.b.length===n+1,wy||K.L[K.L.length-1].rec.length+' pieces');
 // can you get out through the gate?
 {const g=k.a;let blocked=0;for(let d=4;d<k.r+6;d+=.5){const x=k.x+Math.sin(g)*d,z=k.z+Math.cos(g)*d;for(const o of W().solid.near(x,z,.4))if(dst2(o.x-k.x,o.z-k.z)>K.ringR()-3)blocked++}ok('the gate is open',!blocked)}
 const R=K.rate();ok('people bring things in',R.wins>0&&R.stone>0,JSON.stringify(R));K.done();ok('building ends',!K.on&&document.getElementById('kb').hidden);
 // go away and come back
 P.p.set(k.x+k.r+60,0,k.z);go(.2);for(let i=0;i<60;i++)K.tick(10);const w0=S.wins;G3.foes.forEach(e=>e.gone=true);P.p.set(k.x+3,k.h,k.z+3);go(2);ok('they give it to you',S.wins>w0,`${S.wins-w0} wins, ${JSON.stringify(k.g)}`);
 // the menu page, the map, the people
 G3.UI.menu('king');const h=document.querySelector('#box').textContent;ok('menu page',h.includes(k.n)&&/Kingdom/.test(h),h.slice(0,160));G3.UI.menu('map');G3.close();await zz(100);go(1);W().update(G3.time(),P.p.x,P.p.z,P.p.y);ok('people walk around',W().folk.filter(n=>n.G.visible).length>=3,W().folk.map(n=>n.G.visible+' '+(n.G.position.x-k.x|0)+' '+(n.G.position.z-k.z|0)).join(', ')+' spots '+W().spots[50].length+' safe '+JSON.stringify(G3.TOWN.safe(P.p.x,P.p.z)));
 ok('stronger and healthier',Math.abs(G3.maxHp()/((()=>{const q=S.king;S.king={};const m=G3.maxHp();S.king=q;return m})())-1.16)<.01,G3.maxHp()+' '+k.lv);
 // save and load
 const c=k.b.length,sv=JSON.parse(JSON.stringify(S.king));G3.load(S.world);for(let i=0;i<30&&!K.L.length;i++)await zz(100);ok('still there after loading',K.L.length===c&&JSON.stringify(S.king)===JSON.stringify(sv),K.L.length+' of '+c);let lo=1e9,hi=-1e9;for(const o of K.L)if(o.d[0]!=='ring'){const h=H(o.d[1],o.d[2]);lo=Math.min(lo,h);hi=Math.max(hi,h)}ok('on level ground',hi-lo<.25,(hi-lo).toFixed(2));
 // speed
 let mx=0,su=0;for(let i=0;i<60;i++){const t=performance.now();G3.advance(1/60);W().update(G3.time(),P.p.x,P.p.z,P.p.y);const d=performance.now()-t;mx=Math.max(mx,d);su+=d}ok('fast enough',su/60<12,`${(su/60).toFixed(1)} ms, slowest ${mx.toFixed(1)} ms`);
 K.leave();await zz(700);go(.5);ok('take everything down',!K.k&&!REALM&&S.items.stone>=0)})});
