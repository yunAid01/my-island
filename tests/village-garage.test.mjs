import {test} from 'node:test'
import assert from 'node:assert/strict'
import {garageSpot,garageCenter,nearGarage,garageBlocked,garageReserved} from '../src/world/vehicles/village-garage.ts'
import {mailStop,mailboxBlocked,mailboxAt} from '../src/world/mail/mailbox.ts'
import {nurseryReserved,nurseryBlocked,yardSpot} from '../src/world/homes/boksul-yard.ts'
import {tailorSpot,tailorBlocked,tailorReserved} from '../src/world/shops/tailor-shop.ts'
import {nearYard} from '../src/world/homes/yard.ts'
import {ground} from '../src/world/travel/journey.ts'
import {homeLots} from '../src/world/talk/community.ts'
import {route} from '../src/world/land/footpath.ts'
import {clearance,drive} from '../src/world/city/driving.ts'
import {vehicles} from '../src/world/vehicles/garage.ts'

const blocked=(x,z)=>garageBlocked(x,z)||mailboxBlocked(x,z)||nurseryBlocked(x,z)||tailorBlocked(x,z)||
 homeLots.some(([a,b])=>Math.abs(x-a)<2.04&&Math.abs(z-b)<1.86)
test('the garage and its forecourt have flat ground clear of houses, yards, letterboxes and the nursery',()=>{
 for(let i=-4;i<=4;i+=.25)for(let j=-2.75;j<=6;j+=.25){
  const x=garageCenter.x+i,z=garageCenter.z+j
  assert.equal(ground('home',0,x,z),0)
  assert.ok(garageReserved(x,z))
  assert.ok(!nearYard(x,z)&&!nurseryReserved(x,z)&&!tailorReserved(x,z))
  assert.ok(homeLots.every(([a,b])=>Math.abs(a-x)>3||Math.abs(b-z)>4))
  assert.equal(mailboxAt(x,z),undefined)
 }
 assert.ok(!nearGarage(garageCenter.x,garageCenter.z-4))
 assert.ok(nearGarage(garageSpot.x,garageSpot.z))
 assert.ok(!blocked(garageSpot.x,garageSpot.z))
})
test('every mount fits at the entrance, drives out, and stops at the glass doors',()=>{
 const {x,z}=garageSpot
 for(const kind of Object.keys(vehicles)){
  assert.ok(clearance('home',0,x,z,kind,blocked))
  let out={x,z},back={x,z}
  for(let n=0;n<14;n++){
   out=drive('home',0,out.x,out.z,0,1,.05,kind,blocked)
   back=drive('home',0,back.x,back.z,0,-1,.05,kind,blocked)
  }
  assert.ok(out.z>z+2)
  assert.ok(back.z>=garageCenter.z+2.75+vehicles[kind].radius)
 }
})
test('the plaza, both mail stops, nursery and boutique can route to the garage',()=>{
 const pass=(x,z)=>ground('home',0,x,z)!==null&&!blocked(x,z)
 for(const start of [{x:0,z:2},mailStop(0),mailStop(1),yardSpot,tailorSpot]){
  const path=route(start,garageSpot,pass)
  assert.deepEqual(path.at(-1),garageSpot)
 }
})
