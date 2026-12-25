import type {IslandId} from '../world/islands.ts'
import {ground} from '../world/journey.ts'
import {rise} from '../world/harbor.ts'
import {spanFor} from '../world/scale.ts'
import {height} from '../world/terrain.ts'

// The height of the drawn land rather than of its formula. The landscape is a
// 32-unit plane in 196 steps, and small props placed on the formula would sink
// into a triangle or hover above it. The sky shelves use their own meshes.
const step=32/196
export function footing(id:IslandId,seed:number){
 if(id==='sky')return (x:number,z:number)=>ground(id,seed,x,z)??-99
 const unit=spanFor(id),known=new Map<number,number>()
 const sample=(i:number,j:number)=>{
  const key=i*512+j
  let y=known.get(key)
  if(y===undefined){y=height(id,i*step-16,j*step-16,seed);known.set(key,y)}
  return y
 }
 return (x:number,z:number)=>{
  const u=(x/unit+16)/step,v=(z/unit+16)/step,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j
  return rise*(a+b<=1?sample(i,j)*(1-a-b)+sample(i+1,j)*a+sample(i,j+1)*b:
   sample(i+1,j+1)*(a+b-1)+sample(i+1,j)*(1-b)+sample(i,j+1)*(1-a))
 }
}
