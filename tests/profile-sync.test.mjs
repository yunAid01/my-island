import test from 'node:test'
import assert from 'node:assert/strict'
import {openProfile} from '../src/render/online/profile.ts'
import {settlement} from '../src/world/land/settlement.ts'
function rig(){
 const rows=new Map(),cache=new Map(),states=[]
 let online=true
 function open(role=0,storage=cache){
  return openProfile(role,async body=>{
   if(!online)throw Error('offline')
   const row=rows.get(role)??{revision:0,state:null}
   if(body.op==='load')return structuredClone(row)
   if(body.revision!==row.revision)return {conflict:true}
   const revision=row.revision+1
   rows.set(role,{revision,state:structuredClone(body.state)})
   return {revision}
  },{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},s=>states.push(s))
 }
 return {open,cache,rows,states,online:v=>online=v}
}
test('migrate once, keep original solo save, restore on a new browser by role',async()=>{
 const r=rig()
 const old=settlement(null);old.miles=450
 r.cache.set('kkuik.homestead.v1',JSON.stringify(old))
 r.cache.set('kkuik.fishing.v1.yun',JSON.stringify({귤빛돔:{count:1,total:1,best:35}}))
 const p=await r.open()
 assert.equal(p.state.home.miles,450)
 p.state.looks[1]=1;p.state.gifts=[1,2];p.state.tool='rod';p.state.home.miles+=10
 p.change();await p.flush()
 const phone=await r.open(0,new Map())
 assert.equal(phone.state.home.miles,460)
 assert.equal(phone.state.fish.귤빛돔.best,35)
 assert.equal(phone.state.tool,'rod')
 assert.deepEqual(phone.state.gifts,[1,2])
 assert.deepEqual(phone.state.looks,[0,1,0,0,0,0])
 assert.equal((await r.open(1,new Map())).state.home.miles,130)
 assert.equal((await r.open(1)).state.fish.귤빛돔,undefined)
 assert.equal(JSON.parse(r.cache.get('kkuik.homestead.v1')).miles,450)
})
test('two concurrent tabs cannot overwrite newer progress',async()=>{
 const r=rig(),a=await r.open(),b=await r.open()
 a.state.tool='hammer';a.change();await a.flush()
 b.state.tool='shovel';b.change();await b.flush()
 assert.equal(r.rows.get(0).state.tool,'hammer')
 assert.equal(r.states.at(-1),'conflict')
 assert.equal((await r.open()).state.tool,'hammer')
})
test('retain an unsent change on reconnect without storing credentials or chat',async()=>{
 const r=rig(),p=await r.open()
 r.online(false);p.state.gifts=[2];p.change();await p.flush()
 assert.equal(r.rows.size,0)
 r.online(true)
 const resumed=await r.open()
 await resumed.flush()
 assert.deepEqual(r.rows.get(0).state.gifts,[2])
 assert.deepEqual(Object.keys(r.rows.get(0).state).sort(),['fish','gifts','home','looks','receipts','role','spot','tool','version'])
})
test('a load failure on a new device never seeds a blank profile over the cloud',async()=>{
 const r=rig(),p=await r.open()
 p.state.home.miles=640;p.change();await p.flush()
 r.online(false)
 const phone=await r.open(0,new Map())
 phone.state.home.miles=140;phone.change()
 r.online(true);await phone.flush()
 assert.equal(r.rows.get(0).state.home.miles,640)
 assert.equal(r.states.at(-1),'conflict')
})
test('edits arriving during a save are serialized at the next revision',async()=>{
 const r=rig(),p=await r.open()
 p.state.home.miles=65;p.change()
 const sent=p.flush()
 p.state.home.miles=100;p.change()
 await sent;await p.flush()
 assert.equal(r.rows.get(0).state.home.miles,100)
})
test('profiles must load before seeding shared data, and legacy saves start with no receipts',async()=>{
 const r=rig()
 const p=await r.open()
 assert.equal(p.ready(),true)
 assert.equal(p.revision(),0)
 p.state.home.harvested=6;p.change();await p.flush()
 assert.equal(p.revision(),1)
 delete r.rows.get(0).state.receipts
 const fresh=await r.open(0,new Map())
 assert.deepEqual(fresh.state.receipts,[0,0,0])
 assert.equal(fresh.state.home.harvested,6)
 r.online(false)
 const blocked=await r.open(0,new Map())
 assert.equal(blocked.ready(),false)
 r.online(true);await blocked.check()
 assert.equal(blocked.locked(),true)
 assert.equal(blocked.ready(),false)
})
for(const restart of [true,false])test('lost save reply preserves later changes on '+(restart?'reload':'retry'),async()=>{
 const cache=new Map()
 let row={revision:0,state:null},lost=true
 const open=()=>openProfile(0,async body=>{
  if(body.op==='load')return structuredClone(row)
  if(body.revision!==row.revision)return {conflict:true}
  const state=Object.fromEntries(Object.entries(structuredClone(body.state)).reverse())
  row={revision:row.revision+1,state}
  if(lost){lost=false;throw Error('lost response')}
  return {revision:row.revision}
 },{getItem:k=>cache.get(k)??null,setItem:(k,v)=>cache.set(k,v)},()=>{})
 const p=await open()
 p.state.home.miles=150;p.change();await p.flush()
 p.state.home.miles=180;p.change()
 const q=restart?await open():p
 await q.flush()
 assert.equal(q.locked(),false)
 assert.equal(row.revision,2)
 assert.equal(row.state.home.miles,180)
})
test('a lost acknowledgement with no later edits also marks the local copy clean on retry',async()=>{
 const store=new Map()
 let row={revision:0,state:null}
 const p=await openProfile(0,async body=>{
  if(body.op==='load')return structuredClone(row)
  row={revision:row.revision+1,state:body.state}
  throw Error('lost response')
 },{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},()=>{})
 p.state.home.miles+=5;p.change();await p.flush();await p.flush()
 assert.equal(p.pending(),false)
 const saved=JSON.parse(store.get('kkuik.profile.v1.0'))
 assert.equal(saved.dirty,false)
 assert.equal(saved.revision,1)
 assert.equal(saved.unconfirmed,undefined)
})

test('five households preserve the retired slot and load five-slot saves',async()=>{
 const {residents}=await import('../src/world/residents/roster/neighbors.ts')
 const r=rig(),desktop=await r.open(1)
 desktop.state.looks=[2,1,2,1,3]
 desktop.change();await desktop.flush()
 const phone=await r.open(1,new Map())
 assert.deepEqual(phone.state.looks,[2,1,2,1,3,0])
 assert.deepEqual(residents.map(group=>group[phone.state.looks[group[0].slot]].prop),['bow','snow','heart','bow','phone'])
 phone.state.looks[residents[1][0].slot]=0
 phone.state.looks[5]=1
 phone.change();await phone.flush()
 assert.deepEqual((await r.open(1,new Map())).state.looks,[2,1,0,1,3,1])
})
