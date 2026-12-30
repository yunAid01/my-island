import test from 'node:test'
import assert from 'node:assert/strict'
import {parkClear,parkGoal,readPark,parkPads} from '../src/world/park/theme-park.ts'
import {promenadePlanters,buntingPosts,emptyPotCenters,activePlotBlocked} from '../src/world/park/park-footprints.ts'
import {parkFootstep,solidRect} from '../src/world/park/park-contact.ts'
import {stride} from '../src/world/land/footpath.ts'
import {gardenRoute,gardenBeds,gardenPosts} from '../src/world/park/park-garden-district.ts'
import {parkTrees,parkTreeBlocked} from '../src/world/park/park-timber.ts'
import {parkEntryClear} from '../src/world/park/park-entry.ts'

test('a real central promenade gap opens, but the visible masonry and post bases remain solid',()=>{
 assert.equal(parkClear(0,-15.78),true)
 for(const p of [...promenadePlanters,...buntingPosts].filter(p=>p.z<=14))assert.equal(parkClear(p.x,p.z),false)
 assert.equal(parkClear(21.34,-7.118),false)
 assert.equal(parkClear(20.68,-7.118),true)
})
test('an unbuilt plot has walkable paving and grass, not invisible reserved space; pot/sign remain solid',()=>{
 const park=readPark(null),p=parkPads[0]
 assert.equal(parkClear(-12.4,-6,park.sites),true)
 for(const b of emptyPotCenters)assert.equal(parkClear(p.x+b.x,p.z+b.z,park.sites),false)
 assert.equal(parkClear(p.x,p.z,park.sites),false)
 park.sites[0]='wheel'
 assert.equal(parkClear(-12.4,-6,park.sites),false)
 assert.equal(activePlotBlocked(1.6,0),true)
 const g=parkGoal(0);assert.equal(activePlotBlocked(g.x-p.x,g.z-p.z),false)
 assert.equal(parkClear(g.x,g.z,park.sites),true)
})
test('slow frame cannot tunnel through a post, and sliding follows open axis',()=>{
 const ok=(x,z)=>!solidRect(x,z,.8,0,.144,.144)
 assert.equal(ok(1.6,0),true) // old endpoint-only test would jump through
 const before=parkFootstep({x:0,z:0},1.6,0,ok)
 assert.ok(before.x>0&&before.x<.46)
 assert.ok(parkFootstep(before,.8,1,ok).z>.9)
})
test('garden footprints and every existing entrance remain reachable for empty and built plots',()=>{
 for(const p of [...gardenBeds,...gardenPosts])assert.equal(parkClear(p.x,p.z),false)
 for(const sites of [readPark(null).sites,['wheel','carousel','ship','wheel']]){
  const ok=(x,z)=>parkClear(x,z,sites)&&parkEntryClear(x,z,id=>id>=4||!!sites[id])
  const dock={x:0,z:13}
  for(const id of [0,1,2,3,4,6,7,8,10,11,12,13,14,15,16,17,18]){
      const p=parkGoal(id);assert.ok(ok(p.x,p.z),String(id))
   for(const [a,b] of [[dock,p],[p,dock]]){
    const path=gardenRoute(a,b,ok);assert.ok(path.length,String(id))
    let cur=a,n=0
    while(path.length&&n++<2000){cur=stride(cur,path,.12);assert.ok(ok(cur.x,cur.z),JSON.stringify({id,cur}))}
    assert.ok(n<2000);assert.deepEqual(cur,b)
   }
  }
 }
})
test('a slender birch can be approached closely without passing through a large fir low skirt',()=>{
 const birch=parkTrees.find(t=>t.x===-59&&t.z===-22),fir=parkTrees.find(t=>t.x===-46&&t.z===-27)
 assert.equal(parkTreeBlocked(birch.x+.7,birch.z),false)
 assert.equal(parkClear(birch.x+.7,birch.z),true)
 assert.equal(parkTreeBlocked(fir.x+1.2,fir.z),true)
 assert.equal(parkClear(fir.x+1.2,fir.z),false)
})