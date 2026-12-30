import {stairs,highlandLevel,stairY,stepCentre} from './hill-steps.ts'
export {stairs,highlandLevel,stairY}
import {railStairGround,railStairNear,stairPoint,railStair} from './rail-stairs.ts'
import {expressRail} from './west-express.ts'
import {westStation} from './west-station-geometry.js'
import {westStationLayout} from './station-layout.ts'
import {expressTree} from './west-express-geometry.js'
import {nearPoints} from '../land/near.ts'
import {coastDescent,descentGround,descentRailGap,descentShape,parkBlocked,parkReserved} from './hill-park.ts'
import {smooth} from '../smooth.ts'
import {shoulderGround,shoulderRise} from './hill-shoulder.ts'
import {slopeGround} from './hill-slope.ts'
import {cascadeBlocked} from './cascade-footprint.ts'
import {crossing,crossingY,isletRise,nearCrossing,onIslet,onTower,towerGround,towerWall} from './lighthouse.ts'

// The hill behind the falls is open country: a broad, level lawn above the
// railway tunnel, won from the sea to the north. World metres.
const lawn={x:0,z:-109,w:62,d:39.5,corner:17} as const
export const hillTerminal={x:28.5,z:-75} as const
const forecourt=[hillTerminal.x,hillTerminal.z+4.1] as const
export const highlandLanes=[
 [[22.4,-40.6],[22.4,-48.9]],
 [[22.4,-64.4],[22.8,-66.4],forecourt],
 [forecourt,[38,-70.9],[39.4,-72.8],[49,-77.5],[53,-83],[53,-138],[49,-154],[crossing.from-1,crossing.z]]
] as const
// Metres outside the lawn; the shore wanders so no edge is drawn by a ruler.
export function highlandOutside(x:number,z:number){
 // Carry the east headland north to the lighthouse bridge, clear of the fishing pier.
 const shoulder=29*smooth(26,52,x)*smooth(-116,-145,z)
 const u=Math.abs(x-lawn.x)-lawn.w+lawn.corner,v=Math.abs(z+shoulder-lawn.z)-lawn.d+lawn.corner
 return Math.hypot(Math.max(0,u),Math.max(0,v))+Math.min(0,Math.max(u,v))-lawn.corner+
  1.3*Math.sin(x*.13+z*.07)+.8*Math.sin(z*.21-x*.09)
}
// Canonical rim segments: renderer and narrow walking collision use the
// same survey without extending legacy land reservations.
export type CliffGuard={from:readonly [number,number],to:readonly [number,number],north:boolean}
// Seen from the middle of the lawn, the north-east headland hides a stretch of
// its own shore. Follow the edge there instead of cutting across the grass.
function alongRim(from:readonly [number,number],to:readonly [number,number]){
 const line:(readonly [number,number])[]=[],step=2.5
 let [x,z]=from
 for(let i=0;i<40&&Math.hypot(to[0]-x,to[1]-z)>step*1.4;i++){
  const slope=(u:number,v:number)=>[highlandOutside(u+.05,v)-highlandOutside(u-.05,v),highlandOutside(u,v+.05)-highlandOutside(u,v-.05)].map(d=>d/.1) as [number,number]
  const [a,b]=slope(x,z),l=Math.hypot(a,b)
  x+=b/l*step;z-=a/l*step
  for(let k=0;k<6;k++){const [c,d]=slope(x,z),off=(highlandOutside(x,z)+.55)/(c*c+d*d);x-=c*off;z-=d*off}
  line.push([x,z])
 }
 return line
}
function cliffGuards():CliffGuard[]{
 const edge=(a:number):readonly [number,number]=>{
  const c=Math.cos(a),s=Math.sin(a);let near=20,far=92
  for(let i=0;i<18;i++){const r=(near+far)/2;if(highlandOutside(c*r,-109+s*r)<-.55)near=r;else far=r}
  return [c*near,-109+s*near]
 }
 let last=edge(.62);const segments:CliffGuard[]=[]
 for(let i=1;i<=760;i++){
  const p=edge(.62-i/760*(Math.PI*2-1.24))
  if(Math.hypot(p[0]-last[0],p[1]-last[1])<2.3)continue
  for(const to of [...alongRim(last,p),p]){
   const from=last,[u,v]=from;last=to
   // West of the park the edge runs on along the shoulder of the hill.
   if(u<-36&&Math.max(v,to[1])>-83||descentRailGap(u,v)||descentRailGap(...to)||Math.max(v,to[1])>-73&&Math.abs(u)<37||
    u>50&&Math.min(Math.abs(v-crossing.z),Math.abs(to[1]-crossing.z))<crossing.half+.5)continue
   segments.push({from,to,north:Math.max(v,to[1])<=-132})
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
// A cliff falls from the lawn to a strip of sand. Heights are in terrain units.
export function highlandShape(x:number,z:number,h:number,level:number){
 if(z>-60)return h
 if(x>68){const rock=isletRise(x,z);if(rock>0)return h+(level-h)*rock}
 if(Math.abs(x)>84)return h
 const out=highlandOutside(x,z),sand=smooth(14,5,out)
 h+=(Math.max(h,-.45)-h)*sand
 // Blend the short level landing at the top step into the hill.
 const landing=smooth(4,1.8,Math.abs(x-stairs.x))*smooth(3,.4,Math.abs(z-stairs.top))
 return descentShape(x,z,h+(level-h)*Math.max(landing,smooth(4.4,.2,out),shoulderRise(x,z)))
}
// Floor of the stairs, the tower and the open hill; null is a wall or an edge,
// and undefined leaves the question to the rest of the island.
export function highlandGround(x:number,z:number,terrain:()=>number):number|null|undefined{
 const steps=railStairGround(x,z)
 if(steps!==undefined)return steps
 const descent=descentGround(x,z)
 if(descent!==undefined)return descent
 const slope=slopeGround(x,z)
 if(slope!==undefined)return slope
 if(z>stairs.bottom||x<-70||x>112)return undefined
 const side=Math.abs(x-stepCentre(z))
 if(z>stairs.top&&side<stairs.half+.55){
  const y=stairY(z)
  return side<stairs.half?y:y>.45?null:undefined
 }
 if(onTower(x,z)){const y=towerGround(x,z);return y===null?null:highlandLevel+y}
 const deck=crossingY(x,z)
 if(deck!==undefined)return deck===null?null:highlandLevel+deck
 if(onIslet(x,z))return highlandLevel
 const shoulder=shoulderGround(x,z,terrain)
 if(shoulder!==undefined)return shoulder
 if(z>-62.5||x>70)return undefined
 const y=terrain()
 return y>6.1&&(z>-74&&Math.abs(x)<37||highlandOutside(x,z)<-1)?y:undefined
}
// A few trees along the way; the rest of the lawn is free for everybody's own plans.
export const highlandTrees=[[38.6,-63.6],[39.5,-86],[19,-87],[33,-96],[-20,-72],[-27,-71],[-32,-84],[-50,-88],[-54,-112],[-38,-136],[-8,-140],[22,-138],[50,-128],[47,-113],[3,-114]] as const
// Boulders and the stream above the falls.
const torrent=(x:number,z:number,margin=0)=>Math.abs(x)<15.5+margin&&z>-94-margin&&z<-60
const nearHillTree=nearPoints(highlandTrees)
// Two of the trees make way for the station in the west.
const nearTrunk=[nearHillTree,nearPoints(highlandTrees.map(([a,b])=>expressTree(a,b)))] as const
export const highlandBlocked=(x:number,z:number)=>z<-50&&(northGuardBlocked(x,z)||parkBlocked(x,z)||cascadeBlocked(x,z)||onTower(x,z)&&towerWall(x,z)||nearTrunk[westStationLayout()?1:0](x,z,.95))
export const highlandReserved=(x:number,z:number,margin=0)=>z<-48&&(railStairNear(x,z,margin)||parkReserved(x,z,margin)||torrent(x,z,.6+margin)||Math.abs(x-stairs.x)<stairs.half+.9+margin&&z>stairs.top-1||onTower(x,z,1.2+margin)||nearCrossing(x,z,margin)||nearHillTree(x,z,1.9+margin))
