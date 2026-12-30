import {createHash,createHmac,timingSafeEqual} from 'node:crypto'
import {validActor} from '../account-hunt/state.mjs'
import {validAccountSeat} from '../account-preview-token.js'
import {validFurnitureRooms} from '../../src/world/furniture/furniture-stock.js'
import {validRoomFinish} from '../../src/world/homes/room-finish-save.js'
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k))
const positive=n=>Number.isSafeInteger(n)&&n>0
const hash=h=>createHash('sha256').update(h).digest('hex')
const fail=status=>({status,data:null})
const snapshotOK=(s,owner)=>exact(s,['owner','revision','level','rooms'])&&s.owner===owner&&positive(s.revision)&&
 Number.isInteger(s.level)&&s.level>=0&&s.level<=3&&Array.isArray(s.rooms)&&s.rooms.length===s.level+1&&
 s.rooms.every((r,i)=>exact(r,['room','finish','pieces'])&&r.room===i&&(r.finish===null||validRoomFinish(r.finish))&&Array.isArray(r.pieces)&&
 r.pieces.length<=70&&validFurnitureRooms({'0.0':r.pieces},r.pieces.map(p=>p?.index)))
export function accountHousePilot({verify,rpc,key,clock=Date.now,env=process.env}){
 if(typeof verify!=='function'||typeof rpc!=='function'||typeof key!=='string'||key.length<64)throw Error('Missing house authority')
 const sig=(kind,wire)=>createHmac('sha256',key).update(JSON.stringify(['account-house-preview-v1',kind,wire])).digest('base64url')
 const seal=(kind,p)=>{const wire=Buffer.from(JSON.stringify(p)).toString('base64url');return wire+'.'+sig(kind,wire)}
 const open=(kind,w,t)=>{
  if(typeof w!=='string'||w.length>960||!/^[-\w]+\.[-\w]{43}$/.test(w))return null
  const [wire,mac]=w.split('.')
  if(!timingSafeEqual(Buffer.from(mac),Buffer.from(sig(kind,wire))))return null
  try{
   const p=JSON.parse(Buffer.from(wire,'base64url').toString('utf8'))
   return validAccountSeat(p.world,p.viewer)&&validAccountSeat(p.world,p.owner)&&p.viewer!==p.owner&&
    positive(p.viewerGen)&&positive(p.ownerGen)&&/^[0-9a-f]{64}$/.test(p.viewerKey)&&positive(p.expires)&&p.expires>t?p:null
  }catch{return null}
 }
 return async(header,c)=>{
  if(process.env.VERCEL_ENV==='production'||env.VERCEL_ENV!=='preview'||env.ISLAND_ACCOUNT_HOUSE_PILOT!=='1')return fail(404)
  const t=clock(),a=verify(header,t)
  if(!validActor(a)||a.expires<=t)return fail(401)
  const actorMatch=r=>r?.identity?.accountId===a.accountId&&r.identity.worldId===a.worldId&&r.identity.role===a.role&&r.identity.generation===a.generation
  const call=(seat,gen=null,read=false,after=0)=>rpc('house',{p_nonce:a.nonce,p_peer:seat,p_peer_generation:gen,p_read:read,p_after:after})
  try{
   if(exact(c,['op','owner'])&&c.op==='challenge'){
    if(!validAccountSeat(a.worldId,c.owner)||c.owner===a.role)return fail(400)
    const r=await call(c.owner)
    if(!actorMatch(r)||!positive(r.peerGeneration))return fail(403)
    return {status:200,data:{challenge:seal('challenge',{world:a.worldId,owner:c.owner,viewer:a.role,viewerGen:a.generation,
     ownerGen:r.peerGeneration,viewerKey:hash(header),expires:Math.min(t+45000,a.expires)})}}
   }
   if(exact(c,['op','challenge'])&&c.op==='approve'){
    const p=open('challenge',c.challenge,t)
    if(!p||p.world!==a.worldId||p.owner!==a.role||p.ownerGen!==a.generation)return fail(403)
    const r=await call(p.viewer,p.viewerGen)
    if(!actorMatch(r)||r.peerGeneration!==p.viewerGen)return fail(403)
    return {status:200,data:{grant:seal('grant',{...p,expires:Math.min(t+300000,a.expires)})}}
   }
   if(exact(c,['op','grant','after'])&&c.op==='read'){
    const p=open('grant',c.grant,t)
    if(!p||p.world!==a.worldId||p.viewer!==a.role||p.viewerGen!==a.generation||p.viewerKey!==hash(header))return fail(403)
    if(!Number.isSafeInteger(c.after)||c.after<0)return fail(400)
    const r=await call(p.owner,p.ownerGen,true,c.after)
    if(!actorMatch(r)||r.peerGeneration!==p.ownerGen)return fail(403)
    if(r.snapshot!==null&&(!snapshotOK(r.snapshot,p.owner)||r.snapshot.revision<=c.after))return fail(503)
    return {status:200,data:{snapshot:r.snapshot}}
   }
   return fail(400)
  }catch(e){return fail(e?.kind==='denied'?403:503)}
 }
}
