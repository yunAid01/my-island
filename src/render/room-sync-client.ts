import {readVisit,unpackRoom,type VisitDesign} from '../world/house-visit.ts'
import {roomDecor,roomParts} from '../world/room-decor.ts'
export type RoomSnapshot={owner:number,revision:number,rooms:VisitDesign[]}
const signed=(v:unknown):v is string=>typeof v==='string'&&v.length<=960&&/^[-\w]+\.[-\w]{43}$/.test(v)
export function readRoomSnapshot(raw:unknown,owner:number,after:number):RoomSnapshot|undefined{
 if(!raw||typeof raw!=='object')return
 const s=raw as Record<string,unknown>,level=Number(s.level),revision=Number(s.revision)
 if(s.world!=='kkuik'||s.owner!==owner||!Number.isInteger(level)||level<0||level>3||!Number.isSafeInteger(revision)||revision<=after||
  !Array.isArray(s.rooms)||s.rooms.length!==level+1)return
 const rooms:VisitDesign[]=[]
 for(const [i,room] of s.rooms.entries()){
  if(!room||room.room!==i||!Array.isArray(room.pieces)||room.pieces.some((p:unknown)=>!p||typeof p!=='object'))return
  const finish=room.finish??{...roomDecor(null,owner%2,owner>=2,i),desk:1}
  const mail=readVisit({kind:'room',id:'server',room:i,level,decor:roomParts.map(k=>finish[k]),desk:finish.desk,pieces:room.pieces.flatMap((p:{index:number,x:number,z:number,turn:number})=>[p.index,p.x*2,p.z*2,p.turn])})
  if(mail?.kind!=='room')return
  const design=unpackRoom(mail)
  if(design.pieces.length!==room.pieces.length)return
  rooms.push(design)
 }
 return {owner,revision,rooms}
}
export async function openRoomSync(token:string,fetcher:typeof fetch=fetch){
 const request=async(body:object)=>{
  const res=await fetcher('/api/profile',{method:'POST',cache:'no-store',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(6500)})
  if(!res.ok)throw Error('room sync unavailable')
  return res.json()
 }
 try{if(!(await request({op:'room-sync-status'})).enabled)return}catch{return}
 return {
  async challenge(owner:number){const {challenge}=await request({op:'room-challenge',owner});if(!signed(challenge))throw Error('bad challenge');return challenge},
  async approve(viewer:number,challenge:string){const {grant}=await request({op:'room-approve',viewer,challenge});if(!signed(grant))throw Error('bad grant');return grant},
  async read(owner:number,grant:string,after:number){const reply=await request({op:'room-read',owner,grant,after});if(reply.snapshot===null)return;const snapshot=readRoomSnapshot(reply.snapshot,owner,after);if(!snapshot)throw Error('bad room snapshot');return snapshot}
 }
}
export type RoomSyncClient=NonNullable<Awaited<ReturnType<typeof openRoomSync>>>
