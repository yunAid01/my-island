import test from 'node:test'
import assert from 'node:assert/strict'
import {biteAct,biteOver,biteReach,biteTarget,hitTime,lastHit,petsDone,shots,snowOn,stand,tricks} from '../../src/world/pet-commands/bite.ts'
import {commandMail,readCommand} from '../../src/world/pet-commands/data.ts'
import {readVisit} from '../../src/world/homes/house-visit.ts'

const at=(role,x,more={})=>({role,x,y:0,z:0,...more}),flat=()=>0
test('only a friend nearby who allows teasing can be picked, as with the toy hammer',()=>{
 assert.equal(biteTarget([at(0,0),at(1,5),at(2,3)],0).role,2)
 assert.equal(biteTarget([at(0,0),at(1,biteReach+.1)],0),undefined)
 for(const no of [{hammerOff:true},{vehicle:'car'},{fall:{}},{y:2},{carpool:{yes:1}}])assert.equal(biteTarget([at(0,0),at(1,3,no)],0),undefined,JSON.stringify(no))
 assert.equal(biteTarget([at(0,0,{hammerOff:true}),at(1,3)],0),undefined,'who switched it off cannot tease either')
})
test('the order survives the trip to a friend, and nonsense is ignored',()=>{
 for(const trick of tricks){
  const said={bite:{trick,target:1,first:0}},mail=JSON.parse(JSON.stringify(commandMail(said)))
  assert.deepEqual(readCommand(mail),said);assert.ok(!readVisit(mail))
 }
 for(const bite of [{},{trick:'fire',target:1,first:0},{trick:'volley',target:99,first:0},{trick:'volley',target:1,first:5},{trick:'volley',target:1.5,first:0},'x'])assert.equal(readCommand({kind:'pet-command',bite}),undefined)
})
test('the snowman is one throw; in a volley every pet throws and Boksul most',()=>{
 assert.equal(shots({trick:'snowman',target:1,first:0},[0,1,2]).length,1)
 const v=shots({trick:'volley',target:1,first:0},[0,1,2,3,4])
 assert.deepEqual([0,1,2,3,4].map(p=>v.filter(s=>s.place===p).length),[3,1,1,1,1])
})
test('snow lies on the friend from the hit until it is shaken off, and nothing is left',()=>{
 for(const trick of tricks){
  const b={trick,target:1,first:0},list=shots(b,[0,1,2]),first=Math.min(...list.map(s=>hitTime(trick,s))),end=biteOver(b,list)
  assert.deepEqual(snowOn(b,list,first-.01),{cover:0,reel:0,shake:0})
  assert.ok(snowOn(b,list,lastHit(b,list)+1).cover>(trick==='snowman'?.95:.6))
  const last=snowOn(b,list,end)
  assert.ok(last.cover<.001&&last.reel<.001&&last.shake<.001)
  assert.ok(petsDone(b,list)<end)
 }
})
test('the pets line up on open ground, clear of the owner, the friend and each other',()=>{
 for(const d of [1.2,2,4,7])for(const wall of [flat,(x,z)=>z>.9?null:0]){
  const owner={x:0,z:0,yaw:0},friend={x:d,z:0},spots=[0,1].map(i=>stand(owner,friend,i,wall)).filter(Boolean)
  for(const [i,p] of spots.entries()){
   assert.equal(wall(p.x,p.z),0);assert.ok(Math.hypot(p.x,p.z)>1.1&&Math.hypot(p.x-d,p.z)>1.1)
   if(wall===flat)for(const q of spots.slice(i+1))assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>1)
  }
 }
 for(const trick of tricks)for(let place=0;place<5;place++)for(let age=0;age<8;age+=.03){
  const b={trick,target:1,first:0},a=biteAct(b,shots(b,[0,1,2,3,4]),place,place,{x:0,z:1},{x:0,z:0,yaw:0},{x:4,z:0},age,flat)
  assert.ok([a.x,a.z,a.yaw,a.pose.nod,a.pose.hop,a.pose.bob].every(Number.isFinite))
 }
})
