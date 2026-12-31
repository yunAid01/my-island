import type {Spot} from '../homestead/wild-shore.ts'

// The road of a school bus, a sample a metre: `gate` is its level crossing and
// `bridge` where the planks begin. `side` and `far` tell on which side of it the two lay-bys are. The
// road on the hill has neither crossing nor bridge.
export type Road={line:readonly Spot[],rise:readonly number[],length:number,gate:number,bridge:number,side:1|-1,far:1|-1,pace:readonly number[]}
// No faster round a bend than the passengers like, and brakes on well before it.
export function bends(line:readonly Spot[]){
 const limit=line.map((_,k)=>{
  const [a,b,c]=[line[Math.max(0,k-3)]!,line[k]!,line[Math.min(line.length-1,k+3)]!],turn=Math.atan2(c[0]-b[0],c[1]-b[1])-Math.atan2(b[0]-a[0],b[1]-a[1])
  return k<3||k>line.length-4?99:Math.sqrt(4*3/Math.max(1e-3,Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn)))))
 })
 return line.map((_,k)=>{let most=99;for(let j=Math.max(0,k-14);j<=Math.min(line.length-1,k+14);j++)most=Math.min(most,Math.sqrt(limit[j]!**2+9*Math.abs(j-k)));return most})
}
