import * as T from 'three'
import {shape,group} from '../pets/toys.ts'
import {cut} from '../vehicles/transport.ts'

const cube=new T.BoxGeometry(),roller=new T.CylinderGeometry(1,1,1,18)
export const block=(p:T.Object3D,c:number,x:number,y:number,z:number,w:number,h:number,d:number)=>shape(p,cube,c,x,y,z,w,h,d)
export function cylinder(p:T.Object3D,c:number,x:number,y:number,z:number,r:number,h:number){return shape(p,roller,c,x,y,z,r,h,r)}
export function ring(p:T.Object3D,c:number,x:number,y:number,z:number,r:number,thickness:number){return shape(p,new T.TorusGeometry(r,thickness,6,30),c,x,y,z)}
export function arch(p:T.Group,c:number,x:number,y:number,z:number,w:number,h:number,thickness=.09){
 const half=w/2,rise=h*.28
 const points:[number,number][]=[[-half,0],[half,0],[half,h-rise]]
 for(let i=1;i<=12;i++){const a=i*Math.PI/12;points.push([half*Math.cos(a),h-rise+rise*Math.sin(a)])}
 return cut(p,c,points,thickness,.02,x,y,z)
}
// A genuinely shingled gable: each scalloped strip follows the two roof slopes.
// A dark substrate fills the seams and the edge flashing covers the tile ends.
export function gable(p:T.Group,roof:number,edge:number,w:number,d:number,y:number,rise:number){
 const half=w/2,slope=Math.hypot(half,rise),tilt=Math.atan2(rise,half)
 const tile=new T.BoxGeometry()
 for(const side of [-1,1]){
  const panel=group(p,side*half*.5,y+rise*.5,0);panel.rotation.z=-side*tilt
  block(panel,edge,0,0,0,slope+.1,.18,d)
  const rows=Math.max(5,Math.ceil(slope/.42)),cols=Math.ceil(d/.65)
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
   const x=(row+.5)*slope/rows-slope/2,z=(col+.5)*d/cols-d/2
   const c=new T.Color(roof).multiplyScalar(.83+((row*7+col*3)%6)*.065).getHex()
   shape(panel,tile,c,x,.114,z,slope/rows+.036,.08,d/cols-.016)
  }
  for(const z of [-d/2,d/2])block(panel,edge,0,.058,z,slope+.13,.22,.19)
 }
 block(p,edge,0,y+rise+.12,0,.22,.21,d+.12)
}
export function fancyWindow(p:T.Group,wood:number,gold:number,glass:number,x:number,y:number,z:number,w:number,h:number){
 arch(p,wood,x,y,z,w,h,.13)
 arch(p,gold,x,y+.07,z+.079,w*.85,h*.88,.058)
 arch(p,glass,x,y+.12,z+.118,w*.72,h*.78,.048)
 block(p,wood,x,y+h*.42,z+.155,.065,h*.68,.055)
 block(p,wood,x,y+h*.405,z+.155,w*.74,.075,.055)
 block(p,gold,x,y+.02,z+.13,w*1.1,.115,.21)
}
export function stars(p:T.Group,c:number,x:number,y:number,z:number,r:number){
 for(const [dx,dy,scale] of ([[0,0,1],[-r*1.9,r*.62,.52],[r*1.9,r*.62,.52]] as const)){
  cut(p,c,Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,d=(i%2?.43:1)*r*scale;return [Math.sin(a)*d,Math.cos(a)*d]}),.07,.012,x+dx,y+dy,z)
 }
}
