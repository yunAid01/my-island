import test from 'node:test'
import assert from 'node:assert/strict'
import {connect} from '../src/render/online/live.ts'
const p=(role,x)=>({role,zone:'home',seed:0,x,y:0,z:1,yaw:0,wave:false,action:'',age:0})
for(const [kind,n,far] of [['pair',2,false],['all-close',4,false],['two-separated-pairs',4,true]])test(kind,t=>{
 t.mock.timers.enable({apis:['Date','setInterval','setTimeout'],now:10000})
 const sockets=[],clients=[],events=[],orig=globalThis.WebSocket
 globalThis.WebSocket=class{readyState=1;constructor(){sockets.push(this)}send(raw){
  const m=JSON.parse(raw);if(m.event==='phx_join'){this.topic=m.topic;return}
  if(m.event==='heartbeat'){this.onmessage({data:JSON.stringify({event:'phx_reply',ref:m.ref,payload:{status:'ok'}})});return}
  if(m.event!=='broadcast')return
  const others=sockets.filter(s=>s!==this&&s.readyState===1&&s.topic===this.topic)
  events.push({at:Date.now(),event:m.payload.event,topic:m.topic,cost:1+others.length})
  for(const s of others)s.onmessage({data:raw})
 }close(){this.readyState=3;this.onclose?.()}}
 t.after(()=>{clients.forEach(c=>c.stop());globalThis.WebSocket=orig})
 for(let role=0;role<n;role++)clients.push(connect(role,'all',()=>0,'pair01','pair23',undefined,true))
 for(const s of sockets){s.onopen();s.onmessage({data:JSON.stringify({event:'phx_reply',ref:'1',payload:{status:'ok'}})})}
 const base=role=>far?(role<2?-100:100)+role*2:role*2
 const tick=(i,actions=false)=>{for(let role=0;role<n;role++){
  const elapsed=i*.06,action=actions&&i%40<10?'dig':''
  clients[role].update({...p(role,base(role)+(i%120)*.08),age:action?(i%40)*.06:elapsed%2,action,tool:action?'shovel':undefined})
 }t.mock.timers.tick(60)}
 for(let i=0;i<100;i++)tick(i)
 const run=(actions)=>{const start=events.length;for(let i=0;i<1000;i++){tick(i,actions);if(i%50===0)for(const c of clients)assert.equal(c.others().length,n-1)}
  const e=events.slice(start).filter(e=>e.event==='pose'),cost=e.reduce((a,x)=>a+x.cost,0)
  return {poseEventsPerSec:+(cost/60).toFixed(2),lobbyPerSec:+(e.filter(x=>x.topic==='realtime:walk-all').reduce((a,x)=>a+x.cost,0)/60).toFixed(2)}
 }
 const moving=run(false),actions=run(true)
 const owner=clients[0],watcher=clients[1]
 owner.update({...p(0,base(0)),tool:'shovel',action:'dig',age:0})
 assert.equal(watcher.get(0).action,'dig')
 if(n===4)assert.equal(clients[3].get(0).action,'dig')
 const ceiling={pair:[8.5,13.5],'all-close':[31,41],'two-separated-pairs':[21,34]}[kind]
 assert.ok(moving.poseEventsPerSec<=ceiling[0]);assert.ok(actions.poseEventsPerSec<=ceiling[1]);
 if(kind==='all-close')assert.ok(moving.poseEventsPerSec>=30,'close movement cadence is preserved')
})
