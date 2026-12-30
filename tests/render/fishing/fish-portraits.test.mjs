import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {fish} from '../../../src/world/fishing/catalog/fishing.ts'
import {trophy} from '../../../src/render/shops/trophy.ts'

test('all catches have distinct family-scaled silhouettes, individual markings and finite swimming poses',()=>{
 const root=new Group(),pose=trophy(root)
 const bodies=new Set(),patterns=new Set(),motion=new Set()
 for(const f of fish){
  pose(f.name,f.color,0)
  const skin=root.getObjectByName('specimen-skin')
  const coords=skin.geometry.attributes.position.array
  bodies.add(Array.from(coords.slice(16*3,16*3*6),n=>n.toFixed(4)).join())
  const tex=skin.material.map
  assert.ok(tex?.isDataTexture&&tex.image.width>=96,f.name)
  patterns.add(Buffer.from(tex.image.data).toString('base64'))
  const rest=coords.slice()
  pose(f.name,f.color,.147)
  assert.ok(coords.every(Number.isFinite))
  motion.add(Array.from(coords,(x,i)=>(x-rest[i]).toFixed(4)).join())
  root.updateMatrixWorld(true)
  let calls=0
  root.traverseVisible(part=>{
   if(!part.isMesh)return
   calls++
   assert.ok(part.matrixWorld.elements.every(Number.isFinite),f.name)
   assert.ok(part.geometry.attributes.position.array.every(Number.isFinite),f.name)
  })
  assert.ok(calls<=6,f.name)
 }
 assert.equal(bodies.size,fish.length)
 assert.equal(patterns.size,fish.length)
 assert.equal(motion.size,fish.length)
})

test('repeated previews share art but swim independently and release old dynamic buffers',()=>{
 const a=new Group(),b=new Group(),first=trophy(a),second=trophy(b)
 const draw=(show,f,t)=>show(f.name,f.color,t)
 draw(first,fish[7],.25)
 draw(second,fish[7],1)
 const skin=a.getObjectByName('specimen-skin'),other=b.getObjectByName('specimen-skin')
 assert.equal(skin.material.map,other.material.map)
 assert.notEqual(skin.geometry,other.geometry)
 assert.notDeepEqual(skin.geometry.attributes.position.array,other.geometry.attributes.position.array)
 let disposed=0
 skin.geometry.addEventListener('dispose',()=>disposed++)
 for(const f of fish)draw(first,f,0)
 assert.equal(disposed,1)
 assert.equal(a.children.length,1)
 assert.ok(b.getObjectByName('caudal-fin').children.length)
})
