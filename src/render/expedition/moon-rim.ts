import type * as T from 'three'
import {coastAt} from '../../world/expedition/coast.ts'

// The moon ends in open space. Grid points just past its last contour are drawn
// back onto it, so the rim is a smooth line instead of a stair of triangles.
const floor=-2.88,last=(floor+.39)/1.3
export function moonRim(pos:T.BufferAttribute|T.InterleavedBufferAttribute,seed:number){
 const at=(x:number,z:number)=>coastAt('moon',x,z,seed).inland,d=.12
 for(let i=0;i<pos.count;i++){
  if(pos.getY(i)>floor)continue
  let x=pos.getX(i),z=pos.getZ(i),past=last-at(x,z)
  if(past<=0||past>1.1)continue
  for(let k=0;k<3;k++){
   const u=(at(x+d,z)-at(x-d,z))/(2*d),v=(at(x,z+d)-at(x,z-d))/(2*d),g=u*u+v*v
   if(g<.05)break
   x+=u*past/g;z+=v*past/g;past=last-at(x,z)
  }
  if(Math.hypot(x-pos.getX(i),z-pos.getZ(i))<1.2)pos.setXYZ(i,x,floor,z)
 }
}
