// All tunable game content lives here: change numbers and names freely.
const ELEMENTS = {
  water:    {name:'Water',    color:0x2fa8ff, css:'#39aeff', q:'Twin tide',     e:'Tidal crush',   icon:'M12 2C8 8 5 11 5 15a7 7 0 0 0 14 0c0-4-3-7-7-13z'},
  fire:     {name:'Fire',     color:0xff5a1a, css:'#ff6a2b', q:'Rock fireball', e:'Sun bomb',      icon:'M13 2c1 5-5 6-5 11 0 1 .5 2 1 2-2 0-3-2-3-3-2 5 1 10 6 10s8-4 7-9c-1-4-5-6-6-11z'},
  lightning:{name:'Lightning',color:0x8f94ff, css:'#aaa6ff', q:'Sky bolt',      e:'Thunder storm',  icon:'M14 1 4 14h6l-2 9 11-14h-7z'},
  wind:     {name:'Wind',     color:0xd6f3ff, css:'#d3f0fb', q:'Air blades',    e:'Tornado',       icon:'M2 8h12a3 3 0 1 0-3-3h2a1 1 0 1 1 1 1H2zM2 11h17a3 3 0 1 1-3 3h2a1 1 0 1 0 1-1H2zM2 16h9a3 3 0 1 1-3 3h2a1 1 0 1 0 1-1H2z'},
  nature:   {name:'Nature',   color:0x5fd13a, css:'#6fd84a', q:'Root spikes',   e:'Forest wrath',  icon:'M21 3C10 3 4 8 4 15c0 1 0 2 .5 3L3 21l2 1 2-3c8 1 14-4 14-16zM7 16c2-4 5-6 9-8-3 3-6 5-8 9z'}
};
// name | body type | options | body colour | accent colour
// types: q four-legged, s serpent, g giant, b bird, c crawler
// options: hN heads, tN tails, w wings, f feathered wings, n horns, a antlers, m mane, k spikes, r rock, e one eye, o hooves, x claws, z stinger, d shell, l wreathed in flames
const WORLDS = [
 {name:'Greenwood', sub:'Ancient forest', sky:[0x3f86c9,0xcfe4ea], fog:0xbdd6da, sun:0xfff0d0, sunI:2.6, amb:.75, low:0x59713a, mid:0x3f5f2a, high:0x7d7a6c, liquid:0x2c6f86, em:0, trees:'leaf', tree:0x4f8a34, grass:0x6a9a3c, bosses:`
Jackalope King|q|a|9a7b58|e8d9b8
Kodama Giant|g||8a9a72|d9f2b0
Barghest|q|m|2f2d33|ff4d3a
Blueflame Dragon|q|wnkl|1c3f9a|5cc4ff
Forest Troll|g|n|5d7a4a|c9b27a
Kelpie|q|om|2f5a58|8fe0d0
Basilisk|s|k|4c7a35|e8d94a
Stymphalian Bird|b||7d6a4c|d8a050
Arachne|c||4a3440|c04870
Nemean Lion|q|m|c89a4c|7a4a1e
Leshy|g|a|5a4a30|8fc04a
Erymanthian Boar|q|nko|5a4538|e6dcc4
Amphisbaena|s|h2|7a5a9a|e0b8ff
Griffin|q|f|b48a50|f2ead8
Minotaur|g|n|6b4632|d8c8a0
Ceryneian Hind|q|ao|b5834a|ffd860
Hippogriff|q|fo|8a8f98|f0f0ea
Jorogumo|c|x|8a7a20|2a2a2a
Cyclops|g|e|b08868|6a4a34
Qilin|q|amo|3f8f7a|ffcf5a
Lindworm|s|nk|3f6a52|b8e070
Manticore|q|wmzk|a8503a|3a2020
Thunderbird|b||3c4a68|ffe070
Green Man|g|ak|3f6a2f|a8e05a
Lernaean Hydra|s|h5k|2f6a4a|c8f060`},
 {name:'Emberfall', sub:'Volcano lands', sky:[0x4a3038,0xdc9468], fog:0xa86a4c, sun:0xffd0a0, sunI:3, amb:1.3, low:0x5e504a, mid:0x75625a, high:0x443c3c, liquid:0xff5a10, em:1.3, trees:'dead', tree:0x2a201c, grass:0x8a5a34, bosses:`
Salamander|q|k|3a2a28|ff7a20
Hellhound|q|n|2a2022|ff5020
Flame Imp Lord|g|nw|a03a28|ffb040
Karkinos|c|xd|a8402a|ffc080
Kasha|q|mt2|5a3a5a|ff8040
Cherufe|g|r|3a3030|ff6a10
Firebird|b||d8582a|ffd050
Orthrus|q|h2|4a3030|ff9040
Zmey|s|h3n|6a3a2a|ff9a30
Oni|g|n|b03430|f0e0b0
Girtablilu|c|zx|6a4a2a|e8b050
Chimera|q|h2mn|a8703a|5a2a1a
Khalkotauroi|q|no|a8703a|ffb050
Mushussu|q|kn|4a5a8a|e8b040
Cacus|g|k|5a3a3a|ff7030
Vermilion Bird|b||c02a2a|ffb030
Nian|q|mnk|c03a2a|ffd040
Ifrit|g|nk|6a2a1a|ff9a20
Balaur|s|h4k|5a4a2a|ffc040
Talos|g||a87a3a|ff9a40
Cerberus|q|h3m|2a2426|ff3a20
Phoenix|b||f07a20|fff080
Typhon|s|h3nw|4a3a4a|ff6030
Surtr|g|nr|2a2424|ff4a10
Fafnir|q|wnk|5a1f1f|ff8a20`},
 {name:'Frosthollow', sub:'Frozen peaks', sky:[0x5f86a8,0xe6eef2], fog:0xd3e0e8, sun:0xfff6ea, sunI:2.3, amb:.85, low:0xdfe8ec, mid:0xf2f6f8, high:0x7c8790, liquid:0x8cc4da, em:0, trees:'pine', tree:0x36584a, grass:0xc6d4d8, bosses:`
Ratatoskr|q|t2|a8683a|f0e0c8
Yeti|g|m|e0e6ea|6a8aa0
Qiqirn|q||c8ccd2|4a5a6a
Tizheruk|s||5a7a8a|c0e8f0
Tsuchigumo|c||5a6a7a|e0f0ff
Amarok|q|m|5a626c|e8f0f4
Vedrfolnir|b||8a8478|f0ead8
Ice Golem|g|r|8ac0d8|e0fbff
Gullinbursti|q|nko|c89a3a|fff0a0
Tatzelwurm|s|m|7a8a7a|e0e8c0
Grendel|g|k|4a5f5f|b0d0c0
Eikthyrnir|q|ao|8a7a6a|c0f0ff
Draugr King|g|n|6a7a86|80e8ff
Snow Lion|q|m|f0f4f6|4ac0d0
Akhlut|q|k|20262e|f0f4f8
Hraesvelgr|b||4a5868|d0e8f8
Audhumla|q|no|d8d0c4|8a7a6a
Frost Jotunn|g|m|7aa0b8|e8f8ff
Lyngbakr|c|dx|4a6a78|b0e0e8
Cetus|s|k|3a5a7a|a0d8f0
Sleipnir|q|mo|8a929c|e8ecf0
Garm|q|mn|5a3a3a|e0e0e0
Hrimthurs|g|rk|6a90a8|c0f4ff
Nidhogg|s|h3wn|2f4a5a|80e0f0
Fenrir|q|mk|3a424c|9ae8ff`},
 {name:'Stormspire', sub:'Sky ruins at night', sky:[0x141a3a,0x77709a], fog:0x5a567c, sun:0xe4e4ff, sunI:2.6, amb:1, low:0x5c6468, mid:0x6c6a78, high:0x3a3a58, liquid:0x7a86d8, em:.35, trees:'blossom', tree:0xc48ac8, grass:0x7f8c90, bosses:`
Raiju|q|mk|3a5a9a|d0f0ff
Gargoyle King|g|nw|6a6a78|c080ff
Nue|q|mt2|6a4a3a|e0c040
Anzu|b|m|5a4a7a|f0d080
Pixiu|q|wn|3a8a7a|ffd060
Tengu|g|f|a03a3a|2a2a30
Ophiotaurus|s|n|6a4a5a|e8c8a0
Sphinx|q|fm|c8a060|3a60a0
Garuda|b||c87a2a|fff0b0
Black Tortoise|c|dx|2a3a3a|70c0a0
Amaru|s|fn|3a7a8a|f0a040
Lamassu|q|fmo|a89a84|4070b0
Gorgon|s|h3|5a7a4a|d0f080
White Tiger|q|m|f0f0f0|4060a0
Argus|g|k|8a7a8a|ffe060
Simurgh|b||8a4a9a|ffb0e0
Scylla|s|h5|4a5a8a|a0f0ff
Nine-Tailed Fox|q|t9|f0e0d0|ff7a50
Bakunawa|s|wk|2a3a6a|a0b8ff
Roc|b||5a4a40|f0e0c8
Hecatoncheires|g|kr|5a5a7a|b0b0ff
Kirin|q|amok|4a5ab0|ffe880
Azure Dragon|s|nmk|2a5ac0|b0f0ff
Ziz|b|k|3a3a6a|ffd0f0
Bahamut|q|wnkl|20203a|b090ff`}
];
WORLDS.forEach(w=>w.bosses=w.bosses.trim().split('\n').map(l=>{const [name,type,o,c,a]=l.split('|');return {name,type,flame:/l/.test(o),c:parseInt(c,16),a:parseInt(a,16)}}));

const GEAR = [['Cloth wraps',5,5,0xd8cdb8],['Leather gloves',10,12,0x7a4a2a],['Iron knuckles',20,25,0x8a8f96],['Bronze bracers',30,45,0xb87a3a],['Steel gauntlets',40,75,0xc4ccd4],['Beast-claw gloves',50,120,0x5a3a4a],['Jade guards',60,180,0x3fa878],['Dragonbone fists',75,260,0xe8dcc0],['Obsidian plates',90,380,0x2a2434],['Mythic aegis',100,550,0xffd24a]]
  .map(([name,pct,cost,color])=>({name,pct,cost,color}));
// Punching bags: [strength per hit, wins to buy, rebirths needed, colour]. Bags that cost 0 wins open by themselves.
const BAGS = [[5,0,0,0x8a8f96],[10,10,0,0x4a9a5a],[20,25,0,0x3fa8a0],[45,0,1,0x3a7ac8],[75,60,1,0x5a5ad0],[120,0,2,0x9a50c8],[200,120,2,0xc850a0],[300,0,3,0xd83a3a],[550,200,3,0xd8702a],[800,0,4,0xe0a030],[1400,350,4,0xf0e0a0],[2500,500,5,0xffd24a]]
  .map(([v,wins,reb,c])=>({v,wins,reb,c}));
const bagOpen=(S,i)=>S.reb>=BAGS[i].reb&&(!BAGS[i].wins||S.bags.includes(i));
const SPIRITS = {tiger:['Strength','more damage','muscle-up','#ff9a5a'],bear:['Heart','more health','heart-plus','#ff6f7d'],fox:['Wisdom','more XP','eye-of-horus','#ffd66a'],snake:['Spirit','stronger powers','fulguro-punch','#7fd4ff']};
const RULES = {
  saddle:150, bigChance:.10,
  cap:(lvl,reb,bags=0)=>Math.round(40*lvl*(1+.5*reb)*(1+.1*bags)), // every bag you buy raises the limit by 10%
  chain:n=>1+.05*Math.min(10,n)+.01*Math.min(25,Math.max(0,n-10)), // hits in a row get stronger, fast up to 50%, then slowly up to 75%
  levelCost:l=>20+12*l,
  rebirthLevel:r=>10*(r+1),
  bossXp:n=>60+40*n,
  bossWins:n=>3+(n>>1),
  mobXp:n=>12+5*n
};
