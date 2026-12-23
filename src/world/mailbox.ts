import {span} from './harbor.ts'
import {houses} from './walk.ts'

// World units, beside the inner corner of each veranda. Leave room for
// the full 2.65-unit doorstep trigger and the first row of yard furniture.
export const mailPosts=([0,1] as const).map(owner=>({
 owner,x:houses[owner]!*span+(owner?-4.64:4.64),z:-4*span+3.75
}))

export function mailStop(owner:number){
 const post=mailPosts[owner]
 if(!post)throw new RangeError('Unknown mailbox')
 // Stand diagonally to keep the letter visible over the player's shoulder.
 return {x:post.x+(owner?1.2:-1.2),z:post.z+1.05}
}

export function mailboxAt(x:number,z:number):0|1|undefined{
 return mailPosts.find(p=>Math.hypot(x-p.x,z-p.z)<2)?.owner
}

export function mailboxBlocked(x:number,z:number){
 return mailPosts.some(p=>Math.hypot(x-p.x,z-p.z)<.93)
}
