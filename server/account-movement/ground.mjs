import {advance,walkingGround,landing} from '../../src/world/journey.ts'
import {townBlocked} from '../../src/world/new-town.ts'
import {streetBlocked} from '../../src/world/high-street.ts'
import {stageBlocked} from '../../src/world/concert.ts'
import {fishingStoreBlocked} from '../../src/world/fishing-store.ts'
import {fishMarketBlocked} from '../../src/world/fish-market.ts'
import {tailorBlocked} from '../../src/world/tailor-shop.ts'
import {nurseryBlocked} from '../../src/world/boksul-yard.ts'
import {garageBlocked} from '../../src/world/village-garage.ts'
import {barbecueBlocked} from '../../src/world/barbecue.ts'
import {mailboxBlocked} from '../../src/world/mailbox.ts'
import {mileageShopBlocked} from '../../src/world/mileage-shop.ts'
import {bottaBlocked} from '../../src/world/botta-village.ts'
import {stationBlocked} from '../../src/world/city.ts'
import {settle} from '../../src/world/community.ts'
import {islandTrees,treeBlocked} from '../../src/world/island-trees.ts'
import {retreatSites,retreatBlocked} from '../../src/world/retreat-sites.ts'
import {skylineSite,skylineBlocked} from '../../src/world/skyline.ts'
import {forgeSite,forgeBlocked} from '../../src/world/forge-site.ts'
import {ids} from '../../src/world/terrain.ts'

export const regions=Object.freeze([...ids])
const cache=new Map()
function blockers(region){
 if(cache.has(region))return cache.get(region)
 const homes=settle(region,0).residents,home=region==='home'
 const trees=home?[]:islandTrees(region,0),sites=home?null:retreatSites(region,0)
 const landmark=home?null:skylineSite(region,0),forge=home?null:forgeSite(region,0)
 const test=(x,z)=>homes.some(h=>Math.abs(h.x-x)<(home?2.04:1.67)&&Math.abs(h.z-1.45-z)<(home?1.86:1.42))||
  (home?townBlocked(x,z)||streetBlocked(x,z)||stageBlocked(x,z)||fishingStoreBlocked(x,z)||fishMarketBlocked(x,z)||
   tailorBlocked(x,z)||nurseryBlocked(x,z)||garageBlocked(x,z)||barbecueBlocked(x,z)||mailboxBlocked(x,z,true)||
   mileageShopBlocked(x,z)||bottaBlocked(x,z)||stationBlocked(x,z):
   treeBlocked(trees,x,z)||retreatBlocked(sites,x,z)||skylineBlocked(landmark,x,z)||forgeBlocked(forge,x,z))
 cache.set(region,test);return test
}
// Scope: canonical seed-zero outdoor static geometry only. No cars, rail,
// swimming actions, interiors or unshared dynamic construction authority.
const bounded=(x,z)=>[x,z].every(n=>Number.isFinite(n)&&Math.abs(n)<=190)
export function pass(region,x,z){
 return regions.includes(region)&&bounded(x,z)&&Number.isFinite(walkingGround(region,0,x,z))&&!blockers(region)(x,z)
}
function foot(region,x,z,yaw=0){
 if(!pass(region,x,z))throw Error('Unsafe starting ground')
 return {region,seed:0,x,z,y:walkingGround(region,0,x,z),yaw}
}
export function plazaSpawn(role){
 if(!Number.isInteger(role)||role<0||role>4)throw Error('Invalid seat')
 return foot('home',(role-2)*3,1.6)
}
export function dockSpawn(region,role){
 const p=landing(region,0,role>=2)[1-role%2]
 return foot(region,p.x,p.z,Math.PI)
}
export function atDock(p,role){
 const target=dockSpawn(p.region,role)
 return Math.hypot(p.x-target.x,p.z-target.z)<=1.1
}
export function walk(p,dx,dz,elapsed){
 if(!pass(p.region,p.x,p.z)||![dx,dz].every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=1)||
  !Number.isSafeInteger(elapsed)||elapsed<0||elapsed>250)throw Error('Invalid step')
 const start=p
 let q=p
 for(let ms=elapsed;ms>0;ms-=50){
  const next=advance(p.region,0,q.x,q.z,dx,dz,Math.min(50,ms)/1000,(x,z)=>!pass(p.region,x,z))
  if(!pass(p.region,next.x,next.z))break
  q={...q,...next}
 }
 const distance=Math.hypot(q.x-start.x,q.z-start.z)
 if(distance>5.6*elapsed/1000+.000001)throw Error('Step exceeded movement budget')
 return {...q,yaw:distance>.0001?Math.atan2(dx,dz):q.yaw}
}
