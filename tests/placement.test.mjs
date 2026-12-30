import test from 'node:test'
import assert from 'node:assert/strict'
import {habitat} from '../src/world/land/biome.ts'
import {forageSites} from '../src/world/nature/forage.ts'
import {depthAt} from '../src/world/land/basins.ts'
import {streetLamps} from '../src/world/plaza/high-street.ts'
import {drySoil,homePath,habitatPlacement,habitatAnchor,dragonflyFlower} from '../src/world/plaza/placement.ts'

test('lamps keep their full base clear of the actual promenade and civic paths',()=>{
 for(const p of streetLamps){
  assert.ok(drySoil('home',0,p.x,p.z,.36),JSON.stringify(p))
  assert.ok(!homePath(p.x,p.z,.36),JSON.stringify(p))
 }
})
test('flora stands on soil, not shallow pools, decks, roads or steep unsupported edges; saved slots stay unchanged',()=>{
 for(const id of ['home','amazon','ice','desert','lava','sky','moon','squirrel','deep']){
  const points=habitat(id,0)
  for(const p of points){
   if(p.index<3||!habitatPlacement(id,0,p.x,p.z))continue
   assert.ok(!depthAt(id,p.x,p.z),`${id} flora in basin`)
   assert.ok(drySoil(id,0,p.x,p.z,.22))
   if(id==='home')assert.ok(!homePath(p.x,p.z,.22))
  }
 }
 const points=habitat('home',0)
 const slots=forageSites()
 assert.ok(slots.length>100)
 for(const p of slots){
  const raw=points[p.slot],anchor=habitatAnchor('home',0,p.slot,raw.x,raw.z)
  assert.deepEqual([p.x,p.z],[anchor.x,anchor.z])
  assert.ok(habitatPlacement('home',0,p.x,p.z))
 }
 assert.ok(!slots.some(p=>depthAt('home',p.x,p.z)))
 assert.ok(slots.some(p=>p.slot===dragonflyFlower.slot&&p.x===dragonflyFlower.x&&p.z===dragonflyFlower.z))
 assert.ok(Math.abs(points[dragonflyFlower.slot].x-1.56618)<.01)
})
