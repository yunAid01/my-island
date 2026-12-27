// Isolated local adapter. No HTTP route, provider calls, or deployment flags.
const same=(a,b)=>a&&b&&['accountId','worldId','role','nonce','generation'].every(k=>a[k]===b[k])
export function peerBatchAck({movement,peers,verify,clock=Date.now}){
 return async(header,command)=>{
  const a=verify(header,clock())
  const r=await movement(header,command)
  if(!a||command?.op!=='batch'||r.status!==200||r.data?.replayed!==false||
     r.data.nextSequence!==command.sequence+1||!same(a,verify(header,clock())))return r
  // The peer projection validates the signed caller's active SQL session.
  // The additional RPC is read-only; an observation failure never converts
  // an already committed movement into a false failed write or replay.
  let snapshot=null
  try{
   const p=await peers(header,{op:'account-peers'})
   if(p.status===200&&same(a,verify(header,clock()))&&p.data.worldId===a.worldId&&p.data.role===a.role&&
      p.data.generation===a.generation&&p.data.until>clock()&&p.data.until<=a.expires)snapshot=p.data
  }catch{}
  return {...r,observation:snapshot}
 }
}
