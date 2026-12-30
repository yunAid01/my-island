import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {harvestAnimation} from '../../src/render/online/harvest.ts'
import {retreats} from '../../src/world/travel/retreat.ts'
test('each villa crop keeps its own appearance and lands in the basket in three beats',()=>{
 const set=new Group(),basket=new Group()
 basket.position.set(.36,.7,.2)
 const draw=harvestAnimation(set,basket)
 for(const id of Object.keys(retreats)){
  for(const [n,t] of [1.5,2.4,3.05].entries()){
   draw(true,t,id)
   const picks=set.children
   assert.equal(picks.length,3)
   for(const [j,p] of picks.entries()){
    assert.equal(p.children[0].name,'produce-'+id)
    assert.ok(p.children[0].children.length>=3)
    assert.equal(p.position.distanceTo(basket.position)<.4,n===2?j<2:j<=n)
   }
  }
  draw(true,3.29,id)
  assert.ok(set.children.every(p=>p.position.distanceTo(basket.position)<.4))
  draw(false,0)
  assert.ok(set.children.every(p=>!p.visible))
 }
})
