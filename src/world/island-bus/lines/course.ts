import {smooth} from '../../smooth.ts'
import {curve} from '../../homestead/curve.ts'
import {gateLanes} from '../../homestead/gate-lanes.ts'
import {bridgeRise,homeRoads,roadBridges} from '../../homestead/roads.ts'
import {onSlope} from '../../homestead/hill-slope.ts'
import type {Spot} from '../../homestead/wild-shore.ts'
import {walkingGround} from '../../travel/journey.ts'
import {railCrossings} from '../../island-rail/route.ts'
import {standAt} from '../bay.ts'
import type {Place} from '../lane.ts'
import {closeKeep,depotLines,lines,routes,stopSpots,type StopId} from './plan.ts'
import {bays,standZ,wayIn,wayOut} from './depot.ts'
import {paceAlong} from './pace.ts'

// A course is one drive from stand to stand: out from the terminal to the end
// of a route, or home again. It is worked out once, two samples a metre.
export type Halt={id:StopId,d:number}
export type Course={route:number,line:number,back:boolean,at:Float32Array,total:number,pace:Float32Array,halts:readonly Halt[],gates:readonly {i:number,d:number}[],/** The bridge or slope it has to itself, `isle` 4 for the slope. */
 bridge:readonly [isle:number,from:number,to:number]|undefined}
export const step=.5
type Centre={line:readonly Spot[],rise:readonly number[],keep:readonly number[],bridge:number}
const gap=(a:Spot,b:Spot)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const nearest=(line:readonly Spot[],p:Spot)=>line.reduce((best,q,i)=>gap(q,p)<gap(line[best]!,p)?i:best,0)
function even(line:readonly Spot[],every:number):Spot[]{
 const out:Spot[]=[line[0]!];let left=every
 for(let i=1;i<line.length;i++){
  let [a,b]=line[i-1]!;const [c,d]=line[i]!;let l=Math.hypot(c-a,d-b)
  while(l>=left){a+=(c-a)*left/l;b+=(d-b)*left/l;l-=left;left=every;out.push([a,b])}
  left-=l
 }
 return out
}
const ease=(row:readonly number[],times:number)=>{let r=row;for(let n=0;n<times;n++)r=r.map((v,k)=>k&&k<r.length-1?(r[k-1]!+v*2+r[k+1]!)/4:v);return r}
function soften(line:readonly Spot[],times:number){
 const x=ease(line.map(p=>p[0]),times),z=ease(line.map(p=>p[1]),times)
 return x.map((v,k):Spot=>[v,z[k]!])
}
// On a narrow stretch, over the rails, up the slope and on a bridge, a bus keeps
// near the middle, and on a village road just right of it; the wide street and
// the plaza have a lane for each way.
const wideKeep=.98,narrow=.5,village=.45
const twoLanes=([x,z]:Spot)=>Math.abs(x)<4&&z>24||Math.hypot(x,z)<27
function centre(route:number):Centre{
 const {inland,isle}=routes[route]!,land=[...curve(isle===undefined?inland:[...inland.filter(p=>gap(p,railCrossings[isle]!)>4),gateLanes[isle]!.at(-1)!])]
 const b=isle===undefined?undefined:roadBridges()[isle]!,home=isle===undefined?[]:homeRoads[isle]!
 const line=soften(even([...land,...b?home.slice(1,nearest(home,b.line[0]!)):[],...b?.line??[]],1),6),bridge=b?nearest(line,b.line[0]!):1e9
 let y=0
 const rise=ease(line.map(([x,z],k)=>y=k>=bridge?bridgeRise(b!,Math.min(1,(k-bridge)/b!.length)):walkingGround('home',0,x,z)??y),2)
 const keep=ease(line.map((p,k)=>onSlope(p[0],p[1],1.5)?.25:closeKeep(p[0],p[1])??(k>=bridge-6||railCrossings.some(g=>gap(g,p)<18)?narrow:twoLanes(p)?wideKeep:village)),40)
 return {line,rise,keep,bridge}
}
/** `l` metres to the right of the middle, seen the way out. */
function beside({line,rise}:Centre,s:number,l:number):readonly [number,number,number]{
 const last=line.length-1,f=Math.max(0,Math.min(last-1e-6,s)),n=Math.floor(f),t=f-n,[a,b]=line[n]!,[c,d]=line[n+1]!,p=line[Math.max(0,n-1)]!,q=line[Math.min(last,n+2)]!
 const dx=q[0]-p[0],dz=q[1]-p[1],r=Math.hypot(dx,dz)
 return [a+(c-a)*t-dz/r*l,rise[n]!+(rise[n+1]!-rise[n]!)*t,b+(d-b)*t+dx/r*l]
}
// The turn at either end: over to the far side of the lay-by and round.
const berth=2.95,turn=1.5
const tail=(c:Centre,side:number,home=false)=>{
 const end=home?standAt-2:c.line.length-1-standAt,on=home?-turn:turn,out:(readonly [number,number,number])[]=[]
 for(let a=0;a<=Math.PI+1e-6;a+=Math.PI/12)out.push(beside(c,end+on*Math.sin(a),side*(berth-turn-turn*Math.cos(a))))
 if(home)out.push(beside(c,standAt-1,side*berth),beside(c,standAt,side*berth))
 return out
}
const keepAt=(c:Centre,s:number)=>c.keep[Math.max(0,Math.min(c.keep.length-1,Math.round(s)))]!
const ground=([x,z]:Spot)=>[x,walkingGround('home',0,x,z)??0,z] as const
function points(route:number,c:Centre,back:boolean){
 const {line,side}=routes[route]!,bay=depotLines.indexOf(line),end=c.line.length-1-standAt,row:(readonly [number,number,number])[]=[],off=(s:number)=>keepAt(c,s)
 // A line that does not start at the terminal has a lay-by there as well, on the right.
 const from=bay<0?standAt+1:1,start=(s:number,l:number)=>bay<0?berth+(l-berth)*smooth(0,8,s-standAt):l
 if(!back){
  row.push(...bay<0?[beside(c,standAt,berth)]:even(wayOut(bay,off(0)),1).map(ground))
  for(let s=from;s<end;s++)row.push(beside(c,s,start(s,off(s)*(1-smooth(end-7,end,s)))))
  row.push(...tail(c,side));return row
 }
 row.push(beside(c,end,side*berth))
 for(let s=end-1;s>=(bay<0?standAt-1:from);s--)row.push(beside(c,s,(-off(s)+(side*berth+off(s))*(1-smooth(0,8,end-s)))*(bay<0?smooth(0,7,s-standAt):1)))
 row.push(...bay<0?tail(c,1,true):even(wayIn(bay,off(0)),1).slice(0,-1).map(ground),...bay<0?[]:[ground([bays[bay]!,standZ])]);return row
}
const gates=(at:Float32Array,n:number)=>railCrossings.flatMap((g,i)=>{
 const found:{i:number,d:number}[]=[]
 for(let k=1;k<n-1;k++){const d=(j:number)=>Math.hypot(at[j*3]!-g[0],at[j*3+2]!-g[1]);if(d(k)<2.4&&d(k)<=d(k-1)&&d(k)<d(k+1))found.push({i,d:k*step})}
 return found
}).sort((a,b)=>a.d-b.d)
/** The slope up the hill is shared with the bus of the kindergarten like a bridge. */
export const slopeWait=4
function slope(at:Float32Array,n:number):Course['bridge']{
 const on:number[]=[];for(let k=0;k<n;k++)if(onSlope(at[k*3]!,at[k*3+2]!,1.6))on.push(k*step)
 return on.length?[slopeWait,on[0]!,on.at(-1)!]:undefined
}
function build(route:number,back:boolean):Course{
 const c=centre(route),plan=routes[route]!,raw=points(route,c,back)
 // Even steps along the wheels, with every corner eased.
 let row=raw.map(p=>[...p] as [number,number,number])
 const dense:[number,number,number][]=[];let left=0
 for(let i=1;i<row.length;i++){const p=row[i-1]!,q=row[i]!,l=Math.hypot(q[0]-p[0],q[2]-p[2]);let u=left;for(;u<l;u+=step)dense.push([p[0]+(q[0]-p[0])*u/l,p[1]+(q[1]-p[1])*u/l,p[2]+(q[2]-p[2])*u/l]);left=u-l}
 dense.push(row.at(-1)!)
 row=[0,1,2].map(j=>ease(dense.map(p=>p[j]!),3)).reduce<[number,number,number][]>((all,col,j)=>{col.forEach((v,k)=>{(all[k]??=[0,0,0])[j]=v});return all},[])
 const n=row.length,at=new Float32Array(row.flat()),total=(n-1)*step
 const where=(p:Spot)=>{let best=0,far=Infinity;for(let k=0;k<n;k++){const d=Math.hypot(at[k*3]!-p[0],at[k*3+2]!-p[1]);if(d<far){far=d;best=k}}return best*step}
 const way:Halt[]=plan.stops.map(id=>({id,d:where(stopSpots[id]!)})),base=lines[plan.line]!.base,ends:Halt[]=back?[{id:plan.end,d:0},{id:base,d:total}]:[{id:base,d:0},{id:plan.end,d:total}]
 const halts=[ends[0]!,...way.sort((a,b)=>a.d-b.d),ends[1]!],rails=gates(at,n),isle=plan.isle
 const deck=c.bridge<1e9?where(c.line[c.bridge]!):0
 return {route,line:plan.line,back,at,total,halts,gates:rails,pace:paceAlong(at,n,rails.map(g=>g.d)),bridge:isle===undefined?slope(at,n):back?[isle,0,deck+8]:[isle,deck-8,total]}
}
const made=new Map<number,Course>()
/** The way out of route `r`, or its way home. */
export const course=(route:number,back:boolean):Course=>{const k=route*2+(back?1:0);let c=made.get(k);if(!c)made.set(k,c=build(route,back));return c}
export const courseCount=routes.length*2
export const courseBy=(k:number)=>course(k>>1,!!(k&1))
export function busOn(c:Course,d:number):Place{
 const n=c.at.length/3-1,p=(j:0|1|2,s:number)=>{const f=Math.max(0,Math.min(n-1e-4,s/step)),k=Math.floor(f);return c.at[k*3+j]!+(c.at[k*3+3+j]!-c.at[k*3+j]!)*(f-k)}
 const a=Math.max(0,d-1),b=Math.min(c.total,d+1),e=Math.max(0,d-.6),f=Math.min(c.total,d+.6),flat=Math.hypot(p(0,b)-p(0,a),p(2,b)-p(2,a))||1
 return {x:p(0,d),y:(p(1,a)+p(1,b))/2,z:p(2,d),yaw:Math.atan2(p(0,f)-p(0,e),p(2,f)-p(2,e)),pitch:-Math.atan2(p(1,b)-p(1,a),flat)}
}
/** Where the bus of a line waits: in its bay, or at the start of its road. */
export function bayPlace(line:number):Place{
 const x=bays[depotLines.indexOf(line)]
 return x===undefined?busOn(course(routes.findIndex(r=>r.line===line),false),0):{x,y:walkingGround('home',0,x,standZ)??0,z:standZ,yaw:0,pitch:0}
}
