import {homeHeight} from '../../world/homes/home.ts'
import {rise,span} from '../../world/harbor/harbor.ts'

// The wider landscape retains the old 52 / 284 grid spacing. Its triangles
// can sit above the analytic height between samples at a graded plot edge.
// Sample that same surface so a road never disappears into the hillside.
export function terrainMesh(raiseToGround=true){
 const samples=new Map<number,Map<number,number>>()
 return (x:number,z:number)=>{
 const step=52/284,u=(x/span+26)/step,v=(z/span+26)/step
 const ix=Math.floor(u),iz=Math.floor(v),a=u-ix,b=v-iz
 const sample=(dx:number,dz:number)=>{
  const row=ix+dx,col=iz+dz
  let known=samples.get(row)
  if(!known)samples.set(row,known=new Map())
  let height=known.get(col)
  if(height===undefined)known.set(col,height=homeHeight(-26+row*step,-26+col*step))
  return height
 }
 const h=a+b<=1?sample(0,0)*(1-a-b)+sample(1,0)*a+sample(0,1)*b:
  sample(1,1)*(a+b-1)+sample(1,0)*(1-b)+sample(0,1)*(1-a)
 return (raiseToGround?Math.max(homeHeight(x/span,z/span),h):h)*rise
 }
}
