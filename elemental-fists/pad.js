// Playing with a controller from the couch: the right button pictures for each controller, menus you steer
// with the stick or the arrows, and a screen that grows with the television.
const PADS={ps:['cross','circle','square','triangle','L1','R1','L2','R2','Create','Options','L3','R3','up','down','left','right'],xb:['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS','RS','up','down','left','right']};
// which family of buttons this controller has: PlayStation shapes or Xbox letters
const padKind=(p,set)=>set&&set!=='auto'?set:p&&/054c|sony|dualsense|dualshock|playstation|ps[345]|wireless controller/i.test(p.id||'')?'ps':'xb';
const PADW={cross:'\u2715',circle:'\u25CB',square:'\u25A1',triangle:'\u25B3',up:'the up arrow',down:'the down arrow',left:'the left arrow',right:'the right arrow',L3:'the left stick in',R3:'the right stick in',LS:'the left stick in',RS:'the right stick in'};
const GLY={cross:['#8db4ff','<path d="M7 7l10 10M17 7L7 17"/>'],circle:['#ff7f86','<circle cx="12" cy="12" r="5.6"/>'],square:['#f0a0dc','<path d="M7 7h10v10H7z"/>'],triangle:['#63e0ba','<path d="M12 6l6 10.4H6z"/>'],A:['#8fe07a'],B:['#ff7f76'],X:['#7ab8ff'],Y:['#ffd35e']};
const PADD={up:'M12 5l5 6H7z',down:'M12 19l-5-6h10z',left:'M5 12l6-5v10z',right:'M19 12l-6 5V7z'};
function padGlyph(n){const g=GLY[n];if(g)return `<span class="gy r" style="--g:${g[0]}">${g[1]?`<svg viewBox="0 0 24 24" aria-hidden="true">${g[1]}</svg>`:`<b>${n}</b>`}</span>`;
  if(PADD[n])return `<span class="gy r d"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="p" d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"/><path class="q" d="${PADD[n]}"/></svg></span>`;
  return `<span class="gy"><b>${n}</b></span>`}
// jump from button to button in the direction you push
const NAVS='button:not(:disabled),summary,input,textarea';
function padNav(root,dx,dy){const l=[...root.querySelectorAll(NAVS)].filter(e=>{if(e.closest('[hidden]')||e.tagName!=='SUMMARY'&&e.closest('details:not([open])'))return false;const r=e.getBoundingClientRect();return r.width>4&&r.height>4}),c=document.activeElement;if(!l.length)return null;if(!root.contains(c)||c===document.body||!l.includes(c)){l[0].focus();return l[0]}
  const a=c.getBoundingClientRect(),sc=c.closest('.scr');let best=null,bs=1e9;for(const e of l){if(e===c||c.contains(e))continue;const b=e.getBoundingClientRect(),ex=dx?(dx>0?b.left-a.right:a.left-b.right):(dy>0?b.top-a.bottom:a.top-b.bottom),
    mid=dx?((b.left+b.right)-(a.left+a.right))/2*dx:((b.top+b.bottom)-(a.top+a.bottom))/2*dy;if(mid<6)continue;const side=dx?Math.max(0,b.top-a.bottom+4,a.top-b.bottom+4)+Math.abs((b.top+b.bottom)-(a.top+a.bottom))*.12:Math.max(0,b.left-a.right+4,a.left-b.right+4)+Math.abs((b.left+b.right)-(a.left+a.right))*.12;
    const s=Math.max(0,ex)+side*2.4+(dy&&sc&&!sc.contains(e)?1e5:0);if(s<bs){bs=s;best=e}}
  if(best){best.focus({preventScroll:true});best.scrollIntoView({block:'nearest',inline:'nearest'})}return best}
const padScroll=(root,v)=>{const s=document.activeElement?.closest?.('.scr')||root.querySelector('.scr.main,.scr')||root;s.scrollTop+=v};
// a television is far away: everything on the screen grows with it
const tvScale=(big)=>COARSE?1:Math.min(3.2,Math.max(1,innerHeight/820)*(big?1.22:1));

// the whole controller on one picture: every button with a line to what it does
function padPicture(kind){const N=n=>PADS[kind][PADS.ps.indexOf(n)],ps=kind==='ps',
  L=[['L2',58,'Guard',288,84],['L1',98,'Power 1',290,111],['Create',138,'Power up',ps?327:349,ps?135:158],['up',178,'Drink',296,163],['right',212,'Weapon out or away',321,186],['left',246,'Your creature attacks',283,186],['down',280,'Ride',301,202],['L3',324,'Stick: walk. Press: rage',330,254]],
  Q=[['R2',52,'Power 3',472,84],['R1',84,'Power 2',470,111],['Options',116,'Menu',ps?419:411,ps?134:158],['triangle',152,'Strong attack. Hold: throw',467.5,157],['circle',192,'Dodge',488,181],['cross',232,'Jump, talk, use',467,204],['square',274,'Attack',440,190,'L450 220'],['R3',324,'Stick: look. Press: power 4',430,254]],
  face=(n,x,y)=>{const g=GLY[n];return `<circle cx="${x}" cy="${y}" r="10.5" fill="#10151b" stroke="#ffffff40"/>`+(g[1]?`<g transform="translate(${x-7.2},${y-7.2}) scale(.6)" fill="none" stroke="${g[0]}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${g[1]}</g>`:`<text x="${x}" y="${y+4.6}" text-anchor="middle" font-size="13" font-weight="700" fill="${g[0]}">${n}</text>`)},
  row=(l,side)=>l.map(([b,y,t,x1,y1,via=''])=>{const x=side?556:204,e=side?540:220;const D=`M${e} ${y}L${side?526:234} ${y}${via}L${x1} ${y1}`;return `<path class="lb" d="${D}"/><path class="ln" d="${D}"/><circle cx="${x1}" cy="${y1}" r="3" fill="#ffd98a" stroke="#10151b" stroke-width="1.4"/><text x="${x}" y="${y+6}" text-anchor="${side?'start':'end'}">${t}</text>`}).join('');
  return `<svg class="pp" viewBox="0 0 760 370" role="img" aria-label="What each button on the controller does"><defs><linearGradient id="ppg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ps?'#f3f5f8':'#4a525c'}"/><stop offset="1" stop-color="${ps?'#b9c1cc':'#22272e'}"/></linearGradient></defs>
  <g><rect x="284" y="74" width="62" height="24" rx="10" fill="#2a3038"/><rect x="414" y="74" width="62" height="24" rx="10" fill="#2a3038"/><rect x="286" y="102" width="60" height="18" rx="8" fill="#3b434e"/><rect x="414" y="102" width="60" height="18" rx="8" fill="#3b434e"/>
  <path fill="url(#ppg)" stroke="#0008" d="M292 116C318 108 442 108 468 116C500 124 516 176 526 236C534 288 522 322 498 322C474 322 462 276 436 262C420 256 340 256 324 262C298 276 286 322 262 322C238 322 226 288 234 236C244 176 260 124 292 116Z"/>
  ${ps?'<path fill="#e4e8ee" stroke="#0003" d="M336 120H424L414 176Q412 184 404 184H356Q348 184 346 176Z"/><rect x="324" y="128" width="6" height="15" rx="3" fill="#59616c"/><rect x="430" y="128" width="6" height="15" rx="3" fill="#59616c" transform="translate(-14 0)"/>':'<circle cx="349" cy="158" r="6" fill="#10151b"/><circle cx="411" cy="158" r="6" fill="#10151b"/><circle cx="380" cy="138" r="12" fill="#dfe5ec"/>'}
  <path fill="#10151b" stroke="#ffffff30" d="M296 156h14v16h16v14h-16v16h-14v-16h-16v-14h16z"/>
  <circle cx="340" cy="232" r="24" fill="#1a1f26" stroke="#0006"/><circle cx="340" cy="232" r="16" fill="#39414c"/><circle cx="420" cy="232" r="24" fill="#1a1f26" stroke="#0006"/><circle cx="420" cy="232" r="16" fill="#39414c"/>
  ${[['triangle',457,159],['circle',477,179],['cross',457,199],['square',437,179]].map(([n,x,y])=>face(N(n),x,y)).join('')}</g>${row(L,0)}${row(Q,1)}${ps?'<path class="lb" d="M380 62L380 146"/><path class="ln" d="M380 62L380 146"/><circle cx="380" cy="146" r="3" fill="#ffd98a" stroke="#10151b" stroke-width="1.4"/><text x="380" y="52" text-anchor="middle">Press the touch pad: map</text>':''}</svg>`}
