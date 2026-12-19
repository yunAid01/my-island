import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import {ids} from '../../src/world/terrain.ts'
import {rareAnimal} from '../../src/render/rare.ts'
test('rare species have different shapes, rays are wider than foxes and foxes have pointed ears',()=>{
 const profiles=new Map()
 for(const id of ids){
  const g=new Group()
  rareAnimal(g,id)
  const box=new Box3().setFromObject(g)
  const size=box.getSize(new Vector3())
  profiles.set(id,size)
  if(id==='ice')assert.ok(g.children.filter(o=>o.geometry.type==='ConeGeometry').length>=2)
 }
 assert.ok(profiles.get('deep').x>profiles.get('ice').x)
 assert.ok(profiles.get('sky').z>profiles.get('home').z)
})
