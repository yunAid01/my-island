import {charted,surveyed} from '../life/surveyed-walks.ts'
import {finish,type Slow} from '../../slow-work.ts'
import {walkingGround} from '../../travel/journey.ts'
import {gap,wanderPass,type Point,type Path} from '../life/resident-ground.ts'
import {residentCanRest,residentRailPass} from '../life/resident-rail.ts'
import {hillYard} from './hill-hamlet.ts'
// Square loop with rounded corners round the hill park, clear of the houses, the sea
// stairs and the station. It starts at the corner nearest to the runners' doors.
const corners=[[8,-114.2],[8,-143],[-45,-143],[-45,-114.2]] as const
export function groupRunGround(x:number,z:number){
 if(x>hillYard.left-.6&&x<hillYard.right+.6&&z>hillYard.back-.6&&z<hillYard.front+.6)return false
 if(x>-56&&x<-43.5&&z>-110&&z<-90)return false
 return [-.35,0,.35].every(u=>[-.35,0,.35].every(v=>wanderPass(x+u,z+v)&&residentRailPass(x+u,z+v)&&residentCanRest(x+u,z+v)&&walkingGround('home',0,x+u,z+v)===6.9))
}
const shape=(points:Point[]):Path=>{
 const lengths=points.slice(1).map((p,i)=>gap(points[i]!,p))
 return {points,lengths,total:lengths.reduce((a,b)=>a+b,0)}
}
function* cleared(path:Path,pass:(x:number,z:number)=>boolean):Slow<boolean>{
 for(const [i,p] of path.points.entries()){
  if(!pass(p.x,p.z))return false
  if(!i)continue
  const a=path.points[i-1]!,n=Math.max(1,Math.ceil(gap(a,p)/.14))
  for(let j=1;j<=n;j++){yield;if(!pass(a.x+(p.x-a.x)*j/n,a.z+(p.z-a.z)*j/n))return false}
 }
 return true
}
export const runningLoop=()=>finish(loopPlan())
// The track and the runners share it, and the ground under it never changes.
let known:Path|undefined
// While the survey stands, the test of the book has already walked every step.
export function* loopPlan():Slow<Path|undefined>{
 if(known)return known
 const points:Point[]=[]
 for(const [i,[x,z]] of corners.entries()){
  const a=corners[(i+corners.length-1)%corners.length]!,b=corners[(i+1)%corners.length]!,d={x,z}
  const p=(q:readonly [number,number])=>{const l=gap(d,{x:q[0],z:q[1]}),t=Math.min(3.2,l*.33)/l;return {x:x+(q[0]-x)*t,z:z+(q[1]-z)*t}}
  const from=p(a),to=p(b)
  for(let j=0;j<=8;j++){
   const u=j/8,v=1-u
   points.push({x:v*v*from.x+2*v*u*x+u*u*to.x,z:v*v*from.z+2*v*u*z+u*u*to.z})
  }
 }
 points.push({...points[0]!})
 const loop=shape(points)
 return charted()||(yield* cleared(loop,groupRunGround))?known=loop:undefined
}
export function* groupRunApproach(from:Point,to:Point,occupied:readonly Point[]):Slow<Path|undefined>{
 const pass=(x:number,z:number)=>groupRunGround(x,z)&&occupied.every(p=>Math.hypot(x-p.x,z-p.z)>2.65)
 const steps=yield* surveyed(from,to,pass,'run')
 if(!steps.length||gap(steps.at(-1)!,to)>.01)return
 const path=shape([from,...steps])
 return charted()||(yield* cleared(path,pass))?path:undefined
}
