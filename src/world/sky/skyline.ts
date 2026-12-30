import {spanFor,expeditionScale} from '../land/scale.ts'
import type {Spot} from '../talk/resume.ts'
import {depthAt} from '../land/basins.ts'
import {settle} from '../talk/community.ts'
import {harbor} from '../harbor/harbor.ts'
import {ground} from '../travel/journey.ts'
import {retreatSites} from '../travel/retreat-sites.ts'
import type {IslandId} from '../land/islands.ts'

type Point={x:number,z:number}
export type SkylineSite=Point&{name:string,y:number,foundation:number,goal:Point}
// Preferred districts in world metres. Only skylineSite returns a map marker.
export const skylineSites:Record<IslandId,{name:string,anchor:[number,number]}>={
 lava:{anchor:[-32,21],name:'불사조 제단'},
 sky:{anchor:[3,-26],name:'천상의 하프'},
 ice:{anchor:[38,1],name:'서리 왕관성'},
 amazon:{anchor:[44,4],name:'비취 폭포 신전'},
 deep:{anchor:[-5,-49],name:'거대 진주조개'},
 desert:{anchor:[-15,24],name:'태양의 문'},
 squirrel:{anchor:[36,5],name:'도토리 시계탑'},
 moon:{anchor:[2,23],name:'초승달 천문대'}
}

export function clearLandmark(spot:Spot):Spot{
 if(spot.zone==='home')return spot
 const site=skylineSite(spot.zone,spot.seed)
 return skylineBlocked(site,spot.x,spot.z)?{...spot,...site.goal}:spot
}
export function skylineBlocked(site:Point,x:number,z:number){
 return Math.abs(site.x-x)<5.65&&Math.abs(site.z-z)<4.15
}
export function skylineReserved(site:Point,x:number,z:number,margin=0){
 const dx=x-site.x,dz=z-site.z
 return Math.abs(dx)<6.6+margin&&dz> -5.1-margin&&dz<8.6+margin||
  dz>=0&&dz<16+margin&&Math.abs(dx-.53*dz)<5.6+margin
}

const cache=new Map<string,SkylineSite>()
export function skylineSite(id:IslandId,seed:number):SkylineSite{
 const span=spanFor(id)
 const key=id+'/'+seed
 const known=cache.get(key)
 if(known)return known
 const {anchor:[u,v],name}=skylineSites[id]
 const cx=u*expeditionScale,cz=v*expeditionScale
 const port=harbor(id,seed),{residents,wild}=settle(id,seed)
 const {arena,house,plot}=retreatSites(id,seed)
 const avoid=[
  ...residents.map(h=>({x:h.x,z:h.z-1.45,w:2.4,d:2.3})),
  {...house,w:3,d:3},{...arena,w:4.4,d:2.5},{...plot,w:2,d:1.6}
 ]
 // Protect the large set pieces which do not have rectangular collision hulls.
 if(id==='moon')avoid.push({x:-5.9*span,z:-4*span,w:8.5,d:5.5})
 if(id==='sky')avoid.push({x:-span,z:-1.66*span,w:13.7,d:8.8})
 if(id==='desert')for(const [x,z] of [[-5,-4],[4,-5],[7,-1]] as const)
  avoid.push({x:x*span,z:z*span,w:Math.abs(x)===7?7:13,d:13})
 let best:SkylineSite|undefined,score=Infinity
 for(let i=0;i<1050;i++){
  const r=1.19*Math.sqrt(i)
  if(r*.026>score)break
  const x=cx+r*Math.cos(i*2.4),z=cz+r*Math.sin(i*2.4)
  if(Math.abs(x-port.x)<9&&z>port.start-19)continue
  if(id==='sky'&&(z> -23.9||Math.abs(x+span)>15))continue
  if(id==='squirrel'&&Math.hypot(x,z+span)<33)continue
  if(id==='deep'&&Math.hypot(x,z)<43)continue
  if(id==='amazon'&&x<26||id==='ice'&&x<20)continue
  if(avoid.some(p=>Math.abs(p.x-x)<p.w+7.2&&Math.abs(p.z-z-1.1)<p.d+8.4))continue
  if(wild.some(p=>Math.abs(p.x-x)<6.8&&Math.abs(p.z-z-1)<6))continue
  const budget=score-r*.026
  if(!survey(id,seed,x,z,2,budget))continue
  const sample=survey(id,seed,x,z,12,budget)
  if(!sample)continue
  const {high,low}=sample,y=high+.12
  score=high-low+r*.026
  best={name,x,y,z,foundation:y-low+.43,goal:{x,z:z+6.3}}
 }
 if(!best)throw Error('No landmark site on '+key)
 cache.set(key,best)
 return best
}

// Keep a walking lane on all sides including a level, dry front approach.
// Sample the plinth separately from the lane so an uphill path cannot lift it.
function survey(id:IslandId,seed:number,x:number,z:number,steps:number,limit:number){
 let high=-Infinity,low=Infinity
 function dry(u:number,v:number){
  const h=ground(id,seed,u,v)
  if(h===null||h<(id==='deep'?-2.45:-.72)||depthAt(id,u,v))return null
  return h
 }
 for(let i=0;i<=steps;i++){
  const u=i*2/steps-1
  if(dry(x+u*6.8,z-5)===null||dry(x+u*6.8,z+7.8)===null||
    dry(x-6.8,z+1.4+6.4*u)===null||dry(x+6.8,z+1.4+6.4*u)===null)return
  for(let j=0;j<=steps;j++){
   const h=dry(x+5*u,z+7*j/steps-3.5)
   if(h===null)return
   high=Math.max(high,h);low=Math.min(low,h)
   if(high-low>=limit)return
  }
 }
 if(dry(x,z+6.3)===null)return
 return {low,high}
}
