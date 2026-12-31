import test from 'node:test'
import assert from 'node:assert/strict'
import {nurseryBlocked,yardCenter} from '../../src/world/homes/boksul-yard.ts'
import {homeSolid} from '../../src/world/homestead/sites.ts'
import {selectWestStation} from '../../src/world/homestead/station-layout.ts'
import {busOn as lineBusOn,courseBy,courseCount} from '../../src/world/island-bus/lines/course.ts'
import {tripLength} from '../../src/world/island-bus/lane.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {selectHillHamlet} from '../../src/world/residents/club/hill-hamlet.ts'
import {lesson,rowPlace,trainTime} from '../../src/world/pet-home/lessons.ts'
import {besideBus,schoolRoad} from '../../src/world/pet-home/school-road.ts'
import {again,busDuring,busOn,cycle,driveFrom,home,leave,runAt,schoolDay,shift} from '../../src/world/pet-home/school-run.ts'

selectHillHamlet(5);selectWestStation(true)
const homes=[0,1,2,3,4],noon=1_800_000_000
test('the school road reaches every home without a wall or a step, the one on the hill too',()=>{
 for(const i of homes){
  const r=schoolRoad(i)
  r.line.forEach(([x,z],k)=>{assert.ok(!homeSolid(x,z)&&!nurseryBlocked(x,z),`${i}: ${x},${z}`);if(k)assert.ok(Math.abs(r.rise[k]-r.rise[k-1])<.35)})
  assert.ok(Math.hypot(r.line[0][0]-yardCenter.x,r.line[0][1]-yardCenter.z)<18)
  for(const at of [-2,0,2]){const p=besideBus(r,-1,at,0);assert.notEqual(walkingGround('home',0,p.x,p.z),null)}
 }
 // The hill's own minibus stands at the end of its road, beyond the school bus.
 const mine=besideBus(schoolRoad(4),-1,0,0),other=(c=>lineBusOn(c,c.total))(Array.from({length:courseCount},(_,k)=>courseBy(k)).find(c=>c.halts.at(-1).id==='hill'));assert.ok(Math.hypot(mine.x-other.x,mine.z-other.z)>6)
})
test('every drive is done in time for class and before the next family arrives',()=>{
 for(const i of homes)for(let k=0;k<30;k++){
  const r=schoolRoad(i),start=noon+k*cycle+i*shift,out=driveFrom(i,r,-1,start+leave),back=driveFrom(i,r,1,start+again)
  assert.ok(leave+out.time+7+5*1.05+7<home,`home ${i} needs ${out.time}`)
  assert.ok(Math.abs(out.at(out.time)-tripLength(r.length))<.3)
  assert.ok(again+back.time+20<cycle)
  // The bus in front of the kindergarten has left when the next one drives in.
  const next=(i+1)%5,wait=shift
  assert.ok(again+6<wait+leave+driveFrom(next,schoolRoad(next),-1,start+wait+leave).time)
  let last
  for(let e=leave;e<again+back.time;e+=.25){
   const d=busDuring(out,back,e);if(!d.driving){last=undefined;continue}
   const p=busOn(r,d.way,d.d);if(last)assert.ok(Math.hypot(p.x-last.x,p.z-last.z)<4,'no jump');last=p
  }
 }
})
test('the first turn after they are let loose is always a school day, later ones not always',()=>{
 for(const role of homes){
  const since=noon+13,{k}=runAt(role,since)
  assert.equal(schoolDay(role,k,since),false)
  assert.equal(schoolDay(role,k+1,since),true)
  const days=Array.from({length:200},(_,n)=>schoolDay(role,k+2+n,since)).filter(Boolean).length
  assert.ok(days>120&&days<180)
 }
})
test('in class the pets stay in the yard, apart from each other and off the middle',()=>{
 for(const count of [1,3,5])for(let u=0;u<28;u+=.2){
  const all=Array.from({length:count},(_,i)=>lesson(u,26,i,count,1))
  for(const [i,a] of all.entries()){
   assert.ok(!nurseryBlocked(a.x,a.z));assert.ok(Math.hypot(a.x-yardCenter.x,a.z-yardCenter.z)>1.7)
   for(const b of all.slice(i+1))assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.7)
  }
 }
 assert.ok(trainTime(10)>0&&rowPlace(0,1).x===yardCenter.x)
})
