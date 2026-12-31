type Point={x:number,z:number}
type Pass=(x:number,z:number)=>boolean
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
export function nearestOn(a:Point,b:Point,p:Point){
 const u=b.x-a.x,v=b.z-a.z
 const t=((p.x-a.x)*u+(p.z-a.z)*v)/(u*u+v*v||1)
 return t<=0?a:t>=1?b:{x:a.x+u*t,z:a.z+v*t}
}
/** Every straight piece of a walk, checked close enough to feel a wall. */
export function openWalk(from:Point,path:readonly Point[],ok:Pass){
 let p=from
 for(const q of path){
  const n=Math.ceil(gap(p,q)*6)
  for(let i=1;i<=n;i++)if(!ok(p.x+(q.x-p.x)*i/n,p.z+(q.z-p.z)*i/n))return false
  p=q
 }
 return true
}
// The lanes of an island as one net. Lines that meet share the same point
// object, so forks and loops are found by identity.
export function pathNetwork(lines:readonly (readonly Point[])[]){
 const links=new Map<Point,Point[]>(),pieces:[Point,Point][]=[]
 const join=(a:Point,b:Point)=>{const l=links.get(a);if(l)l.push(b);else links.set(a,[b])}
 for(const line of lines)for(let i=1;i<line.length;i++){
  const a=line[i-1]!,b=line[i]!
  join(a,b);join(b,a);pieces.push([a,b])
 }
 function touch(p:Point,reach:number){
  let best=reach,found:{a:Point,b:Point,at:Point}|undefined
  for(const [a,b] of pieces){
   const at=nearestOn(a,b,p),d=gap(at,p)
   if(d<best){best=d;found={a,b,at}}
  }
  return found
 }
 /** The shortest way along the lanes, from the lane beside one place to the lane beside another. */
 function between(start:Point,end:Point,reach=6){
  const s=touch(start,reach),e=touch(end,reach)
  if(!s||!e)return []
  if(s.a===e.a&&s.b===e.b)return [s.at,e.at]
  const cost=new Map<Point,number>(),from=new Map<Point,Point>(),open=new Set<Point>(),done=new Set<Point>()
  const offer=(p:Point,d:number,by?:Point)=>{
   if(done.has(p)||d>=(cost.get(p)??Infinity))return
   cost.set(p,d);open.add(p)
   if(by)from.set(p,by);else from.delete(p)
  }
  offer(s.a,gap(s.at,s.a));offer(s.b,gap(s.at,s.b))
  while(open.size){
   let p!:Point,least=Infinity
   for(const q of open)if(cost.get(q)!<least){least=cost.get(q)!;p=q}
   open.delete(p);done.add(p)
   if(done.has(e.a)&&done.has(e.b))break
   for(const q of links.get(p)!)offer(q,least+gap(p,q),p)
  }
  const last=(cost.get(e.a)??Infinity)+gap(e.a,e.at)<=(cost.get(e.b)??Infinity)+gap(e.b,e.at)?e.a:e.b
  if(!cost.has(last))return []
  const path=[e.at]
  for(let p:Point|undefined=last;p;p=from.get(p))path.unshift(p)
  return [s.at,...path]
 }
 const near=(x:number,z:number,width:number)=>!!touch({x,z},width)
 return {near,touch,between}
}
export const lengthOf=(path:readonly Point[])=>path.reduce((sum,p,i)=>i?sum+gap(path[i-1]!,p):0,0)
