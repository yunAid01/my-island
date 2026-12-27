// Only the established four-player world; independent of account/world rollout.
import {hillHamletConflicts} from '../src/world/residents/club/hill-footprint.js'
import {westStationConflicts} from '../src/world/homestead/west-station-geometry.js'
import {withRow} from './village-rows.js'
import {saveKey} from './profile-token.js'
export function legacyLayoutEnabled(env=process.env){
 const previewKey=/^[0-9a-f]{64}$/.test(env.ISLAND_SAVE_PREVIEW_KEY??'')&&env.ISLAND_SAVE_PREVIEW_KEY!==env.ISLAND_SAVE_KEY
 return env.VERCEL_ENV==='production'||env.VERCEL_ENV==='preview'&&env.ISLAND_COMMON_FARM_PILOT!=='1'&&env.ISLAND_RESOURCE_PREVIEW!=='1'&&(env.ISLAND_LEGACY_LAYOUT_PREVIEW==='1'||previewKey)
}
export function legacyLayoutClear(home){
 const hill=hillHamletConflicts(home),station=westStationConflicts(home)
 return hill.ok&&!station.decor.length&&!station.plots.length
}
// Two physical rows, four logical profiles. No seed, write, output of private data,
// or implicit relocation. An unreadable record must block the new layout.
export async function legacyLayoutReady(key=saveKey(),read=withRow){
 if(!key)return false
 try{
  const checks=await Promise.all([0,1].map(slot=>read(key,slot,data=>({
   result:[data.owner,data.visitor].every(record=>record.revision===0&&record.state===null||
    record.revision>0&&!!record.state?.home&&legacyLayoutClear(record.state.home))
  }))))
  return checks.every(value=>value===true)
 }catch{return false}
}
