// Sounds. sfx.mp3 holds every effect one after another (sfx.json says where each one is).
// Music: each world has one theme, written twice. walkN is calm. battleNa and battleNb play in step: b (choir, high strings, snares) comes in as the boss gets angry.
const SND=(()=>{
  const WALK=[74.482744,80,50.90907,67.826077],WAR=[69.565215,71.351338,72,74.285714],n=(k,c)=>Array.from({length:c},(_,i)=>k+i);
  const GROUP={swing:n('swing',3),kswing:n('kswing',2),punch:n('punch',4),kick:n('kick',2),step:n('step',2),growl:n('growl',2),water:['water0'],fire:n('fire',2),bolt:n('bolt',2),wind:n('wind',2),root:n('root',2)},GAP={root:.09,step:.1,wind:.07,slam:.09,bolt3:.12};
  const phone=(!window.DESK&&matchMedia('(pointer:coarse)').matches);
  let ac,fx,map,shift=0,fxBus,musBus,muted=false,noMusic=false,duck=1,low=false,mast,outs=[],to='',choice='',loud=1,seenT=0,lastC=-1,stuck=0,live=0,want='',song=null,seq=0,rest=0,restT=0;const last={},prev={},held={},cues={};
  const get=(u,k)=>grab(u,k),decode=(b,c=ac)=>new Promise((y,no)=>c.decodeAudioData(b,y,no));
  // Unpacked music is big, so phones unpack it at a lower rate, and phones with little memory in mono too.
  async function unpack(b){
    const r=LOWMEM?22050:phone?24000:ac.sampleRate;let c=ac;if(r<ac.sampleRate)try{c=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,1,r)}catch(e){}
    const x=await decode(b,c);if(!LOWMEM||x.numberOfChannels<2)return x;
    const m=ac.createBuffer(1,x.length,x.sampleRate),o=m.getChannelData(0),p=x.getChannelData(0),q=x.getChannelData(1);for(let i=0;i<o.length;i++)o[i]=(p[i]+q[i])*.5;return m}
  const ramp=(g,v,s)=>{const t=ac.currentTime;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(v,t,s/3)};
  const vol=s=>ramp(musBus,muted||noMusic?0:.72*duck*(low?.4:1)*(now?now.p>1?.4:.6:1),s);
  // Call from a click: browsers only allow sound after one.
  function start(w=0){
    if(ac){ac.resume();return}
    try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
    const c=ac.createDynamicsCompressor();c.threshold.value=-10;c.ratio.value=5;c.attack.value=.004;c.release.value=.2;c.connect(ac.destination);mast=ac.createGain();mast.connect(c);
    fxBus=ac.createGain();fxBus.connect(mast);musBus=ac.createGain();musBus.connect(mast);volume(loud);mute(muted,noMusic);ac.resume();route();navigator.mediaDevices?.addEventListener?.('devicechange',()=>{route();setTimeout(route,1500)});
    document.addEventListener('visibilitychange',()=>document.hidden?ac.suspend():ac.resume());
    // iPad: a call or Siri stops the sound until the next touch, and the silent switch must not mute a game
    addEventListener('pointerup',()=>{if(ac.state!=='running'&&!document.hidden)ac.resume()},true);try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
    Promise.all([get('sfx.json','json'),get('sfx.mp3','arrayBuffer').then(unpack)]).then(([m,b])=>{
      // mp3 decoders add a different short silence in each browser: a click placed at 0.1 s shows how much
      const d=b.getChannelData(0),e=Math.min(d.length,b.sampleRate*.4|0);let p=0,q=0;for(let i=0;i<e;i++){const v=Math.abs(d[i]);if(v>p){p=v;q=i}}
      shift=q/b.sampleRate-.1;map=m;fx=b}).catch(()=>{}).then(()=>hold('walk',w)).catch(()=>{}).then(()=>{if(!LOWMEM)hold('battle',w).catch(()=>{});['get','win','lose'].forEach(cue);voices()});
  }
  // Which speaker? Windows often picks a plugged-in PS5 controller (it has a headphone socket), and then the TV stays silent.
  // So the game never plays into a controller by itself. In Settings a player can choose any other speaker.
  const PADOUT=/dual ?sense|dual ?shock|wireless controller|gamepad|xbox|\b054c\b/i,TVOUT=/hdmi|display ?port|display audio|nvidia|amd high|\btv\b/i;
  async function route(){
    if(!ac||!ac.setSinkId||!navigator.mediaDevices?.enumerateDevices)return;let l;try{l=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audiooutput'&&d.label)}catch(e){return}
    const real=l.filter(d=>d.deviceId!=='default'&&d.deviceId!=='communications'),def=(l.find(d=>d.deviceId==='default')?.label||'').replace(/^Default - /,''),ok=real.filter(d=>!PADOUT.test(d.label));
    outs=real.map(d=>d.label);let d=real.find(d=>d.label===choice);if(!d&&PADOUT.test(def))d=ok.find(d=>TVOUT.test(d.label))||ok[0];
    const id=d?d.deviceId:'';try{if(ac.sinkId!==id)await ac.setSinkId(id);to=d?d.label:def}catch(e){to=def}}
  const speaker=l=>{choice=l||'';return route()},volume=v=>{loud=v;if(mast)mast.gain.value=[.45,1,1.9][v]??1};
  // every two seconds: is the sound really running? If Windows stopped it (a cable, a call, sleep), wake it up again.
  function alive(){const n=performance.now();if(n-seenT<2000||document.hidden)return;seenT=n;if(ac.state!=='running'){ac.resume().catch(()=>{});return}if(ac.currentTime===lastC){if(++stuck===2&&ac.setSinkId)ac.setSinkId({type:'none'}).then(route,()=>{})}else stuck=0;lastC=ac.currentTime}
  function play(name,v=1,r=1){
    if(!fx||muted||ac.state!=='running'||live>=40)return;const t=ac.currentTime;if(t-(last[name]??-9)<(GAP[name]||.04))return;last[name]=t;
    let k=name;const g=GROUP[name];if(g){let i=Math.random()*g.length|0;if(g.length>1&&i===prev[name])i=(i+1)%g.length;prev[name]=i;k=g[i]}
    const m=map[k];if(!m)return;const s=ac.createBufferSource(),q=ac.createGain();s.buffer=fx;s.playbackRate.value=r*(.95+Math.random()*.1);q.gain.value=v;s.connect(q).connect(fxBus);s.start(t,Math.max(0,m[0]+shift),m[1]+.03);/* never more than 40 sounds at once */live++;s.onended=()=>{live--;q.disconnect()};
  }
  function tone(f,d=.35,v=.1){if(!ac||muted)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(fxBus);o.start();o.stop(t+d)}
  // a long wolf's howl that climbs, hangs in the air and falls, with an echo from the hills
  function howl(r=1,v=.3){if(!ac||muted||ac.state!=='running')return;const t=ac.currentTime,out=ac.createGain(),lp=ac.createBiquadFilter(),ec=ac.createDelay(1),fb=ac.createGain();lp.type='lowpass';lp.frequency.setValueAtTime(700,t);lp.frequency.linearRampToValueAtTime(1700,t+.7);lp.frequency.linearRampToValueAtTime(600,t+2.3);out.gain.value=v;ec.delayTime.value=.31;fb.gain.value=.34;lp.connect(out).connect(fxBus);lp.connect(ec);ec.connect(fb).connect(ec);fb.connect(out);
    for(const [m,a,d] of[[1,1,0],[2,.3,0],[3,.12,0],[1.012,.5,.05],[1.26,.4,.34]]){const o=ac.createOscillator(),g=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain(),s=t+d,f=205*r*m;o.type='sine';o.frequency.setValueAtTime(f,s);o.frequency.exponentialRampToValueAtTime(f*1.95,s+.5);o.frequency.setValueAtTime(f*1.95,s+1.35);o.frequency.exponentialRampToValueAtTime(f*1.18,s+2.15);l.frequency.value=5.2;lg.gain.setValueAtTime(0,s);lg.gain.linearRampToValueAtTime(f*.035,s+1);l.connect(lg).connect(o.frequency);g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(a,s+.28);g.gain.setValueAtTime(a,s+1.3);g.gain.exponentialRampToValueAtTime(.0001,s+2.2);o.connect(g).connect(lp);o.start(s);l.start(s);o.stop(s+2.3);l.stop(s+2.3)}
    setTimeout(()=>{out.disconnect();fb.disconnect()},4500)}
  function mute(all,music){muted=!!all;noMusic=!!music;if(ac){fxBus.gain.value=muted?0:.9;if(muted)hush();vol(.2)}}
  // ---- voices: voice.mp3 holds every line (voice.json: where it is, how long, the words). One person talks at a time and the storyteller goes first. ----
  let vb=null,vm=null,vs=0,now=null,noVoice=false,subT=0;const heard={},vgap={};
  function voices(){if(vm||LOWMEM)return;vm={};Promise.all([get('voice.json','json'),get('voice.mp3','arrayBuffer').then(b=>decode(b,new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,24000)))]).then(([m,b])=>{const d=b.getChannelData(0);let p=0,q=0;for(let i=0;i<9600;i++){const v=Math.abs(d[i]);if(v>p){p=v;q=i}}vs=q/24000-.1;vm=m;vb=b}).catch(()=>{})}
  const hush=(s=.12)=>{if(!now)return;const o=now;now=null;clearTimeout(subT);sub('');ramp(o.q,0,s);try{o.s.stop(ac.currentTime+s*2)}catch(e){}vol(.6)},sub=t=>{const u=document.getElementById('sub');if(u){u.textContent=t;u.style.opacity=t?1:0}};
  // id 'b0_3' is one line, 'win*' any line that starts so (another one than last time). p: 0 villagers, 1 storyteller, 2 important. Says how long it takes, or 0.
  function speak(id,p=1,wait=0,v=1){if(!vb||muted||noVoice||!ac||ac.state!=='running')return 0;const t=ac.currentTime;
    if(id.endsWith('*')){const k=id.slice(0,-1),l=Object.keys(vm).filter(i=>i.startsWith(k)&&/^\d+$/.test(i.slice(k.length)));if(p<2&&t<(vgap[k]||0))return 0;if(l.length>1&&heard[k])l.splice(l.indexOf(heard[k]),1);id=l[Math.random()*l.length|0];if(!id)return 0;heard[k]=id;vgap[k]=t+12}
    const m=vm[id];if(!m||now&&now.p>=p&&p<2)return 0;hush();const s=ac.createBufferSource(),q=ac.createGain(),me={p,s,q,id};s.buffer=vb;q.gain.value=v*1.25;s.connect(q).connect(mast);s.start(t+wait,Math.max(0,m[0]+vs),m[1]);now=me;
    s.onended=()=>{if(now===me){now=null;sub('');vol(1.2)}};subT=setTimeout(()=>{if(now===me){sub(m[2]);vol(.3)}},wait*1000);return wait+m[1]}
  const voice=on=>{noVoice=!on;if(!on)hush()};
  // One world's music is kept at a time (with little memory: one piece).
  function hold(k,w){
    if(!ac)return Promise.reject();for(const o in held)if(held[o].w!==w||LOWMEM&&o!==k)delete held[o];
    const h=held[k]||(held[k]={w,p:Promise.all((k==='walk'?[`walk${w}`]:[`battle${w}a`,`battle${w}b`]).map(f=>get(f+'.mp3','arrayBuffer').then(unpack)))});h.p.catch(()=>{if(held[k]===h)delete held[k]});return h.p}
  const cue=k=>cues[k]||(cues[k]=get(k+'.mp3','arrayBuffer').then(unpack).catch(()=>{delete cues[k]}));
  // A short tune of its own (win, lose, get). The music steps back while it plays.
  function sting(k){if(noMusic&&k!=='lose')play('win',.7);if(!ac||muted||noMusic)return;if(k!=='get')rest=ac.currentTime+(k==='win'?6.5:5);cue(k).then(b=>{if(!b||muted||noMusic)return;const s=ac.createBufferSource(),q=ac.createGain();s.buffer=b;q.gain.value=k==='get'?.6:.8;s.connect(q).connect(fxBus);s.start();duck=k==='get'?.35:.15;vol(.25);s.onended=()=>{duck=1;if(musBus)vol(1.5)}})}
  function drop(s){if(song){const o=song;song=null;ramp(o.g,0,s);setTimeout(()=>o.s.forEach(x=>{try{x.stop()}catch(e){}x.disconnect()}),s*1700)}clearTimeout(restT)}
  function begin(k,w){
    const id=++seq,war=k==='battle',len=(war?WAR:WALK)[w];
    hold(k,w).then(B=>{if(seq!==id)return;drop(war?.7:1.6);const t=Math.max(ac.currentTime+.05,war?0:rest),g=ac.createGain();g.gain.setValueAtTime(war?1:0,t);if(!war)g.gain.linearRampToValueAtTime(1.1,t+3);g.connect(musBus);
      const L=B.map((b,i)=>{const s=ac.createBufferSource(),q=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=.5;s.loopEnd=.5+len;q.gain.value=i?0:1;s.connect(q).connect(g);s.start(t,.5);return{s,q}});song={k,g,s:L.map(x=>x.s),b:L[1]&&L[1].q,h:0};
      // the calm piece plays twice, then the world is quiet for a while
      if(!war){const e=t+2*len;g.gain.setValueAtTime(1.1,e-6);g.gain.linearRampToValueAtTime(0,e);L[0].s.stop(e+.1);L[0].s.onended=()=>{if(seq===id)restT=setTimeout(()=>{if(seq===id)begin(k,w)},22000)}}}).catch(()=>{if(seq===id)restT=setTimeout(()=>{if(seq===id)want=''},5000)})}
  // Called every frame: which world, in a boss fight or not, and how much of the second layer (heat 0 to 1).
  function music(w,war,heat=0,quiet=false){
    if(!ac)return;alive();if(quiet!==low){low=quiet;vol(.4)}
    const k=(war?'battle':'walk')+w;if(k!==want){want=k;if(!war&&song&&song.k==='battle')drop(1.4);begin(war?'battle':'walk',w)}
    if(song&&song.b&&Math.abs(song.h-heat)>.01){song.h=heat;ramp(song.b,heat,1.2)}
  }
  return{speak,voice,hush,get now(){return now},get lines(){return vb&&vm},start,play,tone,howl,mute,music,sting,speaker,volume,get outs(){return outs},get to(){return to},get ac(){return ac},get ready(){return !!fx},get song(){return song},get held(){return held},get bus(){return[fxBus,musBus]}}
})();
