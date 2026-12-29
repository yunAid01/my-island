import assert from 'node:assert/strict'
import test from 'node:test'
import {plannedInputs} from '../tools/pilots/account-handoff/lean-voyage.mjs'
import {plazaSpawn,dockSpawn} from '../server/account-movement/ground.mjs'

test('a test input recording belongs to one seat and real starting location, with no authority to set the pose',()=>{
 const start=plazaSpawn(1),steps=[{x:0,z:1}]
 const route=plannedInputs([null,{home:{x:start.x,z:start.z,steps}}])
 const a=route(start,1)
 assert.deepEqual(a,steps);a.shift()
 assert.deepEqual(route(start,1),steps)
 for(const [p,role] of [[start,0],[{...start,x:start.x+1},1],[{...start,seed:1},1],[dockSpawn('lava',1),1]])
  assert.throws(()=>route(p,role))
})
