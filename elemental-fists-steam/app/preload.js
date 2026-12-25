// The small bridge between the game page and the computer: load, save, full screen, quit, one last save when the window closes, the speed of the screen, and a word when 3D did not start. Nothing else.
const {contextBridge,ipcRenderer}=require('electron'),KEY='elemental-fists-save',d=ipcRenderer.sendSync('load')||{};
try{if(d.save)localStorage.setItem(KEY,d.save)}catch(e){}
let hz=60;try{hz=ipcRenderer.sendSync('hz')||60}catch(e){}ipcRenderer.on('hz',(e,v)=>{hz=v||60});
let bye=null;ipcRenderer.on('bye',()=>{try{bye&&bye()}catch(e){}ipcRenderer.send('gone')});
contextBridge.exposeInMainWorld('DESK',{bye:f=>{bye=f},hz:()=>hz,fail:()=>ipcRenderer.send('fail'),owner:!!d.owner,version:d.version||'',save:(t,now)=>now?ipcRenderer.sendSync('save',String(t)):ipcRenderer.send('save',String(t)),full:()=>ipcRenderer.send('full'),quit:()=>ipcRenderer.send('quit')});
