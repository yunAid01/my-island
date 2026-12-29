import {generateKeyPairSync} from 'node:crypto'
import {hintRenderNetwork} from '../src/app/session/account-hint-render-network.ts'

// Real timing rules and transport over a fake socket and mocked clock.
const {publicKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'})
export const topic=(seat,generation=1)=>`island-member-v2:preview:dkrc:${seat}:${generation}:00000000-0000-4000-8000-${String(seat+1).padStart(12,'0')}`
export const refused=(status,retryAfter)=>Object.assign(Error('Closed'),{status,...(retryAfter?{retryAfter}:{})})
export async function harness(t,{seats=()=>[0,1],join=()=>'ok',grant=()=>{},read=()=>true,fresh=false,limits={}}={}){
 t.mock.timers.enable({apis:['setTimeout','Date'],now:1_800_000_000_000})
 const log=[],failures=[],sockets=[],note=(what,detail)=>log.push({what,detail,at:Date.now()})
 let lease={worldId:'dkrc',role:0,generation:1,capacity:5,until:Date.now()+45000}
 const openSocket=()=>{
  const ws={readyState:0,close(){ws.readyState=3},send(raw){
   const m=JSON.parse(raw)
   if(m.event==='access_token')note('token',m.topic)
   if(m.event==='heartbeat')ws.onmessage({data:JSON.stringify({topic:'phoenix',event:'phx_reply',ref:m.ref,payload:{status:'ok'}})})
   if(m.event!=='phx_join')return
   setTimeout(()=>{
    const status=join(m.topic.slice(9),sockets.length)
    note('join',m.topic)
    ws.onmessage({data:JSON.stringify({topic:m.topic,event:'phx_reply',ref:m.ref,payload:{status}})})
   },200)
  }}
  sockets.push(ws);note('socket')
  setTimeout(()=>{ws.readyState=1;ws.onopen()},50)
  return ws
 }
 const net=await hintRenderNetwork({ticket:{worldId:'dkrc',role:0,generation:1,expires:Date.now()+900000},
  connection:{publicKey:publicKey.export({format:'jwk'}),publishableKey:'sb_publishable_localfixture01234567890123456789',serverMediated:true,
   limits:{reads:60,grants:20,renewals:20,messages:1,received:60,reconnects:3,...limits}},
  port:{openSocket,observeFailure:f=>failures.push(f),grant:async()=>{
   note('grant');await grant(Date.now())
   const exp=Math.floor(Date.now()/1000)+20
   return {ok:true,gameReady:false,worldId:'dkrc',role:0,generation:1,writeTopic:topic(0),expires:exp*1000,token:'eyJa.eyJb.c',
    peers:seats(Date.now()).map(s=>typeof s==='number'?{topic:topic(s),seat:s,generation:1,expires:exp}:s)}
  }},
  reader:{stop(){},...(fresh?{refreshExpired:true}:{}),read:async reserve=>{note('read');return read(Date.now(),reserve)?{...lease,until:Date.now()+2000,peers:[]}:null}},
  lease:()=>lease,active:()=>lease.until>Date.now(),onSnapshot(){},onFailure(){},
  renew:async()=>{note('renew');lease={...lease,until:Date.now()+45000};return true}})
 const settle=()=>new Promise(ok=>setImmediate(ok))
 // Advance in small slices so promise continuations run between timers.
 const run=async(ms,each)=>{for(let i=0;i<ms;i+=50){t.mock.timers.tick(50);await settle();await each?.()}}
 const start=async(ms=6000)=>{
  let result
  void net.start().then(v=>{result=v})
  for(let i=0;i<ms&&result===undefined;i+=50)await run(50)
  return result
 }
 const play=ms=>run(ms,async()=>{if(Date.now()%250===0){void net.tick();await settle()}})
 return {net,log,failures,sockets,start,play,count:w=>log.filter(x=>x.what===w).length}
}
