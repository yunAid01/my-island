import {memberTopicReceiver} from './realtime-manifest.mjs'
import {readPublicBody} from '../public-pose.mjs'
import {poseActionKey} from '../../../../src/world/pose-budget.ts'
const stage='https://mlmbhuvndgqysjeqlehm.supabase.co'
const ttl=20_000
// Unwired preview-only private Phoenix transport. Only the trusted HTTP grant
// response may be installed, never a peer packet. Use a dedicated socket,
// one subscription per current sender topic, no public fallback or Presence.
export function accountRealtimeTransport({worldId,role,generation,origin,publishableKey,onPose,clock=Date.now,openSocket=url=>new WebSocket(url)}){
 if(origin!==stage||!/^sb_publishable_[\w-]{20,200}$/.test(publishableKey??'')||!Number.isSafeInteger(generation)||generation<1||typeof onPose!=='function')throw Error('Invalid staging transport')
 const url='wss://'+new URL(stage).host+'/realtime/v1/websocket?apikey='+encodeURIComponent(publishableKey)+'&vsn=1.0.0'
 const receiver=memberTopicReceiver(worldId,role,{clock})
 let socket=null,channels=new Map(),until=0,writeTopic='',closed=false,ref=0,serial=0,pong=0,beat=0,lastSent=-Infinity,lastAction=''
 const send=(ws,topic,event,payload,join_ref,id=String(++ref))=>{
  if(ws!==socket||ws.readyState!==1)return false
  try{ws.send(JSON.stringify({topic,event,payload,ref:id,join_ref}));return true}catch{return false}
 }
 const disconnect=()=>{
  const ws=socket;socket=null;until=0;writeTopic='';channels.clear()
  if(ws)try{ws.close()}catch{}
 }
 const active=()=>!closed&&socket?.readyState===1&&clock()<until
 const ready=()=>active()&&channels.get(writeTopic)?.ready===true
 const reject=()=>{disconnect();receiver.install(null);return false}
 function install(g){
  if(closed)return false
  if(!g||g.gameReady!==false||g.worldId!==worldId||g.role!==role||g.generation!==generation||
   !Number.isSafeInteger(g.expires)||g.expires<=clock()+1000||g.expires>clock()+ttl||
   typeof g.token!=='string'||g.token.length>2500||!/^ey[\w-]+\.[\w-]+\.[\w-]+$/.test(g.token)||
   !receiver.install(g)||!g.peers.some(p=>p.topic===g.writeTopic&&p.expires*1000===g.expires&&p.generation===generation))return reject()
  // Refresh uses a new dedicated connection. This deliberately avoids relying
  // on unverified provider token-refresh/cache behavior. Prior callbacks are
  // invalidated immediately, serial/high-water retained for replay protection.
  disconnect()
  const fresh=new Map(g.peers.map(p=>['realtime:'+p.topic,{topic:p.topic,ref:String(++ref),ready:false}]))
  let ws
  try{ws=openSocket(url)}catch{return reject()}
  socket=ws;channels=fresh;until=g.expires;writeTopic='realtime:'+g.writeTopic;pong=beat=clock()
  ws.onopen=()=>{
   if(ws!==socket||!active())return
   for(const [name,ch] of fresh)if(!send(ws,name,'phx_join',{config:{private:true,broadcast:{self:false,ack:false},presence:{enabled:false}},access_token:g.token},ch.ref,ch.ref)){disconnect();return}
  }
  ws.onmessage=e=>{
   if(ws!==socket||!active()||typeof e.data!=='string'||e.data.length>4096)return
   let m
   try{m=JSON.parse(e.data)}catch{return}
   if(!m||typeof m!=='object')return
   if(m.event==='phx_reply'&&m.topic==='phoenix'&&m.payload?.status==='ok'){pong=clock();return}
   const ch=fresh.get(m.topic)
   if(!ch)return
   if(m.event==='phx_error'||m.event==='phx_close'||m.event==='phx_reply'&&m.payload?.status==='error'){disconnect();return}
   if(m.event==='phx_reply'&&m.ref===ch.ref&&m.payload?.status==='ok'){ch.ready=true;pong=clock();return}
   if(!ready()||!ch.ready||m.event!=='broadcast'||m.payload?.event!=='pose')return
   const p=receiver.receive(ch.topic,m.payload.payload)
   if(p)onPose(p)
  }
  ws.onclose=()=>{if(socket===ws)disconnect()}
  ws.onerror=()=>{if(socket===ws)disconnect()}
  return true
 }
 function publish(body){
  if(!ready())return false
  const clean=readPublicBody(body);if(!clean)return false
  const now=clock(),action=poseActionKey(clean)
  if(now-lastSent<(action===lastAction?500:90))return false
  const ch=channels.get(writeTopic)
  if(!send(socket,writeTopic,'broadcast',{type:'broadcast',event:'pose',payload:{serial:serial+1,body:clean}},ch.ref))return false
  serial++;lastSent=now;lastAction=action;return true
 }
 function tick(){
  if(!socket)return
  const now=clock()
  if(now>=until||now-pong>12_000){disconnect();return}
  if(active()&&now-beat>=6000){beat=now;if(!send(socket,'phoenix','heartbeat',{},null))disconnect()}
 }
 return {install,publish,tick,ready,stop(){closed=true;disconnect();receiver.clear()}}
}
