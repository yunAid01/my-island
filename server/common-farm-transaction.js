import {pack,unpack} from './village-rows.js'
import {validProfile} from './profile-state.js'
import {emptySharedFreeField,proposeFreeField,validSharedFreeField,commonFarmObstacle,reconcileFreeLedger,emptyFixedGarden,validFixedGarden,proposeFixedGarden} from './common-farm-runtime.js'

// A verified identity is supplied by gameIdentity only; coordinates and balances
// are never taken from the client profile. Ledger acknowledgement is implicit:
// a field revision and the actor's resource changes commit in the same RPC.
export function commonScope(identity){
 const world=identity.member?.world??'kkuik',seat=identity.player
 const capacity=world==='hyoseon-hyerin'?3:4
 if(!['kkuik','gang-park-park-min','hyoseon-hyerin'].includes(world)||
   !Number.isInteger(seat)||seat<0||seat>=capacity||
   (identity.member&&identity.member.role!==seat))throw Error('Invalid common scope')
 return {world,seat,capacity,slot:seat%2}
}
export async function commonFarm(identity,command,storage,now=Date.now(),kind='free'){
 const {world,seat,capacity,slot}=commonScope(identity)
 if(kind!=='free'&&kind!=='fixed'||kind==='fixed'&&world!=='kkuik')throw Error('Invalid farm kind')
 const fixed=kind==='fixed',empty=fixed?emptyFixedGarden:emptySharedFreeField,valid=fixed?validFixedGarden:validSharedFreeField
 async function read(){
  const snapshot=await storage.read(identity)
  const field=snapshot.field.revision===0&&snapshot.field.state===null?empty(capacity):snapshot.field.state
  if(!valid(field)||field.revision!==snapshot.field.revision||field.ledgers.length!==capacity)throw Error('Invalid field')
  const village=unpack(slot,snapshot.profile,identity.member),record=seat<2?village.owner:village.visitor
  return {snapshot,field,village,record,view:{world,revision:field.revision,plots:field.plots,now,profileRevision:record.revision}}
 }
 const {snapshot,field,village,record,view}=await read()
 if(command.op==='read')return {changed:false,...view}
 if(!record.state||command.profileRevision!==record.revision||command.revision!==field.revision)return {changed:false,...view}
 const account={home:record.state.home,ack:field.ledgers[seat]}
 const homes=[village.owner.state?.home,village.visitor.state?.home].filter(Boolean)
 // Preview v1 sees both physical archives for new land. This read check does
 // not make concurrent private saves atomic; a guarded two-row RPC is still
 // required before enabling the feature for real accounts.
 if(!fixed&&(command.op==='dig'||command.op==='expand')&&storage.readOther){
  const other=await storage.readOther(identity)
  homes.push(...[other.owner.state?.home,other.visitor.state?.home].filter(Boolean))
 }
 const next=fixed?proposeFixedGarden(field,seat,command,account,now):proposeFreeField(field,seat,command,account,now,commonFarmObstacle(homes,command.region,command.seed))
 if(!next)return {changed:false,...view}
 if(!reconcileFreeLedger(record.state.home,account.ack,next.ledgers[seat]))throw Error('Invalid receipt')
 record.revision++
 if(!validProfile(record.state,slot))throw Error('Invalid profile after crop operation')
 const state=pack(slot,village,snapshot.profile.revision+1,identity.member)
 const reply=await storage.write(identity,{expectedField:field.revision,newField:next,
  expectedProfile:snapshot.profile.revision,newProfile:state})
 // A losing CAS still observes the winning state, not its stale pre-write row.
 if(reply.conflict)return {changed:false,...(await read()).view}
 if(reply.revision!==next.revision||reply.profileRevision!==snapshot.profile.revision+1)throw Error('Incomplete write')
 return {changed:true,world,revision:next.revision,plots:next.plots,now,profileRevision:record.revision,home:record.state.home}
}
