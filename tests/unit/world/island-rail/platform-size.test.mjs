import test from 'node:test'
import assert from 'node:assert/strict'
import {deckDepth,deckHeight,nearStop,stops,stopPoint,trackAt} from '../../../../src/world/island-rail/stops.ts'
import {onPlatform,railFloor,stationBlocked,deckLevel} from '../../../../src/world/island-rail/footing.ts'
import {railScale} from '../../../../src/world/island-rail/size.ts'
import {railNear} from '../../../../src/world/island-rail/line.ts'
import {capeTrees} from '../../../../src/world/homestead/cape-trees.ts'
import {walkingGround} from '../../../../src/world/travel/journey.ts'

test('five bigger platforms retain the train gauge, boarding height and usable end steps',()=>{
 const scale=1.35*1.5
 assert.equal(railScale,1.35)
 assert.equal(trackAt,1.55*railScale)
 assert.equal(deckHeight,.62*railScale)
 assert.ok(Math.abs(deckDepth-5.1*scale)<1e-6)
 for(const [i,s] of stops.entries()){
  assert.equal(s.half,(s.id==='gather'?6.5:5.5)*scale)
  for(const sign of [-1,1]){
   const walk=stopPoint(s,sign*(s.half-.7),-1.9*scale)
   assert.equal(onPlatform(walk.x,walk.z),i)
   assert.equal(railFloor(walk.x,walk.z),deckLevel(s))
   for(let j=0;j<=20;j++){
    const p=stopPoint(s,sign*(s.half+scale*(j/10-.4)),-1.9*scale)
    assert.ok(!stationBlocked(p.x,p.z)&&walkingGround('home',0,p.x,p.z)!==null,s.id+' step '+sign+' '+j)
   }
   for(let j=0;j<=20;j++){
    const p=stopPoint(s,sign*s.half*j/20,0)
    assert.ok(Math.abs(railNear(p.x,p.z).d-trackAt)<.42,s.id+' edge '+j)
   }
  }
 }
})

test('the meadow trees leave headroom around the station buildings',()=>{
 const overhang=capeTrees.filter(p=>nearStop(p.x,p.z,2))
 assert.deepEqual(overhang,[])
})
