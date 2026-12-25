// Mint only a short-lived, authenticated, world-scoped Realtime JWT after
// atomic lease claim/renew. No legacy channels or privileged role are granted.
import {createHmac} from 'node:crypto'
import {isPilotWorld,validWorldSeat} from './world-membership.js'
export function worldTopic(env,world){
 if(!['test','preview','production'].includes(env)||!isPilotWorld(world))return null
 return 'island-world:'+env+':'+world
}
export function realtimeTicket(secret,env,member,now=Date.now()){
 if(typeof secret!=='string'||secret.length<32||!member||!validWorldSeat(member.world,member.role)||
  typeof member.session!=='string'||!/^[0-9a-f-]{36}$/.test(member.session)||!Number.isSafeInteger(now))return null
 const topic=worldTopic(env,member.world)
 if(!topic)return null
 const iat=Math.floor(now/1000),exp=iat+30
 const encode=v=>Buffer.from(JSON.stringify(v)).toString('base64url')
 const encoded=encode({alg:'HS256',typ:'JWT'})+'.'+encode({role:'authenticated',aud:'authenticated',sub:member.session,iat,exp,world_env:env,world_id:member.world,world_seat:member.role})
 return {topic,token:encoded+'.'+createHmac('sha256',secret).update(encoded).digest('base64url'),expires:exp*1000}
}