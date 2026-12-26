import {route} from '../../footpath.ts'
import {walkingGround} from '../../journey.ts'
import {gap,wanderPass,type Point,type Path} from '../life/resident-ground.ts'
import {residentCanRest,residentRailPass} from '../life/resident-rail.ts'
import {hillYard} from './hill-hamlet.ts'
// Rounded loop in the public west lawn, clear of the house, stream and station.
const corners=[[-7,-124],[-12,-131],[-30,-131],[-36,-125],[-37,-116],[-32,-109],[-24,-112],[-16,-109],[-8,-115]] as const
export function groupRunGround(x:number,z:number){
 if(x>hillYard.left-.6&&x<hillYard.right+.6&&z>hillYard.back-.6&&z<hillYard.front+.6)return false
 if(x>-56&&x<-43.5&&z>-110&&z<-90)return false
 return [-.35,0,.35].every(u=>[-.35,0,.35].every(v=>wanderPass(x+u,z+v)&&residentRailPass(x+u,z+v)&&residentCanRest(x+u,z+v)&&walkingGround('home',0,x+u,z+v)===6.9))
}
const shape=(points:Point[]):Path=>{
 const lengths=points.slice(1).map((p,i)=>gap(points[i]!,p))
 return {points,lengths,total:lengths.reduce((a,b)=>a+b,0)}
}
function cleared(path:Path,pass:(x:number,z:number)=>boolean){
 return path.points.every((p,i)=>{
  if(!pass(p.x,p.z))return false
  if(!i)return true
  const a=path.points[i-1]!,n=Math.max(1,Math.ceil(gap(a,p)/.14))
  return Array.from({length:n},(_,j)=>(j+1)/n).every(t=>pass(a.x+(p.x-a.x)*t,a.z+(p.z-a.z)*t))
 })
}
export function runningLoop():Path|undefined{
 const points:Point[]=[]
 for(const [i,[x,z]] of corners.entries()){
  const a=corners[(i+corners.length-1)%corners.length]!,b=corners[(i+1)%corners.length]!,d={x,z}
  const p=(q:readonly [number,number])=>{const l=gap(d,{x:q[0],z:q[1]}),t=Math.min(2.4,l*.33)/l;return {x:x+(q[0]-x)*t,z:z+(q[1]-z)*t}}
  const from=p(a),to=p(b)
  for(let j=0;j<=8;j++){
   const u=j/8,v=1-u
   points.push({x:v*v*from.x+2*v*u*x+u*u*to.x,z:v*v*from.z+2*v*u*z+u*u*to.z})
  }
 }
 points.push({...points[0]!})
 const loop=shape(points)
 return cleared(loop,groupRunGround)?loop:undefined
}
export function groupRunApproach(from:Point,to:Point,occupied:readonly Point[]):Path|undefined{
 const pass=(x:number,z:number)=>groupRunGround(x,z)&&occupied.every(p=>Math.hypot(x-p.x,z-p.z)>1.8)
 const steps=route(from,to,pass,.12)
 if(!steps.length||gap(steps.at(-1)!,to)>.01)return
 const path=shape([from,...steps])
 return cleared(path,pass)?path:undefined
}
