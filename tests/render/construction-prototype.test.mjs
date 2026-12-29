import {test} from 'node:test'
import {strict as a} from 'node:assert'
import * as T from 'three'
import {facility,cottage,scaffold} from '../../src/render/construction-prototype/facilities.ts'
import {itemModel} from '../../src/render/construction-prototype/kit.ts'
import {items,projects} from '../../src/world/construction/catalog.ts'
test('all catalog variants generate finite grounded 3D bounds',()=>{
 const scene=new T.Scene()
 for(const k of Object.keys(projects)){
  const model=facility(scene,k),b=new T.Box3().setFromObject(model)
  a(Number.isFinite(b.max.y)&&b.max.y>.2,k);a(b.min.y>=-1.5,k);scene.remove(model)
 }
 for(const k of Object.keys(items)){
  const model=itemModel(scene,k),b=new T.Box3().setFromObject(model)
  a(Number.isFinite(b.max.y)&&b.max.y>0,k);a(b.min.y>=-1.3,k);scene.remove(model)
 }
 const low=new T.Box3().setFromObject(cottage(scene,0)),high=new T.Box3().setFromObject(cottage(scene,3))
 a(high.max.x>low.max.x);a(high.max.y>low.max.y)
 a(new T.Box3().setFromObject(scaffold(scene)).max.y>3)
})
