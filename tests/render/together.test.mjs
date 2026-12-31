import test from 'node:test'
import assert from 'node:assert/strict'
import {group} from '../support/together-fixture.mjs'

test('two simultaneous planners keep one invitation and still ask every passenger for approval',()=>{
 const {clients,tick}=group(3)
 for(const c of clients)c.link.ask(3,17)
 tick(4)
 assert.equal(clients[0].link.packet().stage,'offer')
 for(const c of clients.slice(1)){
  assert.equal(c.link.packet(),undefined)
  assert.ok(c.dialog.open)
  c.yes()
 }
 tick(3)
 assert.ok(clients.every(c=>c.walking))
})

test('a 2 to 5 seat departure needs every explicit yes and every arrival at the pier',()=>{
 for(const n of [2,3,4,5]){
  const {clients,tick}=group(n)
  const host=clients.at(-1),guests=clients.slice(0,-1)
  host.link.ask(3,17)
  const offer=host.link.packet()
  assert.deepEqual(offer.members,clients.map(c=>c.role))
  assert.equal(offer.host,n-1)
  tick()
  for(const guest of guests){
   assert.ok(guest.dialog.open)
   assert.match(guest.title.textContent,/얼음섬/)
   assert.ok(clients.every(c=>!c.walks))
   guest.yes()
   tick()
  }
  assert.ok(clients.every(c=>c.walks===1))
  for(const c of clients){
   assert.ok(clients.every(s=>!s.sailed))
   c.arrive();tick()
  }
  tick(6)
  assert.ok(clients.every(c=>c.sailed===1))
 }
})

// Runs the clock forward for everybody at once.
const later=(ms,run)=>{const clock=Date.now;Date.now=()=>clock()+ms;try{run()}finally{Date.now=clock}}

test('one friend who refuses, stops or drops out does not end the trip of the others',()=>{
 for(const mode of ['decline','escape','walk','changed','left']){
  const {clients,tick}=group(5),[a,b,c,,e]=clients,d=clients[3]
  a.link.ask(3,17);tick()
  b.yes();c.yes();e.yes()
  if(mode==='escape')d.dialog.oncancel({preventDefault(){}})
  else if(mode==='decline')d.no()
  else{
   d.yes();tick()
   if(mode==='walk'){d.walking=false;tick();assert.match(d.message.textContent,/이어서/);d.no()}
   if(mode==='changed')d.override={...d.link.packet(),id:'another',stage:'ready'}
   if(mode==='left')d.zone='moon'
  }
  tick(5)
  assert.deepEqual(a.link.packet().members,[0,1,2,4],mode)
  for(const s of [a,b,c,e]){s.arrive();tick()}
  tick(4)
  assert.deepEqual(clients.map(s=>s.sailed),[1,1,1,0,1],mode)
  assert.deepEqual(a.passengers.map(p=>p.role),[1,2,4],mode)
 }
})

test('a page that freezes for a moment keeps its seat, a lost one is let go',()=>{
 const {clients,tick}=group(5),[a,b]=clients,d=clients[3]
 a.link.ask(3,17);tick()
 for(const s of clients.slice(1))s.yes()
 tick(3)
 d.online=false
 later(12000,()=>{tick();assert.equal(a.link.packet().members.length,5)})
 later(16000,()=>{
  tick();assert.deepEqual(a.link.packet().members,[0,1,2,4])
  // Back again, but the others have stopped counting on them.
  d.online=true;tick(3)
  assert.match(d.message.textContent,/먼저 출발/)
  for(const s of clients)if(s!==d)s.arrive()
  tick(5);assert.deepEqual(clients.map(s=>s.sailed),[1,1,1,0,1]);assert.ok(b.passengers.every(p=>p.role!==3))
 })
})

test('nobody waits for a friend who is busy: the host may leave early, and the group leaves by itself in the end',()=>{
 for(const early of [true,false]){
  const {clients,tick}=group(5),[a,b,c]=clients,d=clients[3]
  d.eligible=false
  a.link.ask(3,17);tick()
  assert.ok(a.choice.hidden&&!d.dialog.open)
  b.yes();c.yes();clients[4].yes();tick()
  assert.ok(a.choice.hidden&&a.dialog.open)
  if(early)later(9000,()=>{tick();assert.ok(!a.choice.hidden);a.yes();tick()})
  else later(31000,()=>tick())
  assert.deepEqual(clients.map(s=>s.walks),[1,1,1,0,1])
  // The same at the pier, for somebody who never gets there.
  a.arrive();b.arrive();c.arrive();tick()
  assert.equal(a.sailed,0)
  if(early){a.yes();tick(3)}else later(275000,()=>tick(3))
  assert.deepEqual(clients.map(s=>s.sailed),[1,1,1,0,0])
  assert.match(clients[4].message.textContent,/먼저 출발/)
 }
})

test('somebody who stops on the way can walk on',()=>{
 const {clients,tick}=group(3),[a,b,c]=clients
 a.link.ask(3,17);tick();b.yes();c.yes();tick(3)
 b.walking=false;tick();assert.ok(b.dialog.open)
 b.yes();assert.ok(!b.dialog.open&&b.walks===2)
 for(const s of clients){s.arrive();tick()}
 tick(4);assert.ok(clients.every(s=>s.sailed===1))
})

test('the trip is off when the host calls it off or nobody else is left',()=>{
 for(const mode of ['host','alone']){
  const {clients,tick}=group(mode==='host'?4:2),[a,b]=clients
  a.link.ask(3,17);tick()
  for(const s of clients.slice(1))s.yes()
  tick(3);(mode==='host'?a:b).arrive();tick();(mode==='host'?a:b).no();tick(3)
  for(const s of clients)if(s.walking)s.arrive()
  tick(4);assert.ok(clients.every(s=>!s.sailed&&s.link.packet()?.stage!=='walk'),mode)
 }
})

test('late arrivals and visitors on another island cannot join an in-flight approval',()=>{
 const {clients,tick}=group(4),[a,b,c,d]=clients
 d.online=false;c.zone='moon'
 a.link.ask(3,17);tick()
 assert.deepEqual(a.link.packet().members,[0,1])
 d.online=true;c.zone='home'
 tick()
 assert.ok(!c.dialog.open&&!d.dialog.open)
 b.yes();tick()
 a.arrive();b.arrive();tick()
 assert.deepEqual(clients.map(c=>c.sailed),[1,1,0,0])
})

test('a stale or superseded approval cannot start a walk',()=>{
 const {clients,tick}=group(3),[host,b,c]=clients
 host.link.ask(3,17);tick()
 b.yes()
 const clock=Date.now
 try{
  Date.now=()=>clock()+31000
  c.yes();tick()
  assert.deepEqual(clients.map(c=>c.walks),[1,1,0])
  assert.equal(c.link.packet()?.stage,'decline')
 }finally{Date.now=clock}
})

test('two existing callers can still depart without an explicit group transport',()=>{
 const {clients,tick}=group(2,true),[host,b]=clients
 host.link.ask(3,17);tick()
 b.yes();tick()
 host.arrive();b.arrive();tick()
 assert.deepEqual(clients.map(c=>c.sailed),[1,1])
})


test('each passenger receives only consenting fellow riders, even from the other pair',()=>{
 for(const roles of [[0,2],[1,3],[1,2,3],[0,1,2,3]]){
  const {clients,tick}=group(4)
  const aboard=clients.filter(c=>roles.includes(c.role))
  for(const c of clients){c.avatar=['hyoseon','hyerin','hyerin','hyoseon'][c.role];c.online=roles.includes(c.role)}
  aboard.at(-1).link.ask(3,17)
  tick()
  for(const c of aboard.slice(0,-1))c.yes()
  tick(4)
  for(const c of aboard)c.arrive()
  tick(6)
  for(const c of aboard){
   assert.equal(c.sailed,1)
   assert.deepEqual(c.passengers,aboard.filter(p=>p!==c).map(({role,avatar})=>({role,avatar})))
  }
 }
})
