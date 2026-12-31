import {lengthOf,pathNetwork} from './path-network.ts'

// Smaller ways besides the lanes that lead to a front door: stepping stones out
// to a quiet end of the island, and footpaths that close a round trip so nobody
// has to walk back the way they came.
type Point={x:number,z:number}
type Pass=(x:number,z:number)=>boolean
export type TrailLook='road'|'path'|'stones'
export type SideTrail={line:Point[],look:TrailLook}
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
type Ground={
 lines:Point[][],ends:readonly Point[],reach:()=>readonly Point[],pass:Pass,
 /** Remembers the open places once they have been looked for. */
 known:(look:()=>Point[])=>Point[],
 /** Level, dry and out of harm's way: somewhere to sit down and look. */
 rest:(p:Point)=>boolean,
 search:(a:Point,b:Point)=>Point[]
}
export function sideTrails({lines,ends,reach,pass,known,rest,search}:Ground){
 const trails:SideTrail[]=[],views:Point[]=[]
 // Stepping stones to one look-out after the other, from the nearest lane.
 function stones(lines:Point[][],pick:(i:number)=>Point|undefined,laid?:(line:Point[],p:Point)=>void){
  for(let i=0,made=0;i<5&&made<3;i++){
   const p=pick(i)
   if(!p)break
   const touch=pathNetwork(lines).touch(p,90),way=touch?search(touch.at,p):[]
   if(!touch||!way.length||lengthOf([touch.at,...way])>gap(touch.at,p)*1.8)continue
   const line=[splitAt(lines,touch),...way]
   lines.push(line);laid?.(line,p);made++
  }
 }
 // Look-outs: open spots at the edge that no lane comes near yet, the loneliest first.
 const picked=known(()=>{
  const open=(p:Point)=>[0,1,2,3,4,5,6,7].every(k=>pass(p.x+4.2*Math.cos(k*Math.PI/4),p.z+4.2*Math.sin(k*Math.PI/4)))
  const quiet=reach().filter(p=>Math.hypot(p.x,p.z)<120&&pass(p.x,p.z)&&open(p)&&rest(p)).map(p=>({p,far:Infinity}))
  const mark=(line:readonly Point[])=>{const net=pathNetwork([line]);for(const q of quiet){const t=net.touch(q.p,q.far);if(t)q.far=gap(t.at,q.p)}}
  const draft=lines.map(line=>[...line]),order:Point[]=[]
  draft.forEach(mark)
  stones(draft,()=>{
   const best=quiet.reduce((a,b)=>b.far>a.far&&b.far<90||a.far>=90?b:a,quiet[0]!)
   if(!best||best.far<30||best.far>=90)return
   best.far=0;order.push(best.p)
   return best.p
  },mark)
  return order
 })
 stones(lines,i=>picked[i],(line,p)=>{views.push(p);trails.push({line,look:'stones'})})
 // Round trips: two ends close to each other but a long walk apart.
 const goals=[...ends,...views],pairs=goals.flatMap((a,i)=>goals.slice(i+1).map(b=>({a,b})))
 const steps=latticeWalk(reach())
 const tried=new Set<typeof pairs[number]>()
 for(let made=0,i=0;made<3&&i<14;i++){
  const net=pathNetwork(lines)
  let best:typeof pairs[number]|undefined,score=1.8
  for(const pair of pairs){
   const d=gap(pair.a,pair.b)
   if(tried.has(pair)||d<24||d>105)continue
   const ratio=lengthOf(net.between(pair.a,pair.b))/d
   if(ratio>score){score=ratio;best=pair}
  }
  if(!best)break
  tried.add(best)
  // Land across a river is close by and still far off.
  if(steps(best.a,best.b)>gap(best.a,best.b)*2.3){i--;continue}
  const way=search(best.a,best.b),line=[best.a,...way]
  if(!way.length||lengthOf(line)>gap(best.a,best.b)*1.75||shared(line,net)>.4)continue
  lines.push(line);trails.push({line,look:'path'});made++
 }
 return {trails,views}
}
// A rough count of the walk between two places over the coarse grid of reachable land.
function latticeWalk(reach:readonly Point[]){
 const step=3,key=(i:number,j:number)=>i*4096+j,land=new Set(reach.map(p=>key(Math.round(p.x/step),Math.round(p.z/step)))),known=new Map<Point,Map<number,number>>()
 const cellOf=(p:Point)=>{
  const i=Math.round(p.x/step),j=Math.round(p.z/step)
  for(const [a,b] of [[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]] as const)if(land.has(key(i+a,j+b)))return key(i+a,j+b)
  return undefined
 }
 return (a:Point,b:Point)=>{
  let far=known.get(a)
  if(!far){
   far=new Map();known.set(a,far)
   const first=cellOf(a),open=first===undefined?[]:[first]
   if(first!==undefined)far.set(first,0)
   for(let n=0;n<open.length;n++)for(const next of [1,-1,4096,-4096]){
    const k=open[n]!+next
    if(land.has(k)&&!far.has(k)){far.set(k,far.get(open[n]!)!+step);open.push(k)}
   }
  }
  const to=cellOf(b)
  return to===undefined?Infinity:far.get(to)??Infinity
 }
}
// How much of a new way only repeats a lane that is there already.
function shared(line:readonly Point[],net:ReturnType<typeof pathNetwork>){
 let on=0,all=0
 for(let i=1;i<line.length;i++){
  const a=line[i-1]!,b=line[i]!,n=Math.max(1,Math.ceil(gap(a,b)))
  for(let k=0;k<n;k++){all++;if(net.near(a.x+(b.x-a.x)*(k+.5)/n,a.z+(b.z-a.z)*(k+.5)/n,2.4))on++}
 }
 return on/(all||1)
}
/** Put a fork into the lane it leaves, so both hold the same point. */
export function splitAt(lines:Point[][],{a,b,at}:{a:Point,b:Point,at:Point}){
 if(gap(at,a)<1.7)return a
 if(gap(at,b)<1.7)return b
 for(const line of lines)for(let i=1;i<line.length;i++)if(line[i-1]===a&&line[i]===b){line.splice(i,0,at);return at}
 return a
}
/** A way that first follows lanes already there only needs its own ground from where it leaves them. */
export function lastFork(lines:readonly Point[][],way:readonly Point[]){
 const net=pathNetwork(lines)
 for(let i=way.length-1;i>0;i--){
  const a=way[i-1]!,b=way[i]!,n=Math.max(1,Math.ceil(gap(a,b)/.8))
  for(let k=n;k>=0;k--){
   const p={x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n},touch=net.touch(p,1.6)
   if(!touch||gap(p,way[0]!)<5||i===way.length-1&&k===n)continue
   return {touch,rest:gap(p,b)<.5?way.slice(i):[p,...way.slice(i)]}
  }
 }
 return undefined
}
/** Let long straight legs wander a little, the way people really walk, wherever there is room. */
export function meander(lines:Point[][],pass:Pass,from=1){
 for(const [n,line] of lines.entries()){
  if(n<from)continue
  const out:Point[]=[line[0]!]
  for(let i=1;i<line.length;i++){
   const a=line[i-1]!,b=line[i]!,d=gap(a,b),count=Math.floor(d/4)
   if(count>=3)for(const size of [2.6,1.5,.8]){
    const swing=(u:number)=>size*Math.min(1,d/45)*Math.sin(Math.PI*u)**.7*(Math.sin(u*d*.115+a.x*.07+n)+.45*Math.sin(u*d*.27+a.z*.05))
    const bent=Array.from({length:count-1},(_,k)=>{const u=(k+1)/count,s=swing(u);return {x:a.x+(b.x-a.x)*u-(b.z-a.z)/d*s,z:a.z+(b.z-a.z)*u+(b.x-a.x)/d*s}})
    if(!clearAll([a,...bent,b],pass))continue
    out.push(...bent);break
   }
   out.push(b)
  }
  line.splice(0,line.length,...out)
 }
}
function clearAll(path:readonly Point[],pass:Pass){
 for(let i=1;i<path.length;i++){
  const a=path[i-1]!,b=path[i]!,n=Math.ceil(gap(a,b)/.2)
  for(let k=1;k<=n;k++)if(!pass(a.x+(b.x-a.x)*k/n,a.z+(b.z-a.z)*k/n))return false
 }
 return true
}
