import {nodes,ways} from './ways-book.ts'
import {gap,wanderPass,type Path,type Point} from '../life/resident-ground.ts'
import {residentRailPass} from '../life/resident-rail.ts'

// The shortest way between two places of the book. `room` says for every
// stretch how many may walk beside each other: 2, 1 or in single file (0).
export type Way=Path&{room:readonly number[]}
type Edge={to:string,room:number,at:readonly Point[],long:number}
export const nodeAt=(id:string):Point=>({x:nodes[id]![0],z:nodes[id]![1]})
// Read out of the book when somebody first sets out.
let known:Map<string,Edge[]>|undefined
function edges(){
 if(known)return known
 const all=known=new Map<string,Edge[]>(),join=(from:string,edge:Edge)=>{const list=all.get(from);if(list)list.push(edge);else all.set(from,[edge])}
 for(const [a,b,room,...flat] of ways){
  const at=[nodeAt(a)]
  for(let k=0;k<flat.length;k+=2)at.push({x:flat[k]!,z:flat[k+1]!})
  at.push(nodeAt(b))
  const long=at.slice(1).reduce((sum,p,k)=>sum+gap(p,at[k]!),0)
  join(a,{to:b,room,at,long});join(b,{to:a,room,at:[...at].reverse(),long})
 }
 return all
}
type Reach=ReadonlyMap<string,{long:number,from?:string,by?:Edge}>
const reaches=new Map<string,Reach>()
function reach(start:string):Reach{
 const known=reaches.get(start);if(known)return known
 const best=new Map<string,{long:number,from?:string,by?:Edge}>([[start,{long:0}]]),done=new Set<string>()
 for(;;){
  let at:string|undefined,long=Infinity
  for(const [id,r] of best)if(!done.has(id)&&r.long<long){at=id;long=r.long}
  if(at===undefined)break
  done.add(at)
  for(const by of edges().get(at)??[])if(long+by.long<(best.get(by.to)?.long??Infinity))best.set(by.to,{long:long+by.long,from:at,by})
 }
 reaches.set(start,best)
 return best
}
export const distance=(a:string,b:string)=>reach(a).get(b)?.long??Infinity
/** The way through all these places, one after the other. */
export function wayThrough(stops:readonly string[]):Way{
 const points:Point[]=[nodeAt(stops[0]!)],room:number[]=[]
 for(let k=1;k<stops.length;k++){
  const known=reach(stops[k-1]!),legs:Edge[]=[]
  for(let at=stops[k]!;at!==stops[k-1];){const r=known.get(at)!;legs.unshift(r.by!);at=r.from!}
  for(const leg of legs)for(const p of leg.at.slice(1))if(gap(p,points.at(-1)!)>1e-6){points.push(p);room.push(leg.room)}
 }
 for(let k=1;k<points.length-1;)k=unspun(points,room,k)
 for(let round=0;round<3;round++)rounded(points,room)
 const lengths=points.slice(1).map((p,k)=>gap(p,points[k]!))
 return {points,lengths,room,total:lengths.reduce((a,b)=>a+b,0)}
}
/** Whether the straight line between two points is open ground. */
export const clear=(a:Point,b:Point)=>{const n=Math.ceil(gap(a,b)/.35);for(let i=0;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;if(!wanderPass(x,z)||!residentRailPass(x,z))return false}return true}
const towards=(a:Point,b:Point,d:number)=>{const u=d/gap(a,b);return {x:a.x+(b.x-a.x)*u,z:a.z+(b.z-a.z)*u}}
const bendAt=(a:Point,at:Point,b:Point)=>((at.x-a.x)*(b.x-at.x)+(at.z-a.z)*(b.z-at.z))/(gap(a,at)*gap(at,b))
// In and out of a dead end by the same line: turn round before it, where there is room.
function unspun(points:Point[],room:number[],k:number){
 const a=points[k-1]!,at=points[k]!,b=points[k+1]!
 if(bendAt(a,at,b)>-.6)return k+1
 const cut=Math.min(3,gap(a,at),gap(at,b)),p=towards(at,a,cut),q=towards(at,b,cut)
 if(gap(p,q)>.05&&!clear(p,q))return k+1
 const fresh=[p,q].filter((v,i,all)=>gap(v,a)>.05&&gap(v,b)>.05&&!(i&&gap(v,all[0]!)<=.05)),least=Math.min(room[k-1]!,room[k]!)
 const before=gap(p,a)>.05?[room[k-1]!]:[],after=gap(q,b)>.05?[room[k]!]:[]
 points.splice(k,1,...fresh)
 // One stretch fewer or more than there are corners between the two neighbours.
 const rooms=[...before,...after];while(rooms.length<fresh.length+1)rooms.splice(before.length,0,least)
 room.splice(k-1,2,...rooms.slice(0,fresh.length+1))
 return Math.max(1,k-1)
}
// Cuts every sharp corner as far as the ground is open, so that a file of people
// never turns on its heel, and never walks up to a crossing of ways only to come back.
function rounded(points:Point[],room:number[]){
 for(let k=points.length-2;k>0;k--){
  const a=points[k-1]!,at=points[k]!,b=points[k+1]!,la=gap(a,at),lb=gap(at,b),bend=bendAt(a,at,b)
  if(bend>.85)continue
  for(const cut of bend<0?[9,6,4,2.5,1.4]:[2.6,1.4]){
   const p=towards(at,a,Math.min(cut,la*.49)),q=towards(at,b,Math.min(cut,lb*.49))
   if(!clear(p,q))continue
   points.splice(k,1,p,q);room.splice(k,0,Math.min(room[k-1]!,room[k]!));break
  }
 }
}
