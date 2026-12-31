import {spanFor} from '../land/scale.ts'
import {height,type Region} from '../land/terrain.ts'

export {span} from '../land/scale.ts'
export const rise=2.8
export const mode=(id:Region)=>id==='moon'?'rail':id==='amazon'?'sail':id==='deep'?'dive':'fly'
export type Port={x:number,start:number,end:number,y:number}
export function onPier(port:Port,x:number,z:number){
 return Math.abs(x-port.x)<1.53&&z>=port.start&&z<=port.end-.14
}
const ports=new Map<string,Port>()
function locate(id:Region,seed:number):Port{
 const span=spanFor(id)
 if(id==='sky')return {x:7*span,start:6.8*span,end:9*span,y:3.98}
 if(id==='home')return {x:0,start:14*span,end:22.5*span,y:-.56}
 if(id==='deep')return {x:3*span,start:7*span,end:11.6*span,y:1.68}
 const h=(x:number,z:number)=>height(id,x/span,z/span,seed)*rise
 const center=id==='ice'||id==='amazon'?5*span:0
 for(let j=0;j<45;j++){
  const x=center+(j%2?1:-1)*Math.ceil(j/2)*.7
  let shore=14*span
  while(shore>3*span&&h(x,shore)<-.39*rise)shore-=.2
  for(let start=shore-.5;start>Math.max(3*span,shore-12);start-=.25){
   if(![-1,0,1].every(dx=>[0,-.3,-.65].every(d=>h(x+dx,start+d)>-.37)))continue
   let y=-.36
   for(let z=start;z<=shore+2;z+=.18)y=Math.max(y,h(x,z),h(x-.94,z),h(x+.94,z))
   if(y>1.1&&j<18)continue
   return {x,start,end:shore+8,y:y+.13}
  }
 }
 throw Error('No shore for '+id+' '+seed)
}
// Every look at the ground asks for its port, nearly always the same one.
let asked:Region|undefined,askedSeed=NaN,found:Port
export function harbor(id:Region,seed:number){
 if(id===asked&&seed===askedSeed)return found
 const key=id+'/'+seed
 if(!ports.has(key))ports.set(key,locate(id,seed))
 asked=id;askedSeed=seed
 return found=ports.get(key)!
}
