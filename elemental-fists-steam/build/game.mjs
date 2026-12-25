// node build/game.mjs [--owner] : puts the game into app/game. Without --owner nothing of the dark element or its falcon is in there.
import fs from 'node:fs';import path from 'node:path';
const here=path.dirname(path.dirname(new URL(import.meta.url).pathname)),G=path.resolve(here,'../elemental-fists'),out=here+'/app/game',owner=process.argv.includes('--owner');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out+'/assets',{recursive:true});
let h=fs.readFileSync(G+'/index.html','utf8');const swap=(a,b)=>{if(!h.includes(a))throw new Error('not in index.html: '+a);h=h.split(a).join(b)};
swap('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/','lib/');swap('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/shaders/','lib/');swap('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/postprocessing/','lib/');
h=h.replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis[^>]+>/,'<link rel="stylesheet" href="lib/fonts.css">').replace(/<link rel="preconnect"[^>]*>/g,'');
if(/(src|href)="https?:/.test(h))throw new Error('the page still loads something from the internet');fs.writeFileSync(out+'/index.html',h);
const js=[...h.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(f=>!f.startsWith('lib/'));for(const f of js)fs.copyFileSync(G+'/'+f,out+'/'+f);
const dark=f=>f==='dark.js'||f.startsWith('m_falcon');for(const f of fs.readdirSync(G+'/assets'))if(owner||!dark(f))fs.copyFileSync(G+'/assets/'+f,out+'/assets/'+f);if(owner)fs.copyFileSync(G+'/dark.js',out+'/dark.js');
fs.cpSync(G+'/web/lib',out+'/lib',{recursive:true});fs.copyFileSync(G+'/web/icons/icon-512.png',here+'/app/icon.png');
fs.writeFileSync(here+'/app/package.json',JSON.stringify({name:'elemental-fists',productName:'Elemental Fists',version:JSON.parse(fs.readFileSync(here+'/package.json')).version,main:'main.js'}));
const all=[];(function walk(d){for(const f of fs.readdirSync(d,{withFileTypes:true}))f.isDirectory()?walk(d+'/'+f.name):all.push(d+'/'+f.name)})(out);
if(!owner)for(const f of all)if(dark(path.basename(f))||fs.readFileSync(f).includes('const DARK={'))throw new Error('this belongs to the owner: '+f);
console.log(`${owner?'owner':'public'} version: ${all.length} files, ${(all.reduce((a,f)=>a+fs.statSync(f).size,0)/2**20).toFixed(1)} MB`);
