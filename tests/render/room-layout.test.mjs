import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {housePlan} from '../../src/world/homes/house-plan.ts'
import {roomDefaults} from '../../src/world/homes/room-decor.ts'
import {roomLayout} from '../../src/render/room/room-layout.ts'

test('rooms expand with intact ornaments, floor, and cumulative furniture',()=>{
 for(let i=0;i<=3;i++){
  const plan=housePlan(i),layout=roomLayout(plan),root=layout.root
  layout.paint({...roomDefaults(0),bedside:1,cabinet:2})
  const bounds=new Box3().setFromObject(root)
  assert.ok(bounds.max.x>=plan.width/2&&bounds.max.x<=plan.width/2+.2)
  assert.ok(bounds.min.z<=-plan.depth/2&&bounds.max.z>=plan.depth/2)
  for(const [key,part] of [['books','bookcase'],['tea','tea-table'],['fire','fireplace']]){
   const slot=plan[key],object=root.getObjectByName(part)
   assert.equal(!!object,!!slot)
   if(!slot)continue
   const boundary=new Box3().setFromObject(object)
   assert.ok(Math.abs(boundary.min.y)<.02)
   assert.ok(boundary.min.x>=slot.x-slot.w/2-.05&&boundary.max.x<=slot.x+slot.w/2+.05)
   assert.ok(boundary.min.z>=slot.z-slot.d/2-.05&&boundary.max.z<=slot.z+slot.d/2+.05)
  }
  for(const [slot,part] of [[plan.bed,'bedside'],[plan.dresser,'cabinet']]){
   const shelf=root.getObjectByName(part)
   assert.equal(shelf.children.filter(c=>c.visible).length,1)
   const pos=shelf.getWorldPosition(new Vector3())
   assert.ok(Math.abs(pos.x-slot.x)<=1.45&&Math.abs(pos.z-slot.z)<1)
   assert.equal(plan.clear(pos.x,pos.z),false)
  }
 }
})

test('extra rooms have a single permanent activity and animate furniture independently',()=>{
 for(let i=1;i<=3;i++){
  const plan=housePlan(3,i),l=roomLayout(plan)
  assert.equal(plan.pieces.filter(Boolean).length,1)
  assert.equal(l.drawer.visible,false)
  assert.ok(plan.clear(plan.bed.x,plan.bed.z))
  const item={index:0,x:0,z:0,turn:0}
  l.furniture([item],0)
  l.furniture([{...item,x:2,turn:1}],0)
  const sofa=l.furniture.models.get(0)
  l.animate(.1,.1)
  assert.ok(sofa.position.x>0&&sofa.position.x<2)
  l.animate(.5,.4)
  assert.equal(sofa.position.x,2)
  assert.ok(Math.abs(sofa.rotation.y-Math.PI/2)<.01)
 }
})
