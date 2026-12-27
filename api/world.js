import {pilotReady} from '../server/world-entry.js'
import {saveKey} from '../server/profile-token.js'
import {verifyWorldSession} from '../server/world-membership.js'
import {worldLease} from '../server/world-storage.js'
import {realtimeTicket} from '../server/world-realtime.js'
import {accountPreviewOperation,accountPreviewRequest,accountPreviewStatus} from '../server/account-preview.js'
import {accountRendererHandler} from '../server/account-renderer-preview.js'
export default async function world(req,res){
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Type','application/json; charset=utf-8')
 const ready=pilotReady()
 if(req.method==='GET'){
  const accounts=await accountPreviewStatus()
  return res.status(200).end(JSON.stringify(accounts?{pilot:ready,accounts}:{pilot:ready}))
 }
 if(req.method!=='POST')return res.status(405).end()
 const account=accountPreviewOperation(req.body)
 if(account?.op==='account-peers'){if(process.env.VERCEL_ENV!=='preview'||process.env.ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT!=='1'||process.env.ISLAND_ACCOUNT_CHECKPOINT_PILOT!=='1')return res.status(404).end();const {accountPeerSnapshotRequest}=await import('../server/account-peer-snapshot.mjs');return accountPeerSnapshotRequest(req,res,account)}
 if(account?.op==='account-renderer')return accountRendererHandler()(req,res,account)
 if(account){
  const result=await accountPreviewRequest(req,account)
  if(result.status===429)res.setHeader('Retry-After',String(result.data.retryAfter))
  return res.status(result.status).end(JSON.stringify(result.data))
 }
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