// Two people of one world fight the same monster in the real game: real rules and SQL, a relay on this computer.
// RELIC=lava puts a forged island weapon in both hands.
// PGLITE=<pglite dist/index.js> node --experimental-strip-types tools/four-worlds/fight-together.mjs [region] [slot] [seconds] [900x600]
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fourWorlds} from '../../src/world/accounts/four-worlds.js'
import {huntCatalog} from '../../server/four-worlds/hunt.js'
import {roamingSpot} from '../../src/world/monsters/roaming.js'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {rarePlans} from '../../src/world/forge/rare-weapons.ts'
import {localIsland} from './browser.mjs'
const [region='lava',slot='14',seconds='24',wide='900x600']=process.argv.slice(2),out='.local-only/fight-together',world='dkrc',who=fourWorlds[world].members.slice(0,2)
await mkdir(out,{recursive:true})
const row=huntCatalog.find(m=>m.region===region&&m.slot===+slot),island=await localIsland(),names={dkrc:'DKRC'},[width,height]=wide.split('x').map(Number),relic=process.env.RELIC,kind=relic?rarePlans[relic].type:'sword',size={width,height}
const wait=ms=>new Promise(ok=>setTimeout(ok,ms))
/** Puts a member beside the monster, weapon in hand, the way a finished save would. */
async function place(account,side){
 const id='e/'+world+'/'+account,now=Date.now()/1000,p=roamingSpot(region,+slot,0,now)
 await island.db.exec('reset role')
 const {rows}=await island.db.query('select * from island_four.docs where id=$1',[id]);assert.ok(rows[0],'no save '+id)
 const state=typeof rows[0].state==='string'?JSON.parse(rows[0].state):rows[0].state
 let at;for(let r=row.reach+1.3;!at&&r<5;r+=.3)for(let a=0;a<3;a+=.3){const x=p.x+Math.sin(side+a)*r,z=p.z+Math.cos(side+a)*r,y=walkingGround(region,0,x,z);if(y!==null){at={x,z};break}}
 state.tool=kind;state.home.forged=[kind];if(relic)state.home.relics={owned:[relic],sword:null,spear:null,[kind]:relic};spots[side?1:0]=state.spot={zone:region,seed:0,route:2,x:at.x,z:at.z,yaw:Math.atan2(p.x-at.x,p.z-at.z)}
 await island.db.query('update island_four.docs set state=$2 where id=$1',[id,JSON.stringify(state)]);await island.db.exec('set role anon')
}
const told=[],spots=[]
try{
 for(const a of who){const t=await island.join(names[world],a);await wait(2500);await t.context.close()}
 for(const [i,a] of who.entries())await place(a,i*Math.PI)
 // A member of the four worlds always starts at home; here the saved place is taken instead.
 const asSaved=(p,i)=>p.route('**/api/game',async r=>{const got=await r.fetch(),body=await got.text();await r.fulfill({response:got,body:body.replace(/\{zone:"home",seed:0,x:\w+\.door\.x,z:\w+\.door\.z,yaw:0\}/,JSON.stringify(spots[i]))})})
 const pages=await Promise.all(who.map((a,i)=>island.join(names[world],a,{size,fps:20,wait:60000,setup:async p=>{await p.addInitScript(()=>localStorage.setItem('kkuik.menu.pinned','0'));await asSaved(p,i)}})))
 // Everything that is sent goes past this ear as well.
 const ear={send:raw=>{const m=JSON.parse(raw),p=m.payload?.payload;if(p?.fight)told.push([Date.now(),p.role,p.fight])}}
 for(let i=0;i<60&&[...island.topics.values()].every(s=>s.size<2);i++)await wait(1000)
 for(const s of island.topics.values())s.add(ear)
 await wait(6000)
 await Promise.all(pages.map(({p},i)=>p.screenshot({path:`${out}/start-${i}.png`})))
 const [a,b]=pages.map(x=>x.p),end=Date.now()+seconds*1000;let n=0
 while(Date.now()<end){
  await Promise.all([a.keyboard.press('KeyF'),n%3?undefined:b.keyboard.press('KeyF')])
  await Promise.all([a,b].map((p,i)=>p.screenshot({path:`${out}/${String(n).padStart(2,'0')}-${i}.png`})));n++
 }
 console.log('shots',n,'fight reports',told.length,'with attacks',told.filter(t=>t[2].at).length,'blows taken',new Set(told.filter(t=>t[2].ouch).map(t=>t[1]+':'+t[2].ouch[0])).size,'health told',told.filter(t=>t[2].hp).length,'strokes',told.filter(t=>t[1]===0).map(t=>t[2].mv??'-').join(''))
 console.log('last',JSON.stringify(told.slice(-3)))
 console.log('traffic',island.traffic,'errors',island.errors.slice(0,5))
}finally{await island.close()}
