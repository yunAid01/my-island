import * as T from 'three'
import {plaza,plazaBenches,plazaPlanters} from '../../world/plaza/plaza.ts'
import {plazaTree} from '../../world/land/walk.ts'

export const shadeSpan=32
let shade:T.DataTexture|undefined
// Fixed furniture only. Bake into the existing floor pass so that shadows
// reach the feet even on devices with directional shadow maps disabled.
export function courtShade(){
 if(shade)return shade
 const n=256,scale=n/shadeSpan
 const pixels=new Uint8Array(n*n).fill(255)
 function footprint({x,z}:{x:number,z:number},rx:number,rz:number,yaw=0){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const cx=(x-plaza.x)*scale+n/2,cz=(z-plaza.z)*scale+n/2
  const r=Math.max(rx,rz)*scale
  for(let j=Math.max(0,Math.floor(cz-r));j<Math.min(n,cz+r);j++){
   for(let i=Math.max(0,Math.floor(cx-r));i<Math.min(n,cx+r);i++){
    const dx=(i+.5-cx)/scale,dz=(j+.5-cz)/scale
    const u=(dx*c-dz*s)/rx,v=(dx*s+dz*c)/rz
    const falloff=T.MathUtils.smoothstep(u*u+v*v,.04,1)
    pixels[j*n+i]=Math.min(pixels[j*n+i]!,Math.round(143+112*falloff))
   }
  }
 }
 for(const bench of plazaBenches)footprint(bench,1.46,.75,bench.yaw)
 for(const pot of plazaPlanters)footprint(pot,.98,.98)
 footprint(plazaTree,1.5,1.5)
 shade=new T.DataTexture(pixels,n,n,T.RedFormat)
 shade.name='plaza-contact'
 shade.generateMipmaps=true
 shade.minFilter=T.LinearMipmapLinearFilter
 shade.magFilter=T.LinearFilter
 shade.needsUpdate=true
 return shade
}
