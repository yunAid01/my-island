import {spanFor,expeditionScale} from '../land/scale.ts'
import {depthAt} from '../land/basins.ts'
import {settle} from '../talk/community.ts'
import {harbor} from '../harbor/harbor.ts'
import {islandTrees} from '../land/island-trees.ts'
import type {IslandId} from '../land/islands.ts'
import {ground} from '../travel/journey.ts'
import type {Spot} from '../talk/resume.ts'
import {retreatSites} from '../travel/retreat-sites.ts'
import {skylineSite} from '../sky/skyline.ts'

type Point={x:number,z:number}
export type ForgeSite=Point&{goal:Point}

export function forgeBlocked(site:Point,x:number,z:number){
 return Math.abs(x-site.x)<2.35&&Math.abs(z-site.z)<1.55
}
export function nearForge(site:Point,x:number,z:number){
 const dz=z-site.z
 return Math.abs(x-site.x)<2.1&&dz>=1.55&&dz<4.15
}
export function forgeReserved(site:Point,x:number,z:number,margin=0){
 const dx=x-site.x,dz=z-site.z
 return Math.abs(dx)<3.4+margin&&dz> -2.6-margin&&dz<4.8+margin||
  dz>=0&&dz<10+margin&&Math.abs(dx-.53*dz)<3.7+margin
}

export function clearForge(spot:Spot):Spot{
 if(spot.zone==='home')return spot
 const site=forgeSite(spot.zone,spot.seed)
 return forgeBlocked(site,spot.x,spot.z)?{...spot,...site.goal}:spot
}

const cache=new Map<string,ForgeSite>()
// Read every legacy placement before surveying the remaining land. No forge
// can move a saved tree, retreat, pier, cottage or landmark to make room.
export function forgeSite(id:IslandId,seed:number):ForgeSite{
 const span=spanFor(id)
 const key=id+'/'+seed
 const known=cache.get(key)
 if(known)return known
 const {arena,house,plot}=retreatSites(id,seed)
 const {residents,wild}=settle(id,seed),port=harbor(id,seed)
 const trees=islandTrees(id,seed),monument=skylineSite(id,seed)
 const lots=[
  ...residents.map(p=>({x:p.x,z:p.z-1.45,w:2,d:1.75})),
  {...house,w:2.25,d:1.75},{...plot,w:1.45,d:1.25},{...arena,w:3.85,d:1.85},
  {...monument,w:6.8,d:5.6}
 ]
 if(id==='moon')lots.push({x:-5.9*span,z:-4*span,w:8,d:5.5})
 if(id==='sky')lots.push({x:-span,z:-span,w:9,d:6})
 // Find a level workshop near the gate and the villa, keeping both sets
 // of front doors clear. Prefer sites on the same street where possible.
 const cx=.72*arena.x+.28*house.x,cz=.72*arena.z+.28*house.z
 let best:ForgeSite|undefined,score=Infinity
 for(let i=0;i<(id==='sky'?4200:1850);i++){
  const r=1.12*Math.sqrt(i)
  if(r*.026>=score)break
  const x=cx+r*Math.cos(i*2.4),z=cz+r*Math.sin(i*2.4)
  if(Math.abs(x-port.x)<5.6&&z>port.start-12)continue
  if(id==='lava'&&Math.hypot(x,z+2*span)<24||id==='squirrel'&&Math.hypot(x,z+span)<25)continue
  if(id==='ice'&&x<14||id==='amazon'&&x<8)continue
  if(id==='sky'){
   // Leave the entire suspension bridge intact, including its landings.
   const along=.8*(x+span)+.6*(z+span),across=.6*(x+span)-.8*(z+span)
   if(Math.abs(across)<6.6*expeditionScale&&along>22*expeditionScale&&along<57*expeditionScale)continue
   // A crowded landing terrace can borrow the meadow over the bridge.
   const meadow=x> -25&&x<20&&z>4&&z<17&&Math.abs(x+span)>8&&Math.hypot(x+span,z+span)<29
   if(!meadow&&(x<29*expeditionScale||z<17*expeditionScale||Math.abs(x-7*span)<3&&z>5*span))continue
  }
  if(lots.some(p=>Math.abs(x-p.x)<p.w+4.4&&Math.abs(z-p.z)<p.d+5.4))continue
  if(trees.some(t=>Math.abs(x-t.x)<4.45&&Math.abs(z+.32-t.z)<4.8))continue
  if(wild.some(p=>Math.abs(x-p.x)<4.3&&Math.abs(z+.7-p.z)<3.8))continue
  const cost=r*.026+(id==='sky'&&x<29?1.5:0)+Math.min(3,Math.abs(z-arena.z))*.017
  if(cost>=score)continue
  const budget=Math.min(score-cost,1.3)
  if(!survey(id,seed,x,z,2,budget))continue
  const land=survey(id,seed,x,z,12,budget)
  if(!land)continue
  score=cost+land.spread
  best={x,z,goal:{x,z:z+2.5}}
 }
 if(!best)throw Error('No clear forge site on '+key)
 cache.set(key,best)
 return best
}

// Sample the roof footprint and a full-width dry apron facing positive Z.
// The coarse pass cheaply rejects water and cliffs before the close survey.
function survey(id:IslandId,seed:number,x:number,z:number,n:number,limit:number){
 let low=Infinity,high=-Infinity
 for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){
  const u=x+5.56*(i/n-.5),v=z-2.04+5.5*j/n
  const h=ground(id,seed,u,v)
  if(h===null||h<(id==='deep'?-2.45:-.49)||depthAt(id,u,v))return
  high=Math.max(high,h);low=Math.min(low,h)
  if(high-low>=limit)return
 }
 return {spread:high-low}
}
