import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Color,Vector3} from 'three'
import {bed} from '../../src/render/crops.ts'
import {forms} from '../../src/render/forms.ts'

function fixture(i=0){
 const root=new Group(),frame=new Group()
 const tick=bed(root,frame,0,0,i)
 const find=name=>root.getObjectByName(name)
 const pose=(crop,stage)=>find('crop-'+crop+'-stage-'+stage)
 return {root,tick,pose}
}
function first(mesh){
 const matrix=new Matrix4()
 mesh.getMatrixAt(0,matrix)
 return matrix
}
function tint(fruit){
 const c=new Color()
 fruit.getColorAt(0,c)
 return c
}

test('seedlings unfurl once and the breeze leaves the roots and sign anchored',()=>{
 const {pose,tick}=fixture()
 tick(0,0,3)
 tick(1,0,3.1)
 const sprout=pose(0,1),shoots=sprout.getObjectByName('shoots'),tag=sprout.getObjectByName('crop-label')
 const y=shoots.scale.y
 assert.ok(y>0 && y<.45)
 assert.deepEqual(tag.scale.toArray(),[1,1,1])
 tick(1,0,3.4)
 assert.ok(shoots.scale.y>y)
 tick(1,0,4.2)
 assert.equal(shoots.scale.y,1)
 const leaf=shoots.children.find(m=>m.geometry===forms.leaf)
 const before=first(leaf)
 tick(1,0,4.85)
 const after=first(leaf)
 assert.ok(!before.equals(after))
 assert.deepEqual(new Vector3().setFromMatrixPosition(before),new Vector3().setFromMatrixPosition(after))
 assert.deepEqual(tag.scale.toArray(),[1,1,1])
})

test('distinct crops ripen on the vine without changing an already loaded bed',()=>{
 for(const [crop,kind] of ['carrot','tomato','squash','rice'].entries()){
  const a=fixture(),b=fixture(1)
  a.tick(2,crop,0)
  b.tick(3,crop,0)
  const fruit=(bed,stage)=>bed.pose(crop,stage).getObjectByName('produce')
  const green=tint(fruit(a,2)),ripe=tint(fruit(b,3))
  assert.ok(!green.equals(ripe))
  a.tick(3,crop,1)
  const mesh=fruit(a,3)
  assert.equal(mesh.geometry.name,'fruit-'+kind)
  assert.equal(mesh.geometry,fruit(b,3).geometry)
  assert.ok(tint(mesh).equals(green))
  a.tick(3,crop,1.4)
  assert.ok(!tint(mesh).equals(green)&&!tint(mesh).equals(ripe))
  assert.ok(tint(fruit(b,3)).equals(ripe))
  a.tick(3,crop,2)
  assert.ok(tint(mesh).equals(ripe))
 }
})

test('rice has rooted, narrow shoots and arched golden panicles in a single harvest batch',()=>{
 const {tick,pose}=fixture()
 tick(1,3,0)
 const seedling=pose(3,1)
 const blade=seedling.getObjectByName('shoots').children.find(m=>m.geometry.name==='rice-blade')
 assert.ok(blade?.isInstancedMesh)
 assert.ok(!seedling.getObjectByName('produce'))
 tick(3,3,1)
 tick(3,3,2)
 const ripe=pose(3,3),head=ripe.getObjectByName('produce')
 assert.ok(head.isInstancedMesh&&head.count>=6)
 const c=tint(head)
 assert.ok(c.r>c.g&&c.g>c.b)
 const shoots=ripe.getObjectByName('shoots')
 assert.ok(shoots.children.some(m=>m.geometry===blade.geometry))
 assert.ok(shoots.children.length<=4)
 const pos=head.geometry.getAttribute('position')
 const points=Array.from({length:pos.count},(_,i)=>new Vector3().fromBufferAttribute(pos,i))
 const crest=Math.max(...points.map(p=>p.y))
 assert.ok(points.some(p=>p.x>.25&&p.y<crest-.08))
 const start=first(head)
 tick(-1,-1,3)
 tick(-1,-1,3.12)
 assert.ok(first(head).elements[13]>start.elements[13])
 tick(-1,-1,3.5)
 assert.equal(ripe.visible,false)
})

test('only picked produce lifts at contact and a replant cancels the pickup cleanly',()=>{
 const {pose,tick,root}=fixture()
 tick(3,2,0)
 const plant=pose(2,3),fruit=plant.getObjectByName('produce')
 const rest=first(fruit)
 tick(-1,-1,1)
 tick(-1,-1,1.12)
 assert.ok(plant.visible)
 assert.ok(first(fruit).elements[13]>rest.elements[13])
 assert.equal(plant.getObjectByName('shoots').position.y,0)
 tick(-1,-1,1.6)
 assert.ok(!plant.visible)
 tick(3,2,2)
 tick(3,2,3)
 assert.deepEqual(first(fruit),rest)
 const n=root.getObjectByName('plot-0').children.length
 tick(-1,-1,3.1)
 tick(0,1,3.2)
 assert.ok(!plant.visible&&pose(1,0).visible)
 tick(-1,-1,3.3)
 assert.ok(!pose(1,0).visible)
 tick(3,2,3.4)
 assert.equal(pose(2,3),plant)
 assert.equal(root.getObjectByName('plot-0').children.length,n+1)
})
