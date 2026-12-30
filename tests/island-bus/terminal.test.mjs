import test from 'node:test'
import assert from 'node:assert/strict'
import {setWestStationLayout} from '../../src/world/city/city.ts'
import {districtLane} from '../../src/world/harbor/harbor-district.ts'
import {deckDepth,stops,stopSpace} from '../../src/world/island-rail/stops.ts'
import {homeHeight} from '../../src/world/homes/home.ts'
import {rise,span} from '../../src/world/harbor/harbor.ts'
import {restSeatAt} from '../../src/world/homestead/rest-seats.ts'
import {busAt,tripLength} from '../../src/world/island-bus/lane.ts'
import {busRoads} from '../../src/world/island-bus/road.ts'
import {busBlocked,driverPlace,signPlace,standPlace} from '../../src/world/island-bus/stand.ts'
import {fromTerminal,terminal,terminalBlocked,terminalReserved,terminalSeats} from '../../src/world/island-bus/terminal.ts'
import {freeGround} from '../../src/world/plaza/village-decor.ts'

setWestStationLayout(true)
const {wide,deep}=terminal
test('the terminal stands on the level lawn as it was, clear of the buses and their signs',()=>{
 for(let x=-wide;x<=wide;x+=.5)for(let z=-deep;z<=deep+2;z+=.5){const [u,v]=fromTerminal([x,z]);assert.ok(Math.abs(homeHeight(u/span,v/span)*rise)<.02,[u,v].join())}
 busRoads().forEach((r,i)=>{
  for(const way of [1,-1]){
   for(let d=0;d<=tripLength(r.length);d+=.5){const p=busAt(i,way,d);if(Math.hypot(p.x-terminal.x,p.z-terminal.z)<9)for(const a of [-1.8,0,1.8])for(const b of [-.9,.9])assert.ok(!terminalBlocked(p.x+a*Math.sin(p.yaw)+b*Math.cos(p.yaw),p.z+a*Math.cos(p.yaw)-b*Math.sin(p.yaw)),'a bus hits the wall')}
   for(const p of [driverPlace(i,way),signPlace(i,way)])assert.ok(!terminalReserved(p.x,p.z))
  }
 })
})
test('one walks in from the road and stops at walls, booth and bench',()=>{
 for(let z=4.5;z>=0;z-=.1)assert.ok(!busBlocked(...fromTerminal([1.1,z])),'way in '+z)
 for(const p of [[-1.7,0],[1.1,-deep],[wide,0],[-wide,0],[1.1,-1]])assert.ok(busBlocked(...fromTerminal(p)),p.join())
 // No way through any wall.
 for(let x=-wide;x<=wide;x+=.2)assert.ok(terminalBlocked(...fromTerminal([x,-deep+.1])))
})
test('three can sit on the bench, and nothing is planted or placed there',()=>{
 for(const s of terminalSeats){assert.equal(restSeatAt(s.x,s.z),s);const out=[s.x+Math.sin(s.yaw)*.95,s.z+Math.cos(s.yaw)*.95];assert.ok(!busBlocked(...out),'no room to stand up')}
 assert.ok(!freeGround(Math.round(terminal.x),Math.round(terminal.z)))
})
test('station and terminal stand in one line, with the stops of the buses along their front',()=>{
 const s=stops.find(s=>s.id==='lantern'),turn=a=>Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))
 assert.ok(turn(s.ry+Math.PI-terminal.yaw)<.01)
 const [x,z]=fromTerminal([0,deep+.25]),front=stopSpace(s,x,z);assert.ok(Math.abs(front.z+deckDepth)<.05,'fronts out of line '+front.z)
 for(const p of [standPlace(2,1),standPlace(4,1)]){const a=turn(p.yaw-terminal.yaw-Math.PI/2);assert.ok(Math.min(a,Math.PI-a)<.3,'a bus stands askew '+a)}
 // From the last step of the platform one reaches the waiting room on paving.
 for(let z=0;z<=deep+1.4;z+=.3)assert.ok(districtLane(...fromTerminal([-4.55,z]),1.3))
})
