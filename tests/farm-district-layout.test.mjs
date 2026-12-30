import test from 'node:test'
import assert from 'node:assert/strict'
import {homeGardenNetwork} from '../src/render/online/garden-walk.ts'
import {farmSigns,farmWalks,marketVerge} from '../src/world/farming/district-layout.ts'
import {bedSites,railSites} from '../src/world/farming/meadow.ts'
import {laneStop} from '../src/world/plaza/high-street.ts'

test('farm approaches join the actual village paving, not saved beds or rail rows',()=>{
 const {field}=homeGardenNetwork()
 for(const walk of farmWalks)for(const [x,z] of walk.line)assert.ok(field(x,z)<0)
 for(const w of farmWalks.slice(0,2)){
  const [x,z]=w.line[1]
  assert.ok(bedSites.every(b=>Math.hypot(x-b.x,z-b.z)>1.5))
  assert.ok(railSites.every(b=>Math.hypot(x-b.x,z-b.z)>2.7))
 }
 assert.equal(new Set(farmSigns.map(s=>s.id)).size,6)
})

test('market crossroads is continuous and raised flowers stay clear of road',()=>{
 const {field}=homeGardenNetwork()
 for(let x=-38;x<=-28;x+=.25){
  const z=x<-31?34.35+(-31-x)*2.65/13:34.35
  assert.ok(field(x,z)<-.4,JSON.stringify({x,z}))
 }
 const sections=marketVerge(field)
 assert.ok(sections.length>8)
 for(const {a,inner,outer} of sections)for(const r of [inner,(inner+outer)/2,outer]){
  assert.ok(field(laneStop.x+r*Math.cos(a),laneStop.z+r*Math.sin(a))>.32)
 }
})
