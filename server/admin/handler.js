import {saveKey} from '../profile-token.js'
import {verifyFour} from '../four-worlds/token.js'
import {adminRpc} from './store.js'
import {adminPage} from './page.js'
import {adminAccount,adminSignIn,closing,closingView,isAdmin,isOwnerName,isViewer,opening,openingView} from './session.js'
import {codeOf,deviceOf,errorNote,noteEntry,sendNote} from './note.js'
import {frames} from './scrub.js'
import {overview} from './overview.js'
import {downloadPart,isBackup,restore} from './backups.js'
import {manage} from './manage.js'
import {bugState,myBugs,sendBug} from './bugs.js'
import {entrance,turnedAway} from '../entry-guard.js'

const build=value=>typeof value==='string'&&/^[\w-]{1,12}$/.test(value)?value:''
// Players' pages may only drop a note here. They can read nothing.
async function report(req,res,key,body){
 const member=verifyFour(req.headers?.authorization,key)
 if(!member)return res.status(401).end()
 if(typeof body.message!=='string')return res.status(400).end()
 const note=errorNote({source:'page',message:body.message,place:frames(body.stack),build:build(body.build),account:member.account,world:member.world,device:deviceOf(req)})
 // The player's card shows the same short number as the owner's list, once it is there.
 return await sendNote(key,note)?res.status(200).end(JSON.stringify({code:codeOf(note.key)})):res.status(204).end()
}
// Unlike a fault noticed by itself, a player waits for this answer.
async function bugBox(req,res,key,body){
 const member=verifyFour(req.headers?.authorization,key)
 if(!member)return res.status(401).end()
 try{
  const {code,data}=await (body.op==='bug'?sendBug(key,member,body,req):myBugs(key,member))
  return res.status(code).end(data===undefined?undefined:JSON.stringify(data))
 }catch(error){return res.status(error?.notInstalled?501:503).end()}
}
const owner={
 overview:key=>overview(key).then(data=>({code:200,data})),
 backup:async key=>({code:200,data:await adminRpc('act',{access_key:key,act:'backup',arg:{}})}),
 resolve:async(key,body)=>typeof body.key==='string'&&body.key.length<=64?{code:200,data:await adminRpc('act',{access_key:key,act:'resolve',arg:{key:body.key}})}:{code:400},
 download:async(key,body)=>{
  if(!isBackup(body.backup)||typeof body.after!=='string'||body.after.length>80)return {code:400}
  const data=await downloadPart(key,body)
  return data?{code:200,data}:{code:404}
 },
 restore,
 'bug-state':bugState,
 ...manage
}
// What the page inside Notion may ask: looking only. No whole save, no backup file.
export const viewable=['overview','tables','rows','log']
const fromOwnPage=req=>{try{return new URL(req.headers?.origin).host===req.headers?.host}catch{return false}}
export default async function admin(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 if(req.method==='GET')return adminPage(res,req.query?.admin==='notion').catch(()=>res.status(503).end())
 if(req.method!=='POST')return res.status(405).end()
 res.setHeader('Content-Type','application/json; charset=utf-8')
 const key=saveKey()
 if(!key)return res.status(503).end()
 if(!/^application\/json(?:;|$)/i.test(req.headers?.['content-type']??''))return res.status(415).end()
 let body
 try{
  const raw=typeof req.body==='string'?req.body:JSON.stringify(req.body)
  if(Buffer.byteLength(raw)>8192)return res.status(413).end()
  body=JSON.parse(raw)
 }catch{return res.status(400).end()}
 if(!body||typeof body!=='object'||Array.isArray(body)||typeof body.op!=='string')return res.status(400).end()
 if(body.op==='report')return report(req,res,key,body)
 if(body.op==='bug'||body.op==='my-bugs')return bugBox(req,res,key,body)
 const inView=body.view===true
 if(inView&&!fromOwnPage(req))return res.status(403).end()
 try{
  if(body.op==='login'){
   if(turnedAway(req,res))return
   const forgive=entrance.miss(req),status=await adminSignIn(key,body).catch(error=>{forgive();throw error})
   if(status!==401)forgive()
   if(status===200||status===401&&isOwnerName(body.login))await noteEntry(key,status===200?'admin-login':'admin-denied',adminAccount,undefined,req)
   if(status===200)res.setHeader('Set-Cookie',inView?openingView(key):opening(key))
   return res.status(status).end(status===200?'{"ok":true}':undefined)
  }
  if(body.op==='logout'){res.setHeader('Set-Cookie',inView?closingView():closing());return res.status(200).end('{"ok":true}')}
  if(inView?!viewable.includes(body.op)||!isViewer(req.headers?.cookie,key):!isAdmin(req.headers?.cookie,key))return res.status(401).end()
  if(!Object.hasOwn(owner,body.op))return res.status(400).end()
  const {code,data}=await owner[body.op](key,body)
  return res.status(code).end(data===undefined?undefined:JSON.stringify(data))
 }catch(error){return res.status(error?.notInstalled?501:503).end()}
}
