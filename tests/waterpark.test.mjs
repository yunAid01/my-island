import test from 'node:test'
import assert from 'node:assert/strict'
import {waterparkDeck as d,waterparkGate as g,waterparkGoal as goal,waterparkPools,waterparkGround,waterparkSwimming,waterparkProps,waterparkLadder,nearWaterparkSlide,waterparkSlidePoint,waterparkSlideDuration,waterparkSlideEnd,waterparkRide} from '../src/world/waterpark/waterpark.ts'
import {bufferedRoute} from '../src/world/land/footpath.ts'
import {walkingGround,advance} from '../src/world/travel/journey.ts'
import {freeGround} from '../src/world/plaza/village-decor.ts'
import {height} from '../src/world/land/terrain.ts'
import {span} from '../src/world/land/scale.ts'
import {harbor} from '../src/world/harbor/harbor.ts'
test('new deck extends the original west lookout, on previously submerged terrain',()=>{
 for(let x=d.left+.6;x<d.right-.4;x+=1)for(let z=d.back+.5;z<d.front-.5;z+=1)assert.ok(height('home',x/span,z/span,0)*2.8<-1.3)
 const z=goal.z
 for(let x=-1.5;x>=goal.x;x-=.11)assert.notEqual(walkingGround('home',0,x,z),null,`${x},${z}`)
 assert.notEqual(walkingGround('home',0,goal.x,goal.z),null)
 assert.equal(walkingGround('home',0,-8.7,g.back-.4),null)
 assert.equal(walkingGround('home',0,d.left-.1,goal.z),null)
 assert.equal(freeGround(-19,106),false);assert.equal(freeGround(-12,106),false)
 assert.ok(bufferedRoute({x:0,z:harbor('home',0).start+1},goal,(x,z)=>walkingGround('home',0,x,z)!==null).length)
 for(const r of waterparkProps)assert.equal(waterparkGround((r.left+r.right)/2,(r.back+r.front)/2),null)
})
test('both pools have gradual descent, shallow water and a dry walkable return route',()=>{
 for(const p of waterparkPools){
  const z=(p.front+p.back)/2,x=(p.left+p.right)/2
  assert.ok(waterparkSwimming(x,z));assert.equal(waterparkGround(x,z),d.y-p.depth)
  assert.ok(!waterparkSwimming(p.right+.05,z))
 }
 const p=waterparkPools[0],z=(p.front+p.back)/2
 let pos={x:p.right+.3,z}
 for(let i=0;i<12;i++)pos=advance('home',0,pos.x,pos.z,-1,0,.05)
 assert.ok(waterparkSwimming(pos.x,pos.z));assert.ok(pos.y<d.y-.18)
 for(let i=0;i<12;i++)pos=advance('home',0,pos.x,pos.z,1,0,.05)
 assert.ok(!waterparkSwimming(pos.x,pos.z));assert.equal(pos.y,d.y)
})
test('slide climbs from reachable stairs then glides into the main pool',()=>{
 assert.ok(nearWaterparkSlide(waterparkLadder.x,waterparkLadder.z));assert.notEqual(walkingGround('home',0,waterparkLadder.x,waterparkLadder.z),null)
 let peak=-Infinity
 for(let t=0;t<=waterparkSlideDuration;t+=.025){const p=waterparkSlidePoint(t);assert.ok(Number.isFinite(p.x+p.y+p.z));peak=Math.max(peak,p.y)}
 const end=waterparkSlidePoint(waterparkSlideDuration)
 assert.ok(peak>2.8);assert.ok(waterparkSwimming(end.x,end.z));assert.ok(Math.hypot(end.x-waterparkSlideEnd.x,end.z-waterparkSlideEnd.z)<1e-6)
 assert.ok(Math.abs(end.y-walkingGround('home',0,end.x,end.z))<.03)
})

test('slide controller only accepts reachable entry and gives exclusive timed travel to its rider',()=>{
 const slide=waterparkRide()
 assert.equal(slide.begin(0,0,1,0),false)
 assert.ok(slide.begin(waterparkLadder.x+.2,waterparkLadder.z,1,0))
 assert.equal(slide.begin(waterparkLadder.x,waterparkLadder.z,1,1),false)
 assert.equal(slide.step(1.2,1),undefined)
 assert.ok(slide.step(1.3,0).climb)
 assert.ok(!slide.step(4,0).climb)
 const end=slide.step(7,0);assert.ok(waterparkSwimming(end.x,end.z))
 assert.equal(slide.busy(),false)
})
