import test from 'node:test'
import assert from 'node:assert/strict'
import {readPose,publicPose} from '../src/world/pair.ts'
import {clothes} from '../src/world/player-clothes.ts'
import {readChat} from '../src/world/chat.ts'
import {connect} from '../src/render/live.ts'

const pose=role=>({role,zone:'home',seed:0,x:role,y:0,z:1,yaw:0,wave:false,action:'',age:0})
const chat=role=>({role,id:'wave',text:'다 같이 산책하자'})
test('all four seats receive each other without accepting owner data from guests',()=>{
 for(const self of [0,1,2,3]){
  for(const role of [0,1,2,3,-1,4,null,'1',.5]){
   const valid=[0,1,2,3].includes(role)&&role!==self
   assert.equal(!!readPose(pose(role),self),valid)
   assert.equal(!!readChat(chat(role),self),valid)
  }
 }
 for(const role of [2,3]){
  for(const field of ['yard','garden','boksul','visiting','looks','petOutfits','plot','profile']){
   assert.equal(readPose({...pose(role),[field]:0},0),null)
  }
 }
})
test('a group invitation requires the host and sender in an ordered roster',()=>{
 const trip={id:'four',index:2,variant:0,stage:'offer',host:2,members:[0,2,3]}
 const packet={...pose(2),trip}
 assert.ok(readPose(packet,0))
 assert.ok(readPose({...packet,role:3,trip:{...trip,stage:'accept'}},0))
 for(const change of [{host:undefined},{members:undefined},{members:[2]},{members:[0,1]},{members:[2,2]},{members:[0,2,4]},{members:[2,1]},{host:0}]){
  assert.equal(readPose({...packet,trip:{...trip,...change}},0),null)
 }
 assert.equal(readPose({...packet,role:1,trip:{...trip,stage:'accept'}},0),null)
})

test('the public pose exposes only the worn outfit and accepts older packets',()=>{
 for(const role of [0,1,2,3]){
  for(const wearing of clothes.keys()){
   const p={...pose(role),wearing}
   const shared=publicPose({...p,wardrobe:{owned:[0,wearing],wearing}})
   assert.ok(!('wardrobe' in shared))
   assert.equal(readPose(shared,role^1).wearing??0,wearing)
   assert.equal(readPose(p,role^1).wearing,wearing)
  }
  assert.ok(!('wearing' in publicPose({...pose(role),wearing:0})))
  for(const wearing of [null,false,'1',-1,.2,clothes.length,{},[1]]){
   assert.equal(readPose({...pose(role),wearing},role^1),null)
  }
 }
})

function room(t,privateChannel,neighbors,budget=false){
 t.mock.timers.enable({apis:['Date','setInterval','setTimeout'],now:10000})
 const original=globalThis.WebSocket,sockets=[],wire=[],seen=[],receipts=[]
 let drop=()=>false
 globalThis.WebSocket=class{
  readyState=1
  constructor(){sockets.push(this)}
  send(raw){
   const packet=JSON.parse(raw)
   if(packet.event!=='broadcast')return
   wire.push({...packet.payload,topic:packet.topic})
   sockets.forEach((s,i)=>{
    if(s!==this&&s.readyState===1&&!drop(packet.payload,i))s.onmessage({data:raw})
   })
  }
  close(){this.readyState=3;this.onclose()}
 }
 const clients=[0,1,2,3].map(role=>{
  const c=connect(role,'four',()=>role===1?33:0,privateChannel,neighbors,undefined,budget)
  c.listen(m=>seen.push([role,m.role,m.id]),id=>receipts.push([role,id]))
  c.update({...pose(role),garden:31,plot:1,privateStuff:'secret'})
  return c
 })
 t.after(()=>{clients.forEach(c=>c.stop());globalThis.WebSocket=original})
 for(const ws of sockets){
  ws.onopen()
  ws.onmessage({data:JSON.stringify({event:'phx_reply',ref:'1',payload:{status:'ok'}})})
 }
 const tick=ms=>t.mock.timers.tick(ms)
 const inject=(i,payload)=>sockets[i].onmessage({data:JSON.stringify({topic:'realtime:walk-four',event:'broadcast',payload})})
 tick(150)
 return {clients,wire,seen,receipts,inject,tick,sockets,drop:fn=>{drop=fn}}
}
test('a farm start is sent on the private channel before a slow frame can overwrite it',t=>{
 const {clients,wire,tick}=room(t,'field')
 const plant={...pose(0),action:'plant',plot:0,garden:32,x:-17.5,z:12.94}
 const start=wire.length
 clients[0].update(plant)
 clients[0].update({...plant,age:.05})
 assert.equal(clients[1].partner().action,'plant')
 assert.equal(clients[1].partner().plot,0)
 assert.equal(clients[1].partner().x,plant.x)
 assert.deepEqual(wire.slice(start).map(m=>m.topic),['realtime:walk-field'])
 clients[0].update(pose(0))
 tick(200)
 assert.equal(clients[1].partner().action,'')
})

test('a short hammer swing immediately reaches the chosen guest and all other witnesses',t=>{
 const {clients,tick}=room(t,'field')
 clients[0].update({...pose(0),action:'hammer',hammerTarget:3})
 for(const role of [1,2,3])assert.equal(clients[role].get(0).hammerTarget,3)
 clients[3].update({...pose(3),hammerOff:true})
 tick(180)
 assert.equal(clients[0].get(3).hammerOff,true)
 clients[2].update({...pose(2),action:'hammer',hammerTarget:1})
 for(const role of [0,1,3])assert.equal(clients[role].get(2).hammerTarget,1)
})

test('presence, revision, ordering and expiry belong to one sender at a time',t=>{
 const {clients,wire,tick,drop,inject}=room(t)
 for(const [i,c] of clients.entries()){
  assert.equal(c.partner().role,i^1)
  assert.deepEqual(c.others().map(p=>p.role),[0,1,2,3].filter(r=>r!==i))
  assert.equal(c.get(i),null)
 }
 for(const r of [2,3]){
  const p=clients[0].get(r)
  assert.equal(p.garden,undefined)
  assert.equal(p.plot,undefined)
  assert.equal(p.privateStuff,undefined)
 }
 const first=wire.find(p=>p.event==='pose'&&p.payload.role===2)
 clients[2].update({...pose(2),x:14})
 tick(240)
 inject(0,first)
 assert.equal(clients[0].get(2).x,14)
 inject(0,{...first,payload:{...first.payload,role:1,revision:99,x:-7}})
 assert.equal(clients[0].partner().x,1)
 clients[2].update({...pose(0),x:77})
 tick(300)
 assert.equal(clients[1].partner().x,0)
 drop(({payload})=>payload.role===1)
 for(let i=0;i<10;i++)tick(1000)
 assert.equal(clients[0].partner(),null)
 assert.deepEqual(clients[0].others().map(p=>p.role),[2,3])
 assert.ok(clients[0].chat(chat(0)))
})
test('each recipient acknowledges once and retries only reach missing recipients',t=>{
 const {clients,seen,receipts,tick,drop}=room(t)
 let lost=false,missed=false
 drop(({event,payload},receiver)=>{
  if(event==='chat'&&receiver===2&&!lost)return lost=true
  if(event==='chat-received'&&payload.role===3&&receiver===0&&!missed)return missed=true
  return false
 })
 assert.equal(clients[0].chat(chat(1)),false)
 assert.ok(clients[0].chat(chat(0)))
 assert.deepEqual(receipts,[])
 for(let i=0;i<10;i++)tick(500)
 assert.deepEqual(receipts,[[0,'wave']])
 assert.deepEqual(seen.sort(),[[1,0,'wave'],[2,0,'wave'],[3,0,'wave']])
 assert.ok(clients[2].chat(chat(2)))
 assert.equal(seen.length,6)
 assert.deepEqual(receipts,[[0,'wave'],[2,'wave']])
})
test('owners and guests share a new outfit and clear it on the next ordinary pose',t=>{
 const {clients,wire,tick}=room(t,'couple')
 clients[0].update({...pose(0),wearing:4,x:25})
 clients[2].update({...pose(2),wearing:2,x:88})
 tick(240)
 const packets=wire.filter(m=>m.event==='pose'&&m.payload.role===2&&m.payload.x===88)
 assert.ok(packets.length&&packets.every(m=>m.payload.wearing===2))
 for(const i of [1,2,3])assert.equal(clients[i].get(0).wearing,4)
 for(const i of [0,1,3])assert.equal(clients[i].get(2).wearing,2)
 clients[2].update({...pose(2),x:89})
 tick(240)
 for(const i of [0,1,3])assert.equal(clients[i].get(2).wearing,undefined)
})
test('only owners join the private channel and public packets cannot replace a private partner',t=>{
 const {clients,wire,inject,sockets}=room(t,'couple')
 assert.equal(sockets.length,6)
 assert.equal(clients[0].partner().garden,31)
 assert.equal(clients[1].get(0).plot,1)
 for(const guest of clients.slice(2))for(const p of guest.others()){
  assert.equal(p.garden,undefined)
  assert.equal(p.plot,undefined)
 }
 const full=wire.filter(p=>p.payload.garden!==undefined)
 const publicData=wire.filter(p=>p.topic==='realtime:walk-four')
 assert.equal(publicData.some(p=>['garden','plot','privateStuff'].some(key=>key in p.payload)),false)
 assert.deepEqual([...new Set(full.map(p=>p.payload.role))].sort(),[0,1])
 assert.ok(full.every(p=>p.topic==='realtime:walk-couple'))
 inject(1,{event:'pose',payload:{...pose(1),session:'other',revision:900,x:90}})
 assert.equal(clients[0].partner().x,1)
 assert.equal(clients[0].others().length,3)
 sockets[0].close()
 assert.equal(clients[0].partner(),null)
 assert.deepEqual(clients[0].others().map(p=>p.role),[2,3])
})

test('each pair shares its own farm and pet updates over a separate channel',t=>{
 const {clients,wire}=room(t,'private','neighbors')
 for(const i of [0,1,2,3]){
  assert.equal(clients[i].partner().garden,31)
  for(const j of [0,1,2,3])if((i>>1)!==(j>>1))assert.equal(clients[i].get(j).garden,undefined)
 }
 const neighbors=wire.filter(m=>m.topic==='realtime:walk-neighbors')
 assert.deepEqual([...new Set(neighbors.map(p=>p.payload.role))].sort(),[2,3])
 assert.equal(wire.some(p=>p.topic==='realtime:walk-four'&&p.payload.garden),false)
})

test('budgeted production path preserves immediate brief farm and hammer action starts',t=>{
 const {clients,wire,tick}=room(t,'field',undefined,true)
 const plant={...pose(0),action:'plant',plot:0,garden:32,x:-17.5,z:12.94}
 tick(1)
 const start=wire.length
 clients[0].update(plant)
 assert.equal(clients[1].partner().action,'plant')
 assert.equal(clients[1].partner().plot,0)
 assert.deepEqual(wire.slice(start).map(m=>m.topic),['realtime:walk-field'])
 clients[0].update(pose(0))
 tick(150)
 assert.equal(clients[1].partner().action,'')
 clients[0].update({...pose(0),action:'hammer',hammerTarget:3})
 for(const role of [1,2,3])assert.equal(clients[role].get(0).hammerTarget,3)
})
test('all role observers see public tools, work motion, harvest crop and fishing state without another player receipt or inventory',t=>{
 const {clients,tick}=room(t,'couple','visitors')
 for(const role of [0,1,2,3]){
  clients[role].update({...pose(role),action:'harvest',crop:0,tool:'shovel',age:.5,plot:1,garden:2})
  tick(200)
  for(const observer of [0,1,2,3].filter(i=>i!==role)){
   const p=clients[observer].get(role)
   assert.equal(p.action,'harvest');assert.equal(p.crop,0);assert.equal(p.tool,'shovel');assert.equal(p.age,.5)
  }
  clients[role].update({...pose(role),action:'fish',tool:'rod',fishing:{phase:'bite',seconds:1,distance:2,level:0,net:false},age:0})
  tick(200)
  for(const observer of [0,1,2,3].filter(i=>i!==role)){
   const p=clients[observer].get(role)
   assert.equal(p.action,'fish');assert.equal(p.fishing.phase,'bite');assert.equal(p.tool,'rod')
  }
 }
})
