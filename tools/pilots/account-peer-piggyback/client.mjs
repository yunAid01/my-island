// Observation-only scheduler, deliberately not wired to gameplay or public transport.
const positive=n=>Number.isSafeInteger(n)&&n>0
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const zones=new Set(['home','lava','sky','ice','amazon','deep','desert','squirrel','moon'])
export function piggybackObserver({ticket,lease,clock=Date.now}){
 const match=v=>v?.worldId===ticket.worldId&&v.role===ticket.role&&v.generation===ticket.generation
 const live=()=>{const l=lease(),now=clock();return match(l)&&l.until>now&&ticket.expires>now?l:null}
 let cached=null,valid=false,seen=new Map(),next=0,latest=0,lastPoll=-Infinity,pending=new Map(),closed=false
 const fresh=()=>!closed&&valid&&live()&&cached&&cached.until>clock()&&cached.until<=live().until?structuredClone(cached):null
 // Request correlation belongs to the trusted local port invocation, never
 // to an untrusted identifier echoed by the server.
 function begin(kind,sequence){
  if(closed||!live()||!['batch','read'].includes(kind)||kind==='batch'&&!positive(sequence))return null
  const id=++next;latest=id;pending.clear()
  pending.set(id,{kind,sequence,started:clock()})
  if(kind==='read')lastPoll=clock()
  return id
 }
 function settle(id,reply){
  const p=pending.get(id)
  if(closed||!p||id!==latest)return false
  pending.delete(id)
  const now=clock(),l=live(),v=p.kind==='batch'?reply?.observation:reply?.data
  if(p.kind==='batch'&&reply?.data?.replayed===true)return false
  // A failed latest observation removes authority, but does not erase the last visual.
  valid=false
  if(!l||reply?.status!==200||p.kind==='batch'&&(reply.data?.replayed!==false||reply.data?.nextSequence!==p.sequence+1))return false
  if(!exact(v,['worldId','role','generation','capacity','until','peers'])||!match(v)||v.capacity!==l.capacity||
   !positive(v.until)||v.until<=now||v.until>Math.min(now+2000,l.until,ticket.expires)||!Array.isArray(v.peers)||v.peers.length>=v.capacity||
   new Set(v.peers.map(x=>x?.role)).size!==v.peers.length)return false
  const deadline=Math.min(v.until,p.started+2000)
  if(deadline<=now)return false
  for(const x of v.peers){
   const b=x?.body,o=seen.get(x?.role)
   if(!exact(x,['role','generation','serial','body'])||!Number.isInteger(x.role)||x.role<0||x.role>=l.capacity||x.role===ticket.role||
    !positive(x.generation)||!positive(x.serial)||!exact(b,['zone','seed','x','y','z','yaw','wave','action','age'])||
    !zones.has(b.zone)||b.seed!==0||![b.x,b.y,b.z,b.yaw].every(Number.isFinite)||b.wave!==false||b.action!==''||b.age!==0||
    o&&(x.generation<o.generation||x.generation===o.generation&&(x.serial<o.serial||x.serial===o.serial&&JSON.stringify(b)!==JSON.stringify(o.body))))return false
  }
  for(const x of v.peers)seen.set(x.role,x)
  cached={...structuredClone(v),until:deadline};valid=true
  return true
 }
 function shouldRead(hidden=false){
  const now=clock()
  // Don't wait indefinitely for a slow batch; keep independent read recovery,
  // at existing >=1s interval. A final 1200ms guard covers nominal 1.1s check.
  return !hidden&&!closed&&!!live()&&now-lastPoll>=1000&&(!fresh()||cached.until-now<1200)
 }
 function display(){
  if(closed||!live()||!cached)return {kind:'unavailable',visual:[]}
  const v=fresh()
  if(v)return {kind:'confirmed',visual:v.peers}
  // Stale display must be explicitly labelled; it contains frozen positions
  // only, no peer action or authority, and is never the confirmed projection.
  return {kind:'stale',visual:cached.peers.map(({role,body:{zone,x,y,z,yaw}})=>({role,zone,x,y,z,yaw}))}
 }
 return {begin,settle,shouldRead,current:fresh,display,stop:()=>{closed=true;pending.clear();seen.clear();cached=null}}
}
