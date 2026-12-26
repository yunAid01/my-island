export const realtimeStagingOrigin='https://mlmbhuvndgqysjeqlehm.supabase.co'
// An independently verified provider capability is mandatory before this route
// can issue a token. The account admission gate alone is never sufficient.
export function accountRealtimeKey(config,env=process.env){
 if(!config||config.mode!=='preview'||config.origin!==realtimeStagingOrigin||
  env.VERCEL_ENV!=='preview'||env.VERCEL!=='1'||process.env.VERCEL_ENV==='production'||
  env.ISLAND_ACCOUNT_PREVIEW!=='1'||env.ISLAND_ACCOUNT_REALTIME_PREVIEW!=='1'||
  env.ISLAND_ACCOUNT_REALTIME_PROVIDER_PROVEN!=='1')return null
 const key=env.ISLAND_ACCOUNT_REALTIME_JWT_SECRET
 if(typeof key!=='string'||!/^[!-~]{32,256}$/.test(key)||key.startsWith('sb_')||
  [config.signingKey,config.serviceKey,env.ISLAND_WORLD_JWT_SECRET,env.ISLAND_SAVE_KEY,
   env.ISLAND_SAVE_PREVIEW_KEY,env.SUPABASE_SERVICE_ROLE_KEY,env.SUPABASE_SECRET_KEY].includes(key))return null
 return key
}
