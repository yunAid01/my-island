import {perform,stage} from '../../src/world/land/settlement.ts'
import {emptyFreeLedger,validFreeLedger,reconcileFreeLedger} from '../../src/world/farming/shared-free-ledger.ts'
import {emptyFixedGarden,validFixedGarden} from '../../src/world/farming/fixed-canonical.ts'
import {plotCenters} from '../../src/world/farming/fields.ts'
import {atWorkReach} from '../../src/world/forge/work-stance.ts'
import {safe,uuid} from '../account-hunt/state.mjs'
const obj=v=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype
export const exact=(v,keys)=>obj(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const ops=['dig','plant','water','harvest']
const eventOK=(e,c)=>exact(e,['generation','checkpoint','at','crop'])&&safe(e.generation)&&e.generation>0&&safe(e.checkpoint)&&e.checkpoint>0&&safe(e.at)&&
 (c.op==='harvest'?safe(e.crop)&&e.crop<4:e.crop===null)
export const commandOK=c=>obj(c)&&(c.op==='read'?exact(c,['op']):ops.includes(c.op)&&
 exact(c,c.op==='plant'?['op','index','revision','crop']:['op','index','revision'])&&safe(c.index)&&c.index<4&&safe(c.revision)&&
 (c.op!=='plant'||safe(c.crop)&&c.crop<4))
export const initial=seats=>({revision:0,plots:emptyFixedGarden().plots,
 ledgers:Array.from({length:seats},emptyFreeLedger),last:Array(seats).fill(null)})
export function validState(v,seats){
 return exact(v,['revision','plots','ledgers','last'])&&
 // Reuse fixed plot shape contract; the independently sized ledger has
 // canonical seats 0..capacity-1, never aliases the legacy player slots.
 validFixedGarden({revision:v.revision,plots:v.plots,ledgers:emptyFixedGarden().ledgers})&&
 Array.isArray(v.ledgers)&&v.ledgers.length===seats&&Object.keys(v.ledgers).length===seats&&v.ledgers.every(validFreeLedger)&&
 Array.isArray(v.last)&&v.last.length===seats&&Object.keys(v.last).length===seats&&v.last.every(l=>l===null||
 uuid(l.accountId)&&commandOK(l.command)&&l.command.op!=='read'&&l.command.revision<v.revision&&(exact(l,['accountId','command'])||exact(l,['accountId','command','event'])&&eventOK(l.event,l.command)))
}
export function sameCommand(a,b){return a.op===b.op&&a.index===b.index&&a.revision===b.revision&&a.crop===b.crop}
export const phases=(s,now)=>s.plots.map(p=>stage(p,now))
export function propose(s,a,c,profile,p,now){
 if(c.revision!==s.revision||!safe(s.revision+1)||!safe(now)||!p||p.region!=='home'||p.seed!==0)return null
 const [x,z]=plotCenters[c.index]
 if(!atWorkReach(p,{x,z},1.34))return null
 // Shovel is an ordinary owned baseline tool, water needs bought can;
 // existing harvest/plant domain has no special gear requirement.
 if(c.op==='dig'&&profile.tool!=='shovel'||c.op==='water'&&(!profile.home.can||profile.tool!=='can'))return null
 const next=structuredClone(s),ack=s.ledgers[a.role],ledger=next.ledgers[a.role]
 const home=structuredClone(profile.home),before=next.plots[c.index]
 if(c.op==='plant'&&!home.seeds?.[c.crop])return null
 // Existing pure settlement reducer decides phase/time/crop transition.
 const actionHome={...home,stock:[...home.stock],plots:structuredClone(next.plots)}
 if(!perform(actionHome,{type:c.op,i:c.index,crop:c.crop},now))return null
 next.plots=actionHome.plots
 if(c.op==='plant')ledger.seeds[c.crop]++
 if(c.op==='harvest')ledger.harvests[before.crop]++
 // Existing accounting reducer debits stock and credits canonical reward
 // only once. Preserve all the actor's *private* plots unchanged.
 if(!reconcileFreeLedger(home,ack,ledger))return null
 next.revision++;next.last[a.role]={accountId:a.accountId,command:structuredClone(c)}
 // Only the signed active account's checked checkpoint may supply event
 // provenance. Old sticky/legacy receipts remain accepted but silent.
 if(p.accountId===a.accountId&&p.worldId===a.worldId&&p.role===a.role&&p.nonce===a.nonce&&p.generation===a.generation&&safe(p.generation)&&p.generation>0&&safe(p.checkpointRevision)&&p.checkpointRevision>0)
  next.last[a.role].event={generation:p.generation,checkpoint:p.checkpointRevision,at:now,crop:c.op==='harvest'?before.crop:null}
 return validState(next,s.ledgers.length)?{state:next,home}:null
}
