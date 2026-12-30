import assert from 'node:assert/strict'
import test from 'node:test'
import {voyagePath,encounter,tripBudget} from '../tools/pilots/account-handoff/voyage-path.mjs'
import {plazaSpawn,dockSpawn,atDock} from '../server/account-movement/ground.mjs'
import {applyBatch,batchLimit,batchSlotMs} from '../server/account-movement/batch-state.mjs'
import {locatedMonster} from '../server/shared-monster-catalog.mjs'
import {canStrike} from '../src/world/forge/equipment.ts'

test('all outbound routes use normal directions and stop in dock and sword range',()=>{
 const expenses=[],points=[]
 for(let role=0;role<5;role++){
  let spent=4 // initial position, boarding, landing read, re-entry
  for(const p of [plazaSpawn(role),dockSpawn('lava',role)]){
   let state={p,sequence:0,at:0}
   const path=voyagePath(p,role)
   const steps=path.map(({x,z})=>[Math.round(x*127),Math.round(z*127)])
   while(steps.length){
    const chunk=steps.splice(0,batchLimit)
    state=applyBatch(state,{op:'batch',sequence:state.sequence+1,steps:chunk},state.at+batchSlotMs*chunk.length)
    assert.ok(state);spent++
   }
   if(p.region==='home')assert.ok(atDock(state.p,role))
   else{
    // Worst displacement also bounds intermediate phases between samples.
    const radius=Math.hypot(state.p.x-encounter.x,state.p.z-encounter.z)
    assert.ok(canStrike('sword',radius+1.74*encounter.patrol-encounter.reach))
    for(let t=0;t<Math.ceil(2000*Math.PI/(.55*encounter.tempo));t+=100){
     const m=locatedMonster('lava',0,encounter.slot,t)
     assert.ok(canStrike('sword',Math.max(0,Math.hypot(state.p.x-m.x,state.p.z-m.z)-m.reach)))
    }
    for(const other of points)assert.ok(Math.hypot(state.p.x-other.x,state.p.z-other.z)>1.36)
    points.push(state.p)
   }
  }
  expenses.push(spent)
 }
 for(const size of [2,4,5]){
  const {moves,messages}=tripBudget(size)
  assert.equal(moves,expenses.slice(0,size).reduce((a,b)=>a+b)+encounter.hp)
  assert.equal(messages,moves*size)
 }
 assert.throws(()=>tripBudget(3))
})
