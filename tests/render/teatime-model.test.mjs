import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {snackModel} from '../../src/render/plaza/snack-model.ts'
import {atelierGeometry} from '../../src/render/atelier/atelier.ts'

test('porcelain and gilding share the Blender profiles across glazes, including the lip and the open handle',()=>{
 const tea=snackModel('tea'),other=snackModel('tea')
 tea.root.userData.teaColor=0xffbc47
 tea.update(1.4);other.update(.2)
 const cup=tea.root.getObjectByName('atelier-petalCup')
 assert.ok(cup&&tea.root.getObjectByName('atelier-petalGold'))
 assert.equal(cup.geometry,other.root.getObjectByName(cup.name).geometry)
 assert.equal(cup.material.color.getHex(),0xffbc47)
 assert.notEqual(cup.material,other.root.getObjectByName(cup.name).material)
 const bounds=new Box3().setFromObject(cup)
 assert.ok(bounds.max.x>.229&&bounds.min.y<-.102)
 const p=cup.geometry.attributes.position,lip=new Vector3(0,.108,-.15)
 let nearest=Infinity
 for(let i=0;i<p.count;i++)nearest=Math.min(nearest,lip.distanceTo(new Vector3().fromBufferAttribute(p,i)))
 assert.ok(nearest<.01)
})
test('the piped star has a scalloped missing bite only after it touches the mouth',()=>{
 const cookie=snackModel('cookie')
 const biscuit=cookie.root.getObjectByName('atelier-teaCookie')
 assert.ok(biscuit)
 cookie.update(1.48)
 const full=biscuit.geometry
 cookie.update(1.62)
 assert.ok(biscuit.geometry.boundingBox.min.x>full.boundingBox.min.x+.03)
 cookie.update(.2)
 assert.equal(biscuit.geometry,full)
 for(const name of ['petalCup','petalGold','teaCookie','teaBite']){
  const geo=atelierGeometry(name),normal=new Vector3()
  assert.ok(geo.index.count>200&&geo.index.count<15000)
  for(let i=0;i<geo.attributes.normal.count;i++)
   assert.ok(Math.abs(normal.fromBufferAttribute(geo.attributes.normal,i).length()-1)<.015)
 }
})
