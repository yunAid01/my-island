// The game is made for five. Whatever friends share has to work for every pair
// of seats, not only for housemates (0-1, 2-3) and not only for the first four.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Object3D,Scene} from 'three'
import {selectGuestStorage} from '../src/render/online/island-storage.ts'
import {houseMail} from '../src/render/social/house-mail.ts'
import {villageView} from '../src/render/plaza/village-view.ts'
import {parkRest} from '../src/render/highland/park/rest.ts'
import {builtRest} from '../src/render/build/sit.ts'
import {givesWay,seatNews} from '../src/world/homestead/seat-manners.ts'
import {layLoose} from '../src/world/build/places.ts'
import {looseSeats} from '../src/world/build/lay.ts'
import {seaBenchSeats} from '../src/world/homestead/sea-bench.ts'
import {riderSeat as busSeat} from '../src/world/island-bus/seats.ts'
import {inside,clearOn} from '../src/world/cruise/stroll.ts'
import {riderSeat as shipSeat,petSeat} from '../src/world/cruise/timetable.ts'
import {tableSession} from '../src/world/fair/fair-table.ts'
import {readPose,publicPose} from '../src/world/talk/pair.ts'

const seats=[0,1,2,3,4],pose=role=>({role,zone:'home',seed:0,x:0,y:0,z:0,yaw:0,wave:false,action:'',age:0})
const apart=(places,gap,what)=>places.forEach((a,i)=>places.slice(i+1).forEach((b,j)=>assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>gap,what+' '+i+'/'+(i+1+j))))
test('five friends each have a place of their own on the ship, the bus and the sea bench',()=>{
 apart(seats.map(shipSeat),.9,'ship bench');apart(seats.map(inside),1.2,'terrace');apart(seats.map(busSeat),.6,'bus')
 for(const r of seats)assert.ok(clearOn('deck',inside(r).x,inside(r).z))
 apart(seats.flatMap(r=>[0,1,2,3].map(n=>petSeat(r,n))),.2,'ship pets')
 assert.equal(seaBenchSeats.length,5);apart(seaBenchSeats,1.6,'sea bench')
})
test('what one places in the town reaches all four others; yards and rooms stay between housemates',()=>{
 selectGuestStorage(0,'dkrc')
 const decor=[['bench',-12,44,0]]
 for(const from of seats)for(const to of seats){
  if(from===to)continue
  const a=houseMail(from),b=houseMail(to)
  a.hold({...pose(from),decor,garden:7});const letter=a.letter(true);assert.deepEqual(letter.decor,decor)
  assert.equal(a.letter(true),undefined,'told once')
  b.hear(from,'s',letter);const seen=b.dress(pose(from),'s')
  assert.deepEqual(seen.decor,decor,from+' to '+to);assert.equal(seen.garden,from===(to^1)?7:undefined)
  assert.equal(b.dress(pose(from),'other').decor,undefined,'a letter of an earlier visit')
  b.hear(to,'s',letter);b.hear(from,'s',{decor:[['bench']]});b.hear(from,'s',{miles:4})
  assert.deepEqual(b.dress(pose(from),'s').decor,decor,'a broken letter changes nothing')
 }
})
test('five towns full of benches still fit in one drawing',()=>{
 const home=new Scene(),view=villageView(home),row=n=>Array.from({length:n},(_,i)=>['bench',i%20-10,40+Math.floor(i/20),0])
 view.draw(0,row(60),[]);view.draw(1,row(60),row(240));view.draw(2,row(2),row(240))
 const drawn=[];home.traverse(o=>{if(o.isInstancedMesh&&o.name.includes('bench'))drawn.push(o)})
 assert.ok(drawn.length);for(const m of drawn){assert.equal(m.count,242);assert.ok(m.instanceMatrix.count>=242)}
 layLoose('village',[])
})
test('of two who sit down at once the lower seat number stays, for any two',()=>{
 for(const a of seats)for(const b of seats)if(a!==b)assert.equal(givesWay(.5,a,[{x:0,z:0,role:b}],()=>true),b<a?1:0)
 assert.equal(givesWay(seatNews,4,[{x:0,z:0,role:0}],()=>true),0,'later only somebody walking past')
 assert.equal(givesWay(.5,4,[{x:0,z:0,role:0}],()=>false),0)
})
const actor=()=>({root:new Object3D(),restPose(){},ridePose(){},cheer(){}})
function sitting(rest,me,at){
 const players=seats.map(actor);players[me].root.position.set(at.x,0,at.z)
 let t=10;const tick=()=>{rest.carry({players,active:me,free:true,seconds:t+=.1,t});return players[me].root.position}
 tick();rest.nearby(at.x,at.z,()=>{}).run();return tick
}
test('two on one place of the sea bench: the later one slides along, on a full bench they get up',()=>{
 const middle=seaBenchSeats[2],friends=[],rest=parkRest(new Scene(),()=>friends,()=>[],()=>4),tick=sitting(rest,4,middle)
 assert.ok(Math.hypot(tick().x-middle.x,tick().z-middle.z)<.01)
 friends.push({x:middle.x,z:middle.z,role:1});tick()
 const p=tick(),now=seaBenchSeats.findIndex(s=>Math.hypot(s.x-p.x,s.z-p.z)<.01);assert.ok(now===1||now===3);assert.ok(rest.sitting())
 friends.length=0;seaBenchSeats.forEach((s,i)=>friends.push({x:s.x,z:s.z,role:i>3?0:i}));tick();tick()
 assert.equal(rest.sitting(),false)
})
test('all five on one place of the sea bench spread over it in a single move',()=>{
 const middle=seaBenchSeats[2],taken=seats.map(me=>{
  const friends=[],rest=parkRest(new Scene(),()=>friends,()=>[],()=>me),tick=sitting(rest,me,middle)
  for(const role of seats)if(role!==me)friends.push({x:middle.x,z:middle.z,role})
  const p=tick();return seaBenchSeats.findIndex(s=>Math.hypot(s.x-p.x,s.z-p.z)<.01)
 })
 assert.equal(taken[0],2);assert.deepEqual([...taken].sort(),[0,1,2,3,4])
})
test('two on one place of a bench somebody put down',()=>{
 layLoose('five',looseSeats('bench',-12,0,44,0))
 const friends=[],rest=builtRest(()=>friends,()=>3),tick=sitting(rest,3,{x:-12.3,z:44.3}),first=tick().clone()
 friends.push({x:first.x,y:first.y,z:first.z,role:0});tick();const next=tick().clone()
 assert.ok(rest.sitting()&&next.distanceTo(first)>.5,'the other half')
 friends.push({x:next.x,y:next.y,z:next.z,role:1});tick();tick();assert.equal(rest.sitting(),false,'no room left')
 layLoose('five',[])
})
test('five at one board game: all moves arrive, one leaving ends it for all',()=>{
 selectGuestStorage(0,'dkrc')
 let time=0;const group=seats.map(role=>tableSession(role,()=>time,()=>.5)),table=(role,p)=>({...pose(role),zone:'travel',park:true,x:5,z:4,table:p})
 const tick=(who=seats)=>{const sent=who.map(i=>JSON.parse(JSON.stringify(publicPose(table(i,group[i].packet())))));for(const i of who)group[i].tick(sent.map(p=>readPose(p,i)).filter(Boolean))}
 group[2].host('four');tick();for(const i of [0,1,3,4])assert.ok(group[i].join(2),'seat '+i);tick();assert.ok(group[2].start());tick()
 for(let n=0;n<10;n++){const {turn,seq}=group[2].view().board;assert.ok(group[turn].play(n%7));tick();tick();time+=1400;tick();tick();for(const s of group)assert.equal(s.view().board.seq,seq+1)}
 tick([0,1,2,3]);tick([0,1,2,3]);for(const i of [0,1,2,3])assert.equal(group[i].view().mode,'idle')
})
test('a connection that takes a minute to open is kept, not closed the moment it opens',async t=>{
 t.mock.timers.enable({apis:['Date','setInterval','setTimeout'],now:1e12})
 const real=globalThis.WebSocket,made=[];t.after(()=>{globalThis.WebSocket=real})
 globalThis.WebSocket=class{constructor(){this.readyState=0;this.sent=[];made.push(this)}send(m){this.sent.push(JSON.parse(m))}close(){this.shut=true}}
 const {connect}=await import('../src/render/online/live.ts'),live=connect(4,'walk-slow');t.after(()=>live.stop())
 // The page itself was busy: no timer ran while the connection was being made.
 t.mock.timers.setTime(1e12+60000);made[0].shut=false
 made[0].readyState=1;made[0].onopen();t.mock.timers.tick(20000);made[0].onmessage({data:JSON.stringify({event:'phx_reply',topic:made[0].sent[0].topic,ref:'1',payload:{status:'ok'}})})
 assert.equal(made[0].shut,false);assert.ok(live.ready())
})
