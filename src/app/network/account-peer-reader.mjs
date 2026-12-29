// Bounded observation-only client; not a publisher or a gameplay adapter.
// Only the authenticated server checkpoint projection may create a peer.
import {validPublicFarmField} from '../../world/farming/account-public-field.ts'
import {workDuration} from '../../world/farming/farm-motion.ts'
import {validAccountTicket} from '../session/account-preview-session.ts'
const exact=(v,k)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===k.length&&k.every(x=>Object.hasOwn(v,x))
const positive=n=>Number.isSafeInteger(n)&&n>0
const zones=new Set(['home','lava','sky','ice','amazon','deep','desert','squirrel','moon'])
export function accountPeerReader(ticket,{lease,send=fetch,clock=Date.now,farmEvents=false}){
 if(!validAccountTicket(ticket,clock())||typeof lease!=='function')throw Error('Invalid snapshot session')
 const scope={worldId:ticket.worldId,role:ticket.role,generation:ticket.generation}
 let last=-Infinity,cached=null,busy=false,closed=false
 const observed=new Map(),queued=[]
 const resetEvents=()=>{observed.clear();queued.length=0}
 const seen=new Map(),match=v=>v?.worldId===scope.worldId&&v.role===scope.role&&v.generation===scope.generation
 const live=()=>{const l=lease();return !closed&&validAccountTicket(ticket,clock())&&match(l)&&l.until>clock()?l:null}
 function current(){
  const l=live()
  if(!l||!cached||cached.until<=clock()||cached.until>l.until){cached=null;resetEvents();return null}
  return structuredClone(cached)
 }
 async function readOnce(){
  const l=live(),now=clock()
  if(!l){cached=null;resetEvents();return null}
  if(cached&&cached.until<=now){cached=null;resetEvents()}
  if(busy||now-last<1000)return current()
  busy=true;last=now
  try{
   const r=await send('/api/world',{method:'POST',headers:{Authorization:'Bearer '+ticket.token,'Content-Type':'application/json'},body:'{"op":"account-peers"}',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(3500)})
   if(!r.ok||!live())throw Error('Peer snapshot denied')
   const v=await r.json(),t=clock(),currentLease=live()
   if(!currentLease||!exact(v,['worldId','role','generation','capacity','until','peers',...(farmEvents?['farmEvents','farmField']:[])])||!match(v)||v.capacity!==currentLease.capacity||!positive(v.until)||v.until>Math.min(currentLease.until,t+2000)||!Array.isArray(v.peers)||v.peers.length>=v.capacity||new Set(v.peers.map(p=>p?.role)).size!==v.peers.length)throw Error('Invalid peer snapshot')
   for(const p of v.peers){
    const b=p?.body,old=seen.get(p?.role)
    if(!exact(p,['role','generation','serial','body'])||!Number.isInteger(p.role)||p.role<0||p.role>=v.capacity||p.role===scope.role||!positive(p.generation)||!positive(p.serial)||
       !exact(b,['zone','seed','x','y','z','yaw','wave','action','age'])||!zones.has(b.zone)||b.seed!==0||![b.x,b.y,b.z,b.yaw].every(Number.isFinite)||b.wave!==false||b.action!==''||b.age!==0||
       old&&(p.generation<old.generation||p.generation===old.generation&&(p.serial<old.serial||p.serial===old.serial&&JSON.stringify(b)!==JSON.stringify(old.body))))throw Error('Invalid peer checkpoint')
   }
   if(v.until<=t){
    cached=null;resetEvents()
    // Valid when requested but expired during delivery. Never install it,
    // advance the serial or replay events. The caller owns the read budget.
    return !farmEvents&&v.until>now&&t-now>=1000?false:null
   }
   if(farmEvents){
    const events=v.farmEvents
    if(!validPublicFarmField(v.farmField)||cached?.farmField&&v.farmField.revision<cached.farmField.revision||!Array.isArray(events)||events.length>v.peers.length||new Set(events.map(e=>e?.role)).size!==events.length)throw Error('Invalid farm peer events')
    for(const e of events){
     const p=v.peers.find(p=>p.role===e?.role)
     if(!exact(e,['role','generation','revision','serial','action','crop','ageMs'])||!p||p.generation!==e.generation||p.serial!==e.serial||!positive(e.revision)||e.revision>v.farmField.revision||
      !['dig','plant','water','harvest'].includes(e.action)||!Number.isSafeInteger(e.ageMs)||e.ageMs<0||e.ageMs>=workDuration(e.action)*1000||
      (e.action==='harvest'? !Number.isInteger(e.crop)||e.crop<0||e.crop>3:e.crop!==null))throw Error('Invalid farm action')
    }
    const next=new Map()
    for(const p of v.peers){
     const old=observed.get(p.role),event=events.find(e=>e.role===p.role),continuing=old?.generation===p.generation
     if(event&&continuing&&event.revision>old.revision){
      if(queued.length>=24)throw Error('Farm event queue overflow')
      const tool=event.action==='water'?'can':event.action==='dig'||event.action==='plant'?'shovel':undefined
      queued.push({role:p.role,generation:p.generation,serial:event.revision,body:{...p.body,action:event.action,age:event.ageMs/1000,...(tool?{tool}:{}),...(event.crop===null?{}:{crop:event.crop})}})
     }
     // New/reappearing lease is a baseline, not an event playback.
     next.set(p.role,{generation:p.generation,revision:Math.max(continuing?old.revision:0,event?.revision??0)})
    }
    observed.clear();for(const [role,value] of next)observed.set(role,value)
   }
   for(const p of v.peers)seen.set(p.role,p)
   const positions={...v};delete positions.farmEvents;cached=structuredClone(positions);return current()
  }catch{cached=null;resetEvents();return null}finally{busy=false}
 }
 async function read(reserveFresh){
  const v=await readOnce()
  if(v!==false)return v
  if(!live()||typeof reserveFresh!=='function'||reserveFresh()!==true)return null
  return await readOnce()||null
 }
 return {read,current,drainFarmEvents:()=>current()?queued.splice(0):[],stop:()=>{closed=true;cached=null;seen.clear();resetEvents()}}
}
