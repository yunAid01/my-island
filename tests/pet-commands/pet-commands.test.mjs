import test from 'node:test'
import assert from 'node:assert/strict'
import {commandIds,commandMail,petCommands,readCommand} from '../../src/world/pet-commands/data.ts'
import {aside,finished,petAct} from '../../src/world/pet-commands/acts.ts'
import {readVisit} from '../../src/world/homes/house-visit.ts'

const flat=()=>0,owner={x:2,z:3,yaw:.6}
const order=(command,start=10)=>({command,start,x:owner.x,z:owner.z})
test('an order survives the trip to a friend, and anything else is ignored',()=>{
 for(const id of commandIds)assert.deepEqual(readCommand(JSON.parse(JSON.stringify(commandMail({command:id})))),{command:id})
 for(const bad of [null,'sit',{kind:'ask',command:'sit'},{kind:'pet-command',command:'toString'},{kind:'pet-command',command:3}])assert.equal(readCommand(bad),undefined)
})
test('a house visit never mistakes an order for a knock',()=>{
 for(const id of commandIds)assert.ok(!readVisit(commandMail({command:id})))
})
test('attention lines five pets up beside the owner, all facing the same way',()=>{
 const line=[0,1,2,3,4].map(i=>petAct(order('attention'),owner,{x:0,z:0},i,12,1,flat))
 for(const [i,p] of line.entries()){
  assert.equal(p.yaw,owner.yaw)
  const forward=(p.x-owner.x)*Math.sin(owner.yaw)+(p.z-owner.z)*Math.cos(owner.yaw)
  assert.ok(Math.abs(forward)<1e-9)
  for(const q of line.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>1)
  assert.ok(Math.hypot(p.x-owner.x,p.z-owner.z)>1.2)
 }
})
test('nobody is sent off the walkable ground',()=>{
 const wall=(x)=>x<2.4?0:null
 for(const id of commandIds)for(let i=0;i<5;i++)for(let t=10;t<24;t+=.1){
  const p=petAct(order(id),owner,{x:1,z:2},i,t,t-10,wall)
  assert.notEqual(wall(p.x),null,id)
  assert.ok([p.x,p.z,p.yaw,p.roll,p.hop].every(Number.isFinite))
 }
})
test('playing pets keep clear of the owner and of each other',()=>{
 for(let t=10;t<24;t+=.05){
  const all=[0,1,2,3,4].map(i=>petAct(order('play'),owner,{x:0,z:0},i,t,0,flat))
  for(const [i,p] of all.entries()){
   assert.ok(Math.hypot(p.x-owner.x,p.z-owner.z)>1.3)
   for(const q of all.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>.15)
  }
 }
})
test('orders end by themselves or when the owner walks off; come ends at once',()=>{
 for(const id of commandIds){
  if(id!=='come')assert.equal(finished(order(id),owner,10.1),false,id)
  assert.equal(finished(order(id),owner,10.001+petCommands[id].seconds),true,id)
 }
 assert.equal(finished(order('attention'),{x:4,z:3},11),true)
 assert.equal(finished(order('play'),{x:5,z:3},11),false)
})
test('a trick finishes upright and on the ground',()=>{
 for(const id of ['spin','jump','roll','hello']){
  const p=petAct(order(id),owner,{x:0,z:0},4,10+petCommands[id].seconds-.01,2,flat)
  assert.ok(Math.abs(Math.sin(p.roll))<.02,id)
  assert.ok(Math.abs(p.pose.hop)<.05&&Math.abs(Math.sin(p.pose.spin))<.05,id)
 }
})
test('a friend standing in the line keeps their place, and runners go round them',()=>{
 const friend={x:owner.x+1.25*Math.cos(owner.yaw),z:owner.z-1.25*Math.sin(owner.yaw)}
 const line=[0,1,2,3].map(i=>petAct(order('attention'),owner,{x:0,z:0},i,12,1,flat,[friend]))
 for(const [i,p] of line.entries()){
  assert.ok(Math.hypot(p.x-friend.x,p.z-friend.z)>=1)
  for(const q of line.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>1)
 }
 const runner={x:friend.x+.2,z:friend.z};aside(runner,[friend],flat)
 assert.ok(Math.hypot(runner.x-friend.x,runner.z-friend.z)>.94)
})
