// Loopback synthetic pilot only. This is not a public upload handler.
import {createHash,randomUUID} from 'node:crypto'
import {readFileSync,writeFileSync,linkSync,unlinkSync,mkdirSync,readdirSync} from 'node:fs'
import {join} from 'node:path'
import {isDeepStrictEqual} from 'node:util'
import {loadAlbum,emptyAlbum,PHOTO_LIMIT} from '../../../src/world/photo-album.ts'
const exact=(s,keys)=>!!s&&Object.getPrototypeOf(s)===Object.prototype&&Object.keys(s).length===keys.length&&keys.every(k=>Object.hasOwn(s,k))
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/
function valid(album){
 if(!exact(album,['photos','homeFrame'])||!Array.isArray(album.photos)||album.photos.length>PHOTO_LIMIT||
  !isDeepStrictEqual(loadAlbum(album),album))return false
 return album.photos.every(p=>{
  if(!uuid.test(p.id)||!Number.isSafeInteger(p.takenAt)||p.zone!=='home')return false
  const bytes=Buffer.from(p.image.split(',')[1],'base64')
  return bytes.length>=4&&bytes.toString('base64')===p.image.split(',')[1]&&bytes.readUInt16BE(0)===0xffd8&&bytes.readUInt16BE(bytes.length-2)===0xffd9
 })
}
function latest(dir){
 const names=readdirSync(dir).filter(k=>k.endsWith('.json'))
 if(!names.length)return {revision:0,album:emptyAlbum()}
 const revision=Math.max(...names.map(s=>Number(s.slice(0,-5))))
 if(revision!==names.length)throw Error('incomplete history')
 const album=JSON.parse(readFileSync(join(dir,revision+'.json'),'utf8'))
 if(!valid(album))throw Error('invalid album')
 return {revision,album}
}
export function privateAlbums(root,rpc){
 return async(member,body)=>{
  if(!member||![member.accountId,member.worldId,member.nonce].every(v=>typeof v==='string'&&v.trim())||
   !Number.isInteger(member.role)||member.role<0||member.role>4)return {status:403}
  const writing=body?.op==='save'
  if(!writing&&(body?.op!=='load'||!exact(body,['op'])))return {status:400}
  if(writing&&(!exact(body,['op','revision','album'])||!Number.isSafeInteger(body.revision)||body.revision<0||!valid(body.album)))return {status:400}
  try{
   const {accountId,worldId,role,nonce}=member
   const {identity}=await rpc('read',{p_nonce:nonce})
   if(identity?.accountId!==accountId||identity.worldId!==worldId||identity.role!==role)return {status:403}
   const dir=join(root,createHash('sha256').update(JSON.stringify([accountId,worldId])).digest('hex'))
   mkdirSync(dir,{recursive:true,mode:0o700})
   const current=latest(dir)
   if(!writing)return {status:200,data:current}
   if(current.revision!==body.revision)return {status:409}
   const before=new Map(current.album.photos.map(p=>[p.id,p]))
   for(const p of body.album.photos){
    const old=before.get(p.id)
    if(old&&(p.image!==old.image||p.takenAt!==old.takenAt||p.zone!==old.zone))return {status:400}
   }
   const revision=current.revision+1,temp=join(dir,randomUUID()+'.tmp')
   writeFileSync(temp,JSON.stringify(body.album),{mode:0o600,flag:'wx',flush:true})
   try{linkSync(temp,join(dir,revision+'.json'))}finally{unlinkSync(temp)}
   return {status:200,data:{revision}}
  }catch(error){return {status:error.code==='EEXIST'?409:503}}
 }
}
