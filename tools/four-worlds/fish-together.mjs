// A member fishes while another one looks on, in the real game: real rules and SQL, a relay on this computer.
// The two do not share a pair of seats, so this is what most friends of a larger world see of each other.
// PGLITE=<pglite dist/index.js> node --experimental-strip-types tools/four-worlds/fish-together.mjs [world] [angler seat] [watcher seat] [900x600]
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fourWorlds} from '../../src/world/accounts/four-worlds.js'
import {castFor,landOnPlunge,plainRoll} from '../fishing-cast.mjs'
import {localIsland} from './browser.mjs'
const [world='dkrc',angler='2',watcher='0',wide='900x600']=process.argv.slice(2),out='.local-only/fish-together'
const names={dkrc:'DKRC'},who=[angler,watcher].map(n=>fourWorlds[world].members[+n]),[width,height]=wide.split('x').map(Number)
const spots=[{zone:'home',seed:0,route:2,x:.5,z:140.6,yaw:0},{zone:'home',seed:0,route:2,x:.5,z:136,yaw:0}]
await mkdir(out,{recursive:true})
const island=await localIsland(),wait=ms=>new Promise(ok=>setTimeout(ok,ms)),heard=[]
try{
 // A member of the four worlds always starts at home; here they start on the pier.
 const onPier=(p,i)=>p.route('**/api/game',async r=>{const got=await r.fetch(),body=await got.text();await r.fulfill({response:got,body:body.replace(/\{zone:"home",seed:0,x:\w+\.door\.x,z:\w+\.door\.z,yaw:0\}/,JSON.stringify(spots[i]))})})
 for(const a of who){const t=await island.join(names[world]??world,a);await wait(2500);await t.context.close()}
 for(const a of who){
  const id='e/'+world+'/'+a;await island.db.exec('reset role')
  const {rows}=await island.db.query('select * from island_four.docs where id=$1',[id]);assert.ok(rows[0],'no save '+id)
  const state=typeof rows[0].state==='string'?JSON.parse(rows[0].state):rows[0].state;state.home.worms=9
  await island.db.query('update island_four.docs set state=$2 where id=$1',[id,JSON.stringify(state)]);await island.db.exec('set role anon')
 }
 const pages=await Promise.all(who.map((a,i)=>island.join(names[world]??world,a,{size:{width,height},fps:20,wait:60000,setup:p=>onPier(p,i)})))
 for(let i=0;i<60&&[...island.topics.values()].every(s=>s.size<2);i++)await wait(1000)
 for(const s of island.topics.values())s.add({send:raw=>{const p=JSON.parse(raw).payload?.payload;if(p?.fishing)heard.push(p.fishing)}})
 await wait(5000)
 const [a,b]=pages.map(x=>x.p),shot=n=>Promise.all([a,b].map((p,i)=>p.screenshot({path:out+'/'+world+'-'+n+'-'+(i?'watcher':'angler')+'.png'})))
 await shot('0-before');await castFor(a,plainRoll);await wait(1500);await shot('1-wait')
 console.log(await landOnPlunge(a));await wait(1300);await shot('2-caught');await wait(3500);await shot('3-after')
 console.log('phases heard',[...new Set(heard.map(f=>f.phase))].join(' '),'species',heard.find(f=>f.species!==undefined)?.species,'errors',island.errors.slice(0,5))
 assert.ok(heard.some(f=>f.phase==='caught'&&f.species>=0),'the catch reaches the friend')
}finally{await island.close()}
