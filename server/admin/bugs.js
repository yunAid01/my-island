// The bug box: players send, the owner reads and says how far it has come.
import {readReport,stateNames} from '../../src/world/bug-box/report.js'
import {adminRpc} from './store.js'
import {buildName,deviceOf} from './note.js'
const ask=(key,act,arg,rpc)=>rpc('bug',{access_key:key,act,arg})
export async function sendBug(key,member,body,req,rpc=adminRpc){
 const report=readReport(body)
 if(!report)return {code:400}
 const kept=await ask(key,'send',{...report,account:member.account,world:member.world,device:deviceOf(req),build:buildName()},rpc)
 return kept?.ok?{code:200,data:{ok:true}}:{code:429}
}
export const myBugs=async(key,member,rpc=adminRpc)=>({code:200,data:await ask(key,'mine',{account:member.account},rpc)})
export const bugState=async(key,{id,state},rpc=adminRpc)=>{
 if(!Number.isSafeInteger(id)||id<1||typeof state!=='string'||!Object.hasOwn(stateNames,state))return {code:400}
 return (await ask(key,'state',{id,state},rpc))?.ok?{code:200,data:{ok:true}}:{code:404}
}
