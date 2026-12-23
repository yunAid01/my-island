import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Matrix4,Vector3,Box3} from 'three'
import {aquarium} from '../../src/render/aquarium.ts'
import {trophy} from '../../src/render/trophy.ts'
import {angling} from '../../src/render/angling.ts'
import {fishingPool} from '../../src/render/pond.ts'
import {basins,fryAt} from '../../src/world/basins.ts'
import {fish} from '../../src/world/fishing.ts'

test('a donated school turns in depth without mirroring or crossing the glass',()=>{
 const scene=new Scene(),step=aquarium(scene,0,0,0)
 const cloud=scene.getObjectByName('aquarium-current')
 assert.ok(cloud?.isInstancedMesh)
 const lanes=scene.getObjectByName('aquarium-school')
 const m=new Matrix4(),p=new Vector3(),heading=new Vector3(1,0,0)
 const specimens=fish.slice(0,8)
 let through=false
 const bounds=new Box3()
 for(let i=0;i<=240;i++){
  step(i/24,specimens)
  assert.equal(cloud.count,cloud.instanceMatrix.count)
  for(let j=0;j<cloud.count;j++){
   cloud.getMatrixAt(j,m)
   assert.ok(m.determinant()>0)
   p.setFromMatrixPosition(m)
   assert.ok(Math.abs(p.x)<1.75&&p.y>.53&&p.y<2.61&&p.z>1.19&&p.z<2.03)
  }
  for(const [j,body] of lanes.children.entries()){
   assert.equal(body.userData.species,specimens[j].name)
   assert.ok(body.visible&&body.getObjectByName('specimen-skin'))
   body.updateMatrixWorld(true)
   assert.ok(body.matrix.determinant()>0)
   if(i%5===0){
    bounds.setFromObject(body).applyMatrix4(lanes.matrixWorld.clone().invert())
    const {min,max}=bounds
    assert.ok(min.x>-1.75&&max.x<1.75&&min.y>.53&&max.y<2.61&&min.z>1.19&&max.z<2.03,JSON.stringify({name:body.userData.species,...bounds}))
   }
   if(j)continue
   const d=new Vector3(-1,0,0).transformDirection(body.matrix)
   assert.ok(d.dot(heading)>.94)
   if(Math.abs(d.z)>.92)through=true
   heading.copy(d)
  }
 }
 assert.ok(through)
 step(12,[])
 assert.equal(cloud.count,22)
 assert.ok(lanes.children.every(part=>!part.visible))
})

test('exterior display shows the donated species even when two fish have the same pigment',()=>{
 const scene=new Scene(),step=aquarium(scene,0,0,0)
 const stock=['귤빛돔','이끼메기'].map(name=>fish.find(f=>f.name===name))
 assert.equal(stock[0].color,stock[1].color)
 step(1,stock)
 const rack=scene.getObjectByName('aquarium-school')
 assert.deepEqual(rack.children.filter(c=>c.visible).map(c=>c.userData.species),stock.map(f=>f.name))
 const skins=rack.children.slice(0,2).map(c=>c.getObjectByName('specimen-skin'))
 assert.notDeepEqual(skins[0].geometry.getAttribute('position').array,skins[1].geometry.getAttribute('position').array)
 const seen=new Set()
 let previous=[]
 for(let t=0;t<3*fish.length;t+=3){
  step(t,fish)
  const present=rack.children.filter(c=>c.visible).map(c=>c.userData.species)
  assert.equal(new Set(present).size,8)
  if(t)assert.equal(previous.filter(name=>present.includes(name)).length,7)
  previous=present
  for(const body of rack.children){
   assert.equal(body.getObjectByName('specimen-skin').parent.name,body.userData.species)
   assert.equal(body.children.length,1)
  }
  present.forEach(name=>seen.add(name))
 }
 assert.equal(seen.size,fish.length)
})

test('scooping still uses the visible pond silhouettes despite independent fin beats',()=>{
 for(const basin of basins.filter(b=>b.shallow)){
  const scene=new Scene(),tick=fishingPool(scene,basin.id)
  const shoal=scene.getObjectByName('pond-fry-shallows')
  assert.ok(shoal?.isInstancedMesh)
  const m=new Matrix4(),p=new Vector3()
  for(const t of [0,.29,14.25,137]){
   tick(t)
   for(let i=0;i<6;i++){
    const f=fryAt(basin,i,t)
    shoal.getMatrixAt(i*5,m)
    p.setFromMatrixPosition(m)
    assert.ok(Math.hypot(p.x-f.x,p.z-f.z)<1e-5)
   }
  }
 }
})

test('all fish preserve the mouth anchor as Blender body stations flex',()=>{
 const parent=new Group(),show=trophy(parent)
 for(const f of fish){
  for(const t of [0,.23,.8,1.7]){
   const mouth=show(f.name,f.color,t)
   parent.updateMatrixWorld(true)
   const visible=parent.children.filter(c=>c.visible)
   assert.equal(visible.length,1)
   const skin=visible[0].getObjectByName('specimen-skin')
   const v=new Vector3().fromBufferAttribute(skin.geometry.attributes.position,8)
   assert.ok(skin.localToWorld(v).distanceTo(mouth)<1e-5)
   assert.ok(skin.geometry.attributes.normal.array.every(Number.isFinite))
  }
 }
 show('잿빛장어',0xeeeeee,0)
 const eel=parent.children.find(c=>c.visible)
 const fin=eel.getObjectByName('caudal-fin'),before=fin.position.clone()
 show('잿빛장어',0xeeeeee,.12)
 assert.ok(before.distanceTo(fin.position)>.01)
})

test('the fishing line stays on the mouth until the hands take the catch',()=>{
 const scene=new Scene(),rod=angling(scene),actor=new Group()
 for(const t of [.07,.27,.58,.77,.799]){
  rod(actor,'caught',t,.2,0x53aa8c,3.1,'오로라가오리')
  scene.updateMatrixWorld(true)
  const line=scene.getObjectByName('rod-line'),m=new Matrix4()
  line.getMatrixAt(line.count-1,m)
  const end=new Vector3(0,.5,0).applyMatrix4(m).applyMatrix4(line.matrixWorld)
  const skin=scene.getObjectByName('specimen-skin')
  const lip=skin.localToWorld(new Vector3().fromBufferAttribute(skin.geometry.attributes.position,8))
  assert.ok(lip.distanceTo(end)<.003)
 }
})
