// New worlds stay off in production until private realtime and migration gates pass.
import {saveKey,verifyProfile} from './profile-token.js'
import {verifyVisitor} from './guest-ticket.js'
import {verifyFour} from './four-worlds/token.js'
import {verifyWorldSession} from './world-membership.js'
export function worldPilotEnabled(){
 return process.env.ISLAND_WORLD_PILOT==='1'&&process.env.VERCEL_ENV!=='production'
}
export function gameIdentity(header,key=saveKey()){
 if(!key)return null
 const four=verifyFour(header,key)
 if(four)return {player:four.role,member:four}
 if(worldPilotEnabled()){
  const member=verifyWorldSession(header,key,process.env.VERCEL_ENV??'test')
  if(member)return {player:member.role,member}
 }
 const player=verifyProfile(header,key)??verifyVisitor(header,key)
 return player===null?null:{player,member:null}
}