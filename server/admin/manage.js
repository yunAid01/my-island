// Looking into the database and changing one person's save. What may be seen is
// decided by tools/admin/manage.sql; what may be written, by the game's own check.
import {validProfile} from '../profile-state.js'
import {fourWorlds,isFourWorld,memberNames} from '../../src/world/accounts/four-worlds.js'
import {adminRpc} from './store.js'
export const shelves=['docs','history','members','sessions','attempts','photos','presence','events','errors','backups','changes','old']
export const logKinds=['enter','denied','error','admin-login','admin-denied','backup','backup-failed','restore','edit','reset','undo','kick','unlock','bug','bug-state']
const text=(v,most)=>typeof v==='string'&&v.length<=most,number=v=>Number.isSafeInteger(v)&&v>=0,isPerson=v=>typeof v==='string'&&Object.hasOwn(memberNames,v)
const ok=data=>({code:200,data}),refused={code:400}
export function ownerOf(id){
 const [kind,world,account,more]=typeof id==='string'?id.split('/'):[]
 return kind==='e'&&more===undefined&&isFourWorld(world)&&fourWorlds[world].members.includes(account)?{world,account,seat:fourWorlds[world].members.indexOf(account)}:null
}
export const savePhrase=({world,account})=>fourWorlds[world].label+' '+memberNames[account]
// Only a value that is already there may change, and only to the same kind of value.
export function applyChanges(state,changes){
 if(!Array.isArray(changes)||!changes.length||changes.length>20)return null
 const next=structuredClone(state)
 for(const change of changes){
  const {path,value}=change??{}
  if(!Array.isArray(path)||!path.length||path.length>12||!path.every(k=>text(k,60)))return null
  let at=next
  for(const k of path.slice(0,-1)){if(at===null||typeof at!=='object'||!Object.hasOwn(at,k))return null;at=at[k]}
  const last=path.at(-1)
  if(at===null||typeof at!=='object'||!Object.hasOwn(at,last)||!['number','boolean','string'].includes(typeof value)||typeof at[last]!==typeof value||typeof value==='number'&&!Number.isFinite(value))return null
  at[last]=value
 }
 return next
}
const change=async(key,act,arg,rpc)=>{
 const done=await rpc('change',{access_key:key,act,arg})
 return done?.ok?ok(done):{code:done?.conflict?409:404}
}
const doc=(key,id,change_id,rpc)=>rpc('doc',{access_key:key,doc_id:id,change_id})
export const manage={
 tables:async(key,_body,rpc=adminRpc)=>ok(await rpc('tables',{access_key:key})),
 rows:async(key,{table,find='',skip=0},rpc=adminRpc)=>shelves.includes(table)&&text(find,60)&&number(skip)&&skip<1e6?ok(await rpc('rows',{access_key:key,name:table,find,skip})):refused,
 doc:async(key,{id},rpc=adminRpc)=>{
  if(!text(id,80))return refused
  const found=await doc(key,id,null,rpc)
  return found?.missing?{code:404}:ok(found)
 },
 log:async(key,{kinds=[],account=null,world=null,find='',before=null},rpc=adminRpc)=>
  Array.isArray(kinds)&&kinds.every(k=>logKinds.includes(k))&&(account===null||isPerson(account))&&(world===null||isFourWorld(world))&&text(find,60)&&(before===null||number(before))
   ?ok(await rpc('log',{access_key:key,kinds,only_account:account,only_world:world,find,before})):refused,
 edit:async(key,{id,revision,changes},rpc=adminRpc)=>{
  const who=ownerOf(id)
  if(!who||!number(revision))return refused
  const found=await doc(key,id,null,rpc)
  if(found?.missing)return {code:404}
  if(found.revision!==revision)return {code:409}
  const state=applyChanges(found.state,changes)
  if(!state)return refused
  if(!validProfile(state,who.seat%2))return {code:422}
  const detail=changes.map(({path,value})=>path.join('.')+' → '+value).join(', ').slice(0,200)
  return change(key,'edit',{id,expected:revision,state,detail},rpc)
 },
 // Starting over is asked for in words; the save before it stays under "changes".
 reset:async(key,{id,revision,phrase},rpc=adminRpc)=>{
  const who=ownerOf(id)
  return who&&number(revision)&&phrase===savePhrase(who)?change(key,'reset',{id,expected:revision},rpc):refused
 },
 undo:async(key,{change:which,phrase},rpc=adminRpc)=>{
  if(!number(which))return refused
  const kept=await doc(key,null,which,rpc),who=ownerOf(kept?.id)
  if(kept?.missing||!who||!kept.state)return {code:404}
  if(phrase!==savePhrase(who))return refused
  if(!validProfile(kept.state,who.seat%2))return {code:422}
  const now=await doc(key,kept.id,null,rpc)
  return change(key,'undo',{id:kept.id,expected:now?.missing?0:now.revision,state:kept.state,detail:'#'+which},rpc)
 },
 kick:async(key,{account},rpc=adminRpc)=>isPerson(account)?change(key,'kick',{account},rpc):refused,
 unlock:async(key,{account},rpc=adminRpc)=>isPerson(account)?change(key,'unlock',{account},rpc):refused
}
