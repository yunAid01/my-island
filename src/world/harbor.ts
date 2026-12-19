import {height,type Region} from './terrain.ts'

export const span=2,rise=1.4
export const mode=(id:Region)=>id==='amazon'?'sail':id==='deep'?'dive':'fly'
export type Port={x:number,start:number,end:number,y:number}
const ports=new Map<string,Port>()
function locate(id:Region,seed:number):Port{
 if(id==='sky')return {x:14,start:13.7,end:22,y:2.12}
 if(id==='home')return {x:0,start:32,end:43,y:-.25}
 const h=(x:number,z:number)=>height(id,x/span,z/span,seed)*rise
 const center=id==='ice'||id==='amazon'||id==='deep'?10:0
 for(let j=0;j<45;j++){
  const x=center+(j%2?1:-1)*Math.ceil(j/2)*.7
  let shore=28
  while(shore>6&&h(x,shore)<-.61)shore-=.2
  for(let start=shore-.5;start>Math.max(5,shore-4);start-=.25){
   if(![-1,0,1].every(dx=>[0,-.3,-.65].every(d=>h(x+dx,start+d)>-.37)))continue
   let y=-.36
   for(let z=start;z<=shore+2;z+=.18)y=Math.max(y,h(x,z),h(x-.94,z),h(x+.94,z))
   if(y>1.1&&j<18)continue
   return {x,start,end:shore+6,y:y+.13}
  }
 }
 throw Error('No shore for '+id+' '+seed)
}
export function harbor(id:Region,seed:number){
 const key=id+'/'+seed
 if(!ports.has(key))ports.set(key,locate(id,seed))
 return ports.get(key)!
}
