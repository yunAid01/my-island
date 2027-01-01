// Personal sign-in to one of the four worlds, straight into the full game.
import {randomUUID} from 'node:crypto'
import {accountPasswordMatches,validAccountPassword} from '../account-preview-password.js'
import {gameFile} from '../game-file.js'
import {saveKey} from '../profile-token.js'
import {issueVisit} from '../visit-ticket.js'
import {fourWorlds} from '../../src/world/accounts/four-worlds.js'
import {noteEntry,noteFailure} from '../admin/note.js'
import {fourRpc,transact} from './store.js'
import {firstSave} from './save.js'
import {loginAccount} from './names.js'
import {issueFour,roomTopic} from './token.js'
import {entrance,turnedAway} from '../entry-guard.js'

let seen={at:-Infinity,value:null}
// The page offers the worlds once the database part is installed.
export async function fourReady(key=saveKey(),rpc=fourRpc,now=Date.now()){
 if(!key)return null
 if(now-seen.at<(seen.value?300000:15000))return seen.value
 let value=null
 try{
  const r=await rpc('ready',{access_key:key})
  if(r?.version===1&&Object.entries(fourWorlds).every(([id,w])=>JSON.stringify(r.members?.[id])===JSON.stringify(w.members)))
   value={worlds:Object.entries(fourWorlds).map(([id,w])=>({id,label:w.label,seats:w.members.length}))}
 }catch{ /* not installed or unreachable: keep the old entrance */ }
 seen={at:now,value}
 return value
}
// The first visit to a world writes a new save there, and only there.
export const openSave=(key,member,rpc=fourRpc)=>transact(key,member,{peek:['save']},docs=>
 docs.save.revision?{}:{write:{save:firstSave(member.role)}},rpc)
export async function signIn(key,world,{login,password},rpc=fourRpc){
 const found=await rpc('login',{access_key:key,login_id:login,world_id:world})
 if(found?.blocked)return {status:429}
 const right=await accountPasswordMatches(password,found?.salt,found?.hash)
 if(!right||!found.account||fourWorlds[world].members[found.seat]!==found.account)return {status:401}
 const member={four:true,world,role:found.seat,account:found.account,session:randomUUID()}
 const place=await rpc('enter',{access_key:key,member_account:member.account,world_id:world,session_id:member.session})
 if(place?.ok!==true)throw Error('Entry refused')
 await openSave(key,member,rpc)
 return {status:200,member}
}
function credentials(raw){
 const body=typeof raw==='string'?JSON.parse(raw):raw
 if(!body||typeof body!=='object'||Object.keys(body).length!==2||typeof body.login!=='string'||typeof body.password!=='string')return null
 const login=body.login.length<=64?loginAccount(body.login):''
 return /^[a-z0-9_-]{1,24}$/.test(login)&&validAccountPassword(body.password)?{login,password:body.password}:null
}
export async function enterFourWorld(req,res,world,rpc=fourRpc){
 const key=saveKey()
 if(!key)return res.status(503).end()
 if(Number(req.headers['content-length'])>1024)return res.status(413).end()
 if(turnedAway(req,res))return
 let who
 try{who=credentials(req.body)}catch{ /* same answer as a wrong password */ }
 if(!who)return res.status(401).end()
 const forgive=entrance.miss(req)
 try{
  const code=await gameFile(req,res),{status,member}=await signIn(key,world,who,rpc)
  if(status!==401)forgive()
  if(status!==429)await noteEntry(key,status===200?'enter':'denied',who.login,world,req)
  if(status!==200){res.removeHeader?.('Content-Encoding');if(status===429)res.setHeader('Retry-After','600');return res.status(status).end()}
  for(const [name,value] of Object.entries({World:world,Role:String(member.role),Account:member.account,Profile:issueFour(key,member),
   Room:roomTopic(key,world),Hunt:'1','Personal-Farm':'1',Visit:issueVisit()}))if(value)res.setHeader('X-Island-'+name,value)
  return res.status(200).end(code)
 }catch(error){forgive();await noteFailure(key,error);res.removeHeader?.('Content-Encoding');return res.status(503).end()}
}
