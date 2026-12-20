import {readChat,type Chat} from '../world/chat.ts'
import {readPose,type Pose} from '../world/pair.ts'
const url='wss://ohluxikhsosbldkoneft.supabase.co/realtime/v1/websocket?apikey=sb_publishable_MPZSuQqBG-b0b1ogIxfuQA_y-A3NufC&vsn=1.0.0'
export function connect(role:number,channel:string){
 let receive:(msg:Chat)=>void=()=>{}
 let receipt:(id:string)=>void=()=>{}
 const topic='realtime:walk-'+channel
 let socket:WebSocket,ready=false,seq=1,attempt=0,closed=false
 let received=0,peer:Pose|null=null,latest:Pose|null=null,last='',sent=0,pong=0
 function send(event:string,payload:object,ref=String(++seq)){
  if(socket?.readyState===1)socket.send(JSON.stringify({topic:event==='heartbeat'?'phoenix':topic,event,payload,ref,join_ref:'1'}))
 }
 function open(){
  if(closed)return
  ready=false
  const ws=socket=new WebSocket(url)
  pong=Date.now()
  ws.onopen=()=>send('phx_join',{config:{broadcast:{self:false,ack:false},presence:{enabled:false},private:false}},'1')
  ws.onmessage=e=>{
   if(typeof e.data!=='string'||e.data.length>4096)return
   try{
    const m=JSON.parse(e.data)
    if(m.event==='phx_reply'&&m.payload.status==='ok'){
     pong=Date.now()
     if(m.ref==='1'){ready=true;attempt=0;last=''}
    }
    if(m.event==='phx_error'||m.event==='phx_close'||m.payload?.status==='error'){ws.close();return}
    if(m.topic!==topic||m.event!=='broadcast')return
    if(m.payload?.event==='chat'){
     const msg=readChat(m.payload.payload,role)
     if(msg){
      send('broadcast',{type:'broadcast',event:'chat-received',payload:{role,id:msg.id}})
      receive(msg)
     }
     return
    }
    if(m.payload?.event==='chat-received'){
     const ack=m.payload.payload
     if(ack?.role===1-role&&typeof ack.id==='string')receipt(ack.id)
     return
    }
    if(m.payload?.event!=='pose')return
    const next=readPose(m.payload.payload,role)
    if(next){peer=next;received=Date.now()}
   }catch{return}
  }
  ws.onclose=()=>{
   ready=false;peer=null
   if(!closed)setTimeout(open,Math.min(30000,1000*2**attempt++))
  }
 }
 open()
 const heartbeat=setInterval(()=>{
  if(Date.now()-pong>45000)socket.close()
  else if(ready)send('heartbeat',{})
 },20000)
 const timer=setInterval(()=>{
  if(!ready||!latest)return
  const value=JSON.stringify(latest),now=Date.now()
  if(now-sent<(last===value||!peer?1800:140))return
  last=value;sent=now
  send('broadcast',{type:'broadcast',event:'pose',payload:latest})
 },75)
 return {
  listen:(onMessage:typeof receive,onReceipt:typeof receipt)=>{receive=onMessage;receipt=onReceipt},
  chat:(message:Chat)=>{
   if(!ready||socket.readyState!==1||!peer||Date.now()-received>8500)return false
   send('broadcast',{type:'broadcast',event:'chat',payload:message})
   return true
  },
  update:(p:Pose)=>{latest=p},
  partner:()=>{if(Date.now()-received>8500)peer=null;return peer},
  ready:()=>ready,
  stop:()=>{closed=true;clearInterval(timer);clearInterval(heartbeat);socket.close()}
 }
}
