import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Vector3} from 'three'
import {bottaCenter} from '../../src/world/botta-village.ts'
import {botta} from '../../src/render/residents/botta/botta.ts'

test('four hosts leave the stalls, bend rigid arms, and can be met on the path',()=>{
 const scene=new Scene(),market=botta(scene),visitor=new Vector3(bottaCenter.x,0,bottaCenter.z+10)
 const found=new Set()
 for(let j=0;j<215;j++){
  market.tick(visitor,true,j/5)
  for(const person of market.residents){
   const portrait=scene.getObjectByName('botta-'+person.id)
   const actor=portrait.parent
   const body=actor.children.find(part=>part.isSkinnedMesh)
   assert.ok(body?.skeleton.bones.length>=5)
   if(actor.position.z>person.counter+2.6&&!found.has(person.id)){
    const near=actor.position.clone()
    near.z+=1.55
    const action=market.tick(near,true,j/5)
    assert.equal(action.run,person.meet)
    found.add(person.id)
   }
  }
 }
 assert.equal(found.size,4)
})
