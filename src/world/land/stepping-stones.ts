import {islandPaths} from './island-paths.ts'
import type {IslandId} from './islands.ts'
import {stillGround} from '../travel/journey.ts'

/** A stone for every stride along the quiet ways out to the look-outs, a little to the left and right in turn. */
export function steppingStones(id:IslandId,seed:number){
 const {lines,looks,near}=islandPaths(id,seed),out:{x:number,z:number,turn:number,size:number}[]=[]
 const paved=lines.filter((_,i)=>looks[i]!=='stones')
 for(const [n,line] of lines.entries()){
  if(looks[n]!=='stones')continue
  let next=1.9,k=0
  for(let i=1;i<line.length;i++){
   const a=line[i-1]!,b=line[i]!,d=Math.hypot(b.x-a.x,b.z-a.z)
   for(;next<d;next+=1.12,k++){
    const u=next/d,side=(k%2?.2:-.2)+.07*Math.sin(k*3.1),x=a.x+(b.x-a.x)*u-(b.z-a.z)/d*side,z=a.z+(b.z-a.z)*u+(b.x-a.x)/d*side
    // None on planks, ice or bare rock steps: only where grass or sand holds it.
    const y=stillGround(id,seed,x,z)
    if(y===null||[[.5,0],[-.5,0],[0,.5],[0,-.5]].some(([p,q])=>Math.abs((stillGround(id,seed,x+p!,z+q!)??9)-y)>.24))continue
    if(near(x,z,1.7)&&paved.some(l=>beside(l,x,z,1.75)))continue
    out.push({x,z,turn:Math.atan2(b.x-a.x,b.z-a.z)+.5*Math.sin(k*2.7),size:.82+.16*Math.sin(k*1.9)})
   }
   next-=d
  }
 }
 return out
}
function beside(line:readonly {x:number,z:number}[],x:number,z:number,reach:number){
 for(let i=1;i<line.length;i++){
  const a=line[i-1]!,b=line[i]!,u=b.x-a.x,v=b.z-a.z,t=Math.max(0,Math.min(1,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v||1)))
  if(Math.hypot(x-a.x-u*t,z-a.z-v*t)<reach)return true
 }
 return false
}
