// Only the protected preview admits experimental common-field clients.
export function commonFarmPreviewMode(env=process.env){
 if(env.VERCEL_ENV!=='preview'||env.ISLAND_COMMON_FARM_PILOT!=='1')return ''
 return env.ISLAND_FIXED_FARM_PILOT==='1'?'fixed':'free'
}
