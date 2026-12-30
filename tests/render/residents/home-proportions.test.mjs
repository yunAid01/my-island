import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {friend} from '../../../src/render/people/friends.ts'
import {neighborModel} from '../../../src/render/residents/visual/neighbor-model.ts'
import {residents} from '../../../src/world/residents/roster/neighbors.ts'
import {sisterModel} from '../../../src/render/residents/sister/model.ts'
import {sister} from '../../../src/world/residents/sister/day.ts'
import {clubModel} from '../../../src/render/residents/club/model.ts'
import {familyModel} from '../../../src/render/residents/family/people.ts'
import {walkingHosts} from '../../../src/render/residents/botta/botta.ts'
const near=(actual,target,tolerance=.003)=>assert.ok(Math.abs(actual-target)<tolerance,`${actual} should match ${target}`)
const bounds=o=>new T.Box3().setFromObject(o)
function clothingBounds(body){
 const box=new T.Box3()
 for(const m of body.children.filter(o=>o instanceof T.Mesh&&o.name!=='sister-twinkle')){
  m.updateMatrix();m.geometry.computeBoundingBox()
  box.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrix))
 }
 return box
}
function shoeSize(shoe){shoe.geometry.computeBoundingBox();return shoe.geometry.boundingBox.getSize(new T.Vector3()).multiply(shoe.scale)}
test('all main human clothing and shoes match the measured owner vertical body ratio',()=>{
 const owner=friend(new T.Scene(),false)
 owner.animate(0,0,false);owner.root.updateMatrixWorld(true)
 const outfit=bounds(owner.root.getObjectByName('home-outfit')),boot=bounds(owner.root.getObjectByName('stride-boot')).getSize(new T.Vector3())
 const ratio=(outfit.max.y-outfit.min.y)/outfit.min.y
 const models=[
  ...residents.flat().map(spec=>neighborModel(new T.Group(),spec)),
  sisterModel(new T.Group(),sister),...['taeyoung','beomjin','seoyeon'].map(id=>clubModel(new T.Group(),id))
 ]
 for(const model of models){
  model.animate(0,0,false)
  const box=clothingBounds(model.body)
  near(box.min.y,outfit.min.y);near(box.max.y,outfit.max.y);near((box.max.y-box.min.y)/box.min.y,ratio,.01)
  for(const name of ['sole-l','sole-r'])shoeSize(model.root.getObjectByName(name)).toArray().forEach((v,i)=>near(v,boot.getComponent(i)))
 }
 for(const id of ['produce','orchard','fish']){
  const {model,animate}=familyModel(new T.Group(),id);animate(0,0,0,0,0,false)
  const box=clothingBounds(model.getObjectByName('folk-outfit').parent)
  near(box.min.y,outfit.min.y);near(box.max.y,outfit.max.y)
  near((box.max.y-box.min.y)/box.min.y,ratio,.01)
  const prop=model.getObjectByName('clerk-prop')
  assert.deepEqual(prop.scale.toArray(),[1,1,1])
  shoeSize(model.getObjectByName('sole-l')).toArray().forEach((v,i)=>near(v,boot.getComponent(i)))
 }
})
test('all four Botta bodies use the same hem/collar height and grounded broad boots',()=>{
 const owner=friend(new T.Scene(),false);owner.animate(0,0,false);owner.root.updateMatrixWorld(true)
 const shirt=bounds(owner.root.getObjectByName('home-outfit')),boot=bounds(owner.root.getObjectByName('stride-boot')).getSize(new T.Vector3())
 const hosts=walkingHosts(new T.Scene())
 for(const [i,{root,body,legs}] of hosts.entries()){
  const coat=new T.Color([0x596165,0xffdc86,0xff8624,0x4999df][i])
  const mesh=body.children.find(o=>o instanceof T.Mesh&&o.geometry.hasAttribute('color'))
  const p=mesh.geometry.getAttribute('position'),c=mesh.geometry.getAttribute('color'),ys=[]
  for(let j=0;j<p.count;j++)if(Math.abs(p.getX(j))<.14&&Math.abs(c.getX(j)-coat.r)<.0001&&Math.abs(c.getY(j)-coat.g)<.0001&&Math.abs(c.getZ(j)-coat.b)<.0001)ys.push(p.getY(j))
  near(Math.min(...ys),shirt.min.y);near(Math.max(...ys),shirt.max.y)
  root.updateMatrixWorld(true)
  for(const leg of legs){
   const shoe=leg.children.at(-1),b=bounds(shoe)
   near(b.min.y,0);b.getSize(new T.Vector3()).toArray().forEach((v,k)=>near(v,boot.getComponent(k)))
  }
 }
})
test('neutral resident faces and shoulders match both owners before secondary motion',()=>{
 const models=[...residents.flat().map(spec=>neighborModel(new T.Group(),spec)),sisterModel(new T.Group(),sister),
  ...['taeyoung','beomjin','seoyeon'].map(k=>clubModel(new T.Group(),k))]
 for(const park of [true,false]){
  const owner=friend(new T.Scene(),park),target=bounds(owner.root.getObjectByName('face')).getSize(new T.Vector3())
  for(const {root,head,leftHand,rightHand} of models){
   root.updateMatrixWorld(true)
   const face=head.children.find(o=>o.name.endsWith('-face'))
   near(head.position.y,owner.root.getObjectByName('portrait-head').position.y)
   assert.ok(bounds(face).getSize(new T.Vector3()).distanceTo(target)<.002)
   for(const hand of [leftHand,rightHand]){
    near(hand.position.length(),.375)
    near(Math.abs(hand.parent.position.x),.377)
   }
  }
 }
})
