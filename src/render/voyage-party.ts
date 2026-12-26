import * as T from 'three'
import {capacity,formationOffset,lean} from '../world/riding.ts'
import {boarding} from '../world/boarding.ts'
import {landing} from '../world/journey.ts'
import type {Region} from '../world/terrain.ts'
import {ride} from './ride.ts'
import {mountPose} from './rider.ts'
import {friend} from './friends.ts'
import {applyAvatar} from './player-avatar.ts'
import {lookOf} from '../world/hair.ts'
import {guestStyle} from './guest-style.ts'
import {outfit} from './outfit.ts'
import type {Passenger} from './together.ts'

type Craft=ReturnType<typeof ride>
type Rider={role:number,root:T.Group,visitor?:ReturnType<typeof friend>}

// The local pair keeps its walking and inventory rigs. The other two roles
// borrow travel-only rigs so live interpolation cannot pull them off a seat.
export function voyageParty(scene:T.Scene,actors:T.Group[],guestRow:boolean){
 const visitors=new Map<number,{actor:ReturnType<typeof friend>,coats:Map<Region,T.Group>}>()
 const escorts=new Map<Region,Craft>()
 const seated=actors.map(()=>0),joints=actors.map(()=>new T.Quaternion())
 const posture=Array.from({length:4},()=>({pitch:0,roll:0}))
 const first=guestRow?2:0
 let crew:Rider[]=[],second:Craft|undefined
 function visitor(id:Region,p:Passenger){
  const {role}=p
  let model=visitors.get(role)
  if(!model){
   const actor=friend(scene,role%2===1)
   if(role===2||role===3)guestStyle(actor.root,role)
   actor.root.name='passenger-'+role
   visitors.set(role,model={actor,coats:new Map()})
  }
  const {actor,coats}=model
  applyAvatar(actor.root,lookOf(p))
  if(!coats.has(id))coats.set(id,outfit(actor.root,id,role%2))
  coats.forEach((coat,k)=>coat.visible=k===id)
  actor.root.visible=true
  return actor
 }
 function clear(){
  if(second)second.root.visible=false
  second=undefined
  for(const rider of crew)if(rider.visitor)rider.root.visible=false
  crew=[]
 }
 function board(id:Region,main:Craft,solo:number,peers:readonly Passenger[]){
  clear()
  actors.forEach((root,i)=>{
   if(solo<0||i===solo)crew.push({role:first+i,root})
  })
  for(const p of peers){
   if(!Number.isInteger(p.role)||p.role<0||p.role>3||Math.floor(p.role/2)===first/2||crew.some(c=>c.role===p.role))continue
   const actor=visitor(id,p)
   crew.push({role:p.role,root:actor.root,visitor:actor})
  }
  // Consistent seat assignments on every client, even when a guest hosts.
  crew.sort((a,b)=>a.role-b.role)
  // Roles 1 and 2 stand on opposite sides of the pier. Keep them on
  // those sides when the first seat is empty to avoid intersecting jumps.
  if(crew[0]?.role===1&&crew[1]?.role===2){
   const left=crew[0]
   crew[0]=crew[1]
   crew[1]=left
  }
  for(const {role} of crew)posture[role]={pitch:0,roll:0}
  const limit=capacity(id)
  main.fit(Math.min(limit,crew.length))
  if(crew.length>limit){
   second=escorts.get(id)??ride(scene,id)
   escorts.set(id,second)
   second.fit(crew.length-limit)
   second.root.visible=true
  }
 }
 function draw(main:Craft,id:Region,dest:Region,seed:number,seconds:number,dt:number,t:number){
  if(second){
   second.root.quaternion.copy(main.root.quaternion)
   second.root.position.copy(main.root.position)
   second.root.position.add(formationOffset)
   second.flap(t+.28)
  }
  crew.forEach(({root,role,visitor},i)=>{
   const extra=i>=2?second:undefined
   const craft=extra?.root??main.root
   const e=craft.rotation
   const body=lean(posture[role]!,{yaw:e.y,pitch:e.z,bank:-e.x},dt)
   posture[role]=body
   const inverse=mountPose(root,craft,id,extra?i-2:i,body)
   const {sit,lift}=boarding(seconds,i,crew.length)
   if(sit<1){
    const dock=landing(dest,seed,role>=2)[1-role%2]!
    root.position.lerp(new T.Vector3(dock.x,dock.y,dock.z),1-sit)
    root.position.y+=lift
    root.quaternion.slerp(new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),seconds<10?0:Math.PI),1-sit)
   }
   if(visitor)visitor.ridePose(t+(role%2)*.45,inverse,sit)
   else{joints[role%2]=inverse;seated[role%2]=sit}
  })
 }
 return {board,clear,draw,seated,joints,count:()=>crew.length,formation:()=>!!second}
}
