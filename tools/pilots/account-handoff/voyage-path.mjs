// Offline walk planner only. The server receives quantized input, never
// these waypoints. The test independently replays each batch against terrain.
import {bufferedRoute} from '../../../src/world/land/footpath.ts'
import {dockSpawn,pass,walk,plazaSpawn} from '../../../server/account-movement/ground.mjs'
import {monsterCatalog} from '../../../server/shared-monster-catalog.mjs'
import {batchLimit,batchSlotMs} from '../../../server/account-movement/batch-state.mjs'
export const encounter=monsterCatalog('lava',0).find(m=>m.slot===11)
const gap=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
export function voyagePath(p,role){
 const angle=4*Math.PI*role/5,region=p.region
 // Include the full patrol ellipse and the final quantized step's tolerance.
 const radius=2.35
 const goal=region==='home'?dockSpawn('home',role):{x:encounter.x+radius*Math.cos(angle),z:encounter.z+radius*Math.sin(angle)}
 const route=()=>bufferedRoute(p,goal,(x,z)=>pass(region,x,z))
 let path=route()
 const inputs=[]
 while(gap(p,goal)>.12){
  while(path.length&&gap(p,path[0])<.12)path.shift()
  if(!path.length||inputs.length>=240)throw Error('No safe walking route')
  const q=path[0],d=Math.max(5.6*batchSlotMs/1000,gap(p,q))
  const x=Math.round((q.x-p.x)*127/d),z=Math.round((q.z-p.z)*127/d),scale=Math.max(127,Math.hypot(x,z))
  const next=walk(p,x/scale,z/scale,batchSlotMs)
  if(gap(p,next)<.001)path=route()
  p=next;inputs.push({x:x/127,z:z/127})
 }
 return inputs
}
export function tripBudget(capacity,record){
 if(![2,4,5].includes(capacity))throw Error('Unsupported size')
 let moves=encounter.hp+4*capacity
 for(let role=0;role<capacity;role++)for(const p of [plazaSpawn(role),dockSpawn('lava',role)])
 {
  const steps=voyagePath(p,role)
  if(record)(record[role]??={})[p.region]={x:p.x,z:p.z,steps}
  moves+=Math.ceil(steps.length/batchLimit)
 }
 return {moves,messages:moves*capacity}
}
