// Separate account preview is opt-in and cannot use the legacy project. No
// host or privileged key is ever taken from an HTTP request.
const legacyHost='ohluxikhsosbldkoneft.supabase.co'
const rpcNames=new Set(['login_attempt','readiness','session','lease','read','commit'])
export function accountPreviewConfig(env=process.env){
 if(env.VERCEL_ENV!=='preview'||env.VERCEL!=='1'||env.ISLAND_ACCOUNT_PREVIEW!=='1'||env.ISLAND_ACCOUNT_PREVIEW_TRUST_PROXY!=='1')return null
 const signingKey=env.ISLAND_ACCOUNT_PREVIEW_SIGNING_KEY,serviceKey=env.ISLAND_ACCOUNT_PREVIEW_SERVICE_KEY
 if(!/^[0-9a-f]{64}$/.test(signingKey??'')||[env.ISLAND_SAVE_KEY,env.ISLAND_SAVE_PREVIEW_KEY,env.ISLAND_WORLD_JWT_SECRET].includes(signingKey)||
  !/^sb_secret_[\w-]{24,200}$/.test(serviceKey??'')||[env.SUPABASE_SERVICE_ROLE_KEY,env.SUPABASE_SECRET_KEY].includes(serviceKey))return null
 let url
 try{url=new URL(env.ISLAND_ACCOUNT_PREVIEW_URL)}catch{return null}
 if(url.protocol!=='https:'||url.hostname===legacyHost||!(/^[a-z0-9]{20}\.supabase\.co$/).test(url.hostname)||
  url.username||url.password||url.port||url.pathname!=='/'||url.search||url.hash)return null
 return Object.freeze({mode:'preview',origin:url.origin,serviceKey,signingKey})
}
export class AccountRpcError extends Error {
 constructor(kind='unavailable'){super('Account preview RPC unavailable');this.kind=kind}
}
export function accountPreviewRpc(config,request=fetch){
 if(!config||config.mode!=='preview'||typeof config.origin!=='string'||!/^https:\/\/[a-z0-9]{20}\.supabase\.co$/.test(config.origin)||config.origin==='https://'+legacyHost||!/^sb_secret_[\w-]{24,200}$/.test(config.serviceKey??'')||process.env.VERCEL_ENV==='production')throw new AccountRpcError()
 return async (name,args={})=>{
  if(!rpcNames.has(name)||process.env.VERCEL_ENV==='production')throw new AccountRpcError()
  let response
  try{response=await request(config.origin+'/rest/v1/rpc/island_account_'+name+'_draft',{
   method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(5000),
   headers:{apikey:config.serviceKey,'Content-Type':'application/json'},body:JSON.stringify(args)
  })}catch{throw new AccountRpcError()}
  if(!response.ok){
   let code
   try{code=(await response.json())?.code}catch{}
   throw new AccountRpcError(code==='42501'?'denied':'unavailable')
  }
  try{return await response.json()}catch{throw new AccountRpcError()}
 }
}
