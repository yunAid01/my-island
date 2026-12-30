import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3} from 'three'
import {monster,braceMonster} from '../../src/render/monsters/monster.ts'

test('fore and hind feet span the chest and hips and alternate diagonally',()=>{
 for(const [id,n,rank] of [['ice',0],['sky',0,'heavy'],['desert',0],['ice',2],['amazon',2]]){
  const root=new Group(),step=monster(root,id,n,1,rank)
  const rear=root.children.filter(m=>m.name==='monster-paw')
  const fore=root.children.filter(m=>m.name==='monster-forefoot')
  assert.equal(fore.length,2,id)
  const floor=p=>new Box3().setFromObject(p,true).min.y
  for(let i=0;i<54;i++){
   if(i===17)braceMonster(root)
   step(i/20,1.2)
   assert.ok(fore[0].position.z>rear[0].position.z+.15)
   assert.ok(Math.abs(floor(fore[0])-floor(rear[1]))<.001)
   assert.ok(Math.abs(Math.min(...fore.map(floor)))<.001)
  }
 }
})

test('the whale glides on its fins and the scarab has a third pair of legs',()=>{
 const whale=new Group(),beetle=new Group()
 monster(whale,'deep',2)(.2,0)
 assert.ok(whale.getObjectByName('monster-fluke'))
 assert.equal(whale.getObjectByName('monster-paw'),undefined)
 monster(beetle,'desert',2)(.2,0)
 assert.equal(beetle.children.filter(c=>c.name==='monster-tarsus').length,6)
})

test('the surface grain follows the skin while glass eyes keep a clear reflection',()=>{
 const root=new Group(),other=new Group()
 monster(root,'ice',2)
 monster(other,'ice',2)
 const skin=root.getObjectByName('torso'),eyes=root.getObjectByName('monster-eyes')
 assert.equal(skin.geometry.attributes.uv.count,skin.geometry.attributes.position.count)
 assert.ok(skin.material.map?.isDataTexture)
 assert.equal(skin.material.map,other.getObjectByName('monster-mask').material.map)
 assert.equal(eyes.material.map,null)
 assert.ok(eyes.material.roughness<skin.material.roughness)
})
