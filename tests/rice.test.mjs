import test from 'node:test'
import assert from 'node:assert/strict'
import {duration,perform,prices,settlement,stage} from '../src/world/land/settlement.ts'
import {buySeeds,tend} from '../src/world/farming/meadow.ts'
import {supplies} from '../src/world/wardrobe/bag.ts'
import {validProfile} from '../server/profile-state.js'
import {gardenSync} from '../src/render/farming/garden-sync.ts'
import {openProfile} from '../src/render/online/profile.ts'

const valid=home=>validProfile({version:1,role:0,home,fish:{},gifts:[],tool:'',spot:{zone:'home',seed:0,x:0,z:1.6,yaw:0}},0)

test('growing rice from an old save yields one saleable stack without losing other crops',()=>{
 const old=settlement(null)
 old.stock=[3,2,7];old.seeds=[2,4,5];old.can=true
 let s=settlement(JSON.stringify(old))
 const run=(type,now=200)=>perform(s,{type,i:7,crop:3},now)
 assert.ok(run('dig')&&run('plant'))
 assert.equal(stage(s.plots[7],200000),0)
 assert.ok(run('water'))
 s=settlement(JSON.stringify(s))
 assert.equal(s.plots[7].crop,3)
 assert.ok(valid(s))
 const deadline=duration[3]+200
 assert.equal(stage(s.plots[7],deadline-1),2)
 assert.ok(!run('harvest',deadline-1))
 assert.ok(run('harvest',deadline))
 assert.ok(!run('harvest',deadline))
 assert.deepEqual(s.stock,[3,2,7,1])
 const rice=supplies(s,true).find(it=>it.id==='rice')
 assert.equal(rice.label,'쌀')
 assert.equal(rice.count,1)
 assert.ok(valid(s))
 assert.ok(perform(s,{type:'sell',i:3},deadline))
 assert.ok(!perform(s,{type:'sell',i:3},deadline))
 assert.equal(s.miles,old.miles+20+prices.sale[3])
 assert.deepEqual(s.stock,[3,2,7,0])
 assert.equal(valid({...s,stock:[0,0,0,0,0]}),false)
 assert.equal(valid({...s,seeds:[0,0,0,-1]}),false)
})

test('a purchased rice seed grows in both meadows and survives saving',()=>{
 let s=settlement(null)
 s.eastFarm=true;s.can=true;s.seeds=[1,2,3]
 for(const i of [0,23]){
  const job=(op,t=100)=>tend(s,op,i,3,t)
  assert.ok(job('dig'))
  assert.ok(!job('plant'))
  assert.ok(buySeeds(s,3))
  assert.deepEqual(s.seeds,[1,2,3,1])
  assert.ok(job('plant')&&job('water'))
  s=settlement(JSON.stringify(s))
  assert.ok(valid(s))
  assert.ok(job('harvest',100+duration[3]))
  assert.ok(!job('harvest',100+duration[3]))
 }
 assert.equal(s.stock[3],2)
 assert.ok(!buySeeds(s,4))
})

test('shared credits preserve private rice, and the shared API never receives unsupported crop codes',async()=>{
 const profile=await openProfile(0,async()=>({revision:0,state:null}),{getItem:()=>null,setItem:()=>{}},()=>{})
 const home=profile.state.home
 home.stock=[2,1,0,4]
 const plots=structuredClone(home.plots.slice(0,4))
 plots[0].dug=true
 const calls=[]
 const garden=gardenSync(profile,async cmd=>{
  calls.push(cmd)
  return {revision:1,now:1000,changed:false,receipts:[1,2,0],plots}
 })
 await garden.refresh()
 assert.deepEqual(home.stock,[3,3,0,4])
 assert.equal(await garden.apply({type:'plant',i:0,crop:3}),false)
 assert.equal(calls.length,1)
 await garden.apply({type:'dig',i:1,crop:3})
 assert.equal(calls[1].crop,0)
})
test('the first shared sync transplants rice from a solo game without resetting its clock or other plants',async()=>{
 const profile=await openProfile(0,async req=>req.op==='load'?{revision:0,state:null}:{revision:req.revision+1},{getItem:()=>null,setItem:()=>{}},()=>{})
 const home=profile.state.home
 const ricePlant={crop:3,dug:true,watered:200},tomato={crop:1,dug:true,watered:1100}
 home.plots[0]=ricePlant
 home.plots[4]=tomato
 let shared=null
 const garden=gardenSync(profile,async cmd=>{
  if(cmd.op==='seed')shared=cmd.plots
  return {revision:shared?1:0,now:2000,changed:cmd.op==='seed',receipts:[0,0,0],plots:shared}
 })
 await garden.refresh()
 await garden.refresh()
 assert.equal(shared[0].crop,-1)
 assert.deepEqual(home.plots[4],tomato)
 assert.deepEqual(home.plots[5],ricePlant)
 assert.equal(home.plots.filter(p=>p.crop===3).length,1)
 assert.ok(valid(home))
})

test('no produce is lost if a full private farm prevents transplanting rice to a private bed',async()=>{
 const profile=await openProfile(0,async req=>req.op==='load'?{revision:0,state:null}:{revision:req.revision+1},{getItem:()=>null,setItem:()=>{}},()=>{})
 const home=profile.state.home
 home.plots[0]={crop:3,dug:true,watered:-1}
 home.plots.fill({crop:0,dug:true,watered:-1},4)
 const garden=gardenSync(profile,async()=>({revision:1,now:20,changed:false,receipts:[0,0,0],plots:settlement(null).plots.slice(0,4)}))
 await garden.refresh()
 await garden.refresh()
 assert.equal(home.seeds[3],1)
 assert.equal(home.plots.filter(p=>p.crop===0).length,8)
 assert.ok(valid(home))
})
