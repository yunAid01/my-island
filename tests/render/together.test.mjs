import test from 'node:test'
import assert from 'node:assert/strict'
import {together} from '../../src/render/together.ts'

function group(count,legacy=false){
 const clients=[]
 const local=role=>{
  const title={},message={},yes={},no={},nav={style:{}}
  const dialog={open:false,showModal(){this.open=true},close(){this.open=false},
   querySelector:q=>q==='b'?title:q==='p'?message:yes,querySelectorAll:()=>[yes,no]}
  globalThis.document={createElement:()=>dialog,body:{append(){}},getElementById:()=>nav}
  const state={role,dialog,title,message,zone:'home',walking:false,eligible:true,
   online:true,sailed:0,walks:0,canceled:0,yes:()=>yes.onclick(),no:()=>no.onclick()}
  function others(){
   return clients.filter(c=>c!==state&&c.online).map(c=>({
    role:c.role,avatar:c.avatar,zone:c.zone,trip:c.override??c.link.packet()
   }))
  }
  const args=[()=>others()[0]??null,()=>state.eligible,(i,v,arrive)=>{
   assert.deepEqual([i,v],[3,17])
   state.walks++
   state.walking=true
   state.arrive=()=>{state.walking=false;arrive()}
  },()=>state.walking,()=>{state.walking=false;state.canceled++},passengers=>{
   state.passengers=passengers
   state.sailed++;state.zone='travel'
  },()=>{}]
  state.link=together(...args,...(legacy?[]:[role,others]))
  clients.push(state)
 }
 for(let i=0;i<count;i++)local(i)
 const tick=(n=2)=>{for(let i=0;i<n;i++)for(const c of clients)if(c.online)c.link.tick()}
 return {clients,tick}
}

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

test('a 2, 3 or 4 seat departure needs every explicit yes and every arrival at the pier',()=>{
 for(const n of [2,3,4]){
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

test('one refusal, closing an invitation, or disconnect aborts the entire roster',()=>{
 for(const mode of ['decline','escape','lost','walk','changed']){
  const {clients,tick}=group(4),[a,b,c,d]=clients
  a.link.ask(3,17);tick()
  b.yes();c.yes()
  if(mode==='escape')d.dialog.oncancel({preventDefault(){}})
  else if(mode==='decline')d.no()
  else{
   d.yes();tick()
   if(mode==='lost')d.online=false
   if(mode==='walk')d.walking=false
   if(mode==='changed')d.override={...d.link.packet(),members:[0,1,3],stage:'ready'}
  }
  tick(5)
  for(const s of clients)if(s.arrive)s.arrive()
  tick()
  assert.equal(a.sailed+b.sailed+c.sailed+d.sailed,0,mode)
  assert.ok(!a.walking)
  if(mode==='lost'||mode==='walk'||mode==='changed')assert.equal(a.canceled,1,mode)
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
  assert.ok(clients.every(c=>!c.walks&&!c.sailed))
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
