import test from 'node:test'
import assert from 'node:assert/strict'
import {CityPlay,cityCarClear,cityDriveArea,cityToyCars,policeHome} from '../src/world/city-play.ts'
import {cityClear} from '../src/world/city.ts'

test('all original toy vehicles fit their parking areas; sea, buildings and park grass are not driveable',()=>{
 for(const c of cityToyCars)assert.ok(cityCarClear(c.x,c.z,c.yaw),c.id)
 assert.ok(!cityDriveArea(0,49));assert.ok(!cityDriveArea(28,-30));assert.ok(!cityDriveArea(38,-3))
 assert.ok(!cityCarClear(12,26,0));assert.ok(!cityCarClear(0,-15,NaN))
})
test('nearby car interaction increments playful stars; police car is a bigger prank and ride exit is clear',()=>{
 const g=new CityPlay();assert.equal(g.enter({x:0,z:-34}),undefined)
 const m=cityToyCars[0],p=cityToyCars[1]
 assert.ok(g.enter({x:m.x,z:m.z-2}));assert.equal(g.stars,1)
 const exit=g.exit();assert.ok(exit&&cityClear(exit.x,exit.z));assert.equal(g.riding,undefined)
 assert.ok(g.enter({x:p.x,z:p.z+2}));assert.equal(g.stars,3)
 assert.equal(g.enter(p),undefined);assert.equal(g.bonkPolice(g.police),false)
 g.reset();assert.equal(g.riding,undefined);assert.equal(g.stars,0)
 assert.deepEqual(g.police,policeHome)
})
test('vehicle controls clamp to real footprint and cannot leave safe streets',()=>{
 const g=new CityPlay();const c=cityToyCars[0];g.enter(c)
 for(let i=0;i<20;i++)g.drive(0,1,.05)
 assert.ok(g.car().z>-23)
 for(let i=0;i<250;i++){
  g.drive(1,0,.05)
  const {x,z,yaw}=g.car();assert.ok(cityCarClear(x,z,yaw))
 }
 assert.ok(g.car().x<60)
 g.reset();g.enter(c);const start={...g.car()};g.drive(0,1,.05,[{x:c.x,z:c.z+1}]);assert.deepEqual(g.car(),start)
})
test('police bonk is a short dizzy animation, no repeated instant bonks, bounded stars and capture return signal',()=>{
 const g=new CityPlay();assert.ok(!g.bonkPolice({x:0,z:-34}))
 assert.ok(g.bonkPolice({x:policeHome.x,z:policeHome.z-1}));assert.equal(g.stars,1);assert.ok(g.stun>0);assert.ok(!g.bonkPolice(policeHome))
 const before={...g.police}
 for(let i=0;i<30;i++)g.tick(policeHome,.05)
 assert.deepEqual(g.police,before);assert.ok(!g.captured)
 for(let i=0;i<80;i++)g.tick(policeHome,.05)
 assert.ok(g.captured);assert.ok(g.message.includes('꾸익역행 열차'))
})
test('police paths avoid buildings; distant player stars decay and session resets safely',()=>{
 const g=new CityPlay();g.enter(cityToyCars[1]);g.exit()
 const target={x:-40,z:38};let first=0
 for(let i=0;i<310;i++){
  g.tick(target,.05);assert.ok(cityClear(g.police.x,g.police.z))
  if(g.stars===0){first=i;break}
 }
 assert.ok(first>0,'two stars can be escaped');assert.ok(!g.captured)
})
test('toy tank pushes only regenerating cardboard scenery',()=>{
 const g=new CityPlay();const c=cityToyCars[2];g.enter(c)
 for(let i=0;i<16;i++)g.drive(0,1,.05)
 for(let i=0;i<16;i++)g.drive(1,0,.05)
 assert.ok(g.boxes.some(b=>b.broken>0));assert.ok(g.stars>1)
 g.reset();assert.ok(g.boxes.every(b=>b.broken===0))
})
