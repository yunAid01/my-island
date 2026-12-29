import {memberTopicReceiver} from './account-realtime-manifest.mjs'
import {readPublicBody} from './account-public-pose.mjs'
import {poseActionKey} from '../../world/pose-budget.ts'
const stage='https://mlmbhuvndgqysjeqlehm.supabase.co'
const ttl=20_000
// Unwired preview-only private Phoenix transport. Only the trusted HTTP grant
// response may be installed, never a peer packet. Use a dedicated socket,
// one subscription per current sender topic, no public fallback or Presence.
export function accountRealtimeTransport({worldId,role,generation,origin,publishableKey,onPose,onHint,hintVerifier,checkpointVerifier,stableRefresh=false,readOnly=false,clock=Date.now,openSocket=url=>new WebSocket(url)}){
 if(origin!==stage||!/^sb_publishable_[\w-]{20,200}$/.test(publishableKey??'')||!Number.isSafeInteger(generation)||generation<1||(hintVerifier?typeof onHint!=='function'||!!checkpointVerifier:typeof onPose!=='function'))throw Error('Invalid staging transport')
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
 const ready=()=>active()&&channels.get(writeTopic)?.ready===true&&(!readOnly||[...channels.values()].every(ch=>ch.ready))
 const reject=()=>{disconnect();receiver.install(null);return false}
 function install(g){
  if(closed)return false
  // A stalled peer's ticket can lapse in transit. Leave only that peer out;
  // the receiver still refuses an expired own ticket.
  if(Array.isArray(g?.peers))g={...g,peers:g.peers.filter(p=>!(p?.seat!==role&&Number.isSafeInteger(p?.expires)&&p.expires>0&&p.expires*1000<=clock()))}
  if(!g||g.gameReady!==false||g.worldId!==worldId||g.role!==role||g.generation!==generation||
   !Number.isSafeInteger(g.expires)||g.expires<=clock()+1000||g.expires>clock()+ttl||
   typeof g.token!=='string'||g.token.length>2500||!/^ey[\w-]+\.[\w-]+\.[\w-]+$/.test(g.token)||
   !receiver.install(g)||!g.peers.some(p=>p.topic===g.writeTopic&&p.expires*1000===g.expires&&p.generation===generation))return reject()
  // Unchanged topology may refresh an existing private channel in-band.
  // Official protocol has no success ACK. This is explicit proof-mode only;
  // system errors close, and no proof is accepted beyond grant/packet expiry.
  if(stableRefresh&&(checkpointVerifier||hintVerifier)&&ready()&&g.expires>=until&&channels.size===g.peers.length&&g.peers.every(p=>{
   const ch=channels.get('realtime:'+p.topic);return ch?.ready&&ch.seat===p.seat&&ch.generation===p.generation
  })){
   for(const [name,ch] of channels)if(!send(socket,name,'access_token',{access_token:g.token},ch.ref))return reject()
   until=g.expires;return true
  }
  // Topology change or unverified mode uses a new dedicated connection. This deliberately avoids relying
  // on unverified provider token-refresh/cache behavior. Prior callbacks are
  // invalidated immediately, serial/high-water retained for replay protection.
  disconnect()
  const fresh=new Map(g.peers.map(p=>['realtime:'+p.topic,{topic:p.topic,seat:p.seat,generation:p.generation,ref:String(++ref),ready:false}]))
  let ws
  try{ws=openSocket(url)}catch{return reject()}
  socket=ws;channels=fresh;until=g.expires;writeTopic='realtime:'+g.writeTopic;pong=beat=clock()
  ws.onopen=()=>{
   if(ws!==socket||!active())return
   for(const [name,ch] of fresh)if(!send(ws,name,'phx_join',{config:{private:true,broadcast:{self:false,ack:false},presence:{enabled:false}},access_token:g.token},ch.ref,ch.ref)){disconnect();return}
  }
  ws.onmessage=async e=>{
   if(ws!==socket||!active()||typeof e.data!=='string'||e.data.length>4096)return
   let m
   try{m=JSON.parse(e.data)}catch{return}
   if(!m||typeof m!=='object')return
   if(m.event==='phx_reply'&&m.topic==='phoenix'&&m.payload?.status==='ok'){pong=clock();return}
   const ch=fresh.get(m.topic)
   if(!ch)return
   if(m.event==='phx_error'||m.event==='phx_close'||m.event==='system'&&m.payload?.status==='error'||m.event==='phx_reply'&&m.payload?.status==='error'){
    // A read-only peer channel ends when that peer leaves. Keep the others;
    // the next grant restores it if the peer is still present.
    if(readOnly&&m.topic!==writeTopic)fresh.delete(m.topic);else disconnect()
    return
   }
   if(m.event==='phx_reply'&&m.ref===ch.ref&&m.payload?.status==='ok'){ch.ready=true;pong=clock();return}
   if(!ready()||!ch.ready||m.event!=='broadcast')return
   if(hintVerifier){
    if(m.payload?.event!=='checkpoint-hint')return
    const hint=await hintVerifier(m.payload.payload,ch.seat,ch.generation).catch(()=>null)
    if(!hint||ws!==socket||!ready()||fresh.get(m.topic)!==ch||hint.expires<=clock()||!receiver.acceptHint(ch.topic,hint.serial))return
    onHint({role:ch.seat,generation:ch.generation,serial:hint.serial,expires:hint.expires})
   }else if(checkpointVerifier){
    if(m.payload?.event!=='checkpoint')return
    const proof=await checkpointVerifier(m.payload.payload).catch(()=>null)
    // Verification is async. A closed/replaced subscription cannot deliver.
    if(!proof||ws!==socket||!ready()||fresh.get(m.topic)!==ch||proof.worldId!==worldId||proof.role!==ch.seat||proof.generation!==ch.generation||proof.expires<=clock())return
    const p=receiver.receive(ch.topic,{serial:proof.serial,body:proof.body})
    if(p)onPose({...p,expires:proof.expires})
   }else if(m.payload?.event==='pose'){
    const p=receiver.receive(ch.topic,m.payload.payload)
    if(p)onPose(p)
   }
  }
  ws.onclose=()=>{if(socket===ws)disconnect()}
  ws.onerror=()=>{if(socket===ws)disconnect()}
  return true
 }
 function publish(body){
  if(hintVerifier||checkpointVerifier||readOnly||!ready())return false
  const clean=readPublicBody(body);if(!clean)return false
  const now=clock(),action=poseActionKey(clean)
  if(now-lastSent<(action===lastAction?500:90))return false
  const ch=channels.get(writeTopic)
  if(!send(socket,writeTopic,'broadcast',{type:'broadcast',event:'pose',payload:{serial:serial+1,body:clean}},ch.ref))return false
  serial++;lastSent=now;lastAction=action;return true
 }
 async function publishCheckpoint(proof){
  if(!checkpointVerifier||readOnly||!ready())return false
  const ws=socket,p=await checkpointVerifier(proof).catch(()=>null),now=clock()
  if(!p||ws!==socket||!ready()||p.worldId!==worldId||p.role!==role||p.generation!==generation||p.serial<=serial||p.expires<=now||now-lastSent<500)return false
  const ch=channels.get(writeTopic)
  if(!send(ws,writeTopic,'broadcast',{type:'broadcast',event:'checkpoint',payload:proof},ch.ref))return false
  serial=p.serial;lastSent=now;return true
 }
 async function publishHint(proof){
  if(!hintVerifier||readOnly||!ready())return false
  const ws=socket,p=await hintVerifier(proof,role,generation).catch(()=>null),now=clock()
  if(!p||ws!==socket||!ready()||p.serial<=serial||p.expires<=now||now-lastSent<500)return false
  const ch=channels.get(writeTopic)
  if(!send(ws,writeTopic,'broadcast',{type:'broadcast',event:'checkpoint-hint',payload:proof},ch.ref))return false
  serial=p.serial;lastSent=now;return true
 }
 function tick(){
  if(!socket)return
  const now=clock()
  if(now>=until||now-pong>12_000){disconnect();return}
  if(active()&&now-beat>=6000){beat=now;if(!send(socket,'phoenix','heartbeat',{},null))disconnect()}
 }
 return {install,publish,publishCheckpoint,publishHint,tick,ready,connected:()=>socket!==null&&!closed,stop(){closed=true;disconnect();receiver.clear()}}
}
