import {mainHomes} from '../homes/main-homes.ts'
import {memberCount,memberWorld} from '../homes/house-lots.ts'

// Addresses use the island-wide role, independent of the two local player seats.
export const mailNames=['윤꾸익','박꾸익','효선','혜린'] as const

// World units, beside the inner corner of each veranda. Leave room for
// the full 2.65-unit doorstep trigger and the first row of yard furniture.
type Owner=0|1|2|3|4
const postOf=(owner:Owner)=>{
 const h=mainHomes[owner]!
 return {owner,x:h.x+(owner%2?-4.64:4.64),y:h.y,z:h.z+3.75}
}
export const allMailPosts:ReturnType<typeof postOf>[]=([0,1,2,3] as const).map(postOf)
// Each member of the four worlds has a box, and an empty lot has none.
export function selectMailPosts(){
 const count=memberWorld()?memberCount():4
 allMailPosts.splice(0,allMailPosts.length,...([0,1,2,3,4] as const).slice(0,count).map(postOf))
}
export const mailPosts=allMailPosts.slice(0,2) as {owner:0|1,x:number,y:number,z:number}[]

export function mailStop(owner:number){
 const post=allMailPosts[owner]
 if(!Number.isInteger(owner)||!post)throw new RangeError('Unknown mailbox')
 return {x:post.x+(owner%2?1.2:-1.2),z:post.z+1.05}
}

export function mailboxAt(x:number,z:number,full?:false):0|1|undefined
export function mailboxAt(x:number,z:number,full:boolean):Owner|undefined
export function mailboxAt(x:number,z:number,full=false){
 return (full?allMailPosts:mailPosts).find(p=>Math.hypot(x-p.x,z-p.z)<2)?.owner
}

// The boxes change with the world that is entered, so look at them as they are now.
export function mailboxBlocked(x:number,z:number,full=false){
 for(const p of full?allMailPosts:mailPosts){
  const u=x-p.x,v=z-p.z
  if(u*u+v*v<.93*.93)return true
 }
 return false
}
