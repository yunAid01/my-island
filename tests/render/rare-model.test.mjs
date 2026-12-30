import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3} from 'three'
import {atelierMesh} from '../../src/render/atelier/atelier.ts'
import {rareModel} from '../../src/render/forge/rare-model.ts'

const blades={sword:['lava','amazon','desert','moon'],spear:['ice','sky','deep','squirrel']}

test('island relics use the atelier hand, tip and blade plane, including the back face',()=>{
 const profiles=new Set()
 for(const [kind,ids] of Object.entries(blades)){
  const reference=atelierMesh(kind)
  const reach=new Box3().setFromObject(reference,true)
  for(const id of ids){
   const model=rareModel(id)
   const b=new Box3().setFromObject(model,true)
   assert.ok(Math.abs(b.min.z-reach.min.z)<.002&&Math.abs(b.max.z-reach.max.z)<.002,id)
   assert.ok(b.max.x>.14&&b.min.x<-.14&&b.max.x<.41&&b.min.x>-.41,id)
   assert.ok(Math.abs(b.min.y+b.max.y)<.001&&b.max.y<.146)
   const p=model.getObjectByName('relic-'+id).geometry.attributes.position
   const silhouette=[]
   for(let i=0;i<p.count;i++){
    if(p.getZ(i)>reach.max.z-.001)assert.ok(Math.abs(p.getX(i))<.04,id)
    silhouette.push(p.getX(i),p.getZ(i))
   }
   profiles.add(silhouette.join())
  }
 }
 assert.equal(profiles.size,8)
})

test('repeated equips share both indexed buffers, atelier grip attributes and original metal',()=>{
 for(const [kind,ids] of Object.entries(blades)){
  const base=atelierMesh(kind),indices=base.geometry.index.array.slice()
  for(const id of ids){
   const a=rareModel(id),b=rareModel(id)
   assert.notEqual(a,b)
   assert.equal(a.children.length,2)
   for(const [i,part] of a.children.entries()){
    const geo=part.geometry
    assert.equal(geo,b.children[i].geometry)
    assert.equal(part.material,base.material)
    assert.ok(geo.index.count<8100)
    assert.ok(geo.attributes.normal.array.every(Number.isFinite))
    assert.ok(geo.index.array.every(k=>k<geo.attributes.position.count))
   }
   const grip=a.children[0].geometry
   assert.equal(grip.attributes.position,base.geometry.attributes.position)
   assert.equal(grip,rareModel(ids[0]).children[0].geometry)
   assert.ok(grip.index.count>510)
  }
  assert.deepEqual(base.geometry.index.array,indices)
 }
})

test('the core remains firmly held and the haft binding stays clear of the palm',()=>{
 for(const [kind,ids] of Object.entries(blades)){
  const bands=new Set()
  for(const id of ids){
   const [handle,forge]=rareModel(id).children
   const grip=handle.geometry.attributes.position
   const p=forge.geometry.attributes.position
   const colors=forge.geometry.attributes.color
   const palm=Array.from(handle.geometry.index.array).filter(k=>Math.abs(grip.getZ(k))<.09)
   assert.ok(palm.length>90)
   const band=[]
   for(let i=0;i<p.count;i++){
    assert.ok(p.getZ(i)>.1||Math.abs(p.getX(i))>.112,id)
    if(kind==='spear'&&p.getZ(i)>.3&&p.getZ(i)<.82){
     assert.ok(Math.hypot(p.getX(i),p.getY(i))<.067)
     band.push(colors.getX(i),colors.getY(i),colors.getZ(i))
    }
   }
   if(kind==='spear'){
    assert.ok(band.length>60)
    bands.add(band.join())
   }
  }
  if(kind==='spear')assert.equal(bands.size,4)
 }
})
