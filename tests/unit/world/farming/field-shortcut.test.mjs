import test from 'node:test'
import assert from 'node:assert/strict'
import {fieldShortcut} from '../../../../src/world/field-shortcut.ts'
import {duration,perform,settlement} from '../../../../src/world/settlement.ts'
import {trees} from '../../../../src/world/walk.ts'
import {span} from '../../../../src/world/harbor.ts'

const beds=[[-17.5,11.6],[-14.5,11.6],[-17.5,14.4],[-14.5,14.4]]
const front=i=>({x:beds[i][0],z:beds[i][1]+1.34})
const time=1_000_000

test('the shovel digs, sows the chosen variety at that same bed, then skips its growing crop',()=>{
 for(let i=0;i<beds.length;i++){
  const home=settlement(null)
  const next=()=>fieldShortcut('shovel',home,front(i),beds,2,time)
  assert.deepEqual(next().action,{type:'dig',i})
  assert.match(next().label,new RegExp((i+1)+'번'))
  assert.ok(perform(home,next().action,time))
  assert.deepEqual(next().action,{type:'plant',i,crop:2})
  assert.match(next().label,/호박/)
  assert.ok(perform(home,next().action,time))
  assert.notEqual(next().action.i,i)
  assert.equal(home.miles,130)
 }
})
test('water selects the closest dry crop, and harvest uses the garden clock and actual variety',()=>{
 const s=settlement(null)
 s.can=true
 s.plots=s.plots.map((p,i)=>({crop:i%3,dug:true,watered:-1}))
 const tap=(tool,now=time)=>fieldShortcut(tool,s,front(1),beds,0,now)
 assert.equal(tap('shovel').tab,0)
 const dry=tap('can')
 assert.deepEqual(dry.action,{type:'water',i:1})
 assert.match(dry.label,/2번.*토마토/)
 assert.ok(perform(s,dry.action,time))
 assert.notEqual(tap('can').action.i,1)
 assert.equal(tap('shovel',time+duration[1]-1).tab,0)
 s.plots[0]={dug:false,crop:-1,watered:-1}
 const ripe=tap('shovel',time+duration[1])
 assert.match(ripe.label,/2번.*토마토.*수확/)
 assert.deepEqual(ripe.action,{type:'harvest',i:1})
 assert.ok(perform(s,ripe.action,time+duration[1]))
 assert.deepEqual(s.stock,[0,1,0])
})
test('the axe skips stumps until the local regrowth clock reaches their exact deadline',()=>{
 const s=settlement(null)
 s.axe=true
 const [x,z]=trees[7]
 const tap=clock=>fieldShortcut('axe',s,{x:x*span,z:z*span+2.04},beds,0,time,clock)
 assert.deepEqual(tap(time).action,{type:'chop',i:7})
 assert.ok(perform(s,tap(time).action,time))
 const due=s.cut[7]
 assert.notEqual(tap(due-1).action.i,7)
 s.cut.fill(due)
 assert.equal(tap(due-1).tab,1)
 assert.equal(tap(due).action.i,7)
})
test('fallbacks only choose a tab, never buy a tool or pay for a building',()=>{
 const s=settlement(null),loc=front(3)
 s.wood=40
 const before=structuredClone(s)
 for(const [tool,tab] of [['axe',1],['can',0],['hammer',2]]){
  const choice=fieldShortcut(tool,s,loc,beds,0,time)
  assert.equal(choice.tab,tab)
  assert.equal(choice.action,undefined)
 }
 for(const tool of ['','rod','net','sword','spear'])assert.equal(fieldShortcut(tool,s,loc,beds,0,time),undefined)
 assert.deepEqual(s,before)
 s.can=true
 assert.equal(fieldShortcut('can',s,loc,beds,0,time).tab,0)
})
