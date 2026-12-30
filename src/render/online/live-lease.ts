import {endSession,endingOf} from '../hud/session-over.ts'

export type WorldConnection={token:string,realtimeToken:string,open?:true}
const post=(token:string,op:string,extra:RequestInit)=>fetch('/api/world',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({op}),...extra})
// Keeps a place in a world. A slow or unreachable server is not an answer: only
// a clear refusal ends the connection, and everything else is tried again.
// The four worlds (`open`) have no lease that runs out, so they ask less often.
export function worldLease(world:WorldConnection,channel:string,renewed:(token:string)=>void,ended:()=>void){
 let busy=false,over=false
 const end=()=>{over=true;clearInterval(timer);ended()}
 async function renew(){
  if(busy||over)return
  busy=true
  try{
   const res=await post(world.token,'renew',{signal:AbortSignal.timeout(6000)})
   if(over)return
   if(world.open){const why=res.status===409?'elsewhere':await endingOf(res);if(why){end();endSession(why)}return}
   if(res.status===401||res.status===409){end();return}
   if(!res.ok)return
   const next=await res.json() as {topic?:unknown,token?:unknown}
   if(over)return
   if(next.topic!==channel||typeof next.token!=='string'){end();return}
   renewed(next.token)
  }catch{ /* The next turn asks again. */ }
  finally{busy=false}
 }
 const timer=setInterval(()=>void renew(),world.open?20000:12000)
 return ()=>{
  if(!over&&!world.open)void post(world.token,'release',{keepalive:true}).catch(()=>{})
  over=true;clearInterval(timer)
 }
}
