// Short notes for the admin page: who is here, who came in, what went wrong.
// A note never fails a game request and never holds one up for long.
import {createHash} from 'node:crypto'
import {fourWorlds} from '../../src/world/accounts/four-worlds.js'
import {adminRpc} from './store.js'
import {frames,scrub} from './scrub.js'
export const buildName=()=>(process.env.VERCEL_GIT_COMMIT_SHA??'').slice(0,7)||'local'
export const deviceOf=req=>{
 const agent=String(req?.headers?.['user-agent']??'')
 return /iPad|Tablet/i.test(agent)?'태블릿':/iPhone|Android|Mobile/i.test(agent)?'휴대폰':agent?'컴퓨터':''
}
let quietUntil=0
export async function sendNote(key,note,rpc=adminRpc,now=Date.now()){
 if(!key||now<quietUntil)return false
 try{return (await rpc('note',{access_key:key,note},{timeout:1200}))?.ok===true}
 // Not installed, or out of reach: leave the game alone for a minute.
 catch{quietUntil=now+60000;return false}
}
export const noteSeen=(key,member,req)=>sendNote(key,{kind:'seen',account:member.account,world:member.world,session:member.session,device:deviceOf(req)})
// Only failures the sign-in limit also counts, so nobody can flood the list, and
// never what was typed unless it is one of this world's people.
export const noteEntry=(key,kind,account,world,req)=>
 kind==='denied'&&!fourWorlds[world]?.members.includes(account)?Promise.resolve(false):sendNote(key,{kind,account,world,device:deviceOf(req)})
export function errorNote({source,message,place='',build,account,world,device}){
 const text=scrub(message,300)||'(내용 없음)'
 const key=createHash('sha256').update(source+'\n'+text.replace(/\d+/g,'#')).digest('hex').slice(0,40)
 return {kind:'error',source,key,message:text,place,build,...(account?{account,world}:{}),device}
}
export function noteFailure(key,error){
 const message=(error?.name&&error.name!=='Error'?error.name+': ':'')+(error?.message??error),place=frames(error?.stack)
 console.error('[island]',scrub(message,300),place)
 return sendNote(key,errorNote({source:'server',message,place,build:buildName(),device:'서버'}))
}
