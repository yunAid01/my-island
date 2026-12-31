import test from 'node:test'
import assert from 'node:assert/strict'
import {courts,sports,courtBlocked,courtHalf,courtReserved,courtAt,local,onMap,courtRoad,tennis,hoops,futsal} from '../src/world/sports/courts.ts'
import {cupRound,groundBenches,groundLamps,groundSeats,groundTrees,groundWays} from '../src/world/sports/ground-plan.ts'
import {highlandBlocked,highlandLevel,highlandOutside} from '../src/world/homestead/highland.ts'
import {hillOutside} from '../src/world/homestead/hill-lawn.ts'
import {restSeatAt} from '../src/world/homestead/rest-seats.ts'
import {walkingGround} from '../src/world/travel/journey.ts'
import {seaBlocked} from '../src/world/boats/open-sea.ts'
import {assertHomeRoute} from './support/home-walk-fixture.mjs'
import {fly,carry,ballSize} from '../src/world/sports/flight.ts'
import {judge,add,winner,told,newer,nil,readCourtMail,courtMail,scoreNow,waiting,launch,server,carryOver} from '../src/world/sports/rules.ts'
import {stroke,serve,shoot,sweet,kick,aimed} from '../src/world/sports/shots.ts'
import {rivalMind,walkAt} from '../src/world/sports/rival.ts'

const play=(over={})=>({seq:1,at:0,by:0,side:-1,score:nil,...over})
test('every court is entered from the road and nowhere else',()=>{
 for(const id of sports){
  const c=courts[id],inner=c.z+c.gate*(courtHalf(c).z-1.6),walk=(x,from,to)=>{for(let z=from;Math.abs(z-to)>.05;z+=Math.sign(to-from)*.05)if(courtBlocked(x,z))return false;return true}
  assert.ok(walk(c.x+c.gateX,courtRoad.z,inner),id+' gate')
  assert.ok(!walk(c.x+3,courtRoad.z,inner),id+' fence')
  assert.equal(courtAt(c.x,c.z),c)
  const p=onMap(c,2,-1);assert.ok(Math.hypot(local(c,p).u-2,local(c,p).v+1)<1e-9)
  assert.ok(courtReserved(c.x+c.gateX,courtRoad.z+(c.z>courtRoad.z?1.4:-1.4)),id+' apron')
 }
 assert.ok(!courtReserved(53,-112)&&!courtReserved(140,-112),'the roads beside stay out')
})
test('the ball obeys the net, the lines and the ring',()=>{
 const from={u:-6.7,v:0,h:1}
 const flat=launch({...from,h:.6},carry({...from,h:.6},{u:6.5,v:0,h:.1},.5))
 assert.equal(judge('tennis',play({launch:flat})).why,'net')
 const long=launch(from,carry(from,{u:8.8,v:0,h:.1},1.3))
 assert.deepEqual([judge('tennis',play({launch:long})).why,judge('tennis',play({launch:long})).side],['out',1])
 for(const clean of [1,.9])for(const u of [-8,-5.4,-3])for(const v of [-3.3,0,3.3])for(const lean of [{u:0,v:0},{u:1,v:1},{u:-1,v:-1}])for(const h of [.4,1,1.8]){
  const j=judge('tennis',play({launch:stroke({u,v,h},-1,lean,clean,1)}));assert.equal(j.why,'in',JSON.stringify({u,v,h,lean,clean}))
 }
 for(const v of [-1.5,0,1.5])assert.equal(judge('tennis',play({launch:serve(-1,v,{u:0,v:1})})).why,'in')
 for(const u of [1.5,3.5,5,6.6])for(const v of [-3,0,2])assert.equal(judge('hoops',play({launch:shoot({u,v},-1,sweet,0,1)}))?.why,'basket',u+','+v)
 assert.equal(judge('hoops',play({launch:shoot({u:3,v:0},-1,sweet-.35,0,1)})),undefined,'far too early')
 assert.equal(judge('hoops',play({launch:shoot({u:1,v:0},-1,sweet,0,1)})).points,3)
})
test('no ball leaves its court or sinks into the ground',()=>{
 let seed=5;const r=()=>(seed=seed*16807%2147483647)/2147483647
 for(const id of sports){const c=courts[id];for(let i=0;i<150;i++){
  const f=fly(id,{from:{u:(r()-.5)*10,v:(r()-.5)*8,h:.2+r()*2},speed:{u:(r()-.5)*28,v:(r()-.5)*28,h:r()*8}})
  for(let t=0;t<f.long;t+=.05){const p=f.at(t);assert.ok(Math.abs(p.u)<c.w&&Math.abs(p.v)<c.d&&p.h>=ballSize[id]*.75,id+JSON.stringify(p))}
 }}
})
test('a keeper stops the middle and can be beaten in the corners',()=>{
 const from={u:futsal.long-5.25,v:0},goal=v=>judge('futsal',play({launch:kick(from,aimed(from,Math.atan2(5.25,v),-1),.8)}))
 assert.equal(goal(0),undefined);assert.equal(goal(1.35)?.why,'goal');assert.equal(goal(-1.35)?.side,-1)
})
test('points, games and matches add up as in tennis',()=>{
 const win=side=>({t:0,side,points:1,why:'in'})
 let s=nil;for(const w of [-1,1,-1,1,-1,1])s=add('tennis',s,win(w))
 assert.deepEqual(told('tennis',s),['40','40']);s=add('tennis',s,win(1));assert.deepEqual(told('tennis',s),['40','AD'])
 s=add('tennis',s,win(1));assert.deepEqual(s,[0,0,0,1]);assert.equal(server(s),1)
 for(let i=0;i<8;i++)s=add('tennis',s,win(1))
 assert.equal(winner('tennis',s),1)
 const last=play({score:[4,2,0,0],launch:kick({u:4,v:1},aimed({u:4,v:1},Math.atan2(futsal.long-4,.3),-1),1)})
 if(judge('futsal',last)){assert.equal(winner('futsal',scoreNow('futsal',last,9)),-1);assert.deepEqual(carryOver('futsal',last,9),nil)}
})
test('two pages keep the same play when strokes cross',()=>{
 const a=play({seq:4,at:50,by:2}),b=play({seq:4,at:40,by:1})
 assert.ok(newer(b,a)&&!newer(a,b)&&newer(play({seq:5,at:90}),b))
})
test('messages survive the trip and broken ones are dropped',()=>{
 const m={court:'tennis',side:1,play:play({launch:serve(-1,0,{u:0,v:0})}),foe:{from:[1,2],to:[3,4],at:9}}
 assert.deepEqual(readCourtMail(JSON.parse(JSON.stringify(courtMail(m)))),m)
 for(const bad of [null,{},{kind:'court',court:'golf',side:1},{...courtMail(m),side:3},{...courtMail(m),play:{...m.play,score:[1]}},{...courtMail(m),play:{...m.play,launch:{from:{u:1e9,v:0,h:0},speed:{u:0,v:0,h:0}}}}])assert.equal(readCourtMail(bad),undefined)
})
// Two rivals against each other: matches move on by themselves and end.
for(const sport of sports)test('a whole match of '+sport+' is played to its end',()=>{
 let seed=77;const roll=()=>(seed=seed*16807%2147483647)/2147483647
 const minds={'-1':rivalMind(),1:rivalMind()},walks={'-1':{from:[-3,0],to:[-3,0],at:0},1:{from:[3,0],to:[3,0],at:0}}
 let now=0,cur,won,strokes=0
 const put=p=>{cur={seq:(cur?.seq??0)+1,at:now,...p};strokes++}
 for(;now<30*60e3&&!won;now+=50){
  for(const side of [-1,1]){
   const age=cur?(now-cur.at)/1000:0,me=walkAt(sport,walks[side],now),him=walkAt(sport,walks[-side],now),holder=cur&&!cur.launch?walkAt(sport,walks[cur.side],now):undefined
   const ball=waiting(sport,cur,age)&&sport!=='tennis'?{u:0,v:0,h:.2}:cur?.launch?fly(sport,cur.launch).at(age):{...(holder??{u:0,v:0}),h:.5}
   const plan=minds[side]({sport,side,play:cur,now,me,mine:!!cur&&!cur.launch&&cur.side===side,holder:cur?.side===side?undefined:holder,ball,others:[him],roll})
   if(plan.go)walks[side]={from:[me.u,me.v],to:[plan.go.u,plan.go.v],at:now}
   if(plan.take)put({by:side+1,side,score:carryOver(sport,cur,age)})
   if(plan.launch)put({by:side+1,side,score:carryOver(sport,cur,age),launch:plan.launch})
  }
  if(cur)won=winner(sport,scoreNow(sport,cur,(now-cur.at)/1000))
 }
 assert.ok(won,'finished');assert.ok(now>30e3,'not at once: '+now);assert.ok(strokes>10)
})
test('the sports ground is one level headland, walkable to its look-out, with a dry foot and open sea beyond',()=>{
 for(const id of sports){const c=courts[id],h=courtHalf(c);for(const a of [-1,1])for(const b of [-1,1])assert.ok(highlandOutside(c.x+a*h.x,c.z+b*h.z)<-3.5,id+' stands clear of the edge')}
 for(const [x,z,,] of [...groundLamps,...groundBenches,...groundTrees])assert.ok(highlandOutside(x,z)<-1.8&&!onWay(x,z),x+','+z)
 assertHomeRoute({x:53,z:-104.5},{x:153,z:-109.6},'from the road to the look-out')
 for(const {line} of groundWays)for(const [x,z] of line){if(Math.hypot(x-cupRound.x,z-cupRound.z)<1.9)continue;assert.equal(walkingGround('home',0,x,z),highlandLevel,x+','+z);assert.ok(!highlandBlocked(x,z),x+','+z)}
 for(const s of groundSeats(highlandLevel))assert.equal(restSeatAt(s.x,s.z)?.yaw,s.yaw)
 // The strand joins the north beach, the sea east of it carries a boat and the land does not.
 assertHomeRoute({x:80,z:-64},{x:150,z:-86},'round the foot')
 assert.ok(seaBlocked(110,-105)&&!seaBlocked(140,-70)&&!seaBlocked(176,-110)&&seaBlocked(74,-132)&&!seaBlocked(84,-151.5))
 // The hill's own shore is as it was.
 for(let i=0;i<400;i++){const x=-62+i*.27,z=-150+i%23*3;if(x<38)assert.equal(highlandOutside(x,z),hillOutside(x,z))}
})
const onWay=(x,z)=>groundWays.some(w=>w.line.some(([a,b])=>Math.hypot(x-a,z-b)<w.half+.3))
