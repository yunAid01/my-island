import {capeGap} from '../homestead/capes.ts'
import {longShoreGap} from '../homestead/long-shore.ts'
import {roadDeck} from '../homestead/roads.ts'
import {homeHeight} from '../homes/home.ts'
import {rise,span} from '../harbor/harbor.ts'
import {tideLine} from '../harbor/marina.ts'
import type {Kind} from './kinds.ts'
import type {Piece} from './pieces.ts'
import {place,spread} from './shape.ts'

// Where a pier can start: its foot on the beach, its end over water deep
// enough to fish, and every board above both the sand and the waves.
type Ground=(x:number,z:number)=>number|null
/** Metres inside the nearest shore: of a home, or of the land below the hill. */
const shoreGap=(x:number,z:number)=>Math.max(capeGap(x,z),longShoreGap(x,z))
export const seaBed=(x:number,z:number)=>homeHeight(x/span,z/span)*rise
const say='바닷가에 걸쳐서 놓아 줘. 넓은 쪽이 바다로 가야 해.',deep=tideLine-.55
export function landing(p:Piece,kind:Kind,ground:Ground,bed:(x:number,z:number)=>number):{y:number}|{error:string}{
 let low=Infinity,high=-Infinity
 for(const [x,z] of spread(p,kind.base,.6,.1)){
  const y=ground(x,z)
  if(y===null||roadDeck(x,z)!==undefined)return {error:say}
  low=Math.min(low,y);high=Math.max(high,y)
 }
 if(high>.15||high-low>kind.slope)return {error:say}
 const y=Math.max(high+.1,tideLine+.62),stage=kind.bulk!.at(-1)!
 for(const b of kind.bulk!)for(const [x,z] of spread(p,b,1.1,.05))if(bed(x,z)>y-.02||roadDeck(x,z)!==undefined)return {error:say}
 const front=stage.z!+stage.d/2
 for(const v of [front-.3,front+2.8])for(const u of [-stage.w/2,0,stage.w/2]){
  const [x,z]=place(p,u,v)
  if(bed(x,z)>deep||ground(x,z)!==null)return {error:say}
 }
 return {y}
}
// The closest beach to a place where a pier fits, looking all round the island.
export function nearestPier(from:{x:number,z:number},fit:(x:number,z:number)=>Piece|undefined):Piece|undefined{
 const shores=Array.from({length:32},(_,i)=>{
  const s=Math.sin(i*Math.PI/16),c=Math.cos(i*Math.PI/16)
  for(let r=0;r<90;r+=1.5)if(shoreGap(from.x+r*s,from.z+r*c)<0)return {x:from.x+r*s,z:from.z+r*c,r}
  return undefined
 }).filter(p=>p!==undefined).sort((a,b)=>a.r-b.r)
 for(const p of shores){const q=fit(p.x,p.z);if(q)return q}
 return undefined
}
// The nearest good spot along the line from the lawn straight out to sea.
export function moor(p:Piece,kind:Kind,fits:(q:Piece)=>boolean):Piece|undefined{
 const h=2.5,dx=shoreGap(p.x+h,p.z)-shoreGap(p.x-h,p.z),dz=shoreGap(p.x,p.z+h)-shoreGap(p.x,p.z-h),l=Math.hypot(dx,dz)
 if(!(l>.2))return
 const turn=Math.atan2(-dx,-dz)*180/Math.PI,foot=kind.base.z!,out=[-dx/l,-dz/l] as const
 const tries=Array.from({length:73},(_,i)=>(i-36)*.4).map(t=>{
  const q={...p,turn,x:p.x+out[0]*t,z:p.z+out[1]*t},[x,z]=place(q,0,foot)
  return {q,t,y:seaBed(x,z)}
 }).filter(o=>o.y<-.35&&o.y>-1.3).sort((a,b)=>Math.abs(a.t)-Math.abs(b.t)).slice(0,8)
 return tries.find(o=>fits(o.q))?.q
}
