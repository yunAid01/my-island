import test from 'node:test'
import assert from 'node:assert/strict'
import {gags,games,planPlay,playgrounds,span} from '../../src/world/pet-commands/idle-plan.ts'
import {idleAct} from '../../src/world/pet-commands/idle-acts.ts'

const flat=()=>0,owner={x:2,z:3},pets=['boksul','tiger','curl','dragon','siru'].map((kind,place)=>({kind,place}))
const plan=(block,others=[],floor=flat,role=0)=>planPlay(role,block,pets,owner,others,floor)
test('two pages plan the same play from the same clock, and it keeps changing',()=>{
 const seen=new Set()
 for(let b=0;b<200;b++){
  assert.deepEqual([...plan(b)],[...plan(b)])
  for(const p of plan(b).values())seen.add(p.what)
 }
 for(const what of [...games,'blanket','dizzy','sneeze','puff','zoomies'])assert.ok(seen.has(what),what)
 assert.ok([...planPlay(1,3,[{kind:'wawa',place:1}],owner,[],flat).values()][0].what==='yap')
})
test('the blanket turns up now and then, not all the time',()=>{
 const n=Array.from({length:1000},(_,b)=>[...plan(b).values()].some(p=>p.what==='blanket')).filter(Boolean).length
 assert.ok(n>150&&n<450,String(n))
})
test('playgrounds stay on level ground and away from other people',()=>{
 const friend={x:3.5,z:3,role:1},ledge=(x,z)=>z>6?null:x<-1?.6:0
 for(let b=0;b<100;b++)for(const p of plan(b,[friend],ledge).values()){
  assert.ok(Math.hypot(p.centre.x-friend.x,p.centre.z-friend.z)>1.9)
  assert.equal(ledge(p.centre.x,p.centre.z+1.4),0)
 }
 assert.deepEqual(playgrounds(owner,0,[],2,(x)=>Math.abs(x-2)<1?0:null,Math.random),[],'nobody plays on a narrow pier')
})
test('two owners on the same spot both see their pets play, each on one side',()=>{
 const sides=[0,1].map(role=>Array.from({length:60},(_,b)=>[...plan(b,[{...owner,role:1-role}],flat,role).values()]).flat().map(p=>p.centre.x-owner.x))
 assert.ok(sides[0].length>60&&sides[0].every(x=>x<0)&&sides[1].length>60&&sides[1].every(x=>x>0))
})
test('playing pets never stand inside each other or their owner',()=>{
 for(const count of [2,3])for(const what of games)for(let u=3;u<span;u+=.05){
  const at=Array.from({length:count},(_,index)=>idleAct({what,centre:{x:5,z:3},turn:1,index,count},{x:5,z:3},u,9))
  for(const [i,p] of at.entries()){
   assert.ok([p.x,p.z,p.yaw,p.roll,p.hop].every(Number.isFinite)&&Math.hypot(p.x-owner.x,p.z-owner.z)>1.2)
   for(const q of at.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>.9,what+' '+u.toFixed(2)+' '+Math.hypot(p.x-q.x,p.z-q.z))
  }
 }
})
test('every game and habit ends upright and awake',()=>{
 for(const what of [...games,...Object.values(gags)]){
  const p=idleAct({what,centre:{x:0,z:0},turn:0,index:0,count:2},{x:0,z:0},span-.01,9)
  assert.ok(Math.abs(Math.sin(p.roll))<.02&&!p.asleep&&(p.lie??0)<.02&&p.hop<.2,what)
 }
})
