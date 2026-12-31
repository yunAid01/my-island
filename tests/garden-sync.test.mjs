import test from 'node:test'
import assert from 'node:assert/strict'
import {gardenSync} from '../src/render/farming/garden-sync.ts'
import {openProfile} from '../src/render/online/profile.ts'
import {settlement,perform} from '../src/world/land/settlement.ts'
function server(){
 const shared=settlement(null);shared.can=true
 const rows=new Map(),counts=[[0,0,0],[0,0,0]]
 let revision=0,now=1100000,online=true,drop=false
 const send=role=>async cmd=>{
  let changed=false
  if(cmd.op==='seed')assert.equal(cmd.plots.length,4)
  if(cmd.op==='seed'&&!revision){shared.plots=structuredClone(cmd.plots);changed=true}
  if(['dig','plant','water','harvest'].includes(cmd.op)&&JSON.stringify(shared.plots[cmd.index])===JSON.stringify(cmd.expected)){
   changed=perform(shared,{type:cmd.op,i:cmd.index,crop:cmd.crop},now)
   if(changed&&cmd.op==='harvest')counts[role][cmd.expected.crop]++
  }
  if(changed)revision++
  if(drop&&cmd.op==='harvest'){drop=false;throw Error('lost response')}
  return {changed,now,revision,plots:revision?structuredClone(shared.plots):null,receipts:counts[role].slice()}
 }
 async function open(role=0){
  const profile=await openProfile(role,async cmd=>{
   if(!online)throw Error('offline')
   const row=rows.get(role)??{revision:0,state:null}
   if(cmd.op==='load')return structuredClone(row)
   if(row.revision!==cmd.revision)return {conflict:true}
   rows.set(role,{revision:row.revision+1,state:structuredClone(cmd.state)})
   return {revision:row.revision+1}
  },{getItem:()=>null,setItem:()=>{}},()=>{})
  return {home:profile.state.home,garden:gardenSync(profile,send(role)),profile}
 }
 return {open,send,rows,revision:()=>revision,grow:()=>{now+=46000},drop:()=>{drop=true},online:v=>online=v}
}
test('shared planting, watering, growth and single harvest on two devices',async()=>{
 const db=server(),{home:a,garden:x}=await db.open(0),{home:b,garden:y}=await db.open(1)
 a.can=b.can=true
 await Promise.all([x.refresh(),y.refresh()])
 const act=(g,type,i=0)=>g.apply({type,i,crop:0})
 assert.equal(await act(x,'dig'),true)
 await y.refresh();assert.equal(b.plots[0].dug,true)
 assert.equal(await act(y,'plant'),true)
 await x.refresh();assert.equal(a.plots[0].crop,0)
 assert.equal(await act(x,'water'),true)
 await y.refresh();assert.deepEqual(a.plots,b.plots)
 assert.equal(await act(x,'harvest'),false)
 db.grow();await Promise.all([x.refresh(),y.refresh()])
 const results=await Promise.all([act(x,'harvest'),act(y,'harvest')])
 assert.equal(results.filter(Boolean).length,1)
 assert.equal(a.stock[0]+b.stock[0],1)
 assert.equal(a.miles+b.miles,260)
 assert.deepEqual(a.plots,b.plots)
})
test('independent edits survive stale snapshots and only a can owner waters',async()=>{
 const db=server(),{home:a,garden:x}=await db.open(0),{garden:y}=await db.open(1)
 await Promise.all([x.refresh(),y.refresh()])
 await x.apply({type:'dig',i:0})
 await y.apply({type:'dig',i:1})
 await x.refresh()
 assert.ok(a.plots[0].dug&&a.plots[1].dug)
 await x.apply({type:'plant',i:1,crop:2})
 assert.equal(await x.apply({type:'water',i:1}),false)
 assert.equal(a.plots[1].watered,-1)
})
test('a failed request never awards crops or clears a planted field',async()=>{
 const {profile,home:a}=await server().open()
 a.plots[0]={crop:1,dug:true,watered:0}
 const sync=gardenSync(profile,async()=>{throw Error('offline')})
 await assert.rejects(sync.apply({type:'harvest',i:0}))
 assert.equal(a.harvested,0)
 assert.equal(a.plots[0].crop,1)
})
test('a missing harvest reply is recovered once by the correct role, even after selling',async()=>{
 const db=server(),{home,garden}=await db.open(0)
 home.plots[0]={crop:2,dug:true,watered:0}
 await garden.refresh()
 db.drop()
 await assert.rejects(garden.apply({type:'harvest',i:0}))
 const other=await db.open(1)
 await other.garden.refresh()
 assert.equal(other.home.harvested,0)
 assert.equal(other.home.plots[0].dug,false)
 const back=await db.open(0)
 await back.garden.refresh()
 assert.deepEqual(back.home.stock,[0,0,1])
 assert.equal(back.home.miles,130)
 assert.ok(perform(back.home,{type:'sell',i:2},Date.now()))
 back.profile.change();await back.profile.flush()
 const next=await db.open(0)
 await next.garden.refresh()
 assert.deepEqual(next.profile.state.receipts,[0,0,1])
 assert.deepEqual(next.home.stock,[0,0,0])
 assert.equal(next.home.miles,180)
 assert.equal(next.home.harvested,1)
})
test('replay credited crops after a profile outage or a conflicting save without counting twice',async()=>{
 for(const mode of ['outage','conflict']){
  const db=server(),a=await db.open(),b=await db.open()
  a.home.plots[1]={crop:1,dug:true,watered:0}
  await a.garden.refresh()
  if(mode==='outage')db.online(false)
  else{b.home.miles+=5;b.profile.change();await b.profile.flush()}
  assert.equal(await a.garden.apply({type:'harvest',i:1}),true)
  await a.profile.flush()
  db.online(true)
  const fresh=await db.open()
  await Promise.all([fresh.garden.refresh(),fresh.garden.refresh()])
  await fresh.profile.flush()
  assert.deepEqual(fresh.home.stock,[0,1,0])
  assert.equal(fresh.home.miles,mode==='outage'?130:135)
  assert.equal((await db.open()).home.harvested,1)
 }
})
test('a stale offline profile cannot initialize or change the shared field before loading',async()=>{
 const db=server()
 db.online(false)
 const a=await db.open()
 a.home.plots[0]={crop:2,dug:true,watered:0}
 await a.garden.refresh()
 assert.equal(await a.garden.apply({type:'harvest',i:0}),false)
 assert.equal(db.revision(),0)
 db.online(true)
 await a.garden.refresh()
 assert.equal(db.revision(),1)
})
test('malformed or decreasing receipt totals never roll inventory or plots back',async()=>{
 const {profile,home}=await server().open()
 let row={revision:3,now:Date.now(),plots:structuredClone(home.plots.slice(0,4)),receipts:[1,2,0],changed:false}
 const garden=gardenSync(profile,async()=>row)
 await garden.refresh()
 assert.deepEqual(home.stock,[1,2,0])
 for(const receipts of [[1,1,0],[1,2,3,-1],[1,'2',1],null,[1,2,Number.MAX_SAFE_INTEGER]]){
  row={...row,revision:4,plots:[],receipts}
  await assert.rejects(garden.refresh())
  assert.equal(garden.revision(),3)
  assert.deepEqual(home.stock,[1,2,0])
  assert.equal(home.plots.length,12)
 }
})
test('delayed refresh arriving after a harvest cannot resurrect the crop or reset the cursor',async()=>{
 const db=server(),{profile,home}=await db.open()
 const send=db.send(0)
 let hold=false,release
 const blocked=new Promise(resolve=>{release=resolve})
 let signal
 const sent=new Promise(resolve=>{signal=resolve})
 const garden=gardenSync(profile,async cmd=>{
  const result=await send(cmd)
  if(hold&&cmd.op==='read'){signal();await blocked}
  return result
 })
 home.plots[0]={crop:2,dug:true,watered:0}
 await garden.refresh()
 hold=true
 const pending=garden.refresh()
 await sent
 assert.equal(await garden.apply({type:'harvest',i:0}),true)
 release();await pending
 assert.equal(garden.revision(),2)
 assert.equal(home.plots[0].dug,false)
 assert.deepEqual(home.stock,[0,0,1])
 assert.deepEqual(profile.state.receipts,[0,0,1])
})
test('a later garden read recovers multiple crops while a receipt already in stock is left alone',async()=>{
 const {profile,home}=await server().open()
 profile.state.receipts=[1,2,0]
 home.stock=[0,1,0];home.harvested=3
 const garden=gardenSync(profile,async()=>({
  revision:14,now:Date.now(),plots:structuredClone(home.plots.slice(0,4)),changed:false,receipts:[2,2,3]
 }))
 await garden.refresh();await garden.refresh()
 assert.deepEqual(home.stock,[1,1,3])
 assert.equal(home.harvested,7)
 assert.equal(home.miles,130)
 assert.deepEqual(profile.state.receipts,[2,2,3])
})
test('private crops survive shared updates and rejoining without leaving the owner profile',async()=>{
 const db=server(),a=await db.open(),b=await db.open(1)
 a.home.can=true
 for(const type of ['dig','plant','water'])assert.ok(perform(a.home,{type,i:11,crop:2},100))
 a.profile.change();await a.profile.flush()
 await a.garden.refresh()
 assert.equal(db.revision(),0)
 assert.equal(await a.garden.apply({type:'dig',i:4}),false)
 assert.equal(db.revision(),0)
 assert.ok(await a.garden.apply({type:'dig',i:3}))
 await b.garden.refresh()
 assert.equal(b.home.plots[3].dug,true)
 assert.equal(b.home.plots[11].crop,-1)
 assert.ok(await b.garden.apply({type:'plant',i:3,crop:1}))
 await a.garden.refresh()
 assert.equal(a.home.plots[3].crop,1)
 assert.equal(a.home.plots[11].crop,2)
 await a.profile.flush()
 const next=await db.open()
 await next.garden.refresh()
 assert.deepEqual(next.home.plots,a.home.plots)
 assert.ok(perform(next.home,{type:'harvest',i:11},120100))
 await next.garden.refresh()
 assert.equal(next.home.plots[11].crop,-1)
 assert.deepEqual(next.profile.state.receipts,[0,0,0])
 assert.deepEqual(next.home.stock,[0,0,1])
})
test('shared replies cannot extend into the private plots or grant credits on bad layout',async()=>{
 const {profile,home}=await server().open()
 const bad={revision:1,now:Date.now(),changed:false,receipts:[1,0,0],plots:structuredClone(home.plots)}
 home.plots[4]={dug:true,crop:1,watered:0}
 const garden=gardenSync(profile,async()=>bad)
 await assert.rejects(garden.refresh(),/invalid shared plot count/)
 assert.equal(home.plots[4].crop,1)
 assert.equal(garden.revision(),0)
 assert.equal(home.harvested,0)
})
