import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pack,unpack} from '../server/village-rows.js'
import {openProfile} from '../src/render/online/profile.ts'
import {mainHomes} from '../src/world/homes/main-homes.ts'
import {roomDefaults} from '../src/world/homes/room-decor.ts'
import {firstSpace} from '../src/world/furniture/furniture.ts'
import {housePlan} from '../src/world/homes/house-plan.ts'
process.env.ROOM_SYNC_BROWSER_TEST='1'
const {open,rows,errors,close}=await import('./seats-harness.mjs')
const out=process.env.CHECK_DIR??'.local-only/room-sync-browser'
await mkdir(out,{recursive:true})
const ownerId=2,door=mainHomes[ownerId].door,finish={...roomDefaults(0,true),desk:1}
const stool=firstSpace(housePlan(0),[],3),desk=firstSpace(housePlan(0),[stool],6)
assert.ok(desk)
const store={getItem:()=>null,setItem(){}}
async function state(role){
 const {state}=await openProfile(role%2,null,store,()=>{})
 state.spot={zone:'home',seed:0,x:door.x,z:door.z,yaw:Math.PI}
 if(role===ownerId){
  const {home}=state
  home.furniture=[3,6];home.furnitureRooms={'0.0':[stool,desk]};home.roomFinishes={0:finish}
 }
 return {revision:1,state}
}
for(const slot of [0,1]){
 const row={owner:await state(slot),visitor:await state(slot+2),letters:[],farm:null}
 rows.set(slot,{revision:1,state:pack(slot,row,1)})
}
const use=async(p,label)=>{
 await p.waitForFunction(l=>{const b=document.querySelector('#use');return !b.hidden&&b.textContent.includes(l)},label,{timeout:30000})
 await p.evaluate(()=>document.querySelector('#use').click())
}
const roomReads=new Map()
function observe(p,role){
 const snapshots=[];roomReads.set(role,snapshots)
 p.on('response',async res=>{
  try{
   if(!res.url().endsWith('/api/profile')||res.request().postDataJSON().op!=='room-read'||!res.ok())return
   const {snapshot}=await res.json()
   if(snapshot){assert.deepEqual(Object.keys(snapshot).sort(),['level','owner','revision','rooms','world']);snapshots.push(snapshot)}
  }catch(e){errors.push(String(e))}
 })
}
const latest=role=>roomReads.get(role)?.at(-1)
async function allow(host,visitor,role){
 await use(visitor,'의 집 방문하기')
 await visitor.click('.visitCard[data-kind=door] [data-yes]')
 await host.locator('.visitCard[data-kind=ask] [data-yes]').click({timeout:40000})
 await visitor.waitForSelector('#game.indoors',{state:'attached',timeout:40000})
 assert.equal(await visitor.locator('#openRoomDecor').isVisible(),false)
 await visitor.waitForFunction(()=>document.querySelector('#game').dataset.roomKey==='house:2')
 assert.equal(latest(role)?.owner,2)
}
async function untilSnapshot(p,role,revision){
 for(let i=0;i<80;i++){if((latest(role)?.revision??0)>=revision)return latest(role);await p.waitForTimeout(250)}
 throw Error('Committed visitor revision not received: '+role)
}
try{
 const host=await open(ownerId),a=await open(0),b=await open(3)
 observe(a.p,0);observe(b.p,3)
 await use(host.p,'의 집 들어가기')
 await host.p.waitForSelector('#game.indoors',{state:'attached',timeout:30000})
 await allow(host.p,a.p,0);await allow(host.p,b.p,3)
 const before=latest(0);assert.deepEqual(before,latest(3))
 await a.p.screenshot({path:out+'/visitor-0-before.png'})
 await b.p.screenshot({path:out+'/visitor-3-before.png'})
 await host.p.click('#openRoomDecor')
 await host.p.locator('#roomDecor [data-part=wall]').click()
 await host.p.locator('#roomDecor [data-choice="3"]').click()
 await host.p.locator('#roomDecor [data-part=furniture]').click()
 await host.p.locator('#roomDecor [data-placed="3"]').click()
 await host.p.locator('#roomDecor [data-move=ArrowRight]').click()
 await host.p.locator('#roomDecor [data-move=rotate]').click()
 await host.p.locator('#roomDecor [data-placed="6"]').click()
 await host.p.locator('#roomDecor [data-desk]').selectOption('2')
 await host.p.click('#saveRoomDecor')
 const ownerRow=()=>unpack(0,rows.get(0)).visitor
 for(let i=0;i<80&&ownerRow().revision<=before.revision;i++)await host.p.waitForTimeout(250)
 const saved=ownerRow();assert.ok(saved.revision>before.revision)
 assert.equal(saved.state.home.roomFinishes[0].wall,3);assert.equal(saved.state.home.roomFinishes[0].desk,2)
 const moved=saved.state.home.furnitureRooms['0.0'].find(p=>p.index===3);assert.equal(moved.turn,1);assert.notEqual(moved.x,stool.x)
 const after=await untilSnapshot(a.p,0,saved.revision),other=await untilSnapshot(b.p,3,saved.revision)
 // An unrelated subsequent profile revision may differ, but the design is identical.
 assert.deepEqual(after.rooms,other.rooms);assert.deepEqual(after.rooms[0].finish,saved.state.home.roomFinishes[0]);assert.deepEqual(after.rooms[0].pieces,saved.state.home.furnitureRooms['0.0'])
 await a.p.waitForTimeout(1000);await b.p.waitForTimeout(1000)
 await a.p.screenshot({path:out+'/visitor-0-after.png'});await b.p.screenshot({path:out+'/visitor-3-after.png'})
 await a.p.click('#roomLeave');await a.context.close()
 const again=await open(0);observe(again.p,0);await allow(host.p,again.p,0)
 assert.deepEqual(latest(0).rooms,after.rooms)
 await again.p.screenshot({path:out+'/visitor-0-reload.png'})
 assert.deepEqual(errors,[])
 console.log('PASS actual owner + two consented visitors, wall/desk/position/rotation, reload, read-only projection and fresh visit')
}finally{await close()}
