import test from 'node:test'
import assert from 'node:assert/strict'
import {gardenLand,gardenBridge,gardenBeds,gardenSite,gardenPosts,gardenWalkable,gardenRoute} from '../src/world/park/park-garden-district.ts'
import {parkClear,parkGoal,readPark} from '../src/world/park/theme-park.ts'
import {parkEntryClear} from '../src/world/park/park-entry.ts'
import {stride} from '../src/world/land/footpath.ts'
const walk=(x,z)=>parkClear(x,z)&&parkEntryClear(x,z,()=>true)
test('eastward extension is genuinely walkable and linked to the existing park in both directions',()=>{
 const dock={x:0,z:13},goal=parkGoal(gardenSite.site)
 assert.equal(goal.x,103);assert.deepEqual(goal,gardenSite.goal)
 for(const p of [dock,parkGoal(12),parkGoal(14),parkGoal(4)])for(const [a,b] of [[p,goal],[goal,p]]){
  const path=gardenRoute(a,b,walk);assert.ok(path.length,JSON.stringify({a,b}))
  let cur=a,n=0,maxX=cur.x
  while(path.length&&n++<2000){const next=stride(cur,path,.18);assert.ok(walk(next.x,next.z));assert.ok(Math.hypot(next.x-cur.x,next.z-cur.z)<.181);cur=next;maxX=Math.max(maxX,cur.x)}
  assert.ok(n<2000);assert.deepEqual(cur,b);assert.ok(maxX>=gardenSite.goal.x)
 }
})
test('district collision: beds and structural posts blocked, sea inaccessible, no changed storage format',()=>{
 for(const p of [...gardenBeds,...gardenPosts])assert.equal(walk(p.x,p.z),false)
 assert.equal(walk(gardenBridge.left+6,gardenBridge.half-.12),false)
 assert.equal(walk(gardenLand.x+gardenLand.rx+2,gardenLand.z),false)
 assert.equal(walk(67,10),false)
 assert.equal(walk(61,3.3),false)
 assert.equal(walk(72,0),true)
 assert.equal(gardenWalkable(103,-11.5),false)
 const save=readPark(null);assert.equal(save.sites.length,4)
})