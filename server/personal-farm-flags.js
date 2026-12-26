// Independent read-only observer; never activates either shared-write pilot.
export function personalFarmProjectionEnabled(env=process.env){
 return ['preview','production'].includes(env.VERCEL_ENV)&&env.ISLAND_PERSONAL_FARM_PROJECTION==='1'
}
