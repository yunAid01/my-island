import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {friend} from '../../src/render/people/friends.ts'
import {workDuration,validHarvestCrop} from '../../src/world/farming/farm-motion.ts'
function worker(){
 const actor=friend(new Scene(),false)
 const find=name=>actor.root.getObjectByName(name)
 function pose(action,t,crop){
  actor.animate(t,0,false)
  actor.work(action,t,crop)
  actor.root.updateMatrixWorld(true)
 }
 return {pose,find}
}
test('three shovel strokes each return to the soil and launch fresh clods',()=>{
 const {pose,find}=worker()
 const tip=()=>find('working-shovel').localToWorld(new Vector3(0,0,1.22))
 for(const t of [.9,1.8,2.7]){
  pose('dig',t-.27)
  assert.ok(tip().y>.64)
  pose('dig',t)
  assert.ok(Math.abs(tip().y-.18)<.115)
  pose('dig',t+.13)
  assert.ok(find('soil-clod').visible&&find('soil-clod').position.y>.35)
  pose('dig',t+.4)
  assert.ok(tip().y>.48)
 }
 assert.ok(workDuration('dig')>3.1)
 assert.equal(workDuration('chop'),1.65)
 assert.equal(workDuration('build'),1.65)
})
test('each crop enters the basket separately and replaying a frame does not spawn more produce',()=>{
 const {pose,find}=worker()
 for(let crop=0;crop<7;crop++){
  assert.ok(validHarvestCrop(crop))
  for(const [i,at] of [.9,1.8,2.7].entries()){
   pose('harvest',at+.27,crop)
   const item=find('picked-'+i)
   const midway=item.position.clone()
   pose('harvest',at+.58,crop)
   const basket=find('farm-pod')
   for(let j=0;j<3;j++){
    const p=find('picked-'+j)
    assert.equal(p.visible,true)
    assert.equal(p.position.distanceTo(basket.position)<.48,j<=i)
   }
   pose('harvest',at+.27,crop)
   assert.ok(item.position.distanceTo(midway)<1e-6)
  }
  pose('water',.3)
  assert.ok(!find('picked-0').visible)
 }
 for(const bad of [-1,7,.5,Infinity,null])assert.equal(validHarvestCrop(bad),false)
})
