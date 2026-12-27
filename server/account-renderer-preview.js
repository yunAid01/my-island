import {readFile} from 'node:fs/promises'
import {accountPreviewConfig,accountPreviewRpc} from './account-preview-rpc.js'
import {verifyAccountPreview} from './account-preview-token.js'
import {accountRealtimeKey} from './account-realtime-config.js'
import {accountWireSlot,joinAccountProfile} from './account-profile-fields.js'

// Proof flags must only be enabled following separate validated provider and
// adapter acceptance. A preview account password alone never enables this.
export function accountRendererConfig(env=process.env){
 const config=accountPreviewConfig(env)
 return env.ISLAND_ACCOUNT_RENDERER_PREVIEW==='1'&&env.ISLAND_ACCOUNT_RENDERER_ADAPTER_PROVEN==='1'&&
  accountRealtimeKey(config,env)?config:null
}
const bundlePath='private/account-preview.txt'
export function accountRendererHandler({config=accountRendererConfig,rpc=accountPreviewRpc,verify=verifyAccountPreview,
 read=()=>readFile(process.cwd()+'/'+bundlePath),clock=Date.now,env=()=>process.env}={}){
 return async(req,res,body)=>{
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Referrer-Policy','no-referrer')
  if(req.method!=='POST')return res.status(405).end()
  if(env().VERCEL_ENV!=='preview'||process.env.VERCEL_ENV==='production')return res.status(503).end()
  const settings=config(env());if(!settings)return res.status(503).end()
  if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).length!==1||body.op!=='account-renderer')return res.status(400).end()
  const m=verify(req.headers?.authorization,settings,clock());if(!m)return res.status(401).end()
  try{
   const call=rpc(settings),ready=await call('readiness',{})
   if(ready?.provisioned!==true||ready.gameReady!==false||ready.accounts!==9||ready.memberships!==15||ready.worlds!==4)return res.status(503).end()
   // Read-only: never initialize an absent asset or estate, migrate or commit.
   const row=await call('read',{p_nonce:m.nonce}),identity=row?.identity,slot=accountWireSlot(m.role)
   if(identity?.accountId!==m.accountId||identity.worldId!==m.worldId||identity.role!==m.role)return res.status(401).end()
   if(!row.assets?.state||!row.estate?.state||!Number.isSafeInteger(row.assets.revision)||row.assets.revision<1||
    !Number.isSafeInteger(row.estate.revision)||row.estate.revision<1||slot===null)return res.status(409).end()
   const combined=joinAccountProfile(row.assets.state,row.estate.state,slot)
   if(!combined||m.role!==0&&Object.hasOwn(combined,'boksul'))return res.status(409).end()
   const lease=await call('lease',{p_nonce:m.nonce,p_operation:'renew'}),until=Math.min(Date.parse(lease?.until),m.expires)
   if(lease?.ok!==true||lease.world!==m.worldId||lease.seat!==m.role||lease.generation!==m.generation||
    !(until>clock()))return res.status(409).end()
   const code=await read()
   if(!Buffer.isBuffer(code)||!code.length||code.length>4_286_394||until<=clock())return res.status(503).end()
   res.setHeader('Content-Type','text/javascript; charset=utf-8')
   return res.status(200).end(code)
  }catch(error){return res.status(error?.kind==='denied'?401:503).end()}
 }
}
