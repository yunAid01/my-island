import {avatars} from './avatar.ts'
import {homeLots} from './community.ts'
import {span} from './harbor.ts'
import {mainLook,mainRole,residents} from './neighbors.ts'
import {houses} from './walk.ts'

function home(role:number,name:string,x:number,z:number,roof:number){
 const small=role>=2
 return {role,name,x,z,roof,angle:(x<0?1:-1)*(small?.15:.16),
  door:{x,z:z+(small?2.63:4.91)}}
}
// The saved seat stays relative to each pair. Map it to an island-wide address
// only at the boundary where the real door, mailbox and construction are drawn.
export const mainHomes=[
 home(0,'윤꾸익',houses[0]!*span,-4*span,0xe35b44),
 home(1,'박꾸익',houses[1]!*span,-4*span,0x269a90),
 ...avatars.map(id=>{
  const [x,z]=homeLots[residents.findIndex(([first])=>first!.id===id)]!
  return home(mainRole(id)!,mainLook(id).name,x,z,id==='hyoseon'?0xf34d90:0x9bd746)
 })
]
export function atHomeDoor(role:number,x:number,z:number){
 const house=mainHomes[role]!
 if(role<2)return Math.hypot(x-house.x,z-house.z-4.45)<2.65
 const step=z-house.z
 return Math.abs(x-house.x)<1.35&&step>1.41&&step<3.65
}
