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
   assert.ok(Math.abs(Math.abs(p.x)-.47)<.09&&Math.abs(p.y-.75)<.09)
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

test('home resident torso and shoulders use player-scale horizontal fit without changing hand geometry or floor contact',async()=>{
 const {residents}=await import('../../../src/world/residents/roster/neighbors.ts')
 const {sister}=await import('../../../src/world/residents/sister/day.ts')
 const {sisterModel}=await import('../../../src/render/residents/sister/model.ts')
 const {clubModel}=await import('../../../src/render/residents/club/model.ts')
 const {drawnLook}=await import('../../../src/render/avatar/drawn.ts')
 const checks=[
  ...residents.flat().map(spec=>[neighborModel(new Scene(),spec),'neighbor-outfit',1.42]),
  [sisterModel(new Scene(),sister),'sister-outfit',1.75],
  ...['taeyoung','beomjin','seoyeon'].map(id=>[clubModel(new Scene(),id),'folk-outfit',1.42])
 ]
 for(const [model,name,fit] of checks){
  const torso=model.body.getObjectByName(name)
  assert.equal(torso.scale.x,fit)
  assert.equal(torso.scale.y,1)
  for(const hand of [model.leftHand,model.rightHand]){
   assert.ok(Math.abs(hand.parent.position.x)>.30)
   assert.deepEqual(hand.scale.toArray(),[1,1,1])
  }
  model.animate(0,0,false);model.root.updateMatrixWorld(true)
  const shoes=['sole-l','sole-r'].map(name=>model.root.getObjectByName(name))
  const [left,right]=shoes.map(shoe=>new Box3().setFromObject(shoe))
  assert.ok(left.getSize(new Vector3()).x>.23&&left.getSize(new Vector3()).z>.28)
  assert.ok(left.min.x>right.max.x-.015,'idle boots do not overlap')
  assert.ok(Math.abs(left.min.y)<.025&&Math.abs(right.min.y)<.025)
  for(let n=1;n<=18;n++){
   model.root.position.z=n*.035;model.animate(n*.06,1,false);model.root.updateMatrixWorld(true)
   const floor=Math.min(...shoes.map(shoe=>new Box3().setFromObject(shoe).min.y))
   assert.ok(Math.abs(floor)<.025,'one supporting foot must stay grounded')
  }
  for(const pose of [()=>model.sit(),()=>model.lounge(true,1)]){
   pose();model.root.updateMatrixWorld(true)
   for(const shoe of shoes)assert.ok(new Box3().setFromObject(shoe).min.y>-.05)
  }
 }
 for(const id of ['jinju','taeyoung','beomjin','seoyeon']){
  const look=drawnLook(id)
  assert.equal(look.shirt.scale.x,1,'avoid multiplying NPC tailoring a second time')
  assert.ok(look.shirt.children.some(part=>part.scale.x>=1.42))
 }
})
