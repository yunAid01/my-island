import test from 'node:test'
import assert from 'node:assert/strict'
import {crossings,seaSeats,spot,tower,underBridge} from '../src/world/homestead/lighthouse.ts'
import {highlandBlocked,highlandLevel} from '../src/world/homestead/highland.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {seaBlocked} from '../src/world/boats/open-sea.ts'
import {shipAt,turnTime} from '../src/world/cruise/timetable.ts'
import {outward,towerView} from '../src/render/highland/tower-view.ts'
import {viewYaw} from '../src/world/land/view.ts'

const at=(a,r)=>({x:tower.x+r*Math.sin(tower.face+a),z:tower.z+r*Math.cos(tower.face+a)}),floor=p=>walkingGround('home',0,p.x,p.z)
const ramp=(from,to,step)=>Array.from({length:Math.ceil(Math.abs(to-from)/step)+1},(_,i,)=>from+(to-from)*Math.min(1,i*step/Math.abs(to-from)))
test('two turns of steps lead from the lawn past the gallery to the deck, never with a jump',()=>{
 const broad=(tower.foot+tower.broad)/2,slim=(tower.inner+tower.outer)/2,out=(tower.rim+tower.edge)/2
 const way=[...ramp(.2,5.7,.01).map(a=>at(a,broad)),...ramp(broad,out,.05).map(r=>at(5.7,r)),...ramp(5.7,Math.PI*2+.25,.01).map(a=>at(a,out)),...ramp(out,slim,.05).map(r=>at(.25,r)),...ramp(.25,5.7,.01).map(a=>at(a,slim)),...ramp(slim,.1,.05).map(r=>at(5.7,r))]
 let last=highlandLevel
 for(const p of way){const y=floor(p);assert.ok(y!==null&&Math.abs(y-last)<.12,[p.x,p.z,y,last].join());assert.ok(!highlandBlocked(p.x,p.z));last=y}
 assert.equal(last,highlandLevel+tower.height)
 // Rails hold on the open side of the steps and round the gallery.
 for(const a of [1.5,3,4.8])for(const r of [tower.broad+.2,tower.edge+.1,tower.outer+.1])assert.equal(floor(at(a,r)),null)
 for(const s of seaSeats)assert.equal(floor(s),highlandLevel+tower.height)
})
test('boats pass under the high arches but not through the piers, and the liners keep well clear',()=>{
 const b=crossings[1],bay=b.long/b.bays
 for(const i of [1,2,3])for(let w=-7;w<=7;w+=.5){const p=spot(b,(i+.5)*bay,w);assert.equal(seaBlocked(p.x,p.z),false,p.x+','+p.z)}
 for(const i of [2,3]){const p=spot(b,i*bay);assert.equal(underBridge(p.x,p.z),false);assert.ok(seaBlocked(p.x,p.z))}
 for(const i of [0,1])for(let t=0;t<turnTime*2;t+=.5){const s=shipAt(i,t);assert.ok(Math.hypot(s.x-tower.x,s.z-tower.z)>42,'at '+t)}
})
test('the lens goes round with the walker, so the tower never comes between them, and right leads up',()=>{
 const view=towerView();let t=0,p=at(.5,8.3);const step=()=>view.follow({...p,y:floor(p)},t+=1/60)
 for(let i=0;i<120;i++)step()
 for(let a=.5;a<5.3;a+=.012){
  p=at(a,8.3);step()
  const yaw=viewYaw+view.turned(),r=Math.atan2(p.x-tower.x,p.z-tower.z)
  assert.ok(Math.cos(yaw-r)>.85,'outside at '+a)
  const q=view.steer(1,0),n=at(a+.05,8.3),l=Math.hypot(n.x-p.x,n.z-p.z)
  assert.ok((q.x*(n.x-p.x)+q.z*(n.z-p.z))/l>.99,'right climbs at '+a)
 }
 assert.equal(outward({x:0,y:0,z:0}),0);p={x:0,z:0}
 for(let i=0;i<400;i++)view.follow({x:0,y:0,z:0},t+=1/60)
 assert.equal(view.turned(),0);assert.deepEqual(view.steer(.3,-.4),{x:.3,z:-.4})
})
