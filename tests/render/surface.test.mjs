import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Scene} from 'three'
import {tailored,shell} from '../../src/render/wardrobe/tailoring.ts'
import {walker} from '../../src/render/people/walker.ts'
import {petForms} from '../../src/render/pets/pet-forms.ts'
import {monster} from '../../src/render/monsters/monster.ts'
import {life} from '../../src/render/quests/life.ts'
import {anatomy} from '../../src/render/people/anatomy.ts'

function shaded(m){
 const {position,color}=m.geometry.attributes
 assert.equal(m.material.vertexColors,true)
 assert.equal(color.count,position.count)
 assert.ok(color.normalized && color.array instanceof Uint8Array)
 assert.ok(Math.max(...color.array)-Math.min(...color.array)>40)
}

test('knit, leather and hair share their own finishes without dyeing skin or the Blender source',()=>{
 const get=name=>tailored(new Group(),name,0xf0dcc0,0,0,0,1,1,1)
 const shirt=get('shirt'),other=get('shirt'),hair=get('part'),boot=get('shoe')
 for(const m of [shirt,hair,boot])shaded(m)
 assert.equal(shirt.geometry,other.geometry)
 assert.equal(shirt.material,other.material)
 assert.ok(shirt.material.map.generateMipmaps)
 assert.ok(boot.material.roughness<shirt.material.roughness)
 assert.equal(get('ear').material.map,null)
 assert.equal(shell('shirt').getAttribute('color'),undefined)
})

test('pets retain the same groom and silhouette when blinking and running',()=>{
 for(const kind of ['pajamas','curl','tiger','wawa']){
  const pet=walker(new Scene(),kind)
  const face=pet.root.getObjectByName('portrait'),fur=face.geometry
  shaded(face)
  shaded(pet.root.getObjectByName('left'))
  pet.move(2.62,.01,.016)
  assert.equal(face.geometry,fur)
  shaded(face)
 }
 assert.equal(petForms.paw.getAttribute('color'),undefined)
})

test('regional monsters and wildlife receive distinct finishes without extra wildlife batches',()=>{
 const torso=id=>{
  const root=new Group()
  monster(root,id,0)
  return root.getObjectByName('torso')
 }
 const ice=torso('ice'),lava=torso('lava')
 shaded(ice);shaded(lava)
 assert.ok(ice.material.roughness<lava.material.roughness)
 const scene=new Scene()
 life(scene,'home',0)
 const hare=scene.children.find(m=>m.geometry.name==='hare')
 shaded(hare)
 assert.ok(hare.instanceColor && hare.userData.owned)
 assert.equal(anatomy('hare').getAttribute('color'),undefined)
 assert.equal(new Set(scene.children.map(m=>m.geometry.name)).size,scene.children.length)
})

test('both dragon rigs share a glazed coat and feather finish while the eyes keep their ink',async()=>{
 const {companion}=await import('../../src/render/pets/companion.ts')
 const {plazaDragon}=await import('../../src/render/plaza/plaza-dragon.ts')
 const models=[companion(new Scene(),true),plazaDragon(new Scene())]
 const coats=models.map(({root})=>{
  const parts=[]
  root.traverse(o=>{if(o.isMesh)parts.push(o)})
  const wing=parts.find(m=>m.geometry.name==='wing')
  const coat=parts.find(m=>m.material.name.startsWith('glaze:'))
  shaded(wing);shaded(coat)
  assert.equal(parts.find(m=>m.geometry.name==='eye').material.vertexColors,false)
  return coat.material
 })
 assert.equal(coats[0],coats[1])
})
