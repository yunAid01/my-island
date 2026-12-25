import {spanFor} from './scale.ts'
import {basins,depthAt} from './basins.ts'
import {height,type Region} from './terrain.ts'
import {span,harbor} from './harbor.ts'
import {river,bridge} from './home.ts'
import {quaySolid} from './harbor-town/quay.ts'

export const exhibit={x:5.35*span,z:-4*span}
export function pond(id:Region){
 return basins.find(b=>b.id===id)??null
}
export const poolLevel=(id:Region)=>pond(id)?.y??0
export function waterTarget(id:Region,seed:number,x:number,z:number,yaw:number){
 const span=spanFor(id)
 const riverCrossing=(id==='home'&&Math.abs(x+11.5*span)<7||id==='amazon'&&Math.abs(x)<5)&&Math.abs(z)<1.45
 const port=harbor(id,seed)
 if(id==='deep')return {kind:'deep',yaw,distance:3.45}
 // Prioritize the player's direction at any reachable length. Only turn
 // when the aimed ray has no valid water, including on the pier.
 for(let i=0;i<24;i++){
  const angle=yaw+Math.ceil(i/2)*(i%2?1:-1)*Math.PI/12
  for(const d of [3.45,4.9,6.6,8.25]){
   const u=x+d*Math.sin(angle),v=z+d*Math.cos(angle)
   if(depthAt(id,u,v))return {kind:'pool',yaw:angle,distance:d}
   if(id==='sky'||id==='moon'||Math.abs(u-port.x)<1.95&&v>=port.start&&v<=port.end||id==='home'&&quaySolid(u,v))continue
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
