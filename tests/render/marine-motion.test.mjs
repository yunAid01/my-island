import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Matrix4,Vector3} from 'three'
import {trophy} from '../../src/render/shops/trophy.ts'
import {angling} from '../../src/render/fishing/angling/angling.ts'
import {fishingPool} from '../../src/render/sea/pond.ts'
import {basins,fryAt} from '../../src/world/land/basins.ts'
import {fish} from '../../src/world/fishing/catalog/fishing.ts'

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
