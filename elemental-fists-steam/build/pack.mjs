// node build/pack.mjs win32|linux [--owner] : makes the finished app folder in out/. Run build/game.mjs with the same choice first.
import {packager} from '@electron/packager';import fs from 'node:fs';import path from 'node:path';import {execFileSync} from 'node:child_process';
const here=path.dirname(path.dirname(new URL(import.meta.url).pathname)),platform=process.argv[2]==='linux'?'linux':'win32',owner=process.argv.includes('--owner');
execFileSync('node',[here+'/build/game.mjs',...(owner?['--owner']:[])],{stdio:'inherit'});
const v=JSON.parse(fs.readFileSync(here+'/node_modules/electron/package.json')).version,[p]=await packager({dir:here+'/app',out:here+'/out/'+(owner?'owner':'public'),platform,arch:'x64',electronVersion:v,overwrite:true,asar:false,name:'Elemental Fists',executableName:'ElementalFists',icon:here+'/build/icon.ico',appCopyright:'',win32metadata:{FileDescription:'Elemental Fists',ProductName:'Elemental Fists',CompanyName:''},prune:false});
// only the language files the game needs
const loc=p+'/locales';if(fs.existsSync(loc))for(const f of fs.readdirSync(loc))if(!/^en-US/.test(f))fs.rmSync(loc+'/'+f);
fs.copyFileSync(here+'/app/game/lib/LICENSES.txt',p+'/LICENSES-game-libraries.txt');
let n=0,s=0;(function w(d){for(const f of fs.readdirSync(d,{withFileTypes:true}))if(f.isDirectory())w(d+'/'+f.name);else{n++;s+=fs.statSync(d+'/'+f.name).size;if(!owner&&/dark\.js$|falcon/.test(f.name))throw new Error('this belongs to the owner: '+f.name)}})(p);console.log(p,n+' files',(s/2**20|0)+' MB');
