// cards after a new level, chests, cursed crystals, the right move against each enemy, energy as medicine, calm after a boss
const w=+process.argv[2]||0;require('./kit')(w,p=>p.evaluate(async()=>{window.G3CARDS=1;const P=G3.P,S=G3.S(),G=G3.GIFT,$=q=>document.querySelector(q),clear=()=>{G3.foes.slice().forEach(q=>q.gone=true);go(.1)};
 // the offer: three different cards, closes with one more card
 S.gift={};S.gp=0;G.level(1);clear();at(0,8,0);P.calm=99;go(4);const n=document.querySelectorAll('.cards button');ok('three cards',n.length===3&&new Set([...n].map(b=>b.dataset.do)).size===3,[...n].map(b=>b.children[1].textContent).join(', '));await zz(400);n[1].click();ok('one kept',Object.keys(S.gift).length===1&&S.gp===0&&$('#dlg').hidden);
 let bad=0;for(let k=0;k<60;k++){const L=G.three();if(new Set(L).size!==L.length||!L.length)bad++;if(L.length)S.gift[L[0]]=(S.gift[L[0]]||0)+1}ok('54 cards at most, never a double offer',bad===7&&Object.values(S.gift).every(v=>v<=3),Object.values(S.gift).reduce((a,b)=>a+b,0)+' cards, empty offers '+bad);
 S.gp=1;for(const k in GIFTS)S.gift[k]=3;go(45);ok('nothing left: no empty window',$('#dlg').hidden&&S.gp===0);
 // every card has an effect that runs without an error
 let m;const foe=async(ty,d=3)=>{clear();at(0,-70,0);m=null;for(let i=0;i<60&&!m;i++){m=G3.mob(P.p.x,P.p.z+d,S.world*25+2);if(!m)await zz(100)}m.ty=ty;m.elite=false;m.max=m.posMax=0;m.hp=0;G3.fit(m);m.hp=m.max=1e9;m.posMax=1e9;m.on=true;m.cd=99;m.stun=99;return m};
 const D=async(f,s=1)=>{const h=m.hp;f();for(let k=0;k<s*10;k++){m.cd=m.stun=99;P.inv=9;go(.1)}return h-m.hp};
 for(const id of['steps','spark','frost','gale','echo','wall','finst','wild']){S.gift={[id]:2};await foe('biter',2.2);P.chain=0;P.ctr=0;P.pf=0;const base={steps:()=>G3.dodge(),spark:()=>{P.chE=m;P.chain=4;G3.GIFT.on.combo(5,m)},frost:()=>G3.GIFT.on.guard(m),gale:()=>{P.face=0;G.on.blow(null,true)},echo:()=>{P.bl=3;G.on.blow(m)},wall:()=>G.on.guard(m,1),finst:()=>G.on.finish(m),wild:()=>{m.burn=3;const x={burn:3,p:m.p.clone(),h:1,r:.5};G.on.die(x)}}[id];const d=await D(base,1.6);ok('card '+id,id==='frost'?m.iceT>0:d>0,id==='frost'?'frozen':Math.round(d/G3.power0()*100)/100+' punches')}
 S.gift={};P.haste=0;const base=G.K('tail');S.gift={tail:1};const a1=G.K('tail');S.gift={tail:1,steps:1,gale:1};ok('cards help each other',base===0&&a1===1&&G.K('tail')===1.5);
 S.gift={tide:3};const pid=S.slots.find(q=>q),e1=powEn(pid);S.gift={};ok('quiet water: cheaper powers',e1<powEn(pid),e1+' instead of '+powEn(pid));
 // the right move
 const avg=async(ty,k)=>{await foe(ty,2);let t=0;for(let i=0;i<60;i++){P.chain=0;P.ctr=0;P.pfT=0;m.broken=0;m.fly=null;P.cls=k;P.clsT=G3.time();const h=m.hp;G3.hurt(m,1);t+=h-m.hp}return t};for(const [ty,k,o] of[['caster','a','s'],['biter','s','a'],['lunger','s','a']]){const r=await avg(ty,k)/await avg(ty,o);ok('right move against a '+ty,r>1.15,r.toFixed(2)+' times')}
 // energy heals when the flask is empty
 clear();P.flask=0;S.items.herb=0;P.hp=G3.maxHp()*.4;P.en=60;P.atk=P.cast=null;G3.drink();go(1);ok('energy becomes health',P.hp>G3.maxHp()*.6&&P.en<30,Math.round(P.hp/G3.maxHp()*100)+'% health, energy '+Math.round(P.en));
 // chests
 const T=[0,0,0];let most=0,since=0;S.luck=0;for(let i=0;i<120;i++){const l0=S.luck;const q=G3.plant('chest',null,P.p.x+3,P.p.z);G3.take(q);since++;if(S.luck===0){most=Math.max(most,since);since=0;T[2]++}}go(6);G3.pick.length=0;ok('a legendary chest at least every 30',most<=30&&T[2]>=4,T[2]+' in 120, longest wait '+most);
 // cursed crystal
 clear();P.calm=0;at(260,300,0);go(.2);const c=G3.plant('crystal','fire',P.p.x,P.p.z+1.6);G3.curse(c);for(let i=0;i<80&&!BD_ready();i++)await zz(50);function BD_ready(){return true}P.inv=9;const f0=G3.foes.length;G3.take(c);for(let i=0;i<20;i++){P.inv=9;go(.1);await zz(20)}ok('cursed crystal wakes guards',G3.foes.length>=f0+2,(G3.foes.length-f0)+' guards, '+G3.pick.length+' things to pick up');
 // calm after a boss
 clear();P.calm=20;at(260,300,0);await foe('biter',9);m.on=false;m.stun=0;m.cd=0;go(3);const q1=m.on;P.calm=0;go(3);ok('monsters leave you alone after a boss',!q1&&m.on)}));
