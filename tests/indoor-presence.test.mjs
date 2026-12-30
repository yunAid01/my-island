import test from 'node:test'
import assert from 'node:assert/strict'
import {publicPose,readPose} from '../src/world/talk/pair.ts'
import {residents} from '../src/world/residents/roster/neighbors.ts'
import {houseKey,cottageKey,sameRoom} from '../src/world/homes/indoor-presence.ts'

const inside={zone:'room',role:0,seed:0,x:-1.3,y:.02,z:3.9,yaw:2.1,wave:false,action:'',age:0}
const send=p=>JSON.parse(JSON.stringify(publicPose(p)))

test('the exact house, location and clothing survive a round trip for owners and guests',()=>{
 for(const role of [0,1,2,3]){
  const p={...inside,role,room:'cottage:park-pup',wearing:2}
  const message=send({...p,decor:[],yard:[],profile:{private:true},garden:10})
  assert.deepEqual(message,p)
  assert.deepEqual(readPose(message,role^1),p)
  assert.equal(readPose(message,role),null)
 }
})

test('reject unknown room keys and room keys sent from outside',()=>{
 for(const role of [0,3]){
  for(const room of [null,0,{},['annex'],'','house:4','house:01','cottage:gone','cottage:kang ']){
   const p={...inside,role,room}
   assert.equal(readPose(p,role^1),null)
   assert.ok(!('room' in send(p)))
  }
  for(const zone of ['home','moon','travel']){
   const p={...inside,role,zone,room:'annex'}
   assert.equal(readPose(p,role^1),null)
   assert.ok(!('room' in send(p)))
  }
 }
})

test('house ownership follows the pair of seats while the annex and resident homes are shared',()=>{
 const keys=roles=>roles.map(role=>[0,1,2].map(id=>houseKey(id,role)))
 assert.deepEqual(keys([0,1,2,3]),[
  ['house:0','house:1','annex'],['house:0','house:1','annex'],
  ['house:2','house:3','annex'],['house:2','house:3','annex']
 ])
 const rooms=[...new Set(keys([0,2]).flat())]
 for(const variants of residents){
  const address=cottageKey(variants[0].id)
  assert.equal(address,'cottage:'+variants[0].id)
  assert.ok(variants.every(look=>cottageKey(look.id)===address))
  assert.ok(!rooms.includes(address))
  rooms.push(address)
 }
 for(const room of rooms){
  const peer=readPose(send({...inside,room}),1)
  for(const other of rooms)assert.equal(sameRoom(peer,other),room===other)
  assert.equal(sameRoom({...peer,zone:'home'},room),false)
 }
 assert.throws(()=>houseKey(3,1),RangeError)
 assert.throws(()=>cottageKey('retired'),RangeError)
})

test('old clients can report that they are inside without appearing in any house',()=>{
 const legacy=readPose(inside,1)
 assert.equal(legacy.zone,'room')
 for(const peer of [legacy,undefined,null]){
  assert.equal(sameRoom(peer,'house:0'),false)
  assert.equal(sameRoom(peer,'annex'),false)
  assert.equal(sameRoom(peer,'cottage:kang'),false)
 }
})
