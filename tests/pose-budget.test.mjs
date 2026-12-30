import test from 'node:test'
import assert from 'node:assert/strict'
import {poseFingerprint,poseActionKey,poseInterval} from '../src/world/pose-budget.ts'
import {connect} from '../src/render/online/live.ts'
const p=role=>({role,zone:'home',seed:0,x:role,y:0,z:1,yaw:0,wave:false,action:'',age:0})
test('idle animation age and invisible jitter do not produce constant live broadcasts; meaningful movement and actions do',()=>{
 const pose=p(0)
 assert.equal(poseFingerprint(pose,0),poseFingerprint({...pose,age:42,x:.001},0))
 assert.notEqual(poseFingerprint(pose,0),poseFingerprint({...pose,x:.1},0))
 assert.notEqual(poseFingerprint(pose,0),poseFingerprint(pose,1))
 assert.notEqual(poseActionKey(pose),poseActionKey({...pose,action:'hammer',hammerTarget:1}))
 assert.equal(poseInterval(true,true,false,true),4500)
 assert.equal(poseInterval(false,true,true,false),1000)
 assert.equal(poseInterval(false,true,false,false),500)
 assert.equal(poseInterval(false,true,false,true),500)
})
test('budgeted nine synthetic sockets keep active pose traffic under 100 events/s and greatly reduce idle traffic',t=>{
 t.mock.timers.enable({apis:['Date','setInterval','setTimeout'],now:10000})
 const sockets=[],clients=[],original=globalThis.WebSocket,events=[]
 t.mock.method(globalThis,'fetch',async()=>({ok:true,json:async()=>({topic:'invalid',token:'dummy'})}))
 globalThis.WebSocket=class {
  readyState=1
  constructor(){sockets.push(this)}
  send(raw){
   const packet=JSON.parse(raw)
   if(packet.event==='phx_join'){this.topic=packet.topic;return}
   if(packet.event!=='broadcast')return
   const recipients=sockets.filter(s=>s!==this&&s.readyState===1&&s.topic===packet.topic)
   if(packet.payload.event==='pose')events.push({at:Date.now(),total:1+recipients.length})
   for(const s of recipients)s.onmessage({data:raw})
  }
  close(){this.readyState=3;this.onclose?.()}
 }
 t.after(()=>{clients.forEach(c=>c.client.stop());globalThis.WebSocket=original})
 for(const [name,size] of [['legacy',2],['new-A',4],['new-B',3]]){
  for(let role=0;role<size;role++){
   const legacy=name==='legacy'
   const client=connect(role,name,()=>0,legacy?'legacy-pair':undefined,undefined,legacy?undefined:{token:'mock',realtimeToken:'mock'},true)
   clients.push({client,role});client.update(p(role))
  }
 }
 for(const ws of sockets){ws.onopen();ws.onmessage({data:JSON.stringify({event:'phx_reply',ref:'1',payload:{status:'ok'}})})}
 const tick=ms=>t.mock.timers.tick(ms)
 tick(100)
 assert.equal(sockets.length,11)
 for(const {client,role} of clients)assert.ok(client.others().length=== (clients.indexOf(clients.find(v=>v.client===client))<2?1:clients.indexOf(clients.find(v=>v.client===client))<6?3:2))
 const initial=events.length
 for(let i=0;i<100;i++){
  for(const {client,role} of clients)client.update({...p(role),x:role+i*.1,age:i*.05})
  tick(60)
 }
 const moving=events.slice(initial),movingTotal=moving.reduce((n,e)=>n+e.total,0)
 assert.ok(movingTotal/6<100, 'average moving pose events/sec: '+movingTotal/6)
 const start=events.length
 for(let i=0;i<100;i++){
  for(const {client,role} of clients)client.update({...p(role),x:role+9.9,age:6+i*.1})
  tick(60)
 }
 const idleTotal=events.slice(start).reduce((n,e)=>n+e.total,0)
 assert.ok(idleTotal<movingTotal*.3,'idle events: '+idleTotal+' vs moving: '+movingTotal)
 console.log('Local simulated fan-out moving '+(movingTotal/6).toFixed(1)+'/s, idle '+(idleTotal/6).toFixed(1)+'/s')
})