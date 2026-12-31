import {stairPoint,railStair} from './rail-stairs.ts'
import {expressRail} from './west-express.ts'
import {westStation} from './west-station-geometry.js'
import {westStationLayout} from './station-layout.ts'
import {coastDescent,descentRailGap} from './hill-park.ts'
import {along,crossings} from './lighthouse.ts'
import {highlandOutside,hillOutside} from './hill-lawn.ts'

// Canonical rim segments: renderer and narrow walking collision use the
// same survey without extending legacy land reservations.
export type CliffGuard={from:readonly [number,number],to:readonly [number,number],north:boolean}
// Seen from the middle of the lawn, the north-east headland hides a stretch of
// its own shore. Follow the edge there instead of cutting across the grass.
function alongRim(from:readonly [number,number],to:readonly [number,number]){
 const line:(readonly [number,number])[]=[],step=2.5
 let [x,z]=from
 for(let i=0;i<140&&Math.hypot(to[0]-x,to[1]-z)>step*1.4;i++){
  const slope=(u:number,v:number)=>[highlandOutside(u+.05,v)-highlandOutside(u-.05,v),highlandOutside(u,v+.05)-highlandOutside(u,v-.05)].map(d=>d/.1) as [number,number]
  const [a,b]=slope(x,z),l=Math.hypot(a,b)
  x+=b/l*step;z-=a/l*step
  for(let k=0;k<6;k++){const [c,d]=slope(x,z),off=(highlandOutside(x,z)+.55)/(c*c+d*d);x-=c*off;z-=d*off}
  line.push([x,z])
 }
 return line
}
// The railing ends at the parapets of the bridge that leaves the hill.
function besideBridge(g:CliffGuard):CliffGuard[]{
 const b=crossings[0]!,{from:[x,z],to:[u,v]}=g,near=along(b,x,z),far=along(b,u,v),edge=b.half+.3
 if(near.s<-3||near.s>12||Math.min(near.w,far.w)>=edge||Math.max(near.w,far.w)<=-edge)return [g]
 const at=(w:number):readonly [number,number]=>{const t=(w-near.w)/(far.w-near.w);return [x+(u-x)*t,z+(v-z)*t]}
 return [near,far].flatMap(({w},i)=>Math.abs(w)<=edge+.05?[]:[i?{...g,from:at(Math.sign(w)*edge)}:{...g,to:at(Math.sign(w)*edge)}])
}
function cliffGuards():CliffGuard[]{
 const edge=(a:number):readonly [number,number]=>{
  const c=Math.cos(a),s=Math.sin(a);let near=20,far=92
  for(let i=0;i<18;i++){const r=(near+far)/2;if(hillOutside(c*r,-109+s*r)<-.55)near=r;else far=r}
  return [c*near,-109+s*near]
 }
 let last=edge(.62);const segments:CliffGuard[]=[]
 for(let i=1;i<=760;i++){
  const p=edge(.62-i/760*(Math.PI*2-1.24))
  // Where the sports ground joins the hill there is no edge; the rail goes round it.
  if(Math.hypot(p[0]-last[0],p[1]-last[1])<2.3||highlandOutside(...p)<-.6)continue
  for(const to of [...alongRim(last,p),p]){
   const from=last,[u,v]=from;last=to
   // West of the park the edge runs on along the shoulder of the hill.
   if(u<-36&&Math.max(v,to[1])>-83||descentRailGap(u,v)||descentRailGap(...to)||Math.max(v,to[1])>-73&&Math.abs(u)<37)continue
   segments.push(...besideBridge({from,to,north:Math.max(v,to[1])<=-132}))
  }
 }
 // Join the existing white rim to the stair post without resampling the other shore.
 segments.splice(0,2,{from:stairPoint(railStair.top,railStair.side),to:segments[1]!.to,north:false})
 return segments
}
export const highlandCliffGuards=cliffGuards()
// Trim the two ends to the deck, leaving room for a 49 cm stone footing.
// Retain the complete rim on islands without the western express.
const railX=westStation.x+expressRail.center,clear=expressRail.half+.27
const expressRim=highlandCliffGuards.flatMap((g):CliffGuard[]=>{
 const {from:[a,b],to:[x,z]}=g
 if(!g.north||Math.min(a,x)>=railX+clear||Math.max(a,x)<=railX-clear)return [g]
 const pieces:CliffGuard[]=[]
 const cut=(u:number):readonly [number,number]=>[u,b+(z-b)*(u-a)/(x-a)]
 for(const side of [-1,1]){
  const edge=railX+side*clear
  if((a-edge)*side>0)pieces.push({...g,to:cut(edge)})
  if((x-edge)*side>0)pieces.push({...g,from:cut(edge)})
 }
 return pieces
})
export const activeCliffGuards=()=>westStationLayout()?expressRim:highlandCliffGuards
// Join the cut-bank guard back to the two original cliff-rim posts. The
// gently bending legs stay beside the cut within its existing reserve.
export const northGuardConnectorPaths=[-1,1].map(side=>{
 const x=coastDescent.x,top=coastDescent.top
 const points=highlandCliffGuards.filter(g=>g.north).flatMap(g=>[g.from,g.to])
 const endpoint=points.filter(p=>(p[0]-x)*side>0).sort((a,b)=>Math.abs(a[0]-x)-Math.abs(b[0]-x))[0]!
 const offsets=[{dx:coastDescent.half+.24,z:top},{dx:3.20,z:top-.22},{dx:4.42,z:top-1.25},
  {dx:5.10,z:top-2.7},{dx:5.32,z:top-5.0},{dx:5.55,z:top-7.6},{dx:5.48,z:top-9.7}]
 return [...offsets.map(p=>[x+side*p.dx,p.z] as const),endpoint]
})
const northRim=(rim:CliffGuard[])=>[...rim.filter(g=>g.north),
 ...northGuardConnectorPaths.flatMap(path=>path.slice(1).map((to,i)=>({from:path[i]!,to,north:true})))]
const northGuards=northRim(highlandCliffGuards),expressGuards=northRim(expressRim)
export function northGuardBlocked(x:number,z:number,margin=0){
 if(z> -132+margin+.32)return false
 return (westStationLayout()?expressGuards:northGuards).some(({from:[a,b],to:[u,v]})=>{
  if(x<Math.min(a,u)-.32-margin||x>Math.max(a,u)+.32+margin||z<Math.min(b,v)-.32-margin||z>Math.max(b,v)+.32+margin)return false
  const dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  return Math.hypot(x-a-t*dx,z-b-t*dz)<.32+margin
 })
}
