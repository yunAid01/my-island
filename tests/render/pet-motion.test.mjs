import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3,Matrix4} from 'three'
import {walker} from '../../src/render/people/walker.ts'
import {plazaDragon} from '../../src/render/plaza/plaza-dragon.ts'
import {life} from '../../src/render/quests/life.ts'
import {span,rise} from '../../src/world/harbor/harbor.ts'

test('walking pets plant alternating paws, roll their toes, counter-swing their arms and settle',()=>{
 for(const kind of ['tiger','pajamas','curl','wawa']){
  const pet=walker(new Scene(),kind)
  const [left,right,arm]=['left','right','left-arm'].map(name=>pet.root.getObjectByName(name))
  const dt=1/90
  let contacts=0,raised=0
  for(let i=0;i<220;i++){
   const z=left.position.z
   const flat=left.position.y===.103
   pet.move(i*dt,dt,dt)
   if(i>80&&flat&&left.position.y===.103){
    assert.ok(Math.abs((left.position.z-z)*pet.root.scale.x+dt)<.0001)
    contacts++
   }
   if(left.position.y>.15&&Math.abs(left.rotation.x)>.04)raised++
   assert.ok(Math.min(left.position.y,right.position.y)<=.103001)
   if(i===100)assert.ok(Math.abs(arm.rotation.x)>.001)
  }
  assert.ok(contacts>40&&raised>10)
  for(let i=0;i<80;i++)pet.move((i+220)*dt,0,dt)
  for(const paw of [left,right]){
   assert.ok(Math.abs(paw.position.y-.103)<.0001)
   assert.ok(Math.abs(paw.position.z-.046)<.0001)
  }
 }
})

test('the plaza dragon lifts one forepaw and fans its wings while supported by the other three paws',()=>{
 const pet=plazaDragon(new Scene()),foot=pet.root.getObjectByName('front-left'),wing=pet.root.getObjectByName('wing-left')
 let lift=0,spread=0
 for(let i=0;i<160;i++){
  pet.idle(i/20)
  lift=Math.max(lift,foot.position.y)
  spread=Math.max(spread,Math.abs(wing.rotation.z))
  assert.ok(Math.abs(new Box3().setFromObject(pet.root,true).min.y)<.012)
 }
 assert.ok(lift>.16&&spread>.4)
})

test('wildlife stays instanced, with grounded rabbit landings and hinged wings',()=>{
 const scene=new Scene(),animate=life(scene,'home',0)
 scene.scale.set(span,rise,span)
 const find=name=>scene.children.find(m=>m.geometry.name===name)
 assert.ok(scene.children.length<30&&scene.children.every(m=>m.isInstancedMesh))
 const hare=find('hare'),wing=find('wing'),m=new Matrix4()
 let min=Infinity,max=-Infinity,fold=0
 for(let i=0;i<100;i++){
  animate(i*.09)
  hare.getMatrixAt(0,m)
  min=Math.min(min,m.elements[13]*rise)
  max=Math.max(max,m.elements[13]*rise)
  wing.getMatrixAt(0,m)
  fold=Math.max(fold,Math.abs(m.elements[1]*rise))
 }
 assert.ok(max-min>.14&&fold>.12)
 animate(23.2)
 const snapshot=Array.from(wing.instanceMatrix.array)
 animate(1.6)
 animate(23.2)
 assert.deepEqual(Array.from(wing.instanceMatrix.array),snapshot)
})

test('all regional animals have finite articulated transforms',()=>{
 for(const id of ['moon','ice','lava','squirrel','amazon','deep','desert','sky']){
  const scene=new Scene(),animate=life(scene,id,3)
  animate(46105.2)
  for(const mesh of scene.children){
   assert.ok(mesh.isInstancedMesh&&mesh.instanceMatrix.array.every(Number.isFinite))
  }
 }
})
