import type {Region} from './terrain.ts'

const ramp=(n:number)=>{const u=Math.min(1,Math.max(0,n));return u*u*(3-2*u)}
export const phase={home:0,moon:27.4,lava:2.7,ice:6.8,sky:8.6,desert:12.9,squirrel:14.1,amazon:19.4,deep:25.2}
export const floorHeight=(id:Region)=>id==='deep'?-9:id==='sky'?-5:0
export function edge(id:Region,x:number,side:number){
 const k=phase[id]+side*4
 return (side>0?23:10.5)+3.4*(1+Math.sin(x*.147+k))+6*(1+Math.cos(x*.064+k*.3))
}
// Distances increase away from the route. Foreground banks and the far ridge
// use the same continuous surface so trees never float between peaks.
export function profile(id:Region,x:number,d:number,side:number){
 const k=phase[id]+side*1.43
 const reach=ramp((x+22)/147)
 const a=Math.sin(.115*x+k+.13*d),b=Math.cos(.217*x-.31*d+k)
 const detail=Math.sin(.61*x+.23*d+k)*Math.cos(.52*d-k)
 const roll=(a+.55*b+.23*detail)/1.78
 const band=ramp(d/8),far=ramp((d-9)/44)
 const base=floorHeight(id)
 const coast=-1.7+band*2.5
 switch(id){
  case 'moon':return coast+band*(4+roll*3+reach*far*17)
  case 'lava':{
   const crater=Math.abs(Math.hypot((x-96)*.77,d-32)-4)
   return coast+band*((2+reach*5)*(1+roll)+Math.max(0,22-crater*1.16)+far*9+detail*1.35)
  }
  case 'ice':return coast+band*(1.5+reach*4+2*b+far*(7+17*(1-Math.abs(a)))+detail*.78)
  case 'desert':{
   const ridge=Math.abs(Math.sin(.09*x+.166*d+1.3*a+k))
   return coast+band*((1-ridge)*(5+6*reach)+2.4+2*a+far*8)
  }
  case 'sky':return base+coast+band*(4+4*a+2*b+far*(12+roll*9))
  case 'deep':return base+coast+band*(3+3.4*roll+far*14+Math.pow(Math.max(0,b),3)*(5+reach*10))
  case 'amazon':return coast+band*(1.2+1.1*roll+far*(12+10*roll)+reach*ramp((d-6)/8)*(5+4*a))
  default:return coast+band*(2.8+2.5*roll+reach*4+far*(8+7*roll))
 }
}
