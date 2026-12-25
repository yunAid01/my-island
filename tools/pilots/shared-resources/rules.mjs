// Local pilot contract: canonical catalog is server-owned, not a client value.
export const regrowth={flower:900000,mushroom:900000,tree:3600000}
export const regions=['home','lava','sky','ice','amazon','deep','desert','squirrel','moon']
const safe=n=>Number.isSafeInteger(n)&&n>=0
const rewardNames=['wood','miles','flower','mushroom',...regions.slice(1)]
export const ledger=()=>Object.fromEntries(rewardNames.map(k=>[k,0]))
export const capacity=1024
export const byteBudget=96*1024
export function catalog(sites){
 if(!Array.isArray(sites)||sites.length>capacity)throw Error('Invalid catalog size')
 const entries=new Map()
 for(const s of sites){
  if(!regions.includes(s.region)||!safe(s.seed)||!safe(s.slot)||s.slot>=capacity||
   !Object.hasOwn(regrowth,s.kind)||!Number.isFinite(s.x+s.z)||s.region==='home'&&s.seed!==0||
   s.region!=='home'&&s.kind!=='tree')throw Error('Invalid resource site')
  const id=[s.region,s.seed,s.kind,s.slot].join(':')
  if(entries.has(id))throw Error('Duplicate resource site')
  entries.set(id,Object.freeze({...s,id}))
 }
 return entries
}
export function fresh(capacity,sites){
 if(!Number.isInteger(capacity)||capacity<1||capacity>4)throw Error('Invalid seats')
 return {revision:0,resources:Object.fromEntries([...sites.keys()].map(id=>[id,{generation:0,until:0}])),
  receipts:Array.from({length:capacity},ledger)}
}
const known=(v,keys)=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
export function valid(state,sites,seats){
 return Buffer.byteLength(JSON.stringify(state))<=byteBudget&&known(state,['revision','resources','receipts'])&&safe(state.revision)&&known(state.resources,[...sites.keys()])&&
 Object.values(state.resources).every(v=>known(v,['generation','until'])&&safe(v.generation)&&safe(v.until)&&v.generation<=state.revision)&&
 Array.isArray(state.receipts)&&state.receipts.length===seats&&state.receipts.every(v=>known(v,rewardNames)&&Object.values(v).every(safe))
}
export function propose(state,sites,seat,command,account,now){
 if(!safe(now)||!safe(seat)||seat>=state.receipts.length||
 !known(command,['op','id','generation'])||command.op!=='take'||!safe(command.generation)||typeof command.id!=='string')return null
 const site=sites.get(command.id),resource=state.resources[command.id]
 if(!site||!resource||resource.generation!==command.generation||resource.until>now||
 !account?.pose||account.pose.region!==site.region||account.pose.seed!==site.seed||
 !Number.isFinite(account.pose.x+account.pose.z)||Math.hypot(account.pose.x-site.x,account.pose.z-site.z)>(site.kind==='tree'?2.04:1.85)||
 site.kind==='tree'&&!account.home.axe)return null
 const next=structuredClone(state),receipt=next.receipts[seat]
 next.revision++;next.resources[site.id]={generation:resource.generation+1,until:now+regrowth[site.kind]}
 if(site.kind==='tree'){receipt.wood+=3;receipt.miles+=30;if(site.region!=='home')receipt[site.region]++}
 else receipt[site.kind]++
 return valid(next,sites,state.receipts.length)?next:null
}
// Receipts and acknowledgement travel together with the profile revision. A
// retry or a stale reply must never produce a second reward.
export function redeem(home,ack,receipt){
 if(!known(ack,rewardNames)||!known(receipt,rewardNames)||!rewardNames.every(k=>safe(ack[k])&&safe(receipt[k])&&receipt[k]>=ack[k]))return null
 const next=structuredClone(home),delta=k=>receipt[k]-ack[k]
 next.wood+=delta('wood');next.miles+=delta('miles')
 const forage=next.forage??={flower:0,mushroom:0,timber:Array(8).fill(0),picked:{}}
 forage.flower+=delta('flower');forage.mushroom+=delta('mushroom')
 regions.slice(1).forEach((k,i)=>forage.timber[i]+=delta(k))
 if(![next.wood,next.miles,forage.flower,forage.mushroom,...forage.timber].every(safe))return null
 return {home:next,ack:structuredClone(receipt)}
}
