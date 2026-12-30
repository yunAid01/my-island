import test from 'node:test'
import assert from 'node:assert/strict'
import {capes,legacyCapeGap,capeGap,personalCapeContains} from '../src/world/homestead/capes.ts'
import {toSaved,toWorld} from '../src/world/homestead/isle-frame.ts'
import {roadBridges} from '../src/world/homestead/roads.ts'
import {walkingGround} from '../src/world/travel/journey.ts'

test('four personal islands expand outward without losing original dry space or joining each other',()=>{
 for(const [role,c] of capes.entries()){
  let old=0,expanded=0
  for(let x=c.x-65;x<c.x+65;x+=2)for(let z=c.z-95;z<c.z+95;z+=2){
   if(legacyCapeGap(x,z)>4){old+=4;assert.ok(capeGap(x,z)>4)}
   if(capeGap(x,z)>4){
    expanded+=4
    const saved=toSaved(x,z)
    assert.ok(saved)
    assert.deepEqual(toWorld(saved.x,saved.z),{x,z})
   }
   if(personalCapeContains(role,x,z))assert.ok(capes.filter((_,i)=>personalCapeContains(i,x,z)).length===1)
  }
  // Exact areas from the merged #68 coastline on #72, sampled on the same grid.
  assert.deepEqual([old,expanded],[[2448,7176],[2592,6792],[2600,7232],[2332,6740]][role])
  assert.ok(expanded>old*2.6)
  const [x,z]=[[-272,103],[211,76],[-275,-102],[214,-30]][role]
  assert.ok(legacyCapeGap(x,z)<-3)
  assert.ok(personalCapeContains(role,x,z))
  assert.equal(personalCapeContains((role+1)%4,x,z),false)
  assert.notEqual(walkingGround('home',0,x,z),null)
 }
})

test('expansion leaves exact baseline bridge lengths, endpoints and elevations',()=>{
 const result=roadBridges().map(b=>[b.line[0],b.line.at(-1),b.from,b.to,b.length])
 // #72 bridge fixture. The four moved homes must keep their existing decks.
 assert.deepEqual(result,[[[-100.9967,44.247887084925566],[-189.71594374999998,111.46932604585278],0,-0.0004265264044982599,115],[[115.69,45.12332],[208.607568359375,97.55254870191622],-0.32335111867009286,0,109],[[-103.62006,-32.81133225060249],[-189,-89],-0.011371089597910507,-0.27861660887876377,105],[[116.4278222222222,-36.084136651426135],[214,-65],0,0,103]])
})
