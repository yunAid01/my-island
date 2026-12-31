import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {botta} from '../../../src/render/residents/botta/botta.ts'

test('four independent hosts occupy permanent cottages and greet visitors at their own stalls',()=>{
 const scene=new Scene(),village=botta(scene)
 assert.equal(village.residents.length,4)
 const labels=new Set()
 for(const [i,person] of village.residents.entries()){
  const p=new Vector3(person.spot.x,0,person.spot.z)
  const action=village.tick(p,true,1)
  labels.add(action.label)
  assert.equal(action.run,person.meet)
  assert.ok(scene.getObjectByName('botta-house-'+person.id))
  const head=scene.getObjectByName('botta-'+person.id)
  assert.ok(head)
  const center=head.getWorldPosition(new Vector3())
  assert.ok(Math.abs(center.x-person.spot.x)<.4)
  assert.ok(center.z<person.spot.z)
  assert.equal(village.tick(p,true,2).run,person.meet)
  assert.notDeepEqual(head.getWorldPosition(new Vector3()).toArray(),center.toArray())
 }
 assert.equal(labels.size,4)
 assert.equal(village.tick(new Vector3(village.spot.x,0,village.spot.z+20),true),undefined)
 assert.ok(scene.getObjectByName('botta-village').visible)
 village.tick(new Vector3(0,0,0),false)
 assert.ok(!scene.getObjectByName('botta-village').visible)
})
