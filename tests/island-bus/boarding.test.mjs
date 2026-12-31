import test from 'node:test'
import assert from 'node:assert/strict'
import {setWestStationLayout} from '../../src/world/city/city.ts'
import {boardWay,door,kerb,stageAt} from '../../src/world/island-bus/boarding.ts'
import {busHalf,busLength} from '../../src/world/island-bus/lane.ts'
import {bayPlace,busOn,courseBy,courseCount} from '../../src/world/island-bus/lines/course.ts'
import {lines} from '../../src/world/island-bus/lines/plan.ts'
import {depotBlocked} from '../../src/world/island-bus/lines/depot.ts'
import {breakTime,restAt} from '../../src/world/island-bus/lines/rest.ts'
import {bayDriver} from '../../src/world/island-bus/lines/stops.ts'
import {cornerOf,lineOf,spotOf,wayBetween} from '../../src/world/island-bus/lines/yard-walk.ts'
import {cushion,inBus,petPlace,riderSeat} from '../../src/world/island-bus/seats.ts'
import {walkingGround} from '../../src/world/travel/journey.ts'
import {busCrew} from '../../src/render/island-bus/crew.ts'
setWestStationLayout(true)
const local=(b,p)=>{const s=Math.sin(b.yaw),c=Math.cos(b.yaw),x=p.x-b.x,z=p.z-b.z;return [x*c-z*s,x*s+z*c]}
test('one gets on through the door, a step at a time, and down again the same way',()=>{
 const bus={x:4,y:1,z:-3,yaw:.7,pitch:0}
 for(const side of [1,-1])for(const [seat,high] of [...[0,1,2,3].map(r=>[riderSeat(r),.43]),...[0,1,2,3].map(k=>[petPlace(0,k),cushion])]){
  const from={...kerb(bus,side,3),y:1},way=boardWay(from,[kerb(bus,side)],bus,side,seat,high)
  assert.ok(way.time<3.5,'takes '+way.time)
  for(const back of [false,true]){
   let last
   for(let t=0;t<=way.time+.05;t+=1/60){
    const p=stageAt(way,t,back),[u,v]=local(bus,p)
    if(last){assert.ok(Math.hypot(p.x-last.x,p.z-last.z)<.09,'no leap');assert.ok(Math.abs(p.y-last.y)<.05,'no throw')}
    if(Math.abs(Math.abs(u)-busHalf)<.08)assert.ok(Math.abs(v-door.z)<.05,'through the wall at '+u+' '+v)
    last=p
   }
   const end=back?from:inBus(bus,seat,high);assert.ok(Math.hypot(last.x-end.x,last.y-end.y,last.z-end.z)<.02)
  }
 }
})
test('there is ground before the door at every stop',()=>{
 for(let k=0;k<courseCount;k++){const c=courseBy(k);for(const h of c.halts){const p=busOn(c,h.d);assert.ok([1,-1].some(s=>{const q=kerb(p,s);return walkingGround('home',0,q.x,q.z)!==null}),k+' '+h.id)}}
})
const seconds=Array.from({length:breakTime*2},(_,i)=>i/2)
test('drivers on their break stay on firm ground and out of the way of every bus but the one whose nose they pass',()=>{
 lines.forEach((_,line)=>{
  const nodes=new Set(),acts=new Set();let last
  for(const t of seconds){const {act,at}=restAt(line,t);acts.add(act);nodes.add(at);if(last&&last!==at)for(const n of wayBetween(last,at))nodes.add(n);last=at}
  assert.ok(acts.size>=4,'does different things')
  for(const n of nodes){
   const p=spotOf(n);assert.notEqual(walkingGround('home',0,p.x,p.z),null,n)
   lines.forEach((_,k)=>{const [u,v]=local(bayPlace(k),p);assert.ok(Math.abs(u)>busHalf+.25||Math.abs(v)>busLength/2+.3,n+' in bay '+k)})
   for(let k=0;k<courseCount;k++){const c=courseBy(k);if(c.line===lineOf(n))continue;for(let d=0;d<c.total;d+=.5){const q=busOn(c,d);assert.ok(Math.hypot(q.x-p.x,q.z-p.z)>busHalf+.25,`${n} in the way of ${k} at ${d}`)}}
   if(line<3&&cornerOf(n)==='post'){const him=bayDriver(line);if(lineOf(n)===line)assert.ok(Math.hypot(him.x-p.x,him.z-p.z)<.01)}
  }
 })
})
test('they meet and part again, talk most of the time and never walk through each other or a shelter',()=>{
 const seats=[0,1,2].flatMap(k=>[spotOf('seat'+k)]);
 const crew=busCrew(),far=[{x:200,z:200}],dt=1/20;let together=0,three=0,all=0,said=new Set(),close=9
 for(let t=0;t<breakTime*2;t+=dt){
  crew.forEach((m,line)=>m.tick(bayPlace(line),false,far,t,t));crew.gather(t,t,dt)
  const at=crew.slice(0,3).map(m=>m.pose),talkers=at.filter(p=>['talk','chat','laugh'].includes(p.act)).length
  all++;if(talkers>=2)together++;if(talkers===3)three++
  for(const p of at){if(p.says)said.add(p.says.word);assert.ok(!depotBlocked(p.x,p.z)||seats.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<1.1),'in a shelter')}
  for(const [i,j] of [[0,1],[0,2],[1,2]]){const l=Math.hypot(at[i].x-at[j].x,at[i].z-at[j].z);if(l<close)close=l;assert.ok(l>(at[i].walked||at[j].walked?.95:1.35),`${i} and ${j} ${l.toFixed(2)} apart at ${t.toFixed(1)}`)}
 }
 assert.ok(together/all>.5,'together '+together/all);assert.ok(three/all>.12,'three '+three/all);assert.ok(said.size>=8)
})
test('a visitor does not disturb the break, gets a wave, and nobody sits on a taken seat',()=>{
 const crew=busCrew(),run=(from,to,people)=>{const seen=[];for(let t=from;t<to;t+=1/20){crew.forEach((m,line)=>m.tick(bayPlace(line),false,people,t,t));crew.gather(t,t,1/20);seen.push(crew.map(m=>({...m.pose})))}return seen}
 const beside=spotOf('side1'),seen=run(14,29,[{x:beside.x-.1,z:beside.z-.3}])
 assert.ok(seen.some(s=>s.some(p=>p.wave)),'says hello');assert.ok(seen.slice(-40).some(s=>s.some(p=>p.says)),'and talks on')
 const seat=spotOf('seat0');for(const s of run(29,55,[seat]))assert.ok(Math.hypot(s[0].x-seat.x,s[0].z-seat.z)>.7)
})
test('at the wheel when the bus is wanted, from wherever he is, without a leap',()=>{
 for(const line of [0,1,2,3])for(let start=3;start<breakTime;start+=13){
  const him=busCrew()[line],bay=bayPlace(line),far=[{x:200,z:200}];let t=start,last
  const run=(seconds,driving)=>{for(const end=t+seconds;t<end;t+=1/30){him.tick(bay,driving,far,t,t);const p={...him.pose};if(last)assert.ok(Math.hypot(p.x-last.x,p.z-last.z)<.2,`${line} ${start} leaps at ${t}`);last=p}}
  run(6,false);run(5,true);assert.ok(him.pose.drive&&!him.busy(t),`${line} ${start} drives`)
  run(4,false);assert.ok(!him.pose.drive&&!him.busy(t))
 }
})
test('a driver who has gone home is not to be found where he was last seen',()=>{
 const him=busCrew()[1],bay=bayPlace(1);him.tick(bay,false,[],5,5);assert.ok(him.here(5.5));assert.ok(!him.here(7))
})
test('a driver waiting at the corner does not hold the bus he waits for; one before its nose does, and never stops there',()=>{
 const run=(clear,people=()=>[])=>{
  const him=busCrew()[0],seen=[],bay=bayPlace(0);let t=50
  for(;t<75;t+=1/30){him.tick(bay,false,people(him.pose),t,t,k=>clear(k,him));seen.push({t,before:him.before(t),x:him.pose.x,z:him.pose.z})}
  return seen
 }
 const nose=bayPlace(1).x,shut=run(k=>k!==1)
 assert.ok(shut.every(s=>s.before!==1),'holds the bus he waits for');assert.ok(shut.at(-1).x>nose+busHalf,'waits on his side')
 // The bus is wanted once he has stepped off: it waits, he gets across.
 const open=run(()=>true);assert.ok(open.some(s=>s.before===1&&Math.abs(s.x-nose)<busHalf));assert.ok(open.at(-1).x<nose-busHalf)
 let off=false;const late=run((k,him)=>{if(k===1&&him.pose.x<nose+.9)off=true;return k!==1||!off});assert.ok(late.at(-1).x<nose-busHalf,'gets across')
 // Somebody in his way before the nose cannot keep him, and the bus, there.
 const met=run(()=>true,p=>Math.abs(p.x-nose)<.6?[{x:p.x-.5,z:p.z}]:[]);assert.ok(met.at(-1).x<nose-busHalf,'stuck before the bus')
})
