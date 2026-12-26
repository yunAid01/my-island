// Local-only broker: explicit shared budget and acknowledged peer event queue.
// No provider traffic or hosted credentials. Essential delivery needs an ACK
// per active receiver, not just a successful publish followed by a snapshot.
export function localWorldTransport(presence,{now=Date.now,limit,identity}={}){
 if(process.env.VERCEL_ENV==='production')throw Error('Preview only')
 let tokens=0,last=now(),remaining=limit?.monthly??0
 const windows=new Map(),accepted=new Map(),delivery=new Map()
 function spend(n,essential){
  if(!limit||!Number.isFinite(limit.rate)||limit.rate<=0||limit.rate>35||!Number.isFinite(limit.capacity)||limit.capacity>75-limit.rate||limit.capacity<=0)return false
  const time=now()
  tokens=Math.min(limit.capacity,tokens+(time-last)*limit.rate/1000);last=time
  if(remaining<n||tokens<n+(essential?0:15))return false
  tokens-=n;remaining-=n;return true
 }
 const claim=header=>{
  const account=identity?.(header)
  if(!account||[...windows].some(([key])=>key!==header&&identity(key)===account&&snapshot(key)))return null
  const lease=presence.claim(header)
  if(!lease)return null
  windows.set(header,lease);return lease
 }
 const snapshot=header=>presence.snapshot(header)
 function publish(header,packet,essential){
  const lease=windows.get(header)
  if(!lease||!snapshot(header))return 'blocked'
  const previous=accepted.get(header)
  // Lost ACK retry: same serial and content only; never rebroadcast.
  if(previous?.serial===packet.serial)return JSON.stringify(previous.packet)===JSON.stringify(packet)?'accepted':'blocked'
  const receivers=[...windows].filter(([key,l])=>key!==header&&l.worldId===lease.worldId&&snapshot(key))
  const cost=1+receivers.length
  if(essential&&receivers.some(([key])=>(delivery.get(key)?.length??0)>=24))return 'blocked'
  if(remaining<cost||!limit)return 'blocked'
  if(!spend(cost,essential))return 'retry'
  if(!presence.publish(header,packet))return 'retry'
  accepted.set(header,{serial:packet.serial,packet:structuredClone(packet)})
  if(essential)for(const [key] of receivers){
   const queue=delivery.get(key)??[]
   queue.push({...structuredClone(packet),role:lease.role,generation:lease.generation})
   delivery.set(key,queue)
  }
  return 'accepted'
 }
 function release(header){
  windows.delete(header);accepted.delete(header);delivery.delete(header);return presence.release(header)
 }
 return {claim,snapshot,publish,release,renew:header=>presence.renew(header),
  pending:header=>structuredClone(delivery.get(header)??[]),
  ack(header,peer){if(!snapshot(header))return false;const queue=delivery.get(header)??[]
   const index=queue.findIndex(p=>p.role===peer.role&&p.generation===peer.generation&&p.serial===peer.serial)
   if(index<0)return false
   queue.splice(index,1);return true},
  remaining:()=>remaining}
}
