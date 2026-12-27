import {accountRealtimeKey} from './account-realtime-config.js'
// Separate account preview is opt-in and cannot use the legacy project. No
// host or privileged key is ever taken from an HTTP request.
const legacyHost='ohluxikhsosbldkoneft.supabase.co'
const rpcNames=new Set(['login_attempt','readiness','session','lease','read','commit','rt_grant','peers'])
// Fixed reason codes only: never include values, keys, URL, RPC bodies or tokens.
function configIssue(env){
 if(env.VERCEL_ENV!=='preview'||env.VERCEL!=='1')return 'not-preview'
 if(env.ISLAND_ACCOUNT_PREVIEW!=='1')return 'gate-closed'
 if(env.ISLAND_ACCOUNT_PREVIEW_TRUST_PROXY!=='1')return 'proxy-trust-closed'
 const signingKey=env.ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY,serviceKey=env.ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY
 if(!/^[0-9a-f]{64}$/.test(signingKey??'')||[env.ISLAND_SAVE_KEY,env.ISLAND_SAVE_PREVIEW_KEY,env.ISLAND_WORLD_JWT_SECRET].includes(signingKey))return 'signing-key-invalid'
 if(!/^sb_secret_[\w-]{24,200}$/.test(serviceKey??'')||[env.SUPABASE_SERVICE_ROLE_KEY,env.SUPABASE_SECRET_KEY].includes(serviceKey))return 'service-key-invalid'
 let url
 try{url=new URL(env.ISLAND_ACCOUNT_PREVIEW_URL)}catch{return 'url-invalid'}
 if(url.protocol!=='https:'||url.hostname===legacyHost||!(/^[a-z0-9]{20}\.supabase\.co$/).test(url.hostname)||
  url.username||url.password||url.port||url.pathname!=='/'||url.search||url.hash)return 'url-invalid'
 return null
}
const reasons=new Set(['not-preview','gate-closed','proxy-trust-closed','signing-key-invalid','service-key-invalid','url-invalid','rpc-network','rpc-auth','rpc-missing','rpc-error','rpc-json','fixture-closed'])
const logged=new Set()
export function reportAccountPreview(reason,env=process.env){
 if(env.VERCEL_ENV!=='preview'||env.VERCEL!=='1'||!reasons.has(reason)||logged.has(reason))return
 logged.add(reason);console.warn('[island-account-preview] '+reason)
}
export function accountPreviewConfig(env=process.env,diagnose=false){
 const issue=configIssue(env)
 if(issue){if(diagnose)reportAccountPreview(issue,env);return null}
 return Object.freeze({mode:'preview',origin:new URL(env.ISLAND_ACCOUNT_PREVIEW_URL).origin,
  serviceKey:env.ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY,signingKey:env.ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY})
}
export class AccountRpcError extends Error {
 constructor(kind='unavailable'){super('Account preview RPC unavailable');this.kind=kind}
}
export function accountPreviewRpc(config,request=fetch){
 if(!config||config.mode!=='preview'||typeof config.origin!=='string'||!/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(config.origin)||config.origin==='https://'+legacyHost||!/^sb_secret_[\w-]{24,200}$/.test(config.serviceKey??'')||process.env.VERCEL_ENV==='production')throw new AccountRpcError()
 return async (name,args={})=>{
  if(!rpcNames.has(name)||process.env.VERCEL_ENV==='production'||name==='rt_grant'&&!accountRealtimeKey(config)||name==='peers'&&(process.env.VERCEL_ENV!=='preview'||process.env.ISLAND_ACCOUNT_PEER_SNAPSHOT_PILOT!=='1'||process.env.ISLAND_ACCOUNT_CHECKPOINT_PILOT!=='1'))throw new AccountRpcError()
  let response
  try{response=await request(config.origin+'/rest/v1/rpc/island_account_'+name+'_draft',{
   method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(5000),
   headers:{apikey:config.serviceKey,'Content-Type':'application/json'},body:JSON.stringify(args)
  })}catch{if(name==='readiness')reportAccountPreview('rpc-network');throw new AccountRpcError()}
  if(!response.ok){
   if(name==='readiness')reportAccountPreview([401,403].includes(response.status)?'rpc-auth':response.status===404?'rpc-missing':'rpc-error')
   let code
   try{code=(await response.json())?.code}catch{}
   throw new AccountRpcError(code==='42501'?'denied':'unavailable')
  }
  try{return await response.json()}catch{if(name==='readiness')reportAccountPreview('rpc-json');throw new AccountRpcError()}
 }
}
