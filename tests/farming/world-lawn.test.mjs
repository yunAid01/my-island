import test from 'node:test'
import assert from 'node:assert/strict'
import {worldLawnFits} from '../../server/common-farm-runtime.js'
import {fourWorlds} from '../../src/world/accounts/four-worlds.js'
import {onGroundOf} from '../../src/world/accounts/world-ground.ts'
import {groundLayoutKey} from '../../src/world/plaza/village-decor.ts'
import {lawnFits} from '../../src/world/farming/shared-lawn.ts'

test('the server takes a lawn bed exactly where the page of that world offers one',()=>{
 const before=groundLayoutKey(),spots=[]
 for(let x=-74;x<=74;x+=4)for(let z=-60;z<=66;z+=4)spots.push({x,z})
 for(let x=5;x<=23;x++)for(let z=48;z<=59;z++)spots.push({x,z})
 // World by world for each spot, as requests arrive at one server.
 const worlds=Object.keys(fourWorlds).map(id=>({id,server:worldLawnFits(id),open:0,moved:0}))
 for(const p of spots)for(const w of worlds){
  const page=onGroundOf(w.id,()=>lawnFits([],p))
  assert.equal(w.server([],p),page,w.id+' '+p.x+','+p.z)
  if(page){w.open++;if(!lawnFits([],p))w.moved++}
 }
 for(const w of worlds){assert.ok(w.open>200,w.id+' '+w.open);assert.ok(w.moved>0,w.id)}
 assert.equal(groundLayoutKey(),before,'other users of the ground keep theirs')
})
