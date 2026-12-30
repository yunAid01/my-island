import test from 'node:test'
import assert from 'node:assert/strict'
import {randomBytes} from 'node:crypto'
import profileApi from '../../../api/profile.js'
import farmApi from '../../../api/personal-farm.js'
import {issueProfile} from '../../../server/profile-token.js'
import {issueVisitor} from '../../../server/guest-ticket.js'
import {issueWorldSession} from '../../../server/world-membership.js'
import {peerRpc} from '../../support/common-farm-peer-rpc.mjs'
import {openProfile} from '../../../src/render/online/profile.ts'
import {personalFarmClient} from '../../../src/render/farming/personal-farm-client.ts'
import {confirmedFarmStamp,farmPeerHints} from '../../../src/app/network/farm-publication.ts'
import {connect} from '../../../src/render/online/live.ts'
import {tendFree} from '../../../src/world/farming/free-farm.ts'
const pose=role=>({role,zone:'home',seed:0,x:role,y:0,z:1,yaw:0,wave:false,action:'',age:0})
const env={VERCEL_ENV:'production',ISLAND_PERSONAL_FARM_PROJECTION:'1',ISLAND_PASS:randomBytes(24).toString('hex'),ISLAND_SAVE_KEY:randomBytes(32).toString('hex'),ISLAND_GUEST_PASS:randomBytes(24).toString('hex')}
function configure(t){for(const [key,value] of Object.entries(env)){const old=process.env[key];process.env[key]=value;t.after(()=>{if(old===undefined)delete process.env[key];else process.env[key]=old})}}
async function request(target,token,body){
 const res={code:200,body:null,headers:{},setHeader(k,v){this.headers[k]=v},status(code){this.code=code;return this},end(body){this.body=body}}
 await target({method:'POST',headers:{authorization:'Bearer '+token,'content-type':'application/json'},body},res);return res
}
function sockets(t){
 const previous=globalThis.WebSocket,all=[],wire=[]
 globalThis.WebSocket=class{
  readyState=1
  constructor(){all.push(this)}
  send(raw){const m=JSON.parse(raw);if(m.event==='phx_join'){this.topic=m.topic;return}if(m.event!=='broadcast')return
   wire.push(m);for(const other of all)if(other!==this&&other.readyState===1)other.onmessage({data:raw})}
  close(){this.readyState=3;this.onclose?.()}
 }
 t.after(()=>{globalThis.WebSocket=previous})
 const join=()=>{for(const ws of all.filter(s=>!s.joined)){ws.joined=true;ws.onopen();ws.onmessage({data:JSON.stringify({event:'phx_reply',ref:'1',payload:{status:'ok'}})})}}
 const inject=(ws,m)=>ws.onmessage({data:JSON.stringify(m)})
 return {all,wire,join,inject,tick:ms=>t.mock.timers.tick(ms)}
}
test('four authenticated legacy clients observe actual committed free crops, not optimistic action; old pose and other worlds remain unchanged',async t=>{
 configure(t);t.mock.timers.enable({apis:['Date','setInterval','setTimeout'],now:1800000000000})
 const rpc=peerRpc(':memory:',env.ISLAND_SAVE_KEY);t.after(()=>rpc.close())
 const tokens=[issueProfile('0'),issueProfile('1'),issueVisitor('2'),issueVisitor('3')];assert(tokens.every(Boolean))
 let readCount=0
 t.mock.method(globalThis,'fetch',async(url,opts)=>{
  if(url==='/api/personal-farm'){
   readCount++;const result=await request(farmApi,new Headers(opts.headers).get('Authorization').slice(7),JSON.parse(opts.body))
   return new Response(result.body,{status:result.code,headers:result.headers})
  }
  return rpc.request(String(url),opts)
 })
 const transport=seat=>async body=>{const res=await request(profileApi,tokens[seat],body);assert.equal(res.code,200);return JSON.parse(res.body)}
 const profiles=await Promise.all(tokens.map((_,seat)=>openProfile(seat%2,transport(seat),{getItem:()=>null,setItem(){}},()=>{})))
 const projection=tokens.map(token=>personalFarmClient(token,'kkuik',Date.now,'/api/personal-farm'))
 assert((await Promise.all(projection.map(p=>p.refresh()))).every(Boolean));const initial=projection[0].fields(),before=Array.from({length:4},(_,i)=>rpc.profile(i))
 const s=sockets(t),hints=tokens.map(()=>farmPeerHints()),clients=profiles.map((p,seat)=>connect(seat,'four',p.revision,'owners','guests',undefined,true,undefined,confirmedFarmStamp(p,()=>100+seat*100+Math.floor(Date.now()%100))))
 const outsider=connect(0,'other-world',()=>1,undefined,undefined,undefined,true,undefined,()=>999)
 t.after(()=>{clients.forEach(c=>c.stop());outsider.stop()})
 clients.forEach((c,seat)=>c.update({...pose(seat),garden:33,plot:0}));outsider.update(pose(0));s.join();s.tick(180)
 for(const [i,c] of clients.entries()){
  assert.deepEqual(c.others().map(p=>p.role),[0,1,2,3].filter(n=>n!==i));assert.deepEqual(c.farmHints().map(p=>p.role).sort(),[0,1,2,3].filter(n=>n!==i))
  assert(hints[i](c.farmHints()));assert(!hints[i](c.farmHints()))
 }
 assert.deepEqual(outsider.farmHints(),[])
 const start=s.wire.length,actor=profiles[2],own=actor.state.home.freePlots[0]
 assert(tendFree(actor.state.home,own.region,own.seed,own,'water',0,Date.now()));actor.change()
 clients[2].update({...pose(2),action:'water',plot:0,garden:45});s.tick(240)
 for(const i of [0,1,3]){assert(!hints[i](clients[i].farmHints()));assert.equal(clients[i].get(2).action,'water')}
 assert.equal(s.wire.slice(start).filter(m=>m.payload.event==='farm-visible').length,0)
 assert.equal(rpc.profile(2).state.home.freePlots[0].watered,initial[2].plots[0].watered)
 // An animation-ended read before save acknowledgement is correctly stale.
 await Promise.all(projection.map(p=>p.refresh()));assert.deepEqual(projection[0].fields(),initial)
 await actor.flush();assert.equal(actor.pending(),false);assert.equal(rpc.profile(2).revision,before[2].revision+1)
 clients[2].update(pose(2));s.tick(60)
 const event=s.wire.slice(start).find(m=>m.payload.event==='farm-visible');assert(event)
 assert.equal(event.topic,'realtime:walk-four');assert.deepEqual(Object.keys(event.payload.payload).sort(),['role','serial','session','stamp'])
 const oldReads=readCount
 for(const i of [0,1,3]){assert(hints[i](clients[i].farmHints()));projection[i].invalidate();projection[i].tick(false)}
 assert.equal(readCount,oldReads,'read throttle still applies')
 s.tick(1800);for(const i of [0,1,3])projection[i].tick(false)
 await Promise.all(projection.map(p=>p.refresh()))
 for(const i of [0,1,2,3])assert.equal(projection[i].fields()[2].plots[0].watered,rpc.profile(2).state.home.freePlots[0].watered)
 for(const i of [0,1,3])assert.deepEqual(rpc.profile(i),before[i]);assert.deepEqual(outsider.farmHints(),[])
 assert.equal(s.wire.filter(m=>m.payload.event==='pose'&&m.topic==='realtime:walk-four').some(m=>'stamp' in m.payload.payload||'garden' in m.payload.payload||'plot' in m.payload.payload),false)
 // Delayed prior hint and same-session sequence replay must be ignored.
 const ownerLobby=s.all.find(ws=>ws.topic==='realtime:walk-four'),old=structuredClone(event);old.payload.payload.stamp=9999
 s.inject(ownerLobby,old);assert(!hints[0](clients[0].farmHints()))
 // No publication for unrelated confirmed inventory/position saves.
 const count=s.wire.filter(m=>m.payload.event==='farm-visible'&&m.payload.payload.role===2).length
 actor.state.home.miles++;actor.change();await actor.flush();s.tick(120)
 assert.equal(s.wire.filter(m=>m.payload.event==='farm-visible'&&m.payload.payload.role===2).length,count)
 // Reopen role 2 on a new session. A late old-session packet must not change the new view.
 clients[2].stop();const reopened=await openProfile(0,transport(2),{getItem:()=>null,setItem(){}},()=>{});assert.equal(reopened.state.home.freePlots[0].watered,rpc.profile(2).state.home.freePlots[0].watered)
 clients[2]=connect(2,'four',reopened.revision,'owners','guests',undefined,true,undefined,confirmedFarmStamp(reopened,()=>7777));clients[2].update(pose(2));s.join();s.tick(240)
 assert.equal(clients[0].farmHints().find(p=>p.role===2).stamp,7777);assert(hints[0](clients[0].farmHints()))
 s.inject(ownerLobby,old);assert.equal(clients[0].farmHints().find(p=>p.role===2).stamp,7777)
 // Production legacy read endpoint cannot use a new-world session token.
 const wrong=issueWorldSession(env.ISLAND_SAVE_KEY,'preview','hyoseon-hyerin',0,Date.now())
 assert.equal((await request(farmApi,wrong,{op:'personal'})).code,401)
})
