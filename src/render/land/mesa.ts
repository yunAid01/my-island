
import {surface} from '../parts/surface.ts'
import * as T from 'three'
import {rim} from '../../world/sky/sky.ts'
import {skyExpandedRadius,skyExpandedTop} from '../../world/travel/expedition-expansion.ts'

export function mesa(parent:T.Object3D,r:number,phase:number,mask?:T.DataTexture,expansion?:{cx:number,cz:number,seed:number}){
 const geo=new T.BufferGeometry(),points:number[]=[],colors:number[]=[],faces:number[]=[]
 const N=112
 function ring(radius:number,y:number,color:number,rock=false,outer=false,lip=-1){
  const start=points.length/3
  for(let i=0;i<N;i++){
   const a=i*2*Math.PI/N,s=rim(a,phase)
   const ledge=.07*Math.sin(9*a+phase)+.034*Math.cos(21*a+y)
   const base=r*s,extra=expansion?skyExpandedRadius(expansion.cx,expansion.cz,r,a,expansion.seed):base
   const d=lip>=0?base+(extra-base)*lip:outer?radius*(extra+(rock?r*ledge*.54:0)):r*radius*(s+(rock?ledge*.54:0))
   const x=d*Math.cos(a),z=d*Math.sin(a)
   const wave=Math.sin(1.6*x+phase+Math.cos(2*z))*Math.sin(2.3*z)
   const dy=rock?.24*Math.sin(4*a+phase+y*.31)+ledge:.12*wave+.045*Math.cos(x*5+z)
   const h=lip>=0&&expansion?skyExpandedTop(expansion.cx,expansion.cz,r,0,x+expansion.cx,z+expansion.cz,expansion.seed):y+dy*radius
   points.push(x,h,z)
   const tint=new T.Color(color)
   if(!rock)tint.lerp(new T.Color(0xd5ea5c),.36+.34*wave)
   tint.multiplyScalar(.93+.08*Math.sin(17*x+11*z)+(rock?ledge*2:.08*wave))
   colors.push(tint.r,tint.g,tint.b)
   if(start){
    const u=start+i,v=start+(i+1)%N
    faces.push(u-N,v-N,u,u,v-N,v)
   }
  }
 }
 for(let i=0;i<=32;i++)ring(i/32,.1-.13*(i/32)**4,0x51ac51)
 if(expansion)for(let i=1;i<=12;i++)ring(1,.1,0x51ac51,false,false,i/12)
 ring(1.01,-.19,0x39934c,false,!!expansion)
 ring(1,-.38,0x286a58,true,!!expansion)
 ring(.98,-.49,0xffda96,true,!!expansion)
 ring(.95,-.84,0xba7856,true,!!expansion)
 ring(.96,-.94,0xf2b975,true,!!expansion)
 for(let j=0;j<=20;j++){
  const t=j/20
  ring(.93*(1-t**1.65)*(1+.035*Math.sin(j*1.38)),-1.04-t*r*.88,
   j>13?0x59507a:j%5===0?0xcd926d:j%3===0?0x996365:0x815663,true,!!expansion)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(faces)
 geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,surface('sky',mask).mat)
 mesh.castShadow=mesh.receiveShadow=true
 parent.add(mesh)
}
