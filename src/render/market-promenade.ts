import * as T from 'three'
import {marketLane,shops} from '../world/high-street.ts'
import {tailorCenter} from '../world/tailor-shop.ts'
import {span,rise} from '../world/harbor.ts'
import {batch,group,box} from './toys.ts'

// A common, flush stone arcade links all three shop doors to the main path.
// The seams and inlays are decorative only; all clearances live in world rules.
export function marketPromenade(home:T.Scene){
 const root=group(home)
 root.name='market-promenade'
 root.scale.set(1/span,1/rise,1/span)
 const {left,right,z,halfWidth}=marketLane
 const count=Math.ceil(right-left),d=(right-left)/count
 const palette=[0xf4d9ad,0xf7dfb7,0xeed0a5,0xf9e2b8]
 for(let i=0;i<count;i++)for(let j=0;j<3;j++){
  const x=left+(i+.5)*d,v=z+(j-1)*halfWidth*2/3
  box(root,palette[(i*3+j)%4]!,x,.012,v,d-.028,.044,halfWidth*2/3-.028)
 }
 for(const side of [-1,1])for(let i=0;i<count;i++){
  box(root,0xca9869,left+(i+.5)*d,.035,z+side*(halfWidth-.064),d-.022,.068,.128)
 }
 // Three matching entrance aprons, each with its own diamond threshold.
 for(const [i,s] of [shops[1],shops[0],tailorCenter].entries()){
  const doorZ=s.z+2.1,depth=z-halfWidth+.18-doorZ
  box(root,0xe6bf89,s.x,.018,doorZ+depth/2,2.66,.046,Math.max(.34,depth))
  const tile=box(root,[0x4b9180,0xba784d,0xbb6688][i]!,s.x,.043,z,.45,.041,.45)
  tile.rotation.y=Math.PI/4
 }
 batch(root)
 return root
}
