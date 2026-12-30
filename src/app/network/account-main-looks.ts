import {validAvatar} from '../../world/wardrobe/avatar.ts'
import {validHair} from '../../world/wardrobe/hair.ts'
import {validOutfit} from '../../world/wardrobe/player-clothes.ts'
import type {PublicBody,PublicPeer} from './world-presence-client.ts'
type Look=Pick<PublicPeer,'role'|'generation'>&Pick<PublicBody,'avatar'|'hair'|'wearing'|'hat'>
const allowed=new Set(['role','generation','avatar','hair','wearing','hat'])
export function readPeerLooks(value:unknown,peers:PublicPeer[]):Look[]{
 if(!Array.isArray(value)||!Array.isArray(peers)||value.length>4||new Set(value.map(p=>p?.role)).size!==value.length)
  throw Error('Invalid appearance list')
 return value.map(p=>{
  if(!p||Object.keys(p).some(k=>!allowed.has(k))||!Number.isSafeInteger(p.role)||p.role<0||p.role>4||
    !Number.isSafeInteger(p.generation)||p.generation<1||!peers.some(q=>q.role===p.role&&q.generation===p.generation)||
    p.avatar!==undefined&&!validAvatar(p.avatar)||p.hair!==undefined&&!validHair(p.hair)||
    p.wearing!==undefined&&!validOutfit(p.wearing)||p.hat!==undefined&&!validOutfit(p.hat))throw Error('Invalid peer appearance')
  return {...p}
 })
}
export function localLookReader(){
 let looks:Look[]=[]
 const send:typeof fetch=async(input,init)=>{
  const r=await fetch(input,init)
  if(!r.ok)return r
  const {looks:raw,...snapshot}=await r.json()
  looks=readPeerLooks(raw,snapshot.peers)
  // Preserve strict position-only validation in the shared reader.
  return Response.json(snapshot)
 }
 return {send,pose:(p:PublicPeer)=>{
  const v=looks.find(x=>x.role===p.role&&x.generation===p.generation)
  return {role:p.role,...p.body,avatar:v?.avatar,hair:v?.hair,wearing:v?.wearing,hat:v?.hat}
 }}
}
