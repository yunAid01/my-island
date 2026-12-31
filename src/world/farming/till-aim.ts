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
 const x=who.x+ahead*Math.sin(who.yaw),z=who.z+ahead*Math.cos(who.yaw)
 let best:C|undefined,least=Infinity
 for(const c of cells){
  if(Math.hypot(c.x-who.x,c.z-who.z)>reach)continue
  const score=Math.hypot(c.x-x,c.z-z)-(beds.some(b=>next(b,c))?beside:0)-(last&&last.x===c.x&&last.z===c.z?steady:0)
  if(score<least){least=score;best=c}
 }
 return best
}
/** Standing on the soil itself, not merely next to it. */
export const standsOn=(who:Cell,bed:Cell)=>Math.abs(who.x-bed.x)<1.05&&Math.abs(who.z-bed.z)<1.05
