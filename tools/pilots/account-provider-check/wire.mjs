import {guard,origin} from './policy.mjs'

// Phoenix v1. A fresh socket per join makes a denial unambiguous. No reconnect,
// presence, public sends, client broadcast method, persistence or replay.
export function denial(kind,r){
 const reason=typeof r?.reason==='string'?r.reason:''
 if(kind==='public')return r?.code==='PrivateOnly'||/^(?:PrivateOnly: )?(?:Only private channels are allowed|This project only allows private channels|This project has disabled public channels)[.!]?$/i.test(reason)
 if(kind==='expired')return /(?:token|jwt) (?:has |is )?expired\b|\bexpired (?:jwt|token)\b/i.test(reason)
 return kind==='rls'&&(/do not have permissions to read from this channel topic/i.test(reason)||r?.code==='Unauthorized')
}
export function sockets({publishable,signal,fail,open=url=>new WebSocket(url)}){
 const live=new Set()
 let joins=0
 function join(topic,token,expected='ok',receive=()=>fail()){
  guard(!signal.aborted&&++joins<=7)
  const pub=expected==='public',channel='realtime:'+topic
  guard(pub?!token&&topic==='island-provider-check':typeof token==='string'&&topic.startsWith('island-member-v2:preview:'))
  const w=open('wss://'+new URL(origin).host+'/realtime/v1/websocket?apikey='+encodeURIComponent(publishable)+'&vsn=1.0.0')
  return new Promise((resolve,reject)=>{
   let closed=false,joined=false
   const close=()=>{
    if(closed)return
    closed=true;clearTimeout(timer);live.delete(close);signal.removeEventListener('abort',close)
    try{w.close()}catch{}
    if(!joined)reject(Error('No join confirmation'))
   }
   const stop=()=>{if(!closed){close();fail()}}
   const timer=setTimeout(stop,4200)
   live.add(close);signal.addEventListener('abort',close,{once:true})
   w.onclose=w.onerror=stop
   w.onopen=()=>{
    if(closed)return
    const config={private:!pub,broadcast:{self:false,ack:true},presence:{enabled:false},postgres_changes:[]}
    try{w.send(JSON.stringify({topic:channel,event:'phx_join',ref:'1',join_ref:'1',payload:{config,...(pub?{}:{access_token:token})}}))}
    catch{stop()}
   }
   w.onmessage=({data})=>{
    if(closed)return
    try{
     guard(typeof data==='string'&&data.length<=8192)
     const msg=JSON.parse(data),p=msg.payload
     guard(msg.topic===channel)
     if(!joined){
      guard(msg.event==='phx_reply'&&msg.ref==='1')
      if(expected==='ok')guard(p.status==='ok')
      else guard(p.status==='error'&&denial(expected,p.response))
      joined=true;clearTimeout(timer)
      if(expected!=='ok')close()
      resolve(close)
     }else{
      guard(msg.event==='broadcast'&&p.event==='checkpoint-hint'&&p.type==='broadcast')
      receive(p.payload)
     }
    }catch{stop()}
   }
  })
 }
 return {join,close:()=>{for(const stop of live)stop()}}
}
