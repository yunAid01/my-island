import {createRequire} from 'node:module'
import {dirname,join} from 'node:path'
const require=createRequire(import.meta.url)
// Existing Playwright test dependency; never included in production bundle.
const {wsServer:WebSocketServer}=require(join(dirname(require.resolve('playwright-core/package.json')),'lib/utilsBundle.js'))
export function localRealtimeSocket(server,authorize){
 const wss=new WebSocketServer({server,path:'/realtime/v1/websocket',maxPayload:4096}),clients=new Map()
 let lastBroadcast
 const stats={connections:0,joins:0,refreshes:0,heartbeats:0,broadcasts:0,delivered:0,denials:0,bytesIn:0,bytesOut:0}
 const send=(ws,x)=>{if(ws.readyState!==1)return;const raw=JSON.stringify(x);stats.bytesOut+=Buffer.byteLength(raw);ws.send(raw)}
 // Real websocket frames over loopback, real SQL predicate on joins/sends/
 // deliveries. This is a conservative simulator, not actual Supabase.
 wss.on('connection',ws=>{
  const channels=new Map();clients.set(ws,channels);stats.connections++
  let queue=Promise.resolve()
  ws.on('message',raw=>{queue=queue.then(async()=>{
   stats.bytesIn+=raw.length
   let m;try{m=JSON.parse(raw.toString())}catch{return}
   const reply=status=>send(ws,{topic:m.topic,event:'phx_reply',ref:m.ref,payload:{status}})
   if(m.topic==='phoenix'&&m.event==='heartbeat'){stats.heartbeats++;reply('ok');return}
   if(typeof m.topic!=='string'||!m.topic.startsWith('realtime:'))return
   const topic=m.topic.slice(9)
   if(m.event==='phx_join'){
    const t=m.payload?.access_token
    if(m.payload?.config?.private!==true||!await authorize(t,topic,false)){stats.denials++;reply('error');return}
    channels.set(m.topic,t);stats.joins++;reply('ok');return
   }
   if(m.event==='access_token'){
    const t=m.payload?.access_token
    if(!channels.has(m.topic)||!await authorize(t,topic,false)){stats.denials++;send(ws,{topic:m.topic,event:'system',payload:{status:'error'}});ws.close();return}
    channels.set(m.topic,t);stats.refreshes++;return // documented no reply
   }
   const t=channels.get(m.topic)
   if(m.event!=='broadcast'||!t||!await authorize(t,topic,true)){stats.denials++;return}
   stats.broadcasts++;lastBroadcast={sender:ws,topic:m.topic,payload:m.payload}
   for(const [other,subscriptions] of clients){
    const reader=subscriptions.get(m.topic)
    if(other!==ws&&reader&&await authorize(reader,topic,false)){
     send(other,{topic:m.topic,event:'broadcast',payload:m.payload});stats.delivered++
    }
   }
  }).catch(()=>ws.close())})
  ws.on('close',()=>clients.delete(ws))
 })
 return {stats, // local-only deliberate stale-cache simulation: no provider claim
  cachedDelivery(){if(!lastBroadcast)return;for(const [other,subscriptions] of clients)if(other!==lastBroadcast.sender&&subscriptions.has(lastBroadcast.topic))send(other,{topic:lastBroadcast.topic,event:'broadcast',payload:lastBroadcast.payload})},
  lastPayload:()=>lastBroadcast?.payload,
  // Real loopback read-only subscriptions; trusted mocked REST publisher.
  async serverBroadcast(topic,payload){
   stats.broadcasts++;lastBroadcast={sender:null,topic:'realtime:'+topic,payload}
   for(const [ws,subscriptions] of clients){const reader=subscriptions.get(lastBroadcast.topic)
    if(reader&&await authorize(reader,topic,false)){send(ws,{topic:lastBroadcast.topic,event:'broadcast',payload});stats.delivered++}}
  },
  dropAll(){for(const ws of clients.keys())ws.terminate()},
  close(){for(const ws of clients.keys())ws.terminate();return new Promise(resolve=>wss.close(resolve))}}
}
