import {height,type Region} from './terrain.ts'
import {span,harbor} from './harbor.ts'
import {river,bridge} from './home.ts'

export const exhibit={x:5.35*span,z:-4*span}
export function pond(id:Region){
 if(id==='home')return {x:4.45*span,z:.15*span,r:1.41*span}
 if(id==='sky')return {x:8.22*span,z:4.65*span,r:3.8}
 if(id==='moon')return {x:-1.9*span,z:5.8*span,r:5.2}
 return null
}
export const poolLevel=(id:Region)=>id==='sky'?3.95:id==='moon'?1.24:.105
export function waterTarget(id:Region,seed:number,x:number,z:number,yaw:number){
 const basin=pond(id),port=harbor(id,seed)
 if(id==='deep')return {kind:'deep',yaw,distance:3.45}
 const pier=Math.abs(x-port.x)<1.54&&z>port.end-2.25
 for(const d of [3.45,4.9,6.6,8.25]){
  for(let i=0;i<24;i++){
   const angle=(pier?0:yaw)+Math.ceil(i/2)*(i%2?1:-1)*Math.PI/12
   const u=x+d*Math.sin(angle),v=z+d*Math.cos(angle)
   if(basin&&Math.hypot(u-basin.x,v-basin.z)<basin.r-.35)return {kind:'pool',yaw:angle,distance:d}
   if(id==='sky'||id==='moon'||Math.abs(u-port.x)<1.95&&v>=port.start&&v<=port.end)continue
   const a=u/span,b=v/span
   if(height(id,a,b,seed)>-.86||id==='home'&&bridge(a,b))continue
   const fresh=id==='desert'&&Math.hypot(a*.78,b-1)<2.18||id==='home'&&Math.abs(a-river(b))<2&&Math.abs(b)<15||id==='amazon'&&Math.hypot(a,b)<9
   return {kind:fresh?'lake':'sea',yaw:angle,distance:d}
  }
 }
 return null
}

export function nearPond(x:number,z:number,margin:number){
 const p=pond('home')!
 return Math.hypot(x*span-p.x,z*span-p.z)<p.r+margin
}
