import test from 'node:test'
import assert from 'node:assert/strict'
import {group} from '../support/together-fixture.mjs'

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
