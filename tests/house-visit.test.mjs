import test from 'node:test'
import assert from 'node:assert/strict'
import {room,pose} from './support/four-live-fixture.mjs'
import {houseCalls} from '../src/app/network/house-calls.ts'
import {packRoom,readVisit,unpackRoom} from '../src/world/homes/house-visit.ts'
import {roomDecor} from '../src/world/homes/room-decor.ts'
import {firstSpace} from '../src/world/furniture/furniture.ts'
import {housePlan} from '../src/world/homes/house-plan.ts'

const piece=firstSpace(housePlan(1,0),[],0)
const design={...roomDecor(null,0),wall:3,desk:2,pieces:[piece]}
function town(t){
 const net=room(t),log=[0,1,2,3].map(()=>({asked:[],said:[],entered:[]}))
 net.tick(3000)
 const calls=net.clients.map((c,role)=>{
  const h=houseCalls({role:()=>role,name:i=>'친구'+i,notice:m=>log[role].said.push(m),send:c.visit,mine:()=>[design,{...design,pieces:[]}],
   question:(name,answer)=>{const q={name,answer,open:true};log[role].asked.push(q);return ()=>{q.open=false}},
   welcome:(owner,rooms)=>log[role].entered.push({owner,rooms})})
  c.visits(h.hear)
  return h
 })
 const pass=ms=>{for(let i=0;i<ms;i+=500){for(const role of [0,1,2,3])net.clients[role].update({...pose(role),x:role+i/1e5});net.tick(500);calls.forEach(c=>c.tick())}}
 return {...net,calls,log,pass}
}
test('the owner is asked once, and only a yes opens the door',t=>{
 const {calls,log,pass}=town(t)
 assert.equal(calls[0].ask(3),true)
 pass(9000)
 assert.equal(log[3].asked.length,1);assert.equal(log[0].entered.length,0)
 assert.equal(log[1].asked.length+log[2].asked.length,0)
 log[3].asked[0].answer(true)
 assert.equal(log[3].asked[0].open,false)
 assert.equal(log[0].entered.length,1)
 assert.equal(log[0].entered[0].owner,3);assert.deepEqual(log[0].entered[0].rooms[0],design);assert.equal(log[0].entered[0].rooms.length,2)
})
test('a refusal and a silence both leave the visitor outside',t=>{
 const {calls,log,pass}=town(t)
 calls[2].ask(1);log[1].asked[0].answer(false)
 assert.equal(log[2].entered.length,0);assert.match(log[2].said.at(-1),/곤란/)
 calls[2].ask(1);pass(30000)
 assert.equal(log[1].asked.length,2);assert.equal(log[1].asked[1].open,false)
 assert.equal(calls[2].waiting(),undefined);assert.match(log[2].said.at(-1),/대답이 없/)
 log[1].asked[1].answer(true)
 assert.equal(log[2].entered.length,0,'a late yes opens nothing')
})
test('a lost answer is asked for again without a second question',t=>{
 const {calls,log,pass,drop}=town(t)
 calls[1].ask(2)
 let lost=0
 drop(m=>m.event==='visit'&&m.payload.mail.kind==='room'&&lost++<3)
 log[2].asked[0].answer(true)
 assert.equal(log[1].entered.length,0)
 pass(5000)
 assert.equal(log[1].entered.length,1);assert.equal(log[2].asked.length,1)
})
test('nobody can walk in uninvited or with a borrowed seat',t=>{
 const {calls,log,inject,clients}=town(t)
 const mail=packRoom('forged',0,0,design)
 inject(0,{type:'broadcast',event:'visit',payload:{role:3,session:'stranger',to:'x',mail:{kind:'yes',id:'forged',level:0}}})
 clients[3].visit(0,{kind:'yes',id:'forged',level:0});clients[3].visit(0,mail)
 assert.equal(log[0].entered.length,0)
 assert.equal(calls[0].ask(1),false,'the house one shares needs no question')
 clients[1].visit(0,{kind:'ask',id:'pair'})
 assert.equal(log[0].asked.length,0)
 clients[3].stop()
 assert.equal(clients[3].visit(0,{kind:'ask',id:'gone'}),false)
})
test('room mail is plain bounded numbers and survives a crowded room',()=>{
 const m=packRoom('a',1,0,design)
 assert.deepEqual(unpackRoom(readVisit(JSON.parse(JSON.stringify(m)))),design)
 const full={...m,pieces:Array(280).fill(-41)}
 assert.ok(JSON.stringify({topic:'x'.repeat(80),payload:full}).length<3500)
 for(const bad of [{...m,level:9},{...m,room:2},{...m,decor:[99,0,0,0,0,0]},{...m,pieces:[1,2,3]},{...m,pieces:Array(284).fill(1)},{...m,id:'<b>'},{...m,desk:-1},null,'yes'])assert.equal(readVisit(bad),undefined)
})
