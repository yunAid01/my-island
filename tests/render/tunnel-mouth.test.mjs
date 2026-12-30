import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {tunnelMouth} from '../../src/render/island-rail/portal.ts'
import {mouthBlocked,mouths,nearMouth} from '../../src/world/island-rail/mouth.ts'
import {railScale} from '../../src/world/island-rail/size.ts'
import {homeHeight,railLevel} from '../../src/world/homes/home.ts'
import {rise,span} from '../../src/world/harbor/harbor.ts'
import {freeGround} from '../../src/world/plaza/village-decor.ts'

test('no earth of the bank stands in the dark of either arch',()=>{
 for(const m of mouths)for(let u=-1.6;u<=1.6;u+=.2)for(let v=-.74;v<=.4;v+=.19){
  const a=u*railScale,b=v*railScale,x=m.x+a*Math.cos(m.yaw)+b*Math.sin(m.yaw),z=m.z-a*Math.sin(m.yaw)+b*Math.cos(m.yaw)
  assert.ok(homeHeight(x/span,z/span)*rise<railLevel(m.s)+.12,[u,v].join())
 }
})
test('the boulders rest on the ground, stop walkers and leave the line free',()=>{
 for(const seed of [5,6]){
  const root=tunnelMouth(seed);root.updateMatrixWorld(true)
  const stone=root.getObjectByName('tunnel-stone'),down=new T.Raycaster()
  assert.ok(new T.Box3().setFromObject(stone).min.y<-.2)
  // From below the ground there is stone under every overhang on the flanks.
  for(const x of [-3.3,3.3]){down.set(new T.Vector3(x,-3,-1.2),new T.Vector3(0,1,0));const hit=down.intersectObject(stone)[0]??(()=>{down.set(new T.Vector3(x,8,-1.2),new T.Vector3(0,-1,0));return down.intersectObject(stone)[0]})();assert.ok(hit,'open flank')}
  assert.ok(stone.geometry.getAttribute('position').count/3<16000)
 }
 for(const m of mouths){
  assert.ok(!mouthBlocked(m.x,m.z))
  const x=m.x+4*Math.cos(m.yaw)-2*Math.sin(m.yaw),z=m.z-4*Math.sin(m.yaw)-2*Math.cos(m.yaw)
  assert.ok(mouthBlocked(x,z)&&nearMouth(x,z));assert.ok(!freeGround(Math.round(x),Math.round(z)))
 }
})
