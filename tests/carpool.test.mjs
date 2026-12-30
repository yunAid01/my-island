import test from 'node:test'
import assert from 'node:assert/strict'
import {capacity,accepted,localOffers,nearDriver,validCarpool} from '../src/world/vehicles/carpool.ts'
import {readPose,publicPose} from '../src/world/talk/pair.ts'

const pose=(role,x=0,z=0)=>({role,x,z,y:0,yaw:0,zone:'home',seed:0,wave:false,action:'',age:0})
const seats=[{role:1,token:11},{role:2,token:12},{role:3,token:13}]
const driver={...pose(0),vehicle:'car',carpool:{seats}}
const rider={...pose(1),carpool:{driver:0,token:11,yes:true}}

test('both roles agree on the seat token, driver, vehicle and island',()=>{
 assert.equal(accepted(driver,rider),true)
 for(const p of [undefined,pose(1),{...rider,zone:'sky'},{...rider,carpool:{driver:0,token:11,yes:false}},
  {...rider,carpool:{driver:2,token:11,yes:true}},{...rider,carpool:{driver:0,token:12,yes:true}}]){
  assert.equal(accepted(driver,p),false)
 }
 assert.equal(accepted({...driver,vehicle:undefined},rider),false)
 assert.equal(accepted({...driver,zone:'lava',seed:1},{...rider,zone:'lava',seed:2}),false)
 assert.equal(accepted({...driver,carpool:{seats:[],invite:seats[0]}},rider),false)
})

test('two wheelers carry two including the driver, other vehicles carry four',()=>{
 for(const vehicle of ['bike','motorbike','car','tank','dragon']){
  const limit=['bike','motorbike'].includes(vehicle)?2:4
  assert.equal(capacity(vehicle),limit)
  const p={...driver,vehicle}
  assert.ok(validCarpool({seats:seats.slice(0,limit-1)},p))
  assert.ok(!validCarpool({seats:seats.slice(0,limit-1),invite:seats[0]},p))
  assert.ok(!validCarpool({seats:[seats[0],seats[0]]},p))
 }
})

test('only nearby free riders receive invitations and a refusal ends the prompt',()=>{
 const host={...driver,carpool:{seats:[],invite:seats[0]}}
 assert.ok(nearDriver(host,pose(1,1,0)))
 assert.deepEqual(localOffers(pose(1),[host]),[host])
 for(const p of [pose(2),pose(1,9,1),{...pose(1),zone:'room'},{...pose(1),action:'dig'},
  {...pose(1),vehicle:'bike'},{...rider,carpool:{driver:0,token:11,yes:false}}]){
  assert.deepEqual(localOffers(p,[host]),[])
 }
})

test('the public pose only transmits narrowly validated offers, seats and replies',()=>{
 for(const p of [driver,rider,{...pose(3),vehicle:'bike',carpool:{seats:[],invite:{role:0,token:32}}}]){
  const shared=publicPose(p)
  assert.deepEqual(shared.carpool,p.carpool)
  assert.ok(readPose(shared,p.role^1))
 }
 for(const c of [null,{},[],{seats:[{role:0,token:1}]},{seats:[{role:1,token:1,extra:'hidden'}]},
  {seats:[],invite:{role:4,token:7}},{seats:[{role:1,token:0}]},{seats,more:'private'}]){
  assert.equal(readPose({...driver,carpool:c},1),null)
  assert.equal(publicPose({...driver,carpool:c}).carpool,undefined)
 }
 for(const p of [{...rider,vehicle:'bike'},{...rider,zone:'room'},{...rider,zone:'travel'},
  {...rider,action:'dig'},{...rider,carpool:{driver:1,token:11,yes:true}},{...rider,carpool:{driver:0,token:11,yes:1}}]){
  assert.equal(readPose(p,0),null)
 }
})

import {carpoolSession} from '../src/world/vehicles/carpool.ts'

test('two-player agreement, refusal, retry, capacity and disconnection are reversible',()=>{
 const hosts=carpoolSession(),passenger=carpoolSession()
 const host={...pose(0),vehicle:'bike'},rider=pose(2,1,0),other=pose(3,1,2)
 function sync(t){
  host.carpool=hosts.packet()
  rider.carpool=passenger.packet()
  hosts.tick(host,[rider,other],t)
  passenger.tick(rider,[host],t)
 }
 sync(0)
 assert.equal(hosts.invite(2),true)
 sync(1)
 assert.equal(passenger.answer(false),true)
 sync(2);sync(3);sync(3.1)
 assert.equal(hosts.packet(),undefined)
 assert.ok(!passenger.riding())
 assert.ok(hosts.invite(2))
 sync(4)
 assert.ok(passenger.answer(true))
 assert.ok(!passenger.riding())
 sync(5);sync(6)
 assert.ok(passenger.riding())
 assert.ok(hosts.driving())
 assert.equal(hosts.invite(3),false)
 host.x=35;sync(7)
 assert.ok(passenger.riding())
 passenger.tick(rider,[],8)
 hosts.tick(host,[other],8)
 assert.equal(hosts.packet(),undefined)
 assert.equal(passenger.packet(),undefined)
})

test('stale tickets, distance, timeouts and a change of vehicle release the seats',()=>{
 const d=carpoolSession()
 const p={...pose(0),vehicle:'car'},a=pose(1,1)
 d.tick(p,[a],0)
 assert.ok(d.invite(1))
 const first=d.packet().invite.token
 d.tick(p,[a],25)
 assert.equal(d.packet(),undefined)
 assert.ok(d.invite(1))
 const second=d.packet().invite.token
 assert.notEqual(first,second)
 d.tick(p,[{...a,carpool:{driver:0,token:first,yes:true}}],26)
 assert.ok(!d.driving())
 d.tick(p,[{...a,x:35,carpool:{driver:0,token:second,yes:true}}],27)
 assert.ok(!d.driving())
 d.tick(p,[a],28)
 assert.ok(d.invite(1))
 const accepted={...a,carpool:{driver:0,token:d.packet().invite.token,yes:true}}
 d.tick(p,[accepted],29)
 assert.ok(d.driving())
 d.tick({...p,vehicle:'tank'},[accepted],30)
 assert.equal(d.packet(),undefined)
})
