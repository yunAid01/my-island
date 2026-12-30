import type {Pose} from '../../world/talk/pair.ts'
import {cityClear} from '../../world/city/city.ts'
import {peerMotion} from '../../world/social/peer-motion.ts'
import {travelPetVisitors} from '../../world/pets/travel-pet-visitors.ts'
import {selectedWorld} from '../online/island-storage.ts'
import type {friend} from '../people/friends.ts'
import {applyAvatar} from '../people/player-avatar.ts'
import {lookOf} from '../../world/wardrobe/hair.ts'
import {dressPlayer} from '../player-clothes.ts'

export function cityPeerVisitors(person:(role:number)=>ReturnType<typeof friend>){
 const motion=Array.from({length:5},()=>peerMotion())
 let present=0
 return (peers:readonly Pose[],role:number,t:number)=>{
  let next=0
  const owners=[]
  for(const p of peers){
   if(p.zone!=='travel'||!p.city||!cityClear(p.x,p.z)||p.role===role)continue
   const other=person(p.role),frame=motion[p.role]!(p,t,!(present&(1<<p.role)))
   next|=1<<p.role
   other.root.visible=true
   other.root.position.set(frame.x,.12,frame.z);other.root.rotation.y=frame.yaw
   applyAvatar(other.root,lookOf(p));dressPlayer(other.root,p.wearing,p.hat)
   other.animate(t,frame.step>.001?1:0,p.wave,frame.step)
   owners.push({root:other.root,pets:travelPetVisitors(p,selectedWorld())})
  }
  present=next
  return owners
 }
}
