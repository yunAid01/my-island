/** Preview-only five-seat public transport. No legacy role, pairing or save access. */
import {poseActionKey} from '../../world/pose-budget.ts'
import type {Pose} from '../../world/talk/pair.ts'

export type PublicBody=Pick<Pose,'zone'|'seed'|'x'|'y'|'z'|'yaw'|'wave'|'action'|'age'> &
 Partial<Pick<Pose,'room'|'avatar'|'hair'|'wearing'|'hat'|'snack'|'crop'|'jump'|'fall'|'tool'|'vehicle'|'fishing'|'gear'|'relic'|'rail'|'tubes'|'dizzy'|'park'|'city'>>
export type Lease={worldId:string,role:number,capacity:number,generation:number,until:number}
export type Packet={serial:number,body:PublicBody}
export type PublicPeer=Packet&{role:number,generation:number}
export type Delivery='accepted'|'retry'|'blocked'
export type PublicTransport={
 publish(packet:Packet,essential:boolean):Promise<Delivery>
 renew():Promise<Lease|null>
 release():Promise<void>
 events():Promise<PublicPeer[]>
 acknowledge(event:PublicPeer):Promise<boolean>
}
const fields=['zone','seed','x','y','z','yaw','wave','action','age','room','avatar','hair','wearing','hat','snack','crop','jump','fall','tool','vehicle','fishing','gear','relic','rail','tubes','dizzy','park','city'] as const
/** Explicit allowlist even when callers accidentally pass a whole Pose. */
export function publicBody(p:PublicBody):PublicBody{
 const body=Object.fromEntries(fields.filter(key=>p[key]!==undefined).map(key=>[key,p[key]])) as PublicBody
 if(body.fishing){const {phase,seconds,distance,level,net,species,insect}=body.fishing;body.fishing={phase,seconds,distance,level,net,...(species===undefined?{}:{species}),...(insect===undefined?{}:{insect})}}
 if(body.snack){const {kind,age}=body.snack;body.snack={kind,age}}
 return body
}
const key=(p:PublicBody)=>poseActionKey({...p,role:-1})
const direction=(p:PublicBody)=>Math.round(p.yaw*12)
const moved=(a:PublicBody,b:PublicBody)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)>.04
export function previewPresence(lease:Lease,transport:PublicTransport,clock=Date.now){
 if(!Number.isInteger(lease.capacity)||lease.capacity<2||lease.capacity>5||!Number.isInteger(lease.role)||lease.role<0||lease.role>=lease.capacity)throw Error('Invalid world seat')
 let latest:PublicBody|undefined, previous:PublicBody|undefined,last:PublicBody|undefined,lastSent=-Infinity,serial=0
 let pending:{packet:Packet,essential:boolean}|undefined,inFlight=false,blocked=false,stopped=false
 const queue:PublicBody[]=[]
 const peers=new Map<number,PublicPeer>(),handled=new Map<string,number>()
 const alive=()=>!stopped&&!blocked&&clock()<lease.until
 function update(p:PublicBody){
  if(!alive())return false
  const next=publicBody(p)
  if(!previous||key(previous)!==key(next)||next.age<previous.age-.1&&next.action){
   // Never drop an already queued action. Caller MUST stop accepting new gameplay
   // if this returns false; no locally fabricated success.
   if(queue.length>=24){blocked=true;return false}
   queue.push(next)
  }
  latest=next;previous=next
  return true
 }
 async function flush(){
  if(!alive()||inFlight)return false
  const now=clock()
  if(!pending){
   if(queue.length){
    if(now-lastSent<90)return false
    pending={packet:{serial:serial+1,body:queue[0]!},essential:true}
   }else if(latest&&last&&now-lastSent>=500&&(direction(latest)!==direction(last)||now-lastSent>= (moved(latest,last)?3000:4500))){
    pending={packet:{serial:serial+1,body:latest},essential:false}
   }else return false
  }
  inFlight=true
  try{
   const result=await transport.publish(pending.packet,pending.essential)
   if(result==='blocked'){blocked=true;return false}
   if(result==='retry')return false
   serial=pending.packet.serial;last=pending.packet.body;lastSent=clock()
   if(pending.essential)queue.shift()
   pending=undefined
   return true
  }catch{return false}finally{inFlight=false}
 }
 function ingest(snapshot:Lease&{peers:PublicPeer[]}){
  if(!alive()||snapshot.worldId!==lease.worldId||snapshot.role!==lease.role||snapshot.generation!==lease.generation||snapshot.capacity!==lease.capacity)return false
  const next=new Map<number,PublicPeer>()
  for(const peer of snapshot.peers){
   if(!Number.isInteger(peer.role)||peer.role<0||peer.role>=lease.capacity||peer.role===lease.role||!Number.isSafeInteger(peer.serial)||peer.serial<1||!Number.isSafeInteger(peer.generation)||peer.generation<1||next.has(peer.role))return false
   const old=peers.get(peer.role)
   if(old&&(peer.generation<old.generation||peer.generation===old.generation&&peer.serial<old.serial))return false
   next.set(peer.role,{role:peer.role,generation:peer.generation,serial:peer.serial,body:publicBody(peer.body)})
  }
  peers.clear();for(const [role,peer] of next)peers.set(role,peer)
  return true
 }
 async function receive(handle:(event:PublicPeer)=>boolean){
  if(!alive())return false
  try{
   for(const event of await transport.events()){
    if(event.role===lease.role||event.role<0||event.role>=lease.capacity||!Number.isInteger(event.role))return false
    const id=event.role+':'+event.generation,previous=handled.get(id)??0
    if(event.serial>previous){
     if(!handle({...event,body:publicBody(event.body)}))return false
     handled.set(id,event.serial)
    }
    if(!await transport.acknowledge(event))return false
   }
   return true
  }catch{return false}
 }
 async function renew(){
  if(!alive())return false
  try{
   const renewed=await transport.renew()
   if(!renewed||renewed.worldId!==lease.worldId||renewed.role!==lease.role||renewed.capacity!==lease.capacity||renewed.generation!==lease.generation){blocked=true;return false}
   lease=renewed;return true
  }catch{return false}
 }
 return {update,flush,ingest,receive,renew,others:()=>alive()?[...peers.values()]:[],ready:alive,
  lease:()=>({...lease}),pending:()=>queue.length,stop:async()=>{stopped=true;peers.clear();await transport.release()}}
}
