import test from 'node:test'
import assert from 'node:assert/strict'
import {bridgeHalf,bridgeTop,bedUnder,iceBridge} from '../../../src/world/expedition/ice-bridge.ts'
import {advance,ground,walkingGround} from '../../../src/world/travel/journey.ts'
import {islandTrees,treeBlocked} from '../../../src/world/land/island-trees.ts'
import {retreatBlocked,retreatSites} from '../../../src/world/travel/retreat-sites.ts'
import {skylineBlocked,skylineSite} from '../../../src/world/sky/skyline.ts'

const seeds=Array.from({length:14},(_,i)=>i)
test('the ice bridge can be walked from bank to bank and back without a jump, clear of trees and buildings',()=>{
 for(const seed of seeds){
  const b=iceBridge(seed),trees=islandTrees('ice',seed),sites=retreatSites('ice',seed),mark=skylineSite('ice',seed)
  const blocked=(x,z)=>treeBlocked(trees,x,z)||retreatBlocked(sites,x,z)||skylineBlocked(mark,x,z)
  const lane=[0,.8,-.8,1.5,-1.5].find(o=>{for(let x=b.west-7.5;x<=b.east+7.5;x+=.25)if(blocked(x,b.z+o))return false;return true})
  assert.notEqual(lane,undefined,'open lane '+seed)
  for(const way of [1,-1]){
   let p={x:way>0?b.west-7.5:b.east+7.5,z:b.z+lane},y=walkingGround('ice',seed,p.x,p.z);const goal=way>0?b.east+7.5:b.west-7.5
   assert.notEqual(y,null)
   for(let i=0;i<500&&(goal-p.x)*way>0;i++){
    const q=advance('ice',seed,p.x,p.z,way,0,.05,blocked)
    assert.ok(Math.abs(q.y-y)<.25,'step '+seed+' '+q.x+' '+(q.y-y));p=q;y=q.y
   }
   assert.ok((goal-p.x)*way<=0,'reaches the other bank '+seed)
  }
 }
})
test('nobody steps off its side over the water, and it clears the water with both feet on the banks',()=>{
 for(const seed of seeds){
  const b=iceBridge(seed),mid=(b.west+b.east)/2
  for(const s of [-1,1])assert.equal(advance('ice',seed,mid,b.z+s*(bridgeHalf-.05),0,s,.05).z,b.z+s*(bridgeHalf-.05))
  assert.ok(bridgeTop(b,mid)>.6)
  for(const x of [b.west,b.east])assert.ok(Math.abs(Math.max(bedUnder(seed,x,b.z-bridgeHalf),bedUnder(seed,x,b.z),bedUnder(seed,x,b.z+bridgeHalf))-bridgeTop(b,x))<.3)
  assert.equal(ground('ice',seed,mid,b.z),null)
 }
})
