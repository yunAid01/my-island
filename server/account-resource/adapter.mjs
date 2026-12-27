import {randomUUID} from 'node:crypto'
import {commitSpatial} from '../account-movement/spatial-commit.mjs'
import frozen from '../resource-catalog-v1.json' with {type:'json'}
import {catalog,fresh,ledger,valid,propose,redeem} from '../resource-rules.js'
import {joinAccountProfile,splitAccountProfile,accountWireSlot} from '../account-profile-fields.js'
import {capacities,safe,uuid,validActor} from '../account-hunt/state.mjs'

const sites=catalog(frozen.sites),obj=v=>v!==null&&typeof v==='object'&&Object.getPrototypeOf(v)===Object.prototype
const exact=(v,keys)=>obj(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const fail=(status,error)=>({status,data:{error}})
const record=r=>obj(r)&&safe(r.revision)&&obj(r.state)
const same=(a,b)=>a&&b&&a.accountId===b.accountId&&a.worldId===b.worldId&&a.role===b.role&&a.nonce===b.nonce&&a.generation===b.generation
function initial(seats){
 const state=fresh(Math.min(4,seats),sites)
 if(seats===5)state.receipts.push(ledger())
 return {state,last:Array(seats).fill(null)}
}
function validState(v,seats){
 return exact(v,['state','last'])&&valid(v.state,sites,seats)&&Array.isArray(v.last)&&v.last.length===seats&&
 v.last.every(l=>l===null||exact(l,['accountId','id','generation'])&&uuid(l.accountId)&&sites.has(l.id)&&safe(l.generation)&&l.generation<v.state.resources[l.id].generation)
}
const commandOK=c=>obj(c)&&sites.has(c.id)&&(c.op==='read'?exact(c,['op','id']):c.op==='take'&&exact(c,['op','id','generation'])&&safe(c.generation))
// Disabled standalone account domain. Shared cooldown and personal assets
// commit together using existing nonce-bound SQL; never writes private estate.
export function accountResourcePilot({verify,rpc,position,clock=Date.now,env=process.env}){
 if([verify,rpc,position,clock].some(v=>typeof v!=='function'))throw Error('Missing authority dependencies')
 return async(header,c)=>{
  if(process.env.VERCEL_ENV==='production'||env.VERCEL_ENV!=='preview'||env.ISLAND_ACCOUNT_RESOURCE_PILOT!=='1')return fail(404,'disabled')
  if(!commandOK(c))return fail(400,'invalid')
  const a=verify(header,clock())
  if(!validActor(a))return fail(401,'auth')
  for(let i=0;i<8;i++){
   try{
    const now=clock()
    if(!safe(now)||!safe(now+3600000)||!same(a,verify(header,now))||a.expires<=now)return fail(401,'auth')
    const row=await rpc('read',{p_nonce:a.nonce})
    if(row?.identity?.accountId!==a.accountId||row.identity.worldId!==a.worldId||row.identity.role!==a.role)return fail(403,'lease')
    if(!record(row.world)||!record(row.assets)||!record(row.estate))return fail(409,'profile')
    const slot=accountWireSlot(a.role),profile=joinAccountProfile(row.assets.state,row.estate.state,slot)
    if(!profile)return fail(409,'profile')
    const world=structuredClone(row.world.state),s=world.resourcesV1??initial(capacities[a.worldId])
    if(!validState(s,capacities[a.worldId]))return fail(503,'ledger')
    const v=()=>({worldId:a.worldId,worldRevision:row.world.revision,assetRevision:row.assets.revision,id:c.id,...s.state.resources[c.id],now,wood:profile.home.wood,miles:profile.home.miles})
    if(c.op==='read')return {status:200,data:v()}
    const last=s.last[a.role]
    if(last?.accountId===a.accountId&&last.id===c.id&&last.generation===c.generation)return {status:200,data:{...v(),replayed:true}}
    const p=await position(a,now),site=sites.get(c.id)
    // Only use the trusted movement authority's fresh equipped tool and
    // physical position, reject identities/position supplied in a command.
    if(site.kind==='tree'&&(profile.tool!=='axe'||p?.tool!=='axe'))return fail(409,'tool')
    const next=propose(s.state,sites,a.role,c,{home:profile.home,pose:p},now)
    if(!next)return fail(409,'unavailable')
    const credit=redeem(profile.home,s.state.receipts[a.role],next.receipts[a.role])
    if(!credit)return fail(409,'reward')
    profile.home=credit.home
    const split=splitAccountProfile(profile,slot)
    if(!split||!joinAccountProfile(split.assets,row.estate.state,slot))return fail(409,'profile')
    s.state=next;s.last[a.role]={accountId:a.accountId,id:c.id,generation:c.generation}
    world.resourcesV1=s
    const changed=await commitSpatial(rpc,p,env,{p_nonce:a.nonce,p_operation:randomUUID(),p_asset_rev:row.assets.revision,p_assets:split.assets,p_estate_rev:null,p_estate:null,p_world_rev:row.world.revision,p_world:world})
    if(changed?.conflict===true)continue
    if(changed?.assetsRevision!==row.assets.revision+1||changed.worldRevision!==row.world.revision+1||!safe(changed.estateRevision))return fail(503,'commit')
    return {status:200,data:{...v(),worldRevision:changed.worldRevision,assetRevision:changed.assetsRevision,replayed:false}}
   }catch(e){return e?.kind==='denied'?fail(403,'lease'):fail(503,'storage')}
  }
  return fail(409,'conflict')
 }
}
