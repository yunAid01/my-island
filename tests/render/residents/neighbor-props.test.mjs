import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,Box3,Vector3} from 'three'
import {neighborProps} from '../../../src/render/residents/visual/neighbor-props.ts'
import {neighborModel} from '../../../src/render/residents/visual/neighbor-model.ts'
import {residents} from '../../../src/world/residents/roster/neighbors.ts'

function model(){
 const root=new Group(),body=new Group(),head=new Group(),leftHand=new Group(),rightHand=new Group()
 root.add(body);body.add(head,leftHand,rightHand)
 head.position.y=1.45
 leftHand.position.set(.37,.75,0)
 rightHand.position.set(-.37,.75,0)
 return {root,body,head,leftHand,rightHand}
}
test('each accessory stays attached, above ground and batched, including the peach plush',()=>{
 const anchors={party:['head','leftHand'],camera:['leftHand'],phone:['leftHand'],
  peach:['leftHand'],puppy:['head'],snow:['head'],crown:['head'],keys:['head','leftHand'],
  bunny:['head'],swim:['head'],shades:['head','body'],bow:['head'],heart:['leftHand','rightHand']}
 for(const [prop,nodes] of Object.entries(anchors)){
  const rig=model()
  neighborProps(rig,prop)
  for(const node of nodes)assert.ok(rig[node].children.some(x=>x.name==='accessory-'+prop),prop+' '+node)
  const bounds=new Box3().setFromObject(rig.root)
  assert.ok(bounds.min.y>0&&bounds.max.y<3.3,prop)
  const baked=[]
  let count=0,parts=0
  rig.root.traverse(mesh=>{
   if(!mesh.isMesh)return
   count++
   if(prop==='crown'&&!mesh.isInstancedMesh){
    // The shared diadem has an indexed rim and one baked jewel mesh.
    baked.push(mesh.name)
    const {index,attributes}=mesh.geometry
    assert.ok(index.count>=3&&attributes.position.array.every(Number.isFinite))
    assert.ok(index.array.every(i=>i<attributes.position.count))
    assert.ok(mesh.matrixWorld.determinant()>0)
    return
   }
   assert.ok(mesh.isInstancedMesh)
   for(let n=0;n<mesh.count;n++){
    const m=new Matrix4()
    mesh.getMatrixAt(n,m)
    assert.ok(m.elements.every(Number.isFinite)&&m.determinant()>0,prop)
    parts++
   }
  })
  if(prop==='crown')assert.deepEqual(baked,['seoyoung-crown','crown-jewel'])
  assert.ok(count<=16&&parts>=5,prop+' draw calls: '+count+', parts: '+parts)
 }
})
test('changing outfits replaces only accessories while retaining the resident and its limbs',()=>{
 const rig=model()
 const hair=new Group()
 rig.head.add(hair)
 neighborProps(rig,'snow')
 neighborProps(rig,'peach')
 assert.deepEqual(rig.head.children,[hair])
 assert.equal(rig.leftHand.children.length,1)
 neighborProps(rig,'')
 assert.equal(rig.leftHand.children.length,0)
 assert.equal(rig.body.children.length,3)
})
test('the five residents carry their outfit props safely through a walk and a greeting',()=>{
 assert.equal(residents.length,5)
 for(const spec of residents.flat()){
  const rig=neighborModel(new Group(),spec)
  neighborProps(rig,spec.prop)
  const accessory=rig.root.getObjectByName('accessory-'+spec.prop)
  assert.ok(accessory,spec.prop)
  for(let frame=0;frame<20;frame++){
   rig.animate(frame/10,frame<12?1:0,frame>=12)
   rig.root.updateMatrixWorld(true)
   const bounds=new Box3().setFromObject(accessory)
   assert.ok(bounds.min.y>0&&bounds.max.y<3.3,spec.prop)
   if(spec.prop==='party'){
    // The longer arm bends forward. Measure the tray, including wrist correction.
    const plate=rig.leftHand.getObjectByName('accessory-party')
    const level=new Vector3(0,1,0).transformDirection(plate.matrixWorld)
    assert.ok(level.angleTo(new Vector3(0,1,0))<.05)
    assert.ok(Math.abs(rig.leftHand.parent.rotation.x+1.02)<.025)
   }
  }
 }
})
