import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {residents} from '../../../src/world/residents/roster/neighbors.ts'
import {neighborModel} from '../../../src/render/residents/visual/neighbor-model.ts'
import {residentHome} from '../../../src/render/residents/home/resident-home.ts'

test('each resident has a furnished home, a passable entrance and a separate host position',()=>{
 const island=new Scene(),styles=new Set()
 for(const [spec] of residents){
  const home=residentHome(spec.id),host=neighborModel(island,spec)
  const {root,plan}=home
  assert.ok(plan.clear(0,plan.entry))
  assert.ok(plan.clear(0,0))
  const display=root.getObjectByName('keepsake-'+spec.id)
  assert.ok(display?.children.length>2)
  styles.add(home.theme)
  host.root.position.set(3,.24,8)
  host.root.rotation.y=-.51
  const old=host.root.position.clone(),orientation=host.root.quaternion.clone()
  const visitor=new Vector3(0,0,plan.entry)
  const stay=home.welcome(host)
  assert.equal(host.root.parent,root)
  assert.ok(!stay.clear(host.root.position.x,host.root.position.z))
  assert.ok(stay.clear(visitor.x,visitor.z))
  assert.ok(!stay.clear(plan.bed.x,plan.bed.z))
  stay.tick(1.1,visitor)
  root.updateMatrixWorld()
  root.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)))
  stay.leave()
  assert.equal(host.root.parent,island)
  assert.deepEqual(host.root.position,old)
  assert.ok(host.root.quaternion.equals(orientation))
 }
 assert.equal(styles.size,residents.length)
})
