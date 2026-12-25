// Garden ground surface.
import {homeHeight} from '../../world/home.ts'
import {rise,span} from '../../world/harbor.ts'

// The landscape is a 52-unit plane sampled at 284 segments. Its triangles
// can sit above the analytic height between samples at a graded plot edge.
// Sample that same surface so a road never disappears into the hillside.
export function terrainMesh(){
 const known=new Map<number,number>()
 return (x:number,z:number)=>{
 const step=52/284,u=(x/span+26)/step,v=(z/span+26)/step
 const ix=Math.floor(u),iz=Math.floor(v),a=u-ix,b=v-iz
 const sample=(dx:number,dz:number)=>{
  const key=(ix+dx)*4096+iz+dz
  let h=known.get(key)
  if(h===undefined)known.set(key,h=homeHeight(-26+(ix+dx)*step,-26+(iz+dz)*step))
  return h
 }
 const h=a+b<=1?sample(0,0)*(1-a-b)+sample(1,0)*a+sample(0,1)*b:
  sample(1,1)*(a+b-1)+sample(1,0)*(1-b)+sample(0,1)*(1-a)
 return Math.max(homeHeight(x/span,z/span),h)*rise
 }
}
