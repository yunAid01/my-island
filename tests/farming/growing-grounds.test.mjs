import test from 'node:test'
import assert from 'node:assert/strict'
import {farmFigures,farmyards,growingBlocked,orchardArch,orchardGates,orchardGround,orchardHedges} from '../../src/world/farming/growing-grounds.ts'
import {onFarm} from '../../src/world/farming/fields.ts'
import {farmCenters} from '../../src/world/farming/farm-beds.ts'
import {nearOrchard,orchardSites} from '../../src/world/farming/orchard.ts'
import {freeGround} from '../../src/world/plaza/village-decor.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {wideBlocked} from '../../src/world/homestead/reserved.ts'
import {workStance,atWorkReach} from '../../src/world/forge/work-stance.ts'

test('hedges and rails take no spot that a saved bed or ornament could hold',()=>{
 let open=0
 for(let x=-46;x<=33;x++)for(let z=-16;z<=27;z++)if(freeGround(x,z)){
  open++
  for(const dx of [-1.15,-.6,0,.6,1.15])for(const dz of [-1.15,-.6,0,.6,1.15])if(x%3===0&&z%3===0||Math.max(Math.abs(dx),Math.abs(dz))<.88)
   assert.ok(!growingBlocked(x+dx,z+dz),`${x},${z}`)
 }
 assert.ok(open>600)
})
test('the hedge closes on corners, gates, the arch or the lane and nowhere else',()=>{
 const g=orchardGround,ends=orchardHedges.flatMap(([x,z,u,v])=>[[x,z],[u,v]])
 const near=([x,z],[u,v],r)=>Math.hypot(x-u,z-v)<r
 const goals=[...orchardGates.flatMap(([x,z,turn])=>[-1,1].map(s=>turn?[x,z+s*1.2]:[x+s*1.2,z])),[orchardArch.x,orchardArch.z+orchardArch.half],[g.left,g.back],[g.left,g.front],[g.right,g.front],[-26,g.back]]
 for(const e of ends)assert.ok(goals.some(q=>near(e,q,.4)),String(e))
 for(const q of goals)assert.ok(ends.some(e=>near(e,q,.4)),String(q))
 for(const [x,z] of Object.values(farmFigures))assert.ok(onFarm(x,z)&&farmCenters.every(([a,b])=>Math.hypot(a-x,b-z)>1.6))
})
test('orchard and farmyards lie apart, each round its own trees or beds',()=>{
 for(const y of farmyards)assert.ok(y.z-y.d>orchardGround.front+.5||y.x-y.w>orchardGround.right+.5)
 for(const [x,z] of orchardSites)assert.ok(x>orchardGround.left&&x<orchardGround.right&&z>orchardGround.back&&z<orchardGround.front&&nearOrchard(x,z))
 for(const [x,z] of farmCenters)assert.ok(farmyards.some(y=>Math.abs(x-y.x)<y.w&&Math.abs(z-y.z)<y.d))
})
test('every bed and fruit tree can still be reached on foot and worked from any side',()=>{
 const step=.4,key=(i,j)=>i+'/'+j,shut=(x,z)=>wideBlocked(x,z)||walkingGround('home',0,x,z)===null||orchardSites.some(([a,b])=>Math.hypot(x-a,z-b)<.8)
 const seen=new Set([key(-40,0)]),queue=[[-40,0]]
 while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){const x=a*step,z=b*step;if(x<-46||x>33||z<-16||z>27||seen.has(key(a,b))||shut(x,z))continue;seen.add(key(a,b));queue.push([a,b])}}
 const walked=(x,z)=>[-1,0,1].some(i=>[-1,0,1].some(j=>seen.has(key(Math.round(x/step)+i,Math.round(z/step)+j))))
 for(const [list,reach] of [[orchardSites,2.04],[farmCenters,1.34]])for(const [x,z] of list){
  const south=workStance({x:99,z:99},{x,z},reach);assert.ok(!growingBlocked(south.x,south.z)&&walked(south.x,south.z),`south of ${x},${z}`)
  for(let a=0;a<6.28;a+=.3){const s=workStance({x:x+3*Math.sin(a)*reach/2.04,z:z+3*Math.cos(a)*reach/2.04},{x,z},reach,growingBlocked);assert.ok(atWorkReach(s,{x,z},reach)&&!growingBlocked(s.x,s.z)&&walked(s.x,s.z),`${x},${z} from ${a.toFixed(1)}`)}
 }
})
