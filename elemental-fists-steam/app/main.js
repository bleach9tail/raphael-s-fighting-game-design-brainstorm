// The desktop version of Elemental Fists: one window, full screen, no internet needed.
const {app,BrowserWindow,protocol,ipcMain,shell,powerSaveBlocker,Menu,screen,session}=require('electron'),fs=require('fs'),path=require('path');
const GAME=path.join(__dirname,'game'),OWNER=fs.existsSync(path.join(GAME,'dark.js')),TEST=process.argv.includes('--test');
// use the strong graphics card, never slow down in the background of a TV, and let the music start by itself
for(const s of['force_high_performance_gpu','ignore-gpu-blocklist','disable-background-timer-throttling','disable-renderer-backgrounding'])app.commandLine.appendSwitch(s);
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
// the game never needs the internet, so the engine underneath does not go looking for it either
for(const s of['disable-background-networking','disable-component-update','disable-domain-reliability','disable-sync','no-pings','no-proxy-server'])app.commandLine.appendSwitch(s);
// normal graphics first. If 3D cannot start, the game opens itself again the other way: OpenGL, then without a graphics card.
const WAYS=['','gl','soft'],way=Math.max(0,WAYS.indexOf((process.argv.find(a=>a.startsWith('--gfx='))||'--gfx=').slice(6)));if(way===1)app.commandLine.appendSwitch('use-angle','gl');if(way===2){app.commandLine.appendSwitch('use-angle','swiftshader');app.commandLine.appendSwitch('enable-unsafe-swiftshader')}
protocol.registerSchemesAsPrivileged([{scheme:'game',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}]);
if(!app.requestSingleInstanceLock())app.quit();
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.mp3':'audio/mpeg','.woff2':'font/woff2'};
const CSP="default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; connect-src 'self' data: blob:";
let win=null;
// ---- the save: a real file, so Steam can carry it to another computer. The last good one is always kept beside it. ----
const dir=()=>app.getPath('userData'),SAVE=()=>path.join(dir(),'save.json'),good=t=>{try{const s=JSON.parse(t);return !!s&&typeof s==='object'&&Array.isArray(s.prog)}catch(e){return false}};
// Newest first: the save, the one before it, and one from an earlier day. A power cut in the middle of writing can never cost more than the last moment.
const COPIES=()=>[SAVE(),SAVE()+'.bak',SAVE()+'.day'],read=f=>{try{const t=fs.readFileSync(f,'utf8');return good(t)?t:null}catch(e){return null}};
function load(){for(const f of COPIES()){const t=read(f);if(t)return t}return null}
const put=(f,t)=>{const h=fs.openSync(f+'.new','w');try{fs.writeSync(h,t);fs.fsyncSync(h)}finally{fs.closeSync(h)}fs.renameSync(f+'.new',f)};
function save(t){if(typeof t!=='string'||t.length>4e6||!good(t))return false;const [f,bak,day]=COPIES();try{fs.mkdirSync(dir(),{recursive:true});const old=read(f);if(old)put(bak,old);put(f,t);if(!old)put(bak,t);
  let age=1/0;try{age=Date.now()-fs.statSync(day).mtimeMs}catch(e){}if(age>864e5)put(day,old||t);return true}catch(e){return false}}
const cfg=()=>path.join(dir(),'window.json');let full=true;try{full=JSON.parse(fs.readFileSync(cfg(),'utf8')).full!==false}catch(e){}
const setFull=v=>{full=v;win.setFullScreen(v);try{fs.writeFileSync(cfg(),JSON.stringify({full}))}catch(e){}};
// how many pictures a second the screen can show (a TV may do 30, 50 or 60)
const hz=()=>{try{return Math.round(screen.getDisplayMatching(win.getBounds()).displayFrequency)||60}catch(e){return 60}},tellHz=()=>{if(win&&!win.isDestroyed())win.webContents.send('hz',hz())};
const mine=e=>win&&e.sender===win.webContents;
ipcMain.on('load',e=>{e.returnValue=mine(e)?{save:load(),owner:OWNER,version:app.getVersion()}:null});
ipcMain.on('save',(e,t)=>{e.returnValue=mine(e)&&save(t)});ipcMain.on('quit',e=>{if(mine(e))app.quit()});ipcMain.on('fail',e=>{if(mine(e)&&way<WAYS.length-1&&!TEST){app.relaunch({args:process.argv.slice(1).filter(a=>!a.startsWith('--gfx=')).concat('--gfx='+WAYS[way+1])});app.exit(0)}});ipcMain.on('hz',e=>{e.returnValue=mine(e)?hz():60});ipcMain.on('full',e=>{if(mine(e))setFull(!win.isFullScreen())});
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
app.on('window-all-closed',()=>app.quit());
app.whenReady().then(()=>{{const q=session.defaultSession;q.setSpellCheckerLanguages([]);q.setSpellCheckerEnabled(false);q.setSpellCheckerDictionaryDownloadURL('file:///none/')}
  protocol.handle('game',async r=>{let f;try{const u=new URL(r.url);f=path.normalize(path.join(GAME,decodeURIComponent(u.pathname==='/'?'/index.html':u.pathname)))}catch(e){return new Response('',{status:400})}
    if(!f.startsWith(GAME+path.sep))return new Response('',{status:403});try{const b=await fs.promises.readFile(f);return new Response(b,{headers:{'content-type':TYPES[path.extname(f)]||'application/octet-stream','content-security-policy':CSP}})}catch(e){return new Response('',{status:404})}});
  Menu.setApplicationMenu(null);
  win=new BrowserWindow({width:1600,height:900,minWidth:960,minHeight:540,show:false,fullscreen:full&&!TEST,backgroundColor:'#0d1312',title:'Elemental Fists',autoHideMenuBar:true,icon:path.join(__dirname,'icon.png'),webPreferences:{preload:path.join(__dirname,'preload.js'),contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false,spellcheck:false,devTools:!app.isPackaged||TEST}});
  win.once('ready-to-show',()=>win.show());win.on('closed',()=>win=null);
  // however the window is closed, the game gets to save first. If it does not answer, close anyway.
  let bye=false;const gone=()=>{bye=true;if(win)win.destroy();app.quit()};ipcMain.on('gone',e=>{if(mine(e)&&!bye)gone()});win.on('close',e=>{if(bye||win.webContents.isCrashed())return;e.preventDefault();win.webContents.send('bye');setTimeout(()=>{if(!bye)gone()},1500)});
  screen.on('display-metrics-changed',tellHz);screen.on('display-added',tellHz);screen.on('display-removed',tellHz);for(const e of['moved','enter-full-screen','leave-full-screen'])win.on(e,tellHz);
  powerSaveBlocker.start('prevent-display-sleep');
  const wc=win.webContents;wc.setWindowOpenHandler(({url})=>{if(/^https:\/\//.test(url))shell.openExternal(url);return{action:'deny'}});wc.on('will-navigate',(e,u)=>{if(!u.startsWith('game://play/'))e.preventDefault()});
  // the only things the page may ask the computer for
  const ok=['pointerLock','fullscreen','clipboard-sanitized-write'];wc.session.setPermissionRequestHandler((w,p,cb)=>cb(ok.includes(p)));
  wc.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&(i.key==='F11'||i.key==='Enter'&&i.alt)){e.preventDefault();setFull(!win.isFullScreen())}});
  // if the graphics driver trips, open the game again: everything is saved
  wc.on('render-process-gone',(e,d)=>{if(d.reason!=='clean-exit'&&win)setTimeout(()=>win&&win.loadURL('game://play/'),800)});
  win.loadURL('game://play/');
});
