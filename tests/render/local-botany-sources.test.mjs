import {test} from 'node:test'
import assert from 'node:assert/strict'
import {botanicalSites,nearbyBotanical} from '../../src/app/local-botany-sources.ts'
import {species,wildPlantVisible} from '../../src/world/construction/garden.ts'
import {drySoil} from '../../src/world/plaza/placement.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
test('two actual dry terrain sources per island, with visible condition and near-distance checks',()=>{
 for(const id of ['lava','sky','ice','amazon','deep','desert','squirrel','moon']){
  const sites=botanicalSites(id,0);assert.equal(sites.length,2,id)
  for(const s of sites){
   assert.equal(species[s.species].island,id);assert.equal(drySoil(id,0,s.x,s.z,.25),true);assert.equal(s.y,walkingGround(id,0,s.x,s.z))
   const weather=['clear','rain','snow','wind','heat'].find(w=>wildPlantVisible({species:s.species,region:id,hour:22,weather:w}))
   assert.equal(nearbyBotanical(sites,id,weather,22,s,s.species)?.species,s.species)
   assert.equal(nearbyBotanical(sites,id,weather,22,{x:s.x+20,z:s.z},s.species),undefined)
  }
 }
 assert.equal(botanicalSites('home',0).length,0)
})

test('seed pickup motion connects actual source to hand with a bounded smooth arc',async()=>{
 const T=await import('three'),{seedArc}=await import('../../src/app/local-botany-sources.ts'),a=new T.Vector3(1,.7,2),b=new T.Vector3(3,1.08,4)
 assert.ok(seedArc(a,b,0).distanceTo(a)<1e-9&&seedArc(a,b,1).distanceTo(b)<1e-9)
 const middle=seedArc(a,b,.5);assert.ok(middle.y>1.2&&middle.y<1.7&&Math.abs(middle.x-2)<1e-9)
})