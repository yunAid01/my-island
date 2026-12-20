import {historyLimit,readChat,type Chat} from '../world/chat.ts'
import {readPose,type Pose} from '../world/pair.ts'
const url='wss://ohluxikhsosbldkoneft.supabase.co/realtime/v1/websocket?apikey=sb_publishable_MPZSuQqBG-b0b1ogIxfuQA_y-A3NufC&vsn=1.0.0'
export function connect(role:number,channel:string,revision:()=>number|null=()=>0){
 let receive:((msg:Chat)=>void)|undefined
 let receipt:(id:string)=>void=()=>{}
 const retries=new Map<string,{message:Chat,start:number,attempts:number}>()
 const accepted=new Set<string>()
 let session='',peerSession='',peerRevision=0
 function canChat(){
  return revision()!==null&&ready&&socket.readyState===1&&!!peer&&Date.now()-received<=8500
 }
 function transmit(message:Chat,retry=false){
  send('broadcast',{type:'broadcast',event:'chat',payload:{...message,session,to:retry?peerSession:undefined}})
 }
 const topic='realtime:walk-'+channel
 let socket:WebSocket,ready=false,seq=1,attempt=0,closed=false
 let received=0,peer:Pose|null=null,latest:Pose|null=null,last='',sent=0,pong=0
 function send(event:string,payload:object,ref=String(++seq)){
  if(socket?.readyState===1)socket.send(JSON.stringify({topic:event==='heartbeat'?'phoenix':topic,event,payload,ref,join_ref:'1'}))
 }
 function open(){
  if(closed)return
  ready=false
  session=crypto.randomUUID?.()??crypto.getRandomValues(new Uint32Array(4)).join('-')
  const ws=socket=new WebSocket(url)
  pong=Date.now()
  ws.onopen=()=>send('phx_join',{config:{broadcast:{self:false,ack:false},presence:{enabled:false},private:false}},'1')
  ws.onmessage=e=>{
   if(closed||ws!==socket||typeof e.data!=='string'||e.data.length>4096)return
   try{
    const m=JSON.parse(e.data)
    if(m.event==='phx_reply'&&m.payload.status==='ok'){
     pong=Date.now()
     if(m.ref==='1'){ready=true;attempt=0;last=''}
    }
    if(m.event==='phx_error'||m.event==='phx_close'||m.payload?.status==='error'){ws.close();return}
    if(m.topic!==topic||m.event!=='broadcast'||revision()===null)return
    if(m.payload?.event==='chat'){
     const packet=m.payload.payload,msg=readChat(packet,role)
     if(msg&&receive&&(packet.to===undefined||packet.to===session)){
      // Repeat the receipt if it was lost, but never append the same line twice.
      if(!accepted.has(msg.id)){
       receive(msg)
       accepted.add(msg.id)
       if(accepted.size>historyLimit)accepted.delete(accepted.values().next().value!)
      }
      send('broadcast',{type:'broadcast',event:'chat-received',payload:{role,id:msg.id,to:packet.session}})
     }
     return
    }
    if(m.payload?.event==='chat-received'){
     const ack=m.payload.payload
     if(ack?.role===1-role&&typeof ack.id==='string'&&(ack.to===undefined||ack.to===session)){
      retries.delete(ack.id)
      receipt(ack.id)
     }
     return
    }
    if(m.payload?.event!=='pose')return
    const next=readPose(m.payload.payload,role)
    if(next){
     const id=m.payload.payload.session
     const nextSession=typeof id==='string'&&/^[\w-]{1,64}$/.test(id)?id:''
     // A previous phone or tab can still be broadcasting while the new one resumes.
     const version=m.payload.payload.revision
     const nextRevision=Number.isSafeInteger(version)&&version>=0?version:0
     if(peer&&Date.now()-received<8500&&nextRevision<peerRevision)return
     peerRevision=nextRevision
     if(nextSession!==peerSession)retries.clear()
     peerSession=nextSession
     peer=next;received=Date.now()
    }
   }catch{return}
  }
  ws.onclose=()=>{
   ready=false;peer=null;peerSession='';retries.clear()
   if(!closed)setTimeout(open,Math.min(30000,1000*2**attempt++))
  }
 }
 open()
 const heartbeat=setInterval(()=>{
  if(Date.now()-pong>45000)socket.close()
  else if(ready)send('heartbeat',{})
 },20000)
 const timer=setInterval(()=>{
  if(!ready)return
  const now=Date.now()
  for(const [id,entry] of retries){
   const age=now-entry.start
   if(!canChat()||age>=6000){retries.delete(id);continue}
   if(age>=900*2**entry.attempts){
    if(++entry.attempts>=3)retries.delete(id)
    transmit(entry.message,true)
   }
  }
  const version=revision()
  if(!latest||version===null||(typeof document!=='undefined'&&document.hidden))return
  const value=JSON.stringify(latest)+':'+version
  if(now-sent<(last===value||!peer?1800:140))return
  last=value;sent=now
  send('broadcast',{type:'broadcast',event:'pose',payload:{...latest,session,revision:version}})
 },75)
 return {
  listen:(onMessage:(msg:Chat)=>void,onReceipt:typeof receipt)=>{receive=onMessage;receipt=onReceipt},
  chat:(message:Chat)=>{
   if(!canChat())return false
   // Older clients do not announce a session. Send once without replay in that case.
   if(peerSession&&retries.size<historyLimit)retries.set(message.id,{message,start:Date.now(),attempts:0})
   transmit(message)
   return true
  },
  update:(p:Pose)=>{latest=p},
  partner:()=>{if(Date.now()-received>8500)peer=null;return peer},
  ready:()=>ready,
  stop:()=>{closed=true;ready=false;retries.clear();clearInterval(timer);clearInterval(heartbeat);socket.close()}
 }
}
