import {mainHomes} from './main-homes.ts'
import {span} from './harbor.ts'
import {houses} from './walk.ts'

// Addresses use the island-wide role, independent of the two local player seats.
export const mailNames=['윤꾸익','박꾸익','효선','혜린'] as const

// World units, beside the inner corner of each veranda. Leave room for
// the full 2.65-unit doorstep trigger and the first row of yard furniture.
export const mailPosts=([0,1] as const).map(owner=>({
 owner,x:houses[owner]!*span+(owner?-4.64:4.64),z:-4*span+3.75
}))

// Place both guest posts on the verge, clear of the new through lane.
const rose=mainHomes[2]!,lime=mainHomes[3]!
export const allMailPosts=[
 ...mailPosts,
 {owner:2 as const,x:rose.x-3.365,z:rose.z+2.37},
 {owner:3 as const,x:lime.x+3.365,z:lime.z+2.37}
]

export function mailStop(owner:number){
 const post=allMailPosts[owner]
 if(!Number.isInteger(owner)||!post)throw new RangeError('Unknown mailbox')
 // Stand diagonally to keep the letter visible over the player's shoulder.
 if(owner>=2)return {x:post.x-.8,z:post.z+1.6}
 return {x:post.x+(owner?1.2:-1.2),z:post.z+1.05}
}

export function mailboxAt(x:number,z:number,full?:false):0|1|undefined
export function mailboxAt(x:number,z:number,full:boolean):0|1|2|3|undefined
export function mailboxAt(x:number,z:number,full=false){
 return (full?allMailPosts:mailPosts).find(p=>Math.hypot(x-p.x,z-p.z)<2)?.owner
}

export function mailboxBlocked(x:number,z:number,full=false){
 return (full?allMailPosts:mailPosts).some(p=>Math.hypot(x-p.x,z-p.z)<.93)
}
