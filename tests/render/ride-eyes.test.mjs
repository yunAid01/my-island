import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Vector3,PerspectiveCamera} from 'three'
import {parkRide} from '../../src/render/park/park-rides.ts'
import {parkFrontier} from '../../src/render/park/park-frontier.ts'
import {rideEyes,turnLook} from '../../src/render/vehicles/ride-eyes.ts'
const check=(kind,ride,advance)=>{
 for(let i=0;i<80;i++){
  advance(i*.12)
  for(let n=0;n<ride.seats.length;n++){
   const seat=ride.seats[n],eye=new Vector3(),look=new Vector3(),camera=new PerspectiveCamera(50,i%2?.48:1.77)
   rideEyes(kind,seat,kind==='ship'?-.49:0,camera,eye,look)
   const local=seat.worldToLocal(eye.clone())
   assert.ok(local.y>.85&&local.y<1.6,kind)
   assert.ok(eye.distanceTo(look)>3)
   assert.ok(camera.up.y>.8)
   assert.ok(camera.fov>=65&&camera.fov<=84)
   assert.ok([...eye,...look,...camera.up].every(Number.isFinite))
  }
 }
}
test('all built rides keep the rider eye level above seat and avoid roll inversion',()=>{
 for(const kind of ['wheel','carousel','ship']){
  const r=parkRide(new Group(),kind)
  check(kind,r,t=>r.tick(t,undefined,t))
 }
})
test('fixed rides have separate seat-relative sightlines throughout a cycle',()=>{
 const p=parkFrontier(new Scene())
 for(const [site,kind] of [[10,'tower'],[11,'cups'],[12,'swing']]){
  const r=p.get(site)
  check(kind,r,t=>p.tick(t,site,t))
 }
})
const facing=(seat,at=new Vector3(0,0,1))=>at.transformDirection(seat.matrixWorld)
test('longboat riders face along the swing in side-by-side pairs, both rows inward',()=>{
 const r=parkRide(new Group(),'ship')
 r.root.updateMatrixWorld(true)
 const at=r.seats.map(s=>s.getWorldPosition(new Vector3()))
 r.seats.forEach((s,i)=>{
  const f=facing(s)
  assert.ok(Math.abs(f.z)<1e-6&&f.x*at[i].x<0,'seat '+i)
 })
 assert.ok(Math.abs(at[0].x-at[1].x)<1e-6&&Math.abs(at[0].z-at[1].z)>.6)
})
test('cloud swing riders face the way they travel and lean with their chains',()=>{
 const p=parkFrontier(new Scene()),r=p.get(12)
 // The chairs also drift in and out as the wheel changes speed.
 for(const t of [2,5,9]){
  const at=time=>{p.tick(time,12,time);r.root.updateMatrixWorld(true);return r.seats.map(s=>s.getWorldPosition(new Vector3()))}
  const before=at(t),after=at(t+.02)
  r.seats.forEach((s,i)=>assert.ok(facing(s).dot(after[i].clone().sub(before[i]).normalize())>.8,'swing '+i))
 }
})
test('turning the head keeps a neighbour level however far the boat is tipped',()=>{
 const r=parkRide(new Group(),'ship'),camera=new PerspectiveCamera(50,1.77),eye=new Vector3(),look=new Vector3(),mate=new Vector3()
 for(let i=0;i<20;i++){
  r.tick(i*.23,undefined,i*.23);r.root.updateMatrixWorld(true)
  rideEyes('ship',r.seats[0],0,camera,eye,look)
  r.seats[1].localToWorld(mate.set(0,1.1,.03)).sub(eye).normalize()
  const left=eye.clone().add(look.clone().sub(eye))
  turnLook(camera,eye,left,-Math.PI/2,0)
  turnLook(camera,eye,look,Math.PI/2,0)
  const best=Math.max(look.clone().sub(eye).normalize().dot(mate),left.sub(eye).normalize().dot(mate))
  assert.ok(best>.98,'tilt step '+i+' '+best)
 }
})
