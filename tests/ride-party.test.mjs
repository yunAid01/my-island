import assert from 'node:assert/strict'
import {test} from 'node:test'
import {rideParty,validRide} from '../src/world/park/ride-party.ts'
import {publicPose,readPose} from '../src/world/talk/pair.ts'
const pose=(role,fair)=>({role,zone:'travel',seed:0,park:true,x:0,y:0,z:0,yaw:0,action:'',wave:false,age:0,fair})
test('simultaneous ride requests agree on one host and one start time, even with reversed snapshots',()=>{
 for(const count of [2,3,4]){
  const crew=Array.from({length:count},(_,role)=>rideParty(role))
  crew.forEach((p,i)=>p.create(100+i,8,'coaster',count))
  for(let frame=0;frame<4;frame++){
   const peers=crew.map((p,i)=>pose(i,structuredClone(p.packet()))).reverse()
   crew.forEach(p=>p.tick(peers,200+frame*125))
  }
  for(const member of crew){
   assert.equal(member.packet().host,0)
   assert.ok(member.packet().start>200)
   assert.deepEqual(member.packet(),crew[0].packet())
  }
 }
})
test('a different ride, party size or already accepted seat prevents automatic reassignment',()=>{
 const a=rideParty(0),b=rideParty(1),c=rideParty(2)
 a.create(90,4,'bumper',2)
 b.create(91,4,'bumper',3)
 b.tick([pose(0,a.packet())],200)
 assert.equal(b.packet().host,1)
 a.create(92,8,'coaster',3)
 b.tick([pose(0,a.packet())],300)
 assert.equal(b.packet().host,1)
 c.join(b.packet());a.create(93,4,'bumper',3)
 b.tick([pose(0,a.packet()),pose(2,c.packet())],400)
 assert.deepEqual(b.packet().members,[1,2])
})
for(const size of [2,3,4])test(size+' seats require explicit acceptance, one agreed time and distinct players',()=>{
 const seats=[3,1,0,2].slice(0,size)
 const crew=seats.map(role=>rideParty(role))
 const host=crew[0]
 const packets=()=>crew.map((p,i)=>pose(seats[i],p.packet()))
 host.create(82,8,'coaster',size)
 for(const p of crew.slice(1))p.join(host.packet())
 host.tick(packets(),300)
 const first=host.packet()
 assert.ok(first.start>300)
 for(const p of crew.slice(1))p.tick(packets(),380)
 for(const [i,p] of crew.entries()){
  const sent=pose(seats[i],p.packet())
  assert.deepEqual(readPose(publicPose(sent),seats[(i+1)%size]).fair,first)
  assert.equal(validRide({...first,extra:'secret'},sent),false)
  assert.equal(validRide({...first,members:[3,3]},sent),false)
  assert.equal(validRide(first,{...sent,zone:'room'}),false)
 }
 host.end()
 crew[1].tick(packets(),420)
 assert.equal(crew[1].packet(),undefined)
})
test('one last seat cannot be taken twice',()=>{
 const seats=[0,1,2].map(rideParty),host=seats[0]
 host.create(121,4,'bumper',2)
 for(const s of seats.slice(1))s.join(host.packet())
 const all=()=>seats.map((p,i)=>pose(i,p.packet()))
 host.tick(all(),200)
 for(const s of seats.slice(1))s.tick(all(),300)
 assert.deepEqual(host.packet().members,[0,1])
 assert.equal(seats[2].packet(),undefined)
})
test('a snack can be shared with other park visitors only between rides',()=>{
 for(const kind of ['popcorn','tea','cookie','shrimp','meat']){
  const p={...pose(3),snack:{kind,age:1.65}}
  assert.deepEqual(readPose(publicPose(p),0).snack,p.snack)
  assert.equal(readPose({...p,park:undefined},0),null)
  const fair={id:2,host:3,kind:'coaster',site:8,members:[3,1],count:2,start:11}
  assert.equal(readPose({...p,fair},0),null)
 }
})
