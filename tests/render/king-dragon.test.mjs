import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {kingDragon} from '../../src/render/monsters/king-dragon.ts'

test('King Yongyong retains the original markings and anchors both riding hands and boots',()=>{
 const {root,seat,move}=kingDragon()
 const get=name=>root.getObjectByName(name)
 for(const name of ['dragon-horns','whisker-left','whisker-right','mint-ear','fang','dragon-spines','coronet'])
  assert.ok(get(name),name)
 assert.equal(root.getObjectsByProperty('name','belly-stripe').length,3)
 for(const t of [0,1,2.75]){
  move(t,.09,1)
  assert.deepEqual(get('seat').getWorldPosition(new Vector3()).toArray(),[0,seat,0])
  for(const side of [-1,1]){
   const point=name=>get(name+side).getWorldPosition(new Vector3())
   assert.ok(point('grip').distanceTo(new Vector3(.37*side,seat+.326,.472))<.001)
   assert.ok(point('stirrup').distanceTo(new Vector3(.42*side,seat-.372,.339))<.001)
  }
 }
 const size=new Box3().setFromObject(root,true).getSize(new Vector3())
 assert.ok(size.z>5&&size.x>4.5&&size.y>3)
})

test('wings, tail and whiskers follow stride while planted paws keep ground contact',()=>{
 const {root,move}=kingDragon()
 const foot=root.getObjectsByProperty('name','king-paw')
 assert.equal(foot.length,4)
 const box=new Box3(),samples=[]
 for(let i=0;i<180;i++){
  move(i/60,i<120?.12:0,Math.sin(i*.08))
  root.updateMatrixWorld()
  const heights=foot.map(o=>box.setFromObject(o,true).min.y)
  assert.ok(heights.every(y=>y>=-.003))
  assert.ok(heights.some(y=>y<.004))
  if(i===179)assert.ok(heights.every(y=>y<.004))
  samples.push(['king-wing-1','dragon-tail','whisker-left','king-head'].map(name=>{
   const a=root.getObjectByName(name).rotation
   return a.z+a.y+a.x
  }))
 }
 for(let j=0;j<4;j++){
  const values=samples.map(row=>row[j])
  assert.ok(Math.max(...values)-Math.min(...values)>.09)
 }
})

test('King Yongyong is sculpted from swept forms, not stretched balls',()=>{
 const {root}=kingDragon()
 // Eyes, glints and crown studs may stay round; no body part is a stretched ball.
 root.updateMatrixWorld(true)
 const balls=[]
 root.traverse(o=>{if(o.isMesh&&o.geometry.type==='SphereGeometry'){
  const size=new Box3().setFromObject(o,true).getSize(new Vector3())
  const stretched=!(o.scale.x===1&&o.scale.y===1&&o.scale.z===1)
  if(stretched&&Math.max(size.x,size.y,size.z)>.35)balls.push(o.parent?.name)
 }})
 assert.deepEqual(balls,[])
 const horns=root.getObjectsByProperty('name','king-horn')
 assert.equal(horns.length,2)
 const head=root.getObjectByName('king-head')
 for(const horn of horns){
  const b=new Box3().setFromObject(horn,true)
  const base=head.localToWorld(new Vector3(0,.27,0))
  assert.ok(b.min.z<base.z-.35,'horns sweep back past the crown')
 }
 assert.equal(root.getObjectsByProperty('name','king-frill').length,2)
 assert.equal(root.getObjectsByProperty('name','king-shin').length,4)
 assert.ok(root.getObjectByName('king-neck'))
 // The throat bridges the chest to the chin with cream folds along its front.
 const throat=new Box3().setFromObject(root.getObjectByName('king-throat'),true)
 let face;root.getObjectByName('king-head').traverse(o=>{if(o.isMesh&&o.geometry.name==='cheeks')face=o})
 const headBox=new Box3().setFromObject(face,true)
 assert.ok(throat.max.z>headBox.min.z+.5&&throat.min.z<headBox.min.z,'throat overlaps both chest and head')
 assert.ok(root.getObjectByName('king-throat-folds').children.length>=1)
 let tris=0
 root.traverse(o=>{if(o.isMesh){const g=o.geometry;tris+=(g.index?g.index.count:g.attributes.position.count)/3}})
 assert.ok(tris<32000,String(tris))
})
