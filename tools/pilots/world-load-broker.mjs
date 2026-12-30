import assert from 'node:assert/strict'
import {connect} from '../../src/render/online/live.ts'
import {groupIds,pose,stepMs,phaseMs,phases,measure,checkRates} from './world-load-metrics.mjs'

// No real socket or fetch is constructed. This mock counts actual JSON sent
// by connect(), and fans it out only to sockets joined to the same test topic.
export async function measureLive(t,occupancy,legacy=false){
 t.mock.timers.enable({apis:['Date','setInterval','setTimeout'],now:10_000})
 const original=globalThis.WebSocket,sockets=[],clients=[],events=[],tokens=new Map(),heard=[]
 class Socket{
  readyState=0
  constructor(){sockets.push(this)}
  send(raw){
   const msg=JSON.parse(raw),at=Date.now()
   if(msg.event==='phx_join'){
    this.topic=msg.topic
    if(!legacy){assert.equal(msg.payload.config.private,true);assert.ok(tokens.get(msg.payload.access_token)===msg.topic.slice('realtime:'.length))}
    events.push({at,kind:'control'});this.reply(msg.ref);return
   }
   if(msg.event==='heartbeat'||msg.event==='access_token'){
    events.push({at,kind:'control'});this.reply(msg.ref);return
   }
   assert.equal(msg.event,'broadcast');assert.equal(msg.topic,this.topic)
   const recipients=sockets.filter(s=>s!==this&&s.readyState===1&&s.topic===this.topic)
   events.push({at,kind:msg.payload.event,bytes:Buffer.byteLength(raw),recipients:recipients.length})
   if(msg.payload.event==='pose')this.lastPose=raw
   for(const other of recipients)other.onmessage({data:raw})
  }
  reply(ref){this.onmessage({data:JSON.stringify({topic:this.topic,event:'phx_reply',ref,payload:{status:'ok'}})})}
  close(){if(this.readyState!==3){this.readyState=3;this.onclose?.()}}
 }
 globalThis.WebSocket=Socket
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
  assert.equal(url,'/api/world','test must never fetch a live endpoint')
  const token=opt.headers.Authorization.slice(7),topic=tokens.get(token)
  assert.ok(topic)
  const {op}=JSON.parse(opt.body)
  assert.ok(op==='renew'||op==='release')
  if(op==='renew')events.push({at:Date.now(),kind:'renew'})
  return {ok:true,json:async()=>({topic,token})}
 })
 t.after(()=>{clients.forEach(c=>c.client.stop());globalThis.WebSocket=original})
 for(const [group,size] of occupancy.entries())for(let role=0;role<size;role++){
  const topic='synthetic-'+groupIds[group],token='synthetic-'+group+'-'+role
  tokens.set(token,topic)
  const client=connect(role,topic,()=>0,legacy?'synthetic-owner-pair':undefined,legacy?'synthetic-guest-pair':undefined,legacy?undefined:{token,realtimeToken:token},true)
  clients.push({client,role,group})
  client.listen(m=>heard.push({group,role,from:m.role,id:m.id}),()=>{})
  client.update(pose(role,group,'idle',0))
 }
 function openPending(){
  for(const s of sockets)if(s.readyState===0){s.readyState=1;s.onopen()}
 }
 async function tick(ms=stepMs){
  t.mock.timers.tick(ms);openPending()
  // Let the synthetic lease renewal return before the next timer tick.
  await Promise.resolve();await Promise.resolve()
 }
 function visible(){
  for(const {client,role,group} of clients){
   const peers=client.others()
   assert.deepEqual(peers.map(p=>p.role).sort((a,b)=>a-b),Array.from({length:occupancy[group]},(_,i)=>i).filter(i=>i!==role))
   assert.ok(peers.every(p=>p.x>=group*30&&p.x<group*30+20),'leaked another world')
  }
 }
 openPending();await tick(120);visible()
 const rates={}
 for(const phase of phases){
  // Separate transitions/warmup from measurement, including one keepalive.
  for(let i=0;i<100;i++){
   for(const {client,role,group} of clients)client.update(pose(role,group,phase,i*stepMs))
   await tick()
   if(phase==='actions'&&i===2)for(const c of clients)for(const other of clients.filter(q=>q.group===c.group&&q.role!==c.role))assert.equal(other.client.get(c.role)?.action,pose(c.role,c.group,phase,0).action)
  }
  const since=Date.now()
  for(let i=0;i<phaseMs/stepMs;i++){
   for(const {client,role,group} of clients)client.update(pose(role,group,phase,i*stepMs))
   await tick()
  }
  visible();rates[phase]=measure(events,since)
 }
 checkRates(rates,occupancy,legacy)
 const owner=clients[0];owner.client.update({...pose(0,0,'actions',0),plot:0,garden:17})
 await tick(120)
 for(const c of clients.filter(c=>c.group===0&&c.role!==0)){
  assert.equal(c.client.get(0)?.action,'dig')
  assert.equal(c.client.get(0)?.garden,legacy&&c.role===1?17:undefined)
  assert.equal(c.client.get(0)?.plot,legacy&&c.role===1?0:undefined)
 }
 // Every group has a chat sender; actual recipients acknowledge exactly once.
 for(const c of clients.filter(c=>c.role===0))assert.ok(c.client.chat({role:0,id:'test-'+c.group,text:'synthetic hello'}))
 for(const {group,role,from,id} of heard){assert.equal(from,0);assert.equal(id,'test-'+group);assert.notEqual(role,0)}
 assert.equal(heard.length,clients.length-occupancy.length)
 // Restart a single private/public socket. The old raw snapshot may arrive
 // after the replacement session, but must not replace its newer state.
 const first=sockets.find(s=>s.lastPose&&JSON.parse(s.lastPose).payload.payload.role===0),old=first.lastPose
 first.close();await tick(1080)
 for(const c of clients)c.client.update(pose(c.role,c.group,'moving',7000))
 await tick(540);await tick(540);visible()
 const receiver=sockets.find(s=>s!==first&&s.readyState===1&&s.topic===first.topic)
 const p=clients.find(c=>c.group===0&&c.role===1),before=p.client.get(0)
 receiver.onmessage({data:old});assert.deepEqual(p.client.get(0),before)
 if(!legacy){
  const other=sockets.find(s=>s.readyState===1&&s.topic!==first.topic),q=clients.find(c=>c.group===1&&c.role===1),previous=q.client.get(0)
  other.onmessage({data:old});assert.deepEqual(q.client.get(0),previous)
 }
 return {sessions:clients.length,sockets:sockets.filter(s=>s.readyState===1).length,rates}
}
