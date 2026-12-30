import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3,Matrix4} from 'three'
import {landVehicle} from '../../src/render/vehicles/land-vehicles.ts'

const near=(a,b,e=.0001)=>assert.ok(Math.abs(a-b)<e,a+' ≠ '+b)
for(const kind of ['bike','motorbike','car','tank']){
 test(kind+' rests on the ground, steers and only rolls with travel',()=>{
  const {root,seat,move}=landVehicle(kind)
  move(0,0,0)
  const bounds=new Box3().setFromObject(root)
  near(bounds.min.y,0,.02)
  assert.ok(bounds.max.y>seat&&bounds.max.z>1&&bounds.min.z<-.9)
  const front=root.getObjectByName('front-wheel')
  assert.ok(front)
  const start=front.rotation.x
  move(2,0,0)
  near(front.rotation.x,start)
  move(2.02,.122,1)
  assert.ok(front.rotation.x>start)
  if(kind!=='tank')assert.ok(front.parent.rotation.y>0)
  move(2.04,-.122,1)
  near(front.rotation.x,start)
  let draws=0
  root.traverse(o=>{if(o.isMesh)draws++})
  assert.ok(draws<=24,'draws: '+draws)
 })
}

test('pedal surfaces stay horizontal under opposite feet over a complete cycle',()=>{
 const {root,seat,move,phase}=landVehicle('bike')
 for(let i=0;i<64;i++){
  move(i*.04,.09,0)
  for(const s of [-1,1]){
   const p=root.getObjectByName('pedal-'+s)
   const v=p.getWorldPosition(new Vector3())
   near(v.x,s*.32)
   near(v.y,seat-.354-.126*s*Math.cos(phase()))
   near(v.z,.215-.126*s*Math.sin(phase()))
   near(p.localToWorld(new Vector3(0,1,0)).sub(v).y,1)
  }
 }
})

test('both continuous tracks roll along the ground and wrap around the idlers',()=>{
 const {root,move}=landVehicle('tank')
 const tracks=root.getObjectByName('treads')
 const m=new Matrix4()
 tracks.getMatrixAt(0,m)
 const a=m.clone()
 move(1,.45,.74)
 tracks.getMatrixAt(0,m)
 assert.ok(!m.equals(a))
 for(let i=0;i<tracks.count;i++){
  tracks.getMatrixAt(i,m)
  const v=new Vector3().setFromMatrixPosition(m)
  assert.ok(Math.abs(v.x)>.6&&Math.abs(v.z)<1.38&&v.y>.02&&v.y<.72)
 }
})
