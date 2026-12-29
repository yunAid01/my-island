import {walkingGround} from './journey.ts'
import {height,type Region} from './terrain.ts'
import {spanFor} from './scale.ts'
import {rise,harbor,onPier} from './harbor.ts'
import {deck} from './deck.ts'
import {tideLine} from './marina.ts'
import {depthAt} from './basins.ts'
import {drySoil,homePath} from './placement.ts'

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
export function planPath(s:Survey,points:readonly Point[],width:number,style:Style):Result<PathPlan>{
 if(!request(points,width,1.1,60))return reject('size')
 const stations:Station[]=[],source=samples(points)
 if(!source)return reject('waypoint')
 for(const {p,n,distance} of source){
  // Disallow intersecting non-local strips (not adjacent samples or the
  // deliberately joined mitres). Endpoint selection stays independent.
  for(const old of stations)if(distance-old.distance>width*2.25&&gap(p,old.center)<width*.94)return reject('overlap')
  const across=row(p,n,width,(x,z)=>{
   if(s.blocked(x,z)||s.water(x,z)!==null)return NaN
   return (s.walk(x,z)??NaN)+.026
  })
  if(across.some(q=>!Number.isFinite(q.y)))return reject('water')
  const center=across[2]!,previous=stations.at(-1)
  if(Math.max(...across.map(q=>q.y))-Math.min(...across.map(q=>q.y))>width*.42)return reject('slope')
  if(previous&&across.some((q,i)=>Math.abs(q.y-previous.across[i]!.y)>Math.max(.16,gap(q,previous.across[i]!)*.58)))return reject('slope')
  stations.push({center,across,distance})
 }
 return {ok:true,plan:{kind:'path',style,width,stations}}
}

export function planBridge(s:Survey,a:Point,b:Point,width:number,style:Style):Result<BridgePlan>{
 if(!request([a,b],width,3.2,48))return reject('size')
 const length=gap(a,b),n=normal(a,b),ay=s.walk(a.x,a.z),by=s.walk(b.x,b.z)
 const dir={x:(b.x-a.x)/length,z:(b.z-a.z)/length}
 if(ay===null||by===null||!s.dry(a.x,a.z,width*.43)||!s.dry(b.x,b.z,width*.43))return reject('bank')
 // Keep actual walkable approaches on both shores, not an abrupt endpoint.
 for(const [p,sgn] of [[a,-1],[b,1]] as const){
  for(const d of [0,.4,.8])for(const off of [-width*.4,0,width*.4]){
   const x=p.x+dir.x*sgn*d+n.x*off,z=p.z+dir.z*sgn*d+n.z*off
   if(s.blocked(x,z)||s.walk(x,z)===null||s.water(x,z)!==null)return reject('bank')
  }
 }
 const count=Math.ceil(length/step),stations:Station[]=[],piles:Pile[]=[]
 let wet=0
 for(let i=0;i<=count;i++){
  const t=i/count,p={x:mix(a.x,b.x,t),z:mix(a.z,b.z,t)}
  // Small convex camber; endpoints stay flush to terrain, with no steps.
  const y=mix(ay,by,t)+Math.sin(Math.PI*t)*Math.min(.48,length*.034)
  const across=row(p,n,width,()=>y)
  for(const q of across){
   const floor=s.walk(q.x,q.z),water=s.water(q.x,q.z)
   if(s.blocked(q.x,q.z))return reject('overlap')
   if(floor===null&&water===null)return reject('clearance')
   if(water!==null){if(s.bed(q.x,q.z)<water)wet++;if(y<Math.max(water+.2,s.bed(q.x,q.z)-.14))return reject('clearance')}
   if(floor!==null&&floor>y+.14)return reject('clearance')
   if((i===0||i===count)&&floor!==null&&Math.abs(floor-y)>.16)return reject('bank')
  }
  const previous=stations.at(-1)
  if(previous&&Math.abs(previous.center.y-y)>gap(previous.center,p)*.36)return reject('slope')
  stations.push({center:{...p,y},across,distance:t*length})
 }
 if(wet<5)return reject('water')
 // Two bank abutments and intermediate piles founded on actual sampled soil
 // or seabed. Never stop a leg in mid-air or place it on a house.
 const bays=Math.max(2,Math.ceil(length/2.4))
 for(let i=0;i<=bays;i++){
  const t=i/bays,j=Math.round(t*count),station=stations[j]!
  for(const side of [-1,1]){
   const p=station.center,x=p.x+n.x*width*.39*side,z=p.z+n.z*width*.39*side
   const bed=s.water(x,z)!==null?s.bed(x,z):s.walk(x,z)
   if(bed===null||!Number.isFinite(bed)||p.y-bed>12||bed>p.y+.1)return reject('support')
   piles.push({top:{x,y:p.y-.12,z},bottom:{x,y:Math.min(bed-.18,p.y-.24),z}})
  }
 }
 return {ok:true,plan:{kind:'bridge',style,width,stations,piles}}
}

// A separate overlay for later authoritative integration: no global terrain
// state mutation. The rendered deck and future movement use the same profile.
export function bridgeFloor(plan:BridgePlan,x:number,z:number):number|null{
 let best=Infinity,y:number|null=null
 for(let i=1;i<plan.stations.length;i++){
  const a=plan.stations[i-1]!.center,b=plan.stations[i]!.center
  const dx=b.x-a.x,dz=b.z-a.z,raw=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)
  if(raw<0||raw>1)continue
  const q=closeToLink({x,z},a,b)
  if(q.distance<best&&q.distance<=plan.width*.5){best=q.distance;y=mix(a.y,b.y,q.t)}
 }
 return y
}
// Fence panels follow the same terrain survey. Every post sinks 12 cm
// into sampled soil and the two rails follow the exact grade between posts.
export type FencePlan={posts:Surface[],height:number}
export function planFence(s:Survey,points:readonly Point[],height=.9):FencePlan|null{
 if(!request(points,1.0,1.1,48)||height<.65||height>1.4)return null
 const posts:Surface[]=[]
 for(let i=1;i<points.length;i++){
  const a=points[i-1]!,b=points[i]!,d=gap(a,b),count=Math.ceil(d/1.05)
  for(let j=0;j<=count;j++){
   if(i>1&&j===0)continue
   const x=mix(a.x,b.x,j/count),z=mix(a.z,b.z,j/count),y=s.walk(x,z)
   if(y===null||s.water(x,z)!==null||!s.dry(x,z,.11)||s.blocked(x,z))return null
   const previous=posts.at(-1)
   if(previous){
    if(Math.abs(previous.y-y)>gap(previous,{x,z})*.52)return null
    for(const t of [.25,.5,.75]){
     const u=mix(previous.x,x,t),v=mix(previous.z,z,t),h=s.walk(u,v)
     if(h===null||s.water(u,v)!==null||s.blocked(u,v)||Math.abs(h-mix(previous.y,y,t))>.18)return null
    }
   }
   posts.push({x,y,z})
  }
 }
 return {posts,height}
}