import {trail} from './footpath-trail.ts'
import {finish,type Slow} from '../slow-work.ts'
type Point={x:number,z:number}
type Pass=(x:number,z:number)=>boolean
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
function clear(a:Point,b:Point,ok:Pass,spacing=.2){
 const n=Math.max(1,Math.ceil(gap(a,b)/spacing))
 for(let i=1;i<=n;i++)if(!ok(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false
 return true
}
// Metres of effort along a straight leg: rough ground counts for more.
type Effort=(x:number,z:number)=>number
function toil(a:Point,b:Point,effort:Effort){
 const d=gap(a,b),n=Math.max(1,Math.ceil(d/.75))
 let sum=0
 for(let i=0;i<n;i++)sum+=effort(a.x+(b.x-a.x)*(i+.5)/n,a.z+(b.z-a.z)*(i+.5)/n)
 return d*sum/n
}
type Step=Point & {i:number,j:number,cost:number,score:number,parent?:Step}
// With an effort map the route bends around hard ground instead of only
// avoiding walls. Without one it is the plain shortest walk.
export const route=(a:Point,b:Point,ok:Pass,spacing=.2,effort?:Effort)=>finish(routing(a,b,ok,spacing,effort))
// The same search in small steps, for walks worked out ahead between frames.
export function* routing(a:Point,b:Point,ok:Pass,spacing=.2,effort?:Effort):Slow<Point[]>{
 if(!ok(b.x,b.z))return []
 if(clear(a,b,ok,spacing)&&(!effort||toil(a,b,effort)<gap(a,b)*1.04))return [b]
 const open:Step[]=[{x:a.x,z:a.z,i:0,j:0,cost:0,score:0}]
 const far=!effort&&gap(a,b)>60?yield* longWalk(a,b,ok,spacing):[]
 if(far.length)return far
 // Reading the lie of the land takes longer, so that search strides wider.
 const step=effort?1.3:.8,most=14000
 const seen=new Set<number>()
 while(open.length&&seen.size<most){
  const p=open.pop()!,key=p.i*4096+p.j
  if(seen.has(key))continue
  seen.add(key)
  yield
  if(gap(p,b)<step*1.5&&clear(p,b,ok,spacing)){
   const path=[b]
   let node:Step|undefined=p
   while(node?.parent){
    const chord=path[0]!
    if(!clear(node.parent,chord,ok,spacing)||
     effort&&toil(node.parent,chord,effort)>(toil(node.parent,node,effort)+toil(node,chord,effort))*1.01)path.unshift({x:node.x,z:node.z})
    node=node.parent
   }
   return path
  }
  for(let m=-1;m<=1;m++)for(let n=-1;n<=1;n++){
   const i=p.i+m,j=p.j+n
   if(seen.has(i*4096+j))continue
   const q={x:a.x+i*step,z:a.z+j*step}
   if(!clear(p,q,ok,spacing))continue
   const cost=p.cost+(effort?toil(p,q,effort):gap(p,q)),score=cost+gap(q,b)*(effort?1.7:1.25)
   let lo=0,hi=open.length
   while(lo<hi){
    const mid=(lo+hi)>>1
    if(open[mid]!.score>score)lo=mid+1
    else hi=mid
   }
   open.splice(lo,0,{...q,i,j,cost,score,parent:p})
  }
 }
 return []
}
export function stride(p:Point,path:Point[],distance:number):Point{
 while(path.length){
  const q=path[0]!,d=gap(p,q)
  if(d>distance)return {x:p.x+(q.x-p.x)*distance/d,z:p.z+(q.z-p.z)*distance/d}
  p=path.shift()!
  distance-=d
 }
 return p
}
// Validate each leg of the frame's walk before mutating the route. Testing
// only its start/end chord can cut across a wall at a turn, falsely canceling
// a valid path during a slow frame. A changed obstacle blocks the whole step.
export function checkedStride(p:Point,path:Point[],distance:number,ok:Pass):Point|null{
 let consumed=0
 while(consumed<path.length){
  const q=path[consumed]!,d=gap(p,q)
  const next=d>distance?{x:p.x+(q.x-p.x)*distance/d,z:p.z+(q.z-p.z)*distance/d}:q
  if(!clear(p,next,ok,.18))return null
  if(d>distance){p=next;break}
  p=q;distance-=d;consumed++
 }
 path.splice(0,consumed)
 return p
}

// A far walk is laid out in broad strokes first, then taken in the longest
// clear legs. Only a spot that the broad look got wrong needs a fine search.
function* longWalk(a:Point,b:Point,ok:Pass,spacing:number):Slow<Point[]>{
 const marks=yield* trail(a,b,ok),path:Point[]=[]
 // A quick glance rules out most blocked legs before the careful look.
 const open=(p:Point,q:Point)=>clear(q,p,ok,1.1)&&clear(p,q,ok,.31)&&clear(p,q,ok,spacing)
 let from=a
 for(let at=0;at<marks.length;){
  let hop=16
  while(hop&&(at+hop>marks.length||!open(from,marks[at+hop-1]!))){hop>>=1;yield}
  if(!hop){
   hop=Math.min(6,marks.length-at)
   const leg=yield* routing(from,marks[at+hop-1]!,ok,spacing)
   if(!leg.length)return []
   path.push(...leg)
  }else path.push(marks[at+hop-1]!)
  at+=hop;from=marks[at-1]!
 }
 return path
}

// A visually clear route can graze a shop/planter corner between A* samples.
// Select a small transit buffer first; the exact start and task stance remain
// valid without expanding their collision footprints. Narrow passages use a
// finer exact-sweep route rather than becoming inaccessible.
export function bufferedRoute(a:Point,b:Point,ok:Pass):Point[]{
 const r=.18
 const safe=(x:number,z:number)=>ok(x,z)&&(
  Math.hypot(x-a.x,z-a.z)<.35||Math.hypot(x-b.x,z-b.z)<.35||
  ok(x+r,z)&&ok(x-r,z)&&ok(x,z+r)&&ok(x,z-r))
 const path=route(a,b,safe,.12)
 return path.length?path:route(a,b,ok,.08)
}
