import assert from 'node:assert/strict'
import test from 'node:test'
const now=Date.parse('2026-12-26T23:07:25Z')

test('the public clock, outdoor scene and travel scenes respond to the same changing weather',async()=>{
 const {Scene}=await import('three')
 const {outdoorWeather}=await import('../../src/render/sky/outdoor-weather.ts')
 const {islandNow}=await import('../../src/island-time.ts')
 const scene=new Scene(),update=outdoorWeather(scene)
 let sample={code:61,cloud:98}
 globalThis.islandClimate={now:()=>now,weather:()=>sample}
 try{
  assert.equal(islandNow(),now)
  const rain=()=>scene.getObjectByName('world-rainfall').visible
  const snow=()=>scene.getObjectByName('world-snowfall').visible
  update(0,0)
  assert.ok(rain()&&!snow())
  sample={code:75,cloud:93}
  update(1,1)
  assert.ok(!rain()&&snow())
  update(1,1,false)
  assert.ok(!rain()&&!snow())
  sample=null
  update(1,1)
  assert.ok(!rain()&&!snow())
 }finally{delete globalThis.islandClimate}
})

test('pet and tailor displays switch seasons together at the Korean island day rollover',async()=>{
 const {windowSets}=await import('../../src/render/pets/pet-shop-room.ts')
 const {interior,boutique,nearestStand}=await import('../../src/world/shops/shop-interiors.ts')
 const start=Date.parse('2027-02-28T20:00:00Z')
 assert.equal(windowSets(start-1)[0],31)
 assert.equal(windowSets(start)[0],1)
 for(const ms of [start-1,start]){
  const room=interior('tailor',ms)
  assert.deepEqual(room,boutique(ms))
  const rack=room.stands.at(-1)
  assert.equal(nearestStand('tailor',rack.x,rack.z,ms).id,rack.id)
 }
})
