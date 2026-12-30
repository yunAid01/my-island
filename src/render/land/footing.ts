import type {IslandId} from '../../world/land/islands.ts'
import {walkingGround} from '../../world/travel/journey.ts'
import {rise} from '../../world/harbor/harbor.ts'
import {spanFor} from '../../world/land/scale.ts'
import {expeditionGrid,expeditionHeight} from '../../world/travel/expedition-expansion.ts'

// The height of the drawn land rather than of its formula. The first island is
// drawn on a fine square lattice, and small props placed on the formula would
// sink into a triangle or hover above it. The gentler outer land is drawn on
// wider cells and read from the formula; the sky shelves use their own meshes.
export function footing(id:IslandId,seed:number){
 if(id==='sky')return (x:number,z:number)=>walkingGround(id,seed,x,z)??-99
 const step=id==='amazon'?expeditionGrid.size/270:expeditionGrid.oldStep,half=id==='amazon'?22:16,edge=2*half/step
 const unit=spanFor(id),known=new Map<number,number>()
 const sample=(i:number,j:number)=>{
  const key=i*512+j
  let y=known.get(key)
  if(y===undefined){y=expeditionHeight(id,i*step-half,j*step-half,seed);known.set(key,y)}
  return y
 }
 return (x:number,z:number)=>{
  const u=(x/unit+half)/step,v=(z/unit+half)/step,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j
  if(u<0||v<0||u>=edge||v>=edge)return rise*expeditionHeight(id,x/unit,z/unit,seed)
  return rise*(a+b<=1?sample(i,j)*(1-a-b)+sample(i+1,j)*a+sample(i,j+1)*b:
   sample(i+1,j+1)*(a+b-1)+sample(i+1,j)*(1-b)+sample(i,j+1)*(1-a))
 }
}
