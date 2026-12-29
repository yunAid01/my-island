// Personal sign-in to one of the four worlds, straight into the full game.
import {randomUUID} from 'node:crypto'
import {accountPasswordMatches,validAccountPassword} from '../account-preview-password.js'
import {gameFile} from '../game-file.js'
import {saveKey} from '../profile-token.js'
import {withRow} from '../village-rows.js'
import {issueVisit} from '../visit-ticket.js'
import {fourWorlds} from '../../src/world/four-worlds.js'
import {fourRpc,transact} from './store.js'
import {firstAccount,firstEstate} from './save.js'
import {issueFour,roomTopic} from './token.js'

// Only these four already have a save on the old island: [row, half].
const oldSaves={jiwon:[0,'owner'],yejin:[1,'owner'],hyoseon:[0,'visitor'],hyerin:[1,'visitor']}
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
export async function firstSaves(key,member,rpc=fourRpc,oldRow=withRow){
 const have=await transact(key,member,{peek:['account','estate']},docs=>({result:docs}),rpc)
 if(have.account.revision&&have.estate.revision)return
 // Read the old save before writing anything. If it cannot be read, nobody
 // starts with an empty wardrobe by accident; the sign-in is simply retried.
 const from=have.account.revision?null:oldSaves[member.account]
 const old=from?await oldRow(key,from[0],data=>({result:data[from[1]].state})):null
 await transact(key,member,{peek:['account','estate']},docs=>({write:{
  ...(docs.account.revision?{}:{account:firstAccount(member.role,old)}),
  ...(docs.estate.revision?{}:{estate:firstEstate(member.role)})}}),rpc)
}
export async function signIn(key,world,{login,password},rpc=fourRpc,oldRow=withRow){
 const found=await rpc('login',{access_key:key,login_id:login,world_id:world})
 if(found?.blocked)return {status:429}
 const right=await accountPasswordMatches(password,found?.salt,found?.hash)
 if(!right||!found.account||fourWorlds[world].members[found.seat]!==found.account)return {status:401}
 const member={four:true,world,role:found.seat,account:found.account,session:randomUUID()}
 const place=await rpc('enter',{access_key:key,member_account:member.account,world_id:world,session_id:member.session})
 if(place?.ok!==true)throw Error('Entry refused')
 await firstSaves(key,member,rpc,oldRow)
 return {status:200,member}
}
function credentials(raw){
 const body=typeof raw==='string'?JSON.parse(raw):raw
 if(!body||typeof body!=='object'||Object.keys(body).length!==2||typeof body.login!=='string'||typeof body.password!=='string')return null
 return /^[a-z0-9_-]{1,24}$/.test(body.login)&&validAccountPassword(body.password)?body:null
}
export async function enterFourWorld(req,res,world,rpc=fourRpc,oldRow=withRow){
 const key=saveKey()
 if(!key)return res.status(503).end()
 if(Number(req.headers['content-length'])>1024)return res.status(413).end()
 let who
 try{who=credentials(req.body)}catch{ /* same answer as a wrong password */ }
 if(!who)return res.status(401).end()
 try{
  const code=await gameFile(req,res),{status,member}=await signIn(key,world,who,rpc,oldRow)
  if(status!==200){res.removeHeader?.('Content-Encoding');if(status===429)res.setHeader('Retry-After','600');return res.status(status).end()}
  for(const [name,value] of Object.entries({World:world,Role:String(member.role),Account:member.account,Profile:issueFour(key,member),
   Room:roomTopic(key,world),Hunt:'1','Personal-Farm':'1',Visit:issueVisit()}))if(value)res.setHeader('X-Island-'+name,value)
  return res.status(200).end(code)
 }catch{res.removeHeader?.('Content-Encoding');return res.status(503).end()}
}
