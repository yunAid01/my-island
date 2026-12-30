import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Scene} from 'three'
import {monster,braceMonster} from '../../src/render/monsters/monster.ts'
import {hollow} from '../../src/render/monsters/hollow.ts'
import {ids} from '../../src/world/land/terrain.ts'

test('the field supplies a bespoke third opponent, independent of the guard and flier',()=>{
 const bodies=new Set()
 for(const id of ids.slice(1)){
  const scene=new Scene(),battle=hollow(id,0,'sword',{scene,x:0,y:0,z:0})
  for(const group of ['guard','flier','chief']){
   const actor=scene.getObjectByName('hollow-'+group)
   const geo=actor.getObjectByName('torso').geometry
   bodies.add(geo.getAttribute('position').array.join())
   if(group==='chief'){
    assert.ok(actor.getObjectByName('monster-circlet'),id)
    assert.ok(actor.getObjectByName('monster-tail'),id)
   }
  }
  battle.dispose()
 }
 assert.equal(bodies.size,24)
})

test('articulated creature parts share immutable buffers and keep body contact through recoil',()=>{
 for(const id of ids)for(const wave of [0,1,2]){
  const root=new Group(),other=new Group()
  const walk=monster(root,id,wave)
  monster(other,id,wave)
  const part=wave===1?'monster-wing-l':'monster-hand-l'
  const joint=root.getObjectByName(part)
  assert.ok(joint?.isMesh,part+' '+id)
  assert.equal(joint.geometry,other.getObjectByName(part).geometry)
  assert.ok(root.getObjectByName('monster-mask').geometry.attributes.color.count>64)
  let draws=0,triangles=0
  root.traverse(m=>{
   if(!m.isMesh)return
   draws++
   triangles+=(m.geometry.index?.count??m.geometry.getAttribute('position').count)/3
  })
  assert.ok(draws<=16&&triangles<12600,id+' '+wave+' '+draws+' '+triangles)
  const sample=new Set()
  for(let i=0;i<48;i++){
   if(i===11)braceMonster(root)
   root.position.y=walk(i/29,.94+i*.06)
   const bounds=new Box3().setFromObject(root,true)
   sample.add(joint.rotation.x.toFixed(3))
   assert.ok(Number.isFinite(bounds.max.y)&&bounds.max.y<3.7,id+' '+wave)
   assert.ok(wave===1?bounds.min.y>.04:Math.abs(bounds.min.y)<.019,id+' '+wave+' '+bounds.min.y)
  }
  assert.ok(sample.size>5)
 }
})

test('the forge golem carries separate hammer fists and both dragons spread jointed sails',()=>{
 const golem=new Group()
 monster(golem,'lava',0)
 const fist=golem.getObjectByName('monster-hand-r')
 assert.ok(new Box3().setFromObject(fist).getSize(fist.position.clone()).x>.35)
 for(const id of ['lava','sky']){
  const dragon=new Group(),step=monster(dragon,id,2)
  const sails=['l','r'].map(side=>dragon.getObjectByName('monster-wing-'+side))
  step(.05,.12)
  const tail=dragon.getObjectByName('monster-tail')
  const angle=tail.rotation.y,fold=sails[0].rotation.z
  step(.55,.12)
  assert.ok(Math.abs(tail.rotation.y-angle)>.04)
  assert.ok(Math.abs(sails[0].rotation.z-fold)>.05)
  assert.equal(sails[0].rotation.z,-sails[1].rotation.z)
 }
})
