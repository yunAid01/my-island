// The game's ordinary requests, answered from one world's documents.
import {validProfile} from '../profile-state.js'
import {villageMail} from '../village-mail.js'
import {giftOps,villageGifts} from '../village-gifts.js'
import {villagePresents} from '../village-presents.js'
import {presentOps} from '../../src/world/presents/present-round.js'
import {validFreePlots} from '../../src/world/farming/free-farm-save.js'
import {fourWorlds} from '../../src/world/accounts/four-worlds.js'
import {saveKey} from '../profile-token.js'
import {noteFailure} from '../admin/note.js'
import {transact,replace,sessionAlive,fourRpc} from './store.js'

// A shared part of the world, kept in its own document so that a letter and a
// harvest in the same second never compete.
export const worldPart=(key,member,name,empty,apply,rpc=fourRpc)=>transact(key,member,{read:[name]},docs=>{
 const data=docs[name].state??structuredClone(empty),{write=false,result}=apply(data)
 return {write:write?{[name]:data}:{},result}
},rpc)
const reply=(code,data)=>({code,data})
export async function fourProfile(key,member,body,rpc=fourRpc){
 if(body.op==='load'&&Object.keys(body).length===1)return transact(key,member,{read:['save']},({save:{revision,state}})=>{
  if(!validProfile(state,member.role%2))throw Error('Unreadable save')
  return {result:reply(200,{revision,state})}
 },rpc)
 if(body.op==='save'){
  if(!Number.isSafeInteger(body.revision)||body.revision<1||!validProfile(body.state,member.role%2)||Object.hasOwn(body.state,'post'))return reply(400)
  return await replace(key,member,'save',body.revision,body.state,rpc)?reply(200,{revision:body.revision+1}):reply(409)
 }
 if(giftOps.includes(body.op))return villageGifts(key,member.role,body,member,(k,_slot,apply)=>worldPart(k,member,'gifts',{},apply,rpc))
 if(presentOps.includes(body.op))return villagePresents(key,member.role,body,member,(k,_slot,apply)=>worldPart(k,member,'presents',{},apply,rpc))
 if(typeof body.op==='string'&&body.op.startsWith('village'))
  return villageMail(key,member.role,body,member,(k,slot,apply)=>worldPart(k,member,'mail-'+slot,{letters:[]},apply,rpc))
 return reply(400)
}
export async function fourFields(key,member,rpc=fourRpc){
 const people=fourWorlds[member.world].members
 const fields=await transact(key,member,{read:people.map(id=>({name:'save:'+id,path:['home','freePlots']}))},docs=>({
  result:people.map((id,seat)=>{
   const plots=docs['save:'+id].state??[]
   if(!validFreePlots(plots))throw Error('Invalid personal field')
   return {seat,plots}
  })}),rpc)
 return {world:member.world,fields}
}
export const fourRenew=async(key,member,rpc=fourRpc)=>{await sessionAlive(key,member,rpc);return {ok:true}}
// Someone signed in elsewhere: say so plainly instead of "try again".
export async function failed(res,error){
 if(error?.sessionEnded)return res.status(409).end('{"code":"session"}')
 await noteFailure(saveKey(),error)
 return res.status(503).end()
}
