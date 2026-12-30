import test from 'node:test'
import assert from 'node:assert/strict'
import {connect} from '../src/render/online/live.ts'

const message={role:1,text:'같이 낚시 갈래? 🐟',id:'park-1'}
function pair(t){
 t.mock.timers.enable({apis:['Date','setInterval','setTimeout'],now:10000})
 const sockets=[],wire=[],received=[],receipts=[],original=globalThis.WebSocket
 let drop=()=>false
 globalThis.WebSocket=class {
  readyState=1
  constructor(){sockets.push(this)}
  send(raw){
   const {event,payload}=JSON.parse(raw)
   if(event!=='broadcast')return
   wire.push(payload)
   if(!drop(payload.event))for(const other of sockets)if(other!==this&&other.readyState===1)other.onmessage({data:raw})
  }
  close(){this.readyState=3;this.onclose()}
 }
 t.after(()=>{globalThis.WebSocket=original})
 const clients=[0,1].map(role=>{
  const c=connect(role,'test')
  t.after(()=>c.stop())
  c.listen(m=>received.push(m),id=>receipts.push(id))
  c.update({role,zone:'home',seed:0,x:1,y:0,z:1,yaw:0,wave:false,action:'',age:0})
  return c
 })
 const [yun,park]=clients
 for(const ws of sockets){
  ws.onopen()
  ws.onmessage({data:JSON.stringify({event:'phx_reply',ref:'1',payload:{status:'ok'}})})
 }
 assert.equal(park.chat(message),false)
 const tick=ms=>t.mock.timers.tick(ms)
 tick(150)
 assert.ok(park.partner()&&yun.partner())
 return {yun,park,wire,received,receipts,sockets,tick,drop:fn=>{drop=fn}}
}
test('recover a dropped chat and a dropped receipt without showing duplicate text',t=>{
 const p=pair(t)
 let lostChat=false,lostAck=false
 p.drop(kind=>{
  if(kind==='chat'&&!lostChat)return lostChat=true
  if(kind==='chat-received'&&!lostAck)return lostAck=true
  return false
 })
 assert.equal(p.park.chat(message),true)
 for(let i=0;i<12;i++)p.tick(500)
 assert.deepEqual(p.received,[message])
 assert.deepEqual(p.receipts,[message.id])
 assert.equal(p.wire.filter(m=>m.event==='chat').length,3)
})
test('initial delivery reaches the other character even with a second tab open',t=>{
 const p=pair(t)
 p.park.chat(message)
 assert.equal(p.wire.find(m=>m.event==='chat').payload.to,undefined)
})
test('only acknowledge messages accepted by the chat UI, including on retry',t=>{
 const p=pair(t)
 p.yun.listen(()=>{throw Error('chat unavailable')},()=>{})
 p.park.chat(message)
 assert.deepEqual(p.receipts,[])
 p.yun.listen(m=>p.received.push(m),()=>{})
 for(let i=0;i<4;i++)p.tick(500)
 assert.deepEqual(p.received,[message])
 assert.deepEqual(p.receipts,[message.id])
})
test('stop retrying after a bounded wait and accept a late receipt',t=>{
 const p=pair(t)
 p.drop(kind=>kind==='chat-received')
 p.park.chat(message)
 for(let i=0;i<20;i++)p.tick(500)
 const sent=p.wire.filter(m=>m.event==='chat').length
 assert.ok(sent>1&&sent<=4)
 assert.deepEqual(p.received,[message])
 p.tick(4000)
 assert.equal(p.wire.filter(m=>m.event==='chat').length,sent)
 const payload=p.wire.find(m=>m.event==='chat-received')
 p.sockets[1].onmessage({data:JSON.stringify({topic:'realtime:walk-test',event:'broadcast',payload})})
 assert.deepEqual(p.receipts,[message.id])
})
test('never replay a missed chat to a replacement peer or send without a fresh pose',t=>{
 const p=pair(t)
 p.drop(kind=>kind==='chat'||kind==='pose')
 p.park.chat(message)
 const pose=p.wire.find(m=>m.event==='pose'&&m.payload.role===0)
 const payload={...pose,payload:{...pose.payload,session:'new-session'}}
 p.sockets[1].onmessage({data:JSON.stringify({topic:'realtime:walk-test',event:'broadcast',payload})})
 for(let i=0;i<18;i++)p.tick(500)
 assert.equal(p.wire.filter(m=>m.event==='chat').length,1)
 assert.equal(p.park.chat(message),false)
})
test('ignore messages for another tab and stay compatible with unaddressed legacy messages',t=>{
 const p=pair(t)
 function incoming(body){
  const payload={type:'broadcast',event:'chat',payload:body}
  p.sockets[0].onmessage({data:JSON.stringify({topic:'realtime:walk-test',event:'broadcast',payload})})
 }
 incoming({...message,to:'replaced-tab'})
 assert.deepEqual(p.received,[])
 assert.deepEqual(p.receipts,[])
 incoming(message)
 assert.deepEqual(p.received,[message])
 assert.deepEqual(p.receipts,[message.id])
})
test('drop outstanding retries on disconnect and keep the local draft unsent',t=>{
 const p=pair(t)
 p.drop(kind=>kind==='chat')
 p.park.chat(message)
 p.sockets[1].close()
 assert.equal(p.park.chat({...message,id:'new-draft'}),false)
 p.tick(1000)
 const next=p.sockets.at(-1)
 next.onopen()
 next.onmessage({data:JSON.stringify({event:'phx_reply',ref:'1',payload:{status:'ok'}})})
 for(let i=0;i<10;i++)p.tick(500)
 assert.ok(p.park.partner())
 assert.equal(p.wire.filter(m=>m.event==='chat').length,1)
})

test('a stale same-character tab cannot pull the partner back to an older position',t=>{
 const p=pair(t)
 const pose=p.wire.find(m=>m.event==='pose'&&m.payload.role===0)
 function arrive(session,revision,x){
  const payload={...pose,payload:{...pose.payload,session,revision,x}}
  p.sockets[1].onmessage({data:JSON.stringify({topic:'realtime:walk-test',event:'broadcast',payload})})
 }
 arrive('phone',8,-17.5)
 arrive('laptop',6,7)
 assert.equal(p.park.partner().x,-17.5)
 arrive('laptop',9,7)
 assert.equal(p.park.partner().x,7)
})
