import test from 'node:test'
import assert from 'node:assert/strict'
import {emptyPondTraps,proposePondTrap,trapView,commonPond,trapMaxFish,trapCost,trapInterval,trapCatch} from '../src/world/fishing/pond-trap.ts'
import {depthAt} from '../src/world/land/basins.ts'
import {fish,fishRequirement,donate} from '../src/world/fishing/catalog/fishing.ts'
import {transferTank,validTankFor} from '../src/world/homes/home-tank.ts'
const world='dkrc',actors=['a','b','c','d','e'].map(account=>({world,account}))
const personal=actors.map((a,i)=>({world,id:'personal:'+a.account,owner:a.account,bank:{x:-20-i*10,z:-30},slots:[{x:-20-i*10,z:-32}]}))
const common=commonPond(world),initial=Date.UTC(2026,11,29,1,30)
const profile=()=>({miles:200,fish:{},homeTank:[],gear:['old'],quests:['old']})
const pose=site=>({region:'home',...site.bank})
const ctx=(now=initial,site=common)=>({now,serverSeed:42,pose:pose(site),personal})
function fixture(){
 let state=emptyPondTraps(world),profiles=actors.map(profile)
 function run(i,op,context=ctx(),commit=true){
  const a=actors[i],command={sequence:trapView(state,a,context.now).nextSequence,...op},before=structuredClone({state,profile:profiles[i]})
  const r=proposePondTrap(state,a,command,profiles[i],context)
  assert.deepEqual({state,profile:profiles[i]},before)
  if(r.ok&&commit){state=r.state;profiles[i]=r.profile}
  return r
 }
 return {run,state:()=>state,profiles,view:(i,t=initial)=>trapView(state,actors[i],t)}
}
test('common permit is actual non-swimming home pond; purchase, offline wait and one-time harvest with conserved aquarium inventory',()=>{
 assert.equal(common.slots.length,3);assert.ok(common.slots.every(s=>depthAt('home',s.x,s.z)&&!depthAt('home',s.x,s.z).shallow))
 const f=fixture(),a=actors[0]
 assert.ok(f.run(0,{op:'buy'}).ok);assert.equal(f.profiles[0].miles,200-trapCost)
 const placed=f.run(0,{op:'place',site:common.id});assert.ok(placed.ok);const id=placed.receipt.trapId
 assert.equal(f.view(0).stock,0)
 assert.equal(f.view(0,initial+trapInterval-1).active.count,0)
 assert.equal(f.view(0,initial+trapInterval).active.count,1)
 assert.equal(f.view(0,initial+600*trapInterval).active.count,trapMaxFish)
 assert.equal(f.run(0,{op:'retrieve',trapId:id},ctx(initial+trapInterval-1)).ok,false)
 const first=f.run(0,{op:'retrieve',trapId:id},ctx(initial+600*trapInterval),false)
 const final=f.run(0,{op:'retrieve',trapId:id},ctx(initial+600*trapInterval))
 assert.ok(final.ok);assert.deepEqual(first,final)
 const catchList=final.receipt.fish;assert.equal(catchList.length,3)
 for(const caught of catchList){const known=fish.find(x=>x.name===caught.name);assert.equal(known.region,'home');assert.notEqual(known.period,'rare');assert.equal(fishRequirement(known.name),undefined)}
 const before=structuredClone(f.profiles[0].fish)
 const replay=proposePondTrap(f.state(),a,{op:'retrieve',trapId:id,sequence:3},f.profiles[0],ctx(initial+601*trapInterval))
 assert.ok(replay.ok&&replay.replayed);assert.deepEqual(replay.profile.fish,before)
 assert.equal(f.run(0,{op:'retrieve',trapId:id},ctx(initial+601*trapInterval)).ok,false)
 assert.equal(f.view(0,initial+601*trapInterval).active,null)
 assert.deepEqual(f.profiles[0].gear,['old']);assert.deepEqual(f.profiles[0].quests,['old'])
 const p=f.profiles[0],name=catchList[0].name
 assert.ok(transferTank(p,'deposit',name));assert.ok(validTankFor(p.homeTank,p.fish));assert.ok(transferTank(p,'retrieve',name))
 assert.ok(donate(p.fish,name));assert.ok(validTankFor(p.homeTank,p.fish))
 assert.equal(Object.values(p.fish).reduce((n,e)=>n+e.count+Number(!!e.donated),0)+p.homeTank.length,3)
})
test('permitted owner and common pond capacity isolate accounts, worlds, exact slots and forged requests',()=>{
 const f=fixture()
 for(let i=0;i<5;i++)assert.ok(f.run(i,{op:'buy'}).ok)
 for(let i=0;i<3;i++)assert.ok(f.run(i,{op:'place',site:common.id}).ok)
 assert.equal(new Set([0,1,2].map(i=>f.view(i).active.slot)).size,3)
 assert.equal(f.run(3,{op:'place',site:common.id}).error,'pond-full')
 assert.equal(f.run(3,{op:'place',site:personal[4].id},ctx(initial,personal[4])).error,'pond')
 assert.equal(f.run(3,{op:'place',site:personal[3].id},{...ctx(initial,personal[3]),pose:{region:'home',x:99,z:99}}).error,'pond')
 assert.ok(f.run(3,{op:'place',site:personal[3].id},ctx(initial,personal[3])).ok)
 assert.equal(f.run(4,{op:'retrieve',trapId:f.view(3).active.id},ctx(initial+trapInterval,personal[3])).ok,false)
 assert.equal(trapView(f.state(),{world:'healing',account:'a'},initial),null)
 const cross=proposePondTrap(f.state(),{world:'healing',account:'a'},{op:'buy',sequence:1},profile(),ctx())
 assert.equal(cross.ok,false)
 const forged=proposePondTrap(f.state(),actors[4],{op:'place',sequence:2,site:common.id,placedAt:0},profile(),ctx())
 assert.equal(forged.ok,false)
})
test('early collection consumes one active trap, preserves remaining stock and does not generate later extra fish',()=>{
 const f=fixture(),site=personal[0]
 for(let i=0;i<3;i++)assert.ok(f.run(0,{op:'buy'}).ok)
 assert.equal(f.run(0,{op:'buy'}).ok,false)
 const p=f.run(0,{op:'place',site:site.id},ctx(initial,site));assert.ok(p.ok)
 assert.equal(f.view(0).stock,2)
 const r=f.run(0,{op:'retrieve',trapId:p.receipt.trapId},ctx(initial+trapInterval,site))
 assert.ok(r.ok);assert.equal(r.receipt.fish.length,1);assert.equal(f.view(0,initial+999*trapInterval).active,null)
 assert.equal(f.view(0).stock,2)
 assert.equal(trapCatch({id:'synthetic',site:site.id,slot:0,placedAt:initial,seed:40},initial-1).length,0)
})