import {walkingGround,landing} from '../../src/world/travel/journey.ts'
import {accountHousePass} from '../../src/world/accounts/account-home-navigation.ts'
import {accountHomePass,staticAccountWalk} from '../../src/world/accounts/account-home-movement.ts'
import {addresses} from '../../src/world/residents/roster/isle-homes.ts'
import {islandTrees,treeBlocked} from '../../src/world/land/island-trees.ts'
import {retreatSites,retreatBlocked} from '../../src/world/travel/retreat-sites.ts'
import {skylineSite,skylineBlocked} from '../../src/world/sky/skyline.ts'
import {forgeSite,forgeBlocked} from '../../src/world/forge/forge-site.ts'
import {ids} from '../../src/world/land/terrain.ts'

export const regions=Object.freeze([...ids])
const cache=new Map()
function blockers(region){
 if(cache.has(region))return cache.get(region)
 const homes=addresses(region,0)
 const trees=islandTrees(region,0),sites=retreatSites(region,0)
 const landmark=skylineSite(region,0),forge=forgeSite(region,0)
 const test=(x,z)=>homes.some(h=>Math.abs(h.x-x)<1.67&&Math.abs(h.z-1.45-z)<1.42)||
   treeBlocked(trees,x,z)||retreatBlocked(sites,x,z)||skylineBlocked(landmark,x,z)||forgeBlocked(forge,x,z)
 cache.set(region,test);return test
}
// Scope: canonical seed-zero outdoor static geometry only. No cars, rail,
// swimming actions, interiors or unshared dynamic construction authority.
const bounded=(x,z)=>[x,z].every(n=>Number.isFinite(n)&&Math.abs(n)<=190)
export function pass(region,x,z,world){
 if(region==='home')return world?accountHousePass(world,x,z):accountHomePass(x,z)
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
export function walk(p,dx,dz,elapsed,world){return staticAccountWalk(p,dx,dz,elapsed,(region,x,z)=>pass(region,x,z,world))}
