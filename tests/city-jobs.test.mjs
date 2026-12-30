import test from 'node:test'
import assert from 'node:assert/strict'
import {CityJobs,chickenShop,coinSpots,hospitalBay,jobDoors,patientSpots,robotCorners,robotWays,smokeSpots,sprayReach} from '../src/world/city/city-jobs.ts'
import {cityCarClear,cityRides} from '../src/world/city/city-rides.ts'
import {cityClear} from '../src/world/city/city.ts'
import {CityPlay} from '../src/world/city/city-play.ts'
const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
// Where a vehicle's body can get to from its bay, on a coarse grid of headings.
function reach(ride){
 const seen=new Set(),key=(x,z)=>x+','+z,queue=[[0,0]],spots=[];seen.add(key(0,0))
 const fits=(i,j)=>[0,.785,1.571,2.356].some(a=>cityCarClear(ride.x+i,ride.z+j,a,ride.kind))
 while(queue.length){const [i,j]=queue.pop();spots.push({x:ride.x+i,z:ride.z+j})
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=key(i+a,j+b);if(!seen.has(k)){seen.add(k);if(fits(i+a,j+b))queue.push([i+a,j+b])}}}
 return p=>Math.min(...spots.map(s=>near(s,p)))
}
test('every job place can be driven to by the vehicle that needs it',()=>{
 const to=Object.fromEntries(cityRides.map(r=>[r.id,reach(r)]))
 for(const p of [chickenShop,...jobDoors])assert.ok(to.moto(p)<3,p.name)
 for(const p of smokeSpots)assert.ok(to.fire(p)<sprayReach-3,p.name)
 for(const p of [...patientSpots,hospitalBay])assert.ok(to.ambulance(p)<3,p.name)
 for(const id of ['mint','suv','sports','tank'])for(const p of coinSpots)assert.ok(to[id](p)<1.8,id+' '+p.x+','+p.z)
 for(const [a,b] of robotWays){const A=robotCorners[a],B=robotCorners[b];for(let u=0;u<=1;u+=.02)assert.ok(cityClear(A.x+(B.x-A.x)*u,A.z+(B.z-A.z)*u),a+'-'+b)}
})
// Drive a job the way a player does: follow the arrow at an everyday pace.
function play(id,{pace=.8,seconds=400}={}){
 const jobs=new CityJobs(),ride=cityRides.find(r=>r.id===id),me={x:ride.x,z:ride.z,y:1};jobs.start(id,me)
 for(let i=0;i<seconds*20&&jobs.job;i++){
  const t=jobs.target(me),d=near(me,t),stop=t.kind==='smoke'?8:t.kind==='robot'?0:1,go=d>stop?Math.min(ride.speed*pace*.05,d-stop):0
  me.x+=(t.x-me.x)/(d||1)*go;me.z+=(t.z-me.z)/(d||1)*go
  if(t.kind==='smoke'&&i%10===0)jobs.spray()
  jobs.tick(me,id,go/.05,.05)
 }
 return jobs
}
test('each job can be finished by following the arrow, and pays only a medal for this visit',()=>{
 for(const r of cityRides){
  const jobs=play(r.id);assert.equal(jobs.job,undefined,r.id);assert.ok(jobs.result>=2,r.id+' '+jobs.result+' '+jobs.note)
  assert.equal(jobs.score(),jobs.result)
  jobs.reset();assert.equal(jobs.score(),0)
 }
})
test('running out of time is gentle, and keeps the best earlier medal',()=>{
 const jobs=play('moto'),best=jobs.score();jobs.start('moto',{x:0,z:0})
 for(let i=0;i<20*400&&jobs.job;i++)jobs.tick({x:0,z:0},'moto',0,.05)
 assert.equal(jobs.result,0);assert.match(jobs.note,/괜찮아요/);assert.equal(jobs.score(),best)
})
test('water only works close by, high coins need a jump, and the job waits for its own vehicle',()=>{
 const jobs=new CityJobs();jobs.start('fire',{x:18,z:-30});const s=jobs.target({x:18,z:-30})
 const spray=(at,id='fire')=>{for(let i=0;i<40;i++){jobs.spray();jobs.tick(at,id,0,.05)}}
 spray({x:s.x+20,z:s.z});assert.equal(s.heat,1);spray(s,'suv');assert.equal(s.heat,1);assert.match(jobs.note,/다시 타면/)
 spray({x:s.x,z:s.z+6});assert.ok(s.done)
 const run=new CityJobs(),high=coinSpots.find(c=>c.y);run.start('mint',{x:0,z:0})
 run.tick({...high,y:0},'mint',5,.05);assert.ok(!run.targets.some(t=>t.done));run.tick({...high,y:1.4},'mint',5,.05);assert.equal(run.targets.filter(t=>t.done).length,1)
})
test('the play session starts and stops the job of the vehicle being driven',()=>{
 const g=new CityPlay();g.work();assert.equal(g.jobs.job,undefined)
 g.enter(cityRides.find(r=>r.id==='fire'));g.work();assert.equal(g.jobs.job,'fire');assert.ok(g.sirens.has('fire'))
 g.work();assert.equal(g.jobs.job,undefined)
})
test('the runaway robot has a corner to start from wherever and however often the patrol sets off',()=>{
 for(let x=-60;x<=60;x+=5)for(let z=-40;z<=50;z+=5){
  const jobs=new CityJobs(),at={x,z}
  for(let round=0;round<6;round++){
   jobs.start('police',at)
   assert.ok(robotCorners[jobs.robot.to],`${x},${z} round ${round}`)
   assert.ok(Math.hypot(jobs.robot.x-x,jobs.robot.z-z)>3,'not caught before the chase')
   jobs.tick(at,'police',0,.05)
  }
 }
})
