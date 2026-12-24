type Point={x:number,z:number}
type Pass=(x:number,z:number)=>boolean
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
function clear(a:Point,b:Point,ok:Pass,spacing=.2){
 const n=Math.max(1,Math.ceil(gap(a,b)/spacing))
 for(let i=1;i<=n;i++)if(!ok(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false
 return true
}
type Step=Point & {i:number,j:number,cost:number,score:number,parent?:Step}
export function route(a:Point,b:Point,ok:Pass,spacing=.2):Point[]{
 if(!ok(b.x,b.z))return []
 if(clear(a,b,ok,spacing))return [b]
 const open:Step[]=[{x:a.x,z:a.z,i:0,j:0,cost:0,score:0}]
 const seen=new Set<number>()
 while(open.length&&seen.size<14000){
  const p=open.pop()!,key=p.i*4096+p.j
  if(seen.has(key))continue
  seen.add(key)
  if(gap(p,b)<1.2&&clear(p,b,ok,spacing)){
   const path=[b]
   let node:Step|undefined=p
   while(node?.parent){
    if(!clear(node.parent,path[0]!,ok,spacing))path.unshift({x:node.x,z:node.z})
    node=node.parent
   }
   return path
  }
  for(let m=-1;m<=1;m++)for(let n=-1;n<=1;n++){
   const i=p.i+m,j=p.j+n
   if(seen.has(i*4096+j))continue
   const q={x:a.x+i*.8,z:a.z+j*.8}
   if(!clear(p,q,ok,spacing))continue
   const cost=p.cost+gap(p,q),score=cost+gap(q,b)*1.25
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
