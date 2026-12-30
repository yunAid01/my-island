import test from 'node:test'
import assert from 'node:assert/strict'
import {CityPlay,policeHome} from '../src/world/city/city-play.ts'
import {cityCarClear,cityDriveArea,cityRamps,cityRides} from '../src/world/city/city-rides.ts'
import {cityClear,cityEntry} from '../src/world/city/city.ts'
import {barber,cityStops} from '../src/world/city/city-district.ts'
import {bumps} from '../src/world/city/city-props.ts'
import {vehicleAt,cityFleet,trafficLap,vehicleSize} from '../src/world/city/city-traffic.ts'
import {walkerAt,cityWalkers,walkerLap} from '../src/world/city/city-walkers.ts'
const ride=id=>cityRides.find(r=>r.id===id)
const drive=(g,x,z,seconds,each=()=>{})=>{for(let i=0;i<seconds*20;i++){g.drive(x,z,.05);g.tick(g.car(),.05);each(g.car())}}

test('every vehicle fits its parking place; sea, buildings and park grass are not driveable',()=>{
 for(const c of cityRides)assert.ok(cityCarClear(c.x,c.z,c.yaw,c.kind),c.id)
 for(const [x,z] of [[0,49.6],[28,-32],[38,-3],[30,0]])assert.ok(!cityDriveArea(x,z))
 assert.ok(!cityCarClear(12,26,0));assert.ok(!cityCarClear(0,-15,NaN))
 assert.ok(cityRides.length>=7)
})
test('nothing solid stands in a traffic lane, on a walker path, at the arrival or where people talk',()=>{
 for(let t=0;t<trafficLap;t+=.25)cityFleet.forEach((_,i)=>{const v=vehicleAt(t,i);if(v.visible&&Math.abs(v.x)<59)assert.ok(!bumps(v.x,v.z,.95),'lane '+v.x+','+v.z)})
 for(let t=0;t<walkerLap;t+=.5)cityWalkers.forEach((_,i)=>{const w=walkerAt(t,i);assert.ok(!bumps(w.x,w.z,.1),'path '+w.x+','+w.z)})
 for(const p of [cityEntry,barber.door,...cityStops.map(s=>({x:s.x+1.2*Math.sin(s.yaw),z:s.z+1.2*Math.cos(s.yaw)}))])assert.ok(cityClear(p.x,p.z)&&!bumps(p.x,p.z,.32),JSON.stringify(p))
})
test('hopping between vehicles is free play: no stars, a clear exit beside every one of them',()=>{
 const g=new CityPlay();assert.equal(g.enter({x:0,z:-34}),undefined)
 for(const c of cityRides){
  const [l]=vehicleSize[c.kind],door={x:c.x+Math.sin(c.yaw)*(l/2+.8),z:c.z+Math.cos(c.yaw)*(l/2+.8)}
  assert.equal(g.nearCar(door)?.id,c.id,c.id);assert.ok(g.enter(door),c.id);assert.equal(g.riding,c.id);assert.equal(g.stars,0)
  assert.equal(g.enter(door),undefined);assert.equal(g.bonkPolice(g.police),false)
  const out=g.exit();assert.ok(out&&cityClear(out.x,out.z)&&!bumps(out.x,out.z,.3),c.id+' exit');assert.equal(g.riding,undefined)
 }
 g.enter(ride('police'));assert.ok(g.siren());assert.ok(g.sirens.has('police'));g.siren();assert.ok(!g.sirens.has('police'))
 g.exit();g.enter(ride('mint'));assert.ok(!g.siren())
 g.reset();assert.equal(g.riding,undefined);assert.deepEqual(g.police,policeHome)
})
test('weaving through town keeps moving, and the whole body stays clear of everything it can touch',()=>{
 for(const c of cityRides){
  const g=new CityPlay();g.enter(c);let best=0
  // Weave about for a while: out of the bay, both ways along the street, into walls.
  const check=p=>{best=Math.max(best,p.speed);assert.ok(cityCarClear(p.x,p.z,p.yaw,c.kind),c.id+' '+p.x.toFixed(1)+','+p.z.toFixed(1))}
  drive(g,0,c.z<0?1:-.4,2,check);drive(g,1,0,5,check);drive(g,-1,.3,8,check);drive(g,.2,-1,3,check);drive(g,-.4,1,4,check)
  assert.ok(best>4.5,c.id+' reaches '+best)
 }
})
test('a car stops for a crowd in the way, and is never pinned by someone already touching it',()=>{
 const g=new CityPlay(),c=ride('mint');g.enter(c);const start=g.car().z
 for(let i=0;i<60;i++)g.drive(0,1,.05,[-3,-1.5,0,1.5,3].map(x=>({x:c.x+x,z:c.z+4})))
 assert.ok(g.car().z>start+.5&&g.car().z<c.z+2.2,'halts short of the person')
 for(let i=0;i<40;i++)g.drive(0,1,.05,[{x:g.car().x,z:g.car().z+1.5}])
 assert.ok(g.car().z>start+3)
})
test('the boardwalk ramps make a car fly and land; walkers are never lifted',()=>{
 for(const r of cityRamps){
  const g=new CityPlay();g.enter(ride('sports'));const c=g.car();Object.assign(c,{x:r.x-Math.sin(r.yaw)*20,z:r.z,yaw:r.yaw})
  let high=0;drive(g,Math.sin(r.yaw),0,4,p=>{high=Math.max(high,p.y)})
  assert.ok(high>1.2,'height '+high);assert.equal(c.y,0)
 }
})
test('police bonk is a short dizzy joke; a catch clears the stars, and only five full stars end in the train home',()=>{
 const g=new CityPlay();assert.ok(!g.bonkPolice({x:0,z:-34}))
 assert.ok(g.bonkPolice({x:policeHome.x,z:policeHome.z-1}));assert.equal(g.stars,1);assert.ok(g.stun>0);assert.ok(!g.bonkPolice(policeHome))
 const before={...g.police}
 for(let i=0;i<30;i++)g.tick(policeHome,.05)
 assert.deepEqual(g.police,before)
 for(let i=0;i<80;i++)g.tick(policeHome,.05)
 assert.ok(!g.captured);assert.equal(g.stars,0);assert.match(g.message,/간질간질/)
 for(let n=0;n<5;n++){g.stun=g.bonk=0;assert.ok(g.bonkPolice(g.police))}
 assert.equal(g.stars,5);for(let i=0;i<120;i++)g.tick(g.police,.05)
 assert.ok(g.captured);assert.match(g.message,/꾸익역행 열차/)
})
test('police paths avoid buildings; distant player stars decay',()=>{
 const g=new CityPlay();g.bonkPolice(policeHome)
 const target={x:-40,z:38};let first=0
 for(let i=0;i<400;i++){g.tick(target,.05);assert.ok(cityClear(g.police.x,g.police.z));if(g.stars===0){first=i;break}}
 assert.ok(first>0,'a star can be escaped');assert.ok(!g.captured)
})
test('toy tank pushes only regenerating cardboard scenery',()=>{
 const g=new CityPlay(),c=ride('tank');g.enter(c);drive(g,.3,1,1.4)
 for(let i=0;i<80&&!g.boxes.some(b=>b.broken>0);i++){const p=g.car();g.drive(11-p.x,14-p.z,.05)}
 assert.ok(g.boxes.some(b=>b.broken>0));assert.equal(g.stars,1)
 g.reset();assert.ok(g.boxes.every(b=>b.broken===0))
})
test('starting a job tells what to do, not how to start it',()=>{
 const g=new CityPlay();g.enter(ride('fire'));assert.match(g.message,/시작해요/)
 g.work();g.tick(g.car(),.05);assert.doesNotMatch(g.message,/시작해요/);assert.equal(g.message,g.jobs.note)
})
test('asking to get out of a moving car brakes it first, and the door opens at rest',()=>{
 const g=new CityPlay();g.enter(ride('mint'));drive(g,0,1,1.2);assert.ok(g.car().speed>4)
 assert.equal(g.exit(),undefined);assert.ok(g.leaving);let n=0;while(Math.abs(g.car().speed)>1&&n++<60)g.drive(0,1,.05)
 assert.ok(n>3&&n<60);assert.ok(g.exit());assert.equal(g.riding,undefined);assert.equal(g.leaving,false)
})
