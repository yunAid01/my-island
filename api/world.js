import {pilotReady} from '../server/world-entry.js'
import {saveKey} from '../server/profile-token.js'
import {verifyWorldSession} from '../server/world-membership.js'
import {worldLease} from '../server/world-storage.js'
import {realtimeTicket} from '../server/world-realtime.js'
export default async function world(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Type','application/json; charset=utf-8')
 const ready=pilotReady()
 if(req.method==='GET')return res.status(200).end(JSON.stringify({pilot:ready}))
 if(req.method!=='POST')return res.status(405).end()
 const key=saveKey(),env=process.env.VERCEL_ENV??'test'
 if(!ready||!key)return res.status(503).end()
 const member=verifyWorldSession(req.headers?.authorization,key,env)
 if(!member)return res.status(401).end()
 let body
 try{body=typeof req.body==='string'?JSON.parse(req.body):req.body}catch{return res.status(400).end()}
 const op=body?.op
 if(!body||Object.keys(body).length!==1||!['renew','release'].includes(op))return res.status(400).end()
 try{
  if(!await worldLease(key,member,op))return res.status(409).end()
  const result=op==='renew'?realtimeTicket(process.env.ISLAND_WORLD_JWT_SECRET,env,member):{ok:true}
  return res.status(200).end(JSON.stringify(result))
 }catch{return res.status(503).end()}
}