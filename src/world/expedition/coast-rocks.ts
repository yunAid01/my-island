import type {IslandId} from '../land/islands.ts'
import {harbor} from '../harbor/harbor.ts'
import {spanFor} from '../land/scale.ts'
import {expeditionHeight} from '../travel/expedition-expansion.ts'
import {coastAt,hasCoast} from './coast.ts'

export type CoastRock={x:number,y:number,z:number,size:number,tall:number,turn:number}
// Rocks stand in the shallows just off the walkable edge, in twos and threes,
// so none of them is in anyone's way. The moon has no sea: there they stay low
// on the rim. Boats keep a wide, clear way to the pier.
export function coastRocks(id:IslandId,seed:number){
 const out:CoastRock[]=[]
 if(!hasCoast(id))return out
 const unit=spanFor(id),port=harbor(id,seed),dry=id==='moon'
 let n=seed*389+70001
 const rnd=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 const wet=(x:number,z:number)=>{
  if(Math.abs(x-port.x)<34&&z>port.start-6)return false
  const c=coastAt(id,x/unit,z/unit,seed)
  return !c.lake&&c.from>1&&(dry?c.inland>.04&&c.inland<.35:c.inland<-.1&&c.inland>-.8)
 }
 for(let i=0;i<6000&&out.length<54;i++){
  const a=rnd()*Math.PI*2,r=(11+9*rnd())*unit,x=r*Math.cos(a),z=r*Math.sin(a)
  if(!wet(x,z)||out.some(p=>Math.hypot(p.x-x,p.z-z)<13))continue
  const group=1+Math.floor(rnd()*3.4),big=(dry?.7:1.5)+(dry?.7:1.9)*rnd()
  for(let k=0;k<group;k++){
   const b=a+k*2.2,u=x+(k?big*1.25*Math.cos(b):0),v=z+(k?big*1.25*Math.sin(b):0),size=big*(k?.35+.25*rnd():1)
   if(!wet(u,v))continue
   const bed=expeditionHeight(id,u/unit,v/unit,seed)*2.8
   out.push({x:u,z:v,size,tall:.62+.45*rnd(),turn:rnd()*6.283,y:dry?bed+size*.18:Math.max(bed,-2.1)+size*.12})
  }
 }
 return out
}
