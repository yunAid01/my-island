/** Which square the shovel is meant for. World metres; yaw 0 looks south (+z). */
export type Cell={x:number,z:number}
export type Digger=Cell&{yaw:number}
/** A square this near needs no careful step: the player walks up to it alone. The meadow's rows lie further apart. */
export const tillReach=4.7,meadowReach=5.6
const ahead=1.7,beside=.6,steady=.55
const next=(a:Cell,b:Cell)=>Math.abs(Math.hypot(a.x-b.x,a.z-b.z)-3)<.3
/**
 * The free square before the player, forgiving about where they stand: one that
 * carries on an existing bed is favoured, and the last choice holds until
 * another is clearly meant, so the marker never flickers between two.
 */
export function aimTill<C extends Cell>(cells:readonly C[],who:Digger,beds:readonly Cell[],last?:Cell,reach=tillReach):C|undefined{
 const {x,z}=before(who)
 let best:C|undefined,least=Infinity
 for(const c of cells){
  if(Math.hypot(c.x-who.x,c.z-who.z)>reach)continue
  const score=Math.hypot(c.x-x,c.z-z)-(beds.some(b=>next(b,c))?beside:0)-(last&&last.x===c.x&&last.z===c.z?steady:0)
  if(score<least){least=score;best=c}
 }
 return best
}
/** The place at somebody's feet, `d` metres before them. */
export const before=(who:Digger,d=ahead):Cell=>({x:who.x+d*Math.sin(who.yaw),z:who.z+d*Math.cos(who.yaw)})
const row=[[3,0],[-3,0],[0,3],[0,-3]] as const,loose=2.2,join=.9,ragged=1.2,hold=.35
/**
 * Places for a new bed on open lawn, best first: right where `want` is, by the
 * metre. Close to another bed the place that continues its row comes before one
 * that would leave a crooked gap.
 */
export function lawnSpots(want:Cell,who:Cell,beds:readonly Cell[],last?:Cell):Cell[]{
 const list:(Cell&{score:number})[]=[],near=beds.filter(b=>Math.hypot(b.x-want.x,b.z-want.z)<7)
 const add=(x:number,z:number,extra:number)=>{
  if(near.some(b=>Math.abs(b.x-x)<2.5&&Math.abs(b.z-z)<2.5)||Math.hypot(x-who.x,z-who.z)>tillReach)return
  list.push({x,z,score:Math.hypot(x-want.x,z-want.z)+extra-(last?.x===x&&last.z===z?hold:0)})
 }
 for(const b of near)for(const [dx,dz] of row)add(b.x+dx,b.z+dz,-join)
 const u=Math.round(want.x),v=Math.round(want.z)
 for(let x=u-2;x<=u+2;x++)for(let z=v-2;z<=v+2;z++)
  if(Math.hypot(x-want.x,z-want.z)<=loose)add(x,z,near.some(b=>Math.abs(b.x-x)<4.2&&Math.abs(b.z-z)<4.2)?ragged:0)
 return list.sort((a,b)=>a.score-b.score).map(({x,z})=>({x,z}))
}
/** Close enough to a tap on the ground to be what was meant. */
export const tapped=(c:Cell,at:Cell)=>Math.abs(c.x-at.x)<=1.6&&Math.abs(c.z-at.z)<=1.6
/** The square a tap means: a finger points at the place itself, not ahead of it. */
export const underTap=<C extends Cell>(cells:readonly C[],at:Cell):C|undefined=>
 cells.filter(c=>tapped(c,at)).sort((a,b)=>Math.hypot(a.x-at.x,a.z-at.z)-Math.hypot(b.x-at.x,b.z-at.z))[0]
/** Standing on the soil itself, not merely next to it. */
export const standsOn=(who:Cell,bed:Cell)=>Math.abs(who.x-bed.x)<1.05&&Math.abs(who.z-bed.z)<1.05
