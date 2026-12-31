// Where the two round-the-island ships sail, in world metres. They go outside
// the home islets and the lighthouse, whose bridges are too low to pass under. Yaw is measured
// like every model that looks along +z: 0 is south, a quarter turn is east.
export type Berth={x:number,z:number,yaw:number}
export type Point=readonly [x:number,z:number]
/** Ship size in metres above her own water line: `deck` is where passengers
 *  sit and `sea` where that line lies in the world, a hand under the surface. */
export const ship={length:34,beam:8.4,deck:9.12,sea:-2.16} as const
/** The open top deck, from the wheelhouse back to the stern terrace, and how
 *  far along it the gangway of 언덕항구 lands. */
export const sunDeck={z0:-15.1,z1:8.3,half:3.4} as const,boardingSpot=-10.9
/** The sea's own level, as render/sea.ts draws it. */
export const seaLevel=-1.96
const {PI,hypot,atan2}=Math,west=-PI/2
export const hillBerth:Berth={x:-83,z:-167.2,yaw:west},parkBerth:Berth={x:-83,z:-153,yaw:west}
export const frontBerth:Berth={x:-1,z:147.6,yaw:west}
type Leg={points:readonly Point[],from:Berth,to:Berth,cruise:number,ease:number,swing:readonly [out:number,home:number]}
// Down the west side to the front harbour, then up the east side home.
const down:readonly Point[]=[[hillBerth.x,hillBerth.z],[-104,-168],[-140,-179],[-190,-186],[-250,-176],[-295,-135],[-306,-80],[-296,0],[-303,80],[-307,140],[-300,190],[-262,226],[-205,240],[-150,244],[-80,243],[-10,241],[28,232],[43,208],[43,184],[36,163],[19,150.5],[frontBerth.x,frontBerth.z]]
const up:readonly Point[]=[[frontBerth.x,frontBerth.z],[18,150],[36,163],[46,186],[62,214],[100,234],[165,240],[235,226],[288,186],[307,130],[306,70],[302,0],[308,-70],[306,-130],[288,-188],[244,-234],[175,-257],[95,-254],[10,-240],[-46,-226],[-74,-205],[-83,-184],[hillBerth.x,hillBerth.z]]
export const legs:readonly [Leg,Leg]=[
 {points:down,from:hillBerth,to:frontBerth,cruise:7.8,ease:.62,swing:[30,34]},
 {points:up,from:frontBerth,to:hillBerth,cruise:12.6,ease:1,swing:[46,58]}
]
// Each leg is sampled once by distance, so speed on the water is the real one.
const step=2
function lay(points:readonly Point[]){
 const line:Point[]=[],n=points.length,at=(i:number)=>points[Math.max(0,Math.min(n-1,i))]!
 for(let i=0;i<n-1;i++)for(let k=0;k<40;k++){
  const t=k/40,[a,b,c,d]=[at(i-1),at(i),at(i+1),at(i+2)]
  const mix=(j:0|1)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)
  line.push([mix(0),mix(1)])
 }
 line.push(at(n-1))
 const marks:Point[]=[line[0]!];let run=0,next=step
 for(let i=1;i<line.length;i++){
  const [a,b]=line[i-1]!,[c,d]=line[i]!,l=hypot(c-a,d-b)
  while(run+l>=next){const k=(next-run)/l;marks.push([a+(c-a)*k,b+(d-b)*k]);next+=step}
  run+=l
 }
 return {marks:[...marks,line.at(-1)!],length:run}
}
const lines=legs.map(l=>lay(l.points))
export const legLength=(leg:0|1)=>lines[leg]!.length
export function pointAt(leg:0|1,d:number){
 const {marks,length}=lines[leg]!,s=Math.max(0,Math.min(length,d))/step,i=Math.min(marks.length-2,Math.floor(s)),k=Math.min(1,s-i)
 const [a,b]=marks[i]!,[c,e]=marks[i+1]!
 return {x:a+(c-a)*k,z:b+(e-b)*k}
}
const turn=(a:number)=>atan2(Math.sin(a),Math.cos(a)),soft=(t:number)=>{const k=Math.max(0,Math.min(1,t));return k*k*(3-2*k)}
/** Place and heading. Close to a berth the ship is eased alongside by its
 *  thrusters, so there the bow does not follow the path. */
export function sailAt(leg:0|1,d:number){
 const {from,to,swing}=legs[leg],length=lines[leg]!.length,p=pointAt(leg,d),a=pointAt(leg,d-7),b=pointAt(leg,d+7)
 let yaw=atan2(b.x-a.x,b.z-a.z)
 if(d<swing[0]){const lean=turn(yaw-from.yaw);yaw=from.yaw+(leg?Math.abs(lean):lean)*soft(d/swing[0])}
 if(length-d<swing[1])yaw=to.yaw+turn(yaw-to.yaw)*soft((length-d)/swing[1])
 return {...p,yaw:turn(yaw)}
}
