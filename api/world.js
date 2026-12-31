import {pilotReady} from '../server/world-entry.js'
import {fourReady} from '../server/four-worlds/entry.js'
import {fourRenew,failed} from '../server/four-worlds/requests.js'
import {noteSeen} from '../server/admin/note.js'
import {verifyFour} from '../server/four-worlds/token.js'
import {saveKey} from '../server/profile-token.js'
import {verifyWorldSession} from '../server/world-membership.js'
import {worldLease} from '../server/world-storage.js'
import {realtimeTicket} from '../server/world-realtime.js'
import {accountPreviewOperation,accountPreviewRequest,accountPreviewStatus} from '../server/account-preview.js'
import {accountRendererHandler} from '../server/account-renderer-preview.js'
export default async function world(req,res){
 // The owner's page shares this function: the free plan allows only twelve.
 if(req.query?.admin!==undefined)return (await import('../server/admin/handler.js')).default(req,res)
 if(req.query?.photos!==undefined)return (await import('../server/photos/handler.js')).default(req,res)
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Type','application/json; charset=utf-8')
 const ready=pilotReady()
 const scene=process.env.VERCEL_ENV==='preview'&&process.env.ISLAND_ACCOUNT_SCENE_PREVIEW==='1'
 const mediated=scene||process.env.VERCEL_ENV==='preview'&&process.env.ISLAND_ACCOUNT_SERVER_HINT_PILOT==='1'
 if(req.method==='GET'){
  const accounts=await accountPreviewStatus()
  if(scene&&accounts){
   try{if(await (await import('../server/account-scene/preview.mjs')).sceneWindowOpen())accounts.scene='server-hints-v1'}catch{}
  }
  const four=await fourReady()
  return res.status(200).end(JSON.stringify({pilot:ready,...(accounts?{accounts}:{}),...(four?{four}:{})}))
 }
 if(req.method!=='POST')return res.status(405).end()
 const seat=verifyFour(req.headers?.authorization,saveKey())
 if(seat){
  try{const [reply]=await Promise.all([fourRenew(saveKey(),seat),noteSeen(saveKey(),seat,req)]);return res.status(200).end(JSON.stringify(reply))}
  catch(error){return failed(res,error)}
 }
 const account=accountPreviewOperation(req.body)
 if(scene&&account?.op==='account-login'){
  try{
   const {sceneLogin,sceneWindowOpen}=await import('../server/account-scene/preview.mjs')
   if(!sceneLogin(account))return res.status(401).end()
   if(!await sceneWindowOpen())return res.status(503).end()
  }catch{return res.status(503).end()}
 }
 if(mediated&&['account-peers','account-renderer','account-realtime','account-scene-move'].includes(account?.op)){
  try{return await (await import('../server/account-scene/preview.mjs')).previewSceneRequest(req,res,account)}
  catch{return res.status(503).end()}
 }
 if(account?.op==='account-scene-move')return res.status(404).end()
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
