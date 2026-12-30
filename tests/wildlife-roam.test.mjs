import test from 'node:test'
import assert from 'node:assert/strict'
import {roamAnchor,wildlifeRoam} from '../src/world/nature/wildlife-roam.ts'
import {wildlifeGround} from '../src/world/nature/wildlife-ground.ts'
import {habitat,visibleWildlife} from '../src/world/land/biome.ts'
import {homeReserved} from '../src/world/nature/forage.ts'

const start={x:0,y:0,z:0}
test('excursions are bounded, repeatable, and never cross an intervening thin obstacle',()=>{
 const floor=(x,z)=>Math.abs(x)<5&&Math.abs(z)<4&&!(z>1.7&&z<2.1)?x*.03:null
 const roam=wildlifeRoam(start,0,0,false,floor)
 let moved=0
 for(let t=0;t<120;t+=.025){
  const p=roam(t)
  assert.notEqual(floor(p.x,p.z),null)
  assert.ok(Math.abs(p.y-floor(p.x,p.z))<.000001)
  moved=Math.max(moved,Math.hypot(p.x,p.z))
  assert.deepEqual(roam(t),p)
 }
 assert.ok(moved>1.2&&moved<5)
 assert.deepEqual(roam(0),startWithYaw)
})
const startWithYaw={...start,yaw:0}

test('hop travel holds the feet through planted intervals and does not snap direction',()=>{
 const roam=wildlifeRoam(start,0,0,true,()=>0)
 let last=roam(0),travel=0,planted=0
 for(let t=.005;t<100;t+=.005){
  const p=roam(t),d=Math.hypot(p.x-last.x,p.z-last.z)
  const a=Math.atan2(Math.sin(p.yaw-last.yaw),Math.cos(p.yaw-last.yaw))
  assert.ok(Math.abs(a)<.06,'continuous turns, including loop seam')
  if(p.hop!==undefined&&last.hop!==undefined&&p.hop>last.hop){
   if(p.hop<.16||last.hop>.84){assert.ok(d<1e-8);planted++}
   else travel+=d
  }
  last=p
 }
 assert.ok(travel>10&&planted>100)
})

test('unsafe old anchors relocate locally or stay absent, never making a forbidden route',()=>{
 assert.deepEqual(roamAnchor(start,(x,z)=>Math.hypot(x,z)>.2?0:null),{x:0,y:0,z:.75})
 assert.equal(roamAnchor(start,()=>null),null)
 assert.deepEqual(wildlifeRoam(start,0,0,true,()=>null)(100),startWithYaw)
})

test('real home and sky roaming samples keep critters on checked terrain and away from reserved areas',()=>{
 for(const id of ['home','sky']){
  const floor=wildlifeGround(id,0)(.65)
  const source=habitat(id,0).filter(p=>p.index===1),ranks=[0,2,4,5,7]
  for(const rank of ranks.filter(visibleWildlife)){
   const old=source[rank];if(!old||id==='home'&&homeReserved(old.x,old.z))continue
   const a=roamAnchor(old,floor);if(!a)continue
   const roam=wildlifeRoam(a,old.yaw,rank,true,floor)
   for(let t=0;t<45;t+=.6){
    const p=roam(t),y=floor(p.x,p.z)
    assert.notEqual(y,null,id+': '+JSON.stringify(p))
    assert.ok(Math.abs(p.y-y)<.04)
   }
  }
 }
})
