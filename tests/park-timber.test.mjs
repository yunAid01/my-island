import test from 'node:test'
import assert from 'node:assert/strict'
import {parkTrees,treeGoal,nearTree,readParkCuts,chopParkTree} from '../src/world/park/park-timber.ts'
import {parkClear,parkGoal} from '../src/world/park/theme-park.ts'
import {route} from '../src/world/land/footpath.ts'
import {settlement,regrowth} from '../src/world/land/settlement.ts'

test('all trees leave the paths free with a reachable woodcutting spot and all five ride gates clear',()=>{
 assert.ok(new Set(parkTrees.map(t=>t.kind)).size>=5)
 for(const [i,tree] of parkTrees.entries()){
  assert.ok(!parkClear(tree.x,tree.z))
  const point=treeGoal(i)
  assert.ok(parkClear(point.x,point.z)&&route({x:0,z:13},point,parkClear).length)
  assert.ok(Math.abs(Math.hypot(tree.x-point.x,tree.z-point.z)-2.04)<.00001)
  assert.equal(nearTree(point),i)
 }
 for(let i=0;i<=4;i++)assert.equal(nearTree(parkGoal(i)),-1)
})
test('a single wood reward per hour with the owned axe, separate from home and robust to malformed saves',()=>{
 const now=10000,s=settlement(null),original=s.miles,cuts=readParkCuts(null,now)
 assert.equal(chopParkTree(s,cuts,0,now),false)
 s.axe=true
 assert.equal(chopParkTree(s,cuts,-1,now),false)
 assert.ok(chopParkTree(s,cuts,0,now))
 assert.equal(s.wood,3);assert.equal(s.miles,original+30)
 assert.ok(s.cut.every(n=>!n));assert.equal(cuts[0],now+3600000)
 const saved=readParkCuts(JSON.stringify(cuts),now+1)
 assert.equal(chopParkTree(s,saved,0,now+regrowth-1),false)
 assert.ok(chopParkTree(s,saved,0,now+regrowth))
 assert.equal(s.wood,6)
 for(const raw of ['{','{}','null','true','[99999999999999,-1,"3"]'])assert.deepEqual(readParkCuts(raw,now),parkTrees.map(()=>0))
})
