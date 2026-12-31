import test from 'node:test'
import assert from 'node:assert/strict'
import {freeSeat,houseBed,roomSeats,seatAt} from '../src/world/homes/room-seats.ts'
import {readRoomUse} from '../src/world/homes/room-use.ts'
import {roomUseWire} from '../src/app/network/room-use-wire.ts'
import {pieceKey} from '../src/world/furniture/furniture.ts'

const none=()=>undefined

test('a sofa holds two side by side, turned with the piece, and a chair one',()=>{
 const pieces=[{index:0,x:1,z:2,turn:0},{index:9,x:-3,z:1,turn:1}],seats=roomSeats(pieces,undefined,none)
 assert.equal(seats.length,3)
 const [a,b,chair]=seats
 assert.ok(Math.abs(Math.hypot(a.x-b.x,a.z-b.z)-1.2)<1e-9)
 assert.ok(a.z>2&&a.yaw===0&&Math.sign(a.lean)===-Math.sign(b.lean))
 assert.ok(chair.x>-3&&Math.abs(chair.z-1)<1e-9&&Math.abs(chair.yaw-Math.PI/2)<1e-9&&!chair.lean)
 for(const turn of [1,2,3]){
  const [c,d]=roomSeats([{...pieces[0],turn}],undefined,none)
  assert.ok(Math.abs(Math.hypot(c.x-d.x,c.z-d.z)-1.2)<1e-9)
  assert.ok(Math.abs(Math.hypot((c.x+d.x)/2-1,(c.z+d.z)/2-2)-.37)<1e-9)
 }
})

test('a friend is recognised by the spot, and only the free place is offered',()=>{
 const pieces=[{index:0,x:1,z:2,turn:0}],key=pieceKey(pieces,pieces[0]),seats=roomSeats(pieces,{x:-4,z:-3},none)
 const first=freeSeat(seats,key,[],{x:9,z:2}),second=freeSeat(seats,key,[first],{x:9,z:2})
 assert.ok(first.x>second.x)
 assert.equal(freeSeat(seats,key,[first,second],{x:9,z:2}),undefined)
 assert.equal(seatAt(seats,{x:first.x+.1,y:first.y,z:first.z}),first)
 assert.equal(seatAt(seats,{x:first.x,y:0,z:first.z}),undefined,'somebody walking past on the floor')
 assert.equal(seats.filter(s=>s.key===houseBed&&s.pose==='sleep').length,2)
})

test('letters about switches are read strictly',()=>{
 const good={kind:'room-use',room:'house:0',on:[2,2,5],cold:false,stars:true}
 assert.deepEqual(readRoomUse({...good,extra:1}),{...good,on:[2,5]})
 assert.deepEqual(readRoomUse({kind:'room-ask',room:'house:0'}),{kind:'room-ask',room:'house:0'})
 for(const bad of [null,'x',{...good,room:'nowhere'},{...good,on:[-1]},{...good,on:Array(71).fill(1)},{...good,cold:1},{...good,pour:.5},{...good,kind:'gift'}])assert.equal(readRoomUse(bad),undefined)
})

// Two pages joined by nothing but their letters.
function pair(){
 const pages=[0,2].map(role=>({role,room:undefined,use:{on:[],cold:false,stars:false},hear:none,told:none}))
 const ticks=pages.map((me,i)=>{
  const other=pages[1-i]
  return roomUseWire({visit:(to,mail)=>{if(to===other.role)other.hear(me.role,structuredClone(mail));return true},visits:hear=>{me.hear=hear},others:()=>other.room?[{role:other.role,zone:'room',room:other.room}]:[]},
   {room:()=>me.room,use:()=>me.use,adopt:u=>{me.use={on:u.on,cold:u.cold,stars:u.stars}},onChange:told=>{me.told=told}})
 })
 return {pages,tick:()=>ticks.forEach(t=>t())}
}
test('a newcomer sees what is already on, and every change after that',()=>{
 const {pages:[host,guest],tick}=pair()
 host.room='house:0';tick();host.use={on:[4],cold:false,stars:false};host.told()
 guest.room='house:0';tick()
 assert.deepEqual(guest.use.on,[4])
 guest.use={on:[4,9],cold:true,stars:false};guest.told()
 assert.deepEqual(host.use,{on:[4,9],cold:true,stars:false})
 guest.room='house:1';tick();host.use={on:[],cold:false,stars:false};host.told()
 assert.deepEqual(guest.use.on,[4,9],'another room is left alone')
})
