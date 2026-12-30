// How the police chief finds a way round the buildings.
import {cityClear} from './city.ts'

type Point={x:number,z:number}
const gap=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.z-b.z)
const grid=2,columns=61,rows=45,origin={x:-60,z:-37}
const gridPoint=(id:number)=>({x:origin.x+id%columns*grid,z:origin.z+Math.floor(id/columns)*grid})
const gridId=(x:number,z:number)=>x>=0&&x<columns&&z>=0&&z<rows?z*columns+x:-1
const walkable=Array.from({length:columns*rows},(_,id)=>{const p=gridPoint(id);return cityClear(p.x,p.z)})
function nearestGrid(p:Point){
 const cx=Math.round((p.x-origin.x)/grid),cz=Math.round((p.z-origin.z)/grid)
 let best=-1,d=Infinity
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
  const id=gridId(cx+i,cz+j);if(id<0||!walkable[id])continue
  const q=gridPoint(id),dist=gap(p,q);if(dist<d&&lineClear(p,q)){d=dist;best=id}
 }
 return best
}
export function lineClear(a:Point,b:Point){
 const n=Math.max(1,Math.ceil(gap(a,b)/.6))
 for(let i=1;i<=n;i++)if(!cityClear(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false
 return true
}
// One small walkable grid, searched at most twice per second.
export function policeRoute(from:Point,to:Point):Point[]{
 if(lineClear(from,to))return [to]
 const start=nearestGrid(from),end=nearestGrid(to);if(start<0||end<0)return []
 const prev=new Int32Array(walkable.length).fill(-1),queue=[start];prev[start]=start
 for(let head=0;head<queue.length&&prev[end]===-1;head++){
  const id=queue[head]!,x=id%columns,z=Math.floor(id/columns),a=gridPoint(id)
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]] as const){
   const n=gridId(x+dx,z+dz)
   if(n<0||!walkable[n]||prev[n]!==-1||!lineClear(a,gridPoint(n)))continue
   prev[n]=id;queue.push(n)
  }
 }
 if(prev[end]===-1)return []
 const path:Point[]=[];let i=end
 while(i!==start){path.push(gridPoint(i));i=prev[i]!}
 path.push(gridPoint(start));path.reverse();path.push(to);return path
}
