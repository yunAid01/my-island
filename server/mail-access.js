import {createHash,timingSafeEqual} from 'node:crypto'
import {guestPassword} from './guest-ticket.js'
const digest=value=>createHash('sha256').update(value).digest()
const seats=[0,1,2,3]
// Preview-only experiment. Existing production login and mail remain intact.
// Separate world invitations already bind their own role and world; legacy
// shared game passwords do not prove the individual user's mail identity.
export function mailProofStatus(identity,header){
 if(process.env.VERCEL_ENV==='production'||process.env.ISLAND_PRIVATE_MAIL_PILOT!=='1'||identity.member)return 200
 const codes=seats.map(seat=>process.env['ISLAND_MAIL_PIN_'+seat])
 const gameSecrets=[process.env.ISLAND_PASS,guestPassword()]
 if(codes.some(code=>typeof code!=='string'||code.length<32||code.length>128||gameSecrets.includes(code))||
   new Set(codes).size!==seats.length)return 503
 if(typeof header!=='string'||header.length>128)return 403
 const expected=codes[identity.player]
 if(!expected||!timingSafeEqual(digest(header),digest(expected)))return 403
 return 200
}
export function canPairPost(identity){
 return !identity.member&&(identity.player===0||identity.player===1)
}
// Non-couple pilot profiles might contain old experimental private post.
// Never expose that body, but retain it if the player saves unrelated state.
export function projectProfile(record,identity){
 if(canPairPost(identity)||!record.state||!Object.hasOwn(record.state,'post'))return {revision:record.revision,state:record.state}
 const state={...record.state};delete state.post
 return {revision:record.revision,state}
}
export function preserveHiddenPost(previous,next,identity){
 if(!canPairPost(identity)&&identity.member&&identity.player<2&&previous?.post)return {...next,post:previous.post}
 return next
}
