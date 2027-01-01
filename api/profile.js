import {legacyLayoutEnabled,legacyLayoutClear} from '../server/legacy-layout.js'
import {withRow} from '../server/village-rows.js'
import {villageMail} from '../server/village-mail.js'
import {giftOps,villageGifts} from '../server/village-gifts.js'
import {villagePresents} from '../server/village-presents.js'
import {presentOps} from '../src/world/presents/present-round.js'
import {gameIdentity} from '../server/world-access.js'
import {fourProfile,failed} from '../server/four-worlds/requests.js'
import {saveKey} from '../server/profile-token.js'
import {validProfile} from '../server/profile-state.js'
import {roomVisitOperation} from '../server/room-visit-grants.js'
import {canPairPost,projectProfile,preserveHiddenPost,mailProofStatus} from '../server/mail-access.js'

// A full fish book with a full island comes to about 75 KB; the store holds 192.
const limit=96*1024
export default async function profile(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Type','application/json; charset=utf-8')
 if(req.method!=='POST')return res.status(405).end()
 if(typeof req.headers?.authorization==='string'&&req.headers.authorization.startsWith('Bearer aw1.')){
  // Canonical-account preview sessions must never fall back to legacy rows.
  try{const {accountProfileHttp}=await import('../server/account-profile-http.js');return await accountProfileHttp(req,res)}
  catch{return res.status(503).end()}
 }
 const key=saveKey()
 if(!key)return res.status(503).end()
 const identity=gameIdentity(req.headers?.authorization,key)
 if(!identity)return res.status(401).end()
 const {player,member}=identity
 if(Number(req.headers['content-length'])>limit)return res.status(413).end()
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']??''))return res.status(415).end()
 let body
 try{
  const raw=req.body
  if(Buffer.byteLength(typeof raw==='string'?raw:JSON.stringify(raw))>limit)return res.status(413).end()
  body=typeof raw==='string'?JSON.parse(raw):raw
 }catch{return res.status(400).end()}
 if(!body||typeof body!=='object'||Array.isArray(body))return res.status(400).end()
 if(member?.four){
  try{const {code,data}=await fourProfile(key,member,body);return res.status(code).end(data===undefined?undefined:JSON.stringify(data))}
  catch(error){return failed(res,error)}
 }
 const saving=body.op==='save',post=body.op==='post'
 if(post&&!canPairPost(identity))return res.status(403).end()
 if(post&&Object.keys(body).length!==1)return res.status(400).end()
 const slot=post?1-player:player%2
 if(saving&&(!Number.isSafeInteger(body.revision)||body.revision<0||
    body.revision>=Number.MAX_SAFE_INTEGER||!validProfile(body.state,slot)||
    (!canPairPost(identity)&&Object.hasOwn(body.state,'post'))))return res.status(400).end()
 if(saving&&!member&&legacyLayoutEnabled()&&!legacyLayoutClear(body.state.home))return res.status(409).end()
 try{
  if(typeof body.op==='string'&&body.op.startsWith('room-')){
   const reply=await roomVisitOperation(identity,req.headers.authorization,key,body,({slot,kind})=>withRow(key,slot,data=>({result:data[kind]}),member))
   return res.status(reply.code).end(JSON.stringify(reply.data))
  }
  if(!saving&&!post&&body?.op!=='load'){
   if(!body||typeof body!=='object')return res.status(400).end()
   if(giftOps.includes(body.op)){const {code,data}=await villageGifts(key,player,body,member);return res.status(code).end(JSON.stringify(data))}
   if(presentOps.includes(body.op)){const {code,data}=await villagePresents(key,player,body,member);return res.status(code).end(JSON.stringify(data))}
   const proof=mailProofStatus(identity,req.headers?.['x-island-mail-proof'])
   if(proof!==200)return res.status(proof).end(proof===403?JSON.stringify({code:'mail-proof-required'}):undefined)
   const {code,data}=await villageMail(key,player,body,member)
   return res.status(code).end(JSON.stringify(data))
  }
  const result=await withRow(key,slot,data=>{
   const record=player<2?data.owner:data.visitor
   if(post)return {result:{post:record.state?.post??null}}
   if(!saving)return {result:projectProfile(record,identity)}
   if(record.revision!==body.revision)return {result:null}
   record.state=preserveHiddenPost(record.state,body.state,identity)
   record.revision++
   return {write:true,result:{revision:record.revision}}
  },member)
  if(result===null)return res.status(409).end()
  return res.status(200).end(JSON.stringify(result))
 }catch{return res.status(503).end()}
}
