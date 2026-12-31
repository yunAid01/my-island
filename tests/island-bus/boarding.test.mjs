import test from 'node:test'
import assert from 'node:assert/strict'
import {setWestStationLayout} from '../../src/world/city/city.ts'
import {boardWay,door,kerb,stageAt} from '../../src/world/island-bus/boarding.ts'
import {busHalf,busLength} from '../../src/world/island-bus/lane.ts'
import {bayPlace,busOn,courseBy,courseCount} from '../../src/world/island-bus/lines/course.ts'
import {lines} from '../../src/world/island-bus/lines/plan.ts'
import {atBay,restAt,wayTo} from '../../src/world/island-bus/lines/rest.ts'
import {cushion,inBus,petPlace,riderSeat} from '../../src/world/island-bus/seats.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {busCrew} from '../../src/render/island-bus/crew.ts'
setWestStationLayout(true)
const local=(b,p)=>{const s=Math.sin(b.yaw),c=Math.cos(b.yaw),x=p.x-b.x,z=p.z-b.z;return [x*c-z*s,x*s+z*c]}
test('one gets on through the door, a step at a time, and down again the same way',()=>{
 const bus={x:4,y:1,z:-3,yaw:.7,pitch:0}
 for(const side of [1,-1])for(const [seat,high] of [...[0,1,2,3].map(r=>[riderSeat(r),.43]),...[0,1,2,3].map(k=>[petPlace(0,k),cushion])]){
  const from={...kerb(bus,side,3),y:1},way=boardWay(from,[kerb(bus,side)],bus,side,seat,high)
  assert.ok(way.time<3.5,'takes '+way.time)
  for(const back of [false,true]){
   let last
   for(let t=0;t<=way.time+.05;t+=1/60){
    const p=stageAt(way,t,back),[u,v]=local(bus,p)
    if(last){assert.ok(Math.hypot(p.x-last.x,p.z-last.z)<.09,'no leap');assert.ok(Math.abs(p.y-last.y)<.05,'no throw')}
    if(Math.abs(Math.abs(u)-busHalf)<.08)assert.ok(Math.abs(v-door.z)<.05,'through the wall at '+u+' '+v)
    last=p
   }
   const end=back?from:inBus(bus,seat,high);assert.ok(Math.hypot(last.x-end.x,last.y-end.y,last.z-end.z)<.02)
  }
 }
})
test('there is ground before the door at every stop',()=>{
 for(let k=0;k<courseCount;k++){const c=courseBy(k);for(const h of c.halts){const p=busOn(c,h.d);assert.ok([1,-1].some(s=>{const q=kerb(p,s);return walkingGround('home',0,q.x,q.z)!==null}),k+' '+h.id)}}
})
test('drivers on their break stay on firm ground and out of the way of every other bus',()=>{
 lines.forEach((_,line)=>{
  const acts=new Set()
  for(let t=0;t<84;t+=14){
   const rest=restAt(line,t);acts.add(rest.act)
   const spots=[atBay(line,{u:rest.at.u,v:rest.at.v}),...wayTo(line,rest)]
   for(const p of spots){
    assert.notEqual(walkingGround('home',0,p.x,p.z),null)
    lines.forEach((_,k)=>{const [u,v]=local(bayPlace(k),p);assert.ok(Math.abs(u)>busHalf+.3||Math.abs(v)>busLength/2+.3,line+' in bay '+k)})
    for(let k=0;k<courseCount;k++){const c=courseBy(k);if(c.line===line)continue;for(let d=0;d<c.total;d+=.5){const q=busOn(c,d);assert.ok(Math.hypot(q.x-p.x,q.z-p.z)>busHalf+.25,`${line} ${rest.act} in the way of ${k} at ${d}`)}}
   }
  }
  assert.ok(acts.size>=3,'does different things')
 })
})
test('a driver is back within a few seconds when somebody comes, and at the wheel when the bus is wanted',()=>{
 for(const line of [0,1,2,3])for(const start of [10,25,38,52,66,80]){
  const him=busCrew()[line],bay=bayPlace(line),far={x:bay.x,z:bay.z+30},guest=atBay(line,{u:0,v:4});let t=start,last
  const run=(seconds,driving,who)=>{for(const end=t+seconds;t<end;t+=1/30){him.tick(bay,driving,who,t,t);const p={...him.pose};if(last)assert.ok(Math.hypot(p.x-last.x,p.z-last.z)<.2,`${line} ${start} leaps at ${t}`);last=p}}
  run(9,false,far);run(4,false,guest);assert.ok(him.atPost(),`${line} ${start} at his post`)
  run(5,false,far);run(5,true,guest);assert.ok(him.pose.drive&&!him.busy(t),`${line} ${start} drives`)
  run(4,false,far);assert.ok(!him.pose.drive&&!him.busy(t))
 }
})
test('a driver who has gone home is not to be found where he was last seen',()=>{
 const him=busCrew()[1],bay=bayPlace(1);him.tick(bay,false,undefined,5,5);assert.ok(him.here(5.5));assert.ok(!him.here(7))
})
