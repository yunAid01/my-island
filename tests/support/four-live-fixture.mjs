import {connect} from '../../src/render/online/live.ts'

export const pose=role=>({role,zone:'home',seed:0,x:role,y:0,z:1,yaw:0,wave:false,action:'',age:0})
export const chat=role=>({role,id:'wave',text:'다 같이 산책하자'})
export function room(t,privateChannel,neighbors,budget=false){
 t.mock.timers.enable({apis:['Date','setInterval','setTimeout'],now:10000})
 const original=globalThis.WebSocket,sockets=[],wire=[],seen=[],receipts=[]
 let drop=()=>false
 globalThis.WebSocket=class{
  readyState=1
  constructor(){sockets.push(this)}
  send(raw){
   const packet=JSON.parse(raw)
   if(packet.event!=='broadcast')return
   wire.push({...packet.payload,topic:packet.topic})
   sockets.forEach((s,i)=>{
    if(s!==this&&s.readyState===1&&!drop(packet.payload,i))s.onmessage({data:raw})
   })
  }
  close(){this.readyState=3;this.onclose()}
 }
 const clients=[0,1,2,3].map(role=>{
  const c=connect(role,'four',()=>role===1?33:0,privateChannel,neighbors,undefined,budget)
  c.listen(m=>seen.push([role,m.role,m.id]),id=>receipts.push([role,id]))
  c.update({...pose(role),garden:31,plot:1,privateStuff:'secret'})
  return c
 })
 t.after(()=>{clients.forEach(c=>c.stop());globalThis.WebSocket=original})
 for(const ws of sockets){
  ws.onopen()
  ws.onmessage({data:JSON.stringify({event:'phx_reply',ref:'1',payload:{status:'ok'}})})
 }
 const tick=ms=>t.mock.timers.tick(ms)
 const inject=(i,payload)=>sockets[i].onmessage({data:JSON.stringify({topic:'realtime:walk-four',event:'broadcast',payload})})
 tick(150)
 return {clients,wire,seen,receipts,inject,tick,sockets,drop:fn=>{drop=fn}}
}
