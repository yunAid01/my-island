import assert from 'node:assert/strict'
import {test} from 'node:test'
import {airOf,altitude,dragonFlight,heightOver,insideSky,landingSpot,roomy,skies} from '../src/world/vehicles/dragon-flight.ts'
import {stillGround} from '../src/world/travel/journey.ts'
import {tower} from '../src/world/homestead/lighthouse.ts'
import {readPose} from '../src/world/talk/pair.ts'
import {ids} from '../src/world/land/terrain.ts'

const free=()=>false
const fly=(f,id,p,dx,dz,seconds,blocked=free)=>{for(let t=0;t<seconds;t+=.04)p=f.step(id,0,p,dx,dz,.04,blocked);return p}
test('왕용용이 stands until the first step, then crosses the sea in full flight',()=>{
 const f=dragonFlight(),start={x:0,y:stillGround('home',0,0,4),z:4}
 assert.deepEqual(fly(f,'home',start,0,0,1),start);assert.equal(f.aloft(),false)
 let p=fly(f,'home',start,-1,0,.5),low=p.y
 assert.ok(low>start.y&&low<skies.home.cruise/2,'it rises, it does not jump')
 p=fly(f,'home',p,0,0,3)
 assert.equal(p.y,skies.home.cruise,'and stays up when the keys are let go')
 p=fly(f,'home',p,-1,0,30)
 assert.equal(stillGround('home',0,p.x,p.z),null);assert.equal(p.x,insideSky('home',-999,p.z).x)
})
test('low over the ground walls still hold, above the roofs they do not',()=>{
 const wall=x=>x>3,f=dragonFlight()
 let p=fly(f,'home',{x:0,y:0,z:4},1,0,1,wall);assert.ok(p.x<3)
 p=fly(f,'home',p,1,0,3,wall);assert.ok(p.x>20)
})
test('the way climbs gently over every peak and never leaves the map',()=>{
 assert.ok(altitude('home',tower.x,tower.z)>38)
 for(const id of ids){
  const {cruise,peaks=[]}=skies[id]
  for(const [x,z,r,top] of peaks)for(let a=0;a<6.3;a+=.3)assert.ok(altitude(id,x+r*Math.sin(a),z+r*Math.cos(a))>top+1.5)
  for(let x=-280;x<280;x+=9)for(let z=-230;z<230;z+=9){
   const y=altitude(id,x,z);assert.ok(y>=cruise);assert.ok(Math.abs(altitude(id,x+.5,z)-y)<.5)
  }
  const e=insideSky(id,900,900);assert.ok(Math.hypot(e.x,e.z)<420)
 }
})
test('friends still receive a rider who slides along any edge of the map',()=>{
 const pose={role:1,seed:0,yaw:0,wave:false,action:'',age:0,vehicle:'dragon'}
 for(const zone of ids)for(let a=0;a<6.3;a+=.1){
  const at=insideSky(zone,900*Math.sin(a),900*Math.cos(a))
  assert.ok(readPose({...pose,zone,...at,y:altitude(zone,at.x,at.z)},0),zone+' '+JSON.stringify(at))
 }
})
test('it comes down on firm ground only, beside a roof or the shore',()=>{
 const f=dragonFlight();let p=fly(f,'home',{x:0,y:0,z:4},0,1,2.4)
 const roof=(x,z)=>Math.hypot(x-p.x,z-p.z)<4,here={...p}
 assert.ok(f.land('home',0,p,roof));let n=0
 while(!p.landed&&n++<200)p=f.step('home',0,p,1,1,.04,roof)
 assert.equal(f.aloft(),false);assert.equal(p.y,stillGround('home',0,p.x,p.z))
 assert.ok(Math.hypot(p.x-here.x,p.z-here.z)>4&&roomy('home',0,p.x,p.z,free))
 const sea={x:-270,y:20,z:220}
 assert.equal(landingSpot('home',0,sea.x,sea.z,free),null)
 assert.ok(landingSpot('home',0,sea.x,sea.z,free,320),'a ride cut short always finds land')
})
test('a friend sees the flight from the height alone',()=>{
 assert.equal(airOf(heightOver('home',0,{x:0,y:stillGround('home',0,0,4),z:4})),0)
 assert.equal(airOf(heightOver('home',0,{x:-270,y:skies.home.cruise,z:220})),1)
})
