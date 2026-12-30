import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Vector3} from 'three'
import {ids} from '../../src/world/land/terrain.ts'
import {rareAnimal} from '../../src/render/forge/rare.ts'
test('rare species have different shapes, rays are wider than foxes and foxes have pointed ears',()=>{
 const profiles=new Map()
 for(const id of ids){
  const g=new Group()
  rareAnimal(g,id)
  const box=new Box3().setFromObject(g)
  const size=box.getSize(new Vector3())
  profiles.set(id,size)
  if(id==='ice'){
   const ears=g.children.filter(o=>o.geometry.name==='ear')
   assert.equal(ears.length,4)
   const positions=ears[0].geometry.attributes.position
   const width=(lo,hi)=>{
    const xs=[]
    for(let k=0;k<positions.count;k++){
     const y=positions.getY(k)
     if(y>=lo&&y<=hi)xs.push(positions.getX(k))
    }
    assert.ok(xs.length>0)
    return Math.max(...xs)-Math.min(...xs)
   }
   assert.ok(width(.78,1.01)<width(-.61,.22))
  }
 }
 assert.ok(profiles.get('deep').x>profiles.get('ice').x)
 assert.ok(profiles.get('sky').z>profiles.get('home').z)
})
