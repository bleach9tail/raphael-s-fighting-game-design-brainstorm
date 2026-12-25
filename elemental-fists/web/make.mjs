// node web/make.mjs <out folder> <secret code file> : makes the version for websites and iPads. The out folder is what gets dropped on Cloudflare Pages.
import fs from 'node:fs';import path from 'node:path';import {webcrypto as W,randomInt} from 'node:crypto';
const here=path.dirname(new URL(import.meta.url).pathname),G=path.dirname(here),out=path.resolve(process.argv[2]),codeFile=path.resolve(process.argv[3]);
if(codeFile.startsWith(out+path.sep))throw new Error('The code must stay outside the public folder');
if(!fs.existsSync(codeFile)){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';fs.mkdirSync(path.dirname(codeFile),{recursive:true});fs.writeFileSync(codeFile,Array.from({length:4},()=>Array.from({length:4},()=>A[randomInt(A.length)]).join('')).join('-')+'\n',{mode:0o600})}
const code=fs.readFileSync(codeFile,'utf8').trim().split('\n')[0].toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length<16)throw new Error('The code is too short to be safe');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out+'/assets',{recursive:true});
const NIGHT={'dark.js':'text/javascript','m_falcon.json':'application/json','m_falcon.webp':'image/webp','m_falcon_n.jpg':'image/jpeg'};

// the page: own copies of the libraries and fonts, Home Screen icon, and web.js
let h=fs.readFileSync(G+'/index.html','utf8');
const swap=(a,b)=>{const n=h.split(a).length-1;if(n<1)throw new Error('not in index.html: '+a);h=h.split(a).join(b)};
swap('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/','lib/');swap('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/','lib/');swap('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/','lib/');
const about=h.match(/<meta name="claude:search" content="([^"]+)">/);if(!about)throw new Error('no description');
swap(about[0],`<meta name="description" content="${about[1].split('. ')[0]}. Dodge, parry, tame giant mythical bosses and ride them into battle.">
<meta property="og:title" content="Elemental Fists"><meta property="og:description" content="Beat 100 giant mythical bosses with fists and elements, then ride them into the next fight."><meta property="og:type" content="website">
<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icons/favicon.png"><link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="theme-color" content="#0d1312"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Elemental Fists"><meta name="apple-mobile-web-app-status-bar-style" content="black"><meta name="format-detection" content="telephone=no">`);
swap('content="width=device-width,initial-scale=1,user-scalable=no"','content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"');
h=h.replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis[^>]+>/,'<link rel="stylesheet" href="lib/fonts.css">');swap('<script src="game.js"></script>','<script src="web.js"></script><script src="game.js"></script>');
if(/(src|href)="https?:/.test(h))throw new Error('the page still loads something from another site');
fs.writeFileSync(out+'/index.html',h);

// everything the page needs, except what belongs to the owner
for(const f of [...h.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(f=>!f.startsWith('lib/')&&f!=='web.js'))fs.copyFileSync(G+'/'+f,out+'/'+f);
for(const f of fs.readdirSync(G+'/assets'))if(!NIGHT[f]&&!f.startsWith('m_falcon'))fs.copyFileSync(G+'/assets/'+f,out+'/assets/'+f);
for(const f of['web.js','sw.js'])fs.copyFileSync(here+'/'+f,out+'/'+f);for(const d of['lib','icons'])fs.cpSync(here+'/'+d,out+'/'+d,{recursive:true});
const icon=(s,p)=>({src:`icons/icon-${s}.png`,sizes:`${s}x${s}`,type:'image/png',purpose:p});
fs.writeFileSync(out+'/manifest.webmanifest',JSON.stringify({name:'Elemental Fists',short_name:'Elemental Fists',id:'./',start_url:'./',scope:'./',display:'fullscreen',orientation:'any',background_color:'#0d1312',theme_color:'#0d1312',categories:['games'],icons:[icon(192,'any'),icon(512,'any'),icon(512,'maskable')]}));
fs.writeFileSync(out+'/_headers','/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/sw.js\n  Cache-Control: no-cache\n');
fs.writeFileSync(out+'/404.html','<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Not here</title><body style="font:18px system-ui;background:#0d1312;color:#f8f1e2;display:grid;place-content:center;min-height:90vh;text-align:center"><p>There is nothing on this page.</p><p><a style="color:#ffcf5a" href="/">Go to the game</a></p>');

// the locked box: [4 bytes: length of the list][list of files][files], AES-256-GCM, key from the secret code
const enc=new TextEncoder(),parts=[],list=[];let at=0;for(const f in NIGHT){const b=fs.readFileSync(f==='dark.js'?G+'/'+f:G+'/assets/'+f);list.push([f,at,b.length,NIGHT[f]]);parts.push(b);at+=b.length}
const head=Buffer.from(enc.encode(JSON.stringify(list))),n=Buffer.alloc(4);n.writeUInt32LE(head.length);const plain=Buffer.concat([n,head,...parts]);
const salt=enc.encode('elemental-fists!'),iv=W.getRandomValues(new Uint8Array(12)),m=await W.subtle.importKey('raw',enc.encode(code),'PBKDF2',false,['deriveKey']),key=await W.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:400000},m,{name:'AES-GCM',length:256},false,['encrypt']);
fs.writeFileSync(out+'/assets/night.bin',Buffer.concat([salt,iv,Buffer.from(await W.subtle.encrypt({name:'AES-GCM',iv},key,plain))]));

// checks: the limits of Cloudflare Pages, and nothing of the owner's lies in the open
const all=[];(function walk(d){for(const f of fs.readdirSync(d,{withFileTypes:true}))f.isDirectory()?walk(d+'/'+f.name):all.push(d+'/'+f.name)})(out);
const big=Math.max(...all.map(f=>fs.statSync(f).size)),sum=all.reduce((a,f)=>a+fs.statSync(f).size,0);if(all.length>=1000||big>25*2**20)throw new Error('over the limits');
for(const f of all){const b=fs.readFileSync(f);if(b.includes(code)||b.includes(fs.readFileSync(codeFile,'utf8').trim().split('\n')[0])||/dark\.js$|falcon/.test(f)||b.includes("const DARK={"))throw new Error('leak: '+f)}
console.log(`${all.length} files, ${(sum/2**20).toFixed(1)} MB, biggest ${(big/2**20).toFixed(2)} MB`);
