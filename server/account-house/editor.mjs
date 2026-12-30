import {createHash} from 'node:crypto'
import {validActor} from '../account-hunt/state.mjs'
import {joinAccountProfile,splitAccountProfile,accountWireSlot} from '../account-profile-fields.js'
import {validRoomFinish} from '../../src/world/homes/room-finish-save.js'
import {validFurnitureRooms} from '../../src/world/furniture/furniture-stock.js'
import {roomPieces} from '../../src/world/furniture/furniture.ts'
import {housePlan} from '../../src/world/homes/house-plan.ts'
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const positive=n=>Number.isSafeInteger(n)&&n>0&&n<Number.MAX_SAFE_INTEGER
const same=(a,b)=>a?.accountId===b.accountId&&a.worldId===b.worldId&&a.role===b.role
const fail=status=>({status,data:null})
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==="object"?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v
const equal=(a,b)=>JSON.stringify(canonical(a))===JSON.stringify(canonical(b))
const opId=(a,c)=>{
 const h=createHash('sha256').update(JSON.stringify(canonical(['house-edit-v1',a.accountId,a.worldId,c.revision,c.room,c.finish,c.pieces]))).digest('hex')
 return h.slice(0,8)+'-'+h.slice(8,12)+'-'+h.slice(12,16)+'-'+h.slice(16,20)+'-'+h.slice(20,32)
}
// Own estate only; a guest cannot choose a seat or import furniture. Preview
// prototype, no generic save, public route, or production authorization.
export function accountHouseEditor({verify,rpc,clock=Date.now,env=process.env}){
 if(typeof verify!=='function'||typeof rpc!=='function')throw Error('Missing house editor authority')
 return async(header,c)=>{
  if(process.env.VERCEL_ENV==='production'||env.VERCEL_ENV!=='preview'||env.ISLAND_ACCOUNT_HOUSE_PILOT!=='1')return fail(404)
  if(!exact(c,['op','room'])&&!exact(c,['op','room','revision','finish','pieces']))return fail(400)
  if(!Number.isInteger(c.room)||c.room<0||c.room>3||!['load','edit'].includes(c.op)||
   (c.op==='load')!==exact(c,['op','room']))return fail(400)
  if(c.op==='edit'&&(!positive(c.revision)||!validRoomFinish(c.finish)||!Array.isArray(c.pieces)||
    c.pieces.length>70||!c.pieces.every(p=>exact(p,['index','x','z','turn']))))return fail(400)
  const a=verify(header,clock())
  if(!validActor(a)||a.expires<=clock())return fail(401)
  try{
   const r=await rpc('read',{p_nonce:a.nonce})
   if(!same(r?.identity,a))return fail(403)
   const slot=accountWireSlot(a.role),profile=joinAccountProfile(r.assets?.state,r.estate?.state,slot)
   if(!profile||!positive(r.assets?.revision)||!positive(r.estate?.revision)||c.room>profile.home.levels[slot])return fail(409)
   const home=profile.home,k=slot+'.'+c.room,owned=home.furniture??[],level=home.levels[slot]
   const current={room:c.room,revision:r.estate.revision,level,finish:home.roomFinishes?.[c.room]??null,pieces:home.furnitureRooms?.[k]??[]}
   if(c.op==='load')return {status:200,data:current}
   if(c.revision===r.estate.revision-1&&equal(current.finish,c.finish)&&equal(current.pieces,c.pieces))return {status:200,data:{...current,replayed:true}}
   if(c.revision!==r.estate.revision)return fail(409)
   const layout={...home.furnitureRooms,[k]:c.pieces}
   if(!validFurnitureRooms(layout,owned))return fail(409)
   const approved=roomPieces(c.pieces,housePlan(level,c.room),owned)
   if(!equal(approved,c.pieces))return fail(409)
   home.furnitureRooms=layout;home.roomFinishes={...home.roomFinishes,[c.room]:c.finish}
   const next=splitAccountProfile(profile,slot)
   if(!next||!equal(next.assets,r.assets.state))return fail(409)
   // Keep legacy global-revision CAS from silently overwriting a newer estate.
   // Global inventory bytes stay identical; only its compatibility revision advances.
   const saved=await rpc('commit',{p_nonce:a.nonce,p_operation:opId(a,c),p_asset_rev:r.assets.revision,p_assets:r.assets.state,
    p_estate_rev:r.estate.revision,p_estate:next.estate,p_world_rev:null,p_world:null})
   if(saved?.conflict)return fail(409)
   if(saved?.estateRevision!==r.estate.revision+1||saved?.assetsRevision!==r.assets.revision+1)return fail(503)
   return {status:200,data:{...current,revision:saved.estateRevision,finish:c.finish,pieces:c.pieces,replayed:false}}
  }catch(e){return fail(e?.kind==='denied'?403:503)}
 }
}
