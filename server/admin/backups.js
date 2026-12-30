import {validProfile} from '../profile-state.js'
import {fourWorlds,isFourWorld,memberNames} from '../../src/world/accounts/four-worlds.js'
import {adminRpc} from './store.js'
const chunk=(key,backup,after,world,account,rpc)=>rpc('backup_docs',{access_key:key,backup_id:backup,after_id:after,only_world:world??null,only_account:account??null})
export const isBackup=id=>Number.isSafeInteger(id)&&id>0
// Letters stay in the database copy; they are not handed out in a file.
const isPrivate=id=>/^w\/[a-z]+\/mail-/.test(id)
export async function downloadPart(key,{backup,after},rpc=adminRpc){
 const reply=await chunk(key,backup,after,null,null,rpc)
 if(!Array.isArray(reply?.docs))return null
 return {docs:reply.docs.filter(d=>!isPrivate(d.id)),next:reply.docs.length===6?reply.docs.at(-1).id:null}
}
// The words the owner must type before anything is put back.
export const restorePhrase=(world,account)=>fourWorlds[world].label+(account?' '+memberNames[account]:'')
export const validTarget=(world,account)=>isFourWorld(world)&&(account===undefined||fourWorlds[world].members.includes(account))
export async function restore(key,{backup,world,account,phrase},rpc=adminRpc){
 if(!isBackup(backup)||!validTarget(world,account)||phrase!==restorePhrase(world,account))return {code:400}
 // Never put back a save today's game cannot open.
 for(let after='',count=0;;){
  const reply=await chunk(key,backup,after,world,account,rpc)
  if(!Array.isArray(reply?.docs)||!reply.docs.length&&!count)return {code:404}
  for(const {id,state} of reply.docs){
   const seat=id.startsWith('e/')?fourWorlds[world].members.indexOf(id.split('/')[2]):-1
   if(id.startsWith('e/')&&!validProfile(state,seat%2))return {code:422}
  }
  count+=reply.docs.length
  if(reply.docs.length<6)break
  after=reply.docs.at(-1).id
 }
 const done=await rpc('act',{access_key:key,act:'restore',arg:{backup,world,...(account?{account}:{})}})
 return done?.ok===true?{code:200,data:done}:{code:404}
}
