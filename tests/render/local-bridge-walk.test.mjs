import {test} from 'node:test'
import assert from 'node:assert/strict'
import {advance,walkingGround} from '../../src/world/travel/journey.ts'
import {planBridge,bridgeFloor,linkSurvey} from '../../src/world/vehicles/custom-links.ts'
test('existing directional walking crosses the validated actual terrain bridge only with local overlay',()=>{
 const region='amazon',seed=0,x=-51,z=-24,result=planBridge(linkSurvey(region,seed),{x,z},{x:-5,z},1.3,'timber')
 assert.ok(result.ok)
 let base={x,z,y:walkingGround(region,seed,x,z)},local={...base}
 for(let i=0;i<170;i++){
  base=advance(region,seed,base.x,base.z,1,0,.05)
  local=advance(region,seed,local.x,local.z,1,0,.05,()=>false,(x,z)=>bridgeFloor(result.plan,x,z))
 }
 assert.ok(base.x<local.x-1);assert.ok(local.x>-6)
 const floor=bridgeFloor(result.plan,-25,z);assert.notEqual(floor,null)
})
