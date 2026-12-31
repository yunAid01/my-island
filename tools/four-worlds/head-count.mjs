// The same island with two, three, four or five friends: everyone sees everyone
// and what the last seat put in the town, all sit down in one place at once,
// one leaves and returns, and all sockets are cut. Real rules and SQL.
// PGLITE=<pglite dist/index.js> node --experimental-strip-types tools/four-worlds/head-count.mjs <world> <count>
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {fourWorlds} from '../../src/world/accounts/four-worlds.js'
import {seaBenchSeats,seaTerrace} from '../../src/world/homestead/sea-bench.ts'
import {freeGround} from '../../src/world/plaza/village-decor.ts'
import {savedIn} from '../../src/world/homestead/isle-frame.ts'
import {localIsland} from './browser.mjs'
const [world='dkrc',count='5']=process.argv.slice(2),labels={dkrc:'DKRC',janghowon:'장호원',healing:'힐링',boksul:'복슬'},who=fourWorlds[world].members.slice(0,+count),out='.local-only/head-count'
await mkdir(out,{recursive:true})
const island=await localIsland(),wait=ms=>new Promise(ok=>setTimeout(ok,ms)),t0=Date.now(),say=(...a)=>console.log(world,count,((Date.now()-t0)/1000).toFixed(0)+'s',...a)
// Everybody in front of the same middle place of the sea bench.
const middle=seaBenchSeats[2],start={x:middle.x,z:middle.z+.9}
let spot;for(let r=5;r<30&&!spot;r++)for(let a=0;a<6.3&&!spot;a+=.2){const x=Math.round(seaTerrace.x+r*Math.cos(a)),z=Math.round(seaTerrace.z+r*Math.sin(a));if(freeGround(x,z))spot={x,z}}
const last=new Map(),letters=[]
const ear={send:raw=>{const {payload:m}=JSON.parse(raw);if(m?.event==='pose')last.set(m.payload.role,m.payload);if(m?.event==='house')letters.push(m.payload)}}
const enter=a=>island.join(labels[world],a,{size:{width:640,height:480},fps:12,setup:async p=>{
 await p.addInitScript(()=>localStorage.setItem('kkuik.menu.pinned','0'))
 await p.route('**/api/game',async r=>{const got=await r.fetch(),body=await got.text();await r.fulfill({response:got,body:body.replace(/\{zone:"home",seed:0,x:\w+\.door\.x,z:\w+\.door\.z,yaw:0\}/,JSON.stringify({zone:'home',seed:0,...start,yaw:0}))})})
}})
const sees=p=>p.evaluate(()=>(document.querySelector('#pocketMap [data-open]')?.dataset.members??'').split(',').filter(Boolean).length)
async function until(what,check,most=30){const from=Date.now();let v;while(Date.now()-from<most*1000){v=await check();if(v===true)return say(what,((Date.now()-from)/1000).toFixed(1)+'s');await wait(300)}console.log(island.requests.slice(-25),island.errors.slice(-8),[...island.topics].map(([k,v])=>[k,v.size]));await Promise.all(island.pages.map((p,i)=>p.screenshot({path:`${out}/failed-${i}.png`}).catch(()=>{})));assert.fail(what+': '+JSON.stringify(v))}
const all=(seats,n)=>async()=>{const v=await Promise.all(seats.map(s=>sees(s.p)));return v.every(k=>k===n)||v}
try{
 const seats=[];for(const [i,a] of who.entries()){
  if(i===who.length-1){
   const t=await enter(a);await wait(1500);await t.context.close()
   const id='e/'+world+'/'+a,{x,z}=savedIn('home',spot);await island.db.exec('reset role')
   const {rows}=await island.db.query('select state from island_four.docs where id=$1',[id]),s=typeof rows[0].state==='string'?JSON.parse(rows[0].state):rows[0].state
   s.home.decor=[['mill',x,z,0]];await island.db.query('update island_four.docs set state=$2 where id=$1',[id,JSON.stringify(s)]);await island.db.exec('set role anon')
  }
  seats.push(await enter(a))
 }
 for(const t of island.topics.values())t.add(ear)
 // Five games on one computer: the last one may need long to get going at all.
 await until('everyone sees everyone',all(seats,who.length),120)
 await until('all are at the bench',()=>last.size===who.length||[...last.keys()])
 const label=await Promise.all(seats.map(s=>s.p.locator('#use').innerText().catch(()=>'')));say('offered',label)
 await Promise.all(seats.map(s=>s.p.evaluate(()=>document.querySelector('#use').click())))
 const seatOf=p=>seaBenchSeats.findIndex(s=>Math.hypot(s.x-p.x,s.z-p.z)<.3),placed=()=>who.map((_,r)=>seatOf(last.get(r)))
 await wait(6000)
 const now=placed();say('seats after sitting down together',now)
 const held=now.filter(n=>n>=0);assert.equal(new Set(held).size,who.length,'everybody on a seat of their own')
 await Promise.all(seats.map((s,i)=>s.p.screenshot({path:`${out}/${world}${count}-${i}.png`})))
 const gone=seats.pop();await gone.context.close();if(seats.length>1)await until('one left',all(seats,who.length-1))
 seats.push(await enter(gone.login));await until('back again',all(seats,who.length))
 // The town of the last seat, told anew to whoever is there.
 await until('town letter from the last seat',()=>letters.some(l=>l.role===who.length-1&&l.scenery.decor?.length===1)||letters.map(l=>l.role),12)
 for(const ws of [...island.live])ws.close();await wait(1000);await until('after a cut',all(seats,who.length))
 const bad=island.requests.filter(r=>r[2]>=400),errors=[...new Set(island.errors)].filter(e=>!/Failed to load resource/.test(e));say('errors',errors,bad);assert.equal(errors.length+bad.length,0)
 say('OK')
}finally{await island.close()}
