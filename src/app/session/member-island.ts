import {mainHomes} from '../../world/homes/main-homes.ts'
import {memberAt,memberCount,memberWorld} from '../../world/homes/house-lots.ts'
import {resumeOnMap,type Spot} from '../../world/talk/resume.ts'
import {worldNames} from '../../render/online/island-storage.ts'

// Coming in to one of the four worlds always starts at one's own front door.
// Elsewhere the saved place is used, as before.
export function startSpot(saved:Spot,seat:number,guest:boolean,role:number):Spot{
 const home=memberWorld()&&mainHomes[role]
 return home?{zone:'home',seed:0,x:home.door.x,z:home.door.z,yaw:0}:resumeOnMap(saved,seat,guest)
}
// Members play themselves here, so no resident with a member's face walks about.
export function enrolMembers(residents:{setWorldRoster:(value:unknown)=>boolean}){
 const worldId=memberWorld()
 if(!worldId)return false
 const members=Array.from({length:memberCount()},(_,role)=>({accountId:memberAt(role)!,role}))
 return residents.setWorldRoster({worldId,capacity:members.length,members,activeRoles:members.map(m=>m.role)})
}
// How many of the island are here, not just whether the next seat is.
export function memberLine(role:number,live:{ready:()=>boolean,others:()=>readonly unknown[]}){
 if(memberWorld())return worldNames[role]+' · '+(live.ready()?(1+live.others().length)+' / '+memberCount()+'명':'연결 중…')
}
