// Gifts: every new level you keep one of three cards. Each one changes how you fight, and cards of the same kind make each other stronger.
const KINDS={fire:['Fire','#ff8a4a'],water:['Water','#6ac8ff'],storm:['Lightning','#a9a4ff'],wind:['Wind','#c8f0ea'],nature:['Nature','#8fe07a'],combo:['Combo','#ffd070'],dodge:['Dodge','#9fe8ff'],guard:['Guard','#e8c890'],power:['Powers','#e0a0ff'],strong:['Strong blows','#ffb08a'],pet:['Creature','#ffc6a0'],luck:['Luck','#ffe08a']};
const GIFTS={
  steps:['Burning steps','flame-spin','Your dodge leaves a trail of fire.',['fire','dodge']],
  wild:['Fire jumps on','burning-meteor','A burning enemy bursts into flames when you beat it.',['fire','luck']],
  spark:['Jumping spark','lightning-trio','Every 5th hit in a combo sends lightning to enemies nearby.',['storm','combo']],
  finst:['Thunder finish','lightning-storm','A finishing blow calls down lightning.',['storm','strong']],
  frost:['Cold shield','ice-spear','Block or parry an enemy and it freezes for a moment.',['water','guard']],
  tide:['Quiet water','big-wave','Your powers need less energy.',['water','power']],
  tail:['Tailwind','wingfoot','After a perfect dodge you run much faster.',['wind','dodge']],
  gale:['Storm fists','wind-slap','Every strong blow sends out a gust that throws small enemies back.',['wind','strong']],
  bloom:['Flower of life','plant-roots','Beaten enemies sometimes leave a healing light.',['nature','luck']],
  breath:['Second breath','paw-heart','Every 10 hits in a combo give you health.',['nature','combo']],
  echo:['Echo','fist','Every 4th blow lands twice.',['combo','strong']],
  focus:['Focus','hourglass','Every hit in a combo makes your powers ready sooner.',['combo','power']],
  eye:['Sharp eye','bullseye','Perfect hits and counters are much stronger.',['dodge','guard']],
  wall:['Living wall','thorny-vine','Parry, and roots hit everything around you.',['nature','guard']],
  pack:['Pack hunters','paw-print','Your creature hits harder.',['pet','strong']],
  call:['One heart','horn-internal','Every hit in a combo makes your creature’s attack ready sooner.',['pet','combo']],
  star:['Star child','star-prominences','Golden stars come more often and last longer.',['luck','power']],
  gold:['Golden nose','crystal-shine','You find more crystals and better treasure chests.',['luck','pet']]};
const GMAX=3;
let GK=()=>0; // how strong a card is right now, for the rules in other files
function makeGifts(X){
  const {P,B,V,fx,col,after}=X,S=()=>X.S(),own=id=>S().gift[id]||0;
  // how strong a card is: its rank, plus a quarter for every other card you own that shares a kind with it
  const kin=id=>{let n=0;for(const q in S().gift)if(q!==id&&GIFTS[q]&&GIFTS[q][3].some(t=>GIFTS[id][3].includes(t)))n++;return Math.min(5,n)},K=id=>{const r=own(id);return r?r*(1+.25*kin(id)):0};
  let wait=0,gap=0;
  const left=()=>Object.keys(GIFTS).filter(k=>own(k)<GMAX);
  // three different cards; one of them likes a card you already have
  function three(){const L=left(),out=[],take=l=>{const c=l.filter(k=>!out.includes(k)&&!out.some(o=>GIFTS[o][3][0]===GIFTS[k][3][0]));const k=(c.length?c:l.filter(q=>!out.includes(q)))[Math.random()*(c.length||l.filter(q=>!out.includes(q)).length)|0];if(k)out.push(k)};const mine=L.filter(k=>own(k)||kin(k));if(mine.length)take(mine);while(out.length<Math.min(3,L.length))take(L);return out.sort(()=>Math.random()-.5)}
  const chip=t=>{const on=Object.keys(S().gift).some(q=>GIFTS[q]&&GIFTS[q][3].includes(t));return `<i class="${on?'on':''}" style="--c:${KINDS[t][1]}">${KINDS[t][0]}</i>`},pips=(r,n=GMAX)=>`<u>${[...Array(n)].map((_,i)=>`<s class="${i<r?'on':''}"></s>`).join('')}</u>`;
  const card=k=>{const g=GIFTS[k],r=own(k),n=kin(k);return `<button data-do="${k}" style="--c:${KINDS[g[3][0]][1]}">${ico(g[1])}<b>${g[0]}</b><small>${g[2]}</small><span>${g[3].map(chip).join('')}</span>${n?`<em>${n*25}% stronger with your other cards</em>`:'<em></em>'}${pips(r+1)}</button>`};
  function offer(){const L=three();if(!L.length){S().gp=0;return}gap=40;X.open(`<h2>Level ${S().lvl}</h2><p>Keep one of these three.</p><div class="cards">${L.map(card).join('')}</div>`,false,'gf');const t0=performance.now();X.on(k=>{if(performance.now()-t0<350)return;take(k)})}
  function take(k){S().gift[k]=own(k)+1;S().gp=Math.max(0,S().gp-1);X.close();X.chime();const c=col(KINDS[GIFTS[k][3][0]][1]),p=P.p;for(let i=0;i<46;i++){const a=i/46*TAU*3;fx.emit(p.x+Math.sin(a)*.8,p.y+i*.045,p.z+Math.cos(a)*.8,Math.sin(a)*.5,rnd(1,3),Math.cos(a)*.5,c,.15,1.1,-.6,1)}X.UI.toast(`${GIFTS[k][0]}${own(k)>1?', rank '+own(k):''}`,ico(GIFTS[k][1]),KINDS[GIFTS[k][3][0]][1],3);X.store()}
  // a new level: the cards wait until nobody is after you
  const level=n=>{S().gp=(S().gp||0)+n};
  function tick(dt){gap-=dt;/* tests that are about something else are not interrupted */if(window.G3FAST&&!window.G3CARDS)return;if(!(S().gp>0)||gap>0||P.down||X.fight()||!P.ground||P.cast||P.atk||P.titan>0||X.foes.some(e=>e.on&&!e.dead&&dst2(e.p.x-P.p.x,e.p.z-P.p.z)<40)){wait=0;return}if((wait+=dt)>2.2){wait=0;offer()}}
  const near=(p,r,n,not)=>X.foes.filter(e=>!e.dead&&e!==not&&!(e.show>FXT.now)&&dst2(e.p.x-p.x,e.p.z-p.z)<r+e.r).slice(0,n),mid=e=>V(e.p.x,e.p.y+Math.min(e.h*.4,2.5),e.p.z);
  // ---- what the cards do ----
  const on={
    dodge(){const k=K('steps');if(k)for(let i=0;i<4;i++)after(.05+i*.08,()=>{const p=V(P.p.x,P.p.y+.15,P.p.z);for(let j=0;j<9;j++)fx.emit(p.x+rnd(-.5,.5),p.y+rnd(.4),p.z+rnd(-.5,.5),0,rnd(1,3.2),0,B.c.fire,rnd(.4,.9),.7,-1,1);B.scar(p,.7,2,3);near(p,1.7,4).forEach(e=>X.hurt(e,.32*k,'fire',0,p,{pet:0,quiet:1}))})},
    perfect(){const k=K('tail');if(k){P.haste=Math.max(P.haste||0,2+.7*k);B.swirl(.6,1.2)}},
    guard(e,parry){if(!e||e.dead)return;const f=K('frost'),w=parry?K('wall'):0;if(f)X.freeze(e,Math.min(2.6,.5+.3*f)*(parry?1.3:1));if(w){for(let i=0;i<6;i++){const a=i/6*TAU;B.root(P.p.x+Math.sin(a)*1.9,P.p.z+Math.cos(a)*1.9,1.4,a,.6,1)}near(P.p,3.4,6).forEach(q=>X.hurt(q,.8*w,'nature',4))}},
    // called for every step of a combo
    combo(n,e){const s=K('spark'),b=K('breath'),f=K('focus'),c=K('call');if(f)for(const k in P.cd)P.cd[k]=Math.max(0,P.cd[k]-.10*f);if(c&&X.tame())X.tame().scd=Math.max(0,X.tame().scd-.16*c);if(b&&n%10===0)X.heal(.022*b);if(s&&n%5===0&&e&&!e.dead){let a=mid(e);near(e.p,11,1+own('spark'),null).forEach((x,i)=>after(i*.05,()=>{const q=mid(x);B.bolt(a,q,0x9a96ff,.25,{r:.09,br:.15,life:.2});a=q;X.hurt(x,.6*s,'lightning')}));X.snd('bolt',.4,1.2)}},
    blow(e,strong){const q=K('echo'),g=strong?K('gale'):0;if(q&&(P.bl=(P.bl||0)+1)%4===0&&e&&!e.dead)after(.13,()=>{if(e.dead)return;X.hurt(e,.45*q,null);fx.burst(mid(e),col(0xffe0a0),12,6,.14,.3,2,1)});if(g){const p=V(P.p.x+Math.sin(P.face)*1.6,P.p.y+.6,P.p.z+Math.cos(P.face)*1.6);B.shock(p,3.2,.3,0xe8fff8,.5);near(p,3,5,e).forEach(x=>X.hurt(x,.5*g,'wind',7))}},
    finish(e){const k=K('finst');if(k)for(let i=0;i<3;i++)after(.75+i*.12,()=>{const p=V(e.p.x+rnd(-2,2),HW(e.p.x,e.p.z)+.2,e.p.z+rnd(-2,2));B.bolt(p.clone().add(V(rnd(-3,3),20,rnd(-3,3))),p,0x8f9cff,.45,{life:.24});near(p,4,6).forEach(x=>X.hurt(x,.6*k,'lightning',5));X.snd('bolt2',.5,1.2)})},
    die(e){const w=K('wild'),b=K('bloom');if(w&&e.burn>0){const p=V(e.p.x,e.p.y+.5,e.p.z);after(.1,()=>{B.boomFire(p,.8);near(p,3.8,6,e).forEach(x=>X.hurt(x,.9*w,'fire',6))})}if(b&&Math.random()<Math.min(.6,.10*b))X.healLight(e.p)}};
  // a page for the hero's menu: what you have so far
  const page=()=>{const L=Object.keys(S().gift).filter(k=>GIFTS[k]);return L.length?`<h3>Your cards</h3><div class="gl">${L.map(k=>`<div style="--c:${KINDS[GIFTS[k][3][0]][1]}">${ico(GIFTS[k][1])}<p><b>${GIFTS[k][0]}</b><small>${GIFTS[k][2]}</small></p>${pips(own(k))}</div>`).join('')}</div>`:''};
  GK=K;return{K,on,tick,level,offer,three,take,page,own}}
