import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Box3,Vector3} from 'three'
import {islands} from '../../src/world/land/islands.ts'
import {islandForge} from '../../src/render/forge/island-forge.ts'

test('eight smithies fit the lot, with individually sculpted front-window weapon displays',()=>{
 const weapons=new Set()
 for(const id of Object.keys(islands)){
  const lot=new Group()
  const {tick,dispose}=islandForge(lot,id)
  tick(.2,false)
  const bounds=new Box3().setFromObject(lot,true)
  assert.ok(bounds.min.x>=-2.101&&bounds.max.x<=2.101,id)
  assert.ok(bounds.min.z>=-1.301&&bounds.max.z<=1.301,id)
  assert.ok(bounds.min.y>=-.004&&bounds.max.y>=3.25&&bounds.max.y<5,id)
  let draws=0,vertices=0
  lot.traverse(o=>{
   if(!o.isMesh)return
   draws++
   const p=o.geometry.attributes.position
   vertices+=p.count
   assert.ok(p.array.every(Number.isFinite))
  })
  assert.ok(draws<=7&&vertices<39500,id+' draws '+draws+', vertices '+vertices)
  const weapon=lot.getObjectByName('forge-display')
  assert.ok(weapon?.isMesh)
  const box=new Box3().setFromObject(weapon,true)
  assert.ok(box.min.z>.35&&box.max.y-box.min.y>1.2)
  weapons.add(weapon.geometry.attributes.position.array.join())
  dispose()
 }
 assert.equal(weapons.size,8)
})

test('stoking starts at the work signal, hammer lands at the anvil three times, spark flight dies down on release',()=>{
 const lot=new Group(),other=new Group()
 lot.add(other)
 const {tick,dispose}=islandForge(lot,'ice')
 const hammer=lot.getObjectByName('forge-hammer'),bellows=lot.getObjectByName('forge-bellows')
 const sparks=lot.getObjectByName('forge-sparks')
 const heater=lot.getObjectByName('forge-fire')
 const assets=new Set(),released=[]
 lot.traverse(o=>{
  if(o.isMesh){assets.add(o.geometry);assets.add(o.material)}
 })
 for(const a of assets)a.addEventListener('dispose',()=>released.push(a))
 const start=328.42
 tick(start-.3,false)
 const parked=hammer.rotation.z,quiet=bellows.scale.y
 assert.ok(!sparks.visible)
 const heights=[],pumps=[],matrix=new Set(),blazes=new Set()
 let bursts=0
 tick(start,true)
 for(let i=1;i<=180;i++){
  const was=sparks.visible
  tick(start+i/60,true)
  if(sparks.visible&&!was){
   bursts++
   const contact=hammer.localToWorld(new Vector3(.49,-.13,0))
   assert.ok(contact.y>.75&&contact.y<1.11&&Math.abs(contact.x)<.15&&contact.z>.45)
  }
  heights.push(hammer.rotation.z)
  pumps.push(bellows.scale.y)
  blazes.add(heater.scale.y)
  if(sparks.visible)matrix.add(sparks.instanceMatrix.array.join())
 }
 assert.equal(bursts,3)
 assert.ok(Math.max(...heights)-Math.min(...heights)>.82)
 assert.ok(Math.max(...pumps)-Math.min(...pumps)>.31)
 assert.ok(matrix.size>18&&blazes.size>15)
 tick(start+3.1,false)
 assert.ok(!sparks.visible)
 assert.equal(hammer.rotation.z,parked)
 assert.equal(bellows.scale.y,quiet)
 dispose();dispose()
 assert.deepEqual(lot.children,[other])
 assert.equal(released.length,assets.size)
 assert.equal(new Set(released).size,assets.size)
})
