// Everything you can learn, collect and equip: powers, skill trees, items, relics and the attacks pets learn.
// Change numbers, names and texts freely.
const ELS=['water','fire','lightning','wind','nature'];
// Water beats fire, fire beats nature, nature beats wind, wind beats lightning, lightning beats water.
const BEATS={water:'fire',fire:'nature',nature:'wind',wind:'lightning',lightning:'water'},WEAK=Object.fromEntries(Object.entries(BEATS).map(([a,b])=>[b,a]));
// the element of all 100 bosses, in order (a = wind)
['nnffnwnalfnflaflalflnflnw','fffwffflflnffwfalfnlffaff','nwawlaawlnwlaawanwwwafwnw','lalalanffwwanalawfwallwal'].forEach((s,w)=>[...s].forEach((k,i)=>WORLDS[w].bosses[i].el={w:'water',f:'fire',l:'lightning',a:'wind',n:'nature'}[k]));

// Powers. Four can be carried at once, from any mix of elements. en: power used, cd: seconds to recharge.
const POWERS={
  'water.q':{n:'Twin tide',ic:'splashy-stream',en:22,cd:2.4,d:'Two water whips, then a crushing stream.'},
  'water.r':{n:'Ice spears',ic:'ice-spear',en:30,cd:6,d:'Five spears of ice that freeze small enemies and slow bosses.'},
  'water.e':{n:'Tidal crush',ic:'big-wave',en:50,cd:10,d:'A ring of giant waves that hits everything around you.'},
  'water.f':{n:'Healing spring',ic:'water-splash',en:60,cd:24,d:'A spring wells up under you and heals you for 5 seconds. Enemies in it are soaked.'},
  'fire.q':{n:'Rock fireball',ic:'fireball',en:22,cd:2.4,d:'Kick up a burning rock and hurl it.'},
  'fire.r':{n:'Dragon breath',ic:'dragon-breath',en:32,cd:7,d:'Breathe a stream of fire. You can walk and turn while it burns.'},
  'fire.e':{n:'Sun bomb',ic:'burning-meteor',en:55,cd:12,d:'Lift a small sun over your head and throw it.'},
  'fire.f':{n:'Phoenix dive',ic:'flame-spin',en:60,cd:18,d:'Leap high, then crash down in flames. Nothing can hit you on the way.'},
  'lightning.q':{n:'Sky bolt',ic:'lightning-trio',en:22,cd:2.4,d:'Pull the charge apart, then point. Very fast, long reach.'},
  'lightning.r':{n:'Flash step',ic:'sprint',en:26,cd:5,d:'Turn into lightning and pass straight through the enemy.'},
  'lightning.e':{n:'Thunder storm',ic:'lightning-storm',en:55,cd:12,d:'Nine bolts fall from the sky on your enemies.'},
  'lightning.f':{n:'Overcharge',ic:'fulguro-punch',en:60,cd:26,d:'For 9 seconds your punches are faster and throw lightning.'},
  'wind.q':{n:'Air blades',ic:'wind-slap',en:20,cd:2.2,d:'Three flying blades of air that cut through everything.'},
  'wind.r':{n:'Vacuum burst',ic:'wind-hole',en:32,cd:7,d:'Pulls enemies together, then blasts them apart.'},
  'wind.e':{n:'Tornado',ic:'tornado',en:50,cd:12,d:'A tornado that hunts enemies by itself.'},
  'wind.f':{n:'Air sphere',ic:'cloud-ring',en:55,cd:22,d:'A ball of wind protects you for 6 seconds and sends shots back.'},
  'nature.q':{n:'Root spikes',ic:'plant-roots',en:22,cd:2.6,d:'A line of roots bursts out of the ground and holds on.'},
  'nature.r':{n:'Vine snare',ic:'thorny-vine',en:30,cd:8,d:'Vines tie up enemies near your target and feed you their health.'},
  'nature.e':{n:'Forest wrath',ic:'curling-vines',en:55,cd:13,d:'Rings of thorns erupt around you. Heals you too.'},
  'nature.f':{n:'Thorn armor',ic:'crown-of-thorns',en:55,cd:24,d:'For 9 seconds you take 45% less damage and attackers get hurt.'}
};
Object.entries(POWERS).forEach(([k,p])=>{[p.el,p.k]=k.split('.')});

// Two different elements on the same enemy, one after the other, set off a reaction.
const REACT={
  'fire+water':{n:'Steam burst',c:'#e8f4ff',d:'Scalds everyone nearby and cracks their guard'},
  'fire+wind':{n:'Firestorm',c:'#ff9a40',d:'Spreads the fire to every enemy nearby'},
  'fire+nature':{n:'Wildfire',c:'#ffb03a',d:'One huge burst of damage'},
  'fire+lightning':{n:'Plasma',c:'#ff8af0',d:'Almost breaks their guard'},
  'lightning+water':{n:'Electrified',c:'#8ad0ff',d:'Lightning jumps between soaked enemies'},
  'lightning+wind':{n:'Storm surge',c:'#c8c4ff',d:'Gives you back power and stamina'},
  'lightning+nature':{n:'Live wood',c:'#c8ff7a',d:'Holds the enemy in place'},
  'water+wind':{n:'Deep freeze',c:'#bff2ff',d:'Freezes small enemies, slows bosses'},
  'nature+water':{n:'Overgrowth',c:'#7af08a',d:'Heals you'},
  'nature+wind':{n:'Pollen cloud',c:'#ffe07a',d:'The enemy hits 25% weaker for a while'}
};

// ----- power ups -----
// Everything is paid with crystals. c: the price of each step. A card on the Power up page walks through its steps in order.
const TREES={},CARDS={},plantCards=(t,L)=>CARDS[t]=L.map(([id,n,ic,ks,pw])=>({id:t+'.'+id,tree:t,n,ic,ks:ks.map(k=>t+'.'+k),pw}));
const makeTree=(el,P)=>{const p=k=>POWERS[el+'.'+k],up=k=>({id:k+'+',max:3,c:k==='q'?[3,5,8]:k==='r'?[4,7,10]:[6,10,14],d:'Bigger, hits 20% harder and is ready again sooner.',d3:'Hits 20% harder, and it bursts twice.'});
  TREES[el]=[{id:'a',max:1,c:[4],pw:el+'.q',d:`${p('q').d} Your fists learn ${el} too.`},up('q'),{id:'r',max:1,c:[6],pw:el+'.r',d:p('r').d},up('r'),{id:'e',max:1,c:[15],pw:el+'.e',d:p('e').d},up('e'),{id:'f',max:1,c:[33],pw:el+'.f',d:p('f').d},
   {id:'p1',max:3,c:[3,5,8],...P.p1},{id:'p2',max:3,c:[4,7,10],...P.p2},{id:'x',max:1,c:[15],...P.x},{id:'p3',max:1,c:[15],...P.p3},{id:'m',max:1,c:[40],...P.m}];
  plantCards(el,[...[['q',['a','q+']],['r',['r','r+']],['e',['e','e+']],['f',['f']]].map(([k,ks])=>[k,p(k).n,p(k).ic,ks,el+'.'+k]),['m',P.n,P.ic,['p1','p2','x','p3','m']]])};
makeTree('water',{n:'Water mastery',ic:'water-splash',p1:{d:'Stamina comes back 10% faster.',st:{streg:.10}},p2:{d:'Your flask heals 8% more.',st:{flaskh:.08}},p3:{d:'Soaked enemies move and attack 15% slower.',st:{chill:1}},x:{d:'A perfect dodge sends out a wave.',st:{riptide:1}},m:{d:'All powers cost 20% less.',st:{encost:.2}}});
makeTree('fire',{n:'Fire mastery',ic:'fire-ring',p1:{d:'All your damage goes up 4%.',st:{dmg:.04}},p2:{d:'Burning hurts enemies 35% more.',st:{burn:.35}},p3:{d:'You hit burning enemies 12% harder.',st:{kindle:.12}},x:{d:'A parry bursts into flames.',st:{flamec:1}},m:{d:'Beaten enemies explode and burn everyone close by.',st:{pyre:1}}});
makeTree('lightning',{n:'Lightning mastery',ic:'lightning-dome',p1:{d:'4% more chance of a critical hit.',st:{crit:.04}},p2:{d:'Critical hits do 20% more damage.',st:{critd:.2}},p3:{d:'Every fifth hit in a row jumps to three more enemies.',st:{conduct:1}},x:{d:'Dodging leaves a lightning strike behind you.',st:{staticd:1}},m:{d:'All powers recharge 20% faster.',st:{cdr:.2}}});
makeTree('wind',{n:'Wind mastery',ic:'whirlwind',p1:{d:'Dodging costs 12% less stamina.',st:{dodgec:.12}},p2:{d:'You run 4% faster.',st:{spd:.04}},p3:{d:'Shots and fireballs hurt you 35% less.',st:{shots:.35}},x:{d:'You can jump once more in the air.',st:{jump3:1}},m:{d:'A perfect dodge gives all your stamina back, and time slows down longer.',st:{flow:1}}});
makeTree('nature',{n:'Nature mastery',ic:'oak-leaf',p1:{d:'5% more health.',st:{hp:.05}},p2:{d:'Every power that hits heals you 1%.',st:{leech:.01}},p3:{d:'Find 30% more crystals and herbs.',st:{find:.3}},x:{d:'Blocking hurts the attacker.',st:{thorns:1}},m:{d:'Once in every fight, get back up with 40% health.',st:{revive:1}}});
TREES.body=[
  {id:'vit',max:5,c:[5,5,10,10,15],d:'6% more health.',st:{hp:.06}},{id:'might',max:5,c:[5,5,10,10,15],d:'4% more damage.',st:{dmg:.04}},{id:'end',max:5,c:[5,5,10,10,15],d:'8 more stamina to punch, dodge and block.',st:{stm:8}},
  {id:'axe',max:4,c:[5,8,12,16],d:'Your weapons hit 20% harder, in your hand and thrown.',st:{axe:.2}},{id:'rage',max:3,c:[6,10,15],d:'Your rage fills 15% faster and lasts 2 seconds longer.',st:{rage:1}},{id:'flask',max:3,c:[10,15,20],d:'One more sip from your healing flask.',st:{flaskn:1}},
  {id:'brk',max:3,c:[5,10,15],d:'Breaks an enemy\'s guard 12% faster.',st:{pos:.12}},{id:'fin',max:3,c:[10,15,20],d:'Finishing blows hit 20% harder.',st:{fin:.2}},
  {id:'par',max:3,c:[5,10,15],d:'More time to parry, and blocking costs less stamina.',st:{parry:.05,block:.12}},{id:'ctr',max:3,c:[10,15,20],d:'Hits after a parry or perfect dodge do 25% more.',st:{ctr:.25}},
  {id:'bond',max:3,c:[10,10,15],d:'Your creature does 12% more damage and learns 15% faster.',st:{petd:.12,petx:.15}},{id:'m',max:1,c:[40],d:'Mixing two elements is 50% stronger.',st:{react:.5}}];
plantCards('body',[['hp','Health','heart-plus',['vit']],['dmg','Strong fists','mailed-fist',['might','m']],['st','Stamina','muscle-up',['end']],['axe','Weapon master','crossed-swords',['axe']],['rage','Rage','enrage',['rage']],['fl','Healing flask','health-potion',['flask']],['brk','Guard breaker','cracked-shield',['brk','fin']],['def','Defense','shield-reflect',['par','ctr']],['pet','Beast friend','paw-heart',['bond']]]);
const NODE={},plantTree=t=>{for(const n of TREES[t]){n.tree=t;n.key=t+'.'+n.id;NODE[n.key]=n}};Object.keys(TREES).forEach(plantTree);

// ----- things to collect -----
const ITEMS={
  crystal:{n:'Crystal',ic:'crystal-shine',c:'#8fe3ff',d:'Pays for every power up. Creatures, crystal clusters and treasure chests hold them.'},
  herb:{n:'Healing herb',ic:'herbs-bundle',c:'#8fe07a',d:'Heals 35% of your health. Grows in the wild.',use:'Eat'},
  stone:{n:'Stone',pl:'Stone',ic:'rune-stone',c:'#d2c6ae',d:'Builds your kingdom. Monsters, bosses, crates and treasures have it.'},
  treat:{n:'Beast treat',ic:'meat',c:'#ffb48a',d:'Gives the creature at your side a lot of experience.',use:'Feed'}
};
// crystals shine in the colour of the element they came from; a golden one is worth five
const itemC=k=>k==='star'?'#ffd66a':ELEMENTS[k]?ELEMENTS[k].css:ITEMS[k].c;
// Relics: wear two of them (three after your first rebirth).
const RELICS={
  fang:{n:'Basilisk fang',ic:'fangs',d:'Break guards 15% faster',st:{pos:.15}},
  feather:{n:'Griffin feather',ic:'feather',d:'Dodging costs 20% less stamina',st:{dodgec:.2}},
  pearl:{n:'Moon pearl',ic:'dragon-orb',d:'20 more stamina',st:{stm:20}},
  shell:{n:'Tortoise charm',ic:'round-shield',d:'Blocking costs half the stamina',st:{block:.5}},
  eye:{n:'Sphinx eye',ic:'eye-of-horus',d:'7% more critical hits',st:{crit:.07}},
  horn:{n:'War horn',ic:'horn-internal',d:'Your creature hits 25% harder',st:{petd:.25}},
  glass:{n:'Hourglass',ic:'hourglass',d:'Powers recharge 15% faster',st:{cdr:.15}},
  blood:{n:'Life drop',ic:'bleeding-heart',d:'Kicks heal you 1.5%',st:{kickh:.015}},
  crown:{n:'Demon crown',ic:'crown',d:'18% more damage, 10% less health',st:{dmg:.18,hp:-.1}},
  charm:{n:'Fox charm',ic:'primitive-necklace',d:'Find 30% more crystals',st:{find:.3}},
  boots:{n:'Wing sandals',ic:'wingfoot',d:'Run 8% faster',st:{spd:.08}},
  mask:{n:'Spirit mask',ic:'tribal-mask',d:'Start every boss fight with double damage for 10 seconds',st:{mask:1}},
  rune:{n:'Rune stone',ic:'rune-stone',d:'Reactions are 40% stronger',st:{react:.4}},
  claw:{n:'Roc claw',ic:'bird-claw',d:'25% more damage after a parry or perfect dodge',st:{ctr:.25}}
};

// ----- pets -----
const PKIND={q:['Pounce','leaps onto the target'],s:['Coil crush','wraps around the target'],g:['Ground pound','shakes the ground'],b:['Dive bomb','dives from the sky'],c:['Web trap','ties up the target']};
const PELEM={water:'Tidal breath',fire:'Fire breath',lightning:'Thunder breath',wind:'Storm breath',nature:'Thorn breath'},PULT={water:'Great flood',fire:'Inferno',lightning:'Thunderstorm',wind:'Hurricane',nature:'Wild forest'};
// creatures that live in no world: number 100 and up
const EXTRA={};
const petBoss=n=>EXTRA[n]||WORLDS[n/25|0].bosses[n%25];
// at: the level it learns the attack
const petMoves=n=>{const d=petBoss(n),k=PKIND[d.type]||PKIND.q;return[
  {k:'bite',at:1,n:'Bite and spit',ic:'saber-tooth',d:'A quick attack.'},
  {k:'leap',at:3,n:k[0],ic:'crossed-claws',cd:9,d:`Your creature ${k[1]}.`},
  {k:'breath',at:6,n:PELEM[d.el],ic:'dragon-breath',cd:13,d:`A stream of ${d.el} that marks the enemy, ready for a reaction.`},
  {k:'roar',at:10,n:'War cry',ic:'dragon-head',cd:22,d:'You do 25% more damage for 8 seconds, and enemies stagger.'},
  {k:'guard',at:14,n:'Guardian',ic:'paw-heart',cd:30,d:'Heals you 30% and shields you from the next hit.'},
  {k:'ult',at:18,n:PULT[d.el],ic:'star-prominences',cd:34,d:`The full power of ${d.el}, on everything around the target.`}]};
const PETMAX=30,petCost=l=>Math.round(30+14*Math.pow(l,1.35)),petFix=p=>{p.lv=p.lv||1;p.xp=p.xp||0;p.pt=p.pt||0;p.st=p.st||{pow:0,hrt:0,spd:0};p.mv=p.mv||'';/* every level makes it better at whatever it is weakest at */while(p.pt>0){p.pt--;p.st[Object.keys(PSTAT).reduce((a,b)=>p.st[b]<p.st[a]?b:a)]++}return p};
const PSTAT={pow:['Power','6% more damage','biceps'],hrt:['Heart','2% more health for you','heart-plus'],spd:['Speed','5% faster attacks','sprint']};
const petXp=(p,x)=>{petFix(p);let up=0;p.xp+=x;while(p.lv<PETMAX&&p.xp>=petCost(p.lv)){p.xp-=petCost(p.lv);p.lv++;p.pt++;up++}if(p.lv>=PETMAX)p.xp=0;petFix(p);return up};

// ----- your build -----
const rank=k=>S.sk[k]||0;let STC=null;const statDirty=()=>STC=null;
// adds up a bonus from every skill you learned and every relic you wear
const ST=k=>{if(!STC){STC={};const add=(st,n)=>{for(const q in st)STC[q]=(STC[q]||0)+st[q]*n};for(const q in S.sk)if(NODE[q]&&NODE[q].st)add(NODE[q].st,S.sk[q]);for(const r of S.worn)if(RELICS[r])add(RELICS[r].st,1);const a=armNow();for(const s of a.st)STC[s[0]]=(STC[s[0]]||0)+armBonus(a,s)}return STC[k]||0};
const wornMax=()=>S.reb>0?3:2;
const nodeCost=n=>rank(n.key)>=n.max?null:n.c[rank(n.key)];
const learn=n=>{const q=nodeCost(n);if(q===null||S.items.crystal<q)return false;S.items.crystal-=q;S.sk[n.key]=rank(n.key)+1;statDirty();if(n.pw&&!S.slots.includes(n.pw)){const i=S.slots.indexOf(null);if(i>=0)S.slots[i]=n.pw}return true};
// the cards of the Power up page
const cardLv=c=>c.ks.reduce((a,k)=>a+rank(k),0),cardMax=c=>c.ks.reduce((a,k)=>a+NODE[k].max,0),cardNext=c=>{const k=c.ks.find(k=>rank(k)<NODE[k].max);return k?NODE[k]:null},cardOpen=c=>c.tree==='body'||c.id===c.tree+'.q'||rank(c.tree+'.a')>0,cardCan=c=>{const n=cardNext(c);return !!n&&cardOpen(c)&&S.items.crystal>=nodeCost(n)};
const cardText=c=>{const n=cardNext(c);if(!cardOpen(c))return `First learn ${POWERS[c.tree+'.q'].n}.`;if(!n)return c.pw?POWERS[c.pw].d:'You have learned everything here.';return n.d3&&rank(n.key)===2?n.d3:n.d};
const powMul=p=>1+.2*rank(p+'+'),powCd=p=>POWERS[p].cd*(1-.06*rank(p+'+'))*(1-Math.min(.4,ST('cdr'))),powEn=p=>Math.round(POWERS[p].en*(1-ST('encost'))*(1-.06*GK('tide')));
// how many cards you could upgrade right now, for the number on the Power up button
const skillReady=()=>{let k=0;for(const t in CARDS)if(t==='body'||rank(t+'.a'))for(const c of CARDS[t])if(cardCan(c))k++;return k};
// spends all crystals sensibly: new powers for empty buttons first, then the cheapest steps, mostly of the element you use
function autoSpend(){const out=[];for(let g=0;g<200;g++){const l=Object.values(CARDS).flat().filter(cardCan);if(!l.length)break;const free=S.slots.includes(null),v=c=>{const n=cardNext(c);return nodeCost(n)+cardLv(c)*2+(n.pw?free?-30:8:0)+(c.tree===S.el?-5:c.tree==='body'?-2:0)+(c.tree!=='body'&&!rank(c.tree+'.a')?12:0)};l.sort((a,b)=>v(a)-v(b));learn(cardNext(l[0]));out.push(l[0].n)}return [...new Set(out)]}
// Saves from before the skill trees: every element and both old powers stay yours, and paid element levels come back as crystals.
function upgradeSave(s){if(s.v<2)skillSave(s);
  // version 3: every kind of crystal and star shard became one crystal purse, and XP turns into levels by itself
  if(s.v<3){s.v=3;let n=s.items.crystal||0;for(const k of[...ELS,'dark'])n+=s.items[k]||0;n+=5*(s.items.star||0);s.items={crystal:n,herb:s.items.herb||0,treat:s.items.treat||0}}
  // version 4: weapons. The storm axe you already had comes along, as good as the bosses you beat
  if(s.v<4){s.v=4;const n=Math.max(0,...s.prog.map((p,w)=>p?w*25+p-1:0));s.arms=[firstArm(s.begun?s.el:null,n,n>2?1:0)];s.arm=0;s.out=false}
  while(s.xp>=RULES.levelCost(s.lvl)){s.xp-=RULES.levelCost(s.lvl);s.lvl++}return s}
function skillSave(s){s.v=2;s.sk={};s.items=s.items||{};for(const k of[...ELS,'star','herb','treat'])s.items[k]=s.items[k]||0;s.worn=s.worn||[];s.relics=s.relics||[];
  if(s.begun){for(const e of ELS){s.sk[e+'.a']=1;s.sk[e+'.q+']=1;s.sk[e+'.e']=1;s.items[e]+=4+3*Math.max(0,(s.els&&s.els[e]||1)-1)}s.items.star+=2+s.reb*3+s.prog.reduce((a,b)=>a+b,0);s.items.treat+=3;s.items.herb+=3;const o=ELS[(ELS.indexOf(s.el)+1)%5];s.slots=[s.el+'.q',s.el+'.e',o+'.q',o+'.e']}
  s.pets.forEach(p=>{petFix(p);if(!p.up){p.up=1;p.lv=Math.max(p.lv,1+Math.min(9,(p.n%25)/4|0));p.pt+=p.lv-1}});s.els={water:1,fire:1,lightning:1,wind:1,nature:1}}
// a new player starts with one element
const firstElement=e=>{S.sk={[e+'.a']:1};S.slots=[e+'.q',null,null,null];S.el=e;if(S.arms.length===1&&!S.arms[0].lv)S.arms[0].el=e;statDirty()};

// ----- fair fights -----
// How strong a player usually is at boss n (0 to 99): the level that wins alone bring, all the training that level allows, and
// gloves, weapon, creature and upgrades on top. Whoever trains, hunts champions and forges gets ahead of this and has it easier.
// Whoever rushes on falls behind and has it harder, up to a point, so that nobody is ever locked out.
const FAIR={lvl:n=>(Math.sqrt(400+24*(108*n+30*n*n))-20)/12+1,pow:n=>(8+10*FAIR.lvl(n))*(1+.06*n+.0002*n*n),hp:n=>{const l=FAIR.lvl(n);return (100+15*l)*(1+.02*l)*(1.06+.003*n)},
  // over: how much of your lead the enemy keeps up with, under: how much of your gap it forgives (1 is all of it)
  mix:(want,have,over,under,low)=>{const r=Math.max(low,have/want);return have*Math.pow(r,(r>1?over:under)-1)},
  boss:n=>(150+(n%25)*4+(n/25|0)*30+(n%25===24?80:0))*(1+Math.min(1.1,.15*n)+(n/25|0)*.12),guard:n=>34+(n/25|0)*8,mob:n=>8.5+(n%25)*.12+(n/25|0)*1.5,
  // a rebirth starts at level 1 again, so then the enemies forgive much more
  soft:()=>S.reb?Math.max(DF().under,.74):DF().under,
  // small enemies far from home can be far stronger than you: up to three times as tough
  health:(units,n,pow,boss)=>units*FAIR.mix(FAIR.pow(n),pow,.45,FAIR.soft(),boss?.3:.12),damage:(part,n,hp,boss)=>part*FAIR.mix(FAIR.hp(n),hp,.45,FAIR.soft(),boss?.35:.14),
  // learned powers hit far harder than fists, so bosses grow with what you have learned (0 to 1). The first bosses go easy on you: health grows to normal by boss 8, their bite by boss 18.
  learned:()=>{let t=0;for(const k in S.sk)t+=S.sk[k];return Math.min(1,t/110)},first:(n,a,by=8)=>Math.min(1,a+(1-a)*n/by),
  // by worlds 3 and 4 you have good gear and many powers, so their bosses have to be tougher to stay exciting
  tough:(n,boss)=>FAIR.first(n,.7)*(1+(boss?1.05:.4)*FAIR.learned())*(boss?[1.4,1.4,1.55,1.6][n/25|0]:1.1),bite:(n,boss)=>FAIR.first(n,.5,18)*(1+(boss?.25:.12)*FAIR.learned()+(n/25|0)*(boss?.04:.04))};
