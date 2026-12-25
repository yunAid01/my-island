import {gameIdentity} from './world-access.js'
import {huntSnapshot,strikeHunt} from './shared-monster-state.mjs'

// Deliberately not imported from any API route. Local-only transaction adapter:
// every attempt works on a fresh JSON snapshot; failed commits publish nothing.
export function localHuntPilot({store,secret,verify=gameIdentity,clock=Date.now,position}){
 function identity(header){
  if(process.env.VERCEL_ENV==='production')return null
  const actor=verify(header)
  return actor?{world:actor.member?.world??'kkuik',role:actor.player}:null
 }
 return {
  read(header,region,seed){
   const actor=identity(header);if(!actor)return null
   const row=store.load(actor.world);if(!row)return null
   const snapshot=huntSnapshot(row.state,actor,region,seed,clock());return snapshot?{...snapshot,revision:row.revision}:null
  },
  attack(header,body){
   const actor=identity(header);if(!actor)return {ok:false,error:'auth'}
   const now=clock()
   // Re-evaluate cooldown/generation after conflict, with the same signed actor
   // and server time. Never award before the durable commit is accepted.
   for(let attempt=0;attempt<4;attempt++){
    const row=store.load(actor.world);if(!row)return {ok:false,error:'world'}
    const next=structuredClone(row.state)
    let reply
    try{reply=strikeHunt(next,actor,body,position(actor,now),now,secret)}
    catch{return {ok:false,error:'rollback'}}
    if(!reply.ok)return reply
    if(reply.replayed)return {...reply,revision:row.revision}
    if(store.commit(actor.world,row.revision,next))return {...reply,revision:row.revision+1}
   }
   return {ok:false,error:'conflict'}
  }
 }
}
