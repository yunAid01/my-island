import {homeLots} from './community.ts'
import {span} from './harbor.ts'
import {houses} from './walk.ts'

// Addresses use the island-wide role, independent of the two local player seats.
export const mailNames=['윤꾸익','박꾸익','효선','혜린'] as const

// World units, beside the inner corner of each veranda. Leave room for
// the full 2.65-unit doorstep trigger and the first row of yard furniture.
export const mailPosts=([0,1] as const).map(owner=>({
 owner,x:houses[owner]!*span+(owner?-4.64:4.64),z:-4*span+3.75
}))

// Tuck the guest posts between cottages. Bring the lilac post closer to the
// lane so the red roof does not obscure its plaque from the walking camera.
const [roseX,roseZ]=homeLots[3], [lilacX,lilacZ]=homeLots[4]
export const allMailPosts=[
 ...mailPosts,
 {owner:2 as const,x:roseX-3.43,z:roseZ+2.37},
 {owner:3 as const,x:lilacX+3.5,z:lilacZ+3.7}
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
