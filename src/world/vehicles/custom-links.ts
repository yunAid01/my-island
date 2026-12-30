import { reject,gap,mix,step,normal,row,closeToLink,samples,request,type Point,type Surface,type Survey,type Style,type Station,type PathPlan,type Pile,type BridgePlan,type Result } from '../city/link-survey.ts'
export {type Point,type Surface,type Survey,type Style,type Station,type PathPlan,type Pile,type BridgePlan,type Link,type Result,linkSurvey} from '../city/link-survey.ts'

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