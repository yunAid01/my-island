import {spanFor} from './scale.ts'
import {basins,depthAt} from './basins.ts'
import {height,type Region} from './terrain.ts'
import {span,harbor} from './harbor.ts'
import {river,bridge} from './home.ts'
import {quaySolid} from './harbor-town/quay.ts'
import {hillPierSolid} from './homestead/hill-park.ts'

export function pond(id:Region){
 return basins.find(b=>b.id===id)??null
}
export const poolLevel=(id:Region)=>pond(id)?.y??0
// The first pond a line would cross, and a spot well inside it: a small pond
// near the feet used to be thrown right over.
const castStep=.15,castFar=8.25
function pondOnWay(id:Region,x:number,z:number,yaw:number){
 let near=-1,far=-1
 for(let d=.6;d<=castFar;d+=castStep){
  if(depthAt(id,x+d*Math.sin(yaw),z+d*Math.cos(yaw))){if(near<0)near=d;far=d}
  else if(near>=0)break
 }
 return near<0||far-near<.8?undefined:{near,distance:Math.max(near+.3,Math.min(near+2,(near+far)/2))}
}
export function waterTarget(id:Region,seed:number,x:number,z:number,yaw:number){
 const span=spanFor(id)
 const riverCrossing=(id==='home'&&Math.abs(x+11.5*span)<7||id==='amazon'&&Math.abs(x)<5)&&Math.abs(z)<1.45
 const port=harbor(id,seed)
 if(id==='deep')return {kind:'deep',yaw,distance:3.45}
 // Prioritize the player's direction at any reachable length. Only turn
 // when the aimed ray has no valid water, including on the pier.
 for(let i=0;i<24;i++){
  const angle=yaw+Math.ceil(i/2)*(i%2?1:-1)*Math.PI/12
  const pool=pondOnWay(id,x,z,angle)
  for(const d of [3.45,4.9,6.6,castFar]){
   if(pool&&pool.near<d)return {kind:'pool',yaw:angle,distance:pool.distance}
   const u=x+d*Math.sin(angle),v=z+d*Math.cos(angle)
   if(depthAt(id,u,v))continue
   if(id==='sky'||id==='moon'||Math.abs(u-port.x)<1.95&&v>=port.start&&v<=port.end||id==='home'&&(quaySolid(u,v)||hillPierSolid(u,v)))continue
   const a=u/span,b=v/span
   if(height(id,a,b,seed)>-.86||id==='home'&&bridge(a,b))continue
   const fresh=id==='desert'&&Math.hypot(a*.78,b-1)<2.18||id==='home'&&Math.abs(a-river(b))<2&&Math.abs(b)<15||id==='amazon'&&Math.hypot(a,b)<9
   return {kind:fresh?'lake':'sea',yaw:angle,distance:d}
  }
 }
 if(riverCrossing)return {kind:'lake',yaw:0,distance:3.45}
 return null
}

export function nearPond(x:number,z:number,margin:number){
 return basins.some(p=>p.id==='home'&&Math.hypot(x*span-p.x,z*span-p.z)<p.r*p.stretch+margin)
}
