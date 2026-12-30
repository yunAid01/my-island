import type {Slow} from '../slow-work.ts'
type Point={x:number,z:number}
type Pass=(x:number,z:number)=>boolean
type Cell=Point & {i:number,j:number,cost:number,score:number,parent?:Cell}
const step=1.3,most=60000
// A heap keeps the many open cells of a wide search cheap to sort.
function push(heap:Cell[],c:Cell){
 let n=heap.push(c)-1
 while(n>0){const up=(n-1)>>1;if(heap[up]!.score<=c.score)break;heap[n]=heap[up]!;n=up}
 heap[n]=c
}
function pop(heap:Cell[]){
 const top=heap[0]!,c=heap.pop()!
 if(!heap.length)return top
 let n=0
 for(;;){
  let k=n*2+1
  if(k>=heap.length)break
  if(k+1<heap.length&&heap[k+1]!.score<heap[k]!.score)k++
  if(heap[k]!.score>=c.score)break
  heap[n]=heap[k]!;n=k
 }
 heap[n]=c
 return top
}
// The rough way of a long walk over the island: a wide grid that looks at each
// spot once, given back cell by cell for a finer look.
export function* trail(a:Point,b:Point,ok:Pass):Slow<Point[]>{
 if(!ok(b.x,b.z))return []
 const heap:Cell[]=[{...a,i:0,j:0,cost:0,score:0}],seen=new Set<number>(),free=new Map<number,boolean>()
 const open=(i:number,j:number)=>{
  // Half steps, so that nothing thin slips between two cells.
  const key=i*8192+j,known=free.get(key)
  if(known!==undefined)return known
  const is=ok(a.x+i*step/2,a.z+j*step/2)
  free.set(key,is)
  return is
 }
 while(heap.length&&seen.size<most){
  const p=pop(heap),key=p.i*4096+p.j
  if(seen.has(key))continue
  seen.add(key)
  yield
  if(Math.hypot(p.x-b.x,p.z-b.z)<step*1.5)return marks(p,b)
  for(let m=-1;m<=1;m++)for(let n=-1;n<=1;n++){
   const i=p.i+m,j=p.j+n
   if(seen.has(i*4096+j)||!open(i*2,j*2)||!open(i*2-m,j*2-n))continue
   const x=a.x+i*step,z=a.z+j*step,cost=p.cost+step*Math.hypot(m,n)
   push(heap,{x,z,i,j,cost,score:cost+Math.hypot(x-b.x,z-b.z)*1.1,parent:p})
  }
 }
 return []
}
function marks(last:Cell,b:Point){
 const out=[b]
 for(let c=last.parent;c?.parent;c=c.parent)out.unshift({x:c.x,z:c.z})
 return out
}
