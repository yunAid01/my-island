import test from 'node:test'
import assert from 'node:assert/strict'
import {campusEntry,campusWalk,campusWalkClear,campusWalkY} from '../src/world/campus-pilot/walk.ts'
import {campusHall,campusFountain} from '../src/world/campus-pilot/layout.ts'
function go(start,x,z){let p=start;for(let i=0;i<2000;i++){const dx=x-p.x,dz=z-p.z;if(Math.hypot(dx,dz)<.1)return p;p=campusWalk(p,dx,dz,.04);assert.ok(campusWalkClear(p))}throw Error('unreachable '+JSON.stringify({p,x,z}))}
test('walk from arrival plaza to forecourt and up the twelve stone steps',()=>{
 let p=go(campusEntry,-8,12);p=go(p,6,12);p=go(p,6,4);p=go(p,15,4);p=go(p,15,-10)
 assert.equal(campusWalkY(p),campusHall.base)
 assert.ok(campusWalkClear(p))
})
test('bronze sculpture court can be visited without stepping onto the plinth',()=>{
 const p=go(go(go(campusEntry,-8,12),6,12),6,16)
 let at=go(p,9,18);at=go(at,23,18);at=go(at,30,16);at=go(at,35,15.9)
 assert.ok(campusWalkClear(at));assert.equal(campusWalkClear({x:35,z:14}),false)
})
test('fountain, monument, buildings and path margins block walking',()=>{
 for(const p of [{x:-13,z:36},campusFountain,{x:15,z:-19},{x:-50,z:30},{x:2,z:7}])assert.equal(campusWalkClear(p),false)
 const p=go(campusEntry,-8,12);let next=p
 for(let i=0;i<600;i++)next=campusWalk(next,-1,0,.1)
 assert.ok(next.x>=-20.45&&campusWalkClear(next))
 assert.equal(campusWalk(next,NaN,1,.1),next)
})
