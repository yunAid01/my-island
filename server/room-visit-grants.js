import {createHash,createHmac,randomUUID,timingSafeEqual} from 'node:crypto'
import {roomDesignFor} from './room-design-pilot.js'
const seat=n=>Number.isInteger(n)&&n>=0&&n<4
const worldOf=identity=>identity.member?.world??'kkuik'
const fingerprint=header=>createHash('sha256').update(header).digest('hex')
const seal=(key,kind,body)=>{
 const wire=Buffer.from(JSON.stringify(body)).toString('base64url')
 return wire+'.'+createHmac('sha256',key).update(JSON.stringify(['room-sync-v1',kind,'preview',wire])).digest('base64url')
}
function unseal(key,kind,wire,now){
 if(typeof wire!=='string'||wire.length>960||!/^[-\w]+\.[-\w]{43}$/.test(wire))return null
 const [payload,sig]=wire.split('.'),expected=createHmac('sha256',key).update(JSON.stringify(['room-sync-v1',kind,'preview',payload])).digest('base64url')
 if(!timingSafeEqual(Buffer.from(sig),Buffer.from(expected)))return null
 try{
  const body=JSON.parse(Buffer.from(payload,'base64url').toString('utf8'))
  return Number.isSafeInteger(body.expires)&&body.expires>now&&seat(body.owner)&&seat(body.viewer)&&body.owner!==body.viewer?body:null
 }catch{return null}
}
export const roomSyncPreviewEnabled=(env=process.env)=>env.VERCEL_ENV==='preview'&&env.ISLAND_ROOM_SYNC_PILOT==='1'
const deny=(code=403)=>({code,data:null})
export async function roomVisitOperation(identity,header,key,body,read,now=Date.now(),env=process.env){
 if(!roomSyncPreviewEnabled(env))return deny(404)
 // Current scoped world admission/lease is independent of the legacy role
 // pilot; don't enable new-world access until its grant/lease tests exist.
 if(!identity||identity.member||!seat(identity.player)||typeof header!=='string')return deny()
 const world=worldOf(identity),player=identity.player,{op}=body
 if(op==='room-sync-status')return {code:200,data:{enabled:true}}
 if(op==='room-challenge'){
  if(!seat(body.owner)||body.owner===player)return deny(400)
  return {code:200,data:{challenge:seal(key,'challenge',{world,viewer:player,owner:body.owner,viewerKey:fingerprint(header),nonce:randomUUID(),expires:now+45000})}}
 }
 if(op==='room-approve'){
  const challenge=unseal(key,'challenge',body.challenge,now)
  if(!challenge||challenge.world!==world||challenge.owner!==player||challenge.viewer!==body.viewer)return deny()
  return {code:200,data:{grant:seal(key,'grant',{...challenge,expires:now+300000})}}
 }
 if(op==='room-read'){
  const grant=unseal(key,'grant',body.grant,now)
  if(!grant||grant.world!==world||grant.viewer!==player||grant.owner!==body.owner||grant.viewerKey!==fingerprint(header))return deny()
  if(!Number.isSafeInteger(body.after)||body.after<0)return deny(400)
  const snapshot=await roomDesignFor(identity,grant.owner,()=>true,read)
  if(!snapshot)return {code:200,data:{snapshot:null}}
  return {code:200,data:{snapshot:snapshot.revision>body.after?snapshot:null}}
 }
 return deny(400)
}
