import test from 'node:test'
import assert from 'node:assert/strict'
import {railLoop,railStops,railCrossings} from '../../../../src/world/island-rail/route.ts'
import {homeHeight} from '../../../../src/world/homes/home.ts'
import {span} from '../../../../src/world/harbor/harbor.ts'
import {railAt,railLength,railNear} from '../../../../src/world/island-rail/line.ts'
import {railScale} from '../../../../src/world/island-rail/size.ts'
import {stops,trackAt} from '../../../../src/world/island-rail/stops.ts'
import {depthAt} from '../../../../src/world/land/basins.ts'

const gap=([x,z])=>Math.min(...railLoop.map(([a,b])=>Math.hypot(a-x,b-z)))
test('the loop closes on itself with even steps and bends a coach can follow',()=>{
 const n=railLoop.length
 let length=0,area=0
 railLoop.forEach(([x,z],i)=>{
  const [a,b]=railLoop[(i+1)%n],step=Math.hypot(a-x,b-z);length+=step;area+=(z*a-x*b)/2
  assert.ok(step>.4&&step<1.3,'step '+i+' is '+step)
  const [p,q]=[railLoop[(i+n-4)%n],railLoop[(i+4)%n]],turn=Math.atan2(q[0]-x,q[1]-z)-Math.atan2(x-p[0],z-p[1])
  assert.ok(Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn)))<.62,'bend at '+x+','+z)
 })
 // The original 468 m circuit enclosed 16,108 square metres.
 assert.ok(length>600&&length<660,length)
 assert.ok(area/16108>1.5,area)
})
test('both sides of the line stay on grass',()=>{
 const n=railLoop.length
 railLoop.forEach(([x,z],i)=>{
  const [a,b]=railLoop[(i+n-1)%n],[c,d]=railLoop[(i+1)%n],l=Math.hypot(c-a,d-b)
  for(const s of [-1.9*railScale,1.9*railScale]){
   const u=x-s*(d-b)/l,v=z+s*(c-a)/l
   assert.ok(homeHeight(u/span,v/span)>-.27,'sand at '+u.toFixed(1)+','+v.toFixed(1))
   assert.ok(!depthAt('home',u,v),'water at '+u.toFixed(1)+','+v.toFixed(1))
  }
 })
})
test('five named stops and six crossings sit on the line and never on each other',()=>{
 assert.deepEqual(railStops.map(s=>s.name),['노을멍역','아침먹고역','깜깜끝역','반짝돌역','다모여역'])
 assert.equal(railCrossings.length,6)
 for(const p of railCrossings)assert.ok(gap(p)<.6,p+' is '+gap(p)+' off the line')
 // The spots are where the platforms were drawn; the track runs straight past them.
 for(const s of stops)assert.ok(Math.abs(railNear(s.x,s.z).d-trackAt)<.35,s.name+' leaves a gap to the train')
 // Room for the platform, its end steps and the keeper's post.
 for(const s of stops)for(const c of railCrossings)assert.ok(Math.hypot(s.x-c[0],s.z-c[1])>s.half+3.9*railScale-1,s.name+' stands on a crossing')
})

test('the broad east and west curves follow the visible beach instead of cutting across town',()=>{
 let close=0,total=0
 for(let s=0;s<railLength;s+=2){
  const {x,z,yaw}=railAt(s)
  if(Math.abs(x)<70||z<-53)continue
  total++
  const u=x-18*Math.cos(yaw),v=z+18*Math.sin(yaw)
  if(homeHeight(u/span,v/span)<-.65)close++
 }
 // The two southern arms put lawn where the line used to run straight above the sand.
 assert.ok(close>=total*.7,close+'/'+total)
})
