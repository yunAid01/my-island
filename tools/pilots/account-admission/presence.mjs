import {membership,worlds} from './catalog.mjs'
import {readPublicBody} from './public-pose.mjs'
import {poseActionKey} from '../../../src/world/pose-budget.ts'

export const presenceLeaseMs=45_000
export const presencePoseMs=8500
export const presenceMovingMs=500,presenceActionMs=90
// In-memory SYNTHETIC simulator. No HTTP/WS route, no real accounts, no game
// activation, no DB fetch. Admission verifies the local1 HMAC token.
export function syntheticPresence(admission,{clock=Date.now}={}){
 if(process.env.VERCEL_ENV==='production')throw Error('Local-only presence prototype')
 if(typeof admission?.verify!=='function')throw Error('Synthetic admission is required')
 const leases=new Map(),generations=new Map(),retired=new Map()
 const key=m=>m.worldId+'/'+m.role
 const validClock=now=>Number.isSafeInteger(now)&&now>=0&&Number.isSafeInteger(now+presenceLeaseMs)
 function actor(header,now){
  if(!validClock(now))return null
  const m=admission.verify(header),canonical=membership(m?.worldId,m?.accountId)
  if(!canonical||canonical.role!==m.role||m.expires<=now||!Number.isSafeInteger(m.expires)||
   typeof m.nonce!=='string'||!(/^[a-f0-9-]{36}$/).test(m.nonce))return null
  for(const [nonce,until] of retired)if(until<=now)retired.delete(nonce)
  if(retired.has(m.nonce))return null
  return {...canonical,nonce:m.nonce,expires:m.expires}
 }
 function current(m,now){
  const k=key(m),l=leases.get(k)
  if(l&&l.until<=now){
   leases.delete(k);if(l.expires>now)retired.set(l.nonce,l.expires);return null
  }
  return l??null
 }
 function active(m,now){
  const l=m&&current(m,now)
  return l?.nonce===m?.nonce?l:null
 }
 function receipt(m,l){
  return {worldId:m.worldId,role:m.role,capacity:worlds[m.worldId].members.length,generation:l.generation,until:l.until}
 }
 return {
  claim(header){
   const now=clock(),m=actor(header,now)
   if(!m)return null
   const k=key(m),l=current(m,now)
   if(retired.has(m.nonce)||l&&l.nonce!==m.nonce)return null
   if(l){l.until=Math.min(m.expires,now+presenceLeaseMs);return receipt(m,l)}
   const generation=(generations.get(k)??0)+1
   if(!Number.isSafeInteger(generation))return null
   generations.set(k,generation)
   const next={nonce:m.nonce,expires:m.expires,generation,until:Math.min(m.expires,now+presenceLeaseMs),serial:0,pose:null,received:0}
   leases.set(k,next)
   return receipt(m,next)
  },
  renew(header){
   const now=clock(),m=actor(header,now),l=active(m,now)
   if(!l)return null
   l.until=Math.min(m.expires,now+presenceLeaseMs)
   return receipt(m,l)
  },
  release(header){
   const now=clock(),m=actor(header,now),l=active(m,now)
   if(!l)return false
   retired.set(l.nonce,l.expires)
   return leases.delete(key(m))
  },
  publish(header,packet){
   const now=clock(),m=actor(header,now),l=active(m,now)
   if(!l||!packet||Object.getPrototypeOf(packet)!==Object.prototype||
    Object.keys(packet).length!==2||!Object.hasOwn(packet,'serial')||!Object.hasOwn(packet,'body')||
    !Number.isSafeInteger(packet.serial)||packet.serial<=l.serial)return false
   const body=readPublicBody(packet.body)
   if(!body)return false
   const action=poseActionKey(body)
   if(l.pose&&now-l.received<(poseActionKey(l.pose)===action?presenceMovingMs:presenceActionMs))return false
   // Commit serial only after payload validation, not on rejected input.
   l.serial=packet.serial;l.pose=body;l.received=now
   return true
  },
  snapshot(header){
   const now=clock(),m=actor(header,now),l=active(m,now)
   if(!l)return null
   const peers=[]
   for(let role=0;role<worlds[m.worldId].members.length;role++){
    if(role===m.role)continue
    const p=current({worldId:m.worldId,role},now)
    if(!p?.pose||now-p.received>presencePoseMs)continue
    peers.push({role,generation:p.generation,serial:p.serial,body:structuredClone(p.pose)})
   }
   return {...receipt(m,l),peers}
  }
 }
}
// Fanout counts one send plus all peer deliveries. Not measured hosted traffic.
export function syntheticPoseTraffic(occupancies,interval=500){
 if(!Array.isArray(occupancies)||occupancies.length!==Object.values(worlds).length||
    !Number.isFinite(interval)||interval<1||occupancies.some((n,i)=>!Number.isInteger(n)||n<0||n>Object.values(worlds)[i].members.length))return null
 return occupancies.reduce((sum,n)=>sum+n*n*1000/interval,0)
}
