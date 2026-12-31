import test from 'node:test'
import assert from 'node:assert/strict'
import {ground} from '../src/world/travel/journey.ts'
import {highlandBlocked,highlandLanes,highlandLevel,stairs} from '../src/world/homestead/highland.ts'
import {onHarbourWalk} from '../src/world/homestead/harbour-walks.ts'
import {crossings,rest,spot,tower} from '../src/world/homestead/lighthouse.ts'
import {setWestStationLayout,stationBlocked,stationDoor} from '../src/world/city/city.ts'
import {townBlocked} from '../src/world/plaza/new-town.ts'
import {assertHomeRoute} from './support/home-walk-fixture.mjs'

test('one can stroll from the road up the stairs, past the courts and over the sea bridge',t=>{
 setWestStationLayout(true);t.after(()=>setWestStationLayout(false))
 const out=crossings.map(b=>spot(b,b.long+1)),round=[[-.76,2.1],[-.1,2.1],[.64,2.1],[1.4,2.1],[2.14,2.1]].map(([a,r])=>[rest.x+r*Math.sin(a),rest.z+r*Math.cos(a)])
 const way=[[stairs.x,-40.6],[stairs.x,stairs.top],...highlandLanes.slice(1).flat(),[crossings[0].x,crossings[0].z],[out[0].x,out[0].z],...round,[crossings[1].x,crossings[1].z],[out[1].x,out[1].z]]
 let last=0
 way.slice(1).forEach(([u,v],i)=>{
  const [a,b]=way[i],n=Math.max(1,Math.ceil(Math.hypot(u-a,v-b)/.12))
  for(let j=0;j<=n;j++){
   const x=a+(u-a)*j/n,z=b+(v-b)*j/n,y=ground('home',0,x,z)
   assert.ok(y!==null&&Math.abs(y-last)<.3,`gap at ${x},${z}`)
   assert.ok(!highlandBlocked(x,z)&&!stationBlocked(x,z)&&!townBlocked(x,z),`wall at ${x},${z}`)
   last=y
  }
 })
 assert.equal(last,highlandLevel)
 assertHomeRoute({x:stairs.x,z:stairs.bottom+1},stationDoor,'hill station')
 assertHomeRoute(stationDoor,out[1],'lighthouse bridge')
 assert.ok(onHarbourWalk(stationDoor.x,stationDoor.z,3),'the bricks reach the door of the harbour')
})

test('the waterfall and boulders block their visible footprint, not the adjoining meadow',()=>{
 for(const p of [[-14,-92],[14,-92],[16,-86],[-16,-86],[-10,-96]]) {
  assert.ok(ground('home',0,...p)!==null,'dry land '+p)
  assert.ok(!highlandBlocked(...p),'empty grass '+p)
 }
 for(const p of [[0,-80],[-9,-94],[-16,-74],[17,-79]])assert.ok(highlandBlocked(...p),'cascade or rock '+p)
})
