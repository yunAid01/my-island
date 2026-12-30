import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,Quaternion,Vector3} from 'three'
import {parkRide} from '../../src/render/park/park-rides.ts'

const sample=(ride,t)=>{
 ride.tick(t)
 ride.root.updateWorldMatrix(true,true)
 return ride.seat.getWorldPosition(new Vector3())
}
for(const kind of ['wheel','carousel','ship'])test(kind+' is bounded, playable and deterministic at any phase',()=>{
 const parent=new Group(),ride=parkRide(parent,kind)
 assert.equal(ride.root.parent,parent)
 assert.equal(ride.seat.name,'ride-seat')
 const first=sample(ride,2.5),last=sample(ride,6)
 assert.ok(first.distanceTo(last)>.25)
 assert.ok(first.distanceTo(sample(ride,2.5))<1e-6)
 let draws=0,triangles=0
 ride.root.traverse(o=>{
  if(!o.isMesh)return
  draws++
  const attr=o.geometry.attributes
  assert.ok(attr.position.array.every(Number.isFinite)&&attr.normal.array.every(Number.isFinite))
  triangles+=(o.geometry.index?.count??attr.position.count)/3
 })
 assert.ok(draws<20&&triangles<85000,{draws,triangles})
 // Precise mesh bounds, including the angled hull and the outermost cabins.
 for(let t=0;t<18;t+=.63){
  const pos=sample(ride,t),box=new Box3().setFromObject(ride.root,true)
  assert.ok(pos.y>.14&&pos.y<9.2)
  assert.ok(box.max.y<11&&box.min.y>=-.001)
  assert.ok(Math.max(box.max.x,box.max.z,-box.min.x,-box.min.z)<5)
 }
 parent.position.set(3,2,-6)
 assert.ok(sample(ride,2.5).distanceTo(first.add(parent.position))<1e-5)
})
test('wheel cabins remain upright, carousel horses rise and fall, the ship swings about its hinge',()=>{
 const base=new Group(),wheel=parkRide(base,'wheel'),ship=parkRide(base,'ship'),carousel=parkRide(base,'carousel')
 const w=[],c=[],b=[]
 for(let t=0;t<28;t+=.18){
  w.push(sample(wheel,t).y)
  c.push(sample(carousel,t).y)
  // Riders sit on both end benches, so the middle of the four is the boat.
  sample(ship,t)
  b.push(ship.seats.reduce((sum,seat)=>sum+seat.getWorldPosition(new Vector3()).x,0)/ship.seats.length)
  assert.ok(wheel.seat.getWorldQuaternion(new Quaternion()).angleTo(new Quaternion())<1e-5)
 }
 assert.ok(Math.max(...w)-Math.min(...w)>6)
 assert.ok(Math.max(...c)-Math.min(...c)>.3)
 assert.ok(Math.max(...b)>3&&Math.min(...b)<-3)
})
for(const [kind,base,last] of [
 ['wheel','wheel-station','gondola-7'],
 ['carousel','carousel-dais','striped-canopy'],
 ['ship','ship-jetty','ship-suspension']
])test(kind+' assembles on a marked worksite without stretching or leaving a scaffold',()=>{
 const ride=parkRide(new Group(),kind),root=ride.root
 const build=age=>ride.tick(91+age,age)
 const floor=root.getObjectByName(base),cap=root.getObjectByName(last)
 build(0)
 assert.ok(root.getObjectByName('construction-site'))
 assert.equal(floor.visible,false)
 build(.61)
 assert.ok(floor.visible&&!cap.visible)
 const installed=[]
 for(const age of [.65,1.5,2.7]){
  build(age)
  assert.deepEqual(root.scale.toArray(),[1,1,1])
  let count=0
  root.traverseVisible(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.name!=='work-rails'){
   assert.deepEqual(o.scale.toArray(),[1,1,1])
   count++
  }})
  installed.push(count)
 }
 assert.ok(installed[0]<installed[1]&&installed[1]<installed[2])
 assert.ok(root.getObjectByName('assembly-sparks').count>0)
 build(3.7)
 assert.equal(root.getObjectByName('construction-site'),undefined)
 root.traverse(o=>{
  if(o.isMesh){assert.equal(o.visible,true);assert.deepEqual(o.position.toArray(),[0,0,0])}
 })
 const seat=ride.seat.getWorldPosition(new Vector3())
 ride.tick(94.71)
 assert.ok(ride.seat.getWorldPosition(new Vector3()).distanceTo(seat)<.13)
 build(0)
 assert.equal(floor.visible,false)
 ride.tick(108)
 assert.ok(floor.visible&&cap.visible&&!root.getObjectByName('construction-site'))
})
