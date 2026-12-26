import test from 'node:test'
import assert from 'node:assert/strict'
import {ground} from '../src/world/journey.ts'
import {highlandBlocked,highlandLanes,highlandLevel,stairs} from '../src/world/homestead/highland.ts'
import {crossing} from '../src/world/homestead/lighthouse.ts'
import {nearStation,stationBlocked,stationDoor} from '../src/world/city.ts'
import {townBlocked} from '../src/world/new-town.ts'

test('one can stroll from the road up the stairs, past the terminal and over the sea bridge',()=>{
 const way=[[stairs.x,-40.6],[stairs.x,stairs.top],...highlandLanes.slice(1).flat(),[crossing.to+1,crossing.z]]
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
 assert.ok(highlandLanes.slice(1).flat().some(([x,z])=>nearStation(x,z)&&Math.hypot(x-stationDoor.x,z-stationDoor.z)<3))
})
