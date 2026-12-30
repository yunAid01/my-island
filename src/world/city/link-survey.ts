import { walkingGround } from '../travel/journey.ts'
import { height,type Region } from '../land/terrain.ts'
import { spanFor } from '../land/scale.ts'
import { rise,harbor,onPier } from '../harbor/harbor.ts'
import { deck } from '../fair/deck.ts'
import { tideLine } from '../harbor/marina.ts'
import { depthAt } from '../land/basins.ts'
import { drySoil,homePath } from '../plaza/placement.ts'
export type Point={x:number,z:number}
export type Surface=Point&{y:number}
export type Survey={walk:(x:number,z:number)=>number|null,bed:(x:number,z:number)=>number,
 water:(x:number,z:number)=>number|null,dry:(x:number,z:number,r:number)=>boolean,blocked:(x:number,z:number)=>boolean}
export type Style='stone'|'brick'|'timber'
export type Station={center:Surface,across:Surface[],distance:number}
export type PathPlan={kind:'path',style:Style,width:number,stations:Station[]}
export type Pile={top:Surface,bottom:Surface}
export type BridgePlan={kind:'bridge',style:Style,width:number,stations:Station[],piles:Pile[]}
export type Link=PathPlan|BridgePlan
export type Result<T>={ok:true,plan:T}|{ok:false,reason:'size'|'waypoint'|'overlap'|'water'|'slope'|'bank'|'clearance'|'support'}
const reject=(reason:Extract<Result<Link>,{ok:false}>['reason'])=>({ok:false as const,reason})
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
const finite=(p:Point)=>Number.isFinite(p.x)&&Number.isFinite(p.z)&&Math.abs(p.x)<300&&Math.abs(p.z)<300
const clamp=(v:number)=>Math.max(0,Math.min(1,v))
const step=.28
// Reuses the actual island walking and terrain APIs; a null walking floor on
// a building is not water. Sky air gaps are not pilable seabed.
export function linkSurvey(region:Region,seed:number,reserved:(x:number,z:number)=>boolean=()=>false):Survey{
 const span=spanFor(region)
 const bed=(x:number,z:number)=>height(region,x/span,z/span,seed)*rise
 const walk=(x:number,z:number)=>walkingGround(region,seed,x,z)
 return {walk,bed,dry:(x,z,r)=>drySoil(region,seed,x,z,r),
  blocked:(x,z)=>reserved(x,z)||deck(region,seed,x,z)!==null||onPier(harbor(region,seed),x,z)||(region==='home'&&homePath(x,z,.08)),
  water:(x,z)=>{
   const b=depthAt(region,x,z);if(b)return b.y
   return region!=='sky'&&region!=='deep'&&region!=='moon'&&bed(x,z)<-1.15?tideLine:null
  }}
}
function normal(a:Point,b:Point){const d=gap(a,b);return {x:-(b.z-a.z)/d,z:(b.x-a.x)/d}}
const row=(p:Point,n:Point,width:number,at:(x:number,z:number)=>number):Surface[]=>Array.from({length:5},(_,i)=>{
 const k=(i/4-.5)*width,x=p.x+n.x*k,z=p.z+n.z*k
 return {x,z,y:at(x,z)}
})
function closeToLink(p:Point,a:Point,b:Point){
 const dx=b.x-a.x,dz=b.z-a.z,t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1))
 return {distance:Math.hypot(p.x-mix(a.x,b.x,t),p.z-mix(a.z,b.z,t)),t}
}
function samples(points:readonly Point[]){
 const stations:{p:Point,n:Point,distance:number}[]=[]
 let travelled=0
 for(let i=1;i<points.length;i++){
  const a=points[i-1]!,b=points[i]!,d=gap(a,b),n=normal(a,b),count=Math.ceil(d/step)
  for(let j=0;j<=count;j++){
   if(i>1&&j===0)continue
   let m=n
   if(j===0&&i>1||j===count&&i<points.length-1){
    const next=normal(b,points[i+1]!),sx=n.x+next.x,sz=n.z+next.z,mag=Math.hypot(sx,sz)
    if(mag<1.2)return null
    const nx=sx/mag,nz=sz/mag,scale=1/(nx*n.x+nz*n.z)
    if(scale>1.65)return null
    m={x:nx*scale,z:nz*scale}
   }
   const t=j/count
   stations.push({p:{x:mix(a.x,b.x,t),z:mix(a.z,b.z,t)},n:m,distance:travelled+d*t})
  }
  travelled+=d
 }
 return stations
}
function request(points:readonly Point[],width:number,min:number,max:number){
 if(!Number.isFinite(width)||width<.9||width>2.8||points.length<2||points.length>8||!points.every(finite))return false
 let length=0
 for(let i=1;i<points.length;i++){const d=gap(points[i-1]!,points[i]!);if(d<1.1)return false;length+=d}
 return length>=min&&length<=max
}
export {reject,gap,mix,step,normal,row,closeToLink,samples,request}
