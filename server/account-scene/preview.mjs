import {createPrivateKey} from 'node:crypto'
import {accountRendererConfig,accountRendererHandler} from '../account-renderer-preview.js'
import {accountPreviewRpc,AccountRpcError} from '../account-preview-rpc.js'
import {accountRealtimePreview} from '../account-realtime-preview.js'
import {validAccountSeat,verifyAccountPreview} from '../account-preview-token.js'
import {accountCheckpointAuthority,batchOK} from '../account-movement/peer-ground-runtime.mjs'
import {checkpointProofAuthority} from '../account-movement/checkpoint-proof.mjs'
import {accountServerHintRuntime} from '../account-movement/server-hint-runtime.mjs'
import {accountWireSlot,joinAccountProfile} from '../account-profile-fields.js'

export const sceneRequested=env=>env.VERCEL_ENV==='preview'&&env.ISLAND_ACCOUNT_SCENE_PREVIEW==='1'&&process.env.VERCEL_ENV!=='production'
export const sceneSeat=a=>a?.worldId==='dkrc'&&(a.role===0||a.role===1)||a?.worldId==='janghowon'&&a.role===2
// The loopback fixture has all 15 memberships. Every hosted request stays
// inside the three-seat window, including a misconfigured synthetic preview.
export function sceneScope(mode,env,host=process.env){
 if(mode!=='synthetic'||host.VERCEL||host.VERCEL_ENV||host.NODE_ENV==='production'||env?.VERCEL||
    env?.VERCEL_ENV!=='preview'||env.ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT!=='1')return sceneSeat
 return a=>validAccountSeat(a?.worldId,a?.role)
}
export const sceneLogin=b=>typeof b?.loginId==='string'&&/^fixture_[0-9a-f]{10}_[015]$/.test(b.loginId)&&
 (b.worldId==='dkrc'&&!b.loginId.endsWith('_5')||b.worldId==='janghowon'&&b.loginId.endsWith('_5'))
const fields=['QUOTA_PROVIDER_VERIFIED','CHECKPOINT_PILOT','CHECKPOINT_PROOF_PILOT','PEER_SNAPSHOT_PILOT','BATCH_MOVEMENT_PILOT','QUOTA_PILOT','SERVER_HINT_PILOT']
export function sceneSettings(env=process.env){
 if(!sceneRequested(env)||!fields.every(k=>env['ISLAND_ACCOUNT_'+k]==='1')||env.ISLAND_ACCOUNT_QUOTA_SYNTHETIC_PILOT==='1'||
  !/^[a-f0-9]{40}$/.test(env.VERCEL_GIT_COMMIT_SHA??'')||env.VERCEL_GIT_COMMIT_SHA!==env.ISLAND_ACCOUNT_SCENE_SHA)return null
 const config=accountRendererConfig(env),publishableKey=env.ISLAND_ACCOUNT_SCENE_PUBLISHABLE_KEY
 if(!config||!/^sb_publishable_[\w-]{20,200}$/.test(publishableKey??''))return null
 try{
  const raw=env.ISLAND_ACCOUNT_HINT_SIGNER_PKCS8
  if(typeof raw!=='string'||!/^[a-zA-Z0-9+/]{96,512}={0,2}$/.test(raw)||raw===env.ISLAND_ACCOUNT_REALTIME_JWT_SECRET)return null
  const privateKey=createPrivateKey({key:Buffer.from(raw,'base64'),type:'pkcs8',format:'der'})
  if(privateKey.asymmetricKeyType!=='ec'||privateKey.asymmetricKeyDetails?.namedCurve!=='prime256v1')return null
  return {config,privateKey,publishableKey}
 }catch{return null}
}
// Deliberately separate from general-purpose account RPCs. Names below are
// selected by trusted server modules only. Never accept commands as RPC args.
const allowed=new Set(['scene_access','movement_read','movement_write','server_quota_reserve','quota_peers','quota_hint_ticket','hint_sender'])
function sceneRpc(config){
 const base=accountPreviewRpc(config)
 return async(name,args)=>{
  if(name==='read'||name==='rt_grant')return base(name,args)
  if(!allowed.has(name)||!sceneRequested(process.env))throw new AccountRpcError()
  if(name==='movement_write'&&(args.p_operation!==null||args.p_assets!==null||args.p_asset_rev!==null))throw new AccountRpcError()
  const r=await fetch(config.origin+'/rest/v1/rpc/island_account_'+name+'_draft',{method:'POST',cache:'no-store',
   redirect:'error',signal:AbortSignal.timeout(3500),headers:{apikey:config.serviceKey,'Content-Type':'application/json'},body:JSON.stringify(args)})
  if(!r.ok)throw new AccountRpcError()
  return r.json()
 }
}
export async function sceneWindowOpen(){
 const settings=sceneSettings()
 return !!settings&&await sceneRpc(settings.config)('scene_access',{p_nonce:null})===true
}
export async function allowedSceneProfile(member){
 const settings=sceneSettings()
 return !!settings&&sceneSeat(member)&&await sceneRpc(settings.config)('scene_access',{p_nonce:member.nonce})===true
}
export const sceneRoute=options=>bindSceneRoute(options,sceneSeat)
function bindSceneRoute({verify,access,renderer,runtime,capability},seat){
 return async(req,res,body)=>{
  const deny=s=>res.status(s).end(),h=req.headers?.authorization
  try{
   const actor=verify(h)
   if(!actor)return deny(401)
   if(!seat(actor)||await access(actor)!==true)return deny(403)
   const single=Object.keys(body).length===1
   let result
   if(body.op==='account-renderer'&&single)return await renderer(req,res,body)
   if(body.op==='account-realtime'&&single)result=await runtime.grant(h,body)
   else if(body.op==='account-peers'&&single)result=await runtime.peers(h,body)
   else if(body.op==='account-scene-move'&&Object.keys(body).length===2&&Object.hasOwn(body,'command')){
    const c=body.command
    if(!(c?.op==='start'&&Object.keys(c).length===1)&&!(c?.op==='batch'&&batchOK(c)))return deny(400)
    result=await runtime.move(h,c)
    if(c.op==='start'&&result.status===200)result={status:200,data:{...result.data,scene:capability}}
   }else return deny(400)
   return res.status(result.status).end(JSON.stringify(result.data))
  }catch{return deny(503)}
 }
}
export function sceneBridge({env,config,verify,rpc,access,grant,privateKey,publishableKey,renderer,mode,request,localField=false}){
 const movement=accountCheckpointAuthority({env,verify,rpc,validateProfile:(a,e,r)=>!!joinAccountProfile(a,e,accountWireSlot(r))})
 const proof=checkpointProofAuthority({handle:movement.handle,verify,privateKey,hintOnly:true,env})
 const runtime=accountServerHintRuntime({verify,rpc,proof:proof.move,grant,config,env,mode,request})
 const capability={publicKey:proof.publicKey,publishableKey}
 const scope=typeof request==='function'&&request!==fetch?sceneScope(mode,env):sceneSeat
 if(localField&&scope!==sceneSeat&&mode==='synthetic')capability.field='local-shared-v1'
 return bindSceneRoute({verify,access,renderer,runtime,capability},scope)
}
export async function previewSceneRequest(req,res,body){
 const settings=sceneSettings()
 if(!settings)return res.status(503).end()
 const {config}=settings,rpc=sceneRpc(config)
 return sceneBridge({...settings,env:process.env,rpc,verify:(h,t)=>verifyAccountPreview(h,config,t),
  access:a=>rpc('scene_access',{p_nonce:a.nonce}),renderer:accountRendererHandler(),
  grant:h=>accountRealtimePreview(config,rpc,{op:'account-realtime'},h)})(req,res,body)
}
