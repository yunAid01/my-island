import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Scene,Vector3} from 'three'
import {ids} from '../../src/world/land/terrain.ts'
import {monster,braceMonster} from '../../src/render/monsters/monster.ts'
import {ride} from '../../src/render/vehicles/ride.ts'

test('the first hammer stroke has a wind-up, contact and recovery independent of login time',()=>{
 for(const id of ids)for(const variant of [0,1]){
  const root=new Group(),walk=monster(root,id,variant)
  const time=1800000000
  const sample=age=>{
   root.position.y=walk(time+age,2.4+.55*age)
   root.updateMatrixWorld(true)
   if(variant===0){
    const soles=root.children.filter(o=>o.name==='monster-paw')
    assert.equal(soles.length,2)
    const bottom=Math.min(...soles.map(o=>new Box3().setFromObject(o,true).min.y))
    assert.ok(Math.abs(bottom)<.002,id+' ground contact')
   }
   return root.getObjectByName('torso').parent.position.z
  }
  sample(0)
  braceMonster(root)
  assert.ok(sample(.19)>0,id+' anticipates contact')
  assert.ok(sample(.34)<-.07,id+' recoils')
  assert.ok(Math.abs(sample(.8))<1e-7,id+' recovers')
 }
})

test('talons and paws share a landing plane and tuck away from the deck without moving either saddle',()=>{
 const heads=new Set()
 for(const id of ['ice','lava','squirrel']){
  const vehicle=ride(new Scene(),id),root=vehicle.root
  const soles=[]
  root.traverse(node=>{if(node.name==='mount-foot')soles.push(node)})
  assert.equal(soles.length,id==='ice'?2:4)
  const seats=root.children.filter(node=>node.name==='seat')
  const positions=seats.map(node=>node.getWorldPosition(new Vector3()))
  const low=()=>soles.map(foot=>new Box3().setFromObject(foot,true).min.y)
  root.userData.berthed=true
  vehicle.flap(0)
  root.updateMatrixWorld(true)
  const rest=low()
  assert.ok(Math.max(...rest)-Math.min(...rest)<.005,id+' level feet')
  root.userData.berthed=false
  vehicle.flap(.84)
  root.updateMatrixWorld(true)
  assert.ok(low().every((y,i)=>y>rest[i]+.05),id+' tucks feet')
  seats.forEach((seat,i)=>assert.ok(seat.getWorldPosition(new Vector3()).distanceTo(positions[i])<1e-6))
  heads.add(root.getObjectByName('mount-head').rotation.z.toFixed(4))
 }
 assert.equal(heads.size,3)
})
