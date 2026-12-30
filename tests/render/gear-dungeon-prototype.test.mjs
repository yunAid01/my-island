import {test} from 'node:test'
import {strict as a} from 'node:assert'
import * as T from 'three'
import {gearModel} from '../../src/render/gear-dungeon/gear-model.ts'
import {dungeonModel} from '../../src/render/gear-dungeon/dungeon-model.ts'
import {islandIds,gearKinds} from '../../src/world/gear-dungeon/gear.ts'
import {createRun} from '../../src/world/gear-dungeon/run.ts'
test('120 game-prop model variants and 8 layered dungeon dioramas produce finite 3D bounds',()=>{
 const scene=new T.Scene()
 for(const island of islandIds)for(const kind of gearKinds){
  let low
  for(const tier of [1,5,10]){
   const m=gearModel(scene,{island,kind,tier}),b=new T.Box3().setFromObject(m)
   a(Number.isFinite(b.max.y)&&b.max.y>2.5);a(b.min.y>-.35)
   const v=b.getSize(new T.Vector3())
   if(tier===1)low=v;else if(tier===10)a(v.x>low.x||v.y!==low.y)
   scene.remove(m)
  }
 }
 for(const island of islandIds){const m=dungeonModel(scene,island);m.sync(createRun('test',island,['a','b']))
  const b=new T.Box3().setFromObject(m.group);a(b.max.y>1&&b.max.z-b.min.z>12)
  scene.remove(m.group)
 }
})
