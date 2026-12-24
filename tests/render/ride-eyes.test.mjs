import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Vector3,PerspectiveCamera} from 'three'
import {parkRide} from '../../src/render/park-rides.ts'
import {parkFrontier} from '../../src/render/park-frontier.ts'
import {rideEyes} from '../../src/render/ride-eyes.ts'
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
