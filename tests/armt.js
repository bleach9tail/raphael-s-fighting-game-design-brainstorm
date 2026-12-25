// can every button in every menu be reached with the stick? walks the whole net of buttons
const {chromium}=require('playwright'),fs=require('fs'),T=__dirname+'/',D=require('path').resolve(__dirname,'../elemental-fists')+'/';(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:+(process.env.W||1920),height:+(process.env.H||1080)},deviceScaleFactor:.5});p.on('pageerror',e=>console.log('ERR',e.message,(e.stack||'').split('\n').slice(1,4).join(' | ')));
await p.route('**/*',r=>{const u=r.request().url();if(u.includes('three.min.js'))return r.fulfill({path:T+'node_modules/three/build/three.min.js',contentType:'text/javascript'});if(u.includes('/examples/js/'))return r.fulfill({path:T+'node_modules/three'+u.slice(u.indexOf('/examples/js/')),contentType:'text/javascript'});if(u.startsWith('http://g/')){const f=u.slice(9)||'index.html';return fs.existsSync(D+f)?r.fulfill({path:D+f}):r.abort()}r.abort()});
await p.addInitScript(([sv,id])=>{if(sv)localStorage.setItem('elemental-fists-save',sv);window.requestAnimationFrame=()=>0;const g=window.GP={id,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:[...Array(18)].map(()=>({pressed:false,value:0})),vibrationActuator:{playEffect(){window.RUM=(window.RUM||0)+1;return Promise.resolve()}}};navigator.getGamepads=()=>[g]},[process.env.NEW?'':fs.readFileSync(T+'saves/sv1.json','utf8'),process.env.ID||'DualSense Wireless Controller (Vendor: 054c Product: 0ce6)']);
await p.goto('http://g/');await p.waitForFunction(()=>!document.getElementById('play').disabled,null,{timeout:25000,polling:150});
const o=await p.evaluate(async()=>{G3.noQ=true;const out=[],ok=(n,c,x='')=>out.push((c?'ok   ':'FAIL ')+n+(x!==''?'  '+x:'')),wait=ms=>new Promise(r=>setTimeout(r,ms)),A=(n,dt=1/60)=>{for(let i=0;i<n;i++){FXT.value+=dt;G3.pad(dt);G3.advance(dt)}},W=G3.WAR,P=G3.P,clear=()=>G3.foes.filter(f=>f.kind==='mob').forEach(f=>f.p.set(400,0,400));
document.getElementById('play').click();S.tips.pad1=1;await wait(1500);clear();P.p.set(0,0,30);A(30);
ok('old save has a weapon',S.arms&&S.arms.length>0,armName(armNow())+' power '+armPow(armNow())+' element '+armNow().el);
ok('starts put away',!W.held());
const key=(c,h=2)=>{dispatchEvent(new KeyboardEvent('keydown',{code:c}));A(h);dispatchEvent(new KeyboardEvent('keyup',{code:c}))};
const pad=(i,h=3)=>{GP.buttons[i]={pressed:true,value:1};A(h);GP.buttons[i]={pressed:false,value:0};A(2)};
key('KeyX');A(40);ok('X takes it out',W.held());
key('KeyJ');A(60);ok('stays out after an attack',W.held());A(60*20);ok('still out after 20 s',W.held());
key('KeyX');A(40);ok('X puts it away',!W.held());A(120);ok('stays away',!W.held());key('KeyJ');A(3);ok('fists when it is away',P.atk&&!P.atk.axe,P.atk&&P.atk.mo&&P.atk.mo[0]);A(60);
key('KeyX');A(40);P.st=100;key('KeyK');A(2);ok('K tap: strong swing',P.atk&&P.atk.axe&&!W.out());A(80);
P.st=100;key('KeyK',30);A(6);ok('K held: thrown',W.out());A(60);key('KeyK');A(120);ok('K again: comes back',W.held()&&!W.out());
key('KeyX');A(40);
// the controller. It shows the button picture once, that has to be closed first
delete S.tips.pad1;GP.axes[0]=.9;A(4);GP.axes[0]=0;A(4);const dlg=document.getElementById('dlg');pad(0);await wait(50);A(3);const seen=!!document.querySelector('svg.pp'),n=S.tips.pad1;ok('button picture shown once',n===1,dlg.className+' '+(dlg.hidden?'closed':'open')+' '+seen);for(let i=0;i<4&&!dlg.hidden;i++){A(20);pad(0);await wait(60)}ok('cross closes it',dlg.hidden);
A(30);pad(15);A(40);ok('D-pad right: out',W.held());pad(15);A(40);ok('D-pad right: away',!W.held());pad(15);A(40);
P.st=100;pad(2);ok('square: attack',P.atk&&P.atk.axe);A(70);P.st=100;pad(3);ok('triangle: strong',P.atk&&P.atk.axe);A(90);P.st=100;pad(3,30);A(4);ok('triangle held: throw',W.out());A(50);pad(3);A(120);ok('triangle: back',W.held());
pad(1);ok('circle: dodge',P.roll>0);A(60);pad(0);A(6);ok('cross: jump',P.y>.05||P.vy>0,P.y);A(90);
GP.buttons[6]={pressed:true,value:1};A(6);ok('L2: guard',P.guard);GP.buttons[6]={pressed:false,value:0};A(6);
P.cd={};P.en=100;pad(4);ok('L1: power 1',!!P.cast||Object.keys(P.cd).length>0);A(90);P.cd={};P.en=100;pad(5);ok('R1: power 2',!!P.cast||Object.keys(P.cd).length>0);A(90);P.cd={};P.en=100;pad(7);ok('R2: power 3',!!P.cast||Object.keys(P.cd).length>0);A(90);P.cd={};P.en=100;pad(11);ok('R3: power 4',!!P.cast||Object.keys(P.cd).length>0);A(120);
P.fury=100;pad(10);A(20);ok('L3: rage',P.rage>0||P.over>0||P.fury<100,P.fury);A(200);
// finding, bag, upgrades
const L=S.arms.length;S.items.crystal=1000;const a=newArm(9,[0,0,0,1],{nm:'Kelpie’s'});G3.getArm?G3.getArm(a):takeArm(a);ok('found weapon goes into the bag',S.arms.length===L+1,armName(a));
const i0=S.arms.indexOf(a),p1=armPow(a);G3.UI.menu('arms');await wait(100);G3.UI.go('ws',String(i0));G3.UI.go('wup');ok('upgrade',armPow(a)>p1&&S.items.crystal<1000,p1+' to '+armPow(a)+', '+(1000-S.items.crystal)+' crystals');const c0=S.items.crystal;G3.UI.go('wel','fire');ok('element on the blade',a.el==='fire'&&S.items.crystal<c0);G3.UI.go('wuse');await wait(300);ok('carry it',S.arms[S.arm]===a);const n0=S.arms.length,j=S.arms.findIndex(q=>q!==a);G3.UI.go('ws',String(j));G3.UI.go('wcut');ok('take apart',S.arms.length===n0-1&&S.arms[S.arm]===a);G3.UI.go('wfist');ok('back to fists',S.out===false);G3.close();A(40);ok('weapon is away after that',!W.held());
return out.join('\n')});console.log(o);await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit()});