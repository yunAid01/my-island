import assert from 'node:assert/strict'
import {test} from 'node:test'
import {drive,clearance} from '../src/world/city/driving.ts'
import {vehicles} from '../src/world/vehicles/garage.ts'
import {advance,ground} from '../src/world/travel/journey.ts'
import {stageBlocked,stageCenter} from '../src/world/plaza/concert.ts'

const free=()=>false
const approx=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' should match '+b)
test('rides multiply walking speed, normalize diagonal input, and respect analog input',()=>{
 const distance=advance('home',0,0,0,1,0,.04).x
 for(const [kind,spec] of Object.entries(vehicles)){
  for(const [dx,dz] of [[1,0],[.25,0],[-1,-1],[0,1],[0,0]]){
   const p=drive('home',0,0,0,dx,dz,.04,kind,free)
   const k=distance*spec.speed/Math.max(1,Math.hypot(dx,dz))
   approx(p.x,k*dx)
   approx(p.z,k*dz)
   assert.equal(p.y,ground('home',0,p.x,p.z))
  }
  assert.deepEqual(drive('home',0,0,0,1,0,-1,kind,free),{x:0,y:0,z:0})
  approx(drive('home',0,0,0,1,0,9,kind,free).x,5.6*.05*spec.speed)
 }
})

test('a fast mount cannot tunnel through a fence on a slow frame and slides along it',()=>{
 for(const [kind,{radius}] of Object.entries(vehicles)){
  const fence=x=>x>=radius+.2&&x<radius+.4
  let p={x:0,z:0}
  for(let i=0;i<10;i++){
   p=drive('home',0,p.x,p.z,1,1,1,kind,fence)
   assert.ok(p.x<.2)
   assert.ok(clearance('home',0,p.x,p.z,kind,fence))
  }
  assert.ok(p.z>2)
  assert.ok(drive('home',0,p.x,p.z,-1,0,.05,kind,fence).x<p.x)
 }
})

test('narrow lanes fit bikes but reject wide bodies and built props take precedence',()=>{
 const alley=x=>Math.abs(x)>.72
 assert.ok(clearance('home',0,0,0,'bike',alley))
 for(const kind of ['tank','car','dragon'])assert.equal(clearance('home',0,0,0,kind,alley),false)
 const {x,z}=stageCenter
 assert.equal(clearance('home',0,x+4.42,z-1.5,'bike',stageBlocked),false)
 assert.ok(clearance('home',0,x,z,'tank',stageBlocked))
})
