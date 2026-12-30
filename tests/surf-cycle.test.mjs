import test from 'node:test'
import assert from 'node:assert/strict'
import {surfCycle} from '../src/world/sky/surf-cycle.ts'
import {weatherClock} from '../src/world/sky/island-weather.ts'
import {shoreKind} from '../src/world/land/shore-level.ts'
import {tower} from '../src/world/homestead/lighthouse.ts'
import {lighthouse} from '../src/world/harbor-town/lighthouse.ts'
import {hillFishingGoal} from '../src/world/homestead/hill-park.ts'
import {roadBridges} from '../src/world/homestead/roads.ts'

test('wave groups vary in size and spacing without a hitch at the world clock wrap',()=>{
 const crests=[]
 for(let i=0;i<1800;i++){
  const t=i*.05,s=surfCycle(t)
  for(const k of ['size','crest','pull','body']){
   assert.ok(s[k]>=0&&s[k]<=1)
   assert.ok(Math.abs(s[k]-surfCycle(weatherClock+t)[k])<1e-8)
  }
  if(s.crest>.99&&s.crest>=surfCycle(t-.05).crest&&s.crest>surfCycle(t+.05).crest){
   assert.ok(s.body>.45&&s.pull<.16)
   assert.ok(surfCycle(t+1.25).pull>.45)
   crests.push([t,s.size])
  }
 }
 assert.ok(crests.length>12&&crests.length<21)
 const steps=crests.slice(1).map(([t],i)=>t-crests[i][0]),sizes=crests.map(c=>c[1])
 assert.ok(Math.max(...steps)-Math.min(...steps)>.8)
 assert.ok(Math.max(...sizes)-Math.min(...sizes)>.2)
})

test('beaches, timber crossings, the fishing platform and rocky towers sound different',()=>{
 const at=p=>shoreKind('home',0,p.x,p.z)
 assert.equal(at({x:128,z:0}),'sand')
 for(const spot of [lighthouse,tower])assert.equal(at(spot),'rocks')
 assert.equal(at(hillFishingGoal),'pilings')
 for(const {line} of roadBridges()){
  const [x,z]=line[Math.floor(line.length/2)]
  assert.equal(at({x,z}),'pilings')
 }
})
