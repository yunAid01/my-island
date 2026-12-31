import {lengthOf} from '../land/path-network.ts'
import {gap,type Point} from './day-plan.ts'

// Where a group of neighbours spends its time when everybody lives in another
// part of the island: some places near each home, and one between every two
// homes that are not too long a walk apart.
type Isle={
 homes:readonly Point[],way:(a:Point,b:Point)=>Point[],level:(p:Point)=>boolean,salt:number,far:number,own:number,
 taken?:readonly Point[],airy?:(p:Point)=>boolean
}
export function haunts({homes,way,level,salt,far,own,taken=[],airy=()=>true}:Isle){
 const spots:Point[]=[],rounds:number[][]=homes.map(()=>[])
 const free=(p:Point)=>!spots.some(q=>gap(p,q)<4.2)&&!taken.some(q=>gap(p,q)<3.8)&&!homes.some(q=>gap(p,q)<2.6)&&level(p)
 // The first good place round a point; strict about lanes only while there is choice.
 function around(near:Point,least:number,most:number,ok:(p:Point)=>boolean){
  for(let i=0;i<150;i++){
   const a=i*2.4+salt%7,r=least+(most-least)*((i*37%101)/101),p={x:near.x+r*Math.cos(a),z:near.z+r*Math.sin(a)}
   if((i>100||airy(p))&&free(p)&&ok(p))return p
  }
  return undefined
 }
 homes.forEach((home,i)=>{
  for(let k=0;k<own;k++){
   const p=around(home,3,12+4*k,p=>{const w=way(home,p);return w.length>0&&lengthOf(w)<34})
   if(p){rounds[i]!.push(spots.length);spots.push(p)}
  }
 })
 homes.forEach((a,i)=>homes.forEach((b,j)=>{
  if(j<=i)return
  const path=way(a,b),long=lengthOf(path)
  if(!path.length||long/2>far)return
  const p=around(partway(path,long/2),0,9,p=>way(a,p).length>0&&way(b,p).length>0)
  if(!p)return
  rounds[i]!.push(spots.length);rounds[j]!.push(spots.length);spots.push(p)
 }))
 return {spots,rounds}
}
export function partway(path:readonly Point[],d:number):Point{
 for(let i=1;i<path.length;i++){
  const a=path[i-1]!,b=path[i]!,l=gap(a,b)
  if(d<=l)return {x:a.x+(b.x-a.x)*d/(l||1),z:a.z+(b.z-a.z)*d/(l||1)}
  d-=l
 }
 return path.at(-1)!
}
