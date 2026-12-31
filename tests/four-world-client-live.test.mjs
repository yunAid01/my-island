import test from 'node:test'
import assert from 'node:assert/strict'
import {selectGuestStorage} from '../src/render/online/island-storage.ts'
import {connect} from '../src/render/online/live.ts'

const pose=(role,more={})=>({role,zone:'home',seed:0,x:role,y:0,z:1,yaw:0,wave:false,action:'',age:0,...more})
const token=n=>'f1.dkrc.m'+n+'.s.9.x'
const settle=async()=>{for(let i=0;i<12;i++)await Promise.resolve()}
// A public broadcast room as Supabase counts it: one message in, one out per listener.
function island(t,{open=true,answer=()=>new Response('{"ok":true}')}={}){
 t.mock.timers.enable({apis:['Date','setInterval','setTimeout'],now:10000})
 const original=globalThis.WebSocket,sockets=[],calls=[],stats={billed:0,sent:[]}
 t.mock.method(globalThis,'fetch',async(url,init)=>{calls.push({url,at:Date.now(),...JSON.parse(init.body),token:init.headers.Authorization});return answer(calls.length)})
 globalThis.WebSocket=class{
  readyState=1
  constructor(){sockets.push(this)}
  send(raw){
   const m=JSON.parse(raw);if(m.event==='phx_join')this.join=m
   if(m.event==='heartbeat')this.onmessage({data:JSON.stringify({event:'phx_reply',payload:{status:'ok'}})})
   if(m.event!=='broadcast')return
   const others=sockets.filter(s=>s!==this&&s.readyState===1)
   stats.billed+=1+others.length;stats.sent.push({at:Date.now(),event:m.payload.event,role:m.payload.payload.role})
   for(const s of others)s.onmessage({data:raw})
  }
  close(){this.readyState=3;this.onclose?.()}
 }
 const clients=[]
 t.after(()=>{clients.forEach(c=>c.stop());globalThis.WebSocket=original})
 function join(role){
  const c=connect(role,'secret-topic',()=>0,undefined,undefined,{token:token(role),realtimeToken:open?'':'jwt',...(open?{open:true}:{})},true)
  clients.push(c);const ws=sockets.at(-1);ws.onopen();ws.onmessage({data:JSON.stringify({event:'phx_reply',ref:'1',payload:{status:'ok'}})})
  return c
 }
 return {join,sockets,calls,stats,run:ms=>t.mock.timers.tick(ms)}
}
// Walks everybody for a minute and gives the hourly cost.
function hourly(t,places){
 selectGuestStorage(0,'dkrc')
 const w=island(t),people=places.map((_,role)=>w.join(role))
 const step=n=>people.forEach((c,role)=>c.update(pose(role,{x:role+(n%200)*.1,...places[role]})))
 for(let n=0;n<40;n++){step(n);w.run(250)}
 w.stats.billed=0;w.stats.sent.length=0
 let worst=0
 for(let n=40;n<280;n++){step(n);const was=w.stats.billed;w.run(250);worst=Math.max(worst,w.stats.billed-was)}
 people.forEach((c,role)=>assert.equal(c.others().length,places.length-1,'seat '+role+' still sees everybody'))
 return {hour:w.stats.billed*60,worst}
}
const zones=['home','lava','ice','desert','amazon']
test('five shuffling together never cost more than two messages a second each',t=>{
 const {hour}=hourly(t,zones.map(()=>({})))
 t.diagnostic('five together, creeping in jerks: '+hour+' messages/hour')
 assert.ok(hour<=180000,String(hour))
})
test('five really walking together: half the cost of fixed steps, and drawn where they are',t=>{
 selectGuestStorage(0,'dkrc')
 const w=island(t),people=zones.map((_,role)=>w.join(role))
 // Up and down a 24 m path at walking speed, on a 60 Hz screen.
 const place=(role,ms)=>{const d=(ms/1000*5+role*3)%48;return {x:d<24?d:48-d,z:role*2,yaw:d<24?1.57:-1.57}}
 for(let ms=0;ms<70000;ms+=20){
  if(ms===10000)w.stats.billed=0
  people.forEach((c,role)=>c.update(pose(role,place(role,ms))));w.run(20)
 }
 const hour=w.stats.billed*60
 t.diagnostic('five together, walking: '+hour+' messages/hour')
 assert.ok(hour>0&&hour<=90000,String(hour))
 people.forEach(c=>assert.equal(c.others().length,4))
})
test('five on five islands: map pins only, an eighth of the cost',t=>{
 const {hour}=hourly(t,zones.map(zone=>({zone})))
 t.diagnostic('five apart, always moving: '+hour+' messages/hour')
 assert.ok(hour>0&&hour<=24000,String(hour))
})
test('one alone sends a slow greeting only',t=>{
 const {hour}=hourly(t,[{}]);t.diagnostic('alone, always moving: '+hour+' messages/hour');assert.ok(hour<=400,String(hour))
})
test('two together do not wake three far away, and a change of island or an action goes out at once',t=>{
 selectGuestStorage(0,'dkrc')
 const w=island(t),people=zones.map((_,r)=>w.join(r)),at=r=>r<2?{}:{zone:zones[r]}
 for(let n=0;n<80;n++){people.forEach((c,r)=>c.update(pose(r,{x:r+n*.1,...at(r)})));w.run(250)}
 const count=r=>w.stats.sent.filter(m=>m.role===r&&m.event==='pose').length
 assert.ok(count(0)>30);assert.ok(count(3)<10)
 w.stats.sent.length=0;people[4].update(pose(4,{zone:'home'}));w.run(180)
 assert.equal(count(4),1);assert.equal(people[0].get(4).zone,'home')
 w.stats.sent.length=0;people[3].update(pose(3,{zone:'desert',action:'chop'}));w.run(120);assert.equal(count(3),1)
})
test('every seat hears every seat by position, chat and what stands in the town',t=>{
 selectGuestStorage(0,'dkrc')
 const w=island(t),people=zones.map((_,r)=>w.join(r)),heard=[]
 people.forEach((c,r)=>{c.listen(m=>heard.push(r+'<'+m.role),()=>{});c.update(pose(r,{decor:r===2?[['bench',1,2,0]]:undefined}))})
 w.run(1500)
 for(const [r,c] of people.entries())assert.deepEqual(c.others().map(p=>p.role),[0,1,2,3,4].filter(i=>i!==r))
 assert.equal(people[4].partner(),null)
 assert.equal(people[4].chat({role:4,id:'wave',text:'다 같이 산책하자'}),true)
 assert.deepEqual(heard.sort(),['0<4','1<4','2<4','3<4'])
 for(const r of [0,1,3,4])assert.deepEqual(people[r].get(2).decor,[['bench',1,2,0]])
})
test('the room is a public topic with no key, renewed about every 20 seconds and never released',async t=>{
 selectGuestStorage(4,'dkrc')
 const w=island(t),c=w.join(4),{payload,topic}=w.sockets[0].join
 assert.equal(topic,'realtime:walk-secret-topic');assert.equal(payload.config.private,false);assert.equal('access_token' in payload,false)
 for(let i=0;i<3;i++){w.run(20000);await settle()}
 assert.deepEqual(w.calls.map(x=>[x.url,x.op,x.token]),Array(3).fill(['/api/world','renew','Bearer '+token(4)]))
 c.stop();await settle();assert.equal(w.calls.length,3)
})
test('a failing server or a lost line never ends a session, on either kind of world',async t=>{
 for(const open of [true,false])await t.test(open?'four worlds':'older worlds',async t=>{
  selectGuestStorage(0,open?'dkrc':'kkuik')
  const bad=[()=>new Response('',{status:503}),()=>new Response('x',{status:500}),()=>{throw Error('offline')},()=>new Response('',{status:429})]
  const w=island(t,{open,answer:n=>bad[n%bad.length]()}),c=w.join(0)
  for(let i=0;i<20;i++){w.run(20000);await settle()}
  assert.ok(w.calls.length>=20);assert.equal(c.ready(),true);assert.equal(w.sockets.length,1)
 })
})
