import test from 'node:test'
import assert from 'node:assert/strict'
import {publicPose,readPose} from '../src/world/pair.ts'
import {caughtPet,dashWinner} from '../src/world/social/pet-dash.ts'
const pose=(role,x=0,game)=>({role,x,y:0,z:0,zone:'home',seed:0,yaw:0,wave:false,action:'',age:0,game})
const pet={slot:5,x:.2,y:0,z:0},now=50000
const claim={kind:'dash',slot:5,until:62000}
test('only consenting walkers next to an actual other follower can pick it up',()=>{
 const me=pose(3),owner=pose(1,5)
 assert.deepEqual(caughtPet(me,[me,owner],[pet],now),claim)
 for(const change of [{hammerOff:true},{vehicle:'bike'},{tubes:true},{rail:true},{fall:true},{daycare:['park']}]){
  assert.equal(caughtPet(me,[me,{...owner,...change}],[pet],now),undefined)
 }
 for(const candidate of [{...pet,slot:15},{...pet,x:3},{...pet,y:1}]){
  assert.equal(caughtPet(me,[me,owner],[candidate],now),undefined)
 }
 assert.equal(caughtPet({...me,hammerOff:true},[me,owner],[pet],now),undefined)
})
test('a single temporary carrier wins independently of packet order and must release on leave or expiry',()=>{
 const owner=pose(1),a=pose(0,8,claim),b=pose(3,4,claim)
 for(const people of [[owner,a,b],[b,a,owner]]){
  assert.equal(dashWinner(5,people,now),a)
  assert.equal(dashWinner(5,people,claim.until),undefined)
  assert.equal(dashWinner(5,people,now-2000),undefined)
 }
 assert.equal(dashWinner(5,[b],now),undefined)
 assert.equal(dashWinner(5,[b,{...owner,hammerOff:true}],now),undefined)
 assert.equal(dashWinner(5,[owner,{...b,vehicle:'bike'}],now),undefined)
 assert.equal(caughtPet(pose(2),[owner,b],[pet],now),undefined)
})
test('dash pose rejects spoofed ownership, out-of-range slots, private fields and other places',()=>{
 const p=pose(3,1,claim)
 assert.deepEqual(readPose(publicPose(p),1).game,claim)
 for(const game of [null,{...claim,private:'bad'},{...claim,until:Infinity},{...claim,kind:'unknown'},
  ...[-1,1.5,8,15,20].map(slot=>({...claim,slot}))]){
  assert.equal(readPose({...p,game},1),null)
  assert.equal(publicPose({...p,game}).game,undefined)
 }
 for(const zone of ['room','travel','ice'])assert.equal(readPose({...p,zone},1),null)
})
