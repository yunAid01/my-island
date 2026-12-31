import test from 'node:test'
import assert from 'node:assert/strict'
import {connect} from '../src/render/online/live.ts'
import {sharedGarden} from '../src/render/farming/garden-sync.ts'
import {pose} from './support/four-live-fixture.mjs'
// Three people of one of the four worlds, all on its single channel.
function world(t){
 t.mock.timers.enable({apis:['Date','setInterval','setTimeout'],now:10000})
 const original=globalThis.WebSocket,sockets=[]
 globalThis.WebSocket=class{
  readyState=1
  constructor(){sockets.push(this)}
  send(raw){if(JSON.parse(raw).event==='broadcast')for(const s of sockets)if(s!==this)s.onmessage({data:raw})}
  close(){}
 }
 const people=[0,1,2].map(role=>connect(role,'world',()=>0,undefined,undefined,{token:'f1.x',realtimeToken:'',open:true},true))
 t.after(()=>{people.forEach(p=>p.stop());globalThis.WebSocket=original})
 for(const s of sockets){s.onopen();s.onmessage({data:JSON.stringify({event:'phx_reply',ref:'1',payload:{status:'ok'}})})}
 const tick=ms=>t.mock.timers.tick(ms),say=(garden,rest={})=>people.forEach((p,i)=>p.update({...pose(i),garden:i?1:garden,...rest}))
 return {people,tick,say}
}
test('everybody in a world hears that the shared beds changed, not only the housemate',t=>{
 const {people,tick,say}=world(t)
 say(1);tick(700);say(7);tick(700)
 assert.deepEqual(people.map(p=>p.bedsHint()),[1,7,7])
})
test('a housemate whose scenery is refused still hears it',t=>{
 const {people,tick,say}=world(t),bad={decor:[['no-such-ornament',1,2,0]]}
 say(1,bad);tick(700);say(9,bad);tick(700)
 assert.equal(people[0].partner()?.decor,undefined);assert.equal(people[1].bedsHint(),9)
})
test('with a friend at the beds they are read every five seconds, and at once after a hint or a refusal',async t=>{
 t.mock.timers.enable({apis:['Date'],now:1e6})
 const kept=[globalThis.document,globalThis.addEventListener,globalThis.fetch];let reads=0
 globalThis.document={hidden:false,addEventListener(){}};globalThis.addEventListener=()=>{}
 globalThis.fetch=async()=>{reads++;return Response.json({revision:3,now:Date.now(),plots:null,changed:false,receipts:[0,0,0]})}
 t.after(()=>{[globalThis.document,globalThis.addEventListener,globalThis.fetch]=kept})
 const bed={dug:false,crop:-1,watered:-1},home={plots:Array.from({length:12},()=>({...bed})),stock:[0,0,0],miles:0,harvested:0}
 const profile={state:{home,receipts:[0,0,0]},ready:()=>true,locked:()=>false,change(){},flush:async()=>{}}
 const garden=sharedGarden(profile,'t'),settle=()=>new Promise(ok=>setImmediate(()=>setImmediate(ok)))
 await settle();assert.equal(reads,1)
 t.mock.timers.tick(4000);garden.tick(3,true);await settle();assert.equal(reads,1)
 t.mock.timers.tick(1500);garden.tick(3,false);await settle();assert.equal(reads,1,'alone the slow round is enough')
 garden.tick(3,true);await settle();assert.equal(reads,2)
 t.mock.timers.tick(1300);garden.tick(4);await settle();assert.equal(reads,3,'a friend knows a newer state')
 assert.equal(await garden.apply({type:'water',i:0}),false);await settle();assert.equal(reads,4)
})
