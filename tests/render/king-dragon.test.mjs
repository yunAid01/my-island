import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {kingDragon} from '../../src/render/king-dragon.ts'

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
