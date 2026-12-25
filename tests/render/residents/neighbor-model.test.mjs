import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3,Vector3} from 'three'
import {neighborModel} from '../../../src/render/residents/visual/neighbor-model.ts'

const cuts=['long','curl','bun','pony','braid','bob','bangs','short']
const clothes=['dress','skirt','pants','shorts','swim','check']
const moods=['smile','pout','wink','laugh','sleep','proud']
test('human neighbors keep a common attachment frame, distinct cuts and grounded shoes',()=>{
 const styles=new Set()
 for(const [i,hair] of cuts.entries()){
  const model=neighborModel(new Scene(),{id:'test'+i,name:'친구',hair,hairColor:0x362522,top:0xaee9d6,
   bottom:0x536480,outfit:clothes[i%6],face:moods[i%6],prop:'',lines:[]})
  const {root,head,leftHand,rightHand}=model
  model.animate(0,0,false)
  root.updateMatrixWorld(true)
  const box=new Box3().setFromObject(root)
  assert.ok(Math.abs(box.min.y)<.025&&box.max.y>2&&box.max.y<2.7,hair)
  assert.ok(Math.abs(head.getWorldPosition(new Vector3()).y-1.45)<.03)
  for(const hand of [leftHand,rightHand]){
   const p=hand.getWorldPosition(new Vector3())
   assert.ok(Math.abs(Math.abs(p.x)-.37)<.09&&Math.abs(p.y-.75)<.09)
  }
  const cap=head.getObjectByName('neighbor-hair')
  styles.add(Array.from(cap.geometry.attributes.position.array).join(','))
  const before=rightHand.getWorldPosition(new Vector3())
  for(let n=1;n<=18;n++){
   model.animate(n*.09,1,n>8)
   root.updateMatrixWorld(true)
   let draws=0
   root.traverseVisible(o=>{
    assert.ok(o.matrixWorld.elements.every(Number.isFinite))
    if(o.isMesh)draws++
   })
   assert.ok(draws<=10)
  }
  assert.ok(before.distanceTo(rightHand.getWorldPosition(new Vector3()))>.12)
 }
 assert.equal(styles.size,cuts.length)
})
