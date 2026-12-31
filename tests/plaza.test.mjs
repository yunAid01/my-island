import test from 'node:test'
import assert from 'node:assert/strict'
import {gardenLane,settle} from '../src/world/talk/community.ts'
import {advance,ground,span} from '../src/world/travel/journey.ts'
import {route,stride} from '../src/world/land/footpath.ts'
import {freeGround} from '../src/world/plaza/village-decor.ts'
import {readSpot} from '../src/world/talk/resume.ts'
import {clearance} from '../src/world/city/driving.ts'
import {homeSites} from '../src/world/homestead/sites.ts'
import {plaza,compass} from '../src/world/plaza/plaza.ts'
import {plazaTree} from '../src/world/land/walk.ts'
import {vehicles} from '../src/world/vehicles/garage.ts'
test('the entire courtyard and side lanes stay clear of cottage footprints',()=>{
 const people=settle('home',0).residents
 const clear=(x,z)=>ground('home',0,x,z)===0 &&
  people.every(h=>Math.abs(h.x-x)>=2.04||Math.abs(h.z-1.45-z)>=1.86)
 for(let x=-6;x<=6;x+=.25)for(let z=-3;z<=7;z+=.25){
  if((x/6)**2+((z-2.2)/5.15)**2<=1)assert.ok(clear(x,z),'courtyard obstruction')
 }
 // One neighbour lives on the flat lawn, two on level terraces above the beach.
 for(const [i,p] of people.slice(0,3).entries()){
  assert.ok(Math.abs(p.x)>7.3,'door too close to plaza')
  const floor=ground('home',0,p.x,p.z)
  for(const dx of [-2,0,2])for(const dz of [-1.6,0,1.6])assert.ok(Math.abs(ground('home',0,p.x+dx,p.z-1.45+dz)-floor)<.02)
  assert.ok(Math.abs(floor+(i?.28:0))<.05)
 }
 for(const side of [-1,1]){
  const route=gardenLane(side)
  for(let i=1;i<route.length-1;i++){
   const [x,z]=route[i-1],[u,v]=route[i]
   for(let k=0;k<=20;k++)for(const edge of [-.91,.91]){
    assert.ok(clear(x+(u-x)*k/20,z+(v-z)*k/20+edge),'blocked walking lane')
   }
  }
 }
})
test('neighbours live apart from each other, two of them on capes of their own',()=>{
 const people=settle('home',0).residents
 assert.equal(people.length,5)
 people.forEach((p,i)=>people.slice(i+1).forEach(q=>assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>9)))
 for(const p of people.slice(3))assert.ok(Math.abs(p.x)>110)
})
test('all four homes have accessible porches and solid interiors, and the first plots are lawn',()=>{
 for(const {x,z} of homeSites)for(const [dz,free] of [[5,true],[2,false],[0,false],[-4.5,true]])assert.equal(ground('home',0,x,z+dz)!==null,free,x+' '+dz)
 for(const x of [-4,4])assert.equal(ground('home',0,x*span,-4*span),0)
})

const tree={x:0,z:-6}
test('the central fir stops feet at the trunk instead of the canopy on all sides',()=>{
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16
  for(const r of [0,.9,1.1,1.2,1.5,2,3,4,5,6]){
   const spot={zone:'home',seed:0,x:tree.x+r*Math.cos(a),z:tree.z+r*Math.sin(a),yaw:a}
   const inside=r<1.15
   assert.equal(ground('home',0,spot.x,spot.z),inside?null:0,'radius '+r+' at '+i)
   assert.deepEqual(readSpot(spot),inside?null:spot)
  }
 }
 let p={x:0,z:3}
 for(let i=0;i<60;i++)p=advance('home',0,p.x,p.z,0,-1,.05)
 assert.ok(p.z-tree.z>=1.15&&p.z-tree.z<=1.15+.28)
})
test('walking directions route around the trunk at close range and leave a clear front lane',()=>{
 const clear=(x,z)=>ground('home',0,x,z)!==null
 const end={x:0,z:tree.z+2.1}
 assert.deepEqual(route({x:0,z:4},end,clear),[end])
 let p={x:tree.x,z:tree.z-2}
 const path=route(p,end,clear)
 assert.ok(path.length>1)
 while(path.length){
  p=stride(p,path,.09)
  assert.ok(clear(p.x,p.z))
  assert.ok(Math.hypot(p.x-tree.x,p.z-tree.z)<3)
 }
 assert.deepEqual(p,end)
 for(const [x,z] of [[0,-1],[0,-4],[-2,-6],[2,-6],[0,-8]]){
  assert.ok(clear(x,z))
  assert.equal(freeGround(x,z),false,'keep the lane free of placed furniture')
 }
})
test('every ride fits under the fir branches without parking through the trunk',()=>{
 for(const [kind,{radius}] of Object.entries(vehicles)){
  const fits=d=>clearance('home',0,tree.x+d,tree.z,kind,()=>false)
  assert.ok(fits(1.2+radius))
  assert.ok(!fits(1.1+radius))
 }
})

test('both sides of each lane leave room for families, their mail and staged decor',async()=>{
 const {allMailPosts}=await import('../src/world/mail/mailbox.ts')
 const people=settle('home',0).residents
 for(const side of [-1,1]){
  const lane=gardenLane(side)
  for(let i=1;i<lane.length;i++){
   const [x,z]=lane[i-1],[u,v]=lane[i]
   const d=Math.hypot(u-x,v-z)
   for(let k=0;k<=20;k++){
    const px=x+(u-x)*k/20,pz=z+(v-z)*k/20
    assert.ok(!freeGround(Math.round(px),Math.round(pz)),'a seat might block the path at '+px+','+pz)
    for(const post of allMailPosts)assert.ok(Math.hypot(px-post.x,pz-post.z)>1.94,'post in path')
    for(const side of [-.94,.94]){
     const a=px+side*(v-z)/d,b=pz-side*(u-x)/d
     for(const house of people)assert.ok(Math.abs(house.x-a)>2.04||Math.abs(house.z-1.45-b)>1.86,'cottage cuts the lane')
    }
   }
  }
 }
})
test('an expanded orchard leaves a clear lane on both sides of the west path',async()=>{
 const {orchardSites}=await import('../src/world/farming/orchard.ts')
 const stops=gardenLane(-1)
 for(let j=1;j<stops.length;j++){
  const [x,z]=stops[j-1],[u,v]=stops[j]
  for(let k=0;k<=40;k++){
   const a=x+(u-x)*k/40,b=z+(v-z)*k/40
   for(const [tx,tz] of orchardSites)assert.ok(Math.hypot(a-tx,b-tz)>=1.8,'tree on the promenade')
  }
 }
})
test('the fir and the star in the paving share the middle of the rings',()=>{
 for(const p of [plazaTree,compass])assert.deepEqual([p.x,p.z],[plaza.x,plaza.z])
 // The star's points reach past the trunk's grate and its rim stays on the court.
 assert.ok(compass.rim*1.96/2.5>4&&compass.rim<plaza.rz-3.1)
})
